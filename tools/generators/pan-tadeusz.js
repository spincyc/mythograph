// node tools/generators/pan-tadeusz.js [data/pan-tadeusz[-kin|-land]]
// George Rapall Noyes's 1917 translation. The witness and line-counting
// convention are pinned in research/expansion-v6/pan-tadeusz.json.
const path = require("node:path");
const fs = require("node:fs");
const { writeSheet, writeJSON } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const B = require("../kit/buildings");
const { tree } = require("../kit/tree");
const { compile } = require("../data");
const { plateLimit, renderThumbSVG } = require("../build");

const title = "Pan Tadeusz", companion = "pan-tadeusz";
const sources = ["https://www.gutenberg.org/cache/epub/28240/pg28240.txt"];
const common = { title, companion, sources, author: "Adam Mickiewicz", category: "Literary & historical", preview: [0, 0, 1400, 960] };
const cite = (where, note) => ({ locator: "Noyes · " + where, note, refs: [0] });
const books = (limits, routes = []) => [{ title, routes, sources, limits:
  "George Rapall Noyes, 1917. Lines count the header and blanks of Gutenberg 28240 in English. " + limits }];
const rounded = pts => pts.map(pair => pair.map(K.round));
const spoils = "VIII · 6679–6694", grant = "XII · 9565–9585", assent = "XII · 9587–9605";
const arms = "XII · 9607–9632", cheers = "XII · 9670–9681";
const fence = "VIII · 6711–6722", parents = "X · 8034–8042, 8187–8192, 8351–8353";
const dowry = "III · 2641–2652", restitution = "VI · 5000–5019";

// Keep the downloadable witness first and index the individual books actually
// cited on each sheet. Raw line numbers refer to that file, not Polish verse.
const chapters = {
  I: "The Farm · 610–1478",
  II: "The Castle · 1484–2241",
  III: "Flirtation · 2247–3006",
  IV: "Diplomacy and the Chase · 3012–3981",
  V: "The Brawl · 3987–4842",
  VI: "The Hamlet · 4848–5419",
  VII: "The Consultation · 5425–5979",
  VIII: "The Foray · 5985–6761",
  IX: "The Battle · 6767–7516",
  X: "The Emigration. Jacek · 7522–8428",
  XI: "The Year 1812 · 8434–9072",
  XII: "Let Us Love One Another! · 9078–9921",
};

function indexBooks({ geography, books, episodes }) {
  const keys = Object.keys(chapters).filter(k => episodes[k]);
  const refs = [...sources, ...keys.map(k =>
    "Adam Mickiewicz, Pan Tadeusz (tr. G. R. Noyes, 1917), Book " + k + ", " + chapters[k] + ". " + episodes[k])];
  const index = entry => {
    if (!entry.locator) return;
    const cited = [...entry.locator.matchAll(/\b([IVX]+) · [0-9]/g)].map(m => m[1]);
    if (!cited.length || cited.some(k => !keys.includes(k))) throw Error(entry.locator);
    entry.refs = [0, ...keys.flatMap((k,i) => cited.includes(k) ? [i+1] : [])];
  };
  geography.sources = refs;
  for (const list of [geography.spec, geography.nodes, geography.vignettes]) list?.forEach(index);
  for (const book of books) {
    book.sources = refs;
    for (const route of book.routes) {
      route.visits.forEach(index);
      route.refs = [...new Set(route.visits.flatMap(v => v.refs))];
    }
  }
}

const visit = (id,place,label,loc,note,item) => ({id,place,label,...cite(loc,note),
  ...(item && {links:[{label:item[1],hash:"#pan-tadeusz?item="+item[0]}]})});
const journey = (name,tint,time,note,visits) =>
  ({name,tint,note,time,major:true,refs:[0],stops:visits.map(v=>v.place),visits});

function voices() {
  const spec = [];
  const text = (x, y, text, size, tint, style = "label") => spec.push({ mark: "text", at: [x,y], text, size, tint, style });
  const rule = (pts, tint = "ink", weight = 2) => spec.push({ mark: "rule", points: rounded(pts), tint, weight });
  const shape = (pts, fill, tint, weight = 2, more) =>
    spec.push({ mark: "shape", points: rounded([...pts, pts[0]]), fill, tint, weight, ...more });
  function card(id, x, y, width, title, caption, where, note, more) {
    spec.push({ mark: "card", box: [x-width/2,y-40,width,80], shape: "plain", id, title, text: caption, size: 32,
      ...cite(where, note), ...more });
  }
  const tie = (from, to, name, where, note, tint, more) =>
    spec.push({ mark: "link", from, to, id: from + "-" + to, name, arrow: "end", weight: 2.5, tint, ...cite(where, note), ...more });

  for (const [x, heading, place, tint] of [
    [302, "VIII · The foray", "The mansion yard", "red"], [1098, "XII · The feast", "The castle yard", "teal"],
  ]) {
    text(x, 90, heading, 23, tint, "heading");
    rule([[x-189,109],[x+189,109]],tint,1);
    text(x, 145, place, 29, "ink", "caption");
  }
  card("list", 318, 222, 394, "Gerwazy dictates", "Castle, village, fields and peasants", spoils,
    "Gerwazy drags Protazy into the yard. He points his sword at Protazy’s chest and orders him to tell the gentry what the Count now holds. Gerwazy puts the villagers in the same list as the fields.",
    { shape: "page", tint: "red", weight: 2.5 });
  card("objection", 318, 352, 332, "Protazy objects", "By force and after dark", "VIII · 6696–6704",
    "Protazy says a proclamation made under these conditions cannot stand. Gerwazy insists he has asked politely and offers to make light with his sword.");
  card("order", 318, 479, 335, "“come to order!”", "Protazy climbs the beams and vanishes", fence,
    "The Apparitor asks for a lantern, calls the company to order and climbs a heap of timber. They hear him land in the cabbages. His next cry comes from the hops, a protest against the seizure.");
  tie("list", "objection", "A refusal on two grounds", "VIII · 6688–6704",
    "The Warden wants immediate possession for the Count. The Apparitor names the force and the darkness that would invalidate his act.", "red");
  tie("objection", "order", "Only a preamble", "VIII · 6706–6719",
    "Protazy concedes that the parties can dictate what he proclaims. He gets as far as calling for order.", "red");
  // The line from Protazy stops at a gap in the palings. His intended
  // proclamation never crosses this threshold. The outer dotted line does.
  rule([[318,520],[318,551]],"red",3);
  for (const side of [-1,1]) {
    for (const y of [543,558]) rule([[318+side*26,y],[318+side*184,y]],"ink",3);
    for (let i=0; i<8; i++) {
      const x=318+side*(34+i*20);
      shape([[x-5,568],[x-5,537],[x,531],[x+5,537],[x+5,568]], "gold", "ink", 1.4);
    }
  }
  spec.push({mark:"dot", shape:"cross", at:[318,553], r:10, tint:"red"});
  text(318,599,"The garden fence",23,"red","caption");

  card("counsel", 917, 222, 354, "Thaddeus asks", "Freedom and land for the villagers", grant,
    "Thaddeus says many villages should have descended to Sophia. He asks her to give up both authority over the villagers and the land their labour has made fruitful.",
    { shape:"page", tint:"teal", weight:2.5 });
  card("sophia", 917, 352, 300, "Sophia agrees", "Zosia accepts a smaller income", assent,
    "Thaddeus calls her Sophia. The narrator calls her Zosia. She defers to her future husband, then says that becoming poorer by freeing the villagers will make him dearer to her.");
  card("arms", 1230, 352, 217, "Gerwazy", "Make the villagers nobles", arms,
    "Gerwazy recalls freed peasants facing triple taxes. He would grant villages the Horeszko Half-Goat or the Soplica Star and Crescent. Only with noble arms could he call a villager his equal. He predicts the Diet’s approval.",
    { shape:"box", size:27, tint:"gold", line:"dashed", weight:2 });
  card("priest", 917, 479, 366, "The priest proclaims", "He climbs the table to be heard", "XII · 9653–9673",
    "After Protazy reads a long poem in praise of the couple, the Judge has the parish priest climb on the table. The priest tells the villagers what Thaddeus has decided.");
  tie("counsel","sophia","Who can consent?", "XII · 9565–9595",
    "He gives her the decision because she has a claim to the land. She answers as his bride.", "teal");
  tie("sophia","arms","A separate proposal", arms,
    "As Zosia finishes, Gerwazy approaches with his own condition for equality. He would add noble arms.", "gold", { line:"dashed" });
  tie("sophia","priest","From a whisper to the crowd", "XII · 9561–9569, 9587–9595, 9670–9673",
    "Thaddeus consults Sophia in private. Once she agrees, the priest carries his decision to the people at their banquet.", "teal");


  // These earlier speeches qualify the two parallel scenes. They do not
  // participate in either proclamation, so no arrows enter this column.
  text(625,216,"Other voices",17,"gold","heading");
  rule([[542,234],[708,234]],"gold",1);
  const earlier = (id,y,title,caption,where,note) =>
    card(id,625,y,188,title,caption,where,note,{size:22});
  earlier("tax",284,"IV · A peasant","Who pays the tax?","IV · 3313–3327 and XII · 9670–9678",
    "At the inn a peasant says that the burden on his class is worse than the one the gentlemen resent. Skoluba cuts him short and claims liberty for men of birth. Long before the group toast, one villager has already spoken up.");
  earlier("dinner",382,"V · Protazy","A meal as evidence","V · 4579–4594 and VIII · 6679–6694",
    "In the castle Protazy calls on the freeborn to hear him. He takes the Judge’s presence at supper as proof of his authority there. Gerwazy answers by throwing his keys. In the yard he will need this same official’s voice.");
  earlier("marshal",480,"XI · The Marshal","One law for all?","XI · 8694–8707 and XII · 9565–9578",
    "When restoring Jacek’s honour, the Marshal invokes equality before the law. He says the penalty for slander binds serfs and townspeople too. At the feast Thaddeus asks what freedom means if the villagers simply change masters.");
  rule([[542,530],[708,530]],"gold",1);
  spec.push({mark:"key",at:[1122,444],size:17,items:[
    {text:"Protest",tint:"red",line:"solid",arrow:true},
    {text:"Agreement",tint:"teal",line:"solid",arrow:true},
    {text:"Advice on arms",tint:"gold",line:"dashed",arrow:true},
    {text:"Villagers in both scenes",tint:"gold",line:"dotted"},
    {text:"Broken proclamation",tint:"red",shape:"cross"},
  ]});

  // A handle and a flared lip for each pitcher of mead. The pair face
  // one another across the exchange. The number and designs are symbolic.
  for (const [x, side, tint] of [[126, -1, "gold"], [1274, 1, "teal"]]) {
    const move = pts => pts.map(([a,b]) => [x+side*a,736+b]);
    shape(move(K.ring(29,-21,36,46,30)),"gold",tint,3);
    shape(move(K.ring(32,-21,23,32,30)),"paper",tint);
    const outline = [[-29,66],[-40,33],[-40,10],[-27,-22],[-20,-36],[-20,-57],[-40,-70],[30,-70],[23,-52],[24,-31],[39,-8],[44,18],[38,43],[29,66]];
    shape(move(outline),"gold",tint,3,side < 0 ? {
      id:"mead",name:"Mead in the yard",...cite("XII · 9555–9563","The guests come out of the castle. Pitchers of mead are passing among the villagers as they finish eating. The musicians tune up.") } : undefined);
    shape(move(K.box(-35,61,70,8)),"paper",tint);
    shape(move(K.ring(-5,-70,35,6,28)),"paper",tint);
    for (const y of [0,31]) rule(move([[-35,y],[0,y+5],[38,y]]),tint,2.5);
    for (const a of [-22,0,22]) shape(move([[a-8,18],[a,8],[a+8,18],[a,28]]),"paper",tint);
  }

  const toast = (id,x,word,name,tint,note) => {
    const width=330;
    text(x,663,name,22,tint,"heading");
    card(id,x,736,width,word,undefined,cheers,note,
      { name: name + " · " + word, size:41, tint, shape:"round", weight:5, box:[x-width/2,681,width,110] });
  };
  toast("villagers",405,"“our masters!”","The villagers","gold",
    "Hearing the priest, the villagers rush towards Thaddeus and fall at Sophia’s feet. They give the first toast. Their words still put the young couple above them.");
  toast("equals",995,"“our equals!”","Thaddeus","teal",
    "Thaddeus returns their toast. He calls the villagers fellow citizens and free Poles. He calls them equals without waiting to hear whether they will bear coats of arms.");
  tie("list","villagers","From the list to the toast","VIII · 6688–6694 and XII · 9670–9678",
    "Follow the villagers across the two scenes. Gerwazy includes them in his formula of possession. At the feast they speak in their own voices.", "gold",
    { bend:"elbow", via:[[62,222],[62,621],[290,621]], line:"dotted", arrow:"none", weight:3.3 });
  tie("priest","villagers","The villagers hear the news",cheers,
    "The priest speaks to the villagers, who immediately answer with a toast to the couple.", "teal",
    { bend:"elbow", via:[[917,570],[554,570]], weight:3.2 });
  tie("villagers","equals","The toast returned",cheers,
    "The villagers toast their masters first. Thaddeus answers by naming the villagers his equals. Then Dombrowski raises a toast to the common people.", "teal",
    { weight:5.5, label:"in reply", side:"above", size:21 });
  card("commission",700,872,680,"The dance takes precedence","No time for Buchmann’s proposed legal commission", "XII · 9683–9696",
    "Buchmann approves of the plan and would appoint a commission first. The dancers have already paired up. No deed transferring the land appears at the feast.",{ size:30 });
  for(const x of [68,1060]) rule([[x,870],[x+272,870]],"gold",1.5);

  return { ...common,id:companion,name:"A toast returned",
    episodes:{
      IV:"A peasant answers the gentry at the inn.",
      V:"Protazy addresses the freeborn in the castle.",
      VIII:"The Warden dictates a proclamation and Protazy protests from the hops.",
      XI:"The Marshal names serfs in a decree protecting the Soplicas from slander.",
      XII:"Two banquets, a proposed grant, the priest’s announcement and the exchange of toasts.",
    },
    note:"Read down each yard. The middle column recalls earlier disputes over speech, property and equality. The proclamation on the left breaks off at the fence. The right branch in dashes follows Gerwazy’s advice to give the villagers noble arms. Follow the dots from the list of possessions to the first toast, then listen for Thaddeus’s reply. The pitchers stand for the passing of mead in Book XII.",
    geography:{chart:"diagram",archetype:"board",cartouche:[700,100],subtitle:"Who speaks for the villagers?",spec},
    books:books("Books VIII and XII, with comparisons from IV, V and XI. Gerwazy demands a proclamation for the Count. The priest later announces the couple’s decision at a different gathering. Neither scene supplies a deed transferring the land.") };
}

function write(sheet) {
  const dir = process.argv[2] || path.join("data",sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  indexBooks(sheet);
  const { spec } = writeSheet(dir,sheet);
  if (sheet.anchors) {
    const map = JSON.parse(fs.readFileSync(spec,"utf8"));
    writeJSON(spec, { ...map, anchors:sheet.anchors });
    const names = new Map(Object.entries(sheet.anchors).map(([key,p]) => [p,key]));
    const places = JSON.stringify(sheet.places, (_,value) => names.get(value) ?? value);
    writeJSON(path.join(dir,map.places),JSON.parse(places));
  }
  const [world] = compile({ spec }).worlds;
  const size = Buffer.byteLength(renderThumbSVG(world));
  if (size >= plateLimit(world)) throw Error("Oversize " + sheet.id);
  console.log(sheet.id,size,"/",plateLimit(world),"bytes");
}

write(voices());

function family() {
  const rows = [311,454,599];
  const t = tree({ rows, left:79, right:1321, gap:82, couple:60 });
  const person = (id,row,name,epithet,house,where,note,more) => t.person(id,row,name,epithet,{
    w:row===2?194:146, h:row===2?73:53, size:18, major:row===2, solid:row===2, house, ...cite(where,note), ...more,
  });
  // Edges and unions only accept note for citations. Their endpoints
  // also index the corresponding books in the Noyes translation.
  const tie = (a,b,kind,label,where,note,via) =>
    t.link(a,b,kind,{label,pinLabel:true,note:"Noyes · "+where+" · "+note,via});

  person("protazy",0,"Protazy","Apparitor",undefined,"V · 4579–4587 and VIII · 6696–6704",
    "He cites the Judge’s dinner in the castle as proof of possession. When asked to proclaim the Count’s possession, he objects to the hour and the threats.",{aliases:["Protazy Baltazar Brzechalski"]});
  person("lady",0,"Lady of the castle","Eva’s mother","horeszko","II · 1731–1734, 1748–1750, 1757–1767",
    "As Gerwazy remembers the siege, the lady and her daughter help keep the marksmen supplied with guns. He mentions both parents when speaking of the daughter’s hidden feelings.");
  person("pantler",0,"The Pantler","Lord of the castle","horeszko","II · 1775–1805 and X · 8253–8264, 8394–8404",
    "The Pantler dies on the balcony. Gerwazy points to Jacek as the shooter. Only much later does he say what he thought the dying man meant by tracing a cross.");
  person("gerwazy",0,"Gerwazy","Warden",undefined,"II · 1775–1805 and VII · 5890–5894 and XII · 9634–9647",
    "Gerwazy vows revenge on the Soplicas and fights for the Count. At the feast he tells Sophia that he has guarded the Pantler’s treasure for her.");
  person("count",0,"The Count","Distant relative",undefined,"I · 849–867 and II · 1724–1729 and IV · 3764–3783 and VI · 5011–5019 and IX · 7331–7344",
    "Gerwazy traces the Count’s maternal line back to the Pantler’s uncle. The Judge scoffs at this claim on the castle. Robak saves the Count twice, once from a bear and once from a volley.");

  person("judge",1,"Judge Soplica","Takes in Zosia","soplica",restitution,
    "The Judge admits he accepted the estate. At his brother’s request, he also took Zosia into the house and cared for her.");
  person("mother",1,"Jacek’s wife","Thaddeus’s mother",undefined,"X · 8157–8174",
    "Jacek remembers marrying in the hope of forgetting Eva. He says his wife died of grief, leaving their child.");
  person("jacek",1,"Jacek Soplica","Father Robak","soplica","VI · 5000–5009 and X · 7952–7969, 8253–8264, 8351–8353",
    "The monk Robak gives Gerwazy his own name. Jacek killed the Pantler. He then provided for the Pantler’s granddaughter and hoped to make restitution through his son’s marriage.", { aliases:["Robak"] });
  person("eva",1,"Eva","Dies in exile","horeszko",parents,
    "Jacek imagines a life with the Pantler’s daughter. Eva married the Wojewoda and died in Siberia, leaving her daughter behind.");
  person("wojewoda",1,"The Wojewoda","Eva’s husband",undefined,parents,
    "Jacek recalls the talk about Eva fainting when she accepted the ring. Later he reports that the couple were sent to Siberia.");
  person("telimena",1,"Telimena","Zosia’s guardian",undefined,"II · 1983–1995 and III · 2641–2652, 2661–2668 and V · 4043–4048",
    "She is related to Zosia. The Judge calls her sister, but Thaddeus learns that even a blood tie to him is uncertain. The Judge outlines his brother’s marriage plan. Telimena insists that only she controls her ward’s hand, although Jacek has paid for Zosia’s education.");

  person("thaddeus",2,"Thaddeus","Asks for her consent","soplica",grant,
    "Thaddeus recognises Sophia’s claim to many villages. He asks her to agree that the villagers be free and own the land they work.", {aliases:["Tadeusz"]});
  person("sophia",2,"Sophia","Zosia · the heiress","horeszko","XII · 9565–9595, 9637–9643",
    "Thaddeus calls her Sophia and the narrator calls her Zosia. She remembers her poverty and the kindness of the Soplicas who raised her. She agrees to give up income by freeing the villagers.", {aliases:["Zosia","Zofia"]});

  t.marry("mother","jacek",["thaddeus"], {note:"Noyes · X · 8157–8174 · Jacek names his wife as the mother of Thaddeus."});
  t.marry("eva","wojewoda",["sophia"], {note:"Noyes · "+parents+" · Jacek describes Eva’s marriage, exile and surviving daughter."});
  t.marry("lady","pantler",["eva"],{
    note:"Noyes · II · 1731–1734, 1748–1750, 1757–1767 and X · 8187–8192, 8351–8353 · The only daughter of the Pantler and his lady is Eva."});

  tie("protazy","judge","bond","Defends","V · 4580–4587","Protazy invokes the Judge’s authority over the castle.");
  tie("gerwazy","pantler","bond","Served","II · 1775–1805","The Warden takes up his lord’s cause.");
  tie("gerwazy","count","bond","Backs","VII · 5890–5894","He calls the Count the heir.");
  tie("judge","jacek","kin","Brothers",dowry,"The Judge offers his fortune and says Jacek will supply the dowry.",[[260,378],[586,378]]);
  tie("jacek","eva","bond","Loved","X · 8034–8042, 8157–8167","Jacek remembers his love for Eva. Each married someone else.");
  tie("jacek","sophia","bond","Paid for her care",restitution,"Jacek intends to restore the lands through the match.");
  tie("telimena","sophia","foster","Guardian",dowry,"The Judge calls Zosia Telimena’s ward.");
  tie("thaddeus","sophia","bond","Betrothed","XII · 9555–9569, 9587–9595, 9692–9695",
    "The couple celebrate their engagement. They speak of marriage in the future.");
  const { nodes, edges, unions, crossings } = t.layout();
  if (crossings.length) throw Error(crossings.join("\n"));

  // The Warden recites five successive generations in one sentence.
  // Run the collateral descent across the page above the castle household.
  const branch = (id,x,y,generation,name,epithet,house,where,note,more) =>
    nodes.push({id,name,epithet,at:[x,y],generation,w:148,h:53,size:17,house,...cite(where,note),...more});
  const descent = "II · 1724–1732";
  branch("sister",512,125,-1,"Pantler’s mother","The Castellan’s sister",undefined,descent,
    "Gerwazy calls the Castellan his master’s maternal uncle. His sister connects the two lines. Neither sibling’s personal name appears in this account.",{status:"inferred"});
  branch("castellan",702,125,-1,"The Castellan","Maternal uncle",undefined,descent,
    "The Warden starts from the Count and works back to this collateral relative. The Castellan belongs to the generation above the Pantler.");
  branch("second",889,125,0,"Second daughter","Of the Castellan",undefined,descent,
    "Gerwazy specifies the second daughter. Her line leads to the Count. The Pantler himself has only one child.");
  branch("grandmother",1071,125,1,"Grandmother","Of the Count",undefined,descent,
    "The child of the Castellan’s second daughter becomes the mother of the Mistress of the Hunt. The Warden gives her relationship alone.");
  branch("mistress",1253,125,2,"Mistress of the Hunt","The Count’s mother",undefined,descent,
    "The Count’s mother supplies his immediate connection to the Horeszkos. Gerwazy traces it back through her mother and grandmother.",{w:171});
  const link = (from,to,kind,label,where,note,via) =>
    edges.push({from,to,kind,label,pinLabel:!!label,note:"Noyes · "+where+" · "+note,via});
  link("sister","castellan","kin","Siblings",descent,"The Castellan is the Pantler’s uncle on his mother’s side.");
  link("sister","pantler","parent",undefined,descent,"The uncle’s relationship identifies the maternal branch.",[[512,207],[792,207]]);
  link("castellan","second","parent",undefined,descent,"The line runs through the second daughter.");
  link("second","grandmother","parent",undefined,descent,"Her child is the Count’s grandmother.");
  link("grandmother","mistress","parent",undefined,descent,"The Warden names the next woman by her office.");
  link("mistress","count","parent","Mother",descent,"The Count inherits this connection through his mother.");
  nodes.find(n=>n.id==="count").generation=3;

  const daughters = "I · 762–768, 897–910, 1194–1198";
  branch("chamberlain",125,125,0,"Chamberlain","Later the Marshal","guests","I · 762–768 and XI · 8652–8662, 8694–8707",
    "He brings his household to the territorial court. At the church in 1812 he speaks for the district and publicly restores Jacek’s honour.");
  branch("wife",317,125,0,"Chamberlain’s wife","Takes Zosia to Wilno","guests","I · 762–768 and XI · 8872–8882",
    "The Chamberlain’s wife takes Zosia to Wilno for the winter. Zosia tells Thaddeus how often she thought of him while away.",{size:16,w:166});
  branch("elder",125,218,1,"Elder daughter","Rosa in I · Anna in III","guests","I · 907–910 and III · 2594–2598 and VIII · 6330–6336",
    "At supper Rosa receives wine and the younger daughter cucumbers. The Judge names the elder Anna. Thaddeus thinks his intended bride is Rosa. The names vary in Noyes.",{aliases:["Anna","Rosa"],status:"disputed"});
  branch("younger",317,218,1,"Younger daughter","At the first supper","guests",daughters+" and V · 4378–4384",
    "Both daughters frown at the little game Telimena plays with Thaddeus. At another supper their father watches the young men neglect them again.");
  unions.push({partners:["chamberlain","wife"],children:["elder","younger"],kind:"marriage",at:[221,125],busY:171,
    note:"Noyes · "+daughters+" · The Chamberlain arrives with his wife and daughters. The narrator counts two at supper."});

  const ring = "X · 7783–7801", tekla = "XI · 9052–9064";
  branch("marta",152,599,1,"Marta","Died before marriage","hreczecha",ring,
    "The Judge kept her ring through thirty years. In urging an engagement on his nephew, he calls himself a widower who was never a husband.");
  branch("seneschal",337,599,0,"Hreczecha","The Seneschal","hreczecha","I · 737–747, 1327–1337 and "+ring,
    "The Seneschal’s friendship with the Judge survives the death of his daughter Marta. Her resemblance to his other daughter still moves the Judge.");
  branch("tekla",337,714,1,"Tekla","A village of her own","hreczecha",tekla,
    "The second bride enters with the Assessor. The Judge adds money to the village that Tekla brings with her.");
  branch("assessor",152,714,1,"The Assessor","Courted Telimena",undefined,tekla,
    "The Assessor has changed allegiances and acquired a new uniform. He now courts the Seneschal’s daughter, in part to wound Telimena.");
  branch("notary",1248,599,1,"The Notary","Bolesta",undefined,"XI · 9066–9072 and XII · 9475–9495",
    "The Notary loses his ring while pursuing the hare. He enters late in the French dress Telimena has required in their marriage articles.");
  link("judge","seneschal","kin","Distant kin","I · 737–747","The Seneschal welcomes guests for his distant relative, the Judge.");
  link("seneschal","marta","parent",undefined,ring,"The Judge recalls his friend’s daughter.");
  link("seneschal","tekla","parent","Father",tekla,"The narrator identifies the Seneschal’s daughter by name.");
  link("judge","marta","bond","Betrothed",ring,"Marta died before the wedding.");
  link("assessor","tekla","bond","Betrothed",tekla,"The second couple enter together.");
  link("count","telimena","bond","Her ribbon","X · 7909–7922 and XII · 9511–9533","The Count wears her colours but evades her offer to marry him at once.");
  link("telimena","notary","bond","Betrothed","XII · 9475–9495, 9525–9529","The third pair already has marriage articles. Telimena still speaks of the wedding as future.");

  const names = new Map(nodes.map(n => [n.id, n.name]));
  function tour(id,name,tint,time,note,rows) {
    const seen = new Set();
    const visits = rows.map(([person,label,where,detail,item]) => {
      const key = id+"/"+person+(seen.has(person)?"-again":"");
      seen.add(person);
      return visit(key,names.get(person),label,where,detail,item);
    });
    return journey(name,tint,time,note,visits);
  }
  const routes = [
    tour("blood","How far back must the Count go?","#316964","Books I–II, VI",
      "Gerwazy starts with the Count and works back. Follow the family in the other direction. The Judge disputes what this relationship should entitle the Count to.",[
      ["pantler","The vacant castle","I · 849–867","After the owner’s death, creditors and distant relatives divide the property. The castle’s upkeep deters everyone until the Count comes home."],
      ["sister","On the mother’s side",descent,"The link out of the Pantler’s household runs up through his mother. The Count does not descend from Eva."],
      ["castellan","An uncle supplies the turn",descent,"Gerwazy bases his appeal on this man’s relationship to the dead Pantler. The two branches separate here."],
      ["second","A particular daughter",descent,"The Warden can even specify which of the Castellan’s daughters carries the line forward. He calls her the second."],
      ["grandmother","One more generation",descent,"The daughter’s child is the mother of the woman Gerwazy identifies by title. Omitting her shortens the Count’s line by a generation."],
      ["mistress","A title in place of a name",descent,"The Mistress of the Hunt is the Count’s mother. Through her Gerwazy claims him as one of the family."],
      ["count","The walls become ancestral","II · 1662–1675, 1818–1825","Before hearing this history the Count wants to settle. Afterwards he imagines himself installing Gerwazy as governor in the recovered castle."],
      ["judge","A relative too remote?","VI · 5011–5020","The Judge mocks the Count’s distance from the Horeszkos. His exaggerated degree of cousinship is a retort to the claim."],
    ]),
    tour("decree","Who can act as lord?","#a1472c","Books V–XI",
      "The dispute passes from the supper table to the armed gentry and back to a conversation between the old antagonists.",[
      ["protazy","A meal as evidence","V · 4580–4594","The Apparitor appeals to the Judge’s right to entertain here. Gerwazy throws his keys at Protazy."],
      ["judge","An order to the servants","V · 4596–4600","The Judge calls for the stocks. His servants move along the wall to take the Warden."],
      ["count","A chair as barricade","V · 4599–4603","Blocking the servants, the Count claims both Gerwazy as his servant and the house as his own."],
      ["chamberlain","A premature claim","V · 4605–4611","The presiding official says the Count is acting as lord before a decision has been pronounced."],
      ["gerwazy","Decrees to execute","VII · 5874–5894 and VIII · 6679–6694","Gerwazy cites earlier victories in court to recruit the gentry. In the yard he wants the Apparitor to proclaim the Count in possession.",["list","What the Warden dictates"]],
      ["protazy","Another way out","VIII · 6711–6726 and XI · 8733–8749","The official who escapes over the fence later sits beside his opponent. Over mead he recalls suits ended by marriage articles."],
    ]),
    tour("honour","A name withheld, a name restored","#68487c","Books II–XI",
      "Follow the family name from the dying Pantler to the decree that protects Jacek’s kin from reproach.",[
      ["pantler","The shot on the balcony","II · 1775–1787","Gerwazy remembers seeing Jacek with a smoking gun. His own two shots in reply miss."],
      ["gerwazy","Taking a son’s place","II · 1798–1816","The Pantler left no son to take vengeance. His servant vows it instead and singles out the Judge, the shooter’s brother."],
      ["count","Twice saved","IV · 3764–3783 and IX · 7331–7344","Robak takes Gerwazy’s carbine to stop the bear. When the Count falls under his horse in battle the monk shields him with his body."],
      ["thaddeus","A last blessing","X · 7929–7943","Robak calls Thaddeus his son as the young man leaves. The Judge asks why he still lets the boy go away ignorant of his father."],
      ["jacek","A different listener","X · 7952–7969, 8254–8264, 8322–8328","In the room with his brother and the Warden, Robak gives his name. He admits the shooting and rejects the accusation of treason."],
      ["gerwazy","The long silence","X · 8394–8404","The Warden finally reports the cross the dying man traced toward Jacek. He understood it as forgiveness and kept it to himself."],
      ["chamberlain","In front of the church","XI · 8652–8677, 8694–8707","As Marshal, the Chamberlain restores Jacek’s honour and warns against taunting the family. The Apparitor is to proclaim the decree."],
    ]),
    tour("settlement","What the children can give away","#934330","Books I–XII",
      "Reconstruct the marriage settlement from separate accounts of two families’ losses. Thaddeus then asks Sophia to consider the people who cultivate the land.",[
      ["mother","A marriage made in grief","X · 8157–8174","Jacek says he married to forget Eva and blames his conduct for his wife’s early death. Their child was Thaddeus."],
      ["eva","Another household","X · 8187–8192","In Jacek’s account the neighbourhood talked of Eva swooning when the Wojewoda gave her a ring. Her motives remain conjecture."],
      ["wojewoda","Exile","X · 8351–8353","Jacek says Eva and her husband were sent to Siberia. After her death he arranged for their little daughter to be brought up."],
      ["judge","The uncle’s offer","I · 1161–1170 and III · 2641–2652","The Judge promises Thaddeus a village and eventually his estate. To Telimena he adds the prospect of cash from Jacek if the young people marry."],
      ["jacek","Restitution","VI · 5000–5009","Speaking of himself in the third person, Robak describes a vow to restore confiscated property. He sees the match as a way to honour it."],
      ["thaddeus","The risk of another master",grant,"Thaddeus asks what may happen after his death. He proposes to give the villagers freedom and the soil they work.",["counsel","The proposal in the yard"]],
      ["sophia","Her memory of poverty",assent,"Sophia remembers her position as an orphan in the Soplicas’ care. She willingly accepts a smaller income.",["sophia","Sophia answers"]],
      ["gerwazy","A separate inheritance","XII · 9634–9651","Gerwazy tells her of the hidden Horeszko treasure. He also offers his own savings, once earmarked for repairing the castle, for farming."],
    ]),
    tour("choice","Who chooses a bride?","#89651e","Books III–XI",
      "Several advisers argue over the match. The decision waits until after the winter apart.",[
      ["elder","An eligible neighbour","III · 2590–2598","The Judge has considered the Chamberlain’s elder daughter because of her connections and dowry."],
      ["telimena","A guardian’s veto","III · 2661–2671, 2686–2691 and V · 4043–4048","Telimena claims the choice of Zosia’s husband. Later she imagines making a home for herself with Zosia and the Count."],
      ["thaddeus","A confession to his uncle","VIII · 6330–6343","Thinking his uncle intends Rosa for him, Thaddeus says he cannot marry one woman while in love with another."],
      ["marta","A ring kept for thirty years",ring,"The Judge offers his own constancy to Marta as proof of a ring’s power. He urges an engagement before his nephew leaves."],
      ["judge","Consent reported, promise postponed","X · 7800–7818","The Judge reports the aunt’s and the girl’s consent. Thaddeus insists that Zosia remain free to choose until he returns."],
      ["wife","The winter in Wilno","XI · 8872–8882","Zosia recalls the visit with the Chamberlain’s wife. During carnival her friends start to notice how often she says Thaddeus’s name."],
      ["sophia","An answer in the garden","XI · 8854–8886","Offered another delay, Zosia tells him what she remembers of their parting. The couple leave together for the room she longed for all winter."],
    ]),
    tour("rivals","The other two engagements","#405c86","Books X–XII",
      "A ribbon, a lost ring and a clause about clothes distinguish the other couples at the feast.",[
      ["count","A farewell cockade","X · 7889–7897, 7909–7922","The Count postpones thoughts of marrying Telimena to seek military distinction. She pins a strip of her dress to his chest."],
      ["assessor","The second bridegroom","XI · 9052–9060","The Assessor has given up Telimena. His new choice, the narrator says, was partly intended to hurt her."],
      ["tekla","Her father’s friend contributes",ring+" and "+tekla,"Tekla brings a village to the engagement. Her dowry includes a gift of money from the Judge, once engaged to her sister."],
      ["notary","The third couple arrives late","XI · 9066–9072 and XII · 9475–9495","The search for his lost ring delays the Notary. When he comes, a clause in the marriage articles has made him almost unrecognisable in French clothes."],
      ["telimena","A last chance","XII · 9511–9551","Challenged by the Count, Telimena offers to give up the Notary if the Count will marry her today. He evades the question and turns to a daughter of the Chamberlain."],
    ]),
  ];

  const text = (x,y,text,size,italic=false) => ({at:[x,y],text,size,italic});
  const stroke = (pts,weight=2,fill) => ({path:"M"+rounded(pts).map(p=>p.join(" ")).join(" L"),weight,stroke:"trim",fill});
  const vignette = (name,where,note,...marks) => ({name,...cite(where,note),marks});
  // Parallel furrows, left and right, under the couple who propose to
  // part with the land. The lines are ornamental, without acreage.
  function furrows(side) {
    const point = (d,y) => [700+side*d,y];
    return K.times(12,i => stroke([point(300+i*13,810),point(353+i*27,897)],i%3===0?3:1));
  }
  const vignettes = [
    vignette("The maternal line",descent,"Follow the arrows across the top from the Castellan to the Count’s mother. Gerwazy recites the sequence in reverse.",
      text(887,65,"How the Warden traces the Count’s descent",27)),
    vignette("A claim through women","II · 1724–1729 and VI · 5017–5020",
      "The Count’s collateral descent is central to the Warden’s appeal and the Judge’s objection. Neither speaker gives a judgement of the court.",
      text(1025,209,"The Count claims through his mother.",19,true),
      text(1025,234,"The Judge scoffs at the distance.",19,true)),
    vignette("Two advocates","V · 4580–4594 and XI · 8733–8751",
      "Gerwazy hurls his keys at Protazy in the castle. Later they drink mead together as Protazy recalls suits ended by marriage.",
      text(365,287,"Two advocates",23),text(365,313,"Protazy defends the Judge.",17,true),
      text(365,337,"Gerwazy speaks for the Count.",17,true)),
    vignette("The proposed match","III · 2641–2652 and VI · 5000–5009",
      "The Judge discusses the dowry. Robak describes how the marriage would restore land to the heiress.",
      text(707,703,"The brothers’ plan",26),text(707,729,"A match would return",21,true),text(707,753,"land to the heiress.",21,true)),
    vignette("Zosia’s answer",assent,"She loves country life and has no fear of managing the household.",
      text(1115,703,"The heiress agrees",26),text(1115,729,"Zosia would gladly",21,true),text(1115,753,"live on less.",21,true)),
    vignette("A different gift","XII · 9565–9595, 9670–9686",
      "The betrothed couple promise the villagers freedom and land. The feast records a public declaration and the answering toasts. The drawing suggests the tilled land in their conversation.",
      ...furrows(-1),...furrows(1),text(700,811,"Whose land?",37),
      text(700,851,"The couple promise it to the villagers",27,true),
      text(700,883,"whose work sustains them.",27,true)),
  ];
  return { ...common,id:companion+"-kin",name:"The heiress at Soplicowo",
    episodes:{
      I:"The Chamberlain’s daughters at supper and the Judge’s offer to Thaddeus.",
      II:"Gerwazy traces the Count’s descent and recounts the siege.",
      III:"The Judge’s rival matches and Telimena’s claim as guardian.",
      IV:"Gerwazy identifies the carbine that saved two young men from the bear.",
      V:"Telimena’s plans and the contest of authority during supper.",
      VI:"The vow to return Horeszko property.",
      VII:"The Warden appeals to the gentry to enforce the Count’s claims.",
      VIII:"Thaddeus confides in his uncle and Protazy escapes the proclamation.",
      IX:"Robak shields the Count.",
      X:"The ring, the parting and Jacek’s account of the two marriages.",
      XI:"Rehabilitation, the Warden’s change of heart and the first two engagements.",
      XII:"Telimena’s terms, Sophia’s consent and the hidden treasure.",
    },
    note:"Trace the Count’s line across the top and Eva’s down to Sophia. Gerwazy calls both the Count and Sophia heirs at different moments. Robak hopes to restore property through marriage. The engaged couple propose giving it to the villagers. Solid arrows show descent. Dashed lines include service, courtship and engagements. Select a tour to follow a claim through the households.",
    geography:{chart:"genealogy",cartouche:[221,54],subtitle:"Property and three engagements",
      houses:[{id:"soplica",name:"Soplica",color:"#934330"},{id:"horeszko",name:"Horeszko",color:"#225d60"},
        {id:"hreczecha",name:"Hreczecha",color:"#5b4a82"},{id:"guests",name:"Chamberlain’s household",color:"#876215"}],
      nodes,edges,unions,vignettes},
    books:books("The tours follow kinship and testimony across Books I–XII. Gerwazy’s line of descent supports a contested claim. His use of the word heir leaves the court’s final ruling open. The three pairs at the feast celebrate engagements. The two names for the elder daughter follow Noyes.", routes) };
}
write(family());

// The yard is schematic. Keep the gentry's errand and the Apparitor's
// escape on separate paths. No part of the latter extends into the water.
function garden() {
  const { shape, group, place, arrow, line, times, box, ring, arc } = K;
  const gold="#b78431", red="#a63823", olive="#76803a", green="#405e3a", oak="#a17548";
  // Preserve the full illustrated yard within the landscape. A single
  // transform keeps Protazy, the planted rows and their passages aligned.
  const drawing = {
    mansion:[364,338], kitchen:[1036,300], yard:[700,351], timber:[220,564],
    cabbage:[495,728], hemp:[829,684], hops:[1192,718],
  };
  const scale=.64, dx=305, dy=226;
  const move=([x,y])=>[K.round(dx+x*scale),K.round(dy+y*scale)];
  const anchors = Object.fromEntries(Object.entries(drawing).map(([k,p])=>[k,move(p)]));
  const settlements = {}, passages = [], tracks = [];
  const stop = (key,name,offset,at,kind="illustrated",major=true) => {
    if (at) anchors[key]=at;
    settlements[name] = { at:anchors[key],kind,major,offset };
    return name;
  };
  const mansion=stop("mansion","The mansion",[-62,35]), kitchen=stop("kitchen","Farmhouse kitchen",[48,35]);
  const yard=stop("yard","The yard",[0,26]), timber=stop("timber","Garden fence",[-33,88]);
  const cabbage=stop("cabbage","Cabbage patch",[0,32]), hemp=stop("hemp","Dark hemp",[0,40]);
  const hops=stop("hops","Hop patch",[0,31]);
  const passage = (from,to,via,tint) => {
    passages.push({from,to,directed:true,via});
    if (!tint) return;
    const pts=[settlements[from].at,...via,settlements[to].at];
    tracks.push(shape(arrow(pts,{tail:4,neck:7,head:17,length:19}),"roof",tint));
  };
  passage(mansion,kitchen,[[476,184],[700,138],[924,184]].map(move),gold);
  passage(yard,timber,[[537,406],[389,428],[280,475]].map(move),red);
  passage(timber,cabbage,[[311,575],[343,693],[389,725]].map(move),red);
  passage(cabbage,hemp,[[647,722],[734,686]].map(move),red);
  passage(hemp,hops,[[957,707],[1071,728]].map(move),red);

  const site = (key,name,x,y,offset=[0,23],kind="illustrated",major=false) => stop(key,name,offset,[x,y],kind,major);
  const gate=site("gate","Yard gate",625,297,[0,-15],"landmark");
  const stable=site("stable","Stable",368,325);
  const grove=site("grove","Birch grove",810,201,[0,20],"landmark");
  const field=site("field","Open fields",692,231,[0,20],"landmark");
  const castle=site("castle","Horeszko castle",1170,186,[0,27],"illustrated",true);
  const hallYard=site("feast","Castle yard",1278,269,[0,23],"landmark");
  const wood=site("wood","Castle wood",993,101,[0,22],"landmark");
  const orchard=site("orchard","Orchard",291,472);
  const poultry=site("poultry","Poultry garden",586,584,[0,-17],"landmark");
  const highway=site("highway","Highway",472,291,[0,22],"landmark");
  const inns=site("inns","Rival inns",399,201,[0,36]);
  const edge=site("hunt","Bear hunt",423,92,[0,23],"battlefield");
  const spring=site("spring","Temple of Meditation",778,82,[0,-23],"landmark");
  const meadow=site("meadow","Count’s meadow",293,229,[0,-16],"landmark");
  const cover=site("cover","Count’s hemp",195,235,[0,-15],"landmark");
  const porch=site("porch","Count’s house",108,264,[0,23],"illustrated",true);
  const dobrzyn=site("hamlet","Dobrzyn",122,382,[0,-40],"illustrated",true);
  const tavern=site("tavern","Hamlet tavern",116,465);
  const pond=site("pond","Marshy bank",163,573,[0,-16],"landmark");
  const bridge=site("bridge","River bridge",664,838,[0,-33]);
  const barn=site("barn","Barn",932,297);
  const nettles=site("nettles","Nettles",592,427,[0,-16],"landmark");
  const shed=site("shed","Shed",940,506);
  const camp=site("camp","Camp of 1812",1260,427,[0,27],"illustrated",true);
  const chapel=site("chapel","Chapel",1285,616);
  const grave=site("grave","Jacek’s grave",1260,718);
  const poppies=site("poppies","Poppies",717,550,[0,20],"landmark");

  // Via points show an order of scenes. Only the paired outflows and
  // other relations stated by the narrator constrain their arrangement.
  passage(kitchen,castle,[[944,365],[1012,280],[1106,245]]);
  passage(castle,yard,[[1097,220],[989,243],[821,310],[792,365]]);
  passage(bridge,mansion,[[578,783],[471,747],[343,671],[321,547],[411,505]]);
  passage(yard,mansion,[[679,428],[645,444],[588,459]]);
  passage(mansion,yard,[[601,453],[681,465]]);
  passage(mansion,grove,[[544,346],[625,297],[718,269]]);
  passage(grove,mansion,[[738,266],[625,297],[551,349]]);
  passage(mansion,castle,[[544,346],[625,297],[764,265],[982,245],[1112,221]]);
  passage(castle,stable,[[1050,214],[815,253],[625,297],[510,316]]);
  passage(wood,field,[[930,151],[818,178]]);
  passage(field,castle,[[845,224],[989,243],[1103,214]]);
  passage(castle,gate,[[1080,222],[947,249],[811,250]]);
  passage(gate,orchard,[[526,308],[411,341],[322,387]]);
  passage(orchard,timber,[[306,520],[367,540]]);
  passage(timber,poultry,[[509,565],[551,564]]);
  passage(poultry,timber,[[544,599],[500,598]]);
  passage(timber,highway,[[316,545],[262,427],[307,343],[391,291]]);
  passage(highway,grove,[[562,303],[625,297],[716,270]]);
  passage(mansion,timber,[[525,496],[472,537]]);
  passage(timber,yard,[[489,553],[571,523],[668,509]]);
  passage(yard,stable,[[701,375],[625,297],[480,313]]);
  passage(stable,inns,[[448,288],[425,253]]);
  passage(inns,edge,[[389,176],[392,145]]);
  passage(edge,gate,[[398,140],[399,201],[472,291],[570,302]]);
  passage(gate,mansion,[[559,331],[528,384]]);
  passage(mansion,gate,[[554,352],[580,329]]);
  passage(gate,field,[[649,275],[675,269]]);
  passage(field,spring,[[735,167],[715,124]]);
  passage(spring,highway,[[651,127],[534,161],[504,227]]);
  passage(highway,castle,[[564,303],[625,297],[818,254],[989,243],[1106,219]]);
  passage(mansion,meadow,[[540,347],[472,291],[346,261],[313,250]]);
  passage(meadow,cover,[[253,239],[227,229]]);
  passage(cover,porch,[[156,255],[139,259]]);
  passage(porch,dobrzyn,[[110,309],[140,338]]);
  passage(dobrzyn,tavern,[[144,398],[127,426]]);
  passage(tavern,pond,[[114,513],[142,538]]);
  passage(pond,yard,[[211,562],[293,539],[391,513],[606,496]]);
  passage(yard,barn,[[833,400],[925,350]]);
  passage(barn,nettles,[[896,324],[724,374],[647,404]]);
  passage(nettles,timber,[[610,478],[567,520],[484,543]]);
  passage(yard,shed,[[801,478],[840,505]]);
  passage(shed,mansion,[[842,463],[716,406],[633,397]]);
  passage(highway,camp,[[625,297],[822,254],[989,243],[1154,319],[1236,365]]);
  passage(camp,chapel,[[1292,485],[1268,541]]);
  passage(chapel,grave,[[1294,654],[1283,687]]);
  passage(grave,castle,[[1341,648],[1332,476],[1340,332],[1267,226]]);
  passage(chapel,poppies,[[1204,559],[1121,496],[1022,495],[907,548],[812,529]]);
  passage(poppies,mansion,[[681,511],[611,494]]);
  passage(castle,hallYard,[[1189,234],[1238,248]]);

  const routes = [
    journey("The hungry gentry",gold,"Books VIII–IX","VIII · 6606–6677 and IX · 6785–6842. Once the Count has taken the family prisoner, the gentry find the doors guarded. The smell of supper ends their search for a fight.",[
      visit("raid/bridge",bridge,"Hooves on the bridge","VIII · 6606–6614 and X · 7610–7615",
        "After the Count arrives, his allies are heard at the river crossing. The Judge recognises their cry. A storm after the battle destroys the bridges."),
      visit("raid/mansion",mansion,"The doors are guarded","I · 641–654 and VIII · 6659–6666",
        "Book I opens with a white mansion among poplars and the gate open to all. In VIII the Count confines the Soplicas inside and posts guards at the doors."),
      visit("raid/kitchen",kitchen,"The raiders want food","VIII · 6665–6677",
        "Barred from the mansion, the gentry rush to the farmhouse. At the kitchen they find pots, a dying fire and dogs gnawing scraps. Their cries for food and drink set off a scramble for provisions."),
      visit("raid/castle",castle,"Barrels for the castle","VIII · 6748–6761 and IX · 6785–6792",
        "Gerwazy raises casks from the Soplica cellar. The gentry roll some to the castle, where they eat, fall asleep and are seized."),
      visit("raid/stocks",yard,"The captives change places","VIII · 6715–6717 and IX · 6838–6844, 6863–6868",
        "The officers leave the Count under guard in the castle and have the gentry taken to the yard. Drying beams now become stocks for their legs."),
    ]),
    journey("Protazy escapes",red,"Book VIII","VIII · 6679–6722. The Warden wants a proclamation the whole company can hear. The official climbs the beams to carry his voice farther and disappears.",[
      visit("escape/yard",yard,"A sword at his chest",spoils,
        "Gerwazy finds Protazy behind a stove, drags him to the yard and points his broadsword at him. He orders him to proclaim the Count’s possession of the estate and its people.",
        ["list","What Gerwazy wants proclaimed"]),
      visit("escape/fence",timber,"A higher platform","VIII · 6696–6699, 6711–6717",
        "Protazy objects to force and darkness, then calls for order. He steps onto a pile of beams drying by the fence and vanishes.",
        ["order","The proclamation breaks off"]),
      visit("escape/cabbage",cabbage,"A thud","VIII · 6715–6719",
        "Those in the yard lose sight of Protazy. They hear him land among the cabbages."),
      visit("escape/hemp",hemp,"A flash of white","II · 1850–1865 and VIII · 6718–6720",
        "Book II describes the tall ranks of hemp between the vegetable beds. Now all the onlookers see is the official’s white hat. Bucket shoots at it and misses."),
      visit("escape/hops",hops,"A final protest","VIII · 6720–6726",
        "The poles crackle. From the hop patch Protazy shouts his protest. The marshes and stream bed behind him make him certain he can get away. The narrator leaves him here.",
        ["priest","Who finally makes an announcement?"]),
    ]),
    journey("The first supper","#315956","Book I",
      "Follow Thaddeus home and then out to the guests. Even before the rival claimant arrives, Protazy has moved the supper into the disputed building.",[
      visit("home/yard",yard,"No one to meet him","I · 652–661",
        "The carriage turns in the yard. The gate stands open to guests, yet the porch door is pinned shut."),
      visit("home/mansion",mansion,"An altered room","I · 641–644, 659–670, 693–705",
        "The house stands on a low hill by a brook. From a window Thaddeus sees a newly planted garden and a small bare footprint by its gate."),
      visit("home/grove",grove,"Meeting the Judge","I · 768–779, 795–815",
        "The Seneschal leads him along the road toward the wood. They meet the company returning from the grove and the Judge welcomes his nephew."),
      visit("home/return",mansion,"Where are the tables?","I · 817–839",
        "Back at the farm, the Judge checks on the horses. In the hall the Seneschal and Protazy are arguing about the removal of the supper tables."),
      visit("home/castle",castle,"An excuse about space","I · 833–850, 887–901",
        "The Judge takes his guests to the nearby ruins. Protazy praises the vaulted hall. Only a wink hints at his interest in staging the meal here."),
      visit("home/stable",stable,"A bed of hay","I · 1330–1341 and II · 1522–1537",
        "After supper Thaddeus joins the young men in the stable. At dawn he is still buried in the hay."),
    ]),
    journey("The Count turns aside","#665285","Books II–III",
      "A late start for the hunt becomes a tour of the castle and a furtive exploration of the kitchen garden. The claimed shortcut turns into a long detour.",[
      visit("sketch/wood",wood,"Late again","II · 1588–1596",
        "The Count appears beside the castle wood after the hare chase has begun. His mounted servants follow him into the open."),
      visit("sketch/field",field,"Seen through mist","II · 1592–1606",
        "Riding toward the hunters, he pulls up at the sight of the castle. In the mist the tower seems to have doubled in height."),
      visit("sketch/castle",castle,"A sketch interrupted","II · 1624–1632, 1715–1729, 1818–1825",
        "He leaves the road and crosses the field to draw. Gerwazy then takes him inside, where the balcony becomes the setting for a family history."),
      visit("sketch/gate",gate,"Off after the riders","II · 1836–1851",
        "He spurs towards the Judge’s house, sees hunters coming out of the wood and veers after them past the yard gate."),
      visit("sketch/orchard",orchard,"Vegetables in the shade","II · 1850–1866",
        "The orchard and fences pass by. At a bend he sees rows of fruit trees sheltering vegetables and tall hemp in the furrows."),
      visit("sketch/fence",timber,"In through a gap","III · 2261–2277",
        "After looking back repeatedly, he sends the servants on and slips into the garden. A gooseberry bush gives him away. The map groups openings along one fence."),
      visit("sketch/poultry",poultry,"His imaginary nymph","III · 2279–2287, 2377–2383, 2434–2446",
        "Cherry trees and mixed crops feed the poultry. The Count invents a shortcut to breakfast and gradually realises that the girl is feeding geese."),
      visit("sketch/vault",timber,"Over the beds","III · 2454–2461",
        "Despite her directions to follow the path, he tramples across the vegetables and vaults back over the fence."),
      visit("sketch/road",highway,"Back to the public road","III · 2460–2469",
        "Crouching among weeds along a boundary strip, he reaches the highway to the yard and looks away from the garden."),
      visit("sketch/grove",grove,"Apparitions among the birches","III · 2469–2475, 2490–2504",
        "He runs toward pale figures moving through the grove. The guests have changed into dusters and straw hats to collect mushrooms."),
    ]),
    journey("Late for the bear hunt","#71422b","Books IV–V",
      "Trace the rider Robak sees from the tavern. The young hunter leaves the house too late to join the beaters and ends up on the exposed edge of the wood.",[
      visit("bear/mansion",mansion,"A knock at the shutter","IV · 3105–3119, 3143–3149",
        "Dogs, carts and horns fail to wake Thaddeus. A knock and a voice at the window finally stir him."),
      visit("bear/fence",timber,"An empty enclosure","IV · 3148–3155",
        "The hop leaves are moving. He leans on the nearby garden fence without going inside."),
      visit("bear/yard",yard,"Listening for the company","IV · 3161–3165",
        "In the deserted yard he cups his hands to his ears until the wind carries the sound of the horns."),
      visit("bear/stable",stable,"Already saddled","IV · 3167–3170",
        "He finds his horse ready and rides off with his gun toward the inns by the forest chapel."),
      visit("bear/inns",inns,"Opposite sides of the road","IV · 3172–3177, 3485–3490",
        "The old tavern belongs with the castle. The Judge built its rival opposite. Robak spots the rider on the highway and hurries after him."),
      visit("bear/edge",edge,"A gap in the line","IV · 3606–3619, 3622–3644, 3764–3783",
        "The bear turns toward the fields where few hunters remain. Thaddeus and the Count fire together. Gerwazy later credits Robak with the saving shot."),
      visit("bear/gate",gate,"Horses at the gate","V · 4177–4183",
        "The sound of returning hunters prompts Telimena to bring Zosia into the reception room."),
      visit("bear/meeting",mansion,"He recognises the girl","V · 4184–4194",
        "As they are introduced, Thaddeus recognises both the girl on the fence and the voice at the shutter."),
    ]),
    journey("Thaddeus and the ants","#934330","Book V",
      "The lovers meet again at the spring. Only Thaddeus’s route back by the highway is drawn. Telimena goes towards the garden.",[
      visit("ants/mansion",mansion,"A slammed door","V · 4210–4213",
        "Thaddeus kicks his chair away and bolts from the room. Only Telimena notices."),
      visit("ants/gate",gate,"Out of the house","V · 4215–4220",
        "He races through the gate. This time he has no horse and no quarry."),
      visit("ants/field",field,"Ditches and fences","V · 4215–4223",
        "He cuts straight into the field, vaulting fences without a path. The line gives no measured course."),
      visit("ants/spring",spring,"The interrupted quarrel","III · 2533–2545 and V · 4220–4230, 4245–4260",
        "On a wooded hillock a spring wells up under a rock. Ants have a path to the water. Helping Telimena dislodge them brings the two together again."),
      visit("ants/road",highway,"Separate returns","V · 4260–4270",
        "At the supper bell he takes the left detour. He suspects that a white figure on that side is the Count."),
      visit("ants/castle",castle,"A second supper","V · 4272–4278, 4580–4587",
        "Protazy has again moved supper into the old castle. He will cite the meal as proof of the Judge’s authority."),
    ]),
    journey("Protazy serves a summons","#7c5930","Book VI",
      "The fence and hemp of the Count’s estate offer an earlier refuge. They belong to a different garden from the one in which Protazy protests at night.",[
      visit("summons/mansion",mansion,"A deadline before sunset","VI · 4925–4938, 4945–4952",
        "The Judge summons the Count and Gerwazy over the brawl. Protazy hears the complaint and sets out on foot to serve it in person."),
      visit("summons/meadow",meadow,"A feigned search","VI · 5140–5148",
        "At the Count’s house he leaves the road and skirts the building through the meadow, pretending to look for stray cattle."),
      visit("summons/hemp",cover,"Under cover","VI · 5147–5162",
        "He jumps the fence and dives among the hemp stalks. The narrator explains their value to anyone trying to throw off pursuit."),
      visit("summons/porch",porch,"An empty house","VI · 5188–5200",
        "Protazy parts the stalks, looks through the windows and reads the summons on the porch. The one man to appear is Robak."),
    ]),
    journey("The Count’s advance party","#295260","Books VI–VIII",
      "News of the departure comes from the farmhouse. The Count takes his own mounted servants to the pond ahead of the allies heard at the bridge.",[
      visit("advance/house",porch,"Weapons left on the floor","VI · 5199–5212",
        "Robak inspects the abandoned arms. Two women at the farmhouse report that the Count has already left with his household on the road to Dobrzyn."),
      visit("advance/hamlet",dobrzyn,"Maciej’s yard","VII · 5940–5953",
        "Ten mounted servants follow the Count into the yard. The cheering men pour out of the house and Maciej bolts the door."),
      visit("advance/tavern",tavern,"Three casks","VII · 5955–5964, 5975–5979",
        "Gerwazy raises mead, brandy and beer from the tavern vault. He and the Count distribute arms before the party gallops down the long village street."),
      visit("advance/pond",pond,"A pause by the frogs","VIII · 6518–6539, 6544–6556, 6573–6584",
        "Thaddeus stands at the marshy pond. The Count listens to the frogs until the mill clatters. Streams from both ponds meet above the fall in the ravine."),
      visit("advance/yard",yard,"The prisoner arrives","VIII · 6581–6594, 6606–6614",
        "The Count’s men seize Thaddeus and rush into the yard. The Judge recognises the Count before he hears the cavalry at the bridge."),
      visit("advance/mansion",mansion,"Doors under guard","VIII · 6658–6664",
        "The Count orders the family locked in the mansion. The gentry who now surround the estate find no defenders to fight."),
    ]),
    journey("Rykov’s retreat","#455578","Book IX",
      "The officers lose control of the yard. The barn gives Rykov a first rallying point and the garden fence gives him a final defence.",[
      visit("line/mansion",mansion,"A negotiation over drinks","IX · 6890–6905, 7038–7056",
        "Rykov wants to settle the matter quietly. As the staff drink in the mansion, Robak arranges to send spirits outdoors as well."),
      visit("line/yard",yard,"The prisoners freed","IX · 7099–7108, 7121–7132",
        "Maciek drives soldiers outside. The two local factions now help one another. Freed men find weapons on Robak’s wagons and the fighting becomes hand to hand."),
      visit("line/barn",barn,"Too close to fire","IX · 7134–7140, 7252–7260",
        "At the fence beside the barn the captain struggles to rally his men. Eventually half a battalion is firing in turns."),
      visit("line/nettles",nettles,"The ambush","IX · 7278–7292, 7307–7323",
        "Rykov points to the mansion door. Bucket, hidden in nettles, and Buzzard fire into the advancing line and turn it back."),
      visit("line/fence",timber,"The triangle breaks","IX · 7325–7344, 7441–7471",
        "The fence backs the new formation as cavalry arrives from the castle. Robak shields the fallen Count. The Seneschal and Protazy help topple the cheese house onto the soldiers."),
    ]),
    journey("Gerwazy meets the man who saved him","#603d60","Books IX–X",
      "A prisoner in the castle becomes a pursuer in the yard. The story never explains exactly how he gets free.",[
      visit("warden/castle",castle,"Bound to his own sword","IX · 6816–6836",
        "The Warden wakes in the mirror room. His attempt to stretch and snap his bonds fails."),
      visit("warden/yard",yard,"Back in the fight","IX · 7198–7209, 7473–7482",
        "Gerwazy next appears fighting near Baptist. Later Robak trips him just as the soldiers fire. The Warden springs up and pursues them across the yard."),
      visit("warden/shed",shed,"Out of sight","IX · 7481–7486",
        "The soldiers run into an open shed. The men outside hear the blows. Only the Warden comes out."),
      visit("warden/mansion",mansion,"A private conference","X · 7610–7622, 7952–7969, 8281–8289, 8394–8404",
        "The storm cuts the roads and destroys the river bridges. Summoned to the Judge’s room, the Warden eventually hears Robak name himself as Jacek. He answers with his long-suppressed memory of the Pantler’s gesture."),
    ]),
    journey("The soldiers and the guests","#82502a","Books XI–XII · 1812",
      "After the winter gap, follow the public gatherings. The camp and the banquet belong to the next spring. No march across the Niemen is traced.",[
      visit("spring/road",highway,"The advance from the Niemen","XI · 8481–8486, 8525–8531",
        "Cavalry comes down from the hills into the meadows. Soplicowo lies near the highway. News about the extent of the occupation gives no exact position for the estate."),
      visit("spring/camp",camp,"A halt at Soplicowo","XI · 8533–8544",
        "The narrator places forty thousand men at Soplicowo. The nearby town holds the Prince’s staff. The mansion and the castle both provide quarters."),
      visit("spring/chapel",chapel,"The crowd spills outdoors","XI · 8630–8646",
        "Soldiers join the people for worship. The chapel is too small, so the congregation kneels on the grass."),
      visit("spring/grave",grave,"The cross on the grave","XI · 8652–8664, 8694–8721",
        "The Marshal restores Jacek’s honour in front of the church and hangs the decoration on his grave. The Judge invites the gathering to the feast."),
      visit("spring/castle",castle,"Seating the officers","XI · 8984–8995 and XII · 9090–9101",
        "The betrothed couple enters the castle hall. The Seneschal sets the generals beside the Chamberlain according to rank."),
      visit("spring/yard",hallYard,"The other table","XII · 9103–9107, 9555–9563, 9670–9681",
        "The guests come outside to the villagers’ banquet. The parish priest announces the young couple’s decision and the villagers give the first toast.",["villagers","The toast outside the castle"]),
    ]),
    journey("Sophia brings a sheaf","#476c3a","Books XI–XII · 1812",
      "Two gatherings, two sheaves. Sophia tells Thaddeus why she longed for home and later agrees to live there on a smaller income.",[
      visit("flowers/chapel",chapel,"At the altar","XI · 8645–8650, 8990–8994",
        "Sophia’s first offering of spring greenery is for the Virgin. Later the narrator identifies the costume she wore that morning."),
      visit("flowers/poppies",poppies,"The garden conversation","XI · 8723–8731, 8862–8885",
        "The old adversaries watch the lovers among the poppies. Sophia tells Thaddeus how often she thought of their first meeting during the winter in Wilno."),
      visit("flowers/room",mansion,"Back to the same room","XI · 8873–8886",
        "The pair return from the garden to the room where Thaddeus used to sleep as a boy. It is the room Sophia says she missed."),
      visit("flowers/hall",castle,"A fresh sheaf","XI · 8984–8997",
        "Escorted by the Judge, Sophia enters with Thaddeus. This time the grasses and flowers go to the guests."),
      visit("flowers/table",hallYard,"Serving the villagers","XII · 9103–9107, 9561–9595",
        "The couple serve at the villagers’ table. When Thaddeus asks whether she can bear the lost income if they give up land, Sophia recalls her own dependence on the Soplicas.",["sophia","The heiress gives her answer"]),
    ]),
  ];

  // Repeated silhouettes stand for ranks of crops, never a plant count.
  function cabbages([x,y]) {
    const cabbage = group(shape(ring(0,-20,20,20,16),"interior","#b4b869"),
      [-1,1].map(side=>shape([[0,0],[side*28,-4],[side*35,-18],[side*31,-30],[side*16,-24],[0,-4]],"interior",olive)),
      line(arc(-4,-23,10,10,175,340),1.3));
    return times(5,i=>place(cabbage,x-125+i*61,y-24-Math.sin(i)*8,{scale:i%2?.86:1.15}));
  }
  function stalks([x,y]) {
    return times(13,i=>{
      const cx=x-127+i*21, base=y-29, h=112+43*Math.cos(i*2.7);
      const crown=[[-3,0],[-30,-49],[-6,-27],[-21,-82],[-4,-56],[0,-h],[5,-59],[16,-69],[7,-28],[23,-48],[4,0]];
      return group(shape(crown.map(([dx,dy])=>[cx+dx,base+dy]),"interior",i%3?green:olive),
        line([[cx,base],[cx,base-h*.7]],.8,"wall",1.5));
    });
  }
  function hopPoles([x,y]) {
    return times(6,i=>{
      const base=y-24, cx=x-135+i*53, h=141+(i%3)*22;
      const vine=times(30,j=>[cx+8*Math.sin(j*.62),base-h*j/30]);
      return group(shape(box(cx-3,base-h-14,6,h+16),"roof",oak),line(vine,2.3),
        times(5,j=>{
          const [a,b]=vine[4+j*5], side=j%2?1:-1;
          return shape([[a,b],[a+side*10,b-9],[a+side*20,b-4],[a+side*25,b+18],[a+side*5,b+12]],"interior",i%2?green:olive);
        }));
    });
  }
  function beams([x,y]) {
    const posts = times(12,i=>{
      const cx=x-157+i*25;
      return shape([[cx,y+87],[cx,y-13],[cx+6,y-24],[cx+11,y-13],[cx+11,y+87]],"masonry","#c5a673");
    });
    return group([16,64].map(d=>shape(box(x-167,y+d,306,9),"roof",oak)),posts,
      times(4,i=>{
        const left=x-74-i*10, base=y+8+i*20, width=136+18*i;
        return group(shape(box(left,base,width,19),"roof",oak),shape(box(left,base,19,19),"masonry","#dcc294"),
          line([[left+25,base+6],[left+width-4,base+8]],1));
      }));
  }
  const [mx,my]=drawing.mansion, [kx,ky]=drawing.kitchen, [yx,yy]=drawing.yard;
  const [tx,ty]=drawing.timber, [hx,hy]=drawing.hemp;
  const actor = (x,y,pose,flip=false) => F.person(x,y,{scale:6.8,pose,flip,dress:"coat",tint:"#2e6561",hat:"brim",hatTint:"#fffdf0"});
  const manor = group(
    [mx-295,mx-258,mx-54].map((x,i)=>F.tree(x,my,{kind:"poplar",scale:2.22+i%2*.12,tint:green,seed:i+7})),
    B.house(mx-157,my,{scale:3.6,w:54,floor:20,pitch:14,roofs:"hip",tint:"#fff6d8",lit:false}),
    line([[mx-314,my],[mx-5,my]],2.5));
  const kitchenScene = group(
    F.hearth(kx+169,ky,{scale:6.2,lit:false}),F.dog(kx+63,ky,{scale:4.5}),F.dog(kx+270,ky,{scale:4.5,flip:true}),
    line([[kx+6,ky],[kx+329,ky]],2.5));
  const confrontation=group(
    F.person(yx-79,yy-9,{scale:6.8,pose:"point",dress:"coat",tint:red,hat:"cap"}),
    actor(yx+63,yy-9,"stand",true),
    shape([[yx-42,yy-98],[yx+36,yy-91],[yx+53,yy-87],[yx+35,yy-85],[yx-42,yy-92]],"metal","#bec7c8"),
    line([[yx-39,yy-106],[yx-41,yy-86]],3.5),
    line([[yx-116,yy-8],[yx+106,yy-8]],2));
  const whiteHat = place(group(shape([[-20,0],[-16,-33],[15,-33],[21,0]],"interior","#fffef1"),
    shape(ring(0,0,42,7,24),"interior","#fffef1")),hx,hy-201,{turn:-12});
  const farm=place(group(manor,kitchenScene,confrontation,beams(drawing.timber),actor(tx-40,ty,"run"),
    cabbages(drawing.cabbage),stalks(drawing.hemp),whiteHat,hopPoles(drawing.hops)),dx,dy,{scale});

  // The two outlets meet above the fall (VIII, 6544–6579). The course
  // across the lower margin and the placement of the river bridge are estimates.
  const dark=[[50,642],[65,602],[112,584],[161,589],[181,602],[160,636],[181,674],[149,704],[111,694],[89,666]],
    clear=[[240,623],[267,594],[298,601],[317,634],[306,684],[275,708],[250,701],[231,674],[244,653]];
  const stream=[[190,753],[226,796],[303,810],[367,847],[478,860],[565,839],[664,838],[772,828],
    [874,847],[1004,817],[1114,825],[1232,796],[1316,811],[1400,794]];
  const land={
    lakes:[dark,clear],
    rivers:[
      [[129,674],[142,695],[164,703],[166,735],[190,753]],
      [[267,672],[256,709],[224,716],[215,736],[190,753]],
      stream,
      [[778,82],[792,109],[850,137],[892,128],[911,153],[927,171]],
    ],
    hills:[
      [[298,469],[362,489],[431,499],[491,496],[567,479]],
      [[647,141],[697,109],[738,95],[814,91],[875,105]],
      [[401,57],[449,44],[482,39],[527,42],[550,47],[595,49]],
    ],
    marshes:[
      [[29,589],[57,554],[121,559],[177,582],[189,611],[165,648],[196,697],[161,724],[104,713],[90,693],[48,690]],
      [[872,798],[958,750],[1024,773],[1089,751],[1178,742],[1260,753],[1250,789],[1144,818],[1027,805],[966,831]],
    ],
    forests:[
      [[384,27],[563,21],[622,45],[711,31],[841,40],[948,21],[1089,25],[1072,105],[1017,146],
        [948,132],[917,188],[832,214],[790,211],[762,169],[705,180],[671,133],[577,155],[509,127],[474,161],[400,108],[378,127]],
      [[415,894],[493,881],[594,875],[737,884],[834,899],[979,852],[1046,877],[1160,867],[1303,857],
        [1378,859],[1376,911],[1210,933],[1083,916],[961,935],[833,914],[706,940],[537,917],[478,927]],
    ],
    roads:[
      {kind:"highway",name:"Highway to the yard",points:[[334,0],[357,74],[390,136],[399,201],[445,255],[472,291],[550,305],[625,297],[684,346],[753,451]]},
      {kind:"track",name:"Road to the wood",points:[[625,297],[716,271],[810,201],[943,184],[993,101]]},
      {kind:"lane",name:"The castle approach",points:[[625,297],[767,259],[989,243],[1090,220],[1170,186]]},
      {kind:"road",name:"Road to Dobrzyn",points:[[472,291],[365,267],[292,278],[211,268],[108,264],[102,308],[143,334],[122,382]]},
      {kind:"street",name:"The long street",points:[[122,382],[144,412],[116,465],[107,501],[56,534],[0,541]]},
      {kind:"track",name:"The garden path",points:[[625,297],[529,309],[414,334],[330,375],[291,472],[348,533],[446,587]]},
      {kind:"lane",name:"Across the river",points:[[676,959],[641,905],[664,838],[611,800],[462,761],[359,723],[318,606],[321,542],[460,511],[635,497],[753,451]]},
    ],
  };
  const mill=group(B.house(175,762,{scale:1.18,w:41,floor:22,pitch:18,roofTint:"#738149"}),
    shape(ring(201,753,17,17,20),"interior","#b78845"),
    times(6,i=>line(arc(201,753,15,15,i*30,i*30+180,1),1.4)),shape(ring(201,753,4),"metal",oak));
  const manorRoad=group(B.house(108,264,{scale:1.5,w:43,pitch:14}),
    B.hut(80,380,{scale:1.16}),B.house(122,382,{scale:1.1,w:36,pitch:13}),B.hut(167,383,{scale:1.25}),
    B.hut(116,465,{scale:1.44,w:38}),B.hut(370,216,{scale:1.26}),B.house(438,216,{scale:1.05}),
    B.hut(368,325,{scale:1.23,w:40}),B.hut(932,297,{scale:1.52,w:45}),B.hut(940,506),
    times(3,i=>F.tree(264+i*25,472,{kind:"oak",tint:green,scale:1+i*.15,seed:i+16})));
  const springCamp=group(
    times(4,i=>B.tent(1220+i*24,399,{scale:.88,stripe:i%2?red:green})),
    times(3,i=>B.tent(1224+i*36,427,{scale:1.12,flag:red})),
    B.church(1285,616,{scale:.83}),line([[1260,719],[1260,679]],4),line([[1248,692],[1272,692]],4),
    shape([[1257,692],[1264,693],[1268,707],[1262,704],[1259,709]],"interior",red));
  // The lattice and its single post stand over the garden fence where
  // the Seneschal and Protazy dislodge the cheese house in IX, 7441–7467.
  const cheese=group(shape([[335,583],[342,583],[338,540],[331,540]],"roof",oak),
    line([[323,583],[336,549],[356,583]],2),
    shape(box(302,519,68,29),"interior","#f8e2ac"),
    times(5,i=>shape(ring(311+i*12,534,5,6,9),"masonry","#fffee9")),
    times(5,i=>line([[304+i*11,547],[321+i*11,519]],1)),
    times(5,i=>line([[304+i*11,519],[321+i*11,547]],1)),
    shape([[294,518],[330,501],[377,518]],"roof",oak));
  const scene=group(cheese,B.castle(1170,186,{scale:1.17,flag:false}),springCamp,manorRoad,mill,
    B.bridge(664,848,{scale:.67,arches:2}),farm,tracks);
  return { ...common,id:companion+"-land",name:"Over the garden fence",anchors,scene,land,passages,
    episodes:{
      I:"The low hill beside the brook, the homecoming and the supper moved to the castle.",
      II:"The Count leaves the chase for the castle and passes the orchard.",
      III:"The poultry garden, the highway, the mushroom hunt and the spring.",
      IV:"The inns and the bear at the forest edge.",
      V:"The encounter on the hillock and the second supper.",
      VI:"Protazy goes to the Count’s house and Robak learns of the departure.",
      VII:"The gathering at Maciej’s and the ride out of Dobrzyn.",
      VIII:"The two ponds, the mill and the divided assault on the farm.",
      IX:"The yard, the barn, the cheese house and Gerwazy’s pursuit.",
      X:"The flooded roads and the confession in the Judge’s room.",
      XI:"The army camp, the churchyard and the garden conversation.",
      XII:"The two tables and the proclamation outside the castle.",
    },
    note:"Soplicowo and its neighbours in 1811 and 1812. In the enlarged farmyard the gold arrow follows the raiders to the kitchen and the red arrows follow Protazy into the hops. The white hat gives him away. Select a journey for the other paths. The two ponds drain together into the ravine. Positions, roads, field edges and buildings are imagined. The camp belongs to the following spring.",
    geography:{chart:"land",allEstimated:true,climate:"none",cartouche:[191,55],symbolScale:.78,
      boundaries:[
        [[981,167],[1035,192],[1031,227],[1058,278],[1116,308]],
        [[253,410],[234,463],[252,525],[273,564],[319,598]],
      ]},
    places:{settlements,regions:{
      "Dobrzyn and the Count’s house":[20,67,343,476],
      "Hunts and courtship":[302,19,1052,321],
      "Soplicowo and the garden":[299,272,893,485],
      "Ponds and the mill":[21,524,450,346],
      "The gatherings of 1812":[1029,41,346,719],
    },titles:{
      "The great forest":[591,89,0,19,"forest"],
      "Soplicowo":[726,307,0,22,"region"],
      "Gerwazy":[701,352,0,15,"plain"],
      "Protazy":[804,352,0,15,"plain"],
      "Cheese house":[257,582,0,15,"plain"],
      "The white hat":[922,553,0,16,"plain"],
      "“I protest”":[1083,525,0,23,"warning"],
      "Dark pond":[106,636,0,16,"river"],
      "Clear pond":[274,658,0,16,"river"],
      "Mill":[151,787,0,17,"plain"],
      "The ravine":[302,846,20,18,"plain"],
      "The stream bed":[862,808,0,19,"river"],
      "Swamps":[1125,786,-6,18,"marsh"],
      "Alders":[960,891,0,23,"forest"],
    }},
    books:books("Books I–XII. The yard joins scenes from different days at the same locations. The garden fence is shown as a single landmark for the kitchen garden, the night escape and the battle. The low rise in I · 641, the spring on the hillock in III · 2533–2543 and the wooded hills evoked in I · 634 provide the relief. Dashed boundaries mark where the Judge’s field meets the castle (II · 1811) and the strip beside the garden (III · 2460–2463). The foray produces no settled title. The journey to the Grand Duchy proposed in X · 7736–7755 lies outside this local view.",routes)};
}
write(garden());
