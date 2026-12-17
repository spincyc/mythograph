// node tools/generators/conference-of-the-birds.js [data/conference-of-the-birds[-land]]
// Verse cues mark section openings in Garcin de Tassy’s French translation.
// In particular XLV, 4176 introduces the inset, not just the mirror scene.
const path = require("node:path");
const fs = require("node:fs");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { writeJSON, writeSheet } = require("../kit/write");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");

const group = "conference-of-the-birds", title = "The Conference of the Birds";
const common = { title, companion: group, author: "Farid al-Din Attar", category: "Classical & mythic", preview: [0, 0, 1400, 960] };
const plate = require("../../data/plates/sacred.json")[group];
const opening = "Numbers mark the beginnings of sections in J. H. Garcin de Tassy’s French translation of 1863.";
const count = 30;
const round = pts => pts.map(p => p.map(K.round));

// The two readings draw from different parts of the same text.
function reading() {
  const sources = [];
  function cite(row, note, also = []) {
    const [where, , claim, ref] = plate.events[row - 1];
    const locator = where.replace("v. ", "from ");
    const refs = [ref, ...also].map(i => {
      const url = plate.sources[i - 1][1];
      if (!sources.includes(url)) sources.push(url);
      return sources.indexOf(url);
    });
    return { locator, refs, note: note || claim };
  }
  return { sources, cite };
}

function mirror() {
  const { sources, cite } = reading(), spec = [];
  const add = m => spec.push(m);
  const words = (x, y, text, size, style = "label", tint) => add({ mark: "text", at: [x, y], text, size, style, tint });
  const border = (points, tint, weight = 1.6, fill) => add({ mark: "shape", points: round(points), tint, weight, fill });
  const item = (id, name, row, note) => ({ id, name, ...cite(row, note), books: [title] });
  const card = (id, name, row, note, x, y, w, h, label, size, tint, extra = {}) => add({
    mark: "card", shape: "plain", title: label, size, tint, box: [x-w/2, y-h/2, w, h],
    ...item(id, name, row, note), ...extra,
  });
  const line = (points, tint, weight = 1.3, style) => add({ mark: "rule", points, tint, weight, line: style });

  // The same thirty eyes encircle both names. No individual can be
  // identified from a speech early in the poem.
  const cx = 947, cy = 464;
  for (const [r, weight, tint] of [[338, 1.5, "gold"], [330, 5, "teal"], [320, 1.6, "gold"],
    [214, 2, "teal"], [206, 1.3, "gold"]]) {
    border(K.arc(cx, cy, r, r, 0, 360, 120), tint, weight);
  }
  for (let i = 0; i < count; i++) {
    const turn = pts => K.turned(pts, i * 360 / count).map(([x,y]) => [cx+x, cy+y]);
    const head = K.smooth([[-6,-234], [-14,-241], [-17,-258], [-24,-285], [-11,-280],
      [-15,-306], [3,-294], [19,-268], [17,-247], [7,-233]], 8);
    border(turn([...head, [0,-220], head[0]]), "teal", 2.2, "teal");
    border(turn([[-11,-272],[-2,-279],[-7,-291],[9,-274],[12,-261]]), "gold", 2.2);
    border(turn([[-6,-235],[0,-241],[7,-235],[0,-220],[-6,-235]]), "gold", 1.4, "gold");
    add({ mark: "dot", at: round(turn([[0,-252]]))[0], r: 6.4, tint: "teal" });
  }
  words(cx, 322, "The mirror", 20, "heading", "teal");
  card("company", "The company in the mirror", 19,
    "The birds recognise their own faces. In the French spelling sî morg, their number and their kind together sound like the name of the sovereign.",
    cx, 391, 282, 100, "sî morg", 60, "teal", { text: "Thirty birds" });
  card("simorg", "The Simorg", 19,
    "When they turn to the sovereign they see the thirty. When they turn to themselves they see the Simorg. Each look changes what the name can mean.",
    cx, 548, 282, 100, "Simorg", 60, "teal", { text: "The sovereign they sought" });
  add({ mark: "link", from: "company", to: "simorg", arrow: "both", weight: 3.6, tint: "teal",
    ...item("reflection", "Looking both ways", 19, "The same company looks out and looks back. The play on the two names follows the moment when the birds have read about their deeds.") });
  words(cx, 626, "Whose faces?", 23, "caption", "teal");

  words(682, 52, "On the road", 17, "heading", "gold");
  card("measure", "A question in parasangs", 6,
    "Who has come back with a measurement? The hoopoe answers the question in parasangs with seven valleys.",
    682, 90, 334, 50, "How many parasangs?", 30, "gold");
  words(1190, 52, "At court", 17, "heading", "teal");
  card("arrival", "The exhausted survivors", 14,
    "Thousands set out. Thirty reach the court exhausted. The poem gives no roll of names that would let us pick out the nightingale or another speaker.",
    1190, 90, 322, 50, "Thirty birds arrive", 30, "teal");
  line([[846,82],[1028,82]], "gold", 2, "dotted");

  // Two passages on a single unfurled page. The inset belongs between
  // the opening of the door and the birds’ reading, never on their road.
  const x = 284;
  card("challenge", "The chamberlain’s question", 15,
    "The chamberlain asks the survivors to say who they are. The company can give its own account before anyone sets a written one before it.",
    x, 231, 450, 56, "Who are you?", 33, "ink", { text: "The chamberlain questions the survivors" });
  card("door", "The door opens", 16, "A door opens and the curtains draw back. Before the birds can read, the poem takes us to another court.",
    x, 286, 404, 38, "The curtains part", 23, "gold");
  border([[74,346],[488,346],[488,759],[74,759],[74,346]], "gold", 2, "paper");
  for (const y of [345,759]) {
    const curl = K.arc(71,y,14,17,90,270,12);
    border([...curl, ...K.arc(493,y,14,17,270,450,12), curl[0]], "gold", 1.8, "gold");
    border(K.arc(493,y,8,16,0,360,14), "gold", 1.3, "paper");
  }
  words(x,403,"A story within the story",16,"heading","red");
  card("brothers", "Joseph’s brothers", 17,
    "Joseph hands his brothers a document they themselves wrote. They recognise the writing, yet cannot read a line. Their predicament interrupts the encounter at the Simorg’s court.",
    x,456,348,68,"Joseph’s brothers",35,"red", { shape:"page", line:"dashed", weight:2 });
  words(x,524,"They know the hand but cannot read.",23,"caption","red");
  line([[102,552],[466,552]], "gold", 1.4, "double");
  words(x,594,"Back at court",16,"heading","teal");
  card("deeds","The birds read their deeds",18,
    "The birds find their deeds set down in writing. Where the brothers could recognise only the hand, the birds can read what they themselves have done.",
    x,645,348,68,"The birds",35,"teal", { shape:"page", weight:2 });
  words(x,714,"They read their deeds.",23,"caption","teal");
  add({ mark:"link", from:"brothers", to:"deeds", via:[[516,456],[553,456],[553,645],[516,645]], bend:"elbow", arrow:"end",
    tint:"red", line:"dashed", weight:2.3, ...item("inset","Two groups of readers",17,
      "Recognition fails to become reading for Joseph’s brothers. Back with the birds, reading makes the recognition in the mirror possible.") });

  card("otherwise","If forty or fifty had come",19,
    "The court allows that forty or fifty visitors would have seen as many faces. The mirror answers the company before it. Thirty cannot fix the Simorg’s permanent form.",
    x,862,348,94,"If forty or fifty came",25,"gold", { text:"As many faces would have appeared", shape:"box", line:"dashed",weight:2 });
  words(735,845,"After the reflection",16,"heading","teal");
  card("dissolve","Disappearance",20, "The thirty disappear into the Simorg. Their count belongs to the moment of arrival.",
    735,887,373,56,"The birds disappear",31,"teal");
  words(1162,845,"The poet asks",16,"heading","gold");
  card("after","Immortality after annihilation",21,
    "A further meditation asks how immortality can follow annihilation. It comes after the birds disappear and gives no further stage of travel.",
    1162,887,387,56,"What can live on?",31,"gold");
  add({ mark:"link", from:"dissolve", to:"after", arrow:"end", tint:"gold", weight:2.1,
    ...item("commentary","From encounter to commentary",21,"The narrative gives way to a question about what can follow the loss of self.") });

  return {
    id:group, name:"Writing and reflection", sources,
    note:"Read the scroll first. The broken line takes us into Joseph’s story and back. Each eye around the mirror stands for one arrival. The two names share that circle even when the court imagines a different number.",
    geography:{ chart:"diagram", archetype:"board", cartouche:[x,109], subtitle:"Who can read the writing?", spec },
    books:[{ title,sources,routes:[], limits:opening+" The writing, the play on sî morg and the disappearance all follow the opening at 4176. The mirror’s thirty faces belong to this company alone." }],
  };
}

// Three illuminated panels, all on the same page. The hoopoe addresses
// the valley descriptions. The birds at the door have no identifying marks.
const umber = "#493032", rust = "#b64c2e", gold = "#d9a33f", cream = "#f6e7b9", teal = "#33756f";
const paint = (pts,tint) => K.shape(pts,"interior",tint);
const contour = (pts,weight = 1) => K.line(K.smooth(pts,10),weight);

function hoopoe() {
  const plumes = K.times(10, i => K.place(K.group(
    paint([[-6,0],[-10,-68],[-6,-91],[0,-96],[7,-90],[11,-68],[6,-40],[4,0]], i%2 ? "#dc903e" : "#e7a558"),
    paint([[-8,-80],[-6,-91],[0,-96],[7,-90],[9,-76],[1,-70]],umber),
    paint([[-9,-67],[-8,-74],[1,-67],[9,-70],[11,-62],[1,-58]],cream)
  ), 49,-63,{turn:-108+i*13,scale:1.08-i*.027}));
  const branch = K.smooth([[-136,102],[-61,95],[28,89],[117,70],[154,52]],18);
  return K.group(
    paint(K.ribbon(branch,14,3), "#795333"),
    K.times(4, i=>K.place(paint([[0,0],[8,-15],[27,-19],[16,-5]],teal),102+i*14,71-i*6,{turn:i%2 ? 52:-26})),
    [-1,1].map(s => K.line([[s*15+6,46],[s*15+8,73],[s*18+14,85],[s*18+24,86],[s*18+27,92]],2.5)),
    paint([[-46,5],[-168,76],[-160,90],[-145,88],[-138,101],[-48,47]],umber),
    paint([[-116,47],[-107,42],[-78,65],[-92,74]],cream),
    plumes,
    paint(K.smooth([[-75,36],[-52,2],[-9,-24],[25,-55],[32,-78],[54,-89],[78,-74],
      [72,-49],[62,-31],[65,11],[50,43],[11,58],[-17,55]],12,true),"#da8944"),
    paint(K.smooth([[-88,44],[-41,-5],[-9,-18],[24,-6],[25,14],[7,32],[-45,44]],10,true),umber),
    K.times(4,i=>K.place(paint([[-8,0],[1,-6],[9,10],[23,20],[40,24],[33,31],[12,23]],cream),
      -67+i*17,25-i*13,{turn:-17+i*6,scale:.89})),
    paint([[69,-73],[94,-71],[134,-62],[165,-45],[134,-56],[95,-64],[69,-62]],umber),
    paint(K.ring(57,-67,9),cream), paint(K.ring(58,-67,5),umber),
    contour([[37,-51],[43,-42],[60,-35]],1.3),
    K.times(4,i=>contour([[31+i*3,-26+i*15],[44,-20+i*15],[54-i*3,-24+i*15]],.8)),
  );
}

function court() {
  const span = 336, top = -524;
  return K.group(
    [teal,gold,cream,teal,cream].map((tint,i) => K.arch(-span/2+7*i,top+i*9,span-14*i,-top-i*9,{style:"pointed",tint})),
    K.sun(0,-388,48,gold),
    [-1,1].map(s => K.group(
      K.column(s*149,-223,15,225,gold),
      K.times(8,i => paint(K.turned(K.box(-5,-5,10,10),45).map(([a,b])=>[s*149+a,b-211+i*27]),teal)),
    )),
    F.curtains(0,-325,{w:241,h:323,swags:5,tint:rust}),
    // Five columns of six alike. No count is drawn at a valley.
    K.times(count,i => F.bird((i%5-2)*36,-255+Math.floor(i/5)*44,{scale:1.72,tint:teal})),
    K.times(3,i => paint(K.box(-168-i*3, i*7, 336+i*6,7), i===1 ? teal:gold)),
    K.times(3,i => K.line([[-171-i*3,24+i*8],[171+i*3,24+i*8]],1)),
  );
}

// The valleys form a column of paired slopes, one opening for each lesson.
// The equal gaps keep the section order while leaving distances undefined.
function valley(side, index, y) {
  const random = K.dice(65+index*9+side);
  const crest = [[-70,17],[-54,-10],[-46,1],[-21,random(-43,-21)],[-10,-8],[3,-18],[27,3],[63,24]];
  const tint = ["#ae8660","#cc673e","#46807d","#8395a8","#ce9a44","#9d7371","#b4ab91"][index];
  return K.place(K.group(
    paint([...crest,[86,34],[25,30],[-30,35],[-69,26]],tint),
    paint([crest[3],[-39,9],[-24,2],[-14,19],[8,25],[-5,-1],crest[4]],K.shade(tint,.81)),
    paint([crest[3],[-34,crest[3][1]/2],[-28,-13],[-21,-10],[-20,-19],[-14,-13]],cream),
    contour([[-66,26],[-42,14],[11,24],[56,28]],1.3),
    K.times(7,i=>K.line([[3+i*6,-14+i*5],[10+i*6,-3+i*4]],.8,"wall",1.6))
  ), 700+side*200,y,{flip:side>0});
}

function valleys() {
  const { sources, cite } = reading();
  const anchors = { assembly:[211,761], halt:[211,525], court:[1183,680] };
  const site = (at,dy) => ({ at, offset:[0,dy],kind:"illustrated",major:true });
  const settlements = {
    "The assembly":site(anchors.assembly,55),
    "The halt for questions":site(anchors.halt,38),
    "The Simorg’s court":site(anchors.court,79),
  };
  const titles = {
    "The lot falls to the hoopoe":[211,236,0,21,"plain"],
    "Thousands set out":[211,881,0,23,"plain"],
    "How many parasangs?":[700,64,0,32,"warning"],
    "The guide names seven valleys":[700,105,0,22,"plain"],
    "No one brings back a measure":[700,914,0,20,"plain"],
    "Beyond the valleys":[1183,72,0,23,"region"],
    "The curtains part":[1183,114,0,21,"plain"],
    "Thirty arrive":[1183,820,0,31,"warning"],
    "Who are they?":[1183,881,0,23,"plain"],
  };
  const parts = [
    K.place(hoopoe(),211,405,{scale:.94}),
    K.place(court(), ...anchors.court),
    // The unnumbered assembly is a wash of distant wings.
    F.flock(205,725,{w:286,h:92,n:51,scale:1.05,seed:25}),
    F.flock(217,752,{w:253,h:43,n:24,seed:12}),
    [[96,710],[152,676],[220,709],[264,657],[320,705]].map(([x,y],i)=> F.bird(x,y,{scale:1.8,tint:umber,turn:-22+i*4})),
    [-1,1].map(s=>{
      const x = 700+s*295;
      return K.group(K.line([[x-3,45],[x-3,915]],1),K.line([[x+3,45],[x+3,915]],1),
        K.times(8,i=>paint([[x,103+i*106],[x+8,117+i*106],[x,131+i*106],[x-8,117+i*106]],gold)));
    }),
  ];
  const item = (id,label) => [{hash:"#"+group+"?item="+id,label}];
  const visits = [
    { id:"birds/assembly", place:"The assembly", label:"Who will guide them?",
      ...cite(1,"The birds seek a king. A story tells of the Simorg’s feather falling in China. The nightingale needs only the rose. A later drawing of lots gives the hoopoe the lead.",[2]),
      locator:"II · from 658 and 712, III · from 725, XV · from 1565" },
    { id:"birds/halt", place:"The halt for questions", label:"A pause on the road",
      ...cite(5,"The guide takes a seat. Much later in this exchange a bird asks how many parasangs lie ahead. The hoopoe knows of no traveller who brought the distance back.",[3]),
      locator:"XVI · from 1601, XXXVIII · from 3202", links:item("measure","The unanswered measure") },
    { id:"birds/court", place:"The Simorg’s court", label:"Thirty reach the door",
      ...cite(14,"Of the thousands who leave, thirty arrive exhausted. The chamberlain asks them to identify themselves. A door opens and the curtains part."),
      locator:"XLV · from 4104 and 4164", links:[...item("deeds","What they can read"),...item("otherwise","If forty or fifty came")] },
  ];
  const lessons = [
    ["search","Search","Trial follows trial","The first valley demands repeated trials. It opens the answer to the question of distance."],
    ["love","Love","Become fire","In the second valley the hoopoe asks the traveller to become fire."],
    ["knowledge","Knowledge","A path for each traveller","How each traveller passes through Knowledge depends on what that traveller can grasp. Even a single valley gives no common measure."],
    ["independence","Independence","A cold wind changes scale","A cold wind upsets familiar measures of size in the fourth valley."],
    ["unity","Unity","Many appear as one","What seemed many comes together. The lesson anticipates a company that will hear its own number in one name."],
    ["wonder","Astonishment","A cry of bewilderment","The sixth valley gives bewilderment a voice. The traveller laments."],
    ["poverty","Poverty and annihilation","What words can reach it?","In XXXVIII the guide pairs pauvreté with anéantissement. The heading of XLIV pairs dénuement with mort. Both describe the seventh valley, where description itself falters."],
  ];
  const hills = [];
  const talk = lessons.map(([id,name,caption,note],i) => {
    const y = 183+i*109;
    anchors[id] = [700,y-38];
    settlements[name] = site(anchors[id],31);
    titles[caption] = [700,y+24,0,19,"plain"];
    for (const s of [-1,1]) {
      parts.push(valley(s,i,y));
      hills.push([[700+s*254,y+37],[700+s*218,y+45],[700+s*186,y+38],[700+s*158,y+42]]);
    }
    return { id:"valleys/"+id, place:name, label:"Valley "+(i+1),
      ...cite(i+7,note,i===6 ? [3]:[]), ...(i===6 ? { locator:"XXXVIII · from 3202, XLIV · from 3920" }:{}),
      links:item("measure","Why no distance?") };
  });
  const route = (name, note, visits) => ({name,note,major:true,stops:visits.map(v=>v.place),visits,
    refs:[...new Set(visits.flatMap(v=>v.refs))].sort()});
  const via = [[127,767],[75,727],[58,651],[83,594],[120,529]];
  const cut = (a,b,why) => ({from:a.place,to:b.place,directed:true,break:why});
  const passages = [
    {from:visits[0].place,to:visits[1].place,directed:true,via},
    cut(visits[1],visits[2],"XXXVIII–XLIV give the hoopoe’s lessons. XLV resumes the story with the losses and the survivors at court."),
    ...talk.slice(1).map((v,i)=>cut(talk[i],v,v.locator+" · The hoopoe describes the next valley. No individual crossing is recounted.")),
  ];
  return {
    id:group+"-land",name:"The seven valleys",sources,anchors,passages,
    note:"Start at the assembly below the hoopoe. Read down the middle in the order the guide speaks. The birds reappear at the door on the right. These are imagined scenes. The slopes, the path to the halt and the doorway give no distances or bearings.",
    geography:{ chart:"land",climate:"none",allEstimated:true,cartouche:[211,73],panels:{x:[405,995]} },
    places:{ settlements,titles,regions:{
      "The guide":[23,21,372,917],"The seven lessons":[416,21,568,917],"The arrivals":[1005,21,373,917],
    }},
    land:{ hills,roads:[{kind:"track",points:[anchors.assembly,...via,anchors.halt]}] },
    scene:K.group(parts),
    books:[{ title, sources, limits:opening+" The English valley names are glosses. The count belongs to the court. The account gives no losses by valley.",
      routes:[
        route("The birds","II, XV–XVI and XLV. The assembly chooses a guide. After the pause for questions, the poem passes over the individual crossings and counts the survivors.",visits),
        route("The hoopoe’s lessons","XXXVIII–XLIV. Follow the seven descriptions in order. Each speaks of a condition of passage. The guide supplies neither dates nor distances.",talk),
      ],
    }],
  };
}

function write(sheet) {
  const { id, anchors, ...body } = sheet;
  const dir = process.argv[2] || path.join(__dirname, "../../data", id);
  const { spec } = writeSheet(dir, { ...common, id, ...body });
  if (anchors) {
    // writeSheet validates actual coordinates before we give them names.
    const keys = new Map(Object.entries(anchors).map(([k,p]) => [p,k]));
    const resolve = v => keys.get(v) ?? (Array.isArray(v) ? v.map(resolve) :
      v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k,p]) => [k,resolve(p)])) : v);
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    for (const name of ["land", "places", "passages"]) writeJSON(path.join(dir, name + ".json"), resolve(body[name]));
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  if (bytes >= plateLimit(world)) throw Error(id + " exceeds the thumbnail budget");
  console.log(id, bytes, "bytes of", plateLimit(world));
}
if (!process.argv[2] || path.basename(process.argv[2]) === group) write(mirror());
if (!process.argv[2] || path.basename(process.argv[2]) === group+"-land") write(valleys());
