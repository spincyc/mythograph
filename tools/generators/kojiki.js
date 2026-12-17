// Run from the repository root. The two apertures belong to separate episodes.
// IX ends with two people facing each other. XVI ends with the door behind her.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const { panel } = require("../kit/map");
const { writeSheet, writeJSON } = require("../kit/write");

const title = "Kojiki", companion = "kojiki";
const common = { title, companion, author: "Ō no Yasumaro, compiler", category: "Classical & mythic", preview: [0, 0, 1400, 960] };
const sections = ["IX", "XVI", "XII"];
const sources = [9, 16, 12].map(n => "https://en.wikisource.org/wiki/Kojiki_(Chamberlain,_1882)/Section_" + n);
const limits = "Basil Hall Chamberlain, 1882, sections IX, XII and XVI. Chamberlain calls Yomi Hades. Susanoo speaks of his mother’s land in XII. Whether it is Yomi remains open here. He gives us a wish, with no journey to draw.";
const book = routes => ({title, sources, limits, routes});
const cite = (section, scene, note) => ({
  locator: "Chamberlain · " + section + " · " + scene, refs: [sections.indexOf(section)], note,
});

// The same silhouettes change scale between the comparison and the plans.
const stone = [[-90,31],[-76,-37],[-29,-81],[34,-85],[84,-24],[85,40],[48,76],[-54,80]];
const faces = [
  [stone[0],stone[1],stone[2],[-22,-22],[-50,10],stone[7]],
  [stone[2],stone[3],stone[4],[36,-16],[-22,-22]],
  [stone[4],stone[5],stone[6],[30,35],[36,-16]],
  [stone[6],stone[7],[-50,10],[30,35]],
];
const twist = i => {
  const y = 14*i;
  return [[-12,y],[-6,y-5],[8,y+2],[13,y+10],[7,y+14],[-6,y+8]];
};

function comparison() {
  const spec = [];
  const add = mark => spec.push(mark);
  const text = (x, y, str, size, style = "label", tint = "ink") =>
    add({ mark:"text", at:[x,y], text:str, size, style, tint });
  const rule = (points, tint, weight=1, line="solid") => add({ mark:"rule", points, tint, weight, line });
  const shape = (at, points, tint, fill, weight=1) => ({ mark:"shape", at, points:[...points,points[0]].map(p=>p.map(K.round)), tint, fill, weight });
  const card = (x,y,w,h,title,text,size,tint,shape="plain") => ({
    mark:"card", box:[x-w/2,y-h/2,w,h], title, text, size, tint, shape,
  });
  const speech = (from,to,via,label,side,tint) => ({
    mark:"link", from,to, bend:"arc", via:[via], arrow:"end", tint, weight:2.5,
    line:"dotted", label, side, size:25,
  });
  const claim = (section,id,name,scene,note,mark) =>
    add({ ...mark, id, name, ...cite(section,scene,note), books:[title] });

  text(265,78,"IX · The Even Pass",24,"heading","teal");
  text(265,127,"What crosses the stone?",33);
  text(1130,78,"XVI · The rock dwelling",24,"heading","red");
  text(1130,127,"Who stays outside?",33);
  rule([[49,179],[1351,179]],"gold",1.7);
  rule([[697,197],[697,914]],"gold",1.2);
  rule([[703,197],[703,914]],"gold",1.2);

  claim("IX","pursuit","The last pursuer","after the three peaches",
    "Izanagi has driven back the Thunder-Deities and their warriors. His younger sister now comes after him herself.",
    card(360,226,480,64,"Izanami pursues her brother","The peaches have turned the others back",28,"ink"));
  claim("IX","sister","Izanami at the rock","the parting",
    "Izanami has reached him. With the pass blocked she faces him from the other side of the stone.",
    card(143,474,163,76,"Izanami","Younger sister",32,"red","round"));
  claim("IX","brother","Izanagi at the rock","the parting",
    "He wanted to bring his sister home. Now he stands opposite her and takes his leave.",
    card(577,474,163,76,"Izanagi","Elder brother",32,"teal","round"));

  const at = [360,474];
  claim("IX","stone","The stone between them","blocking the Even Pass",
    "Izanagi drags a rock into the pass. He puts it between them before they take leave of one another. Neither passes through it.",
    shape(at,stone,"ink","ink",5));
  faces.forEach((pts,i) => add(shape(at,pts,"ink",i%2 ? "ink" : "blue",1.6)));
  for (let i=0;i<7;i++) rule([[292+i*4,450-i*4],[283+i*3,503-i*6]],"ink",1.2);
  claim("IX","threat","Izanami’s threat","first speech across the rock",
    "She warns her brother that if he does this, she will kill a thousand of his people each day.",
    speech("sister","brother",[360,329],"1,000 deaths a day","above","red"));
  claim("IX","reply","Izanagi’s answer","reply across the rock",
    "If she carries out her threat, he will provide fifteen hundred houses for childbirth each day. He speaks of houses before he speaks of births.",
    speech("brother","sister",[360,620],"1,500 houses for childbirth","below","teal"));
  text(360,717,"Only the voices cross.",35,"caption","teal");
  rule([[93,756],[627,756]],"gold",1.5);
  text(360,799,"XII · A wish",17,"heading");
  claim("XII","wish","The land Susanoo longs for","Susanoo answers his father",
    "Susanoo wishes to go to the Nether Distant Land of his dead mother. His father expels him. The wish alone gives no road back through the Even Pass of IX.",
    card(360,855,545,82,"Susanoo longs for his mother’s land","Does he mean Yomi?",27,"ink"));

  claim("XVI","shut","Amaterasu shuts the door","opening of the section",
    "Amaterasu fastens the door and withdraws. Both heaven and the Reed-Plains grow dark.",
    card(845,304,197,67,"Amaterasu","Behind the shut door",28,"red","round"));
  claim("XVI","stamp","Uzume at the door","the sounding board",
    "Uzume stamps on a board in front of the rock dwelling. The assembled deities break into laughter.",
    card(1240,304,197,67,"Uzume","Outside with the gods",28,"teal","round"));
  claim("XVI","laughter","The laughter travels in","after Uzume stamps",
    "Amaterasu hears the company laughing. She expected darkness and is astonished at their merriment.",
    speech("stamp","shut",[1042,234],"Laughter","above","teal"));
  claim("XVI","question","A question travels out","Amaterasu speaks from inside",
    "Amaterasu opens the door a little to ask why they laugh. She is still inside when Uzume answers.",
    speech("shut","stamp",[1042,375],"Why laugh?","below","red"));

  const mirror = [1041,479];
  claim("XVI","mirror","The mirror comes forward","during Uzume’s answer",
    "As Uzume speaks of a more illustrious deity, Grand-Jewel and his companion present the mirror. Amaterasu edges out to look.",
    shape(mirror,K.ring(0,0,48,48,40),"gold","gold",4));
  add(shape(mirror,K.ring(0,0,39,39,40),"gold","paper",2));
  for (const d of [-10,0,10]) rule([[1026+d,497],[1056+d,461]],"gold",d ? 1.5 : 4);
  text(853,485,"She looks out",25,"caption");
  text(1226,485,"They show the mirror",25,"caption");
  claim("XVI","emerge","A hand draws her out","after the mirror",
    "Hand-Strength has waited out of sight beside the door. He takes Amaterasu by the hand and draws her outside.",
    { mark:"link", from:[777,578], to:[1304,578], arrow:"end", label:"Hand-Strength draws her out", size:25, weight:5, tint:"red" });
  const ropeAt = [1041,617];
  claim("XVI","rope","Grand-Jewel’s rope","after Hand-Strength draws her out",
    "Only now does Grand-Jewel stretch a rope behind Amaterasu. He tells her how far she may go back. She stays outside.",
    shape(ropeAt,K.box(-10,-5,20,146),"red","red",3));
  for (let i=0;i<10;i++) add(shape(ropeAt,twist(i),"red","gold",2));
  text(881,675,"The rope",30,"label","red");
  text(881,709,"goes up behind her",23,"caption");
  text(1195,675,"Amaterasu",30,"label","red");
  text(1195,709,"stays outside",23,"caption");
  text(881,787,"Door shut",16,"heading","blue");
  text(1195,787,"After the rope",16,"heading","gold");

  // The two bands run from the closed door to the final sentence.
  for (const [i, realm] of ["High Heaven","The Reed-Plains"].entries()) {
    const y = 800+i*61;
    add({ mark:"band", box:[739,y,302,49], tint:"blue" });
    claim("XVI", "light-"+i, "Light in " + (i ? "the Reed-Plains" : "High Heaven"), "last sentence",
      (i ? "Below, the Reed-Plains grow light again." : "Light returns to the Plain of High Heaven.") +
      " Both places went dark when Amaterasu shut herself in. The account of their recovery follows Grand-Jewel’s warning.",
      { mark:"band", box:[1041,y,306,49], tint:"gold" });
    text(875,y+31,realm,23);
    text(1194,y+31,"Light returns",23,"caption","gold");
  }

  return { ...common, id:companion, name:"A stone and a rope", sources,
    note:"Read each scene downwards. Dots carry voices. The solid arrow follows Amaterasu out. The rock is in place before the siblings speak. The rope follows Amaterasu’s crossing. The two bands compare darkness at the beginning of XVI with light at its close.",
    geography:{ chart:"diagram", archetype:"board", cartouche:[700,98], spec },
    places:{}, books:[book([])] };
}

// The plan on the left traces movement. To its right a still, at a larger
// scale, shows where the same people stand after the barrier is in place.
const { group, place, shape, box, ring, times, ribbon, line, arrow } = K;
const rust = "#ae4830", teal = "#286261", gold = "#cf9637", slate = "#485461", cream = "#f3ddb0";
const surface = (points,tint) => shape(points,"roof",tint);
const trail = (points,tint) => surface(arrow(points,{tail:5,neck:10,head:24,length:22}),tint);
const oval = (x,y,rx,ry,tint) => surface(ring(x,y,rx,ry,18),tint);

function palace(x,y) {
  const post = (x,y) => group(surface(box(x-10,y-10,20,20),teal),oval(x,y,6,6,gold));
  return place(group(
    shape(box(-101,-91,205,190),"interior",cream,"horizontal"),
    [[-102,-90,212,11],[-102,84,212,11],[-103,-90,11,185],[95,-91,11,34],[95,40,11,55]]
      .map(([x,y,w,h]) => surface(box(x,y,w,h),slate)),
    [-98,0,100].map(x => [-85,90].map(y => post(x,y))),post(100,-57),post(100,40),
    // The left comb lacks one end tooth. A single flame marks the forbidden look.
    place(group(surface(box(-32,-7,54,9),gold),
      times(8,i => surface(box(-31+i*7,2,3,25),gold)),
      surface(box(37,-18,5,43),teal),
      surface([ [37,-13],[24,-28],[34,-47],[33,-58],[47,-46],[54,-26],[43,-13] ],rust),
      surface([[37,-15],[34,-29],[41,-41],[45,-24]],gold)
    ),-9,51),
  ),x,y);
}

function leaf(x,y,turn,scale=1) {
  return place(group(surface([[-6,-24],[-5,-42],[0,-61],[7,-37],[6,-14],[0,0]],teal),
    line([[0,-3],[0,-46]],1.2)),x,y,{turn,scale});
}
function grapes(x,y) {
  return place(group(
    leaf(-3,-29,-65,0.7),leaf(0,-25,50,0.64),
    surface(ribbon([[0,-21],[-8,-48],[5,-63]],4),teal),
    times(4,i => times(4-i,j => {
      const x = (j-(3-i)/2)*21, y = -20+i*18;
      return group(oval(x,y,12,12,"#6b4a69"), oval(x-3,y-3,4,3,cream));
    })),
  ),x,y);
}
function shoots(x,y) {
  const shoot = group(times(4,i=>surface([[-18+i*3,-19*i],[18-i*3,-19*i],
    [14-i*3,-19*i-16],[2,-19*i-32],[-14+i*3,-19*i-16]], i%2 ? "#87a566" : "#bd9a51")),
    leaf(0,-76,26,0.5),leaf(0,-76,-19,0.42));
  return group(place(shoot,x-14,y,{turn:-19,scale:0.68}),place(shoot,x+17,y,{turn:11}));
}
function peaches(x,y) {
  const peach = group(leaf(0,-15,-60,0.55),
    surface(K.smooth([[0,-17],[-14,-20],[-25,0],[-15,17],[0,25],[16,17],[25,-3],[16,-20]],6,true),rust),
    line(K.smooth([[0,-17],[7,0],[2,18]],7),1.6));
  return group(place(peach,x,y-30),place(peach,x-27,y+15),place(peach,x+26,y+15));
}

// Figures from overhead. The direction of each face and the extended sleeve
// make the side of the blockage legible independently of the robe colours.
function figure(x,y,tint,flip=false,scale=1) {
  return place(group(
    [-1,1].map(s => group(
      surface([[-32,0],[-28,s*37],[4,s*53],[28,s*40],[24,s*15]],tint),
      surface([[17,s*44],[31,s*41],[30,s*25],[22,s*22]],gold),
      oval(32,s*32,11,6,cream))),
    surface([[-13,-29],[-56,-32],[-75,3],[-60,26],[-16,33],[17,9]],tint),
    line([[-54,-30],[-33,3],[-60,23]],1.5),
    oval(7,0,22,23,cream),oval(-7,0,24,25,"#36292b"),
    oval(-29,0,13,14,slate),surface(box(-23,-14,4,28),gold)
  ),x,y,{flip,scale});
}
function boulder(x,y) {
  return place(group(shape(stone,"masonry",slate),
    faces.map((face,i) => shape(face,"masonry",["#657077","#b2ada1","#6e736c","#898777"][i],i===0?"diagonal":null))
  ),x,y,{scale:0.75});
}
function mirrorTree(x,y) {
  return place(group(
    surface(ribbon([[6,59],[0,12],[10,-29],[4,-55]],9,4),teal),
    [-1,1].map(s=>group(
      surface(ribbon([[5,31],[s*39,28],[s*48,-14]],6,2),teal),
      leaf(s*40,25,s*63,0.62),leaf(s*47,-9,s*32,0.68),
      leaf(s*4,-37,s*47,0.59))),
    oval(0,0,41,41,gold),oval(0,0,34,34,cream),
    [-12,0,12].map(n=>line([[-14+n,16],[14+n,-16]],2)),
  ),x,y);
}
function cave(x,y) {
  // The mouth, in the right wall, is open by the time she comes through.
  const rock = [[495,90],[494,147],[363,184],[239,165],[135,185],[39,153],[-3,26],
    [26,-76],[111,-134],[244,-148],[332,-141],[454,-107],[492,-86],[495,-51]];
  const outer = K.rough(rock,{seed:17,closed:false,amp:8,levels:1});
  const inner = outer.map(([u,v])=>[216+(u-216)*0.84,v*0.72]);
  return place(group(
    outer.slice(1).map((p,i) => shape([outer[i],p,inner[i+1],inner[i]],"masonry",
      ["#68767b","#919083","#bdab8c"][i%3],i%2 ? "diagonal" : null)),
    [inner.at(-1),inner[0]].map(([u,v])=>surface(box(u-9,v-10,73,20),teal)),
    // Steps of the dance upon the sounding board.
    surface(box(627,103,112,56),gold),
    times(6,i=>line([[635+18*i,103],[635+18*i,159]],1)),
    [655,707].map((u,i)=>group(oval(u,124+10*i,10,15,slate),oval(u,140+10*i,7,8,slate))),
    times(3,i=>line(K.arc(680,123,77+11*i,35+9*i,195,342,22),2)),
    mirrorTree(694,-77)
  ),x,y);
}

function plan() {
  const anchors = {
    door:[350,263], room:[167,270], vines:[462,340], bamboo:[617,319], foot:[779,340],
    inside:[201,747], opening:[560,747], outside:[813,747],
  };
  const spots = {
    door:["Palace door",-51], room:["Inner room",-19], vines:["Grapes",44],
    bamboo:["Shoots",51], foot:["Three peaches",44],
    inside:["Rock dwelling",-56], opening:["Open door",32], outside:["Outside",40],
  };
  const settlements = {};
  for (const [id,[name,dy]] of Object.entries(spots)) {
    settlements[name] = {at:anchors[id],offset:[0,dy],major:true,kind:"illustrated"};
  }
  const passages = [], tracks = [];
  function route(section,name,tint,note,rows) {
    const visits = rows.map(([key,label,where,text,via,item])=>{
      const [place] = spots[key];
      if (via) {
        const [from,...bends] = via;
        passages.push({from:spots[from][0],to:place,directed:true,via:bends});
        tracks.push(trail([anchors[from],...bends,anchors[key]],tint));
      }
      return {
        id:"kojiki/"+key, place, label, ...cite(section,where,section+" · "+text),
        ...(item && {links:[{label:item[1], hash:"#kojiki?item="+item[0]}]}),
      };
    });
    return {name,note,tint,visits,stops:visits.map(v=>v.place),refs:visits[0].refs,major:true};
  }
  const flight = route("IX","Izanagi",teal,
    "IX · The man who came for his sister runs from her. Follow his detours as one pursuer stops to eat and the next pursuers turn back.",[
      ["door","Come home","at the palace",
        "Izanagi asks Izanami to return. She has eaten in Hades but will consult its deities. She goes back inside, forbidding him to look."],
      ["room","A single light","the left comb",
        "Izanagi breaks off a comb tooth and goes in with a light. He sees the eight Thunder-Deities in her body and flees. Chamberlain identifies the tooth as the light in note 9.",
        ["door",[271,263]]],
      ["vines","The head-dress","first pursuit",
        "Izanami sends a pursuer. Izanagi casts down his head-dress and it turns into grapes. She eats while he keeps running.",
        ["room",[215,295],[276,310],[357,342]]],
      ["bamboo","The right comb","the pursuer returns",
        "This time the comb from the other side of his hair turns into bamboo shoots. The same pursuer stops to pull them up and eat.",
        ["vines",[536,336]]],
      ["foot","At the Even Pass","the three peaches",
        "At the foot of the pass Izanagi turns the Thunder-Deities and their warriors back with three peaches. Izanami herself follows. The rock comes last.",
        ["bamboo",[701,322]],["stone","Who can cross the rock?"]],
    ]);
  const exit = route("XVI","Amaterasu",rust,
    "XVI · Laughter reaches the hidden deity. Watch her move towards the mirror before another hand takes hers.",[
      ["inside","The door closes","the withdrawal",
        "Amaterasu makes the door fast behind her. Heaven and the Reed-Plains go dark. Outside, Uzume’s stamping sets the company laughing.",null,["laughter","What she hears"]],
      ["opening","She opens a crack","the question and answer",
        "Still inside, she asks why they laugh. While Uzume answers, Grand-Jewel and his companion show her the mirror. She moves towards it.",
        ["inside",[393,736]],["mirror","The mirror at the door"]],
      ["outside","A waiting hand","the emergence",
        "Hand-Strength draws Amaterasu out by the hand. Grand-Jewel then stretches a rope behind her and warns her against retreat.",
        ["opening",[691,747]],["rope","The limit on her return"]],
    ]);

  const barrier = 1118;
  function frame(y) {
    return group(line([[897,y+18],[897,y+462]],2), line([[904,y+18],[904,y+462]],1),
      [114,372].map(d => group(
        line([[934,y+d],[1344,y+d]],1.5),
        [934,1344].map(x=>surface([[x-7,y+d],[x,y+d-7],[x+7,y+d],[x,y+d+7]],gold))
      )));
  }
  function voice(start,end,bow) {
    const point = i => [start+(end-start)*i/28,258+bow*(1-((i-14)/14)**2)];
    return group(times(25,i => oval(...point(i+2),2.6,2.6,teal)),
      surface(arrow([point(24),point(26)],{tail:2,neck:4,head:14,length:12}),teal));
  }
  const view = group(frame(0),frame(480),
    palace(173,307),grapes(463,238),shoots(607,280),peaches(779,236),
    cave(70,733),figure(347,807,rust,false,0.67),
    tracks,
    // A break in the drawing separates the chase from the leave-taking.
    boulder(barrier,258),figure(995,258,rust),figure(1246,258,teal,true),
    voice(1030,1206,-103),voice(1206,1030,103),
    // Both barriers run through the same x coordinate, in separate frames.
    surface(box(barrier-9,613,18,229),gold),
    times(16,i => place(surface(twist(i),i%2 ? gold : rust),barrier,619)),
    times(32,i=>{
      const edge = K.arc(1240,729,102,102,i*11.25,i*11.25+5,1);
      return surface([edge[0],K.ring(1240,729,70,70,32)[i],edge[1]],gold);
    }),
    figure(1240,729,rust),
  );
  const titles = {
    "IX · The chase":[628,67,0,27,"region"], "Izanagi runs from Hades":[628,116,0,23,"plain"],
    "At the Even Pass":[1138,65,0,26,"region"], "The stone divides them":[1138,98,0,21,"warning"],
    "Izanami":[979,426,0,22,"plain"], "Izanagi":[1250,426,0,22,"plain"],
    "XVI · The emergence":[433,532,0,27,"region"], "Amaterasu comes out":[433,566,0,23,"plain"],
    "The mirror":[760,559,0,21,"warning"], "Sounding board":[752,926,0,20,"plain"],
    "After the crossing":[1138,545,0,26,"region"], "The rope bars retreat":[1138,578,0,21,"warning"],
    "Inside":[1003,739,0,22,"plain"], "Amaterasu":[1240,900,0,24,"plain"],
  };
  const planSources = sources.slice(0,2);
  return { ...common, id:"kojiki-land", name:"Two thresholds", sources:planSources, anchors,
    note:"Follow each plan from above. The solid paths stop before the right-hand pictures, which show the partings at a larger scale. Dots carry the siblings’ voices. The door below is open while Amaterasu crosses. Grand-Jewel sets the rope afterwards. The rooms, paths and figures are imagined. Neither plan gives a compass direction or a distance.",
    geography:{chart:"land",survey:true,climate:"none",allEstimated:true,panels:{y:[480]},cartouche:[205,52]},
    land:{coast:[]}, scene:view, passages, books:[{title, routes:[flight,exit], sources:planSources,
      limits:"Basil Hall Chamberlain, 1882, sections IX and XVI. The upper path ends at the three peaches. The rock divides the siblings afterwards. The two episodes have no connecting road."}],
    places:{settlements,titles,regions:{
      "The Even Pass":panel(0,0,1400,480),"The heavenly rock dwelling":panel(0,480,1400,960),
    }},
  };
}

function write(sheet,dir) {
  const {spec} = writeSheet(dir,sheet);
  // writeSheet checks numeric points. Retain their original keys for the
  // compiler so that the routes and their stops share a single anchor.
  if (sheet.anchors) {
    const map = JSON.parse(fs.readFileSync(spec,"utf8"));
    writeJSON(spec,{...map,anchors:sheet.anchors});
    const {places} = sheet;
    const settlements = Object.fromEntries(Object.entries(places.settlements).map(([name,p])=>{
      const key = Object.keys(sheet.anchors).find(k=>sheet.anchors[k]===p.at);
      return [name,{...p,at:key}];
    }));
    writeJSON(path.join(dir,map.places),{...places,settlements});
  }
  const [world] = require("../data").compile({spec}).worlds;
  const {renderThumbSVG,plateLimit} = require("../build");
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  if (bytes>=plateLimit(world)) throw Error(sheet.id+" exceeds its thumbnail budget");
  console.log(sheet.id,bytes,"/",plateLimit(world));
}

for (const sheet of [comparison(),plan()]) {
  const dir = process.argv[2];
  if (!dir || path.basename(dir)===sheet.id) write(sheet,dir || path.join("data",sheet.id));
}
