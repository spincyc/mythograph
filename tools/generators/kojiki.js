// Run from the repository root. The two apertures belong to separate episodes.
// IX ends with two people facing each other. XVI ends with the door behind her.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const { panel } = require("../kit/map");
const { writeSheet, writeJSON } = require("../kit/write");

const title = "Kojiki", companion = "kojiki";
const common = { title, companion, author: "Ō no Yasumaro, compiler", category: "Classical & mythic", preview: [0, 0, 1400, 960] };
const source = n => "https://en.wikisource.org/wiki/Kojiki_(Chamberlain,_1882)/Section_" + n;
const roman = Array.from({length:181},(_,n)=>
  "C".repeat(Math.floor(n/100)) + ["","X","XX","XXX","XL","L","LX","LXX","LXXX","XC"][Math.floor(n/10)%10]
  + ["","I","II","III","IV","V","VI","VII","VIII","IX"][n%10]);
const boardSections = [9,16,12,23,42,72,124,164];
const sources = boardSections.map(source);
const sections = boardSections.map(n=>roman[n]);
const limits = "Basil Hall Chamberlain, 1882, sections IX and XVI, with five echoes through CLXIV. Chamberlain calls Yomi Hades and equates the mother’s land with Hades in XII, note 9. He calls the name obscure. The wish alone leaves the route open.";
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
  text(265,124,"What crosses the stone?",33);
  text(265,154,"Dotted arrows carry sound and messages",17,"caption","teal");
  text(1130,78,"XVI · The rock dwelling",24,"heading","red");
  text(1130,124,"Who stays outside?",33);
  text(1130,154,"The solid arrow follows Amaterasu",17,"caption","red");
  rule([[49,179],[1351,179]],"gold",1.7);
  rule([[697,197],[697,731]],"gold",1.2);
  rule([[703,197],[703,731]],"gold",1.2);

  claim("IX","pursuit","The last pursuer","after the three peaches",
    "Izanagi has driven back the Thunder-Deities and their warriors. His younger sister now comes after him herself.",
    card(360,215,480,58,"Izanami pursues her brother","The peaches have turned the others back",28,"ink"));
  claim("IX","sister","Izanami at the rock","the parting",
    "Izanami has reached him. With the pass blocked she faces him from the other side of the stone.",
    card(143,402,163,76,"Izanami","Younger sister",32,"red","round"));
  claim("IX","brother","Izanagi at the rock","the parting",
    "He wanted to bring his sister home. Now he stands opposite her and takes his leave.",
    card(577,402,163,76,"Izanagi","Elder brother",32,"teal","round"));

  const at = [360,402];
  claim("IX","stone","The stone between them","blocking the Even Pass",
    "Izanagi blocks the pass before they take leave. Neither passes through. After the exchange the narrator gives the rock two divine names, one for turning back on the road, the other for blocking the door of Hades.",
    shape(at,stone,"ink","ink",5));
  faces.forEach((pts,i) => add(shape(at,pts,"ink",i%2 ? "ink" : "blue",1.6)));
  for (let i=0;i<7;i++) rule([[292+i*4,378-i*4],[283+i*3,431-i*6]],"ink",1.2);
  claim("IX","threat","Izanami’s threat","first speech across the rock",
    "She warns her brother that if he does this, she will kill a thousand of his people each day.",
    speech("sister","brother",[360,284],"1,000 deaths a day","above","red"));
  claim("IX","reply","Izanagi’s answer","reply across the rock",
    "If she carries out her threat, he will provide fifteen hundred houses for childbirth each day. He speaks of houses before he speaks of births.",
    speech("brother","sister",[360,524],"1,500 houses for childbirth","below","teal"));
  text(360,596,"Only the voices cross.",35,"caption","teal");
  rule([[93,619],[627,619]],"gold",1.5);
  text(360,648,"XII · A wish",17,"heading");
  claim("XII","wish","The land Susanoo longs for","Susanoo answers his father",
    "Susanoo wishes to go to the Nether Distant Land of his dead mother. His father expels him. In note 9 Chamberlain glosses this as Hades while calling the term obscure. The speech gives no itinerary. In XXIII the Even Pass recurs during someone else’s escape.",
    card(360,692,545,70,"Susanoo longs for his mother’s land","Does he mean Yomi?",27,"ink"));

  claim("XVI","shut","Amaterasu shuts the door","opening of the section",
    "Amaterasu fastens the door and withdraws. Both heaven and the Reed-Plains grow dark.",
    card(845,268,197,67,"Amaterasu","Behind the shut door",28,"red","round"));
  claim("XVI","stamp","Uzume at the door","the sounding board",
    "Uzume stamps on a board in front of the rock dwelling. The assembly has already gathered at the heavenly river and arranged for the making of a mirror. Now the whole company laughs. The laughter carries inside before anyone displays the mirror to Amaterasu.",
    card(1240,268,197,67,"Uzume","Outside with the gods",28,"teal","round"));
  claim("XVI","laughter","The laughter travels in","after Uzume stamps",
    "Amaterasu hears the company laughing. She expected darkness and is astonished at their merriment.",
    speech("stamp","shut",[1042,213],"Laughter","above","teal"));
  claim("XVI","question","A question travels out","Amaterasu speaks from inside",
    "Amaterasu opens the door a little to ask why they laugh. She is still inside when Uzume answers.",
    speech("shut","stamp",[1042,323],"Why laugh?","below","red"));

  const mirror = [1041,401];
  claim("XVI","mirror","The mirror comes forward","during Uzume’s answer",
    "As Uzume speaks of a more illustrious deity, Grand-Jewel and Heavenly-Beckoning-Ancestor-Lord present the mirror. It hung on the middle branches of a tree from Mount Kagu, between jewels above and offerings below. Amaterasu edges out to look.",
    shape(mirror,K.ring(0,0,41,41,40),"gold","gold",4));
  add(shape(mirror,K.ring(0,0,33,33,40),"gold","paper",2));
  for (const d of [-10,0,10]) rule([[1026+d,419],[1056+d,383]],"gold",d ? 1.5 : 4);
  text(853,407,"She looks out",25,"caption");
  text(1226,407,"They show the mirror",25,"caption");
  claim("XVI","emerge","A hand draws her out","after the mirror",
    "Hand-Strength has waited out of sight beside the door. He takes Amaterasu by the hand and draws her outside.",
    { mark:"link", from:[777,475], to:[1304,475], arrow:"end", label:"Hand-Strength draws her out", size:25, weight:5, tint:"red" });
  const ropeAt = [1041,500];
  claim("XVI","rope","Grand-Jewel’s rope","after Hand-Strength draws her out",
    "Only now does Grand-Jewel stretch a rope behind Amaterasu. He tells her how far she may go back. She stays outside.",
    shape(ropeAt,K.box(-10,-5,20,90),"red","red",3));
  for (let i=0;i<6;i++) add(shape(ropeAt,twist(i),"red","gold",2));
  text(881,539,"The rope",30,"label","red");
  text(881,571,"goes up behind her",23,"caption");
  text(1195,539,"Amaterasu",30,"label","red");
  text(1195,571,"stays outside",23,"caption");
  text(881,614,"Door shut",16,"heading","blue");
  text(1195,614,"After the rope",16,"heading","gold");

  // The two bands run from the closed door to the final sentence.
  for (const [i, realm] of ["High Heaven","The Reed-Plains"].entries()) {
    const y = 627+i*54;
    add({ mark:"band", box:[739,y,302,49], tint:"blue" });
    claim("XVI", "light-"+i, "Light in " + (i ? "the Reed-Plains" : "High Heaven"), "last sentence",
      (i ? "Below, the Reed-Plains grow light again." : "Light returns to the Plain of High Heaven.") +
      " Both places went dark when Amaterasu shut herself in. The account of their recovery follows Grand-Jewel’s warning.",
      { mark:"band", box:[1041,y,306,49], tint:"gold" });
    text(875,y+31,realm,23);
    text(1194,y+31,"Light returns",23,"caption","gold");
  }

  // A later voice can carry an order, a request, news or a name. The
  // upper card opens the scene. The lower one follows the sound or words.
  rule([[49,745],[1351,745]],"gold",1.6);
  text(700,772,"Who can still be heard?",24,"caption","teal");
  const echoes = [
    ["XXIII","The pass",
      ["lute","The lute strikes a tree","the escape from the house",
        "Ōkuninushi ties Susanoo’s hair to the rafters and blocks the floor with a rock. The speaking lute he carries away brushes a tree. Its sound wakes Susanoo, who brings down the house trying to free himself."],
      ["call","Susanoo calls after him","the pursuit to the Even Pass",
        "At the Even Pass of Hades Susanoo sees the fugitive far away. His shout turns the escape into a commission to disperse the brothers and rule. The pass has the name used in IX. This passage says nothing about shifting the earlier stone."]],
    ["XLII","The shore",
      ["sea","The sea path closes","the hall of cormorant feathers",
        "The Sea-Deity’s daughter asks her husband to look away. He peeps and flees. She shuts the boundary herself as she leaves their child. In note 11 Chamberlain prefers a wish for her own passage to the reading that she meant to let others cross."],
      ["song","Her sister bears a song","the nurse and the two songs",
        "The mother entrusts a song to her younger sister, who nurses the child. The father replies in verse. A messenger carries what could travel directly between the speakers at the rock. The narrative gives no reopening of the sea path."]],
    ["LXXII","The bridge",
      ["question-hi","The prince speaks","the model in the lower reach",
        "A swan’s cry once drew a sound from Homu-chi-wake. Bringing the swan to him failed to repeat it. Now, after worship in Idzumo, he sees a model mountain downstream from his lodging on the Hi. He asks what it means."],
      ["courier","A courier takes word","Nagaho and the return",
        "The prince’s attendants hear the question, arrange lodging for him and send a courier to the sovereign. Later they return to give their report. The court can hear about the restored voice before the speaker comes home."]],
    ["CXXIV","The doors",
      ["rain","Kuchiko kneels in rain","the court at Tsutsuki",
        "The messenger brings the sovereign’s song to the empress. When he kneels at the front door she goes out at the back. At the back he loses her to the front. The doors stay open enough for her to evade him."],
      ["sister-song","His sister sings of him","Princess Kuchi’s intervention",
        "Princess Kuchi serves the empress. Her song about the drenched messenger draws a question, so she can explain that he is her brother. By the end of this section the sovereign himself stands at the door and sings."]],
    ["CLXIV","The furnace",
      ["dance","The younger boy chants","the dance at Shizhimu’s feast",
        "The guests laugh as each boy tending the fire asks the other to dance first. The elder finally goes first. The younger chants their descent from Ichinobe, and the official Wodate tumbles from his couch."],
      ["court","The princes are called in","Wodate’s report",
        "Wodate clears the gathering and takes one prince on each knee. He arranges a temporary palace and sends a courier. When their aunt hears the report she summons the brothers. The boys who spoke at the furnace can now enter court."]],
  ];
  echoes.forEach(([section,setting,...pair],i)=>{
    const x = 168+266*i;
    text(x,803,section+" · "+setting,16,"heading");
    pair.forEach(([id,label,where,note],j)=>{
      claim(section,id,label,where,note,{mark:"card",box:[x-121,814+72*j,242,41],
        title:label,size:20,shape:"round",tint:j?"teal":"red"});
    });
    add({mark:"link",from:pair[0][0],to:pair[1][0],line:"dotted",arrow:"end",tint:"teal",weight:2.4});
  });

  return { ...common, id:companion, name:"A stone and a rope", sources,
    note:"Read each scene downwards. Dots carry voices. The solid arrow follows Amaterasu out. The rock is in place before the siblings speak. The rope follows Amaterasu’s crossing. The two bands compare darkness at the beginning of XVI with light at its close. In the five pairs below, follow the dotted arrows from a sound or separation to the words that carry beyond it.",
    geography:{ chart:"diagram", archetype:"board", cartouche:[700,98], spec },
    places:{}, books:[book([])] };
}

// In each of the first two plans a still at the right shows where the
// same people stand after the barrier is in place.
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

// Each station sits on a 40 by 28 drawing. Keep the path outside the
// picture so that, for example, the blade at Kumanu remains recognisable.
function station(kind) {
  const bar = (x,y,w,h,tint) => surface(box(x,y,w,h),tint);
  const water = group(
    surface([[-18,1],[-9,-4],[0,0],[10,-4],[18,-1],[10,0],[0,5],[-9,1]],teal),
    surface([[-16,9],[-9,5],[0,8],[10,4],[17,7],[10,8],[0,12],[-9,9]],"#597991"));
  switch (kind) {
    case "river": return group(
      surface(ribbon([[-6,-12],[8,-6],[-6,3],[12,12]],4,9),teal),
      line([[-13,-11],[-2,-6],[-13,3],[-6,9]],1),
      line([[9,-12],[15,-6],[5,2],[16,7]],1));
    case "wave": return water;
    case "isle": return group(water, surface([[-15,0],[-8,-5],[-5,-10],[1,-12],[6,-6],[13,-4],[17,0]],"#88a569"));
    case "boat": return group(water,
      surface([[-19,-7],[-10,-3],[9,-3],[19,-9],[13,1],[7,4],[-10,4]],rust),
      line([[-11,-11],[6,5]],1.8));
    case "bridge": return group(water,
      surface([[-18,0],[-10,-8],[0,-10],[10,-8],[18,0],[17,4],[10,-4],[0,-6],[-10,-4],[-17,4]],gold),
      [-12,12].map(x=>bar(x-1,-11,2,18,rust)));
    case "peak": return group(
      surface([[-19,10],[-10,-6],[-5,-2],[3,-13],[10,-4],[13,-7],[20,10]],"#8e9971"),
      surface([[-8,10],[3,-13],[0,1],[5,10]],slate),
      surface([[3,-13],[10,-4],[6,-5],[3,-3],[1,-8],[-3,-5]],cream));
    case "field": return group(
      surface([[-19,0],[-10,-9],[17,-9],[12,0],[19,9],[-14,9]],"#a6ae63"),
      line([[-19,0],[12,0]],1.7),line([[-1,-9],[-9,0],[-4,9]],1.2),
      line([[8,-9],[1,0],[6,9]],1.2));
    case "grass": return group([-1,0,1].map(i=>leaf(i*6,11,i*28,.41)),
      surface([[-18,0],[-4,7],[0,11],[-5,12]],gold));
    case "tree": return group(
      surface([[-3,12],[-1,1],[-10,-5],[-7,-8],[1,-3],[11,-10],[11,-6],[3,2],[3,12]],rust),
      oval(-9,-6,8,5,teal),oval(9,-5,7,6,teal),oval(1,-9,9,6,"#839459"));
    case "loom": return group(
      [-16,13].map(x=>bar(x,-13,3,26,slate)),
      bar(-17,-9,34,3,rust),bar(-17,7,34,3,rust),
      bar(-11,-6,22,13,cream),times(5,i=>line([[4*i-8,-6],[4*i-8,7]],1)),
      surface([[-16,3],[8,-3],[16,-1],[-8,5]],gold));
    case "palace":
    case "hall":
    case "gate": return group(
      kind!=="gate" && bar(-11,-4,22,15,cream),
      [-13,10].map(x=>bar(x,-6,3,17,rust)),
      kind!=="gate" && bar(-4,-1,8,12,slate),
      surface([[-19,-2],[-11,-7],[-6,-11],[6,-11],[11,-7],[19,-2]],kind==="palace"?teal:slate),
      kind==="palace" && bar(-10,-13,20,3,gold),
      kind==="gate" && bar(-17,0,34,3,rust));
    case "mound": return group(
      surface([[-18,9],[-15,3],[-10,0],[-6,-6],[6,-6],[12,2],[16,5],[19,9]],"#879253"),
      surface([[-16,9],[-7,4],[-4,-2],[0,-3],[2,9]],slate),
      line([[-6,-9],[7,-9]],2));
    case "snake": return group(
      surface(ribbon([[-17,11],[-8,6],[8,8],[12,3],[-9,-1],[-12,-7],[6,-9]],1,6),teal),
      surface([[5,-9],[9,-13],[16,-10],[12,-6],[6,-6]],gold),
      line([[15,-9],[19,-7]],1));
    case "flame": return group(
      surface([[-12,10],[-14,2],[-10,-8],[-7,-1],[1,-14],[5,-5],[8,-7],[13,1],[9,10]],rust),
      surface([[-6,10],[-4,2],[0,-4],[6,5],[4,10]],gold));
    case "cloud": return group(
      oval(-9,0,10,6,cream),oval(1,-4,10,7,cream),oval(11,0,7,5,cream),
      line([[-13,10],[11,10]],1.4));
    case "hook": return group(
      surface(ribbon([[-9,-11],[-9,5],[-6,10],[2,12],[9,8],[10,0]],3,2),gold),
      surface([[6,2],[10,-6],[12,4]],gold),oval(-9,-11,3,3,slate));
    case "blade": return group(
      surface([[-9,4],[10,-10],[18,-12],[14,-6],[-6,8]],cream),
      surface([[-9,4],[-6,7],[-14,13],[-17,10]],rust),
      line([[-12,-1],[-2,12]],3));
    case "bow": return group(
      surface(ribbon([[-16,-10],[-10,-2],[-3,2],[9,1],[16,-8]],2,3),rust),
      line([[-16,-10],[16,-8]],1),line([[-16,8],[12,8]],2),surface([[10,4],[19,8],[10,12]],teal));
    case "bird": return group(
      surface([[-19,-6],[-10,-4],[-4,0],[-10,-12],[0,-7],[4,0],[12,-5],[16,-4],[9,1],[4,6],[-8,9],[-2,4],[-12,1]],cream),
      surface([[15,-5],[19,-3],[13,-2]],gold));
    case "jewel": return group(oval(0,0,11,11,rust),oval(-3,-3,4,4,cream));
    case "meal": return group(
      oval(0,-2,14,6,cream),surface([[-16,-1],[-10,8],[10,8],[16,-1]],rust),
      bar(-8,8,16,3,slate));
    case "bell": return group(
      oval(0,-10,4,4,slate),oval(0,8,4,4,rust),
      surface([[-12,8],[-8,2],[-7,-5],[0,-10],[7,-5],[8,2],[12,8]],gold),
      line([[-8,3],[8,3]],1.2));
    default: throw Error("Unknown station " + kind);
  }
}

// The illustrated paths below are read in the direction of the arrows. Each
// miniature identifies the particular obstacle, building or landscape in
// the story. A gap records a change of traveller or an unreported journey.
function itineraries(add) {
  add(1, "Susanoo", "Oath and exile",
    "His first expulsion leads up to his sister. After the assembly’s sentence he descends to Idzumo. A pair of chopsticks gives him his bearings there.", [
    ["oath","Sky river","river",13,"The opposite banks",
      "Susanoo says he has come to take leave. Amaterasu fears a seizure of her land. They stand on opposite banks of the Tranquil River of Heaven to swear an oath and produce children."],
    ["loom","Weaving hall","loom",15,"A breach overhead",
      "He ruins the field divisions and fills the ditches. Amaterasu tries to excuse him. Then he breaches the roof of her weaving hall and drops a flayed horse through it."],
    ["sentence","Assembly","cloud",17,"The second expulsion",
      "The assembled deities fine him a thousand tables, cut his beard and have his nails pulled out. His encounter with the food deity intervenes between expulsion and descent."],
    ["headwaters","Tori-kami","river",18,"Chopsticks in the Hi",
      "He lands at the headwaters of the Hi in Idzumo. Floating chopsticks suggest inhabitants farther up. He follows the river to a couple weeping over their last daughter."],
    ["gates","Eight gates","gate",18,"A trap at the fence",
      "He keeps the girl in his hair as a comb. The serpent plunges its heads into the liquor vats and falls asleep. Cutting into the middle tail, Susanoo damages his own blade and finds another sword."],
    ["suga","Suga","palace",19,"The cloud song",
      "He searches Idzumo for a palace site and finds peace at Suga. The rising clouds prompt his song of a fence around the couple. The girl’s father becomes headman of the palace."],
  ]);
  add(1, "Ōkuninushi", "The pursued becomes the pursuer",
    "The brothers’ baggage carrier survives their traps and a series of trials in Susanoo’s house. Listen for the instrument that gives away his escape.", [
    ["keta","Cape Keta","wave",21,"The hare’s remedy",
      "Last to arrive, the bag carrier prescribes fresh water and sedge pollen for the injured hare. The healed hare predicts that the princess of Yakami will choose him over his brothers."],
    ["tema","Mt Tema","peak",22,"The false boar",
      "His brothers roll a heated rock down Mount Tema in Hahaki. Catching it kills him. His mother appeals to heaven and two shell princesses restore him."],
    ["tree","Ki","tree",22,"Through a fork",
      "After the brothers kill him again in a split tree, his mother revives him and sends him to Ki. This time a tree saves him. He slips under its fork as his brothers set arrows to their bows."],
    ["snakes","Snake house","snake",23,"The first scarf",
      "He reaches Susanoo’s dwelling and marries his daughter. She provides a scarf for the snake house and another the next night for the house of centipedes and wasps."],
    ["moor","Burning moor","flame",23,"The mouse’s opening",
      "Susanoo sends him into the moor for an arrow and sets fire to the grass all around. Guided by a mouse he drops below the flames. The mouse and its children retrieve the arrow and feathers."],
    ["rafters","Rafters","hall",23,"The snagged lute",
      "Back in the house he ties the sleeping Susanoo’s hair to the rafters and blocks the floor with a rock. He carries his wife away with weapons and a lute. The lute hits a tree and wakes her father."],
    ["pass","Even Pass","peak",23,"An order from afar",
      "Susanoo follows as far as the Even Pass of Hades. He calls to the distant fugitive to scatter his brothers and become master of the land. The name of the pass recurs here. No one describes opening the rock of IX.", "call"],
  ]);
  add(1, "Fire-Subside", "The missing fishhook",
    "The hunter borrows his brother’s fishing luck. His trip to recover the hook brings a bride and two jewels. The bride later closes the sea passage.", [
    ["hook","At sea","hook",39,"No substitute",
      "Fire-Subside loses the borrowed hook without catching a fish. His elder brother refuses five hundred hooks made from the younger man’s sword and then a thousand. He insists on the original."],
    ["launch","Seashore","boat",40,"A boat and directions",
      "Salt-Possessor finds the younger brother weeping on the shore. He builds him a tightly fitted boat and describes how to reach a palace that resembles fish scales."],
    ["cassia","Gate well","tree",40,"Light on the water",
      "From a cassia tree over the well Fire-Subside asks the princess’s attendants for water. His jewel sticks to their vessel. They take the vessel inside, bringing the princess out to see him."],
    ["ocean","Sea palace","palace",40,"A sigh after three years",
      "The Sea-Deity welcomes him as a son-in-law. A sigh finally brings out his reason for coming. The fish identify one with a sore throat, and the hook is recovered. He leaves with jewels to govern the tides."],
    ["escort","Upper Land","wave",40,"A day’s return",
      "The one-fathom creature that Chamberlain calls a crocodile takes him home on its head in a day. He sets a blade at its neck as a parting gift."],
    ["tides","Brothers’ land","field",41,"The tide turns twice",
      "He gives back the hook as instructed. When the impoverished elder brother attacks, Fire-Subside brings up the water with one jewel and lets it recede with the other. His brother promises to guard him."],
    ["birth","Birth hall","hall",42,"The forbidden look",
      "The Sea-Deity’s daughter builds at the edge of the waves. Her husband peers in during childbirth despite her warning. She leaves the child, closes the sea boundary and goes down again. A song will still reach him.", "sea"],
  ]);

  add(2, "Jim-mu", "Guides to the east",
    "A sailor knows the water route. After Itsu-se’s death a crow guides the surviving brother inland. The palace stays are given in years in the story.", [
    ["council","Takachiho","palace",44,"The brothers deliberate",
      "The question at the palace is where to govern in peace. The brothers decide to head east from Himuka. Local hosts at Usa receive them with a feast in a palace on one support."],
    ["wokada","Wokada","hall",44,"One year",
      "Leaving Usa, they spend a year at the palace of Wokada in Tsukushi. This is the shortest of the three numbered stays before they meet the guide."],
    ["takeri","Takeri","hall",44,"Seven years",
      "The brothers move on to Agi. The narrative gives their stay at the palace of Takeri seven years in a single clause."],
    ["kibi","Takashima","palace",44,"Eight years",
      "At Takashima in Kibi they dwell another eight years. Only after leaving this palace do they ask someone whether he knows the sea route."],
    ["channel","Hayasuhi","wave",44,"A pole to the boat",
      "In the channel a fisherman riding a tortoise offers his knowledge of the sea route. The travellers pull him aboard with a pole. They pass Namihaya and put in at Shirakata."],
    ["wo","Wo mouth","river",44,"The last turn south",
      "Wounded in the hand, Itsu-se blames fighting into the sun. He turns south, washes off the blood in the sea of Chinu and dies at the mouth of the Wo in Ki."],
    ["kumanu","Kumanu","blade",45,"The gift from a storehouse",
      "After a bear vanishes in the mountain, Jim-mu and his army collapse. Takakurazhi brings the sword he found in his storehouse after a dream. The army revives."],
    ["uda","Uda","bird",46,"From river to cliffs",
      "Following the crow, Jim-mu finds a fisher at a weir on the lower Yeshinu. Two further encounters follow at a shining well and among parted cliffs. He crosses to Uda on foot."],
  ]);
  add(2, "Homu-chi-wake", "A question on the river",
    "The swan’s cry draws an utterance. Capturing the bird fails to repeat it. A different journey, this time the prince’s own, brings an entire question.", [
    ["pools","Karu pool","boat",72,"A forked boat",
      "The court floats a boat made from a forked tree on two pools in Yamato, Ichishi and Karu, to amuse the prince. He remains silent until he hears a swan overhead."],
    ["side","Ki gate","gate",72,"A choice of exits",
      "After the failed attempt with the captured swan, a dream and divination point towards Idzumo. Of three possible exits, divination favours the side gate of Ki."],
    ["worship","Idzumo","palace",72,"At the shrine",
      "The prince sets out with two attendants and worships the Great Deity in Idzumo. Only on the return does the party build the bridge where the story slows down."],
    ["bridge","Hi bridge","bridge",72,"An imitation mountain",
      "With a plaited bridge and temporary palace in midstream, a model mountain appears downstream. The prince asks about it. His delighted attendants can now report that he speaks.", "question-hi"],
    ["nagaho","Nagaho","snake",72,"A bride seen in secret",
      "At the palace of Nagaho in Ajimasa a courier is sent to the sovereign. The prince marries Hinaga, sees her secretly in serpent form and flees."],
    ["haul","Mountain folds","peak",72,"A boat goes overland",
      "Hinaga lights the sea in pursuit. The fugitives pull their vessel across the folds of the mountains and escape to the capital. Their report credits the worship in Idzumo for the prince’s speech."],
  ]);
  add(2, "Yamato-take", "The sword left behind",
    "His aunt’s gifts save him at Sagamu. On the return he leaves the sword with Miyazu. He remembers it as he dies.", [
    ["aunt","Ise","blade",82,"At his aunt’s shrine",
      "Sent east as soon as he returns from the west, the prince weeps before his aunt Yamato-hime. She gives him a sword and a bag to open in an emergency."],
    ["burn","Sagamu","flame",83,"A second fire",
      "After a marriage pledge in Wohari he enters a moor in search of a supposed lagoon deity. The ruler fires the grass. The prince cuts a clearing with his sword and uses the striker in the bag to set a counterfire."],
    ["crossing","Strait","boat",84,"Oto-tachibana’s choice",
      "Waves block the ship at Hashiri-midzu. Oto-tachibana sits on layers of rugs on the water in the prince’s place. The sea falls calm and the ship proceeds. Her comb washes ashore seven days later."],
    ["ashigara","Ashigara","peak",85,"Three sighs",
      "On the way back the prince kills the pass deity in the form of a white deer with a scrap of wild chive. On the summit he sighs three times and speaks the words the text associates with Adzuma."],
    ["firelight","Sakawori","flame",86,"Counting nights",
      "In Kahi the prince sings a question about the length of his journey. The old man tending the palace fire completes the song by counting nine nights and ten days."],
    ["miyazu","Wohari","hall",87,"The promised visit",
      "After the Shinanu pass he returns to Miyazu’s house. Chamberlain switches to Latin during their exchange. Back in English the prince leaves his sword here before he sets out for Ibuki."],
    ["ibuki","Ibuki","peak",88,"The mistaken messenger",
      "The prince assumes a white boar on the slope is a messenger. The narrator says it is the mountain deity itself. Ice rain strikes him. He recovers only partly beside a spring below."],
    ["nobo","Nobo","field",89,"The final song",
      "His failing legs carry him by Tagi, the staff pass, Cape Wotsu and Mihe. On Nobo moor he sings of home and finally of the sword at the maiden’s bedside. Death follows the song."],
  ]);
  add(2, "The white bird", "Two burials",
    "The dead prince takes wing. His family follows on foot as the interment songs move from stubble to salt water.", [
    ["stubble","Rice fields","field",90,"The first grave",
      "The prince’s wives and children come from Yamato and build a mausoleum. Their first lament puts them down among the rice stubble. The prince rises in the form of a great white bird."],
    ["grass","Bamboo grass","grass",90,"Feet on the ground",
      "The bird flies towards the shore. The family tears its feet on the bamboo grass in pursuit. Their song measures the difference between flight and walking."],
    ["salt","Salt water","wave",90,"A song in the sea",
      "The mourners wade into salt water after the bird. They compare their unsteady movement to plants in a riverbed."],
    ["perch","Seaside","bird",90,"The fourth lament",
      "The bird alights by the sea. The fourth song follows the edge of the water. The narrator connects all four songs to the later burial rites for sovereigns."],
    ["shiki","Shiki","mound",90,"A second departure",
      "The bird flies on to Shiki in Kafuchi. Here a second mausoleum takes the white bird’s name. Even this burial fails to hold it. It takes wing again."],
  ]);
  add(2, "Jin-gō and the heir", "Mourning ship",
    "The crossing and the struggle over the heir follow the account’s own claims. The last pursuit belongs to the armies.", [
    ["shiragi","Shiragi","gate",98,"The staff at the gate",
      "In the account of the expedition, a wave carries the ship inland. Jin-gō sets her staff at the chieftain’s gate and crosses back. The story attributes a pledge of service to him."],
    ["umi","Umi","wave",98,"A birth delayed",
      "She ties a stone at her waist to delay the birth. The child is born at Umi after the return to Tsukushi. The narrator places the stone in another village."],
    ["trout","Tamashima","hook",99,"Thread and rice",
      "At Tamashima she takes a meal on the riverbank. From a shoal she uses threads from her skirt and grains of rice to fish for trout."],
    ["mourning","Mourning ship","boat",100,"A false report",
      "On the way to Yamato she puts the child on a funeral vessel and spreads a report of his death. Oshikuma expects an empty ship. Troops land from it instead."],
    ["bowstrings","Yamashiro","bow",100,"Strings kept in the hair",
      "The heir’s commander breaks his bowstrings and pretends to surrender. When his opponents put their arms aside, the heir’s men restring their bows with spares kept in their hair."],
    ["defeat","Afumi","wave",100,"The defeated pair",
      "The opposing forces rally at Afusaka and lose at Sasanami. Driven onto the water, Oshikuma and his commander sing from a vessel and plunge into the sea of Afumi."],
  ]);
  add(2, "The red jewel", "Two landfalls",
    "This inset tale looks back in time. The red jewel becomes Princess Akaru. Her husband can follow her boat only as far as the passage. The gap marks a change of traveller.", [
    ["lagoon","Agu lagoon","wave",114,"The jewel’s keeper",
      "A woman sleeps beside the lagoon in Shiragi and later gives birth to a red jewel. A man who has watched her asks for the jewel and carries it wrapped at his side."],
    ["valley","Rice valley","field",114,"A payment for release",
      "The man drives a cow loaded with food for workers to his field. Ama-no-hi-boko accuses him of planning to kill the animal. The man hands over the jewel for his freedom."],
    ["couch","The couch","jewel",114,"A wife leaves",
      "Placed beside the prince’s couch, the jewel becomes a woman. The prince marries her. When he repays her care with insults she leaves in secret for her ancestral land."],
    ["akaru","Naniha","boat",114,"The successful crossing",
      "The woman lands at Naniha, where the account identifies her as Princess Akaru of the Hime-goso shrine. Her husband sets out in pursuit."],
    ["refusal","The passage","gate",114,"The second vessel",
      "The account turns from Akaru’s landing to her husband’s attempted approach. His pursuit brings him to the passage, where the deity bars him.", null, "Akaru has landed. Her pursuer cannot enter Naniha."],
    ["tajima","Tajima","wave",114,"Entry refused",
      "Ama-no-hi-boko turns back and lands in Tajima. The account leaves the separated couple on different shores. It gives the wife a shrine in Naniha and the husband another landfall."],
  ]);

  add(3, "Nin-toku", "The island as excuse",
    "Watching Kuro’s boat from above gives way to a journey of his own. His song names several islands. The narrator records a stop at Ahaji before the crossing to Kibi.", [
    ["watch","Upper storey","palace",122,"Watching the boats",
      "Princess Kuro flees the empress’s jealousy. From an upper storey Nin-toku sings about Kuro’s departure by sea. The empress sends people to force her ashore."],
    ["island","Ahaji","isle",122,"An island prospect",
      "Nin-toku says he wants to see Ahaji. Once on the island he sings of the islands he can see, including Onogoro. His next destination is Kuro’s native land."],
    ["welcome","Kibi","hall",122,"Kuro as host",
      "Kuro receives him among the mountain fields of Kibi. The sovereign who watched her leave by sea is now a guest in her own country."],
    ["cabbage","Mountain fields","field",122,"The cabbage song",
      "He goes over to where Kuro picks cabbage for soup and sings of picking it together. As he departs her songs ask whose spouse is going towards Yamato."],
  ]);
  add(3, "Iha-no-hime", "News at sea",
    "She sails out to gather leaves and changes her route on hearing news of another marriage. At Tsutsuki she avoids the bearer of a song by changing doors.", [
    ["leaves","Land of Ki","tree",123,"Gathering for a feast",
      "The empress goes to Ki for aralia leaves. During her absence Nin-toku weds Yata-no-waki-iratsume. The news reaches a trailing boat in her party at the passage of Naniha."],
    ["mitsu","Cape Mitsu","boat",123,"An emptied boat",
      "An attendant catches up with the imperial vessel and repeats what she heard. The empress throws the cargo of leaves overboard. The text links this act to the name of the cape."],
    ["upstream","River ascent","river",123,"Bypassing the palace",
      "She turns away from the palace and takes the vessel upstream into Yamashiro. On the way she sings of the plants growing by the river."],
    ["nara","Mt Nara","peak",123,"A home in song",
      "At the entrance to the mountain she sings of wanting to see Takamiya in Kadzuraki. The song names a desired place. The next lodging the narrator records is elsewhere."],
    ["tsutsuki","Tsutsuki","hall",123,"A house in Yamashiro",
      "She turns back and stays with Nurinomi, a man from Kara. This house at Tsutsuki becomes the setting for the sovereign’s attempts to reach her through other people."],
    ["doors","Two doors","gate",124,"Kuchiko in the rain",
      "When Kuchiko kneels at one door, she goes out the other. The water reaches his waist in the courtyard. His sister’s song draws a question from the empress.", "rain"],
  ]);
  add(3, "Medori and Hayabusa-wake", "The loom song",
    "The envoy marries the woman he was asked to approach on another’s behalf. Two songs expose the couple and two more accompany their flight.", [
    ["weaver","Medori’s loom","loom",126,"For the Falcon-Lord",
      "Nin-toku stands on the sill and asks whom Medori is weaving for. Her song names the Falcon-Lord. He leaves, then hears her sing to her husband about catching a wren. He raises an army."],
    ["kurahashi","Mount Kurahashi","peak",126,"A hand on the climb",
      "The couple flee up a steep mountain. In Hayabusa-wake’s first song Medori takes his hand to clamber over the rocks. In his next, their climbing together makes the slope seem easy."],
    ["soni","Soni in Uda","blade",126,"End of the flight",
      "The couple get as far as Soni. Here the pursuing army catches and kills them. The two climbing songs end before the soldiers appear."],
  ]);
  add(3, "Ohoke and Woke", "Names in song",
    "The boys who disappear in Harima turn up there again in the search for a successor. Their change of status begins at a furnace.", [
    ["karibawi","Karibawi","meal",149,"A meal interrupted",
      "The sons of Ichinobe flee on hearing of the attack on their father. While they are eating in Yamashiro a man with a tattooed face takes their food. When they ask his name he identifies himself by his work as a boar-herd."],
    ["kusuba","Kusuba","river",149,"Across the river",
      "After meeting the boar-herd the brothers flee across the Kusuba. On the far side they reach Harima, where they can pass for workers in a local household."],
    ["hiding","Harima","hall",149,"The house of Shizhimu",
      "They enter Shizhimu’s household and conceal their identities, working with horses and cattle. The account leaves them here for a succession of other episodes."],
    ["dance","Furnace","flame",164,"A reluctant dance",
      "At a feast the two fire tenders defer to each other over who should dance first. The younger boy’s chant reveals their descent from Ichinobe. Wodate hears it and takes a prince on each knee.", "dance", "The account leaves the brothers in hiding and returns to them at the feast after Sei-nei’s death."],
    ["shelter","New palace","palace",164,"Word to the capital",
      "Wodate houses the brothers in a temporary palace and sends a courier to the capital. News of them reaches their aunt, Ihi-toyo."],
    ["summons","Royal court","gate",164,"A summons",
      "Delighted at the report, Ihi-toyo calls them up to the palace. The account carries them from tending the fire back to court without describing a return itinerary."],
  ]);
  add(3, "Oki-me", "The king’s bell",
    "The woman who knows a burial site receives a name and a house beside the palace. The bell gives the king a way to call her back each day.", [
    ["origin","From Afumi","peak",167,"An offer of help",
      "Woke seeks his father’s bones. An old woman comes from Afumi with two pieces of knowledge. She can locate the burial place and identify the remains by the teeth."],
    ["woke","Woke’s palace","palace",167,"A name for remembering",
      "Searchers recover the bones and inter them east of Kaya moor before their removal to the capital. Woke summons the woman and rewards her memory with the name Oki-me."],
    ["oki","Oki-me’s house","hall",167,"Within call",
      "The king has a house built for her near the palace. The court summons her daily. In his song the sound of the bell accompanies her approach."],
    ["bell","Great hall","bell",167,"A leave-taking",
      "A bell by the hall door is Woke’s signal. Oki-me asks to go home because of her age. As he sees her off he sings about the mountains that will hide her from sight."],
  ]);
  add(3, "Three reigns", "Transfers to Shinaga",
    "Read the three notices separately. A gap separates a palace from a grave and one reign from the next. Only the two transfers to Shinaga have arrows.", [
    ["ikeno","Ikeno-be","palace",178,"Yō-mei’s residence",
      "The notice puts Yō-mei at Ikeno-be for three years. A list of children intervenes before the notice turns to his burial."],
    ["ihare","Lake Ihare","mound",178,"The first site",
      "Chamberlain places the first mausoleum beside Lake Ihare. This is his reading of the place name. No account of the funeral links it to the palace.", null, "The genealogy intervenes before the burial notice."],
    ["middle","Middle tomb","mound",178,"A transfer to Shinaga",
      "Yō-mei’s mausoleum is moved to the middle sepulchre at Shinaga. The notice gives the destination but leaves both occasion and route unstated."],
    ["shibakaki","Shibakaki","palace",179,"Su-jun’s residence",
      "Su-jun’s four-year reign is placed at Shibakaki in Kurahashi. The palace and the burial mound share the place name.", null, "A new sovereign’s notice begins."],
    ["hill","Kurahashi","mound",179,"One grave",
      "Su-jun’s grave stands on the mound at Kurahashi. The brief notice ends here without a transfer.", null, "The notice lists a burial site without a procession."],
    ["woharida","Woharida","palace",180,"Sui-ko’s residence",
      "The final notice locates the empress’s thirty-seven years of rule at the palace of Woharida. The only movement it records concerns her tomb.", null, "The last reign begins."],
    ["ohonu","Ohonu","mound",180,"The hilltop grave",
      "The mound of Ohonu was the earlier site of Sui-ko’s mausoleum. This location appears only as the point of departure in the last sentence.", null, "The narrative turns from reign to burial."],
    ["shinaga","Great tomb","mound",180,"The last transfer",
      "The empress’s mausoleum goes to the great sepulchre at Shinaga. The epithet distinguishes her destination from Yō-mei’s middle sepulchre. Here Chamberlain prints the end of the work."],
  ]);
}

function plan() {
  const anchors = {
    door:[350,263], room:[167,270], vines:[462,340], bamboo:[617,319], foot:[779,340],
    inside:[254,747], opening:[560,747], outside:[813,747],
  };
  const spots = {
    door:["Palace door",-51], room:["Inner room",-19], vines:["Grapes",44],
    bamboo:["Shoots",51], foot:["Three peaches",44],
    inside:["Rock dwelling",-40], opening:["Open door",32], outside:["Outside",40],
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
  // The two threshold plans keep the original source numbers of IX and XVI.
  const planSources = sources.slice(0,2);
  const routes = [flight,exit];
  const miniatures = [];
  const shrink = ([x,y])=>[K.round(15+x*.475),K.round(4+y*.475)];
  for (const p of passages) p.via = p.via.map(shrink);
  for (const [key,[name,offset]] of Object.entries(spots)) {
    anchors[key] = shrink(anchors[key]);
    settlements[name].at = anchors[key];
    settlements[name].offset[1] = Math.round(.55*offset);
  }
  const titles = {
    "§9 · The chase":[232,36,0,18,"region"], "Izanagi runs from Hades":[232,62,0,17,"plain"],
    "At the Even Pass":[555,32,0,16,"region"], "The stone divides them":[555,51,0,15,"warning"],
    "Izanami":[481,207,0,16,"plain"], "Izanagi":[609,207,0,16,"plain"],
    "§16 · The emergence":[214,255,0,17,"region"], "Amaterasu comes out":[215,275,0,15,"plain"],
    "The mirror":[380,269,0,14,"warning"], "Sounding board":[372,448,0,14,"plain"],
    "After the crossing":[555,261,0,16,"region"], "The rope bars retreat":[555,279,0,15,"warning"],
    "Inside":[488,356,0,17,"plain"], "Amaterasu":[604,435,0,16,"plain"],
    "I · The age of the gods":[1225,54,0,18,"region"],
    "Read each path separately":[1225,83,0,18,"plain"],
    "Arrows follow movement":[1225,114,0,16,"warning"],
    "Dots carry voices":[1225,136,0,16,"plain"],
    "Gaps break the path":[1225,158,0,16,"plain"],
    "II · The earlier sovereigns":[350,491,0,20,"region"],
    "III · The later sovereigns":[1050,491,0,20,"region"],
  };
  const regions = {
    "The Even Pass":panel(0,0,700,231),"The heavenly rock dwelling":panel(0,231,700,460),
    "I · Journeys of the deities":panel(700,180,1400,460),
    "II · From Jim-mu to Ō-jin":panel(0,460,700,960),
    "III · From Nin-toku to Sui-ko":panel(700,460,1400,960),
  };
  const strips = [0,0,0,0];
  const pairById = {
    call:"Susanoo’s order", sea:"The closing of the sea", "question-hi":"Who hears his question?",
    rain:"Kuchiko at the two doors", dance:"The younger boy’s chant",
  };
  itineraries((volume,name,subtitle,note,rows)=>{
    const row = strips[volume]++;
    const left = volume===2 ? 0 : 700;
    const y = volume===1 ? 240+89*row : 542+73*row;
    const tint = row%2 ? rust : teal;
    const first = rows[0][3], last = rows.at(-1)[3];
    const section = "§" + first + (last!==first ? "–"+last : "");
    titles[section+" · "+name+" · "+subtitle] = [left+350,y-21,0,16,row%2?"warning":"plain"];
    const visits = rows.map(([key,placeName,icon,n,label,text,item,gap],i)=>{
      const x = left+64+Math.round(i*572/(rows.length-1));
      if (anchors[key] || settlements[placeName]) throw Error("Duplicate Kojiki station " + key);
      const at = anchors[key] = [x,y];
      settlements[placeName] = {at,offset:[0,28],major:true,kind:"illustrated"};
      miniatures.push(place(station(icon),...at));
      if (i) {
        const from = rows[i-1][1], prev = settlements[from].at[0];
        const via = [[(x+prev)/2, y+(i%2?-4:4)]];
        passages.push({from,to:placeName,directed:true,...(gap ? {break:gap} : {via})});
        if (!gap) miniatures.push(surface(arrow([[prev+21,y],...via,[x-21,y]],
          {tail:2,neck:3,head:9,length:10}),tint));
      }
      const url = source(n);
      if (!planSources.includes(url)) planSources.push(url);
      const refs = [planSources.indexOf(url)];
      return {id:"kojiki/"+key,place:placeName,label,
        locator:"Chamberlain · volume "+roman[volume]+" · "+roman[n]+" · "+label,
        refs,note:text,...(item && {links:[{label:pairById[item],hash:"#kojiki?item="+item}]})};
    });
    routes.push({name,note:section+" · "+note,tint,visits,stops:visits.map(v=>v.place),
      refs:[...new Set(visits.flatMap(v=>v.refs))],major:true});
  });
  return { ...common, id:"kojiki-land", name:"Ways across", sources:planSources, anchors,
    note:"Read the two plans at upper left from above. The still pictures to their right show what happens after the paths end. Below the title and across the lower half, each strip follows one story. Gaps separate accounts or leave a journey unreported. The pictures, angles and spacing are imagined. Arrows show the order of movement, with no common distance or compass direction.",
    geography:{chart:"land",survey:true,climate:"none",allEstimated:true,panels:{x:[700],y:[460]},cartouche:[890,52]},
    land:{coast:[]}, scene:group(place(view,15,4,{scale:.475}),line([[23,231],[680,231]],1.2),
      line([[727,190],[1373,190]],1.2),miniatures),
    passages, books:[{title,routes,sources:planSources,
      limits:"Basil Hall Chamberlain, 1882. Selected crossings in all three volumes. Names generally follow Chamberlain, with familiar names for the gods. The first path stops before Izanagi blocks the pass. XXIII names the pass again and leaves the stone’s fate unstated. The final three notices give residences and burials. Arrows there mark only explicit transfers."}],
    places:{settlements,titles,regions},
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
