// node tools/generators/mabinogion.js [data/mabinogion[-journey|-timeline|-kin]]
// Line numbers count blanks and the header of Guest's Gutenberg text, 5160.
// research/expansion-v6/mabinogion.json pins the witness and locality controls.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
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
// The text is a single witness. Index its separate episodes by the inclusive
// file lines used in research/expansion-v6/mabinogion.json. The original
// address stays at index 0 for the complete text and all cross-references.
function primary(episodes) {
  const catalogue = [witness.source.url,...episodes.map(([start,end,subject])=>
    "Lady Charlotte Guest, The Mabinogion (Gutenberg 5160) · "+subject+(start===end?" · line "+start:" · lines "+start+"–"+end))];
  const refs = locator => {
    const lines = [...locator.matchAll(/\b(\d{4})(?:–(\d{4}))?\b/g)];
    const matches = episodes.flatMap(([start,end],i)=>lines.some(([,a,b=a])=>a<=end && b>=start) ? [i+1] : []);
    assert.ok(matches.length,"Missing primary passage for "+locator);
    return [0,...matches];
  };
  return {catalogue,refs,cite:(where,note)=>({locator:"Guest · "+where,note,refs:refs(where)})};
}

const branchIndex = primary([
  [5859,6025,"Pwyll · Arawn’s bargain and the two kingdoms"],
  [6029,6283,"Pwyll · Rhiannon’s choice and the pledge exacted from Gwawl"],
  [6285,6496,"Pwyll · The lost heir, the two foster fathers and Kicva’s descent"],
  [6501,6708,"Branwen · The brothers at Harlech and the Irish marriage"],
  [6710,6887,"Branwen · The starling, the grant of Ireland and the broken peace"],
  [6889,6992,"Branwen · The survivors, the usurpation and the two feasts"],
  [6997,7154,"Manawyddan · The inheritance, the wedding and the three trades"],
  [7156,7437,"Manawyddan · The missing pair, the mouse and Llwyd’s account"],
  [7442,7633,"Math · The southern cantrevs, the swine and the war"],
  [7635,7770,"Math · Goewin’s testimony, the three sons and the children of Arianrod"],
  [7771,7892,"Math · A name, arms, a bride and a grant of land"],
  [7894,8123,"Math · Gronw’s seizure of Ardudwy and Llew’s recovery"],
]);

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
  const {catalogue,cite} = primary([
    [6297,6344,"Pwyll · The disappearance and Rhiannon’s penance"],
    [6353,6386,"Pwyll · The colt, the satin mantle and the name Gwri"],
    [6404,6475,"Pwyll · The child at the horseblock and Pendaran’s intervention"],
    [6890,6915,"Branwen · The seven, their charge and the eighth companion"],
    [6933,6970,"Branwen · The birds at Harlech and the third door at Gwales"],
    [7181,7214,"Manawyddan · The chain and the two captives"],
    [7402,7430,"Manawyddan · Manawyddan’s last demand and the release"],
    [7511,7522,"Math · Pryderi explains his covenant to Gwydion"],
    [7602,7626,"Math · The challenge and the burial above Melenryd"],
    [7875,7885,"Math · A bride made from three kinds of blossom"],
    [8073,8088,"Math · Gwydion’s sentence and the meaning of Blodeuwedd"],
    [9552,9552,"Guest’s note 3 · Pryderi"],
  ]);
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
  add({mark:"key",at:[119,473],columns:4,width:327,size:19,items:[
    {shape:"diamond",tint:"red",text:"The new name"},
    {shape:"circle",tint:"teal",text:"Six companions"},
    {line:"solid",tint:"teal",text:"Pryderi’s speech"},
    {line:"solid",tint:"red",text:"Pryderi’s life"},
  ]});
  const level = 552;
  for (const k of [-3,-2,-1,1,2,3]) {
    const wave = K.times(61,j=>[397+j*4.6,level+14*k*Math.cos(j*Math.PI/30)]);
    line(wave, 3.2, "teal");
    for (const p of [wave[0],wave.at(-1)]) add({ mark:"dot",at:p,r:4.5,tint:"teal" });
  }
  const end = 1133;
  line([[78,level],[end,level]],8,"red");
  add({mark:"dot",at:[78,level],r:11,tint:"red",
    ...claim("birth","A child at Narberth","Pwyll · 6297–6324, 6335–6344",
      "The newborn goes missing while his guards sleep. The six women agree on their accusation before they speak to Rhiannon. Her penance makes her tell visitors the story at the gate.")});
  add({mark:"dot",at:[child,level],r:18,tint:"red",shape:"diamond",
    ...claim("pryderi","Pendaran hears a name","Pwyll · 6444–6466 and Guest’s note 3 · 9552",names)});
  text(129,526,"Gwri",29,"red");
  text(275,526,"Pryderi",29,"red");
  line([[732,525],[822,525]],3,"teal");
  tile(K.box(1052,524,51,2),"teal","teal",2,claim("speech","He speaks again","Math · 7511–7522, 7602–7616",
    "When Gwydion asks for the swine, Pryderi explains his pact with his land. Later he asks to fight alone. We hear his voice again without learning when the power of speech came back."));
  for (const a of [822,1052]) line([[a,516],[a,534]],3,"teal");
  text(932,520,"No words",23,"teal","caption");
  tile(K.box(end-2,509,4,86),"red","red",4,claim("end","The end of one life","Math · 7618–7626, 7875–7885, 8073–8088",
    "The men of the South leave without their lord. Gwydion’s part in the story continues. He helps make Blodeuwedd and later condemns her to become a bird."));
  text(1245,538,"Maen Tyriawc",29,"red");
  text(1245,574,"Above Melenryd",20,"ink","caption");

  card("naming",child,650,300,"His mother’s word",31,"red","Pwyll · 6404–6438, 6444–6466 and note 3 · 9552",
    "Teirnyon recognises Pwyll’s features in Gwri. When the household accepts him as Pwyll’s son, Rhiannon asks whether he should keep his old name. Pendaran insists on Pryderi. The boy takes his name from her relief at the end of her anxiety.");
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
  card("door",240,844,342,"Open the third door",32,"teal","Branwen · 6896–6906, 6941–6966",
    "The wounded king warns the seven that they must leave once the third door opens. Manawyddan recognises the forbidden door. Heilyn decides to test the warning.","round");
  text(240,910,"Heilyn looks towards Cornwall.",21,"ink","caption");
  card("loss",1160,844,350,"Their lost companions",31,"red","Branwen · 6933–6954, 6958–6966",
    "At Harlech they hear three birds. In the hall at Gwales they forget all sorrow. When they look out, the loss of their lord presses hardest. Only then do they leave for London.","round");
  text(1160,910,"They remember their lord.",21,"ink","caption");
  text(700,813,"Eighty years in the telling",24);
  text(700,900,"For the seven, time beyond reckoning",22,"teal","caption");
  add({mark:"link",from:"door",to:"loss",onFocus:"door",label:"Grief returns",size:26,weight:4,tint:"red",
    ...claim("recall","Loss remembered","Branwen · 6958–6966",grief)});
  return { name:"One child, two names", note:"How far can one child’s name carry us through the Four Branches? Follow the broad line from Gwri to Pryderi’s grave. Six men join him after Ireland. At the bowl the thin line for speech breaks. In Math he speaks for his men. Open the third door below to see what returns while the company stays in place.",
    geography:{chart:"diagram",archetype:"board",sources:catalogue,cartouche:[700,91],spec},
    books:books("The four emblems are imagined. Spacing follows the telling. The thread for speech marks the loss at the bowl and later instances of speech in Math, 7511–7522 and 7602–7616. The exact instant speech returns goes untold. The other men’s threads show only their time in the company.") };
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
  const {catalogue,cite} = branchIndex;
  // Two pedigrees, each read from top to bottom. Reserve the space
  // between them for the third branch's account of the inheritance.
  const rows = [158,285,410,518,624,748,875];
  const x = {
    heveydd:369,llyr:660,penardun:892,eurosswydd:1054,
    teirnyon:103,pwyll:226,rhiannon:369,manawyddan:534,branwen:710,matholwch:861,
    vran:1015,nissyen:1161,evnissyen:1295,
    pendaran:133,pryderi:298,kicva:454,gwynn:596,gwern:785,caradawc:1015,caswallawn:1272,
    gwawl:125,llwyd:310,mouse:495,
    goewin:220,math:423,don:663,
    eneyd:108,gilvaethwy:319,gwydion:588,arianrod:875,govannon:1244,
    hydwn:110,hychdwn:319,bleiddwn:471,llew:676,blodeuwedd:900,gronw:1087,dylan:1255,
  };
  const nodes = [], edges = [], unions = [];
  const person = (id,row,name,epithet,house,loc,note,extra) =>
    nodes.push({id,name,epithet,house,at:[x[id],rows[row]],generation:row,size:17,w:105,...cite(loc,note),...extra});
  const tie = (from,to,kind,label,where,note,via) =>
    edges.push({from,to,kind,label,pinLabel:true,note:"Guest · "+where+" · "+note,via});
  const marry = (a,b,kids,extra) => unions.push({partners:[a,b],kind:"marriage",...extra,
    at:[(x[a]+x[b])/2,nodes.find(n=>n.id===a).at[1]],...(kids.length && {children:kids})});
  person("heveydd",0,"Heveydd Hên","Rhiannon’s father","dyved","Pwyll · 6113–6127",
    "Rhiannon tells Pwyll who her father is and why she sought him out. She chooses Pwyll and arranges to meet him at her father’s palace.");
  person("llyr",0,"Llyr","Father of Branwen","llyr","Branwen · 6505–6512, 6536–6544",
    "Bendigeid Vran and Manawyddan are sons of Llyr. The envoys ask for his daughter Branwen.");
  person("teirnyon",1,"Teirnyon","Finds the child","care","Pwyll · 6353–6386, 6444–6466",
    "He saves a colt and finds an infant at his door. At court he credits his wife with nursing the child and tells how deeply she grieves at parting with him.");
  person("pwyll",1,"Pwyll","First husband","dyved","Pwyll · 5901–5918, 6019–6025, 6330–6344, 6444–6474",
    "After his exchange with Arawn, Pwyll bears the title Chief of Annwvyn. He refuses to put Rhiannon away. Once he knows who the boy is, he rewards the care he has received by pledging support to Teirnyon.");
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
      {name:"Gwri Wallt Euryn",kind:"name",context:"Pwyll · 6374–6386 · Teirnyon and his wife choose a name for the child’s golden hair.",refs:branchIndex.refs("6374")},
      {name:"Pryderi",kind:"name",context:"Pwyll · 6448–6466 · Pendaran hears a name in Rhiannon’s relief.",refs:branchIndex.refs("6448")},
    ]});
  person("kicva",2,"Kicva","Pryderi’s wife","dyved","Pwyll · 6491–6494 · Manawyddan · 7014–7024, 7029–7031, 7213–7215",
    "She helps Rhiannon prepare the feast that welcomes Manawyddan. When the castle vanishes, she and Manawyddan are left alone.");
  person("gwern",2,"Gwern","Fostered in Ireland","ireland","Branwen · 6697–6708, 6849–6866",
    "Branwen and Matholwch send their son to be fostered in Ireland. The narrator names neither foster parent here. At the peace feast Gwern receives sovereignty before his uncle Evnissyen kills him.");
  person("gwynn",2,"Gwynn","Two readings","dyved","Pwyll · 6491–6494 · Manawyddan · 7018–7019",
    "Kicva’s father is Gwynn Gohoyw in the first branch, son of Gloyw Wallt Lydan and grandson of Prince Casnar. In the third, Pryderi calls her father Gwynn Gloyw. The single card groups the two readings by Kicva’s relationship to him.",{aliases:["Gwynn Gohoyw","Gwynn Gloyw"]});
  person("gwawl",3,"Gwawl","Rival suitor","grudge","Pwyll · 6152–6164, 6233–6255",
    "Clud’s son claims the bride after Pwyll promises him a boon. Released from the bag, he accepts a covenant against revenge. Heveydd names the sureties.");
  person("llwyd",3,"Llwyd","Gwawl’s friend","grudge","Manawyddan · 7383–7401",
    "Kilcoed’s son says he avenged the mistreatment of Gwawl on Pwyll’s son. Llwyd claims the motive as his own. He gives no account of Gwawl asking him to act.");
  person("mouse",3,"Llwyd’s wife","The slow mouse","grudge","Manawyddan · 7383–7401, 7415–7422",
    "Llwyd says his wife asked to join the raid on the third croft and that pregnancy slowed her down. Manawyddan releases her when both captives return. Her husband restores her human form.",{aliases:["Mouse"]});
  person("penardun",0,"Penardun","Beli’s daughter","llyr","Branwen · 6505–6516",
    "The narrator names the brothers through their mother. Penardun, daughter of Beli son of Manogan, joins Bendigeid Vran to two sons of Eurosswydd.");
  person("eurosswydd",0,"Eurosswydd","Two sons","brothers","Branwen · 6508–6516, 6854–6859",
    "His sons have opposing gifts. The narrator says Nissyen can make a quarrelling family agree and Evnissyen can break a peace. Both call for Gwern at the feast.");
  person("nissyen",1,"Nissyen","Peacemaker","brothers","Branwen · 6508–6516, 6852–6857",
    "When sovereignty passes to young Gwern, Nissyen calls the boy over from Manawyddan. The next uncle to call him is Evnissyen.");
  person("evnissyen",1,"Evnissyen","Breaks the peace","brothers","Branwen · 6563–6573, 6856–6869, 6876–6887",
    "He mutilates the Irish horses because nobody asked his consent to Branwen’s marriage. He later kills his sister’s son, then dies breaking the cauldron that restores the Irish fighters.");
  person("caradawc",2,"Caradawc","Chief of seven","llyr","Branwen · 6741–6750, 6920–6931",
    "Bran’s son heads the seven left in charge. Travellers report that he dies of grief when an apparently ownerless sword kills his companions. Caswallawn intends to spare him.");
  person("caswallawn",2,"Caswallawn","Crowned in London","llyr","Branwen · 6917–6931 · Manawyddan · 7001–7012, 7050–7056",
    "The returning men hear that Beli’s son has won the island. Manawyddan calls the new king his cousin and grieves to see him in his brother’s place. Pryderi pays homage at Oxford.");
  person("goewin",4,"Goewin","Pebin’s daughter","gwynedd","Math · 7451–7456, 7580–7583, 7635–7649",
    "Goewin tells Math that his nephews attacked her. The narrator has already described Gilvaethwy forcing her to remain. She names both brothers. Math offers marriage and control of his lands.");
  person("math",4,"Math","Lord of Gwynedd","gwynedd","Math · 7446–7460, 7640–7659, 7885–7892",
    "Mathonwy’s son depends on his nephews to make the circuit of Gwynedd. He punishes Gwydion and Gilvaethwy after hearing Goewin. Later he grants Dinodig to Llew.",{solid:true,major:true,w:135});
  person("don",4,"Don","Math’s sister","gwynedd","Math · 7457–7460, 7643–7645, 7712–7714",
    "Goewin calls both attackers sons of Math’s sister. Gwydion introduces Arianrod as the daughter of Don and Math’s niece. The opening circuit also names Eneyd.");
  person("eneyd",5,"Eneyd","Circuit of the land","gwynedd","Math · 7457–7460",
    "The opening names Eneyd son of Don alongside Gilvaethwy on the circuit of Gwynedd. Later Goewin identifies Gwydion and Gilvaethwy as her attackers. Eneyd retains his own place here.");
  person("gilvaethwy",5,"Gilvaethwy","Three sons","gwynedd","Math · 7462–7482, 7580–7583, 7661–7708",
    "Gilvaethwy’s desire for Goewin sets his brother planning a war. In punishment Math gives the brothers three successive animal shapes. The verse names three sons of Gilvaethwy.");
  person("gwydion",5,"Gwydion","Llew’s uncle","gwynedd","Math · 7610–7621, 7721–7725, 7738–7745, 7819–7822, 8006–8009",
    "Pryderi’s opponent takes the small form from Arianrod’s test and hides it in a chest. He provides a nurse and brings up the boy at Dinas Dinllev. He calls the missing Llew his nephew.",{major:true,solid:true,w:125});
  person("arianrod",5,"Arianrod","Don’s daughter","gwynedd","Math · 7712–7725, 7754–7769, 7804–7818, 7862–7873",
    "Two children appear when she steps over Math’s wand. Arianrod reserves to herself the giving of a name and arms to the second boy. She then bars him from a wife of the race now on earth.");
  person("govannon",5,"Govannon","Dylan’s uncle","gwynedd","Math · 7731–7736",
    "The narrator identifies the uncle who strikes the fatal blow. The passage gives neither a motive nor the side of the family through which he is related.");
  for (const [id,name,epithet,lines,note] of [
    ["hydwn","Hydwn","First return","7661–7678","After the first year Math finds two deer and a fawn beneath the chamber wall. He takes the young one for baptism."],
    ["hychdwn","Hychdwn","Second return","7680–7691","The young hog returns with two adults. Math turns him into an auburn-haired youth. The closing verse calls him Hychdwn the Tall."],
    ["bleiddwn","Bleiddwn","Third return","7693–7708","Two wolves bring a cub. Math already has a name ready for him. He finally allows the two brothers to return to human form."],
  ]) {
    person(id,6,name,epithet,"gwynedd","Math · "+lines+", 7700–7702",note);
    tie("gilvaethwy",id,"parent","Son","Math · 7661–7708","The verse calls "+name+" a son of Gilvaethwy. Guest leaves the individual roles of the transformed brothers unspecified.");
  }
  person("dylan",6,"Dylan","Son of the Wave","gwynedd","Math · 7719–7736",
    "Math names the first boy from Arianrod’s test. At baptism Dylan plunges into the sea and takes its nature. The narrator anticipates his death at his uncle’s hand.");
  person("llew",6,"Llew Llaw Gyffes","Lord of Dinodig","gwynedd","Math · 7804–7808, 7885–7892, 7995–8004, 8058–8064, 8121–8123",
    "Arianrod’s praise supplies his name. He loses his land when struck by Gronw, survives as an eagle and returns to claim it. The closing sentence gives him Gwynedd without describing the transfer.",{major:true,solid:true,w:164,aliases:["Llew"]});
  person("blodeuwedd",6,"Blodeuwedd","Made of flowers","ardudwy","Math · 7875–7885, 7911–7932, 8073–8088",owl+" Her attachment to Gronw leads them to plot against Llew.");
  person("gronw",6,"Gronw Pebyr","Lord of Penllyn","ardudwy","Math · 7894–7914, 7968–7969, 7995–8004, 8106–8119",
    "Blodeuwedd invites the hunter in while Llew is away. Gronw spends a year making a spear. He takes Ardudwy after the strike, then faces Llew across the Cynvael.");
  tie("heveydd","rhiannon","parent","Father","Pwyll · 6113–6119","Rhiannon names her father.");
  for (const id of ["manawyddan","vran","branwen"]) tie("llyr",id,"parent","Father","Branwen · 6505–6512, 6536–6544","The children of Llyr belong to one family on both sides of the crossing.");
  for (const id of ["teirnyon","pendaran"]) tie(id,"pryderi","foster","Fosters","Pwyll · 6461–6475","Pwyll entrusts the child to Pendaran and asks that both men be his foster fathers.");
  marry("pwyll","rhiannon",["pryderi"],{weight:4,color:red,
    note:"Guest · Pwyll · 6297–6304, 6330–6344, 6444–6466 · At Narberth Teirnyon restores the boy to this couple."});
  marry("rhiannon","manawyddan",[],{note:"Guest · Manawyddan · 7030–7047 · Rhiannon consents and they marry before the feast ends."});
  marry("branwen","matholwch",["gwern"],{note:"Guest · Branwen · 6550–6557, 6697–6708 · Married at Aberffraw, they have a son in Ireland."});
  marry("pryderi","kicva",[],{note:"Guest · Pwyll · 6491–6494 and Manawyddan · 7014–7024 · Pryderi chooses Kicva and later names her as his wife."});
  tie("gwynn","kicva","parent","Father","Pwyll · 6492–6494 and Manawyddan · 7018","The two branches give different forms of Gwynn’s name.");
  tie("gwawl","llwyd","bond","Friend","Manawyddan · 7386–7391","Llwyd identifies his friendship with Gwawl as the cause of the spell.");
  marry("llwyd","mouse",[],{note:"Guest · Manawyddan · 7383–7401 · The bishop identifies the mouse in Manawyddan’s hand as his own wife."});
  tie("penardun","vran","parent","Mother","Branwen · 6505–6512","The two sons of Eurosswydd are his brothers on the mother’s side.");
  marry("penardun","eurosswydd",["nissyen","evnissyen"],{kind:"liaison",note:"Guest · Branwen · 6505–6516 · The narrator names both parents of these brothers. The joint line marks parentage and leaves marital status open."});
  tie("vran","caradawc","parent","Son","Branwen · 6741–6750, 6986–6991","Guest shortens the king’s name to Bran when naming Caradawc and in the close of the branch.");
  tie("caradawc","caswallawn","kin","Cousin’s son","Branwen · 6923–6929","The report calls Caradawc both nephew and son of Caswallawn’s cousin.");
  tie("math","don","kin","Siblings","Math · 7643–7645, 7712–7714","Goewin and Gwydion both identify Don as Math’s sister.");
  marry("goewin","math",[],{certainty:"inferred",note:"Guest · Math · 7640–7649 · Math promises marriage and his dominions as compensation. No wedding is described here."});
  for (const id of ["eneyd","gilvaethwy","gwydion","arianrod"])
    tie("don",id,"parent","Mother","Math · 7457–7460, 7643–7645, 7712–7714","The opening circuit, Goewin’s testimony and Gwydion’s counsel identify Don’s children.");
  tie("arianrod","dylan","parent","Mother","Math · 7716–7734","Dylan appears first as Arianrod steps over the wand.");
  tie("govannon","dylan","kin","Uncle","Math · 7734–7736","Govannon is named in the account of the blow.");
  tie("arianrod","llew","parent","Mother","Math · 7754–7760, 7804–7808","Gwydion presents the second child to Arianrod as her son.");
  tie("gwydion","llew","foster","Rears","Math · 7738–7745, 7819–7822, 8006–8009","Gwydion arranges nursing and brings up his nephew.");
  marry("llew","blodeuwedd",[],{note:"Guest · Math · 7875–7889 · Math and Gwydion make the bride. The wedding feast prompts the request for a grant of land."});
  marry("blodeuwedd","gronw",[],{kind:"liaison",note:"Guest · Math · 7911–7942, 8001–8004 · The pair become lovers and take possession of the palace after the ambush."});
  // Keep the fosterers’ dotted arrows apart from the descent lines.
  edges.find(e=>e.from==="teirnyon").via = [[185,341]];
  edges.find(e=>e.from==="gwydion").via = [[594,814]];
  const caption = (x,y,text,size,italic=false) => ({at:[x,y],text,size,italic});
  const outline = (pts,fill) => ({path:"M"+points(pts).map(p=>p.join(" ")).join(" L")+" Z",stroke:"trim",weight:1.25,fill});
  const emblem = part => part.structures.map(s=>outline(s.points,"trim"));
  const vignettes = [
    {name:"The colt and the child",...cite("Pwyll · 6353–6370",
      "Teirnyon cuts through the arm that seizes a newborn colt. When he comes back from the chase there is a boy at the door."),
      marks:[...emblem(F.horse(132,136,{scale:4,gait:"stand"})),
        caption(137,170,"Teirnyon keeps watch",20),caption(137,196,"A colt inside, a child outside",16,true)]},
    {name:"Branwen’s messenger",...cite("Branwen · 6726–6738",
      "Branwen ties a letter to the root of a starling’s wing. The bird finds her brother Bendigeid Vran and alights on his shoulder."),
      marks:[...emblem(F.bird(1247,98,{scale:6,flip:true})),outline(K.box(1234,84,24,14),"paper"),
        caption(1244,165,"Branwen’s starling",20),caption(1244,191,"Ireland to Caer Seiont",16,true)]},
    {name:"An offer between survivors",...cite("Manawyddan · 7001–7024, 7030–7047",
      "Pryderi offers Manawyddan and his mother the use of seven cantrevs. The inheritance stays with Pryderi. The seven lozenges count the cantrevs without assigning boundaries."),
      marks:[...K.times(7,i=>outline(K.turned(K.box(667+i*31,505,16,16),45,675+i*31,513),"card")),
        caption(768,554,"Seven cantrevs",20),caption(1110,505,"Rhiannon and Manawyddan enjoy the land.",20,true),
        caption(1110,536,"Pryderi keeps the inheritance.",20)]},
    {name:"The grant and the recovery",...cite("Math · 7885–7892, 8001–8004, 8121–8123",
      "Math gives Llew the cantrev of Dinodig. Gronw seizes Ardudwy. The closing lines restore Llew to his lands and later name him lord of Gwynedd."),
      marks:[caption(1068,625,"IV · Who holds Ardudwy?",24),caption(1068,657,"Llew loses his land to Gronw and wins it back.",18,true)]},
  ];
  const byId = new Map(nodes.map(n=>[n.id,n]));
  function reading(key,name,tint,note,steps) {
    const visits = steps.map(([id,label,loc,body])=>({
      id:key+"/"+id,place:byId.get(id).name,label,...cite(loc,body),
    }));
    return {name,tint,major:true,note,visits,stops:visits.map(v=>v.place),refs:[...new Set(visits.flatMap(v=>v.refs))]};
  }
  const routes = [
    reading("heir","How the heir comes home",red,"A resemblance to Pwyll persuades Teirnyon. The court then settles both the name and the boy’s future care.",[
      ["teirnyon","A likeness","Pwyll · 5901–5918, 5984–6000, 6404–6425","Arawn could borrow Pwyll’s face for a year. Now a likeness helps recover an heir. Teirnyon once followed Pwyll and recognises the features of his old lord in the boy."],
      ["rhiannon","A refusal at the gate","Pwyll · 6427–6438","Mother and son speak before either recognises the other. She offers to carry the travellers and the boy joins Teirnyon in refusing."],
      ["pendaran","A new name","Pwyll · 6448–6461","Pendaran hears a name in Rhiannon’s first response to the good news. The foster name gives way to Pryderi."],
      ["pwyll","Two foster fathers","Pwyll · 6462–6475","Pwyll promises to protect Teirnyon’s holdings. He entrusts the boy to Pendaran and asks both men to remain foster fathers."],
      ["pryderi","Seven and seven more","Pwyll · 6480–6491","After Pwyll’s death the son rules Dyved’s seven cantrevs. He adds three of Ystrad Tywi and four of Cardigan."],
      ["kicva","A wife for the ruler","Pwyll · 6491–6494 · Manawyddan · 7018–7019","The first branch ends with the choice of Kicva. Pryderi names her again before explaining who inherits."],
    ]),
    reading("king","A boy among his uncles",green,"At the peace feast Gwern receives sovereignty. Trace the order in which his mother’s brothers receive him.",[
      ["branwen","The purpose of peace","Branwen · 6797–6805, 6823–6826","The envoys present Ireland for Branwen’s son as amends for her treatment. She advises peace when the offer is enlarged."],
      ["matholwch","A larger offer","Branwen · 6811–6821","Matholwch’s messengers propose a house for both hosts and terms that put the kingdom at Bendigeid Vran’s disposal."],
      ["gwern","The new king","Branwen · 6849–6853","The hosts sit on opposite sides of the house. The narrator gives the sovereignty to the child."],
      ["vran","First call","Branwen · 6852–6855","The first person to summon Gwern once peace is concluded is the brother who questioned the initial offer."],
      ["manawyddan","A welcome","Branwen · 6853–6856","The boy goes on to Manawyddan. Everyone seeing him loves him, the narrator says."],
      ["nissyen","The peacemaker","Branwen · 6512–6516, 6855–6857","Gwern goes willingly when Nissyen calls him. Earlier we were told of Nissyen’s skill in reuniting an angry family."],
      ["evnissyen","The succession ends","Branwen · 6856–6874","Claiming the same privilege as the other uncles, Evnissyen takes Gwern and throws him into the fire. The boy’s death ends the peace."],
    ]),
    reading("crown","An island lost, a home offered",blue,"News of a new king reaches the survivors before Harlech. In London it becomes a question of where to sleep.",[
      ["vran","King in London","Branwen · 6505–6509, 6738–6750","The crowned king leaves for Ireland after a council names the princes who will guard the island."],
      ["caradawc","A charge in Edeyrnion","Branwen · 6741–6750, 6922–6931","The son of Bran heads the seven princes. A report on the road says only the page escapes into the wood."],
      ["caswallawn","A sword under a veil","Branwen · 6917–6931","Travellers say Caswallawn now wears the crown. He kills six unseen. Grief kills Caradawc."],
      ["manawyddan","No resting place","Manawyddan · 7001–7013","His cousin’s accession grieves Manawyddan. He cannot live happily with the man who occupies his brother’s place."],
      ["pryderi","A right reserved","Manawyddan · 7014–7024","Pryderi separates enjoyment of seven cantrevs from inheritance. He offers the former to his friend and keeps the latter."],
      ["rhiannon","A marriage in Dyved","Manawyddan · 7029–7047","After meeting Manawyddan, Rhiannon freely answers her son’s proposal. They marry during the feast."],
    ]),
    reading("revenge","The reach of a promise",gold,"The man inside the bag gives sureties. Someone else later claims the right to avenge him.",[
      ["gwawl","The public boon","Pwyll · 6143–6164","Gwawl invokes the nobles who heard Pwyll’s open promise and demands his bride."],
      ["rhiannon","Terms of release","Pwyll · 6233–6243","Rhiannon insists that Gwawl satisfy the claimants to gifts and pledge never to seek revenge."],
      ["heveydd","Sureties","Pwyll · 6244–6250","Heveydd names the men who will answer for Gwawl once they are released."],
      ["llwyd","A friend acts","Manawyddan · 7383–7391","Llwyd says his friendship with Gwawl moved him to cast the spell. He identifies Pwyll’s son as the target."],
      ["mouse","The third night","Manawyddan · 7392–7401","Llwyd attributes the third raid to the women of the court. The captured mouse is his pregnant wife."],
      ["manawyddan","Another pledge","Manawyddan · 7402–7419","Manawyddan asks that no vengeance fall on him or either prisoner and keeps the mouse until both return."],
    ]),
    reading("inheritance","From the war to Gwynedd",blue,"A war brings two households into conflict. The next grant of land comes only after Math has reckoned with his nephews.",[
      ["pryderi","The southern lord","Math · 7446–7449, 7602–7621","The fourth branch opens with twenty-one southern cantrevs under Pryderi. After the fighting he calls out Gwydion."],
      ["goewin","The accusation","Math · 7635–7649","After the war Goewin names both of Math’s nephews. Math promises her marriage and his dominions."],
      ["gilvaethwy","Three annual returns","Math · 7661–7708","Math transforms the brothers together. The verse credits the three sons born during this punishment to Gilvaethwy."],
      ["arianrod","A condition","Math · 7754–7769, 7862–7873","Arianrod first reserves naming to herself. After Gwydion also gets arms for the boy, she rules out a wife of the present human race."],
      ["gwydion","A request after the wedding","Math · 7875–7887","Gwydion helps make a bride from flowers. After the feast he reminds Math that the youth needs an estate."],
      ["math","A cantrev granted","Math · 7885–7892","Math gives Dinodig to Llew. The narrator associates that name with Eivionydd and Ardudwy."],
      ["blodeuwedd","An invitation","Math · 7894–7919","While Llew visits Math, Blodeuwedd invites a hunter to the palace. They fall in love."],
      ["gronw","The seizure","Math · 7995–8004","With Llew gone in eagle form, Gronw takes Ardudwy and rules it alongside his own land."],
      ["llew","The return","Math · 8106–8123","Llew kills Gronw despite the intervening stone and takes possession a second time. The last lines extend his rule to Gwynedd."],
    ]),
  ];
  return {name:"Two foster fathers",note:"Follow the two dotted lines to one child. Rhiannon’s second marriage makes her son’s companion his stepfather. Below the seven cantrevs, begin again with Math and his sister Don. Another boy receives a name from his mother’s words.",
    geography:{chart:"genealogy",cartouche:[700,54],subtitle:"Gwri and Pryderi are one child",sources:catalogue,
      houses:[{id:"care",name:"Foster care",color:gold},{id:"dyved",name:"Rhiannon and Pwyll",color:red},
        {id:"llyr",name:"Llyr’s family",color:blue},{id:"ireland",name:"Matholwch and Gwern",color:green},
        {id:"brothers",name:"Sons of Eurosswydd",color:"#684d74"},{id:"grudge",name:"Gwawl and his allies",color:"#804425"},
        {id:"gwynedd",name:"Math’s court",color:"#365391"},{id:"ardudwy",name:"The lovers in Ardudwy",color:"#884260"}],
      nodes,unions,edges,vignettes},
    books:books("Rows group households and episodes. Pendaran stands beside his ward. Upper and lower pedigrees have separate generations. Penardun’s children are shown where the narrator names the mother. Guest gives no father for Llew. The three animal births are assigned as in Math’s verse. The routes follow claims and responses across the families.",routes,catalogue)};
}
emit("-kin",kin);

// Steps count passages, so an order to do penance cannot turn into a
// completed term or an eighty-year feast into a calculation of age.
function telling() {
  const {catalogue,cite} = branchIndex;
  const tracks = [
    {id:"word",label:"Words",sublabel:"Orders and claims",tint:blue,kind:"thread"},
    {id:"child",label:"Pryderi",sublabel:"One life",tint:red,kind:"thread"},
    {id:"rule",label:"Power",sublabel:"Who holds the land",tint:"#80512c",kind:"thread"},
    {id:"magic",label:"Wonders",sublabel:"Charms and marvels",tint:"#714375",kind:"thread"},
    {id:"court",label:"Company",sublabel:"Those around him",tint:green,kind:"thread"},
  ];
  for (const [i,track] of tracks.entries()) {
    track.yTop=210+125*i;
    track.yBottom=track.yTop+119;
  }
  const tales = [
    ["pwyll","Pwyll",[
      ["exchange","magic","Arawn’s year","5862–5871, 5892–5925","After a dispute over the stag, Arawn proposes exchanging appearances. He dates the exchange from tomorrow and the challenge to Havgan from tonight."],
      ["ford","rule","One stroke","5956–5986","Pwyll refuses to strike Havgan twice. By noon next day he holds both kingdoms of Annwvyn in Arawn’s likeness.","battle"],
      ["faces","magic","Faces restored","5988–6025","Back at Glyn Cuch each man takes his own form. The nobles of Dyved praise the year’s rule. Pwyll credits Arawn and gains the title Chief of Annwvyn."],
      ["choice","word","Rhiannon chooses","6094–6128","A request stops the rider who could outpace the fastest horses. Rhiannon asks Pwyll to meet her at Heveydd’s palace in a year."],
      ["boon","rule","A boon too soon","6132–6168","At the feast Pwyll grants a stranger whatever lies within his power. Gwawl asks for the bride and the banquet. Rhiannon takes charge of the terms."],
      ["bag","court","Gwawl in the bag","6210–6231","Pwyll traps Gwawl inside the bag. One after another, his knights strike it. The third branch will bring back the name of the game."],
      ["pledge","word","Sureties","6233–6255","Heveydd upholds Gwawl’s appeal to be heard. Rhiannon requires a promise against revenge. The sureties agree to the covenant."],
      ["heir","rule","One year for an heir","6283–6297","In the third year the nobles at Preseleu want Pwyll to take another wife. He secures a year’s delay."],
      ["missing","child","A son goes missing","6297–6305","On the night of the boy’s birth the six women watching him fall asleep. When they wake he is gone.","birth"],
      ["charge","word","Six accusers","6306–6324","One of the women proposes that they use the blood and bones of puppies to accuse Rhiannon of devouring her son. All six adopt the same story. Rhiannon denies it.","divergence","disputed"],
      ["penance","court","The horseblock","6330–6344","The penance at the gate runs to seven years. The story records part of a year here, then takes us away to another house."],
      ["gwri","child","Gwri Wallt Euryn","6367–6386","Teirnyon finds the infant at his door. He and his wife name the boy after his golden hair.","discovery"],
      ["likeness","court","His father’s face","6404–6438","Reports of the penance make Teirnyon look again at the boy. He recognises Pwyll’s features and takes the child to Narberth. Both refuse Rhiannon’s offer to carry them.","discovery"],
      ["name","word","Pryderi","6444–6466 and note 3 · 9552",names,"revelation"],
      ["foster","rule","Two foster fathers","6461–6478","Pwyll promises to protect Teirnyon and his possessions. The boy goes to Pendaran. Both men keep the title of foster father."],
      ["rule","child","He succeeds Pwyll","6480–6494","Years pass before Pwyll dies. Pryderi rules Dyved and chooses Kicva for his wife."],
    ]],
    ["branwen","Branwen",[
      ["wedding","rule","Alliance","6505–6517, 6531–6557","The Irish envoys seek an alliance. A council agrees to the match. At Aberffraw Branwen marries Matholwch beneath tents."],
      ["horses","court","Horses maimed","6563–6582","Angry at being left out of the decision, Evnissyen mutilates Matholwch’s horses. The Irish king heads for his ships."],
      ["gift","magic","An added gift","6631–6644, 6646–6653","Bendigeid Vran offers a cauldron along with compensation for the horses. He says dead men will return the next day, unable to speak."],
      ["ban","word","The blockade","6697–6724","Branwen bears Gwern. In the second year the old insult costs her her place at court. Matholwch cuts off traffic to Cambria for at least three years."],
      ["letter","word","A starling flies","6726–6738","Branwen teaches a bird to speak and fastens a letter to its wing. Her brother reads it at Caer Seiont."],
      ["ministers","rule","Seven stay","6739–6750","The summons calls 144 countries. The seven ministers left behind under Caradawc are a different company from the seven men who return. The closing account at 6988–6989 speaks of 150 countries crossing."],
      ["bridge","magic","The king as bridge","6780–6795","The Irish pull down the bridge over the Linon. Bendigeid Vran lies across the river so the host can cross."],
      ["gwern","court","Gwern in the fire","6849–6874","The peace feast gives Gwern sovereignty. Four uncles call him over in turn. The last, Evnissyen, throws him into the fire.","death"],
      ["cauldron","magic","Four pieces","6876–6887","Only the Irish dead return from the cauldron. Evnissyen gets himself thrown in among them. He breaks the vessel and his own heart.","death"],
      ["survivors","child","Seven survive","6890–6894", "The first two names in the roll of survivors are Pryderi and Manawyddan. They will carry the next branch together.","convergence"],
      ["instruction","word","Carry the head","6896–6906","Bendigeid Vran directs the seven to take his head to London and foretells the two long stops along the way."],
      ["eighth","court","Branwen dies","6908–6915","For the crossing home there is an eighth companion. At Aber Alaw Branwen looks towards both islands and dies of grief.","death"],
      ["crown","rule","A veiled sword","6917–6931","On the way to Harlech the survivors hear of Caswallawn’s coronation in London. Their informants say he killed six ministers under a veil. Caradawc died of grief."],
      ["harlech","magic","Seven years","6933–6939","Three birds begin to sing over the sea. Though they seem far away, the company hears every note as if the birds were close. At Harlech the feast lasts seven years."],
      ["gwales","child","Eighty years","6941–6954",hall],
      ["door","word","Heilyn looks out","6958–6967",grief+" They leave for London.","revelation"],
      ["burial","court","The White Mount","6964–6970","The company carries the head on to London. The narrator associates its concealment with safety from invasion and looks ahead to its disinterment."],
      ["division","rule","Five divisions","6974–6984","The scene returns to Ireland. Five women survive in a cave. Their five sons grow up, marry the mothers of their companions and divide the land."],
    ]],
    ["manawyddan","Manawyddan",[
      ["land","word","An offer of land","7001–7024","In London Pryderi offers his companion the use of seven cantrevs. The inheritance belongs to Pryderi."],
      ["bride","court","Rhiannon agrees","7029–7047","Rhiannon and Manawyddan marry at the feast in Narberth. Kicva and Pryderi complete the company of four."],
      ["homage","child","Homage at Oxford","7042–7056","Pryderi waits until Caswallawn has come nearer. He offers homage at Oxford during the circuit of Dyved."],
      ["mist","magic","Only four remain","7059–7072","Thunder and mist pass over Narberth. The four find the court deserted. No one knows what has become of their followers."],
      ["saddles","rule","Work in Hereford","7081–7108","After two years the four seek a craft. Other saddlers plot to kill them as customers desert them for Manawyddan’s gilded and enamelled work."],
      ["trade","child","Shields and shoes","7110–7154","Two moves bring two new trades. Pryderi stitches what Manawyddan shapes. After the third threat from local craftsmen they return to Narberth."],
      ["warning","word","A warning ignored","7156–7182","The dogs follow a white boar into a new castle. Manawyddan suspects a spell. Pryderi refuses to abandon his dogs."],
      ["bowl","child","Pryderi falls silent","7181–7194","Seeking his dogs, Pryderi catches hold of a golden bowl. His hands and feet stick fast and he loses the power of speech."],
      ["mother","court","Rhiannon follows","7196–7214","The gate stands open. Rhiannon takes hold of the same bowl. She too loses speech. Mist falls at night and the castle vanishes with both captives."],
      ["faith","word","A pledge to Kicva","7213–7235","Manawyddan promises to keep faith with Pryderi and Kicva. Without the dogs they need a new way to feed themselves. They set out for Lloegyr."],
      ["wheat","rule","Three crofts","7237–7258","Another year making shoes ends in another threat. Manawyddan brings wheat back from Lloegyr to sow at Narberth."],
      ["glove","court","One slow mouse","7276–7305","On watch in his last croft, Manawyddan sees mice harvesting the wheat. He catches one and hangs the glove containing her from a peg."],
      ["price","rule","The ransom","7319–7324, 7365–7383","When the scholar appears on the Gorsedd, the narrator counts seven years since Manawyddan last saw other company there. The bishop offers money and horses. Manawyddan wants both captives and an end to the spell."],
      ["llwyd","word","Llwyd explains","7383–7401","Llwyd identifies the mouse as his wife. He says he cast the charm to avenge his friend Gwawl, striking at the son for what Pwyll did.","revelation"],
      ["release","child","Both return","7402–7430",free,"convergence"],
    ]],
    ["math","Math",[
      ["south","rule","The South","7446–7449","Math holds Gwynedd. Pryderi’s southern dominions now include seven cantrevs of Morganwc as well as Dyved, Ceredigiawn and Ystrad Tywi."],
      ["desire","court","Two brothers","7451–7482","Math depends on Goewin except in wartime. Learning of Gilvaethwy’s desire for her, Gwydion contemplates raising three territories."],
      ["swine","word","Arawn’s swine","7484–7496","Gwydion tells Math that Pryderi’s new animals came from Arawn in Annwvyn."],
      ["covenant","child","A covenant","7498–7522","Pryderi explains that his covenant with his land keeps the swine there until their number doubles. Gwydion proposes an exchange."],
      ["illusion","magic","A day’s illusion","7529–7552","Gwydion reduces the covenant to a ban on gifts and sales. He offers an exchange instead. The court accepts horses, hounds and shields made by magic. The illusion will last only until the same hour tomorrow."],
      ["attack","rule","Math at war","7569–7588","With Math away with his host, the brothers return to Caer Dathyl. Gilvaethwy forces Goewin to stay. Both men rejoin Math the next day."],
      ["combat","child","Maen Tyriawc","7602–7626",grave,"death"],
      ["goewin","word","Goewin speaks","7635–7649","Goewin tells Math that she cried out and that all the court knew of the attack. She names both nephews. Math promises marriage and possession of his dominions."],
      ["beasts","magic","Three returns","7651–7708","Math makes the brothers live as deer, hogs and wolves for a year each. They bring a young animal each time. The verse names the three sons of Gilvaethwy."],
      ["wand","rule","Two children","7710–7745","Gwydion recommends Arianrod to Math. When she steps over the wand, Dylan appears first. Gwydion conceals a second small form in a chest."],
      ["withheld","word","A name withheld","7754–7766","Arianrod says the boy Gwydion presents as her son can have no name until she supplies it."],
      ["shoes","court","Two wrong sizes","7771–7802","Gwydion and the boy appear as shoemakers. After receiving shoes too large and then too small, Arianrod comes down to their boat."],
      ["llew","word","Llew Llaw Gyffes","7804–7808","The boy hits a wren with a shot. Arianrod praises his aim. Gwydion takes a name from her words.","revelation"],
      ["arms","magic","False alarm","7814–7817, 7841–7873","Arianrod says only she can arm her son. A false alarm makes her do just that. She then bars him from a wife of the people now living on earth."],
      ["flowers","court","A bride of flowers","7876–7885","Math and Gwydion make a wife for Llew and give her the name Blodeuwedd."],
      ["grant","rule","Dinodig","7885–7892","After the wedding Math grants Llew a cantrev. The narrator locates the new household at Mur y Castell."],
      ["lovers","court","Gronw stays","7894–7932","Llew goes to see Math. Blodeuwedd sees a stag pursued by hunters. She invites Gronw to stay and the two fall in love."],
      ["spear","word","A year for a spear","7951–7976","Llew tells his wife how he could be killed. Gronw takes a year to make the spear, and Blodeuwedd asks for a demonstration."],
      ["eagle","rule","Ardudwy taken","7992–8004","Gronw strikes Llew while he stands between the bath and the buck. Llew flies away as an eagle. Gronw takes Ardudwy the next day."],
      ["songs","court","Three songs","8023–8064","A sow leads Gwydion to the oak. The eagle comes down in stages to his knee. His wand restores the man, who heals at Caer Dathyl before a year passes."],
      ["bird","magic","An owl keeps her name","8073–8088","Gwydion pronounces his punishment. Blodeuwedd must become a bird yet keep her name. The narrator explains that this is the word for an owl."],
      ["slab","court","Stone pierced","8090–8119","Llew rejects payment. The two exchange positions beside the Cynvael. A slab between them fails to save Gronw.","death"],
      ["gwynedd","rule","Llew rules Gwynedd","8121–8123","The narrator gives Llew back his land and adds that he later ruled Gwynedd. The interval and the circumstances of succession remain open."],
    ]],
  ];
  const events = [], eras = [], ticks = [], segments = [];
  for (const [index,[segment,branch,rows]] of tales.entries()) {
    const t0 = events.length + 0.5, t1 = t0 + rows.length;
    segments.push({id:segment,t0,t1,mode:"linear",weight:[25,25.4,23.9,34.1][index],breakAfter:index<tales.length-1});
    eras.push({id:segment,segment,t0,t1,label:["I","II","III","IV"][index]+" · "+branch});
    for (const [i,[id,track,name,lines,note,kind="milestone",certainty="canonical"]] of rows.entries()) {
      const t = events.length + 1, date = branch+" · "+lines;
      events.push({id,t,name,track,kind,date:lines.split(/[ ,]/)[0],segment,certainty,era:segment,major:true,readingOrder:t,
        books:[title],...cite(date,note)});
      if (i % Math.ceil(rows.length/4) === 0) ticks.push({segment,t,label:lines.split("–")[0],major:true});
    }
  }
  const links = [
    {from:"bag",to:"llwyd",kind:"causal",via:[[246,848],[983,848],[983,325]],label:"Llwyd names his grievance",books:[title],
      ...cite("Pwyll · 6210–6231 and Manawyddan · 7383–7401","By Llwyd’s account, his friendship for Gwawl explains why Pwyll’s son suffered the charm.")},
    {from:"instruction",to:"gwales",kind:"foreshadow",label:"The stay foretold",books:[title],
      ...cite("Branwen · 6896–6906, 6941–6954","Bendigeid Vran predicts a stay of eighty years. The narrator confirms the number while withholding any reckoning from the men.")},
    {from:"choice",to:"boon",kind:"causal",label:"A feast promised",books:[title],
      ...cite("Pwyll · 6123–6138, 6146–6155","Rhiannon’s arrangements bring Pwyll and his knights to the feast where Gwawl claims the boon.")},
    {from:"letter",to:"ministers",kind:"causal",label:"A summons",books:[title],
      ...cite("Branwen · 6726–6750","Reading his sister’s account prompts the king to summon the island. The council resolves to send a host and leave princes behind.")},
    {from:"glove",to:"price",kind:"causal",label:"A captive to bargain with",books:[title],
      ...cite("Manawyddan · 7293–7307, 7319–7324, 7365–7388","The one mouse Manawyddan can catch brings him a succession of offers. He demands the release of both captives.")},
    {from:"illusion",to:"combat",kind:"causal",label:"Pryderi calls out Gwydion",books:[title],
      ...cite("Math · 7540–7552, 7564–7575, 7603–7621","The trick brings the southern host in pursuit. Pryderi names Gwydion as the cause of the war and asks to fight him alone.")},
    {from:"arms",to:"flowers",kind:"causal",label:"A bride beyond the ban",books:[title],
      ...cite("Math · 7862–7885","Arianrod’s last restriction prompts Math to propose making a wife from flowers.")},
  ];
  const chronology = {
    basis:"Read the branches in Guest’s order, with each step a selected passage. In Branwen, 6896–6906 and 6933–6954, the head’s two stops are first foretold and then narrated.",
    uncertainty:"At Narberth seven years is the prescribed penance, with only part of a year told at first (Pwyll, 6335–6344). The seven companions cannot reckon their eighty years at Gwales. Neither passage fixes Pryderi’s age.",
    travel:"The third door faces Cornwall. Opening it revives grief at Gwales. The party then travels to London (Branwen, 6958–6967).",refs:[0],
  };
  function reading(name,tint,ids,note) {
    const ordered = ids ? ids.split(" ").map(id=>events.find(e=>e.id===id)) : events;
    return {name,tint,major:true,stops:ordered.map(e=>e.name),refs:[...new Set(ordered.flatMap(e=>e.refs))],note};
  }
  const routes = [
    reading("One life in four branches",red,null,
      "The first branch supplies two names. In the last, the deaths of Pryderi’s men lead him to speak on their behalf. His own grave comes before the dispute about naming Llew."),
    reading("Who speaks for the child?",blue,"heir missing charge penance gwri likeness name foster rule",
      "Pwyll obtains a year to produce an heir. Rhiannon faces a seven-year sentence. Years pass before the boy becomes lord. Follow the women’s accusation through the successive accounts at Narberth."),
    reading("The cost of an alliance",green,"wedding horses gift ban letter ministers bridge gwern cauldron survivors eighth division",
      "The attempt to compensate for the loss of the horses puts a cauldron in Irish hands. After it breaks, the branch counts the survivors of each island separately."),
    reading("From a crown to a household",gold,"ministers crown burial land bride homage mist saddles trade bowl mother faith wheat glove price release",
      "The report of a new king explains Manawyddan’s distress after the burial. An offer from Pryderi leads to a household of four, then two, then four again."),
    reading("A year from when?",blue,"exchange ford choice boon bag heir penance harlech gwales saddles wheat illusion beasts spear songs",
      "Compare promises, appointments, retrospective counts and deadlines. At Gwales the narrator counts for the company. Gwydion instead makes sure his companions know when the exchange will fail."),
    reading("Pledges and their limits",red,"boon bag pledge mist warning bowl mother glove price llwyd release",
      "Gwawl gives sureties against revenge. In the third branch it takes a captured mouse to bring the explanation and secure a fresh promise against retaliation."),
    reading("After the southern war",green,"desire swine covenant illusion attack combat goewin beasts wand withheld shoes llew arms flowers grant lovers spear eagle songs bird slab gwynedd",
      "Gwydion and Gilvaethwy leave their uncle’s army for one night. Goewin’s account changes the direction of the branch. The last transfer of rule follows Llew’s loss and recovery of Ardudwy."),
  ];
  return {name:"Whose years?",note:"Follow the son along the second row and notice how early his last appearance falls in Math. Labels show the first cited lines in Guest’s telling. The full references are on the events. The breaks divide branches. A line back to Gwawl gives Llwyd’s reason for the enchantment.",
    geography:{chart:"timeline",sources:catalogue,archetype:"chronicle",autoLayout:false,calendar:"Guest · Lines in reading order",cartouche:[700,42],
      annotations:[
        {at:[171,160],width:228,title:"One story, six mouths",text:"6306–6324 · The women agree on their story before they tell it. Only Rhiannon speaks against them."},
        {at:[453,160],width:232,title:"A king counts ahead",text:"6896–6906 · Bendigeid Vran names both feasts before the company sets out."},
        {at:[739,160],width:217,title:"A father’s game",text:"7383–7401 · Llwyd remembers Pwyll’s game and takes revenge on his son."},
        {at:[1010,160],width:319,title:"Another mother speaks",text:"7804–7808 · Arianrod praises a shot. Gwydion hears a name, just as Pendaran did in the first branch."},
        {at:[1160,365],width:168,title:"Pryderi’s row ends",kind:"warning",text:"7618–7621 · The grave above Melenryd comes before Llew gets his name. Llew will rule Gwynedd at the close (8121–8123)."},
        {at:[171,868],width:228,title:"Seven years at the gate?",text:"6335–6344 · Seven is the sentence. Only part of a year passes before the telling moves to Teirnyon."},
        {at:[453,868],width:232,title:"Seven years at table",text:"6933–6954 · The company finishes seven years at Harlech. At Gwales only the narrator can count the years."},
        {at:[739,868],width:217,title:"One touch after another",text:"7196–7211 · Rhiannon can still ask what her son is doing. Her own silence begins the moment she takes hold."},
        {at:[1010,868],width:319,title:"One day to get away",text:"7549–7552 · Gwydion puts a limit on the enchantment. This time the travellers know why they must hurry."},
      ],
      scale:{segments,xLeft:160,xRight:1340,breakGap:32},axis:{ticks},eras,events,tracks,links,chronology},
    books:books("The horizontal steps order passages. Neither the lengths of the steps nor the gaps at the divisions measure years. Events carry individual line references. The shorter readings pick out related passages across those rows.",routes,catalogue)};
}
emit("-timeline",telling);

// The upper border is a procession, with no bearings. Only the map
// underneath takes coordinates. For waters.json use Natural Earth v5.1.2
// ne_10m_land and ne_10m_rivers_lake_centerlines with kit/map.trace:
// [-6,50.8,1,52.8], reach .008 for land and .012 for the Severn and Thames.
function journey() {
  const { shape, group, line, box, ring, times } = K;
  const split = 578, frame = M.panel(0,split,1400,960);
  const p = M.flat(frame,[-5.65,51.2,0.6,52.31]);
  const waters = require("../../data/mabinogion-journey/waters.json");
  const places = { settlements:{}, titles:{}, regions:{
    "The journey of the head":M.panel(0,0,1400,226), "Eight journeys":M.panel(0,226,1400,split), "The two survivors":frame,
  }};
  const location = require("../../data/volume-locations.json")["four-branches-of-the-mabinogi"];
  const oxford = witness.gazetteer.find(g=>g.name==="Oxford");
  const controls = [], refs = {}, urls = [...sources];
  const anchors = {Ireland:[153,161],"Aber Alaw":[438,161],Harlech:[700,161],Gwales:[960,161],"White Mount":[1230,161]};
  for (const [key,at] of Object.entries(anchors)) places.settlements[key] = {at,major:true,kind:"illustrated",offset:[0,23]};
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
  titles("II · The journey of the head",700,46,23,"polity");
  titles("Five scenes in order",215,46,17);
  titles("From Ireland to London",1185,46,17);
  const borders = [
    ["Ireland","Eight cross the sea"],["Aber Alaw","Branwen dies"],["Harlech","Seven years of birdsong"],
    ["Gwales","Eighty years at table"],["White Mount","The seven bury the head"],
  ];
  const passages = [], arrows = [];
  for (const [i,[from,label]] of borders.entries()) {
    const [x,y] = anchors[from];
    titles(label,x,211,17,"plain");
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
  const procession = group(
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
    }));
  for(const item of [...procession.structures,...procession.lines]) {
    item.points=item.points.map(([x,y])=>{
      const c=anchors[borders.reduce((a,b)=>Math.abs(anchors[a[0]][0]-x)<Math.abs(anchors[b[0]][0]-x)?a:b)[0]][0];
      return [c+(x-c)*.69,158+(y-226)*.69];
    });
  }
  const mapArt = group(
    // Manawyddan's enamel and gilding, shown as a detail beside Hereford.
    F.horse(town-6,work-14,{scale:2.45,tint:"#795537",saddle:"#235d8d",gait:"stand"}),
    shape(box(town-11,work-54,17,20),"interior","#c88a37"),
    shape(box(town-9,work-52,13,16),"interior","#2c6594"),
    shape(K.turned(box(town-6,work-48,7,7),45,town-2,work-44),"metal","#f0ba5c"),
    // Four figures remain when the mist lifts.
    K.times(4,i=>F.person(hill-47+i*31,court-57,{scale:3.1,dress:i%2?"gown":"cloak",
      tint:[red,gold,blue,green][i],flip:i>1})),
    K.times(3,i=>line(K.smooth([[hill-82,court-77+i*10],[hill-27,court-68+i*10],[hill+34,court-80+i*10],[hill+82,court-77+i*10]],9),1.8)),
  );
  titles("III · A new household",213,609,22,"polity");
  titles("2 · A wedding",hill+155,666,18);
  titles("4 · The mist lifts",hill+155,703,18,"warning");
  titles("5 · Saddlers",town+163,627,19);
  titles("3 · Homage",946,698,19);
  titles("1 · After the burial",1235,805,19,"warning");
  titles("The two friends go west",912,884,21,"region");
  titles("London to Narberth",912,918,17);
  titles("Bristol Channel",423,878,19,"sea");
  titles("Dyved",331,743,16,"region");
  titles("Lloegyr",900,646,16,"region");
  const via = [[-.68,51.55],[-1.38,51.66],[-1.94,51.75],[-2.38,51.83],[-2.82,51.78],[-3.34,51.73],[-4.05,51.74]].map(xy=>p.at(...xy));
  const cut = (from,to,why)=>({from,to,directed:true,break:why});
  passages.push(
    {from:"London",to:"Narberth",via,directed:true},
    cut("Narberth","Oxford","Manawyddan · 7042–7056 · They make a circuit of Dyved first. Pryderi’s point of departure for Oxford is left open."),
    cut("Oxford","Narberth","Manawyddan · 7054–7063 · The telling resumes after his return. The feast follows at Narberth."),
    cut("Narberth","Hereford","Manawyddan · 7074–7094 · The four range over the land for two years. Their last stop before going to Hereford is unnamed.")
  );
  // Local high ground sampled from Mapzen Terrarium z8, tiles 124–128 /
  // 83–85. Lines generalise separate upland belts, not named passes.
  const high = [
    [[-3.865,51.85],[-3.75,51.875],[-3.63,51.855],[-3.445,51.875],[-3.365,51.875]],
    [[-3.215,51.955],[-3.14,51.96],[-3.08,51.955],[-3.07,51.935]],
    [[-3.885,52.195],[-3.8,52.23],[-3.685,52.22]],
  ];
  const low = [
    [[-4.87,51.93],[-4.775,51.945],[-4.725,51.955],[-4.62,51.985]],
    [[-2.3,51.665],[-2.135,51.79],[-2.035,51.855],[-1.995,51.915],[-1.92,51.925],[-1.83,52.01]],
    [[-.965,51.645],[-.885,51.695],[-.765,51.75],[-.65,51.78],[-.535,51.865]],
    [[-1.515,51.565],[-1.405,51.55],[-1.37,51.535],[-1.215,51.53]],
  ];
  const land = {coast:M.shores(p,waters.land),rivers:M.streams(p,waters.rivers),
    hills:M.streams(p,low),ridges:M.streams(p,high),
    roads:[{kind:"track",points:[anchors.London,...via,anchors.Narberth]}]};
  const visit = (id,place,label,loc,note,link) => ({
    id,place,label,locator:"Guest · "+loc,note,refs:refs[place]?[0,refs[place]]:[0],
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
  // Each row has its own local order. A place can recur as a different
  // scene, e.g. Harlech at the first sight of the ships and at the feast.
  // The rows carry no bearings, and no line crosses into the measured map.
  const rows = [];
  function scenes(key,name,heading,branch,tint,note,stages) {
    const y=254+rows.length*40;
    const dx=996/(stages.length-1);
    titles(heading,133,y+6,17,"chamber");
    const visits = stages.map(([slug,place,label,loc,body,link],i)=>{
      const x=K.round(295+dx*i);
      anchors[place]=[x,y];
      places.settlements[place]={at:anchors[place],kind:"illustrated",offset:[0,4]};
      if(i) {
        const from=stages[i-1][1];
        const mid=K.round(x-dx/2);
        passages.push({from,to:place,via:[[mid,y+1]],directed:true});
        arrows.push(shape(K.arrow([[mid-13,y],[mid+13,y]],{tail:2,neck:3,head:8,length:9}),"roof",tint));
      }
      return visit(key+"/"+slug,place,label,branch+" · "+loc,body,link);
    });
    rows.push(line([[46,y+20],[1354,y+20]],0.8));
    routes.push(route(name,branch,tint,note,visits));
  }
  scenes("exchange","Pwyll in Arawn’s place","I · The exchange","Pwyll",red,
    "Two bargains run together. The exchange lasts a year from tomorrow, the meeting at the ford a year from tonight. Arawn guides Pwyll on the outward journey.",[
      ["hunt","Narberth palace","A night departure","5862–5866","Pwyll sets out from his chief palace to hunt at Glyn Cuch."],
      ["night","Llwyn Diarwyd","A halt before the hunt","5865–5868","The party spends the night here and reaches the wood early next morning."],
      ["stag","The glade","Arawn’s hounds","5867–5899","Separated from his companions at Glyn Cuch, Pwyll drives strange hounds from a stag. Arawn demands redress."],
      ["court","Annwvyn","Another man’s face","5901–5918, 5922–5949 and note 2 · 9550","Arawn guides him within sight of the palace. The household receives Pwyll as its king. Guest glosses Annwvyn (Annwn) as Hades in note 2. Its site stays open."],
      ["fight","The ford","One blow","5956–5985","Pwyll meets Havgan in Arawn’s likeness. Refusing a second stroke wins the two kingdoms for Arawn."],
      ["tryst","Glyn Cuch","A meeting kept","5984–6000","Pwyll returns to the place of their appointment. Both men resume their own appearances here."],
    ]);
  scenes("marriage","The Irish marriage fleet","II · The wedding","Branwen",blue,
    "Matholwch arrives from Ireland seeking an alliance. The quarrel over the horses interrupts the wedding celebrations and leaves the king with a dangerous gift.",[
      ["sail","South of Ireland","Ships under sail","6516–6533","From the rock the king sees thirteen ships approaching. Their crews identify Matholwch as their lord."],
      ["shore","Rock of Harlech","A sign of peace","6522–6545","A ship raises a shield point uppermost. Matholwch lands to the welcome of the court, which agrees to give him Branwen."],
      ["tents","Aberffraw","Two ways to the feast","6547–6557","The Irish host goes by ship, Bendigeid Vran and his people by land. Branwen marries under tents because no house holds her brother."],
      ["colts","Talebolion","Compensation in colts","6563–6573, 6631–6644","After Evnissyen mutilates the horses, trained replacements run short. Colts complete the payment. Bendigeid Vran also offers the cauldron."],
      ["embark","Aber Menei","Thirteen ships again","6694–6700","The banquet ends. Branwen leaves with Matholwch aboard the returning fleet."],
      ["court","Irish court","Gifts and a son","6699–6708","Branwen gives jewels to her visitors. The couple sends Gwern away to be fostered in Ireland."],
    ]);
  scenes("rescue","The message and the invasion","II · The starling","Branwen",blue,
    "A letter crosses a blockade. The bearer changes from bird to king and host. The swineherds describe a moving mountain. Branwen recognises her brother.",[
      ["bird","The kneading trough","A bird learns speech","6715–6730","Made to cook at court, Branwen raises a starling in the cover of the trough and sends her letter under its wing."],
      ["council","Caer Seiont","The letter arrives","6730–6750","The starling lands on Bendigeid Vran. The king reads the letter and summons the island. Seven ministers remain behind."],
      ["shoals","Lli and Archan","A mountain at sea","6752–6756, 6769–6778","The narrator names two rivers at the shoals. Branwen says her brother wades there alongside the ships."],
      ["bridge","The Linon","A king becomes a bridge","6780–6795","The Irish withdraw and break the bridge. Bendigeid Vran lies down in the river and his host crosses on hurdles above him."],
      ["feast","The great house","A peace feast","6823–6843, 6849–6869","Armed men wait in bags inside the new house. Evnissyen kills them, then kills Gwern after the boy receives sovereignty."],
      ["battle","The cauldron","A warrior’s last act","6876–6894","The Irish dead return to battle without speech. Evnissyen breaks the cauldron from within. Only seven men of the invading force escape.",["Who gets back","?item=seven"]],
    ]);
  scenes("craft","Three trades and a vanished hunt","III · The craftsmen","Manawyddan",green,
    "The four seek work in three towns. Only Hereford is named. Back in Dyved the hunting party divides when Pryderi refuses to give up his dogs.",[
      ["saddles","Hereford workshops","A warning","7096–7108","The saddlers plan to kill the newcomers. Manawyddan persuades Pryderi to move on to protect their reputation and freedom."],
      ["shields","Shield makers’ town","Another town","7110–7124","They apply the enamel technique to shields. The rival craftsmen threaten them, and Manawyddan fears news will reach Caswallawn."],
      ["shoes","Shoemakers’ town","A division of labour","7126–7149","Manawyddan shapes the work and Pryderi stitches. A third threat sends the four home to Dyved."],
      ["fire","Narberth hearth","A return to hunting","7151–7159","The four light a fire and live by hunting. One morning the two men set out with their dogs."],
      ["boar","The bush","A white boar","7158–7170","The dogs shrink from a bush. A white boar emerges and draws them into a castle neither man has seen before."],
      ["listen","The Gorsedd","Listening for the pack","7171–7182","From the top the two hear nothing of the dogs. Pryderi leaves Manawyddan to search inside the castle."],
      ["trap","The fountain","The castle floor","7184–7211",bowl,["The bowl","?item=silence"]],
    ]);
  scenes("mouse","Kicva and Manawyddan","III · The wheat","Manawyddan",green,
    "The second journey to Lloegyr begins with only two people. Follow the wheat Manawyddan brings home to the place where he bargains for the missing pair.",[
      ["pair","Empty palace","A pledge of friendship","7213–7230","With Rhiannon and Pryderi gone, Kicva takes heart from Manawyddan’s pledge. Without their dogs the pair can no longer feed themselves."],
      ["clasps","Lloegyr","Shoes again","7232–7248","Kicva objects to the craft but Manawyddan resumes making shoes. Another threat drives them out after a year."],
      ["seed","Narberth fields","A load of wheat","7250–7258","On his return Manawyddan sows three crofts. He remembers hunting in this country with his missing friends."],
      ["watch","Third croft","A midnight watch","7276–7298","After losing two crops he sees mice cutting off the ears of wheat. He catches the slowest mouse and puts her in his glove."],
      ["peg","The hall","A glove on a peg","7298–7317","Kicva hears his account and argues that hanging a mouse would bring discredit on him."],
      ["ransom","Narberth summit","A ransom refused","7319–7388, 7402–7427","A scholar, a priest and a bishop successively offer to buy the mouse. The bishop has to agree to restore the captives and the land and to forgo vengeance.",["The release","-timeline?event=release"]],
    ]);
  scenes("pigs","The flight with Pryderi’s swine","IV · The swine","Math",red,
    "Gwydion urges haste because the payment will vanish. The narrator records four successive nights and explains why three different places have the name Mochdrev.",[
      ["bards","Rhuddlan Teivi","Bards at Pryderi’s court","7498–7519, 7535–7552","Pryderi says the herd must double before it leaves. Gwydion recasts that rule as a ban on gifts or sales. An exchange wins him the swine."],
      ["first","Mochdrev · I","Upper Ceredigiawn","7554–7556","The first night brings the party to the upper part of Ceredigiawn. The narrator connects the place name with the pigs."],
      ["second","Mochdrev · II","Between Keri and Arwystli","7555–7558","The next day they pass through Melenydd. The second night gives another town the same name."],
      ["third","Mochnant","A commot in Powys","7558–7560","The third stop yields a different name, Mochnant, again explained by the presence of the herd."],
      ["fourth","Mochdrev · III","The cantrev of Rhos","7560–7566","The fourth night supplies a third Mochdrev. Gwydion warns that forces are assembling in pursuit."],
      ["sty","Creuwyryon","A sty in Arllechwedd","7566–7569","The party builds a sty in the highest town of Arllechwedd. The herd stays behind here."],
      ["trumpets","Caer Dathyl","The alarm","7569–7578","The men reach Math and learn that Pryderi is gathering twenty-one cantrevs. Math asks where the pigs are."],
    ]);
  scenes("pursuit","The retreat of the southern host","IV · The retreat","Math",red,
    "The pursuit turns into a retreat. Hostages secure a pause, then renewed shooting prompts Pryderi to ask for single combat.",[
      ["attack","Two Maenors","An attack in Arvon","7585–7593","The northern army waits in Maenor Penardd and Maenor Coed Alun. Pryderi attacks. The southerners are forced back."],
      ["loss","Nantcall","A second slaughter","7593–7596","The north follows the fleeing army here. Fresh losses force the south to move again."],
      ["pledge","Dol Pen Maen","Twenty-four hostages","7596–7601","The southerners halt to seek peace. Pryderi gives Gwrgi Gwastra and twenty-three other sons of nobles as hostages."],
      ["truce","Traeth Mawr","A brief peace","7600–7602","The two sides reach this point in peace before the shooting resumes."],
      ["challenge","Towards Melenryd","A challenge through envoys","7601–7616","Pryderi asks Math to restrain his men and let him face Gwydion. The place of combat is left open."],
      ["grave","Maen Tyriawc","The burial","7618–7626",grave,["Pryderi’s last act","-timeline?event=combat"]],
    ]);
  scenes("eagle","Gwydion searches for his nephew","IV · The eagle","Math",blue,
    "Follow Gwydion until he finds Llew. Then follow the restored man to the physicians and the mustering of Gwynedd. Gwydion goes ahead of that host.",[
      ["start","Gwynedd","A promise to Math","8006–8011","After hearing the news Gwydion swears to keep searching until he hears of his nephew. He travels through Gwynedd."],
      ["edge","Powys","To the bounds","8010–8012","Gwydion travels through Powys to the confines. The narrator next brings him into Arvon."],
      ["sow","Maenawr Penardd","At a vassal’s house","8011–8026","A swineherd tells of a sow that disappears every day. Gwydion asks him to wait before opening the sty."],
      ["oak","Nant y Llew","The sow stops","8026–8035, 8042–8060","Following the sow upstream brings Gwydion to the oak. His three songs draw the eagle down. The wand restores Llew."],
      ["cure","Math’s court","Physicians at Caer Dathyl","8062–8070","Llew heals before the year is out and asks Math to help recover his rights."],
      ["host","Ardudwy","A return in force","8072–8075","Gwynedd assembles for the march to Ardudwy. Gwydion goes ahead to the palace."],
      ["flight","Mur y Castell","Blodeuwedd flees","8073–8088","Hearing of Gwydion’s approach, Blodeuwedd flees across the Cynvael. He overtakes her after the drowning of her maidens.",["A name retained","?item=owl"]],
    ]);
  const scene = group(
    shape(box(14,14,1372,split-19),"interior","#eee3c9"),
    line([[44,62],[1356,62]],1.2),line([[44,228],[1356,228]],1.4),
    procession,arrows,rows,mapArt,
  );
  const mapSources = [...urls,"https://creativecommons.org/licenses/by/4.0/","https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
    "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/", "https://registry.opendata.aws/terrain-tiles/"];
  return {name:"From seven to four",anchors,places,land,scene,passages,sources:mapSources,
    geography:{chart:"land",panels:{y:[split]},cartouche:[1194,624],compass:[116,869],symbolScale:.75,
      climate:"none",scale:{...fit.scale,label:"50 km at 51.8° N"}},
    note:"Read each row above from left to right for order alone. The rows follow scenes, so a message may give way to a host, and the same town can appear twice. The scale applies only below. Read the numbers from London, where the two branches meet. The bend of the westward trail, clothes, craft and buildings are imagined. Regional names give no boundaries. Modern town centres are guides. GeoNames contributors (CC BY 4.0) supply Narberth, Oxford and Hereford. Natural Earth supplies London and the modern waters. Hills and ridges generalise Mapzen Terrain Tiles, using EU-funded Copernicus EU-DEM data.",
    books:books("The White Mount and Gwales have no coordinates here. Harlech appears at the arrival of the Irish and in the procession, both unscaled. Different labels distinguish the king’s first sight of the ships from the survivors’ later feast. The lower map shows four modern towns. Its line links the two ends of a journey of unstated length. The numbered scenes span changes of place and company.",routes,urls)};
}
emit("-journey",journey);
