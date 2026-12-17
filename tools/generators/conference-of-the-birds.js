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
const opening = "Verse numbers mark the beginnings of sections in J. H. Garcin de Tassy’s French translation of 1863.";
const count = 30;
const round = pts => pts.map(p => p.map(K.round));

// Keep references local to each sheet even when the same comparison
// occurs in both. Look up section cues so adding a plate row keeps addresses stable.
const witnesses = [
  [plate.sources[0][1], "Invocation I II III IV V VI VII VIII IX X XI XII"],
  [plate.sources[1][1], "XIII XIV XV XVI XVII XVIII XIX XX XXI XXII"],
  ["https://remacle.org/bloodwolf/arabe/attar/oiseaux2.htm", "XXIII XXIV XXV XXVI XXVII XXVIII XXIX XXX XXXI XXXII XXXIII XXXIV"],
  [plate.sources[2][1], "XXXV XXXVI XXXVII XXXVIII XXXIX XL XLI"],
  [plate.sources[3][1], "XLII XLIII XLIV XLV Epilogue"],
];
const byChapter = new Map(witnesses.flatMap(([url,chapters])=>chapters.split(" ").map(ch=>[ch,url])));
const edition = opening+" In his preface (p. ix) Garcin de Tassy reports that Persian manuscripts differ over the epilogue. Apart from the anecdote at 4516, the Hindustani and Turkish versions he consulted omit this ending. Our last scene follows his French text.";
function reading() {
  const sources = [];
  function index(source) {
    if (!sources.includes(source)) sources.push(source);
    return sources.indexOf(source);
  }
  function cite(verse, note, also = []) {
    const entry = plate.events.find(([cue])=>cue.endsWith(" · v. "+verse));
    if (!entry) throw Error("No section at verse "+verse);
    const [where, , , ref] = entry;
    return { locator:where.replace("v. ", "from "), refs:[ref, ...also].map(i=>index(plate.sources[i-1][1])), note };
  }
  function episode(locator, note) {
    const url = byChapter.get(locator.split(" ")[0]);
    if (!url) throw Error("Unknown chapter in "+locator);
    return { locator, note, refs:[index(url)] };
  }
  return { sources, cite, episode };
}

function mirror() {
  const { sources, cite, episode } = reading(), spec = [];
  const add = m => spec.push(m);
  const words = (x, y, text, size, style = "label", tint) => add({ mark: "text", at: [x, y], text, size, style, tint });
  const border = (points, tint, weight = 1.6, fill) => add({ mark: "shape", points: round(points), tint, weight, fill });
  const item = (id, name, verse, note) => ({ id, name, ...cite(verse, note), books: [title] });
  const card = (id, name, verse, note, x, y, w, h, label, size, tint, extra = {}) => add({
    mark: "card", shape: "plain", title: label, size, tint, box: [x-w/2, y-h/2, w, h],
    ...item(id, name, verse, note), ...extra,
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
  card("company", "The company in the mirror", 4176,
    "The birds recognise their own faces. In the French spelling sî morg, their number and their kind together sound like the name of the sovereign.",
    cx, 391, 282, 100, "sî morg", 60, "teal", { text: "Thirty birds" });
  card("simorg", "The Simorg", 4176,
    "When they turn to the sovereign they see the thirty. When they turn to themselves they see the Simorg. Each look changes what the name can mean.",
    cx, 548, 282, 100, "Simorg", 60, "teal", { text: "The sovereign they sought" });
  add({ mark: "link", from: "company", to: "simorg", arrow: "both", weight: 3.6, tint: "teal",
    ...item("reflection", "Looking both ways", 4176, "The same company looks out and looks back. The play on the two names follows the moment when the birds have read about their deeds.") });
  words(cx, 626, "Whose faces?", 23, "caption", "teal");

  words(682, 52, "On the road", 17, "heading", "gold");
  card("measure", "A question in parasangs", 3202,
    "Who has come back with a measurement? The hoopoe answers the question in parasangs with seven valleys.",
    682, 90, 334, 50, "How many parasangs?", 30, "gold");
  words(1190, 52, "At court", 17, "heading", "teal");
  card("arrival", "The exhausted survivors", 4104,
    "Thousands set out. Thirty reach the court exhausted. The poem gives no roll of names that would let us pick out the nightingale or another speaker.",
    1190, 90, 322, 50, "Thirty birds arrive", 30, "teal");
  line([[846,82],[1028,82]], "gold", 2, "dotted");

  // Two passages on a single unfurled page. The inset belongs between
  // the opening of the door and the birds’ reading, never on their road.
  const x = 284;
  card("challenge", "The chamberlain’s question", 4104,
    "The chamberlain asks for names, homes and the purpose of the journey. The thirty want to acknowledge their king. Ordered back, they wonder whether disgrace at his hands might itself be an honour.",
    x, 231, 450, 56, "Who are you?", 33, "ink", { text: "The chamberlain questions the survivors" });
  card("door", "The door opens", 4164, "Like the moth drawn to the flame, the birds insist they have nowhere else to turn. The chamberlain of grace opens a door and draws back a hundred curtains, one by one. The birds sit down and receive a text to read to the end.",
    x, 286, 404, 38, "The curtains part", 23, "gold");
  border([[74,346],[488,346],[488,759],[74,759],[74,346]], "gold", 2, "paper");
  for (const y of [345,759]) {
    const curl = K.arc(71,y,14,17,90,270,12);
    border([...curl, ...K.arc(493,y,14,17,270,450,12), curl[0]], "gold", 1.8, "gold");
    border(K.arc(493,y,8,16,0,360,14), "gold", 1.3, "paper");
  }
  words(x,403,"A story within the story",16,"heading","red");
  card("brothers", "Joseph’s brothers", 4176,
    "Malik demanded a receipt when he bought Joseph. All ten brothers certified the sale. As ruler in Egypt Joseph offers them gold to decipher a Hebrew document. They know the language and recognise their own writing, yet cannot read a line.",
    x,456,348,68,"Joseph’s brothers",35,"red", { shape:"page", line:"dashed", weight:2 });
  words(x,524,"They know the hand but cannot read.",23,"caption","red");
  line([[102,552],[466,552]], "gold", 1.4, "double");
  words(x,594,"Back at court",16,"heading","teal");
  card("deeds","The birds read their deeds",4176,
    "The birds can read what they themselves have done. Shame reduces them to dust like burnt charcoal. They find new life in the light of the Simorg before they see the reflection.",
    x,645,348,68,"The birds",35,"teal", { shape:"page", weight:2 });
  words(x,714,"They read their deeds.",23,"caption","teal");
  add({ mark:"link", from:"brothers", to:"deeds", via:[[516,456],[553,456],[553,645],[516,645]], bend:"elbow", arrow:"end",
    tint:"red", line:"dashed", weight:2.3, ...item("inset","Two groups of readers",4176,
      "Recognition fails to become reading for Joseph’s brothers. Back with the birds, reading makes the recognition in the mirror possible.") });

  card("otherwise","If forty or fifty had come",4176,
    "The court allows that forty or fifty visitors would have seen as many faces. The mirror answers the company before it. Thirty cannot fix the Simorg’s permanent form.",
    x,862,348,94,"If forty or fifty came",25,"gold", { text:"As many faces would have appeared", shape:"box", line:"dashed",weight:2 });
  words(735,845,"After the reflection",16,"heading","teal");
  card("dissolve","Disappearance",4176, "The thirty disappear into the Simorg as shadow disappears into sunlight. The way remains open, though both guide and traveller are gone.",
    735,887,373,56,"The birds disappear",31,"teal");
  words(1162,845,"The poet asks",16,"heading","gold");
  card("after","Immortality after annihilation",4241,
    "After a Sufi asks where Hallâj is among his ashes, the poet brings the birds back to themselves outside ordinary time. How can he explain their immortality? In the story of the vizier a son thought dead emerges from behind a curtain.",
    1162,887,387,56,"What can live on?",31,"gold",{ locator:"XLV · from 4233, 4241 and 4263" });
  add({ mark:"link", from:"dissolve", to:"after", arrow:"end", tint:"gold", weight:2.1,
    ...item("commentary","From encounter to commentary",4241,"The narrative gives way to a question about what can follow the loss of self.") });

  // Earlier ways of seeing and hearing surround the mirror. The bath
  // belongs to the poet’s prayer, after the stories at the court.
  const gloss = (id,name,titleText,caption,x,y,tint,locator,note) => add({
    mark:"card", id, name, title:titleText, text:caption, size:22, tint, shape:"box",
    box:[x-85,y-29,170,58], books:[title], ...episode(locator,note),
  });
  gloss("feather","The first likeness","A feather","China · II",605,166,"gold","II · from 712",
    "A feather drops in China at midnight. People copy its outline, and the feather remains in the hall of pictures. Long before anyone reaches court, an image circulates in place of the king.");
  gloss("palace","The king’s mirror","A king’s mirror","The palace · XIII",1282,166,"teal","XIII · from 1070",
    "People die for a glimpse of a beautiful king. He has a mirror installed in the palace and looks into it from above so that everyone can see his face indirectly. At the end the visitors see their own faces too.");
  gloss("cup","Another hearing for the brothers","The struck cup","Joseph · XXXI",605,767,"red","XXXI · from 2688",
    "Fleeing famine, the ten brothers approach a veiled ruler. Joseph strikes a cup and interprets its sound as an accusation. The well, the innocent wolf and the sale all come to light. In XLV he asks the brothers themselves to read.");
  gloss("mercy","The poet’s last request","At the baths","Prayer · Epilogue",1282,767,"teal","Epilogue · from 4638, p. 257",
    "The bath attendant shows Bû Sa’îd what he has scrubbed off. Generosity, the sheikh says, would conceal the dirt. He serves the attendant in turn and asks pardon. The poet closes by asking God to spare him the sight of his own impurity.");
  return {
    id:group, name:"Writing and reflection", sources,
    note:"Read the scroll first. The broken line takes us into Joseph’s story and back. Each eye around the mirror stands for one arrival. The four boxes around the circle compare the feather, the king’s mirror, Joseph’s cup and the final prayer.",
    geography:{ chart:"diagram", archetype:"board", cartouche:[x,109], subtitle:"Who can read the writing?", spec },
    books:[{ title,sources,routes:[], limits:edition+" The writing, the play on sî morg and the disappearance all follow the opening at 4176. The mirror’s thirty faces belong to this company alone." }],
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
  ), 700+side*205,y,{flip:side>0,scale:.72});
}

// Motifs follow the text. The paired rooms, cups and crowns deliberately
// recur with different contents at different moments in the stories.
function miniatures() {
  const ink = "#483635", sky = "#89bdc0", lapis = "#426688", tile = "#bd8659";
  const { group, line, times } = K;
  const block = (x,y,w,h,color) => paint(K.box(x,y,w,h),color);
  const oval = (x,y,w,h,color) => paint(K.ring(x,y,w,h),color);
  const arch = (color,inner=ink) => group(K.arch(-13,-13,26,26,{style:"pointed",tint:color}),
    K.arch(-8,-7,16,20,{style:"pointed",tint:inner}),block(-16,12,32,3,gold));
  const cup = color => group(paint([[-13,-9],[13,-9],[11,-2],[8,2],[2,4],[2,10],[9,13],[-9,13],[-2,10],[-2,4],[-8,2],[-11,-2]],gold),
    oval(0,-9,13,3,color),line([[-9,0],[9,0]],1));
  const crown = color => group(paint([[-13,-9],[-6,-2],[0,-13],[6,-2],[13,-9],[10,8],[-10,8]],color),
    block(-11,6,22,4,rust),oval(0,0,2.6,3,teal));
  const waves = (y,color) => paint([[-18,y],[-9,y-4],[0,y], [9,y-4],[18,y],[9,y+4],[0,y+2],[-9,y+5]],color);
  const robe = color => group(paint([[-15,-4],[-7,-11],[-3,-12],[0,-6],[4,-12],[9,-10],[16,-3],[13,2],[8,-1],[11,14],[-10,14],[-7,-1],[-12,1]],color),
    block(-7,1,15,3,gold),line([[5,-9],[-2,1],[-2,13]],1));
  const kaaba = group(paint([[-13,-7],[3,-12],[13,-6],[13,11],[-4,14],[-13,10]],ink),
    paint([[-13,-4],[3,-8],[13,-3],[13,0],[3,-4],[-13,-1]],gold),block(-2,1,5,9,gold));
  const bars = times(4,i=>line([[-7.5+i*5,-6],[-7.5+i*5,10]],1.5));
  const dune = (x,y,color) => paint([[x-19,y],[x-10,y-5],[x-2,y-9],[x+8,y-3],[x+19,y+2],[x,y+4]],color);
  const gate = group(block(-14,-11,28,23,tile),block(-16,-13,32,4,gold),block(-9,-6,18,18,teal));
  const paper = group(block(-10,-13,20,26,cream),times(4,i=>line([[-6,-8+i*4],[6,-8+i*4]],1)),oval(4,8,3,3,rust));
  const star = K.sun(0,-3,10,gold);
  const twig = paint([[-3,12],[-4,-2],[-11,-11],[0,-5],[6,-14],[5,-2],[15,-6],[9,2],[3,13]],tile);
  return {
    plume:group(paint([[-8,8],[-7,-1],[-2,-11],[13,-16],[9,-5],[5,-3],[8,-2],[2,5]],teal),
      paint([[-8,8],[-7,-1],[-2,-11],[13,-16],[2,-7]],gold),line([[-13,15],[-2,0],[7,-10]],1.5)),
    rose:group(line([[0,-3],[-3,15]],1.5),paint([[-1,8],[-13,0],[-11,7]],teal),
      times(6,i=>paint(K.turned(K.ring(0,-11,5,6,9),60*i,0,-5),rust)),oval(0,-5,5,5,gold)),
    spring:group(waves(9,teal),paint([[-6,4],[-6,-2],[0,-15],[7,-2],[6,4],[1,7]],sky),line([[2,-5],[3,0],[2,2]],1)),
    garden:group(arch(teal,cream),F.tree(0,10,{kind:"poplar",h:16})),
    stream:group(waves(0,sky),waves(8,teal),F.bird(1,-6,{tint:rust,scale:1.4})),
    jewels:group(F.rock(0,11,{w:32,h:21}),paint([[-7,-5],[-4,-10],[4,-10],[7,-5],[0,4]],teal),line([[-7,-5],[7,-5]],1.2)),
    shade:group(oval(0,10,17,3,ink),F.bird(0,-4,{scale:1.8,tint:gold})),
    glove:group(paint([[-15,7],[-4,4],[2,-1],[5,1],[3,5],[14,5],[7,12],[-13,14]],tile),F.bird(0,-5,{tint:lapis,scale:1.6})),
    shore:group(F.rock(-10,9,{w:15,h:17,tint:tile}),waves(6,teal),F.bird(4,-8,{scale:1.35,tint:cream})),
    ruin:group(paint([[-13,12],[-13,-13],[-6,-13],[-6,-7],[-2,-7],[-2,-2],[8,-2],[8,4],[13,4],[13,12]],tile),
      F.chest(5,13,{scale:.93,tint:gold})),
    well:F.well(0,14,{tint:tile,scale:1.3}),
    glass:group(oval(0,0,13,16,gold),oval(0,0,10,13,sky),line([[-6,4],[4,-7]],1.5),line([[-2,7],[6,-2]],1)),
    mecca:kaaba,
    balcony:group(arch(tile,teal),times(5,i=>block(-11+i*5,4,2,7,cream)),block(-15,3,30,3,gold)),
    street:group(F.dog(-4,8,{scale:1.25}),line([[-15,11],[-4,10],[3,12],[16,10]],1)),
    wine:cup(rust),
    church:group(paint([[-12,13],[-12,-2],[0,-12],[12,-2],[12,13]],cream),block(-4,3,8,10,rust),
      line([[0,-15],[0,1]],2),line([[-5,-6],[5,-6]],2)),
    herd:group(oval(-3,0,13,8,"#d28c79"),oval(9,-1,7,7,"#d28c79"),oval(14,1,4,3,tile),
      paint([[3,-6],[5,-13],[9,-7]],rust),line([[-11,5],[-12,12]],3),line([[4,5],[6,12]],3)),
    retreat:group(arch(gold),F.person(-5,10,{robe:true,pose:"walk",tint:cream})),
    vigil:group([-10,0,10].map(x=>F.person(x,11,{robe:true,pose:"kneel",scale:1.3,tint:x===0?rust:teal}))),
    cell:group(arch(lapis,cream),F.candle(0,10,{scale:1.8})),
    reunion:group([-1,1].map(s=>F.person(s*8,12,{robe:true,pose:"reach",flip:s===1,scale:1.5,tint:s===1?teal:rust}))),
    hejaz:robe(cream),
    desert:group(star,dune(-1,6,tile),dune(3,10,gold)),
    sickbed:F.bed(0,13,{canopy:true,sleeper:true,blanket:teal}),
    net:group(F.fish(0,-4,{tint:lapis,scale:1.12}),waves(7,teal)),
    throne:F.throne(0,14,{scale:.9,tint:gold}),
    brush:group(twig,K.place(twig,-3,0,{turn:-22}),block(-8,5,16,4,rust)),
    parasol:group(line([[0,-14],[0,14]],2),paint([[-17,0],[-10,-7],[0,-11],[11,-6],[17,0]],gold),
      times(5,i=>paint([[-17+i*7,0],[-10+i*7,0],[-14+i*7,5]],rust))),
    embers:F.hearth(0,14,{w:29,h:27}),
    bread:group(oval(0,2,16,9,gold),[-8,0,8].map(x=>line([[x+2,-3],[x-2,6]],1.5))),
    fork:group(dune(-3,0,lapis),dune(2,7,teal),paint([[-4,13],[-1,4],[-12,-4],[1,2],[13,-5],[3,5],[4,13]],cream)),
    web:group([6,11,16].map(r=>line(K.arc(0,0,r,r,0,360,8),.9)),times(4,i=>line(K.turned([[-18,0],[18,0]],45*i),1)),
      oval(6,-5,3,4,rust)),
    ashes:group(F.fire(0,13,{scale:2}),F.bird(-3,-8,{scale:1.6,tint:rust})),
    bat:group(K.sun(-6,-6,8,gold),paint([[-18,2],[-10,-3],[-1,4],[8,-3],[17,1],[11,4],[10,9],[4,8],[-1,13],[-6,7],[-11,9],[-12,4]],ink)),
    crown:crown(gold),
    dream:group(F.bed(0,12,{sleeper:true}),paint([[0,-16],[-6,-9],[-3,-4],[3,-4],[8,-9],[2,-8]],lapis)),
    thread:group([-9,0,9].map((x,i)=>group(oval(x,i===1?-6:5,8,8,i===1?gold:rust),
      times(3,n=>line([[x-5,4+i%2*-11+n*2],[x+5,n*2+i%2*-11]],.8))))),
    bowl:group(cup(sky),line([[7,-8],[17,-15]],2.6)),
    gaol:group(gate,bars),
    receipt:paper,
    egypt:group(F.throne(0,14,{scale:.95,cloth:teal,tint:gold}),K.place(paper,8,3,{turn:10,scale:.73})),
    feast:F.table(0,11,{laid:"meal",cloth:rust,scale:1.25}),
    dungeon:group(arch(lapis,sky),bars,paint([[2,8],[8,2],[15,6],[10,15]],gold)),
    stake:group(block(-15,6,30,6,tile),block(-2,-12,4,18,ink),line([[-11,5],[-2,-5],[9,5]],1.3)),
    mourning:robe(lapis),
    curtain:group(block(-14,-12,28,25,teal),F.curtains(0,-12,{w:30,h:26,tint:rust,swags:3})),
    chamber:group(gate,line([[0,-6],[0,12]],1.5),[-1,1].map(s=>oval(3*s,3,2,2,gold))),
  };
}

function valleys() {
  const { sources, cite, episode } = reading();
  const anchors = { assembly:[211,490], halt:[211,393], court:[1183,433] };
  const site = (at,dy) => ({ at, offset:[0,dy],kind:"illustrated",major:true });
  const settlements = {
    "The assembly":site(anchors.assembly,43),
    "The halt for questions":site(anchors.halt,27),
    "The Simorg’s court":site(anchors.court,53),
  };
  const titles = {
    "The lot falls to the hoopoe":[211,233,0,21,"plain"],
    "How many parasangs?":[700,55,0,30,"warning"],
    "The guide names seven valleys":[700,86,0,19,"plain"],
    "Beyond Mount Câf":[1183,53,0,23,"region"],
    "The curtains part":[1183,85,0,20,"plain"],
    "Thousands leave, thirty arrive":[1183,532,0,23,"warning"],
  };
  const parts = [
    K.place(hoopoe(),211,332,{scale:.59}),
    K.place(court(), ...anchors.court, {scale:.62}),
    F.flock(205,486,{w:286,h:51,n:51,scale:1.05,seed:25}),
    F.flock(217,496,{w:253,h:36,n:24,seed:12}),
    [[96,484],[152,461],[220,479],[264,451],[320,482]].map(([x,y],i)=> F.bird(x,y,{scale:1.6,tint:umber,turn:-22+i*4})),
    [-1,1].map(s=>{
      const x = 700+s*295;
      return K.group(K.line([[x-3,45],[x-3,915]],1),K.line([[x+3,45],[x+3,915]],1),
        K.times(7,i=>paint([[x,109+i*66],[x+7,120+i*66],[x,131+i*66],[x-7,120+i*66]],gold)));
    }),
  ];
  const item = (id,label) => [{hash:"#"+group+"?item="+id,label}];
  const visits = [
    { id:"birds/assembly", place:"The assembly", label:"Who will guide them?",
      ...cite(658,"The invocation names the hoopoe a messenger. Solomon’s envoy to Saba tells the birds of a king beyond Mount Câf. A feather falls in China. The nightingale prefers the rose. After San’ân’s story the lot falls to the hoopoe.",[2]),
      locator:"Invocation · opening, I · from 593, II · from 658 and 712, III · from 725, XV · from 1565", links:item("feather","The first likeness") },
    { id:"birds/halt", place:"The halt for questions", label:"A pause on the road",
      ...cite(1601,"The seated hoopoe credits a glance from Solomon for the privilege of leading the birds. Asked what to bring, the guide suggests a sigh of love. Asked for a distance in parasangs, the hoopoe knows of no traveller who brought a measurement back.",[3]),
      locator:"XV–XVII · the deserted road and Solomon’s glance, XXXVII–XXXVIII · from 3139 and 3202", links:item("measure","The unanswered measure") },
    { id:"birds/court", place:"The Simorg’s court", label:"Thirty reach the door",
      ...cite(4104,"Some die at the meeting. Others drown, die of thirst on peaks or fight over a grain. After years, thirty arrive wingless and withstand the chamberlain’s rebuff. Beyond a hundred curtains they read their record, recognise their faces and vanish."),
      locator:"XLV · from 4104, 4154, 4164 and 4176", links:[...item("deeds","What they can read"),...item("otherwise","If forty or fifty came"),...item("dissolve","Where the road ends")] },
  ];
  const lessons = [
    ["search","Search","Trial follows trial","The seeker gives up possessions and then the attachment that outlasts them. Mahmud drops a bracelet into a worker’s heaps of earth. Next night the man is still sifting. The find has given him a reason to keep searching.",3301,"Mahmud and the gold seeker"],
    ["love","Love","Become fire","The guide asks the traveller to become fire. Kept out of Laïla’s camp, Majnûn borrows a sheepskin and passes among the flock. A glimpse of her makes him faint. The shepherd takes him back to the plain and splashes water on his face.",3345,"Majnûn among the sheep"],
    ["knowledge","Knowledge","A path for each traveller","How each traveller passes through Knowledge depends on what that traveller can grasp. Can a spider match an elephant’s stride? In the story of the sentry, the sleeplessness of love equips a soldier for the particular work of keeping watch.",3510,"The sentry in love"],
    ["independence","Independence","A cold wind changes scale","A cold wind reduces the seven oceans to a pool. On a tablet covered in sand an astrologer draws the heavens, reads fortunes in the figures, then tips the tablet and empties the whole sky.",3616,"The astrologer’s tablet"],
    ["unity","Unity","Many appear as one","Many heads emerge through one collar. When a woman falls into running water her lover jumps in after her. Asked why, he can no longer tell where one of them ends and the other begins.",3731,"The lovers in the water"],
    ["wonder","Astonishment","A cry of bewilderment","The traveller cannot say even whether it is day or night. A man cries out in the road for his lost key. A passing Sufi envies him for knowing which door to sit beside, even with the door locked.",3885,"The lost key"],
    ["poverty","Poverty and annihilation","What words can reach it?","In XXXVIII the guide pairs pauvreté with anéantissement. The heading of XLIV pairs dénuement with mort. One moth sees the candle. A second brushes the flame. The third becomes fire. It alone knows and cannot return to tell the others.",3958,"The three moths"],
  ];
  const hills = [];
  const talk = lessons.map(([id,name,caption,note,example,story],i) => {
    const y = 128+i*65;
    anchors[id] = [700,y-24];
    settlements[name] = site(anchors[id],22);
    titles[caption] = [700,y+22,0,18,"plain"];
    for (const s of [-1,1]) {
      parts.push(valley(s,i,y));
      hills.push([[700+s*240,y+24],[700+s*220,y+29],[700+s*194,y+24],[700+s*170,y+27]]);
    }
    const source = cite([3202,3313,3456,3558,3673,3779,3920][i],note,i===6 ? [3]:[]);
    const heading = i===6 ? "XXXVIII · from 3202, XLIV · from 3920" : source.locator;
    return { id:"valleys/"+id, place:name, label:"Valley "+(i+1),
      ...source, locator:story+" · from "+example+" / "+heading,
      links:item("measure","Why no distance?") };
  });
  const route = (name, note, visits) => ({name,note,major:true,stops:visits.map(v=>v.place),visits,
    refs:[...new Set(visits.flatMap(v=>v.refs))].sort((a,b)=>a-b)});
  const via = [[134,497],[81,483],[58,461],[79,422],[120,395]];
  const cut = (a,b,why) => ({from:a.place,to:b.place,directed:true,break:why});
  const passages = [
    {from:visits[0].place,to:visits[1].place,directed:true,via},
    cut(visits[1],visits[2],"XXXVIII–XLIV give the hoopoe’s lessons. XLV resumes the story with the losses and the survivors at court."),
    ...talk.slice(1).map((v,i)=>cut(talk[i],v,v.locator+" · The hoopoe describes the next valley. No individual crossing is recounted.")),
  ];
  const roads = [{kind:"track",points:[anchors.assembly,...via,anchors.halt]}];
  const routes = [
    route("The birds","II, XV–XVII and XLV. The assembly chooses a guide. After the pause for questions, the poem passes over the individual crossings and counts the survivors.",visits),
    route("The hoopoe’s lessons","XXXVIII–XLIV. Follow the seven descriptions in order. Each includes a story about a condition of passage. The guide supplies neither dates nor distances.",talk),
  ];
  // Each miniature belongs to one speaker or episode. A track follows a
  // continuous movement within a tale. A change of teller or tale cuts it.
  const columns = [
    [25,212], [212,402],
    [408,554,"San’ân"], [554,700,"The return"], [700,846,"Mahmud"], [846,992,"At the halt"],
    [998,1184,"Joseph"], [1184,1375,"The vizier"],
  ];
  titles["Ten objections at the assembly"] = [211,597,0,20,"warning"];
  for (const [left,right,heading] of columns) {
    if (heading) titles[heading] = [(left+right)/2,597,0,20,"warning"];
    parts.push(K.line([[left+12,603],[right-12,603]],.8));
    if (left>25 && left!==408 && left!==998) parts.push(K.line([[left,620],[left,922]],.65));
  }
  for (const y of [561,566]) parts.push(K.line([[28,y],[1372,y]],1.35));
  const emblems = miniatures();
  function inset(column, id, name, note, rows) {
    const scenes = rows.map(([key,place,label,locator,story,link],i) => {
      const [left] = columns[column+Math.floor(i/6)];
      const x = left+27, y = 634+(i%6)*54;
      anchors[key] = [x,y];
      settlements[place] = { ...site(anchors[key],0), offset:[23,5] };
      parts.push(K.place(emblems[key],x,y));
      return { id:id+"/"+key, place, label, ...episode(locator,story),
        ...(link && { links:item(...link) }) };
    });
    for (let i=1; i<scenes.length; i++) {
      const a = scenes[i-1], b = scenes[i], reason = rows[i][6];
      if (reason) {
        passages.push(cut(a,b,reason));
      } else {
        const start = anchors[rows[i-1][0]], end = anchors[rows[i][0]];
        const [x,y] = start, direction = i%2 ? 1:-1;
        const via = [[x+6*direction,y+17],[x+8*direction,y+30],[x+4*direction,y+39]];
        roads.push({kind:"track",points:[start,...via,end]});
        passages.push({from:a.place,to:b.place,directed:true,via});
      }
    }
    routes.push(route(name,note,scenes));
  }
  inset(0,"assembly","A feather and ten objections",
    "II–XIII. Read down the two left columns. These places belong to different speakers. A likeness carried round the world gives way to ten reasons to stay at home and a story about another way to see a king.",[
    ["plume","China","The hall of pictures","II · from 658 and 712",
      "A single feather falls at midnight. People copy its shape and the king’s fame spreads. The hoopoe locates the feather in China and the king beyond Mount Câf.",["feather","The first likeness"]],
    ["rose","The rose","The nightingale sings","III · from 725",
      "The nightingale sings all night for the rose. The hoopoe gives the flower about a week of beauty and points to the many thorns already lodged in the lover’s heart.",null,"The nightingale speaks at the assembly after the story of the feather."],
    ["spring","Khizr’s spring","The parakeet in a cage","IV · from 778",
      "The green parakeet longs to escape an iron cage and drink from the spring of immortality. The hoopoe asks whether a life one cannot give up is worth keeping.",null,"The spring exists in the captive parakeet’s wish."],
    ["garden","Paradise","The peacock’s exile","V · from 795",
      "Once the serpent’s friend, the peacock wants readmission to the garden and would settle for the king’s doorkeeper. The hoopoe compares this paradise to a drop beside the ocean.",null,"The peacock remembers the garden from which it was expelled."],
    ["stream","The stream","The duck’s prayer rug","VI · from 823, p. 46",
      "The duck comes out of the water to speak. The stream supplies food, shelter, ablutions and even a surface for prayer. One wave, says the hoopoe, can carry the sleeper away.",null,"The duck leaves the stream to address the other birds."],
    ["jewels","The mountain","The partridge’s stones","VII · from 846, pp. 47–48",
      "The partridge eats gravel, sleeps on stone and feels bound to the mountain by its desire for gems. Take away their colour, the hoopoe replies, and only pebbles remain.",null,"The partridge explains what binds it to the mountain."],
    ["shade","The royal shadow","The Humay makes kings","VIII · from 887 and 904",
      "The Humay boasts of bestowing kingship with its shadow. In the reply a sage dreams of Mahmud, who would gladly trade his sovereignty for the lot of a gleaner.",null,"The Humay’s claim concerns the kings beneath its wings."],
    ["glove","A king’s hand","The hooded falcon","IX · from 915",
      "The falcon willingly has its eyes covered to secure a perch on a king’s hand. The hoopoe asks how safe it is to sit so close to a ruler capable of injustice.",null,"The falcon already serves an earthly sovereign."],
    ["shore","The seashore","The thirsty heron","X · from 950",
      "Waves reach the heron’s feet, yet the bird cannot bear to lose even one drop from the ocean. The hoopoe calls up crocodiles, shifting tides and wrecked ships.",null,"The heron speaks from its attachment to the shore."],
    ["ruin","A ruined house","The owl’s treasure","XI · from 979",
      "The owl prefers ruins both for the peace they offer and for the hoard it hopes to find. What if it spends its remaining life sitting on that treasure?",null,"The owl chooses its own birthplace among the ruins."],
    ["well","The well","The wagtail’s Joseph","XII · from 1002",
      "The wagtail pleads that it is too frail for the road. Yet it imagines flying from fish to moon if only it can rescue its own Joseph from a well. The hoopoe questions the comparison with Jacob.",null,"The wagtail proposes a rescue in place of the common quest."],
    ["glass","The palace mirror","How to see the king","XIII · from 1030 and 1070",
      "The birds wonder how creatures as weak as themselves can approach the Simorg. A king whose face is unbearable to behold gives his people a mirror. The heart can serve the same purpose.",["palace","Another royal reflection"],"The hoopoe answers the company with a parable about a different king."],
  ]);
  const sanan = "XIV · from 1159 · ";
  inset(2,"sanan","San’ân and the Christian woman",
    "XIV. To explain the cost of love, the hoopoe follows a revered teacher from the Kaaba to a woman’s doorstep and on into service. Greece follows Garcin de Tassy’s wording.",[
    ["mecca","Mecca","A repeated dream",sanan+"departure from the Kaaba",
      "San’ân has spent fifty years in retreat. Night after night he dreams of leaving Mecca for Greece and worshipping an idol. Determined to learn what this means, he takes four hundred disciples with him."],
    ["balcony","The balcony","A lifted veil",sanan+"arrival in Greece",
      "After crossing the country the travellers see a Christian woman seated high on a balcony. She lifts her veil. The teacher loses his footing and the disciples find that none of their advice can reach him."],
    ["street","Her street","Waiting with the dogs",sanan+"the vigil at her threshold",
      "At daylight he goes among the dogs in her street. For nearly a month he waits on the dusty ground. When she asks for four proofs of devotion, he agrees to only one, drinking wine."],
    ["wine","The temple","The first concession",sanan+"banquet in the temple of the Magi",
      "In the temple of the Magi she gives him a cup. With more wine he forgets the books he knows by heart. Things he refused while sober now seem possible."],
    ["church","The church","A new girdle",sanan+"the zunnâr",
      "Still drunk, San’ân is taken to the church. He fastens the Christian girdle around himself and throws his old robe into the fire. Now she asks him for money he does not have."],
    ["herd","The swine","A year of service",sanan+"the marriage payment",
      "She requires him to tend her pigs for a year. When a friend offers to stay, San’ân sends his companions back to the Kaaba and returns to the animals. The narrator asks what each of us harbours within."],
  ]);
  inset(3,"return","The disciples retrace the road",
    "XIV. The party makes a second journey to Greece. Then a dream sends the woman out alone, and the travellers have to turn back once more.",[
    ["retreat","The retreat","A friend comes home",sanan+"the empty retreat at the Kaaba",
      "A disciple who missed the departure returns to find the teacher gone. Hearing the others’ account, he asks what kind of friends abandon a man as soon as they fear for their own good name."],
    ["vigil","Greece","Forty nights",sanan+"the disciples’ second journey",
      "The disciples say they obeyed their teacher. The friend urges them to pray for him. Together they travel from Arabia back to Greece and keep vigil for forty days and nights."],
    ["cell","The cell","A vision at dawn",sanan+"the disciple’s vision",
      "Alone in his cell, the loyal disciple sees the Prophet. A speck of black dust had stood between San’ân and God. The Prophet tells him that the speck has been removed.",null,"The account narrows from the group at prayer to one disciple’s vision."],
    ["reunion","The reunion","Memory returns",sanan+"the companions approach San’ân",
      "At the sight of his friends in the distance San’ân tears his clothing in shame. All that he had forgotten of the Qur’an returns. They tell him of the Prophet’s intercession."],
    ["hejaz","Hejaz road","The robe restored",sanan+"setting out for the Hejaz",
      "San’ân washes, resumes his robe and sets out for the Hejaz with his companions. The woman dreams of the sun and starts after him without a guide."],
    ["desert","The desert","A second reversal",sanan+"the woman’s search and death",
      "Lost between plain and desert, she calls on God. San’ân and the disciples turn back and find her on the ground. At her request he teaches her Islam. She dies soon after taking leave of him."],
  ]);
  inset(4,"mahmud","Mahmud in the hoopoe’s stories",
    "XIII–XXXVI. Follow Mahmud’s appearances in separate tales. His secret path, a chance meeting on a riverbank and a seat in the ashes each put royal favour within reach in a different way.",[
    ["sickbed","Ayâz’s bed","Who got there first?","XIII · from 1110",
      "A messenger hurries to carry Mahmud’s words to the ailing Ayâz, only to find the king already at his bedside. Mahmud claims a secret way to his favourite."],
    ["net","The river","A fishing partnership","XVII · Mahmud and the fisherman, pp. 89–90",
      "Separated from his army, Mahmud rides up to a child fishing to feed a fatherless household. The two become partners. When the king casts the child’s net it brings up a hundred fish.",null,"At the halt the hoopoe explains Solomon’s glance by telling of another fortunate meeting."],
    ["throne","The throne","The partner’s place","XVII · Mahmud and the fisherman, p. 90",
      "Back at his palace next day, Mahmud sends an officer for the child. A beggar cannot sit beside the king, the court objects. A partner can."],
    ["brush","The hunt","A fallen load","XVII · from 1680 · the woodcutter",
      "Out hunting, the king helps an old man reload thorny brushwood on a fallen donkey. Then he rides back to his army and orders the soldiers to block the woodcutter’s path.",null,"The next encounter with the woodcutter takes place on a separate outing."],
    ["parasol","Royal parasol","The price of thorns","XVII · from 1680 · the woodcutter names his price",
      "Forced to approach the royal parasol, the woodcutter recognises his helper. He asks a purse of gold for the brush. The king’s touch has made the thorns more precious to him than roses."],
    ["embers","The furnace","The stoker’s request","XXXIII · from 2835",
      "A bathhouse stoker seats Mahmud on ashes and offers embers for warmth and dry bread to eat. The king returns seven more times. Offered even a kingdom, the stoker asks only for more visits.",null,"In answer to a bird claiming to love God, the hoopoe tells of a host who is loved in return."],
  ]);
  inset(5,"halt","The questions at the halt",
    "XVIII–XXXVI. Follow the guide’s replies from the fear of failing at the first stop to the refusal of a crown. The birds hear these stories from their ranks.",[
    ["bread","Nishapur","How can the weak set out?","XVIII · Khircâni on the way to Nishapur, pp. 95–96",
      "The second bird doubts its strength. Told to sweep and sift the square at Nishapur, an exhausted sheikh finds enough gold dust to buy bread. Then he has to run back for the borrowed broom and sieve."],
    ["fork","The fork","Which way is safe?","XXIII · from 2051 and 2079",
      "The seventh bird wants gold in its hand. In a dark valley a disciple travelling with hidden coins fears both roads. His teacher advises getting rid of what frightens him. Then either road will do.",null,"The speaker changes from a bird fearing weakness to a lover of gold."],
    ["web","The web","Why leave a splendid home?","XXIV · from 2120 and 2151",
      "The eighth bird has a gilded palace. The spider too has a house of its own design, a net and a supply of food. A single sweep of the householder’s broom undoes the arrangement.",null,"The hoopoe turns from a traveller carrying treasure to a creature securely housed."],
    ["ashes","Hindustan","Can a long life help?","XXVI · from 2280 and 2295",
      "The tenth bird fears dying on the way. The solitary phoenix lives about a thousand years and sings through a beak like a flute. Its wings kindle the pyre. A little phoenix emerges from its ashes.",null,"The question of death calls up the tale of the phoenix."],
    ["bat","The sun","Has the bat flown too far?","XXVII · from 2432",
      "A bat flies for years in search of the sun until its wings give out. Perhaps it has passed the sun already. A wiser bird asks how it could have gone a single step without even seeing the road.",null,"The tale shifts to a night creature in search of daylight."],
    ["crown","The crown","What would Ayâz accept?","XXXVI · from 3024 and 3057",
      "Mahmud gives Ayâz the throne, crown and command of the army. The soldiers envy him. Ayâz weeps because governing will keep him away from the king whose face he wants to see.",null,"The twentieth bird asks what to request at court. The hoopoe advises asking for the Simorg himself."],
  ]);
  inset(6,"joseph","Joseph’s story retold",
    "XII–XLV. Read in the order of the poem. The cup, the prison and the receipt belong to different tellings. The last account goes back to the sale before bringing the brothers to Egypt again.",[
    ["dream","Jacob’s dream","A name suppressed","XII · from 1016",
      "Forbidden to say Joseph’s name, Jacob keeps repeating it in his heart. When he sees his son in a dream, a sigh reveals to Gabriel what the father has managed to keep off his lips."],
    ["thread","The sale in Egypt","A small bid","XXX · from 2582",
      "An old woman offers ten balls of her own spun thread for Joseph. She knows she cannot meet an asking price measured in musk. She wants everyone to be able to count her among the bidders.",null,"A bird’s question about aspiration draws out the old woman’s bid."],
    ["bowl","The veiled ruler","What the cup says","XXXI · from 2688",
      "Ten hungry brothers seek help from a ruler whose face they cannot see. At each blow on his cup, Joseph interprets the sound. It names their lost brother, recalls the well and the innocent wolf, then accuses them of the sale.",["cup","Hear the cup again"],"The hoopoe is now speaking about justice. Joseph has power over the men who sold him."],
    ["gaol","Zalikha’s prison","A cry heard at a distance","XXXVII · from 3149 · Joseph and Zalikha",
      "Zalikha orders Joseph beaten hard enough for her to hear him. The servant first strikes an animal skin while Joseph cries out. Only when the blows fall on Joseph does she hear the grief she wanted.",null,"A tale of Joseph in captivity answers the question about a gift to take to court."],
    ["receipt","Malik’s receipt","Ten brothers certify the sale","XLV · from 4176 · the sale",
      "The court’s reading lesson returns to the day the Egyptian Malik bought Joseph. He insists that all ten brothers certify the sale on the spot. When the ‘Azîz of Egypt buys Joseph in turn, the receipt comes into Joseph’s hands.",null,"The birds have just been handed a document. A new account makes the brothers responsible for a document too."],
    ["egypt","Joseph’s court","Bread for the hungry","XLV · from 4176 · the Hebrew document",
      "In Egypt the brothers offer themselves as slaves for bread. Joseph promises gold if they can read a document in Hebrew. They know the language. Recognising the writing as their own, they fall silent.",["brothers","The hand they know"],"The account jumps forward to Joseph’s reign and the brothers’ arrival in Egypt."],
  ]);
  const vizier = "XLV · from 4263 · ";
  inset(7,"vizier","The vizier hides his son",
    "XLV, after the reflection. The poet answers a request to explain immortality with a tale of concealment. Follow what the court knows and what the vizier alone can reveal.",[
    ["feast","The secret feast","A jealous king",vizier+"the midnight search",
      "The vizier’s son slips away to a feast with the woman he loves. At midnight the king searches for him with a dagger in hand. Finding them together, he orders the young man put to death."],
    ["dungeon","The prison","A substitute",vizier+"the ten diamonds",
      "The vizier gives each of the ten executioners a diamond. They fear the consequences of disobeying the king. He has a murderer taken from prison and his own son hidden.",null,"The scene shifts to the father’s intervention with the executioners."],
    ["stake","The platform","A mistaken identity",vizier+"the crowd at the stake",
      "The prisoner dies in the son’s place. The king rewards the executioners and orders the body to remain on display. No one in the crowd can identify it, yet the whole town mourns the vizier’s son."],
    ["mourning","Below the scaffold","Forty nights of grief",vizier+"the king’s dream",
      "When regret overcomes him the king puts on blue and sends everyone away from the scaffold at night. After forty days and nights he dreams of the youth demanding justice against him.",null,"The place stays the same. The grieving town gives way to the king’s solitary vigil."],
    ["curtain","Behind the curtain","The father waits",vizier+"the father’s signal",
      "The vizier has been watching in hiding. When the king’s prayer gives way to silence and he collapses, the father finally brings out his son. The youth steps from behind the curtain wearing his tunic and sword.",["after","Life after disappearance"],"The narrator reveals where the vizier and his son have been waiting."],
    ["chamber","The private room","Where testimony ends",vizier+"seclusion before the epilogue",
      "The king and the young man withdraw together. No rival has access to the room. The poet set out to explain immortality. Now he cannot tell us what passes between these two.",["mercy","The epilogue’s last request"]],
  ]);
  return {
    id:group+"-land",name:"The seven valleys",sources,anchors,passages,
    note:"Read up from the assembly to the guide, down through the seven lessons and across to the court. Below the rule, read each column from the top. A track joins movements within a story. Gaps separate speakers, scenes or tales. The imagined slopes and doorways give no bearings or distances.",
    geography:{chart:"land",climate:"none",allEstimated:true,cartouche:[211,73],panels:{x:[405,995]}},
    places:{ settlements,titles,regions:{
      "The guide":[23,21,372,536],"The seven lessons":[416,21,568,536],"The arrivals":[1005,21,373,536],
      "The objections":[23,570,372,368],"San’ân and his companions":[415,570,281,368],
      "Stories of the road":[705,570,280,368],"The two courts":[1005,570,373,368],
    }},
    land:{ hills,roads },
    scene:K.group(parts),
    books:[{title,sources,limits:edition+" The English valley names are glosses. No one reports losses by valley. The thirty winged signs count the survivors, who arrive without wings.",routes}],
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
