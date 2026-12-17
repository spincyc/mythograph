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
    "Gerwazy advises Sophia and Thaddeus to give the villagers their own coats of arms. He says he could then recognise a villager as his equal. We never hear the Diet confirm his plan.",
    { shape:"box", size:27, tint:"gold", line:"dashed", weight:2 });
  card("priest", 917, 479, 366, "The priest proclaims", "He climbs the table to be heard", "XII · 9653–9673",
    "After Protazy reads a long poem in praise of the couple, the Judge has the parish priest climb on the table. The priest tells the villagers what Thaddeus has decided.");
  tie("counsel","sophia","Who can consent?", "XII · 9565–9595",
    "He gives her the decision because she has a claim to the land. She answers as his bride.", "teal");
  tie("sophia","arms","A separate proposal", arms,
    "As Zosia finishes, Gerwazy approaches with his own condition for equality. He would add noble arms.", "gold", { line:"dashed" });
  tie("sophia","priest","From a whisper to the crowd", "XII · 9561–9569, 9587–9595, 9670–9673",
    "Thaddeus consults Sophia in private. Once she agrees, the priest carries his decision to the people at their banquet.", "teal");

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
    note:"Read down each yard. The proclamation on the left breaks off at the fence. The right branch in dashes follows Gerwazy’s advice to give the villagers noble arms. Follow the dots from the list of possessions to the first toast, then listen for Thaddeus’s reply. The pitchers stand for the passing of mead in Book XII.",
    geography:{chart:"diagram",archetype:"board",cartouche:[700,100],subtitle:"Who speaks for the villagers?",spec},
    books:books("Books VIII and XII. Gerwazy demands a proclamation for the Count. The priest later announces the couple’s decision at a different gathering. Neither scene supplies a deed transferring the land.") };
}

function write(sheet) {
  const dir = process.argv[2] || path.join("data",sheet.id);
  if (path.basename(dir) !== sheet.id) return;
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
  const rows = [222,426,635];
  const t = tree({ rows, left:79, right:1321, gap:82, couple:60 });
  const person = (id,row,name,epithet,house,where,note,more) => t.person(id,row,name,epithet,{
    w:row===2?194:146, h:row===2?73:53, size:18, major:row===2, solid:row===2, house, ...cite(where,note), ...more,
  });
  // Edges and unions only accept note for citations. The single source
  // used here is also attached to every selectable endpoint.
  const tie = (a,b,kind,label,where,note,via) =>
    t.link(a,b,kind,{label,pinLabel:true,note:"Noyes · "+where+" · "+note,via});

  person("protazy",0,"Protazy","Apparitor",undefined,"V · 4580–4587 and VIII · 6696–6704",
    "He cites the Judge’s dinner in the castle as proof of possession. When asked to proclaim the Count’s possession, he objects to the hour and the threats.");
  person("pantler",0,"The Pantler","Lord of the castle","horeszko","II · 1775–1805 and X · 8253–8264, 8394–8404",
    "The Pantler dies on the balcony. Gerwazy points to Jacek as the shooter. Only much later does he say what he thought the dying man meant by tracing a cross.");
  person("gerwazy",0,"Gerwazy","Warden",undefined,"II · 1775–1805, VII · 5890–5894 and XII · 9634–9647",
    "Gerwazy vows revenge on the Soplicas and fights for the Count. At the feast he tells Sophia that he has guarded the Pantler’s treasure for her.");
  person("count",0,"The Count","Distant relative",undefined,"I · 849–867 and VI · 5011–5019",
    "The Count wants the castle. He belongs to the extended Horeszko family, though the Judge scoffs at the distance of the connection. The poem gives no exact line of descent here.");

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
  person("telimena",1,"Telimena","Zosia’s guardian",undefined,"III · 2641–2652, 2661–2668",
    "The Judge outlines his brother’s marriage plan. Telimena insists that only she controls her ward’s hand, although Jacek has paid for Zosia’s education.");

  person("thaddeus",2,"Thaddeus","Asks for her consent","soplica",grant,
    "Thaddeus recognises Sophia’s claim to many villages. He asks her to agree that the villagers be free and own the land they work.", {aliases:["Tadeusz"]});
  person("sophia",2,"Sophia","Zosia · the heiress","horeszko","XII · 9565–9595, 9637–9643",
    "Thaddeus calls her Sophia and the narrator calls her Zosia. She remembers her poverty and the kindness of the Soplicas who raised her. She agrees to give up income by freeing the villagers.", {aliases:["Zosia","Zofia"]});

  t.marry("mother","jacek",["thaddeus"], {note:"Noyes · X · 8157–8174 · Jacek names his wife as the mother of Thaddeus."});
  t.marry("eva","wojewoda",["sophia"], {note:"Noyes · "+parents+" · Jacek describes Eva’s marriage, exile and surviving daughter."});
  tie("protazy","judge","bond","Defends","V · 4580–4587","Protazy invokes the Judge’s authority over the castle.");
  tie("gerwazy","pantler","bond","Served","II · 1775–1805","The Warden takes up his lord’s cause.");
  tie("gerwazy","count","bond","Backs","VII · 5890–5894","He calls the Count the heir.");
  tie("pantler","eva","parent","Father",parents,"The Pantler’s daughter is Zosia’s mother.");
  tie("judge","jacek","kin","Brothers",dowry,"The Judge offers his fortune and says Jacek will supply the dowry.",[[260,320],[586,320]]);
  tie("jacek","eva","bond","Loved","X · 8034–8042, 8157–8167","Jacek remembers his love for Eva. Each married someone else.");
  tie("jacek","sophia","bond","Paid for her care",restitution,"Jacek intends to restore the lands through the match.");
  tie("telimena","sophia","foster","Guardian",dowry,"The Judge calls Zosia Telimena’s ward.");
  tie("thaddeus","sophia","bond","Betrothed","XII · 9555–9569, 9587–9595, 9692–9695",
    "The couple celebrate their engagement. They speak of marriage in the future.");
  const { nodes, edges, unions, crossings } = t.layout();
  if (crossings.length) throw Error(crossings.join("\n"));
  const text = (x,y,text,size,italic=false) => ({at:[x,y],text,size,italic});
  const stroke = (pts,weight=2,fill) => ({path:"M"+rounded(pts).map(p=>p.join(" ")).join(" L"),weight,stroke:"trim",fill});
  const vignette = (name,where,note,...marks) => ({name,...cite(where,note),marks});
  // Parallel furrows, left and right, under the couple who propose to
  // part with the land. The lines are ornamental, without acreage.
  function furrows(side) {
    const point = (d,y) => [700+side*d,y];
    return K.times(12,i => stroke([point(300+i*13,784),point(353+i*27,868)],i%3===0?3:1));
  }
  const vignettes = [
    vignette("Two advocates","V · 4580–4594 and XI · 8733–8751",
      "Gerwazy hurls his keys at Protazy in the castle. Later they drink mead together as Protazy recalls suits ended by marriage.",
      text(407,180,"Two advocates",26),text(407,216,"Protazy defends the Judge.",20,true),
      text(407,242,"Gerwazy speaks for the Count.",20,true)),
    vignette("The proposed match","III · 2641–2652 and VI · 5000–5009",
      "The Judge discusses the dowry. Robak describes how the marriage would restore land to the heiress.",
      text(221,592,"The brothers’ plan",26),text(221,625,"A match would return",21,true),text(221,652,"land to the heiress.",21,true)),
    vignette("Zosia’s answer",assent,"She loves country life and has no fear of managing the household.",
      text(1179,592,"The heiress agrees",26),text(1179,625,"Zosia would gladly",21,true),text(1179,652,"live on less.",21,true)),
    vignette("A different gift","XII · 9565–9595, 9670–9686",
      "The betrothed couple promise the villagers freedom and land. The feast records a public declaration and the answering toasts. The drawing suggests the tilled land in their conversation.",
      ...furrows(-1),...furrows(1),text(700,773,"Whose land?",37),
      text(700,818,"The couple promise it to the villagers",27,true),
      text(700,853,"whose work sustains them.",27,true)),
  ];
  return { ...common,id:companion+"-kin",name:"The heiress at Soplicowo",
    note:"Follow Eva’s daughter down to the betrothal. The Soplicas who received part of the Horeszko estate also raised its heiress. Robak sees a match as a way of restoring land. Sophia and Thaddeus choose a different destination for it. The top row includes the two advocates alongside the Pantler and the Count.",
    geography:{chart:"genealogy",cartouche:[700,62],subtitle:"Two families and a betrothal",
      houses:[{id:"soplica",name:"Soplica",color:"#934330"},{id:"horeszko",name:"Horeszko",color:"#225d60"}],
      nodes,edges,unions,vignettes},
    books:books("Selected ties in Books I–XII. The advocates stand beside the people whose claims they take up. Jacek’s support and Telimena’s guardianship are distinct from descent. Book XII celebrates a betrothal.") };
}
write(family());

// The yard is schematic. Keep the gentry's errand and the Apparitor's
// escape on separate paths. No part of the latter extends into the water.
function garden() {
  const { shape, group, place, ribbon, arrow, line, times, smooth, box, ring, arc } = K;
  const gold="#b78431", red="#a63823", olive="#76803a", green="#405e3a", oak="#a17548";
  const anchors = {
    mansion:[364,338], kitchen:[1036,300], yard:[700,351], timber:[220,564],
    cabbage:[495,728], hemp:[829,684], hops:[1192,718],
  };
  const settlements = {}, passages = [], tracks = [];
  const stop = (key,name,offset) => {
    settlements[name] = { at:anchors[key],kind:"illustrated",major:true,offset };
    return name;
  };
  const mansion=stop("mansion","The mansion",[-92,58]), kitchen=stop("kitchen","Farmhouse kitchen",[78,58]);
  const yard=stop("yard","The yard",[0,38]), timber=stop("timber","Garden fence",[-62,151]);
  const cabbage=stop("cabbage","Cabbage patch",[0,48]), hemp=stop("hemp","Dark hemp",[0,65]);
  const hops=stop("hops","Hop patch",[0,46]);
  const passage = (from,to,via,tint=red) => {
    passages.push({from,to,directed:true,via});
    const pts=[settlements[from].at,...via,settlements[to].at];
    tracks.push(shape(arrow(pts,{tail:6,neck:10,head:24,length:28}),"roof",tint));
  };
  passage(mansion,kitchen,[[476,184],[700,138],[924,184]],gold);
  passage(yard,timber,[[537,406],[389,428],[280,475]]);
  passage(timber,cabbage,[[311,575],[343,693],[389,725]]);
  passage(cabbage,hemp,[[647,722],[734,686]]);
  passage(hemp,hops,[[957,707],[1071,728]]);

  const visit = (id,place,label,loc,note,item) => ({id,place,label,...cite(loc,note),
    ...(item && {links:[{label:item[1],hash:"#pan-tadeusz?item="+item[0]}]})});
  const route = (name,tint,note,visits) => ({name,tint,note,time:"Book VIII",major:true,refs:[0],stops:visits.map(v=>v.place),visits});
  const routes = [
    route("The hungry gentry",gold,"VIII · 6659–6677. Once the Count has taken the family prisoner, the gentry find the doors guarded. The smell of supper ends their search for a fight.",[
      visit("raid/mansion",mansion,"The doors are guarded","I · 641–654 and VIII · 6659–6666",
        "Book I opens with a white mansion among poplars and the gate open to all. In VIII the Count confines the Soplicas inside and posts guards at the doors."),
      visit("raid/kitchen",kitchen,"The raiders want food","VIII · 6665–6677",
        "Barred from the mansion, the gentry rush to the farmhouse. At the kitchen they find pots, a dying fire and dogs gnawing scraps. Their cries for food and drink set off a scramble for provisions."),
    ]),
    route("Protazy escapes",red,"VIII · 6679–6722. The Warden wants a proclamation the whole company can hear. The official climbs the beams to carry his voice farther and disappears.",[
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
  const [mx,my]=anchors.mansion, [kx,ky]=anchors.kitchen, [yx,yy]=anchors.yard;
  const [tx,ty]=anchors.timber, [hx,hy]=anchors.hemp;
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
  const stream = smooth([[39,855],[246,869],[466,847],[708,874],[927,851],[1183,857],[1361,842]],22);
  const banks = group(shape(ribbon(stream,25,54),"water","#6c9792","wave"),
    times(9,i=>line([[1000+i*39,830],[990+i*39,807],[1000+i*39,830],[1006+i*39,803],[1002+i*39,827],[1013+i*39,812]],1.4)));
  const scene=group(manor,kitchenScene,confrontation,beams(anchors.timber),actor(tx-40,ty,"run"),
    cabbages(anchors.cabbage),stalks(anchors.hemp),whiteHat,hopPoles(anchors.hops),banks,tracks);
  return { ...common,id:companion+"-land",name:"Over the garden fence",anchors,scene,land:{},passages,
    note:"Soplicowo in Book VIII. The high arc follows the hungry gentry to the kitchen. Follow Protazy from the yard to the fence and through the vegetable beds. The white hat is all that can be seen above the hemp. The drawing repeats the official to show movement. The buildings, plants and stream suggest the scene. Positions, sizes and bends are imagined.",
    geography:{chart:"land",allEstimated:true,climate:"none",cartouche:[215,65]},
    places:{settlements,titles:{
      "Soplicowo at night":[700,65,0,29,"region"],
      "The gentry turn aside":[700,108,0,21,"plain"],
      "Book VIII · The foray":[1170,72,0,22,"plain"],
      "Gerwazy":[616,205,0,21,"plain"],
      "Protazy":[784,205,0,21,"plain"],
      "The white hat":[944,463,0,23,"plain"],
      "“I protest”":[1192,460,0,29,"warning"],
      "The stream bed":[688,922,0,22,"river"],
    }},
    books:books("Book VIII, lines 6659–6726, with details of the mansion and garden from I and II. Two separate paths show the order of movement on the estate. The paths have no measured scale. The escape stops among the hops. Nothing here places the Count in legal possession.",routes)};
}
write(garden());
