// node tools/generators/mabinogion.js [data/mabinogion[-journey|-timeline|-kin]]
// Line numbers count blanks and the header of Guest's Gutenberg text, 5160.
// research/expansion-v6/mabinogion.json pins the witness and locality controls.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const { tree } = require("../kit/tree");
const { fitProjection } = require("../fit-projection");
const M = require("../kit/map");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const witness = require("../../research/expansion-v6/mabinogion.json");
const title = "The Four Branches of the Mabinogi", companion = "mabinogion";
const sources = [witness.source.url];
const common = { title, companion, sources, author: "Anonymous · Welsh tradition",
  category: "Literary & historical", preview: [0, 0, 1400, 960] };
const books = (limits, routes = [], urls = sources) => [{ title, sources: urls, routes,
  limits: "Lady Charlotte Guest, Gutenberg 5160. Line numbers count the header and blank lines. " + limits }];
const cite = (where, note) => ({ locator: "Guest · " + where, note, refs: [0] });
const points = list => list.map(p => p.map(K.round));
const red = "#993722", blue = "#225e69", gold = "#ae752e", green = "#42623f";

const names = "Teirnyon brings his foster son Gwri Wallt Euryn to court. Rhiannon says her trouble is over. Pendaran hears a name in her words and Pwyll agrees. Guest glosses Pryderi as anxiety.";
const seven = "The seven men who escape are Pryderi, Manawyddan, Gluneu Eil Taran, Taliesin, Ynawc, Grudyen and Heilyn. Branwen joins them as an eighth companion. They carry the head of Bendigeid Vran.";
const hall = "Two doors stand open and the third is shut. In the hall the company forget their sorrows. The narrator counts eighty years. None of the seven can say how much time has passed.";
const grief = "Heilyn opens the third door. As they look towards Cornwall and Aber Henvelen the seven remember their lost friends, especially their lord. Grief returns to them in the hall at Gwales.";
const bowl = "Pryderi goes after his dogs. A golden bowl catches his hands and the marble beneath it holds his feet. He cannot speak. Rhiannon follows, asks him what he is doing and touches the bowl too. Both fall silent.";
const free = "Manawyddan waits until he sees Pryderi and Rhiannon free before he lets the mouse go. Llwyd turns her back into a woman. The land fills with herds and dwellings again.";
const grave = "Pryderi asks to spare his men by fighting Gwydion himself. Strength and magic give Gwydion the victory. Pryderi lies buried at Maen Tyriawc above Melenryd.";
const owl = "Math and Gwydion make Llew a wife from oak, broom and meadow-sweet. They name her Blodeuwedd. Much later Gwydion punishes her by turning her into an owl. He says she will keep her name.";

function life() {
  const spec = [];
  const add = m => spec.push(m);
  const line = (pts, weight = 2, tint = "ink") => add({ mark: "rule", points: points(pts), weight, tint });
  const tile = (pts, fill, tint, weight = 2, claim) =>
    add({ mark: "shape", points: points([...pts, pts[0]]), tint, fill, weight, ...claim });
  const circle = (x, y, rx, ry, fill, tint, weight, claim) =>
    tile(K.ring(x, y, rx, ry, rx < 12 ? 14 : 48), fill, tint, weight, claim);
  const text = (x, y, text, size, tint = "ink", style = "label") =>
    add({ mark: "text", at: [x,y], text, size, tint, style });
  const card = (id, x, y, width, title, size, tint, loc, note, shape = "plain") =>
    add({ mark: "card", id, title, size, shape, tint, weight: 2.5, box: [x-width/2,y-31,width,62], ...cite(loc,note) });
  const claim = (id, name, loc, note) => ({ id, name, ...cite(loc,note) });

  // Four roundels act as initials to the branches. Their borders leave
  // the thread underneath free to cross from one branch to the next.
  const x = [205,535,865,1195], y = 332;
  text(261, 79, "Follow the broad line", 29, "red");
  text(261, 112, "A new name for the foster child", 21, "ink", "caption");
  text(1139, 79, "Read beyond the grave", 29, "teal");
  text(1139, 112, "An owl keeps a woman’s name", 21, "ink", "caption");
  for (const [i,c] of x.entries()) {
    const tone = ["gold","teal","gold","teal"][i];
    text(c, 184, ["I · Pwyll","II · Branwen","III · Manawyddan","IV · Math"][i], 22, "ink", "heading");
    line(K.arc(c,y,121,121,0,360,72), 3, tone);
    line(K.arc(c,y,114,114,0,360,72), 1.5, tone);
    for (const [a,b] of K.ring(c,y,117.5,117.5,24)) add({mark:"dot",shape:"diamond",at:[K.round(a),K.round(b)],r:3,tint:tone});
  }
  const [child,doors,cup,bird] = x;
  circle(child,y,54,93,"teal","teal",3,claim("infant","The satin mantle","Pwyll · 6353–6386",
    "Teirnyon runs outside after saving the colt. At his door he finds a child wrapped in satin. He and his wife call the boy Gwri Wallt Euryn for his golden hair."));
  circle(child,y-40,38,39,"gold","gold",4);
  circle(child,y-35,31,31,"paper","ink",2);
  for (const a of [-13,13]) line(K.arc(child+a,y-35,7,4,0,180),2.5);
  line(K.arc(child,y-22,6,3,0,180),2);
  for (const a of [-19,0,19]) line(K.arc(child+a,y-62+Math.abs(a)/4,10,8,0,180),4,"gold");
  for (const side of [-1,1]) {
    const edge = [[-50,-16],[8,19],[41,34],[33,55],[-48,18]];
    tile(edge.map(([a,b])=>[child+side*a,y+b]),"paper","teal",3);
  }
  line([[child-34,y+62],[child+26,y+37]],3,"teal");
  line([[child-21,y+75],[child+27,y+57]],3,"teal");
  for (const d of [-55,0,55]) {
    const c = doors+d, shut = d === 55;
    tile(K.opening(c-24,y-59,48,115),"teal","teal",3);
    tile(K.opening(c-17,y-51,34,107),shut?"gold":"paper",shut?"red":"teal",2,
      shut ? claim("shut","The door towards Cornwall","Branwen · 6941–6954",hall) : undefined);
    if (shut) {
      for (const k of [-22,34]) line([[c-16,y+k],[c+10,y+k]],3,"red");
      circle(c+7,y+7,5,5,"paper","red",3);
    }
  }
  line([[doors-85,y+57],[doors+85,y+57]],4,"teal");
  for (const d of [-54,54]) for (let j=0;j<5;j++)
    circle(cup+d,y-78+14*j, j%2 ? 3 : 7,10,"paper","gold",2.2);
  tile([...K.arc(cup,y-12,81,63,0,180,26)],"gold","gold",3,
    claim("gold","The chains have no end","Manawyddan · 7181–7211",bowl));
  circle(cup,y-12,81,13,"paper","gold",4);
  circle(cup,y-12,69,7,"gold","gold",1.5);
  for (let j=-3;j<=3;j++) {
    const c=cup+j*18;
    tile([[c,y+8],[c+7,y+16],[c,y+24],[c-7,y+16]],"paper","gold");
  }
  tile([[cup-13,y+50],[cup+13,y+50],[cup+36,y+64],[cup-36,y+64]],"gold","gold",3);
  tile(K.box(cup-67,y+65,134,11),"ink","ink");
  circle(bird,y+23,61,72,"teal","teal",3,claim("owl","Blodeuwedd","Math · 7876–7885, 8073–8088",owl));
  for (const s of [-1,1]) {
    const side = pts => pts.map(([a,b])=>[bird+s*a,y+b]);
    tile(side([[28,-12],[66,-10],[79,19],[65,52],[34,82],[42,53],[39,17]]),"paper","teal",3);
    line(side([[57,8],[60,30],[47,59]]),2,"teal");
    circle(bird+s*32,y-28,42,47,"paper","teal",3);
    circle(bird+s*32,y-28,26,26,"gold","gold",3);
    circle(bird+s*32,y-28,12,12,"ink","ink",5);
    line(side([[2,-54],[26,-62],[64,-75],[53,-58]]),5,"teal");
  }
  tile([[bird,y-28],[bird+12,y-9],[bird,y+12],[bird-12,y-9]],"gold","gold",3);
  for (let j=0;j<3;j++) for (const a of [-17,0,17]) line(K.arc(bird+a,y+26+16*j,8,8,0,180),2,"teal");

  // Six thinner strokes join the child’s. Only the smaller band for
  // speech breaks at the bowl. It resumes at Pryderi’s own words in Math.
  const level = 552;
  for (const k of [-3,-2,-1,1,2,3]) {
    const wave = K.times(61,j=>[397+j*4.6,level+14*k*Math.cos(j*Math.PI/30)]);
    line(wave, 3.2, "teal");
    for (const p of [wave[0],wave.at(-1)]) add({ mark:"dot",at:p,r:4.5,tint:"teal" });
  }
  const end = 1133;
  line([[78,level],[end,level]],8,"red");
  add({mark:"dot",at:[78,level],r:11,tint:"red"});
  add({mark:"dot",at:[child,level],r:18,tint:"red",shape:"diamond",
    ...claim("pryderi","Pendaran hears a name","Pwyll · 6444–6466 and Guest’s note 3 · 9552",names)});
  text(129,526,"Gwri",29,"red");
  text(275,526,"Pryderi",29,"red");
  line([[732,525],[822,525]],3,"teal");
  line([[1052,525],[1103,525]],3,"teal");
  for (const a of [822,1052]) line([[a,516],[a,534]],3,"teal");
  text(932,520,"No words",23,"teal","caption");
  line([[end,509],[end,595]],8,"red");
  text(1245,538,"Maen Tyriawc",29,"red");
  text(1245,574,"Above Melenryd",20,"ink","caption");

  card("naming",child,650,300,"His mother’s word",31,"red","Pwyll · 6444–6466 and note 3 · 9552",names);
  text(child,696,"Her anxiety gives him his name.",21,"ink","caption");
  card("seven",doors,650,306,"One of seven",32,"teal","Branwen · 6890–6915",seven);
  text(doors,696,"Six men return with Pryderi.",21,"ink","caption");
  card("silence",cup,650,308,"At the bowl",32,"red","Manawyddan · 7181–7214, 7415–7430","The bowl silences Pryderi and Rhiannon. Manawyddan insists on seeing them free before he releases the mouse. The tale gives us back the pair before we hear Pryderi speak again.");
  text(cup,696,"Both mother and son fall silent.",21,"ink","caption");
  card("death",bird,650,308,"Gwydion kills him",31,"red","Math · 7602–7626",grave);
  text(bird,696,"Blodeuwedd’s story follows.",21,"ink","caption");

  // Opening the door adds only a recollection, no journey or elapsed time.
  line([[47,754],[498,754]],1.5,"teal");
  line([[902,754],[1353,754]],1.5,"teal");
  text(700,761,"At Gwales · Branch II",20,"teal","heading");
  card("door",240,844,342,"Open the third door",32,"teal","Branwen · 6941–6966",grief,"round");
  text(240,910,"Heilyn looks towards Cornwall.",21,"ink","caption");
  card("loss",1160,844,350,"Their lost companions",31,"red","Branwen · 6958–6966",grief,"round");
  text(1160,910,"They remember their lord.",21,"ink","caption");
  text(700,813,"Eighty years in the telling",24);
  text(700,900,"For the seven, time beyond reckoning",22,"teal","caption");
  add({mark:"link",from:"door",to:"loss",onFocus:"door",label:"Grief returns",size:26,weight:4,tint:"red",
    ...claim("recall","Loss remembered","Branwen · 6958–6966",grief)});
  return { name:"One child, two names", note:"How far can one child’s name carry us through the Four Branches? Follow the broad line from Gwri to Pryderi’s grave. Six men join him after Ireland. At the bowl the thin line for speech breaks. In Math he speaks for his men. Open the third door below to see what returns while the company stays in place.",
    geography:{chart:"diagram",archetype:"board",cartouche:[700,91],spec},
    books:books("The four emblems are imagined. Spacing follows the telling. The thread for speech marks the loss at the bowl and a later instance of speech in Math, 7602–7616. The exact instant speech returns goes untold. The other men’s threads show only their time in the company.") };
}

function emit(suffix, make) {
  const id = companion + suffix, dir = process.argv[2] || path.join("data", id);
  if (path.basename(dir) !== id) return;
  const { anchors, ...view } = make();
  const { spec } = writeSheet(dir, { ...common, id, ...view });
  if (anchors) {
    // The kit checks literal points. Share the same anchors between the
    // named marks and their tracks after those checks.
    const map = JSON.parse(fs.readFileSync(spec));
    writeJSON(spec, { ...map, anchors });
    const keys = new Map(Object.entries(anchors).map(([id, xy]) => [xy,id]));
    for (const name of ["land","places"]) {
      writeJSON(path.join(dir,map[name]), JSON.parse(JSON.stringify(view[name], (_,p) => keys.get(p) ?? p)));
    }
  }
  const [w] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(w));
  assert.ok(bytes < plateLimit(w));
  console.log(id, bytes, "/", plateLimit(w));
}
emit("",life);

// The child stands once, under his birth parents. Pendaran and Teirnyon
// have separate lines because the naming scene confirms both men as fosterers.
function kin() {
  const t = tree({rows:[162,448,783],left:54,right:1346,gap:76,couple:113});
  const person = (id,row,name,epithet,house,loc,note,extra) =>
    t.person(id,row,name,epithet,{house,size:18,...cite(loc,note),...extra});
  const tie = (from,to,kind,label,where,note) =>
    t.link(from,to,kind,{label,pinLabel:true,note:"Guest · "+where+" · "+note});
  person("heveydd",0,"Heveydd Hên","Rhiannon’s father","dyved","Pwyll · 6113–6127",
    "Rhiannon tells Pwyll who her father is and why she sought him out. She chooses Pwyll and arranges to meet him at her father’s palace.");
  person("llyr",0,"Llyr","Father of Branwen","llyr","Branwen · 6505–6512, 6536–6544",
    "Bendigeid Vran and Manawyddan are sons of Llyr. The envoys ask for his daughter Branwen.");
  person("teirnyon",1,"Teirnyon","Finds the child","care","Pwyll · 6353–6386, 6444–6466",
    "He saves a colt and finds an infant at his door. At court he credits his wife with nursing the child and tells how deeply she grieves at parting with him.");
  person("pwyll",1,"Pwyll","First husband","dyved","Pwyll · 6330–6344, 6444–6474",
    "Pwyll refuses to put Rhiannon away. Once he knows who the boy is, he rewards the care he has received by pledging support to Teirnyon.");
  person("rhiannon",1,"Rhiannon","Pryderi’s mother","dyved","Pwyll · 6444–6460 · Manawyddan · 7030–7047, 7196–7211",
    "Her son’s return ends her trouble. As an adult he brings home Manawyddan, whom she chooses to marry. When Pryderi goes missing again she follows him to the bowl.",{major:true,solid:true,size:18});
  person("manawyddan",1,"Manawyddan","Second husband","llyr","Branwen · 6505–6512, 6890–6894 · Manawyddan · 7001–7047",
    "After the burial of his brother’s head, Manawyddan fears he has nowhere to stay. His fellow survivor Pryderi offers him a home.");
  person("vran",1,"Bendigeid Vran","The king","llyr","Branwen · 6505–6512, 6726–6750, 6896–6906",
    "Branwen’s starling brings her brother word of her treatment. Wounded in Ireland, he asks the survivors to carry his head to London.");
  person("branwen",1,"Branwen","The eighth","llyr","Branwen · 6536–6557, 6697–6708, 6908–6915",
    "Her marriage is agreed in council. She bears Gwern in Ireland and returns with her brother Manawyddan and the other six men. She dies at Aber Alaw.");
  person("matholwch",1,"Matholwch","Gwern’s father","ireland","Branwen · 6536–6557, 6697–6708",
    "He seeks an alliance through marriage. After the feast he takes Branwen to Ireland.");
  person("pendaran",2,"Pendaran Dyved","Names the boy","care","Pwyll · 6451–6475",
    "Pendaran hears Rhiannon name her son. She asks if his old name would suit him better. Pendaran insists on Pryderi, and takes him into his care.");
  person("pryderi",2,"Pryderi","Pwyll’s son","dyved","Pwyll · 6374–6386, 6444–6475 and note 3 · 9552",names,{
    major:true,solid:true,size:18,aliases:["Gwri","Gwri Wallt Euryn"],
    forms:[
      {name:"Gwri Wallt Euryn",kind:"name",context:"Pwyll · 6374–6386 · Teirnyon and his wife choose a name for the child’s golden hair.",refs:[0]},
      {name:"Pryderi",kind:"name",context:"Pwyll · 6448–6466 · Pendaran hears a name in Rhiannon’s relief.",refs:[0]},
    ]});
  person("kicva",2,"Kicva","Pryderi’s wife","dyved","Pwyll · 6491–6494 · Manawyddan · 7014–7024, 7029–7031, 7213–7215",
    "She helps Rhiannon prepare the feast that welcomes Manawyddan. When the castle vanishes, she and Manawyddan are left alone.");
  person("gwern",2,"Gwern","Fostered in Ireland","ireland","Branwen · 6697–6708",
    "Branwen and Matholwch send their son to be fostered in Ireland. The narrator names neither foster parent here.");
  tie("heveydd","rhiannon","parent","Father","Pwyll · 6113–6119","Rhiannon names her father.");
  for (const id of ["manawyddan","vran","branwen"]) tie("llyr",id,"parent","Father","Branwen · 6505–6512, 6536–6544","The children of Llyr belong to one family on both sides of the crossing.");
  for (const id of ["teirnyon","pendaran"]) tie(id,"pryderi","foster","Fosters","Pwyll · 6461–6475","Pwyll entrusts the child to Pendaran and asks that both men be his foster fathers.");
  t.marry("pwyll","rhiannon",["pryderi"],{weight:4,color:red,
    note:"Guest · Pwyll · 6297–6304, 6330–6344, 6444–6466 · At Narberth Teirnyon restores the boy to this couple."});
  t.marry("rhiannon","manawyddan",[],{note:"Guest · Manawyddan · 7030–7047 · Rhiannon consents and they marry before the feast ends."});
  t.marry("branwen","matholwch",["gwern"],{note:"Guest · Branwen · 6550–6557, 6697–6708 · Married at Aberffraw, they have a son in Ireland."});
  t.marry("pryderi","kicva",[],{note:"Guest · Pwyll · 6491–6494 and Manawyddan · 7014–7024 · Pryderi chooses Kicva and later names her as his wife."});
  const layout = t.layout();
  layout.edges.find(e=>e.from==="teirnyon").via = [[218,627]];
  const {nodes,unions,edges,crossings} = t.layout();
  assert.deepEqual(crossings,[]);
  const caption = (x,y,text,size,italic=false) => ({at:[x,y],text,size,italic});
  const outline = (pts,fill) => ({path:"M"+points(pts).map(p=>p.join(" ")).join(" L")+" Z",stroke:"trim",weight:1.25,fill});
  const emblem = part => part.structures.map(s=>outline(s.points,"trim"));
  const vignettes = [
    {name:"The colt and the child",...cite("Pwyll · 6353–6370",
      "Teirnyon cuts through the arm that seizes a newborn colt. When he comes back from the chase there is a boy at the door."),
      marks:[...emblem(F.horse(178,210,{scale:5.6,gait:"stand"})),
        caption(188,258,"Teirnyon keeps watch",27),caption(188,294,"A colt inside the house,",22,true),
        caption(188,324,"a child outside.",22,true)]},
    {name:"Branwen’s messenger",...cite("Branwen · 6726–6738",
      "Branwen ties a letter to the root of a starling’s wing. The bird finds her brother Bendigeid Vran and alights on his shoulder."),
      marks:[...emblem(F.bird(1192,164,{scale:9,flip:true})),outline(K.box(1173,143,35,21),"paper"),
        caption(1190,258,"The starling flies",27),caption(1190,294,"From Branwen in Ireland",22,true),
        caption(1190,324,"to her brother at Caer Seiont.",22,true)]},
    {name:"An offer between survivors",...cite("Manawyddan · 7001–7024, 7030–7047",
      "Pryderi offers Manawyddan and his mother the use of seven cantrevs. The inheritance stays with Pryderi. The seven lozenges count the cantrevs without assigning boundaries."),
      marks:[...K.times(7,i=>outline(K.turned(K.box(718+i*36,614,18,18),45,727+i*36,623),"card")),
        caption(835,684,"Seven cantrevs",32),caption(835,721,"Rhiannon and Manawyddan",22,true),
        caption(835,750,"may enjoy the land.",22,true),caption(835,788,"Pryderi keeps the inheritance.",22)]},
  ];
  return {name:"Two foster fathers",note:"Follow the two dotted lines to a single child. Pendaran supplies the new name, then takes over from Teirnyon. The solid line of descent begins at Rhiannon’s first marriage. Her second joins two of the men who come back from Ireland, her son and his new stepfather.",
    geography:{chart:"genealogy",cartouche:[700,59],subtitle:"Gwri and Pryderi are one child",
      houses:[{id:"care",name:"Foster care",color:gold},{id:"dyved",name:"Rhiannon and Pwyll",color:red},
        {id:"llyr",name:"Llyr’s family",color:blue},{id:"ireland",name:"Matholwch and Gwern",color:green}],
      nodes,unions,edges,vignettes},
    books:books("Selected ties in the first three branches. The lower row places Pendaran beside his ward to show the second fostering. The rows give no measure of age.")};
}
emit("-kin",kin);

// Steps count passages, so an order to do penance cannot turn into a
// completed term or an eighty-year feast into a calculation of age.
function telling() {
  const tracks = [
    {id:"word",label:"Words",sublabel:"Orders and claims",tint:blue,kind:"thread"},
    {id:"child",label:"Pryderi",sublabel:"One life",tint:red,kind:"thread"},
    {id:"court",label:"Company",sublabel:"Those around him",tint:green,kind:"thread"},
  ];
  const tales = [
    ["pwyll","Pwyll",[
      ["bag","court","Gwawl in the bag","6210–6231","Pwyll traps Gwawl inside the bag. One after another, his knights strike it. The third branch will bring back the name of the game."],
      ["missing","child","A son goes missing","6297–6305","On the night of the boy’s birth the six women watching him fall asleep. When they wake he is gone.","birth"],
      ["charge","word","Six accusers","6306–6324","One of the women proposes that they accuse Rhiannon of devouring her son. All six adopt the same story. Rhiannon denies it.","divergence","disputed"],
      ["penance","court","The horseblock","6330–6344","The penance at the gate runs to seven years. The story records part of a year here, then takes us away to another house."],
      ["gwri","child","Gwri Wallt Euryn","6367–6386","Teirnyon finds the infant at his door. He and his wife name the boy after his golden hair.","discovery"],
      ["name","word","Pryderi","6444–6466 and note 3 · 9552",names,"revelation"],
      ["rule","child","He succeeds Pwyll","6480–6494","Years pass before Pwyll dies. Pryderi rules Dyved and chooses Kicva for his wife."],
    ]],
    ["branwen","Branwen",[
      ["ministers","court","Seven stay","6739–6750","The summons calls 144 countries. The seven ministers left behind under Caradawc are a different company from the seven men who return. The closing account at 6988–6989 speaks of 150 countries crossing."],
      ["survivors","child","Seven survive","6890–6894", "The first two names in the roll of survivors are Pryderi and Manawyddan. They will carry the next branch together.","convergence"],
      ["instruction","word","Carry the head","6896–6906","Bendigeid Vran directs the seven to take his head to London and foretells the two long stops along the way."],
      ["eighth","court","Branwen dies","6908–6915","For the crossing home there is an eighth companion. At Aber Alaw Branwen looks towards both islands and dies of grief.","death"],
      ["harlech","court","Seven years","6933–6939","Three birds begin to sing over the sea. At Harlech the feast lasts seven years."],
      ["gwales","child","Eighty years","6941–6954",hall],
      ["door","court","Heilyn looks out","6958–6967",grief+" They leave for London.","revelation"],
    ]],
    ["manawyddan","Manawyddan",[
      ["land","word","An offer of land","7001–7024","In London Pryderi offers his companion the use of seven cantrevs. The inheritance belongs to Pryderi."],
      ["bride","court","Rhiannon agrees","7029–7047","Rhiannon and Manawyddan marry at the feast in Narberth. Kicva and Pryderi complete the company of four."],
      ["mist","court","Only four remain","7059–7072","Thunder and mist pass over Narberth. The four find the court deserted. No one knows what has become of their followers."],
      ["bowl","child","Pryderi falls silent","7181–7194","Seeking his dogs, Pryderi catches hold of a golden bowl. His hands and feet stick fast and he loses the power of speech."],
      ["mother","court","Rhiannon follows","7196–7214","The gate stands open. Rhiannon takes hold of the same bowl. She too loses speech. Mist falls at night and the castle vanishes with both captives."],
      ["llwyd","word","Llwyd explains","7383–7401","Llwyd identifies the mouse as his wife. He says he cast the charm to avenge his friend Gwawl, striking at the son for what Pwyll did.","revelation"],
      ["release","child","Both return","7402–7430",free,"convergence"],
    ]],
    ["math","Math",[
      ["swine","word","Arawn’s swine","7484–7496","Gwydion tells Math that Pryderi’s new animals came from Arawn in Annwvyn."],
      ["illusion","court","A day’s illusion","7529–7552","Gwydion wins the swine in exchange for the products of his magic. He urges his companions to hurry as the illusion will last only until the same hour tomorrow."],
      ["combat","child","Maen Tyriawc","7602–7626",grave,"death"],
      ["withheld","word","A name withheld","7754–7766","Arianrod says the boy Gwydion presents as her son can have no name until she supplies it."],
      ["llew","word","Llew Llaw Gyffes","7804–7808","The boy hits a wren with a shot. Arianrod praises his aim. Gwydion takes a name from her words.","revelation"],
      ["flowers","court","A bride of flowers","7876–7885","Math and Gwydion make a wife for Llew and give her the name Blodeuwedd."],
      ["bird","word","An owl keeps her name","8073–8088","Gwydion pronounces his punishment. Blodeuwedd must become a bird yet keep her name. The narrator explains that this is the word for an owl."],
    ]],
  ];
  const events = [], eras = [], ticks = [], segments = [];
  for (const [index,[segment,branch,rows]] of tales.entries()) {
    const t0 = events.length + 0.5, t1 = t0 + rows.length;
    segments.push({id:segment,t0,t1,mode:"linear",weight:rows.length,breakAfter:index<tales.length-1});
    eras.push({id:segment,segment,t0,t1,label:["I","II","III","IV"][index]+" · "+branch});
    for (const [i,[id,track,name,lines,note,kind="milestone",certainty="canonical"]] of rows.entries()) {
      const t = events.length + 1, date = branch+" · "+lines;
      events.push({id,t,name,track,kind,date,segment,certainty,era:segment,major:true,readingOrder:t,
        books:[title],...cite(date,note)});
      if (i % 3 === 0) ticks.push({segment,t,label:lines.split("–")[0],major:true});
    }
  }
  const links = [
    {from:"bag",to:"llwyd",kind:"causal",label:"Llwyd names his grievance",books:[title],
      ...cite("Pwyll · 6210–6231 and Manawyddan · 7383–7401","By Llwyd’s account, his friendship for Gwawl explains why Pwyll’s son suffered the charm.")},
    {from:"instruction",to:"gwales",kind:"foreshadow",label:"The stay foretold",books:[title],
      ...cite("Branwen · 6896–6906, 6941–6954","Bendigeid Vran predicts a stay of eighty years. The narrator confirms the number while withholding any reckoning from the men.")},
  ];
  const chronology = {
    basis:"Read the branches in Guest’s order, with each step a selected passage. In Branwen, 6896–6906 and 6933–6954, the head’s two stops are first foretold and then narrated.",
    uncertainty:"At Narberth seven years is the prescribed penance, with only part of a year told at first (Pwyll, 6335–6344). The seven companions cannot reckon their eighty years at Gwales. Neither passage fixes Pryderi’s age.",
    travel:"The third door faces Cornwall. Opening it revives grief at Gwales. The party then travels to London (Branwen, 6958–6967).",refs:[0],
  };
  return {name:"Whose years?",note:"Follow the son along the middle row and notice how early his last appearance falls in Math. The numbers below the branches are lines in Guest’s telling. The breaks divide branches. A line back to Gwawl gives Llwyd’s reason for the enchantment.",
    geography:{chart:"timeline",archetype:"chronicle",calendar:"Guest · Lines in reading order",cartouche:[700,42],
      annotations:[
        {at:[175,168],width:241,title:"One story, six mouths",text:"6306–6324 · The women agree on their story before they tell it. Only Rhiannon speaks against them."},
        {at:[478,168],width:241,title:"A king counts ahead",text:"6896–6906 · Bendigeid Vran names both feasts before the company sets out."},
        {at:[781,168],width:241,title:"A father’s game",text:"7383–7401 · Follow Llwyd’s explanation back to Pwyll and the bag. The father played the game. The son pays for it."},
        {at:[1084,168],width:241,title:"Another mother speaks",text:"7804–7808 · Arianrod praises a shot. Gwydion hears a name, just as Pendaran did in the first branch."},
        {at:[1084,581],width:241,title:"The middle row ends",kind:"warning",text:"7618–7621 · The grave above Melenryd comes before Llew gets his name. Llew will rule Gwynedd at the close (8121–8123)."},
        {at:[175,853],width:241,title:"Seven years at the gate?",text:"6335–6344 · Seven is the sentence. Only part of a year passes before the telling moves to Teirnyon."},
        {at:[478,853],width:241,title:"Seven years at table",text:"6933–6954 · The company finishes seven years at Harlech. At Gwales only the narrator can count the years."},
        {at:[781,853],width:241,title:"One touch after another",text:"7196–7211 · Rhiannon can still ask what her son is doing. Her own silence begins the moment she takes hold."},
        {at:[1084,853],width:241,title:"One day to get away",text:"7549–7552 · Gwydion puts a limit on the enchantment. This time the travellers know why they must hurry."},
      ],
      scale:{segments,xLeft:160,xRight:1340,breakGap:32},axis:{ticks},eras,events,tracks,links,chronology},
    books:books("The horizontal steps order passages. Neither the lengths of the steps nor the gaps at the divisions measure years.",[
      {name:"One life in four branches",stops:events.map(e=>e.name),refs:[0],
        note:"The first branch supplies two names. In the last, the deaths of Pryderi’s men lead him to speak on their behalf. His own grave comes before the dispute about naming Llew."}])};
}
emit("-timeline",telling);

// The upper border is a procession, with no bearings. Only the map
// underneath takes coordinates. For waters.json use Natural Earth v5.1.2
// ne_10m_land and ne_10m_rivers_lake_centerlines with kit/map.trace:
// [-6,50.8,1,52.8], reach .008 for land and .012 for the Severn and Thames.
function journey() {
  const { shape, group, line, box, ring, times } = K;
  const split = 364, frame = M.panel(0,split,1400,960);
  const p = M.flat(frame,[-5.65,50.98,0.6,52.63]);
  const waters = require("../../data/mabinogion-journey/waters.json");
  const places = { settlements:{}, titles:{}, regions:{
    "The journey of the head":M.panel(0,0,1400,split), "The two survivors":frame,
  }};
  const location = require("../../data/volume-locations.json")["four-branches-of-the-mabinogi"];
  const oxford = witness.gazetteer.find(g=>g.name==="Oxford");
  const controls = [], refs = {}, urls = [...sources];
  const anchors = {Ireland:[153,231],"Aber Alaw":[438,231],Harlech:[700,231],Gwales:[960,231],"White Mount":[1230,231]};
  for (const [key,at] of Object.entries(anchors)) places.settlements[key] = {at,major:true,kind:"illustrated",offset:[0,34]};
  for (const [id,offset] of [["London",[0,32]],["Narberth",[0,-25]],["Oxford",[0,-24]],["Hereford",[0,33]]]) {
    const [lon,lat,,url] = location[id] ?? [...oxford.lonLat,null,oxford.url];
    const at = p.at(lon,lat);
    refs[id] = urls.push(url)-1;
    controls.push({id,lon,lat,at});
    places.settlements[id] = {at,major:true,kind:"city",offset};
    anchors[id] = at;
  }
  const fit = fitProjection({kind:"equirectangular",controls,barAtLatitude:51.8,scale:{distance:50,units:"km"}});
  assert.ok(!fit.inversions.length && fit.maxResidual<4);
  const titles = (label,x,y,size,kind="chamber") => {places.titles[label]=[x,y,0,size,kind];};
  titles("II · The journey of the head",700,58,30,"polity");
  titles("Five scenes in order",215,58,21);
  titles("From Ireland to London",1185,58,21);
  const borders = [
    ["Ireland","Eight cross the sea"],["Aber Alaw","Branwen dies"],["Harlech","Seven years of birdsong"],
    ["Gwales","Eighty years at table"],["White Mount","The seven bury the head"],
  ];
  const passages = [], arrows = [];
  for (const [i,[from,label]] of borders.entries()) {
    const [x,y] = anchors[from];
    titles(label,x,307,20,"plain");
    if (i === borders.length-1) continue;
    const to = borders[i+1][0], centre = (x+anchors[to][0])/2;
    passages.push({from,to,via:[[centre,y+3]],directed:true});
    arrows.push(shape(K.arrow([[centre-45,y],[centre+45,y]],{tail:4,neck:5,head:16,length:16}),"roof",blue));
  }
  // Two doors stand open around an unbroken sill. The third is barred.
  const door = (x,y,shut) => group(
    K.arch(x-34,y-118,68,118,{tint:"#986735"}),
    K.arch(x-27,y-109,54,109,{tint:shut?red:"#426779"}),
    shut && [line([[x-25,y-70],[x+17,y-70]],3),line([[x-25,y-19],[x+17,y-19]],3),
      shape(ring(x+14,y-42,5),"metal","#f4c35c")],
    !shut && times(2,i=>line([[x-21,y-27+i*11],[x-7,y-30+i*11],[x+8,y-26+i*11],[x+21,y-29+i*11]],1.5))
  );
  const waves = (x,y,width)=>times(3,i=>line(K.times(31,j=>[x-width/2+j*width/30,y+8*i+3*Math.sin(j*.95+i)]),1.5));
  const [boat,shore,song,feast,mount] = borders.map(([k])=>anchors[k][0]);
  const [town,work] = anchors.Hereford, [hill,court] = anchors.Narberth;
  const scene = group(
    shape(box(21,21,1358,split-32),"interior","#eee3c9"),
    line([[58,83],[1342,83]],1.3),line([[58,331],[1342,331]],1.3),
    F.boat(boat,184,{crew:8,scale:2.85,oars:false,tint:red}), waves(boat,204,222),
    F.person(shore-28,206,{pose:"stand",dress:"gown",tint:red,scale:5.8,flip:true}),
    shape([[shore-72,214],[shore+15,188],[shore+86,199],[shore+13,225]],"foundation","#867d55","diagonal"),
    F.bird(song-64,158,{scale:4.2,tint:blue}),F.bird(song+5,130,{scale:3.4,tint:blue}),
    F.bird(song+65,172,{scale:4,tint:blue}),waves(song,198,198),
    [-73,0,73].map(d=>door(feast+d,215,d>0)),shape(box(feast-112,215,224,8),"roof","#674420"),
    shape([...K.arc(mount,217,97,62,180,360,35)],"masonry","#f5ecd7","diagonal"),
    line([[mount-114,217],[mount+114,217]],2),
    times(7,i=>{
      const dx=(i-3)*25;
      return F.person(mount+dx,217-62*Math.sqrt(1-(dx/97)**2),
        {scale:2.65,dress:"cloak",flip:i>3,tint:[red,blue,green][i%3]});
    }),arrows,
    // Manawyddan's enamel and gilding, shown as a detail beside Hereford.
    F.horse(town-6,work-17,{scale:4.3,tint:"#795537",saddle:"#235d8d",gait:"stand"}),
    shape(box(town-13,work-85,22,27),"interior","#c88a37"),
    shape(box(town-11,work-83,18,23),"interior","#2c6594"),
    shape(K.turned(box(town-7,work-76,10,10),45,town-2,work-71),"metal","#f0ba5c"),
    // Four figures remain when the mist lifts.
    K.times(4,i=>F.person(hill-56+i*37,court-57,{scale:3.8,dress:i%2?"gown":"cloak",
      tint:[red,gold,blue,green][i],flip:i>1})),
    K.times(3,i=>line(K.smooth([[hill-100,court-77+i*10],[hill-27,court-68+i*10],[hill+34,court-80+i*10],[hill+97,court-77+i*10]],9),1.8)),
  );
  titles("III · A new household",255,425,26,"polity");
  titles("2 · A wedding",hill+213,526,22);
  titles("4 · The mist lifts",hill+213,571,21,"warning");
  titles("5 · Saddlers",town,422,23);
  titles("3 · Homage",864,589,21);
  titles("1 · After the burial",1235,716,21,"warning");
  titles("The two friends go west",922,835,24,"region");
  titles("London to Narberth",922,873,20);
  titles("Bristol Channel",435,834,21,"sea");
  const via = [[1126,765],[965,738],[802,677],[720,648],[599,643],[466,648],[336,671]];
  const cut = (from,to,why)=>({from,to,directed:true,break:why});
  passages.push(
    {from:"London",to:"Narberth",via,directed:true},
    cut("Narberth","Oxford","Manawyddan · 7042–7056 · They make a circuit of Dyved first. Pryderi’s point of departure for Oxford is left open."),
    cut("Oxford","Narberth","Manawyddan · 7054–7063 · The telling resumes after his return. The feast follows at Narberth."),
    cut("Narberth","Hereford","Manawyddan · 7074–7094 · The four range over the land for two years. Their last stop before going to Hereford is unnamed.")
  );
  const land = {coast:M.shores(p,waters.land),rivers:M.streams(p,waters.rivers),
    roads:[{kind:"track",points:[anchors.London,...via,anchors.Narberth]}]};
  const visit = (id,place,label,loc,note,link) => ({
    id,place,label,...cite(loc,note),refs:refs[place]?[0,refs[place]]:[0],
    ...(link && {links:[{label:link[0],hash:"#mabinogion"+link[1]}]}),
  });
  const route = (name,time,tint,note,visits) => ({
    name,time,tint,major:true,note,visits,stops:visits.map(v=>v.place),refs:[...new Set(visits.flatMap(v=>v.refs))],
  });
  const routes = [
    route("Seven men and the head","Branwen",blue,
      "Branwen · 6890–6967 · Follow the survivors from left to right. The route above the map gives the order of stops. The hall at Gwales has no point on the map.",[
        visit("head/ireland","Ireland","The seven survivors","Branwen · 6890–6910",seven,["See the seven threads","?item=seven"]),
        visit("head/alaw","Aber Alaw","A four-sided grave","Branwen · 6908–6917",
          "Branwen looks towards both islands and dies. They bury her beside the Alaw. Seven men leave for Harlech."),
        visit("head/harlech","Harlech","Three birds","Branwen · 6896–6902, 6933–6941",
          "The birds sound close despite the apparent distance over the water. Seven years go by before the party moves on to Gwales."),
        visit("head/gwales","Gwales","The third door","Branwen · 6941–6965",grief,["Open the door","?item=door"]),
        visit("head/london","White Mount","Burial in London","Branwen · 6964–6970 and Manawyddan · 7001–7006",
          "The seven bury the head in London. The next branch begins with that burial. Its precise site remains open."),
      ]),
    route("Pryderi and Manawyddan","Manawyddan",red,
      "Manawyddan · 7001–7094 · Two of the seven go west. After the wedding the company grows to four. Breaks leave the steps between the later scenes open.",[
        visit("friends/london","London","No home tonight","Manawyddan · 7001–7029",
          "Manawyddan looks at the town after the burial. Pryderi offers him a home and the two set out together."),
        visit("friends/wedding","Narberth","A feast in Dyved","Manawyddan · 7029–7047",
          "Rhiannon and Kicva have prepared the feast. Rhiannon agrees to marry Manawyddan. Pryderi waits for Caswallawn to come nearer.",["Rhiannon’s answer","-timeline?event=bride"]),
        visit("friends/oxford","Oxford","Pryderi pays homage","Manawyddan · 7042–7056",
          "Pryderi puts off his journey while Caswallawn is in Kent. During the circuit of Dyved he goes to Oxford, where Caswallawn receives him with honour."),
        visit("friends/mist","Narberth","After the thunder","Manawyddan · 7058–7079",
          "The four leave the feast with their followers. The mist passes and only the four remain. They find the court empty.",["Read about the mist","-timeline?event=mist"]),
        visit("friends/work","Hereford","Gold and blue enamel","Manawyddan · 7079–7101",
          "After two years living off the land the four seek work. They make saddles. Manawyddan’s gilt and enamelled housings draw away the other saddlers’ customers."),
      ]),
  ];
  const mapSources = [...urls,"https://creativecommons.org/licenses/by/4.0/","https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
    "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/"];
  return {name:"From seven to four",anchors,places,land,scene,passages,sources:mapSources,
    geography:{chart:"land",panels:{y:[split]},cartouche:[1130,475],compass:[153,848],
      climate:"none",scale:{...fit.scale,label:"50 km at 51.8° N"}},
    note:"The scenes above give the order of the journey. The scale applies only below. Read the numbers from London, where the two branches meet. The bend of the westward trail, clothes, craft and buildings are imagined. Modern town centres are guides. GeoNames contributors (CC BY 4.0) supply Narberth, Oxford and Hereford. Natural Earth supplies London and the modern waters.",
    books:books("The White Mount and Gwales have no coordinates here. Harlech appears in the procession alone. The lower map shows four modern towns. Its line links the two ends of a journey of unstated length. The numbered scenes span changes of place and company.",routes,urls)};
}
emit("-journey",journey);
