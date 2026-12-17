// node tools/generators/ibn-battuta.js [data/ibn-battuta[-VIEW]]
// Samuel Lee (1829), printed pp. 226–243, PDF leaves 254–271.
// The traveller ends his journey twice, but visits Fez three times.
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { flat, shores, streams } = require("../kit/map");
const { fitProjection } = require("../fit-projection");
const { group, place, shape, line, stroke, ring, box, smooth, times, ribbon, arch, arcade,
  battlement, sun, roof, water, shade, arrow } = require("../kit/shapes");
const { person, tree } = require("../kit/figures");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const plate = require("../../data/plates/history.json")["travels-of-ibn-battuta"];
const title = "Ibn Battuta, Travels", companion = "ibn-battuta";
const shared = { title, companion, author:"Ibn Battuta · epitome by Ibn Jazzi", category:"Literary & historical" };
const lee = plate.sources[0][1], gibb = "https://sourcebooks.web.fordham.edu/source/1354-ibnbattuta.asp";
const tresso = plate.sources[26][1].replace("#page=10","#page=11");
const witnesses = [lee,gibb,tresso];
const book = (limits,routes=[],sources=witnesses) => [{title,limits,routes,sources}];
const cinnabar="#a14025", lapis="#315f79", gold="#da9d39", sand="#ecd39d", dark="#553629";
const study = (locator,note,refs=[0]) => ({locator:"Lee · "+locator,note,refs});

// Modern orientation only. Natural Earth ne_50m_land and ne_50m_rivers_lake_centerlines.
// kit/map.trace(file, [-17.5,12,11.1,41], {reach:.055}) and names:["Niger"] for water.
const outlines = [
  [
    [3.15,39.79], [3.4,39.78], [3.46,39.7], [3.15,39.33], [2.8,39.39], [2.63,39.56], [2.5,39.48], [2.37,39.61],
    [2.78,39.85], [3.16,39.97]
  ],
  [
    [9.63,40.88], [9.81,40.5], [9.64,40.27], [9.71,40.02], [9.56,39.17], [9.06,39.24], [8.97,38.96], [8.65,38.93],
    [8.42,39.21], [8.46,39.65], [8.55,39.84], [8.41,39.92], [8.47,40.29], [8.19,40.65], [8.22,40.91], [8.47,40.83],
    [8.88,41], [9.61,41], [9.55,40.93]
  ],
  [[-17.19,32.87], [-16.69,32.76], [-16.84,32.65], [-17.17,32.72], [-17.24,32.81]],
  [[-16.33,28.38], [-16.42,28.15], [-16.66,28.01], [-16.91,28.34], [-16.84,28.38], [-16.12,28.58]],
  [[-13.72,28.91], [-13.86,28.87], [-13.82,29.01], [-13.5,29.21], [-13.42,29.2], [-13.48,29.01]],
  [
    [-14.2,28.17], [-14.33,28.06], [-14.49,28.1], [-14.23,28.22], [-14,28.71], [-13.83,28.69], [-13.86,28.41],
    [-13.93,28.25]
  ],
  [[-15.4,28.15], [-15.44,27.81], [-15.66,27.76], [-15.81,27.89], [-15.68,28.15]],
  [[-17.18,28.02], [-17.32,28.12], [-17.26,28.2], [-17.1,28.11]],
  [[10.96,33.72], [10.76,33.72], [10.73,33.86], [10.92,33.89], [11.03,33.81]],
  [[4.29,39.84], [3.87,39.96], [3.85,40.06], [4.23,40.03]],
  [[1.45,38.92], [1.41,38.86], [1.22,38.9], [1.3,39.03], [1.61,39.09]],
  [
    [11.1,41], [11.1,12], [-16.29,12], [-16.32,12.14], [-16.24,12.24], [-16.44,12.2], [-16.78,12.47],
    [-16.44,12.61], [-16.6,12.72], [-16.77,12.63], [-16.82,13.34], [-16.75,13.43], [-16.67,13.48], [-16.56,13.3],
    [-16.41,13.27], [-16.19,13.28], [-16.16,13.38], [-15.43,13.47], [-16.14,13.45], [-16.44,13.35], [-16.77,13.9],
    [-16.62,14.04], [-16.79,14], [-17.17,14.64], [-17.5,14.71], [-17.15,14.92], [-16.57,15.73], [-16.46,16.6],
    [-16.08,17.55], [-16.03,17.89], [-16.21,19], [-16.51,19.36], [-16.31,19.51], [-16.44,19.47], [-16.28,19.79],
    [-16.21,20.23], [-16.43,20.65], [-16.53,20.71], [-16.56,20.6], [-16.62,20.63], [-16.88,21.09], [-17,21.04],
    [-17.05,20.81], [-17.1,20.86], [-16.93,21.9], [-16.79,22.16], [-16.51,22.33], [-16.36,22.59], [-16.17,23.03],
    [-16.21,23.1], [-15.79,23.79], [-15.98,23.67], [-15.9,23.84], [-14.9,24.72], [-14.79,25.4], [-14.41,26.25],
    [-13.58,26.74], [-13.18,27.66], [-12.95,27.91], [-11.99,28.13], [-11.55,28.31], [-11.08,28.71], [-10.49,29.06],
    [-10.2,29.38], [-9.67,30.11], [-9.65,30.45], [-9.88,30.72], [-9.81,31.42], [-9.35,32.09], [-9.25,32.57],
    [-8.51,33.25], [-6.9,33.97], [-6.35,34.78], [-5.92,35.79], [-5.28,35.9], [-5.34,35.75], [-5.25,35.61],
    [-4.63,35.21], [-4.33,35.16], [-3.69,35.28], [-3.39,35.21], [-2.97,35.41], [-2.84,35.13], [-1.91,35.09],
    [-0.92,35.67], [-0.43,35.86], [-0.05,35.83], [0.31,36.16], [0.97,36.44], [1.97,36.57], [2.59,36.6],
    [2.97,36.78], [3.52,36.8], [3.78,36.9], [4.76,36.9], [5.3,36.65], [6.06,36.86], [6.49,37.09], [6.93,36.92],
    [7.24,36.97], [7.2,37.09], [7.43,37.06], [7.91,36.86], [8.82,37], [9.14,37.19], [9.69,37.34], [9.84,37.31],
    [9.83,37.14], [9.88,37.25], [10.2,37.21], [10.19,37.03], [10.33,36.87], [10.29,36.78], [10.41,36.73],
    [10.57,36.88], [11.05,37.07], [11.1,36.86], [10.8,36.49], [10.53,36.32], [10.48,36.18], [10.59,35.89],
    [11,35.63], [11.1,35.21], [10.69,34.68], [10.12,34.28], [10.04,34.14], [10.16,33.85], [10.31,33.73],
    [10.71,33.69], [10.72,33.51], [10.9,33.53], [10.96,33.63], [11.1,33.52], [11.1,41], [0.95,41], [0.71,40.82],
    [0.89,40.72], [0.6,40.61], [-0.33,39.52], [-0.2,39.06], [0.2,38.76], [-0.52,38.32], [-0.81,37.77],
    [-0.72,37.63], [-1.33,37.56], [-1.64,37.39], [-1.94,36.95], [-2.19,36.75], [-2.45,36.83], [-2.79,36.71],
    [-4.37,36.72], [-4.67,36.51], [-5.17,36.42], [-5.36,36.13], [-5.63,36.03], [-6.04,36.19], [-6.27,36.6],
    [-6.38,36.64], [-6.41,36.73], [-6.22,36.91], [-6.4,36.83], [-6.88,37.19], [-6.86,37.28], [-6.97,37.2],
    [-7.49,37.17], [-7.83,37.01], [-8.6,37.12], [-9,37.03], [-8.81,37.43], [-8.79,37.73], [-8.88,37.96],
    [-8.8,38.18], [-8.88,38.45], [-8.67,38.42], [-8.8,38.52], [-9.21,38.45], [-9.25,38.66], [-9.02,38.75],
    [-8.94,39], [-8.79,39.08], [-8.95,39.02], [-9.14,38.74], [-9.36,38.7], [-9.48,38.8], [-9.37,39.34],
    [-9.15,39.54], [-8.84,40.12], [-8.87,40.26], [-8.66,41]
  ]
];
const niger = [
  [[-3.98,15.28], [-4.3,15.51]],
  [
    [-8.38,12], [-7.96,12.63], [-7.67,12.75], [-6.95,13.32], [-6.37,13.41], [-6.02,13.71], [-5.79,13.75],
    [-5,14.15], [-4.41,14.31], [-3.95,14.96], [-3.98,15.28], [-3.82,15.4], [-3.92,15.5], [-3.79,15.62],
    [-3.86,15.64], [-3.75,15.68], [-3.5,16.05]
  ],
  [[-4.3,15.51], [-4.34,15.62], [-4.19,15.87], [-3.47,16.16]],
  [[-3.5,16.05], [-3.47,16.16]],
  [[-3.47,16.16], [-3.22,16.41]],
  [[-3.22,16.41], [-3.21,16.23], [-3.5,16.05]],
  [
    [-3.22,16.41], [-3.03,16.65], [-1.45,17.04], [-0.46,16.96], [0.14,15.98], [0.4,15.77], [0.55,15.51],
    [0.74,15.41], [0.68,14.99], [1.36,14.28], [1.67,13.75], [2.31,13.3], [2.52,12.55], [2.72,12.52], [3.26,12]
  ]
];

// The three illuminations occupy the margin outside the map scale.
// Their details are pictorial, including the rig and the size of the caravan.
function crossing() {
  return group(
    shape([[-210,0],[-193,-25],[-154,-22],[-85,-4],[-69,2]],"masonry",sand),
    shape([[72,1],[117,-19],[164,-67],[180,-66],[191,-36],[211,0]],"masonry","#c59a70","diagonal"),
    battlement(136,-48,36,{n:4,h:6,tint:sand}),
    shape(box(136,-46,36,18),"masonry",sand),
    arch(148,-42,12,14,{style:"pointed",tint:dark}),
    tree(-166,-18,{kind:"palm",scale:1.55}),
    shape([[-1,-15],[-9,-128],[-5,-128],[4,-14]],"roof",dark),
    shape(smooth([[-98,-34],[-61,-69],[51,-130],[35,-80],[32,-41],[-41,-31]],10,true),"interior","#ffd582"),
    stroke([[-60,-69],[57,-134]],"metal",dark),
    line([[-102,-33],[60,-136]],3),line([[-112,-12],[-7,-125],[92,-25]],1.2),
    times(5,i=>line(smooth([[-55+18*i,-63-i*11],[-68+20*i,-51-i*9],[-74+21*i,-35-i]]),.6,"wall",1.45)),
    shape([[-119,-29],[-72,-20],[77,-20],[103,-36],[89,-8],[62,6],[-82,6],[-106,-8]],"roof",cinnabar),
    shape([[-109,-19],[-24,-11],[77,-15],[92,-21],[84,-10],[1,-5],[-91,-11]],"metal",gold),
    water(-209,2,418,15,{tint:"#7eabb0",swell:3}),
    times(4,i=>line(smooth(times(17,j=>[-184+23*j,1+4*i+2.5*Math.sin(i+j*2)])),1,"canal")));
}

function camel(tint,cloth,stride) {
  const leg=(x,dx,k,far) => group(
    shape(ribbon([[x,-55],[x+k,-30],[x+dx,-3]],10,3),"metal",far?shade(tint,.63):tint),
    shape([[x+dx-2,-4],[x+dx+3,-5],[x+dx+8,0],[x+dx-3,0]],"roof",dark));
  return group(
    leg(-20,13*stride,-7,true),leg(22,16*stride,4,true),
    shape(smooth([[-33,-59],[-28,-74],[-17,-78],[-7,-96],[4,-99],[17,-79],[29,-72],[39,-70],
      [48,-79],[53,-108],[60,-115],[71,-113],[81,-107],[79,-102],[64,-102],[60,-87],[57,-68],
      [48,-55],[32,-49],[15,-46],[0,-43],[-23,-47]],5,true),"metal",tint),
    shape([[57,-111],[52,-123],[62,-114]],"metal",tint),
    shape(ring(65,-111,1.65),"roof",dark),
    line([[75,-109],[72,-102],[62,-101]],1.1),
    shape(ribbon(smooth([[-27,-72],[-38,-63],[-37,-48],[-43,-38]]),3,1),"roof",dark),
    leg(-26,-15*stride,-9,false),leg(25,-17*stride,1,false),
    shape([[-20,-77],[18,-80],[24,-47],[-16,-43]],"roof",cloth),
    shape([[-16,-71],[15,-74],[20,-53],[-13,-50]],"interior","#f1d6a2","diagonal"),
    line([[-3,-76],[2,-45]],2));
}

function caravan() {
  return group(
    sun(157,-125,19),
    shape(smooth([[-211,-12],[-128,-65],[-89,-55],[55,-112],[152,-84],[212,-7]],12),"masonry","#ebbe76"),
    shape(smooth([[-211,-12],[-153,-31],[-75,-73],[78,-27],[151,-52],[212,-7]],12),"interior",sand),
    times(3,i=>place(camel(["#bc773c","#d89d5e","#ae622d"][i],i===1?cinnabar:lapis,i===1?-1:1),-166+i*115,0,{scale:.89})),
    person(180,1,{scale:4.9,tint:lapis,dress:"robe",pose:"walk",hat:"turban",hold:"staff"}),
    line(smooth([[135,-91],[143,-47],[164,-41],[171,-43]]),1.15),
    line(smooth([[-210,5],[-146,2],[-42,4],[56,2],[208,5]]),2),
    times(4,i=>line(smooth([[-170+12*i,11+4*i],[-82,8+4*i],[76,10+4*i],[175-10*i,8+4*i]]),.75,"guide")));
}

function palace() {
  const tower=x=>group(shape(box(x,-114,43,114),"masonry","#c3804c","brick"),
    battlement(x,-115,43,{tint:sand}),shape(box(x+9,-145,25,25),"masonry",sand),
    roof(x+9,-145,25,17,{style:"dome",tint:lapis}),
    times(2,i=>arch(x+10+12*i,-98,9,19,{style:"pointed",tint:dark})));
  return group(tower(-195),tower(152),
    arcade(-155,-80,310,80,7,{style:"pointed",tint:sand,open:"#efdeb4"}),
    battlement(-155,-82,310,{tint:gold,n:24}),
    shape(box(-69,-144,138,144),"masonry","#be6e43"),
    battlement(-69,-145,138,{tint:gold,n:10}),
    arch(-56,-134,112,134,{style:"pointed",tint:lapis}),
    arch(-49,-125,98,125,{style:"pointed",tint:sand}),
    arch(-42,-117,84,117,{style:"pointed",kind:"roof",tint:dark}),
    person(-18,0,{scale:4.2,pose:"bow",hat:"turban",dress:"robe",tint:"#e0ab5c"}),
    person(18,0,{scale:4.2,pose:"reach",flip:true,hat:"turban",dress:"robe",tint:"#b95536"}),
    line([[-209,1],[209,1]],2.5),line([[-155,9],[155,9]],1.6));
}

function margin() {
  const x=1149;
  return group(place(crossing(),x,272,{scale:.8}),place(caravan(),x,561),place(palace(),x,856,{scale:.89}),
    line([[917,116],[917,695]],1.7,"guide"),
    [116,365,695].map(y=>group(
      shape([[917,y-13],[930,y],[917,y+13],[904,y]],"metal",gold),
      shape(ring(917,y,6),"roof",cinnabar))),
    [79,330,646].map(y=>group(
      line([[947,y],[1116,y]],1,"guide"),line([[1182,y],[1351,y]],1,"guide"),
      shape([[1125,y],[1149,y-5],[1173,y],[1149,y+5]],"roof",cinnabar))));
}

function map() {
  const p=flat([0,0,884,960],[-15.8,12.8,9.3,39.9]);
  const sources=[...witnesses], controls=[], anchors={}, settlements={}, estimates={}, refs={};
  function pin(id,entry,offset,kind="city",minZoom=1) {
    const [lon,lat,url]=entry;
    const at=anchors[id]=p.at(lon,lat);
    refs[id]=sources.push(url)-1;
    controls.push({id,lon,lat,at});
    if (offset) settlements[id]={at,kind,offset,major:minZoom===1,minZoom};
    else estimates[id]=at;
  }
  function town(name) {
    const [,,,i,lon,lat]=plate.places.find(row=>row[0]===name);
    return [lon,lat,plate.sources[i-1][1]];
  }
  const gn=(id,lon,lat)=>[lon,lat,"https://www.geonames.org/"+id+"/"];
  pin("Fez",town("Fes"),[23,6],"capital");
  pin("Tangier",town("Tangier"),[-19,-6],"port");
  pin("Subta",gn(6362987,-5.32042,35.88919),[17,10],"port",2.5);
  pin("Gibraltar",gn(2411585,-5.35257,36.14474),[-15,-10],"fortress",2.5);
  pin("Granada",town("Granada"),[17,-7]);
  pin("Marrakech",[-8.00193,31.63194,"https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/"],[-16,7]);
  pin("Sigilmasa",gn(2532687,-4.28,31.28),[17,-5],"ruin");
  pin("Thaghari?",gn(2449909,-4.9939,23.6101));
  pin("Abu Latin?",gn(2377327,-7.02346,17.29784));
  pin("Timbuktu",town("Timbuktu"),[0,-27]);
  pin("Gao",town("Gao"),[20,8]);
  pin("Nakda?",gn(2596704,6.79278,17.50222));
  const bernus=sources.push("https://www.persee.fr/doc/jafr_0037-9166_1975_num_45_1_2192")-1;
  sources.push("https://www.naturalearthdata.com/downloads/50m-physical-vectors/","https://creativecommons.org/licenses/by/4.0/");
  const fit=fitProjection({kind:"equirectangular",controls,barAtLatitude:26,scale:{distance:500,units:"km"}});
  assert.ok(fit.maxResidual<0.1 && !fit.inversions.length);
  const roads=[], passages=[], decorations=[];
  // Schematic connections. No interpolation through the unplaced royal city.
  function leg(from,to,via,mode="land",turn) {
    passages.push({from,to,directed:true,via,mode});
    const points=[anchors[from],...via,anchors[to]];
    roads.push({points,kind:mode==="land"?"road":"sealane",minZoom:1});
    if (turn) decorations.push(shape(arrow(points.slice(turn,turn+3),{tail:1,neck:3,head:14,length:16}),"roof",cinnabar));
  }
  leg("Fez","Tangier",[[379,181],[369,157]]);
  leg("Tangier","Subta",[[368,148]]);
  leg("Subta","Gibraltar",[[378,137]],"sea");
  leg("Gibraltar","Granada",[[386,120],[406,109],[420,106]]);
  leg("Granada","Gibraltar",[[414,95],[396,105],[382,115]]);
  leg("Gibraltar","Subta",[[373,137]],"sea");
  leg("Subta","Marrakech",[[361,154],[348,184],[329,207],[312,247]]);
  leg("Marrakech","Fez",[[337,258],[366,224]]);
  leg("Fez","Sigilmasa",[[389,242],[400,272]]);
  leg("Sigilmasa","Thaghari?",[[400,341],[393,394],[398,460],[394,529]],"land",1);
  leg("Thaghari?","Abu Latin?",[[374,625],[354,682],[341,734]],"land",1);
  passages.push({from:"Abu Latin?",to:"Timbuktu",directed:true,
    break:"XXV, pp. 235–241. The journey runs through the ruler’s city of Mali. Its site remains open, so the line resumes at Tambactu."});
  leg("Timbuktu","Gao",[[466,819],[497,811],[529,815]],"river");
  leg("Gao","Nakda?",[[584,827],[629,811],[691,800]],"land",1);
  leg("Nakda?","Sigilmasa",[[739,711],[689,627],[636,526],[549,428],[463,350]],"land",2);
  leg("Sigilmasa","Fez",[[419,277],[411,243]]);
  for(const [x,y] of Object.values(estimates)) {
    decorations.push(shape(ring(x,y,8,8,22),"metal",cinnabar),shape(ring(x,y,5,5,20),"interior","#fdf0ce"));
  }
  const when=(id,label)=>({label,hash:"#ibn-battuta-timeline?event="+id});
  const stay=(id,label)=>({label,hash:"#ibn-battuta-itinerary?item="+id});
  const visit=(id,place,label,locator,note,links,extra=[])=>({
    id:"fez/"+id,place,label,links,...study(locator,note,[0,refs[place],...extra]),
  });
  const visits=[
    visit("first","Fez","The first ending","XXIV · p. 226, lines 4–17",
      "Late in Shaaban 750 AH he reaches Fez. Abu Anan eclipses all the rulers he has seen. The traveller declares his travels over. A poem follows, and then a new wish.",
      [when("first","The declaration"),when("last","The last line")]),
    visit("father","Tangier","His father’s tomb","XXIV · p. 226, lines 22–27",
      "Six lines after announcing the end, he wants to visit his father’s tomb. He sets off for Tangier. Lee gives the wish and the departure without describing a graveside scene."),
    visit("strait","Subta","A change of purpose","XXIV · p. 226",
      "At Subta he thinks of joining the fighting in Spain and sets sail. The modern port of Ceuta marks the crossing."),
    visit("hill","Gibraltar","The Hill of Victory","XXIV · pp. 226–227",
      "The first sight of Spain prompts a history of the stronghold. Back in his own time he meets his cousin and stays some days."),
    visit("granada","Granada","An absent king","XXIV · pp. 227–228",
      "Marbella and Málaga lie on the way to Granada. He never meets the sick ruler there. The ruler’s mother sends money to support him."),
    visit("hill-back","Gibraltar","Back at the hill","XXV · p. 229",
      "The chapter opens by retracing the journey from Granada to the hill. He boards a vessel for Subta."),
    visit("africa","Subta","A second crossing","XXV · p. 229",
      "He sails back to Subta. The next towns he names are Asila and Sala."),
    visit("marrakech","Marrakech","By land from Sala","XXV · pp. 229–230",
      "He praises the trade of Marrakish, quotes a poet on its welcome to wanderers and goes on by Miknasa."),
    visit("middle","Fez","Another farewell","XXV · pp. 230–231",
      "Back before Abu Anan, he takes leave again. The sentence runs over the page, where we learn that he means to travel south.",
      [when("middle","Between the endings")]),
    visit("south","Sigilmasa","With the merchants","XXV · p. 231",
      "He lodges with the brother of a man he says he met in China. The caravan sets out early in Moharram 753 AH. The ruins of Sijilmassa mark the town."),
    visit("salt","Thaghari?","A town of salt","XXV · pp. 231–232, note on Tagaza",
      "Twenty-five days bring him to houses built of salt. Lee gives Tagaza as a variant. The Tghâza well marks the vicinity of the proposed settlement.",
      [stay("salt","The length of the journey")]),
    visit("stay","Abu Latin?","Almost homeward","XXV · pp. 233–234, note on Ayulatin",
      "He wants to turn back here. Instead he stays fifty days. Gibb’s Iwalatan suggests modern Walata. The long gap ahead includes the audience in Mali.",
      [stay("fifty","Fifty days at Abu Latin"),when("meal","What the sultan sends")],[1]),
    visit("traders","Timbuktu","After Mali","XXV · pp. 237, 240–241",
      "The account of the river named Tambactu before the audience at Mali. Only now, after leaving Mali in Moharram 754 AH, does he say that he reaches the city."),
    visit("cowries","Gao","Payment in cowries","XXV · p. 241 and note on Tambactu",
      "Lee places Kawkaw next. Cowries change hands here as in Mali. For the river passage compare the variant in Lee’s note and Gibb’s boat from Tumbuktu to Gawgaw. The river drawn is the Niger.",
      undefined,[1]),
    visit("nakda","Nakda?","The last dated exit","XXV · p. 242, leaf 270 and note on Takadda",
      "He leaves in Shaaban 754 AH and travels through Hakar. The copper workings and the name Takadda suggest the Azélik region studied by Bernus and Gouletquer. This placement remains a proposal.",
      [when("nakda","The date belongs here")],[bernus]),
    visit("north","Sigilmasa","From Hakar","XXV · pp. 242–243",
      "After the territory of Hakar the first town named is Sigilmasa. This time he gives no date for passing through."),
    visit("last","Fez","He settles at last","XXV · p. 243, lines 2–6",
      "He kisses hands and takes up residence. Lee gives no year here. Fordham’s bridge before Gibb’s final paragraph assigns December 1355 to arrival. Tresso, pp. 141–142, puts settlement early in 1354 and the end of dictation in December 1355.",
      [when("last","The undated ending"),when("first","The first ending")],[1,2]),
  ];
  const note="Two endings at Fez enclose another audience there. Follow the short loop to Granada and the long crossing to the Niger. At the gap, read the account of Mali on the timeline. Open rings mark proposed sites. The margin imagines a crossing, a caravan and the last audience.";
  const limits="Lee, chapters XXIV–XXV. Modern references from GeoNames (CC BY 4.0) and Natural Earth, projected here. The paths join selected stops schematically. Subta and Gibraltar separate on zoom. Thaghari, Abu Latin and Nakda are proposals. The royal city of Mali has no pin. Dress, buildings, vessel and caravan size are imagined.";
  const route={name:"Ibn Battuta",major:true,time:"Lee · pp. 226–243",visits,stops:visits.map(v=>v.place),
    note:"Leave Fez for Tangier, then return by way of Marrakech. Leave again for the salt country. The final return comes after Nakda and Sigilmasa.",
    refs:sources.map((url,i)=>i)};
  return {name:"After the first ending",anchors,sources,note,layout:"dense",passages,
    geography:{chart:"land",climate:"none",compass:[138,121],cartouche:[678,193],panels:{x:[884]},
      scale:{...fit.scale,label:"500 km at 26° N"}},
    land:{coast:[...shores(p,outlines),box(884,0,516,960)],rivers:streams(p,niger),roads},
    scene:group(margin(),decorations,
      times(5,i=>line(smooth([[81+10*i,657+5*i],[142,649+6*i],[212,628+6*i],[266,642+6*i],[322-8*i,651+6*i]]),.95,"guide")),
      times(3,i=>line(smooth([[433+i*14,672+i*9],[488,674+i*7],[551,658+i*5],[607-i*9,667+i*3]]),.85,"guide"))),
    places:{settlements,estimates,regions:{
      "The strait":[209,30,378,315],"Across the Sahara":[60,265,800,660],"The three audiences":[885,0,515,960]},
      titles:{
        "Andalusia":[393,53,0,18,"polity"],
        "Mediterranean":[632,75,0,16,"sea"],
        "Atlantic":[133,285,-35,28,"sea"],
        "pp. 226, 230, 243":[448,238,0,16,"chamber"],
        "The caravan":[268,380,0,22,"polity"],
        "Moharram 753 AH":[269,411,0,18,"chamber"],
        "25 days to the salt mines":[261,443,0,17,"chamber"],
        "Thaghari?":[304,585,0,23,"warning"],
        "Sahara":[510,565,12,26,"desert"],
        "Abu Latin?":[240,808,0,22,"warning"],
        "The wind erases the road":[186,707,0,17,"chamber"],
        "XXV · p. 233":[186,732,0,14,"chamber"],
        "50 days":[244,843,0,18,"chamber"],
        "Mali lies in the gap":[208,906,0,19,"chamber"],
        "Niger":[499,883,21,18,"river"],
        "Nakda?":[776,840,0,23,"warning"],
        "The return":[742,423,0,23,"polity"],
        "Shaaban 754 AH":[742,457,0,18,"chamber"],
        "Departure from Nakda":[742,490,0,17,"chamber"],
        "Two endings at Fez":[1149,56,0,33,"chamber"],
        "p. 226 · Shaaban 750 AH":[1149,114,0,18,"polity"],
        "“I terminated my travels”":[1149,150,0,26,"warning"],
        "His father’s tomb calls him north":[1149,309,0,18,"chamber"],
        "p. 230 · Back from Spain":[1149,364,0,18,"polity"],
        "“I bade him farewell”":[1149,404,0,25,"warning"],
        "Across the desert to Mali":[1149,621,0,21,"chamber"],
        "p. 243 · No year given":[1149,691,0,18,"polity"],
        "“I now finished my travels”":[1149,898,0,27,"warning"],
        "He takes up residence":[1149,929,0,18,"chamber"],
      }},
    books:book(limits,[route],sources)};
}

// Kit checks use literal points. Keep the common endpoints as named
// anchors in the written files so the compiler can move every use together.
function draw(suffix,make) {
  const id=companion+suffix;
  if (process.argv[2] && path.basename(process.argv[2])!==id) return;
  const dir=process.argv[2] || path.join(__dirname,"../../data",id);
  const {anchors,...sheet}=make();
  const {spec}=writeSheet(dir,{...shared,...sheet,id});
  if (anchors) {
    const names=new Map(Object.entries(anchors).map(([name,at])=>[at,name]));
    for (const r of sheet.land.roads) r.points=r.points.map(v=>names.get(v)??v);
    for (const [key,value] of Object.entries(sheet.places.settlements)) value.at=key;
    for (const key of Object.keys(sheet.places.estimates)) sheet.places.estimates[key]=key;
    writeJSON(spec,{...JSON.parse(fs.readFileSync(spec)),anchors});
    writeJSON(path.join(dir,"places.json"),sheet.places);
    writeJSON(path.join(dir,"land.json"),sheet.land);
  }
  const [world]=compile({spec}).worlds;
  const bytes=Buffer.byteLength(renderThumbSVG(world)), limit=plateLimit(world);
  assert.ok(bytes<limit);
  console.log(id,bytes,"of",limit);
}
draw("",map);

function timeline() {
  // All events on a printed page share its x-coordinate in the page
  // projection. The reading view separates them in order of mention.
  const tracks=[
    ["fez","Fez","Audiences",cinnabar],["strait","Strait","Two crossings",lapis],
    ["sand","Sahara","Caravans","#896026"],["river","Mali","Court and river","#346048"],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const events=[];
  function event(id,track,t,name,detail,note,date,kind="milestone",refs=[0]) {
    const locator=(t<229?"XXIV":"XXV")+" · "+detail;
    events.push({id,track,t,name,date,kind,segment:"pages",readingOrder:events.length+1,
      major:true,books:[title],...study(locator,note,refs)});
  }
  event("first","fez",226,"The first ending","p. 226, lines 4–17",
    "In the last part of Shaaban the traveller reaches Fez and greets Abu Anan. After weighing him against other rulers, he declares the journey over.","Shaaban 750 AH");
  event("father","strait",226,"To Tangier","p. 226, lines 22–27",
    "A wish to visit his father’s tomb sends him to Tangier. At Subta he decides to cross to Spain.",undefined,"divergence");
  event("granada","strait",227,"Granada","pp. 227–228",
    "He reaches Granada by way of Málaga. He describes the ruler’s illness and the money sent by the ruler’s mother. He never meets the king.");
  event("gibraltar","strait",229,"Back to Subta","p. 229",
    "In the first sentence of the last chapter he leaves Granada for Gibraltar and sails back across the strait.");
  event("middle","fez",230,"Another farewell","pp. 230–231",
    "He has come back from Spain by way of Marrakish and Miknasa. This time he presents himself to Abu Anan and takes leave almost in the same breath.");
  event("caravan","sand",231,"Out of Sigilmasa","p. 231, lines 2–15",
    "He leaves with a company of merchants early in Moharram. Twenty-five days later he reaches Thaghari, where salt slabs form the walls of the houses.","Moharram 753 AH");
  event("desert","sand",233,"Roads in sand","p. 233 and note on the crossing",
    "The wind erases the road. Lee prints ten days for this crossing but prefers a variant of two months in a footnote. Neither duration fixes a date for arrival.");
  event("latin","sand",234,"Abu Latin","pp. 233–234",
    "The traveller wants to go home. Curiosity wins and he stays fifty days. He will go on to Mali.");
  event("catalogue","river",237,"A river’s course","pp. 236–238",
    "Tambactu and Kawkaw occur first in a description of the river. The narrator promises to describe both places later.","Before the visits");
  event("mali","river",238,"The royal city","p. 238",
    "The voice shifts back from the course of the river to the traveller’s own path. He passes the Sansara and reaches Mali.");
  event("meal","river",239,"A gift of food","p. 239",
    "He expects clothing and horses. A meal arrives instead. He waits two more months before telling Mansi Soleiman how little he has received.","Two months pass","revelation");
  event("leave","river",240,"Leaving Mali","pp. 240–241",
    "Lee splits the date across a page turn. Moharram closes page 240 and the year fifty-four opens page 241. The traveller heads toward the water.","Moharram 754 AH");
  event("towns","river",241,"Two arrivals","p. 241, lines 17–22",
    "He now reaches Tambactu and then Kawkaw, towns he named four pages earlier. The first description of the river anticipated the two visits.");
  event("nakda","sand",242,"Out of Nakda","p. 242, leaf 270, lines 17–22",
    "The ruler has provided for the journey. The traveller dates his departure in Shaaban of the year fifty-four. He reaches Hakar on the way back to Sigilmasa.","Shaaban 754 AH");
  event("last","fez",243,"He settles in Fez","p. 243, lines 2–6",
    "The account ends with homage and residence. Lee supplies no new arrival year. Fordham’s bridge gives December 1355 for arrival. Tresso, pp. 141–142, dates settlement to early 1354 and completion of dictation to December 1355.",undefined,"convergence",[0,1,2]);
  const link=(from,to,kind,label,locator,note)=>({from,to,kind,label,books:[title],...study(locator,note)});
  const links=[
    link("first","father","divergence","Six lines","XXIV · p. 226, lines 16–27",
      "A poem separates his declaration from the wish to visit his father’s tomb."),
    link("gibraltar","middle","convergence","Via Marrakish","XXV · pp. 229–230",
      "The brief return from Spain includes the overland journey from Sala and another audience."),
    link("middle","caravan","divergence","South","XXV · pp. 230–231",
      "The farewell opens a new journey. He sets out with merchants at Sigilmasa."),
    link("latin","mali","causal","He goes on","XXV · pp. 234–238",
      "The wish to see more keeps him from turning back. At the end of this stage he arrives in the king’s city."),
    link("towns","nakda","convergence","Through Bardama","XXV · pp. 241–242",
      "From Kawkaw he goes on by way of Bardama. He describes the copper mine outside Nakda before dating his departure."),
    link("catalogue","towns","foreshadow","Promised towns","XXV · pp. 237–238 and 241",
      "The names in the earlier account of the river become arrivals only after the stay in Mali."),
    link("nakda","last","convergence","Via Sigilmasa","XXV · pp. 242–243",
      "The year dates the departure. The account closes with no new date for residence."),
  ];
  const chronology={
    basis:"The axis counts printed pages in Samuel Lee’s 1829 abridgment. Switch to passage order to separate two actions on page 226. The Hijri dates stay with their own verbs.",
    travel:"Twice Ibn Battuta ends his journey in Fez. In between, page 230 brings him to the same court on the way from Granada to Sigilmasa. The list of riverside towns on page 237 precedes his visits on page 241.",
    uncertainty:"Page 242 dates departure from Nakda. Page 243 leaves arrival open. Fordham’s editorial transition puts arrival in December 1355. Tresso, pp. 141–142, assigns that month to completed dictation and puts settlement in early 1354.",
    refs:[0,1,2],
  };
  const note="Count the pages between the two endings. Page 230 brings another audience with Abu Anan. Read on through the caravan, the gift and the departure from Nakda. No new year follows at Fez.";
  const limits="Lee, printed pages 226–243. The horizontal distances measure text. Dates sit only beside the actions they qualify. Neither later account fills the last blank in Lee.";
  return {name:"Seventeen pages later",note,sources:witnesses,
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,42],calendar:"Printed pages in Lee",chronology,tracks,
      scale:{unit:"page",xLeft:153,xRight:1364,segments:[{id:"pages",t0:225,t1:244,mode:"linear",weight:1}]},
      axis:{ticks:[226,228,230,232,234,236,238,240,242,243].map(t=>({t,label:"p. "+t,major:true,segment:"pages"}))},
      events,links,
      annotations:[
        {at:[695,220],width:360,title:"The date left blank",text:"On p. 243 he settles. Fordham dates arrival to December 1355. Tresso assigns that month to the end of dictation.",kind:"warning"},
        {at:[684,393],width:250,title:"Six lines on p. 226",text:"He ends his travels, quotes a poem and sets out again. His father’s tomb draws him to Tangier."},
        {at:[232,551],width:224,title:"On the road",text:"The 25 days on p. 231 take the merchants to the salt village. The walls there are salt too."},
        {at:[926,596],width:232,title:"Two departures",text:"Moharram 754 belongs to Mali. Shaaban of the same year belongs to Nakda. Both come before his return to Fez."},
        {at:[352,802],width:310,title:"A promise to the reader",text:"On p. 237 Tambactu and Kawkaw belong to a description of the river. After Mali they become stops."},
      ],
      dynamic:{defaultProjection:"story",projections:["story","reading"],bookOrder:[title],timeUnit:"Page",presets:[
        {id:"printed",label:"Printed pages",projection:"story"},
        {id:"passages",label:"Passage order",projection:"reading"},
        {id:"audiences",label:"Only Fez",projection:"story",trackIds:["fez"]},
      ]}},
    books:book(limits,[{name:"The two endings",stops:events.map(e=>e.name),refs:[0,1,2],
      note:"Lee, XXIV–XXV. Follow the printed order from the first ending in Fez to the last."}])};
}
draw("-timeline",timeline);

function itinerary() {
  const panels=[
    {id:"north",label:"From Fez to the desert",unit:"step"},
    {id:"days",label:"At Abu Latin",unit:"day"},
    {id:"months",label:"After the meal",unit:"month"},
    {id:"home",label:"From Mali to Fez",unit:"step"},
  ];
  const stations=[],samples=[],legs=[];
  function stop(panel,id,place,sublabel,label,kind,locator,note,end) {
    const {id:panelId,label:clock,unit}=panels[panel];
    const row=samples.length+1, stationId="at-"+id;
    const position=end===undefined ? 1+samples.filter(s=>s.panelId===panelId).length : 0;
    const sample={id,stationId,place,row,order:row,panelId,clock,unit,position,end,
      label,kind,travelerId:"ibn",books:[title],evidence:"primary",...study(locator,note)};
    const prev=samples.at(-1);
    if (prev) legs.push({from:prev.id,to:id,locator:prev.locator+" · "+locator,refs:[0],
      books:[title],note,...(prev.panelId!==panelId && {dashed:true})});
    stations.push({id:stationId,name:place,row,sublabel,note:sample.locator+" · "+note});
    samples.push(sample);
  }
  stop(0,"first","Fez","Three audiences","Shaaban 750 AH","arrival","XXIV · p. 226",
    "Abu Anan receives him. The declaration that his travels are over introduces a poem in praise of the west.");
  stop(0,"father","Tangier","His father’s tomb","A new wish","stop","XXIV · p. 226",
    "A wish to visit his father’s tomb takes him to Tangier. In Subta he decides to sail to Spain.");
  stop(0,"granada","Granada","Beyond Gibraltar","The absent king","arrival","XXIV · pp. 227–228",
    "The traveller reaches Granada. The king is ill and the traveller says he never meets him.");
  stop(0,"south","Fez","After Marrakech","A fresh farewell","departure","XXV · pp. 229–231",
    "He returns across the strait, visits Marrakish and greets Abu Anan in Fez. Now he takes leave to go south.");
  stop(0,"merchants","Sigilmasa","Moharram 753 AH","With merchants","departure","XXV · p. 231",
    "The caravan leaves in the first part of Moharram. The count of days starts here.");
  stop(0,"salt","Thaghari","Houses of salt","25 days on the road","arrival","XXV · pp. 231–232",
    "Twenty-five days measure the journey from Sigilmasa. Lee gives no such stay at the salt village.");
  stop(0,"water","Tas-hala","A caravan halt","A custom","stop","XXV · pp. 232–233",
    "He reaches Tas-hala. The three days of rest describe the custom of caravans here. He does not time his own halt separately.");
  stop(1,"fifty","Abu Latin","Almost a return","Fifty days","dwell","XXV · pp. 233–234",
    "His first impulse is to go home. He changes his mind and stays fifty days. This count starts at Abu Latin and excludes the crossing.",50);
  stop(2,"wait","Mali","Mansi Soleiman’s gift","After the meal","dwell","XXV · pp. 238–239",
    "He expects a gift of valuables and gets a meal. He stays two months after it. This bar leaves out his earlier illness and stops short of his departure.",2);
  stop(3,"leave","Mali","Moharram 754 AH","A parting gift","departure","XXV · pp. 240–241",
    "As he leaves he reports a gift of gold from the sultan. The month and year fall on opposite sides of the page turn.");
  stop(3,"traders","Tambactu","After the riverbank","The merchants","arrival","XXV · p. 241",
    "After seeing animals on the riverbank he comes to Tambactu. His account of the town opens with the merchants.");
  stop(3,"cowries","Kawkaw","Trade in cowries","A second city","arrival","XXV · p. 241",
    "Kawkaw follows Tambactu. The traveller compares its use of cowries with the practice in Mali.");
  stop(3,"nakda","Nakda","Shaaban 754 AH","The last date","departure","XXV · p. 242, leaf 270",
    "He dates his departure from Nakda before giving any account of the approach to Fez.");
  stop(3,"again","Sigilmasa","After Hakar","Back through town","stop","XXV · pp. 242–243",
    "He passes through Hakar to Sigilmasa, the starting point of the earlier caravan.");
  stop(3,"last","Fez","Last page","He stays","arrival","XXV · p. 243",
    "This time he settles. The page gives neither the year of arrival nor a length of residence.");
  const name="How long did he stay?";
  const note="At Abu Latin the man who nearly turned back stays fifty days. At Mali he counts two months from a disappointing meal. The 25 days before the salt village measure travel.";
  const limits="Samuel Lee, 1829, chapters XXIV–XXV. The outer columns order selected stops. The two central bars have separate origins and units. The second measures only part of the stay in Mali.";
  return {name,note,sources:[lee],geography:{chart:"diagram",archetype:"itinerary",
    kicker:"Ibn Battuta · Travels",subtitle:"Between the two endings at Fez",edition:"Samuel Lee · 1829 · XXIV–XXV",
    spec:{title:name,work:title,edition:"Samuel Lee · 1829",ordinate:"stop-sequence",
      travelers:[{id:"ibn",name:"Ibn Battuta",note:"From the first ending in Fez through Spain and Mali to the last.",color:cinnabar}],
      panels,stations,samples,legs,
      notes:["Page 231 counts 25 days on the road to Thaghari. Page 234 counts 50 days at Abu Latin.",
        "Page 239 measures two months after the meal. The stay began earlier."],
      colophon:"Read the outer columns by steps. Each bar starts at zero. The first counts days and the second counts months."}},
    books:book(limits,[],[lee])};
}
draw("-itinerary",itinerary);
