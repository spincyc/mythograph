// node tools/generators/parallel-lives.js [data/parallel-lives[-VIEW]]
// L counts lines (including blanks and header) in the Clough text, Gutenberg
// 674. The checked index records its hash and includes the trailing blanks.
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { writeJSON, writeSheet } = require("../kit/write");
const { tree } = require("../kit/tree");
const { group, shape, box, line, ring, times, smooth } = require("../kit/shapes");
const { person, sack, tree: oak } = require("../kit/figures");
const { tent } = require("../kit/buildings");
const { flat, shores, streams } = require("../kit/map");
const { fitProjection } = require("../fit-projection");
const { compile } = require("../data");
const { plateLimit, renderThumbSVG } = require("../build");
const { readingIndex, anchors: passages, pairs, source } = require("../../research/expansion-v5/parallel-lives.json");
const companion = "parallel-lives", title = "Parallel Lives";
const plate = require("../../data/plates/history.json")[companion];
const main = source.url, criticism = plate.sources.find(([credit]) => credit.startsWith("Oliver"))[1];
const at = (locator, note, refs = [0]) => ({ locator, note, refs });
const books = (limits, routes = [], sources = [main]) => [{ title, limits, sources, routes }];
const section = id => readingIndex.find(row => row.id === id);
const lines = ({lines}) => "L" + lines.join("–");
const heading = row => row.heading.toLowerCase().replace(/\b(?!of\b|with\b|and\b|the\b)[a-z]/g, ch => ch.toUpperCase());
const life = id => heading(section(id));
const cite = id => {
  const row = passages.find(p => p.id === id);
  return life(row.unit) + " · " + lines(row);
};
const pathOf = points => "M" + points.map(p => p.map(v => Math.round(10*v)/10).join(" ")).join("L");

// The flocks belong to Romulus alone. Each bird has a distinct pair of
// outstretched wings. The two counts come from the rivals' reported signs.
function flight(x, count) {
  return times(count, i => {
    const col = i % 6, y = (i < 6 ? 69 : 102) - 15 * Math.sin(col * Math.PI / 5);
    return { mark: "shape", at: [x + (col - 2.5) * 58 + (i < 6 ? -6 : 6), y],
      path: "M-23 -6Q-10 -8 -2 -1L0 -4L3 -4L2 -1Q11 -9 23 -6L19 -4L23 -4L16 -2L19 -1Q7 0 2 3L4 8L-4 8L-2 3Q-9 0 -18 -1L-15 -2L-23 -4L-18 -4Z",
      weight: 1.8, fill: "gold", tint: "ink" };
  });
}

// Facing profiles for Plutarch's analogy with portrait painting. The stamp
// and beaded rims are decorative. Neither portrait reproduces an antiquity.
function profile(x, flip) {
  const tint = flip ? "teal" : "red";
  const mark = (path, weight, fill) => ({ mark: "shape", at: [x, 406], path, flip, tint, weight, fill });
  const rim = r => pathOf(ring(0, 0, r, r, 72)) + "Z";
  const beads = times(40, i => {
    const a = i * Math.PI / 20;
    return pathOf([64, 67].map(r => [Math.round(r*Math.cos(a)), Math.round(r*Math.sin(a))]));
  }).join("");
  const brow = flip ?
    "M-28 -3C-40 -39 -13 -55 14 -43L25 -33L26 -21L22 -18L35 -2L25 0L28 6L25 9L27 12L24 14Q27 25 18 24L7 22L10 33L29 44Q-6 66 -38 37Q-19 31 -19 14Z" :
    "M-27 -22Q-7 -54 26 -32L28 -19L38 -5L29 -4L31 1L27 4L30 7L27 10Q27 21 17 20L7 18L6 30L30 43Q-4 66 -39 36L-21 23L-22 7Z";
  const hair = flip ?
    "M-27 3Q-34 -35 -10 -41Q-23 -29 -20 -18L-12 -24L-14 -14L-9 -18L-10 0L-21 9Z" :
    "M-23 15Q-42 23 -32 3Q-49 0 -37 -8Q-51 -22 -33 -25Q-41 -42 -22 -38Q-22 -54 -9 -44Q-3 -62 9 -47Q20 -56 22 -44Q42 -42 25 -29Q10 -42 10 -28Q-5 -36 1 -22Q-14 -21 -7 -9Q-20 -10 -13 4Q-13 19 -23 15Z";
  const detail = flip ?
    "M-26 -6L-26 -21M-7 -20Q9 -32 22 -27M0 -22L14 -25M21 -17L12 -14L20 -13M19 -15L18 -14M21 0L16 6M26 8L19 7M8 21L-1 16" :
    "M-29 -19Q-32 -30 -16 -27Q-11 -25 -9 -31M-17 -33Q-7 -43 0 -39M-30 0Q-35 -10 -22 -13M6 -17Q15 -21 24 -17M23 -14L14 -12L21 -10M21 -14L20 -11M30 3L21 4M7 18L-1 14";
  return [mark(rim(70), 3, "gold"), mark(beads, 2.6), mark(rim(61), 1.2, "paper"),
    mark(brow, 2.5, tint), mark(hair, 2.2, "gold"), mark(detail, 2),
    mark("M-8 -7C-24 -15 -13 11 -6 4L-4 -2L-10 -4M-22 28Q-8 41 17 38M-29 33Q-12 48 12 45", 2)];
}

function board() {
  const spec = [];
  const rule = (points, weight = 1, tint = "ink", line = "solid") =>
    spec.push({ mark: "rule", points, weight, tint, line });
  const text = (x, y, text, size = 18, style = "caption", tint) =>
    spec.push({ mark: "text", at: [x,y], text, style, size, tint });
  const card = (id, box, title, size, source, extra) =>
    spec.push({ mark: "card", id, box, title, size, shape: "plain", ...source, ...extra });

  spec.push(...flight(253, 6), ...flight(1147, 12));
  card("remus", [58,90,390,44], "Remus sees six vultures", 23, at("Romulus · L1481–1496",
    "The brothers ask the birds to decide where Rome should stand. Plutarch reports six vultures for Remus. His account of their feeding on carrion leaves the species open."));
  card("romulus-sign", [952,112,390,44], "When does Romulus see twelve?", 23, at("Romulus · L1481–1491",
    "One account gives Romulus twice as many birds. In another, he pretends to see twelve and only sees them when Remus comes over."));
  for (const [x, name] of [[245,"First Life"],[695,"Second Life"],[1158,"Closing comparison"]])
    text(x, 192, name, 15, "heading");
  const themes = {
    founders: ["A city comes together", "A blow at the ditch", "Romulus with Theseus", "Choice or necessity?",
      "Plutarch turns from fable to two founders. Theseus gathers the people of Attica. A question to carry into Romulus is how much each man could choose.",
      "Who strikes Remus? Plutarch gives two names, Romulus and Celer. The opening of the comparison returns to danger faced by both brothers.",
      "The heading reverses the Lives. Theseus could have stayed at Troezen or sailed safely to Athens. Romulus has to escape Amulius."],
    speech: ["A late start in Latin", "A head on display", "Demosthenes and Cicero", "How do they use a joke?",
      "Plutarch came late to reading Latin. He will judge the statesmen by their conduct and declines to rank their speeches. Listen for what he still allows himself to compare.",
      "Antony orders the head and hands displayed at the place where Cicero spoke. In the next section Plutarch brings his voice back.",
      "The comparison sets a specialist beside a general scholar. Plutarch weighs the speakers’ use of humour while declining to match their abilities exactly."],
    power: ["A king in captivity", "A dynasty after death", "Demetrius and Antony", "Who has a right to rule?",
      "Bad examples can teach. Plutarch pairs a man who dies in captivity with one who dies on its verge. Watch how acquiring power and deserving it pull apart.",
      "The story follows Antony’s descendants down to Nero. The comparison then asks how much Antony himself owed to his father.",
      "Antony rose with little help from his father. Demetrius inherited a kingdom. Plutarch admires Antony’s rise and condemns his ambition to enslave Rome."],
  };
  // Each ruler covers just one Life. The short strokes locate the first
  // lines of the selected passages, including those near the very end.
  const captions = {
    purpose:"The two cities", tokens:"A sword and shoes", union:"Uniting Attica", vesting:"A Vestal’s names",
    ditch:"Who struck Remus?", portrait:"A painter’s choice", charge:"The first charge?", warning:"A warning at Babylon",
    poison:"Six years later", dowry:"Cornelia’s dowry", egypt:"After Pompey", child:"Caesarion", after:"Brutus at Philippi",
    limits:"Learning Latin", oration:"The funeral speech", origins:"Cicero’s parents", rostra:"Antony’s order",
    negative:"Bad examples", fathers:"Two possible fathers", retreat:"An appeal at Tarsus", urn:"The urn",
    ancestry:"The Cretan surname", defeat:"The soldiers wait", news:"The second load", descent:"The line to Nero",
  };
  function ruler(id, x, y) {
    const { lines: [start,end] } = section(id);
    const width = 373;
    rule([[x,y],[x+width,y]], 1.5);
    for (const [u,n] of [[x,start],[x+width,end]]) text(u, y+23, String(n), 16, "label");
    for (const p of passages.filter(p => p.unit === id)) {
      const tick = Math.round(x + width * (p.lines[0]-start)/(end-start));
      const note = p.id === "after" ? "The phantom returns in silence before the second battle. Brutus dies after defeat. Phocion begins on line 46840." :
        p.id === "poison" ? "Six years after Alexander’s death, an allegation takes hold. Those who blame Aristotle cite Hagnothemis, who reportedly heard Antigonus. Plutarch says most people reject the story." : p.report;
      spec.push({mark:"shape", path:"M-2 -7H2V7L0 10L-2 7Z", at:[tick,y], fill:"red", tint:"red", weight:2,
        id:p.id, name:captions[p.id], ...at(cite(p.id),note)});
    }
  }
  for (const [i,pair] of pairs.entries()) {
    const y = [241,406,588,712][i];
    const [a,b] = pair.lives;
    if (pair.comparison) {
      const [left,right,name,test,l,r,end] = themes[pair.id];
      const tags = pair.anchors.map(k => passages.find(p => p.id === k));
      const detail = id => tags.filter(t => t.unit === id).map(lines).join(", ");
      card(a,[65,y-37,360,60],life(a),31,at(life(a) + " · " + detail(a) + (a === "demosthenes" ? ", L54119–54125" : ""),l), {text:left});
      card(b,[515,y-37,360,60],life(b),31,at(life(b) + " · " + detail(b),r), {text:right});
      ruler(a,58,y+32);
      ruler(b,508,y+32);
      const key = tags.at(-1).id;
      card(key,[967,y-36,380,83],name,25,at(cite(key),end),{shape:"page",text:test,tint:"teal",weight:2});
      rule([[926,y+6],[967,y+6]],2,"teal");
    } else {
      rule([[48,311],[1352,311]],1.2,"gold");
      rule([[48,539],[1352,539]],1.2,"gold");
      spec.push(...profile(393,false),...profile(547,true));
      card("preface",[45,325,260,39],"One preface names both",23,at("Alexander · L41641–41661",
        "Alexander and Caesar appear together in Plutarch’s first sentence. He likens himself to a portrait painter. A jest may reveal character more clearly than a siege."),{tint:"red"});
      card(a,[45,368,260,72],"Alexander",43,at("Alexander · L44411–44417, L44523–44539",
        "Nearchus relays a warning about Babylon. Near the end, a report of poisoning comes up against widespread disbelief. Plutarch distinguishes what was said from what most people believed."));
      card(b,[635,368,260,72],"Caesar",43,at("Caesar · L44558–44569, L46811–46839",
        "Sylla fails to drive Caesar from Cornelia. Long after Caesar’s own death, his Life follows Brutus to a second sight of the phantom and to death at Philippi."));
      text(175,464,"A warning before Babylon",21);
      text(765,464,"Brutus sees the phantom again",21);
      text(765,351,"The story outlives him",23,"label","teal");
      ruler(a,58,494);
      ruler(b,508,494);
      card("gap",[967,335,380,89],"No comparison",33,at("Caesar · L46822–46839 · Phocion · L46840",
        "Brutus dies. The next heading in Clough’s edition opens Phocion, a new Life. The order alone cannot tell us whether Plutarch chose to end here or a comparison was lost."),
        {line:"dashed",tint:"red",shape:"box",text:"A new Life begins · Phocion, 46840",weight:3});
      card("echo",[967,446,380,65],"A deliberate echo?",24,at("Alexander · L44411–44417 · Caesar · L46811–46836 · Oliver, p. 134",
        "As Devin Oliver explains, Christopher Pelling hears an echo in the supernatural endings. A formal comparison might weaken it. Oliver questions whether that effect can prove deliberate omission.",[0,1]),
        {text:"Pelling’s reading · Oliver’s objection"});
    }
  }
  // One spine per heading. The bracket joins the comparison to each Life
  // named by it, with an explicit exception for the two pairs read together.
  const x = i => 64+19*i;
  const labels = new Map();
  readingIndex.forEach((row,i) => {
    if (row.kind !== "comparison") return;
    const n = row.lines[0] === 53897 ? 4 : 2;
    const members = readingIndex.slice(i-n,i);
    const together = members.map(heading).join(", ");
    for (const [k,m] of members.entries()) {
      assert.equal(m.kind, "life");
      labels.set(m.id, "The comparison at line " + row.lines[0] + " brings together " + together + ".");
      const u = x(i-n+k);
      rule([[u,849],[u,837]],1.6,"teal");
    }
    rule([[x(i-n),837],[x(i),837],[x(i),849]],1.6,"teal");
    labels.set(row.id, "The preceding Lives, in order, are " + together + ". The heading reads “" + heading(row) + "”.");
  });
  rule([[45,789],[1355,789]],1.4,"gold");
  text(262,818,"50 Lives · 18 comparisons",20,"label");
  text(929,818,"Open a spine for its heading and lines",19);
  readingIndex.forEach((row,i) => {
    const essay = row.kind === "comparison";
    const focus = ["alexander","caesar"].includes(row.id);
    const next = readingIndex[i+1];
    const note = labels.get(row.id) || (next ? "The next heading opens the Life of " + heading(next) + " at line " + next.lines[0] + "." : "Otho is the final Life in this edition.");
    const name = essay ? "Comparison · " + row.lines[0] : "Life of " + heading(row);
    const tint = essay ? "teal" : focus ? "red" : "ink";
    spec.push({mark:"shape", path:essay ? "M-7 0H7V43L0 37L-7 43Z" : "M-7 0H7V43H-7Z",
      at:[x(i),849],fill:tint,tint,weight:focus?3:1.2,id:"line-"+row.lines[0],name,...at("Clough · "+lines(row),note)});
    if (!essay) for (const y of [856,884]) rule([[x(i)-6,y],[x(i)+6,y]],focus?3:1,tint);
  });
  text(70,921,"Theseus",16,"label");
  text(x(46)+10,921,"Alexander · Caesar",17,"label","red");
  text(x(54)+27,921,"Four Lives · 53897",16,"label","teal");
  text(x(67),921,"Otho",16,"label");
  return {
    id: companion, name:"How two Lives meet", sources:[main,criticism],
    note:"How does Plutarch pair Alexander with Caesar when no closing comparison follows? Open the preface beside the portraits, then the broken frame. In the other rows a page on the right carries a comparison. Each Life has its own line scale. Open the short strokes for passages. Below, each bracket joins a comparison to the Lives it names.",
    geography:{ chart:"diagram", archetype:"board", cartouche:[700,94], spec },
    books:books("Four pairs in Clough’s edition. The questions suggest ways to read each pair. The profiles and the flocks are imagined. The spine widths carry no measure of length. Line numbers include the Gutenberg header and blank lines. This English text cannot decide why a comparison is absent.",[],[main,criticism]),
  };
}

function draw(view) {
  const { id, anchors, ...sheet } = view;
  const dir = process.argv[2] || path.resolve(__dirname,"../../data",id);
  const { spec } = writeSheet(dir, { id, companion, title, author:"Plutarch", category:"Literary & historical",
    preview:[0,0,1400,960], sources:[main], ...sheet });
  if (anchors) {
    // writeSheet checks the resolved coordinates. Keep the original names
    // on disk so the static tracks and visit positions share their ends.
    const byPoint = new Map(Object.entries(anchors).map(([name,p]) => [p,name]));
    for (const s of Object.values(sheet.places.settlements)) s.at = byPoint.get(s.at);
    for (const r of sheet.land.roads) r.points = r.points.map(p => byPoint.get(p) || p);
    writeJSON(spec,{...JSON.parse(fs.readFileSync(spec,"utf8")),anchors});
    writeJSON(path.join(dir,"places.json"),sheet.places);
    writeJSON(path.join(dir,"land.json"),sheet.land);
  }
  const [w] = compile({spec}).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(w));
  assert.ok(bytes < plateLimit(w));
  console.log(id,bytes,plateLimit(w));
}

// The two possible fathers converge on the same Demetrius and the very
// same son. Separate tours let the reader follow either account in turn.
function kin() {
  const nodes=[], edges=[], unions=[];
  const addPanel = (house,rows,centre,people,ties,marriages=[]) => {
    const t=tree({rows, gap:50, couple:52, left:35});
    for (const [id,row,name,epithet,locator,note,solid=false] of people)
      t.person(id,row,name,epithet,{ house, solid, major:solid, w:176, h:63, size:17, ...at(locator,note) });
    for (const [from,to,kind,locator,claim,label,extra] of ties)
      t.link(from,to,kind,{note:locator+" · "+claim,label,pinLabel:!!label,...extra});
    for (const [a,b,kids,locator,claim] of marriages)
      t.marry(a,b,kids,{note:locator+" · "+claim});
    const panel=t.layout();
    assert.deepEqual(panel.crossings,[]);
    const xs=panel.nodes.map(n=>n.at[0]);
    const dx=centre-(Math.min(...xs)+Math.max(...xs))/2;
    for (const n of [...panel.nodes,...panel.unions]) n.at[0]+=dx;
    nodes.push(...panel.nodes);
    edges.push(...panel.edges);
    unions.push(...panel.unions);
  };
  const fathers=cite("fathers"), urn="Demetrius · L58746–58766", descent=cite("descent");
  const rise=cite("power"), child=cite("child"), dowry=cite("dowry");
  const disputed={certainty:"disputed"};
  addPanel("kings",[176,318,462],390,[
    ["elder",0,"Antigonus","The king",fathers,"In the common account he is Demetrius’s father. In the other he is the boy’s uncle and later marries his mother."],
    ["stratonice",0,"Stratonice","Mother",fathers,"The daughter of Corrhaeus marries Antigonus. In one account she brings a son to the marriage."],
    ["brother",0,"The king’s brother","The other father",fathers,"Some say that this brother of Antigonus was Demetrius’s father. He dies young in their account."],
    ["demetrius",1,"Demetrius","Inherits a kingdom",fathers+" · "+rise,"Plutarch reports two fathers. The comparison credits the elder Antigonus with winning the kingdom that Demetrius inherits. That settles the source of the kingdom alone.",true],
    ["son",2,"Antigonus the son","Receives the urn",urn,"The younger Antigonus meets the fleet with his father’s remains. Whichever opening we follow, the urn goes to the same son."],
  ],[
    ["elder","demetrius","parent",fathers,"Antigonus is his father in the common account.","Most say",disputed],
    ["stratonice","demetrius","parent",fathers,"The alternative changes the father and the timing of the marriage."],
    ["brother","demetrius","parent",fathers,"The brother is his father in the second account.","Some say",disputed],
    ["demetrius","son","parent",urn,"His son Antigonus receives the golden urn."],
  ],[["elder","stratonice",[],fathers,"In the alternative this marriage follows the death of Antigonus’s brother."]]);
  addPanel("caesar",[684,825],390,[
    ["cornelia",0,"Cornelia","Cinna’s daughter",dowry,"Sylla cannot get Caesar to put away Cornelia. Instead he confiscates her dowry."],
    ["caesar",0,"Caesar","Cornelia’s husband",dowry+" · "+child,"His Life opens with his refusal to part from Cornelia. Much later it names him as the father of Cleopatra’s son.",true],
    ["cleopatra",0,"Cleopatra","Queen of Egypt",child,"Caesar leaves her queen. Plutarch next tells of the child the Alexandrians call Caesarion."],
    ["caesarion",1,"Caesarion","The Alexandrians’ name",child,"Plutarch names Caesar as his father here. The broken line keeps this attribution with the biographer."],
  ],[
    ["caesar","caesarion","parent",child,"The Life ascribes the child to Caesar.","Plutarch says",{dotted:true}],
    ["cleopatra","caesarion","parent",child,"Cleopatra bears Caesarion."],
  ],[["cornelia","caesar",[],dowry,"Sylla’s threats fail to end their marriage."]]);
  addPanel("antony",[170,300,434,567,703,837],1060,[
    ["cretan",0,"Antony of Crete","Gives away a basin","Antony · L58794–58811","Antony’s grandfather was a famous pleader. His father is remembered here for giving a silver basin to a friend who needed money."],
    ["antony",1,"Antony","Rises by his own efforts",rise,"The comparison admires his rise with little inherited advantage. It condemns his aim of ruling Rome.",true],
    ["octavia",1,"Octavia","Antony’s wife","Antony · L59838–59861, L61461–61464","Of the two daughters Octavia bears Antony, the Life follows Antonia down to Nero."],
    ["antonia",2,"Antonia","Daughter of Antony",descent,"Her sons by Drusus are Germanicus and Claudius. Both lines reach Nero."],
    ["drusus",2,"Drusus","Son of Livia",descent,"Plutarch identifies Antonia’s husband by his mother and his stepfather."],
    ["germanicus",3,"Germanicus","Father of Agrippina",descent,"Plutarch follows two of his children, Caius and Agrippina. Her son takes the name Nero Germanicus."],
    ["claudius",3,"Claudius","Adopts Domitius",descent,"Claudius marries Agrippina after her son’s birth. He adopts the boy and gives him the name of Nero Germanicus."],
    ["agrippina",4,"Agrippina","Mother of Domitius",descent,"Her son by Ahenobarbus later takes a new name through adoption."],
    ["nero",5,"Nero","Lucius Domitius",descent,"Plutarch counts five generations from Antony, including Antony himself. Nero is his last example before the comparison.",true],
  ],[
    ["cretan","antony","parent",cite("ancestry"),"His father bears the Cretan surname."],
    ["germanicus","agrippina","parent",descent,"Agrippina is one of the children of Germanicus."],
    ["agrippina","nero","parent",descent,"Domitius is born before her marriage to Claudius."],
    ["claudius","nero","adoptive",descent,"Claudius gives his adopted son a new name.","Adopts"],
  ],[
    ["antony","octavia",["antonia"],"Antony · L59838–59861, L61461–61464","Octavia bears Antony two daughters. The line here follows Antonia."],
    ["antonia","drusus",["germanicus","claudius"],descent,"Both sons enter the account of Nero’s family."],
  ]);
  const word=(x,y,text,size=22,italic=false)=>({at:[x,y],text,size,italic});
  const stroke=(pts,weight=1.4,fill)=>({path:pathOf(pts),stroke:"trim",weight,fill});
  const vignette=(name,loc,note,...marks)=>({name,...at(loc,note),marks});
  const x=605, y=431;
  const vessel=pts=>pts.map(([u,v])=>[x+u,y+v]);
  const vignettes=[
    vignette("Two possible fathers",fathers,"The king or his brother. Only the first of these accounts has general support in the Life.",
      word(390,112,"Which brother was his father?",31),
      stroke([[752,95],[752,898]]),stroke([[49,555],[715,555]])),
    vignette("A kingdom and an urn",rise+" · "+urn,"The kingdom comes from the elder Antigonus. The urn goes to the younger. Its handles and ornament are imagined.",
      word(161,415,"The king leaves",23,true),word(161,443,"a kingdom.",23,true),
      ...[-1,1].map(sign=>stroke(vessel(smooth([[26,-22],[50,-40],[58,-24],[35,5]].map(([u,v])=>[u*sign,v]),6)),4)),
      stroke(vessel([[-33,-36],[-7,-44],[-7,-52],[7,-52],[7,-44],[33,-36],[24,-32],[24,-22],[41,-5],[35,16],[12,40],[25,46],[25,51],[-25,51],[-25,46],[-12,40],[-35,16],[-41,-5],[-24,-22],[-24,-32],[-33,-36]]),2.5,"#ddae55"),
      ...[[-31,-36],[-23,-28],[-36,-6],[-33,10],[-22,44]].map(([u,v])=>stroke(vessel([[u,v],[-u,v]]),2)),
      stroke(vessel(times(11,i=>[-32+6.4*i,i%2?8:-3])),2),word(x,519,"A son receives the urn.",19,true)),
    vignette("The Alexandrians’ name",child,"The Alexandrians give Caesarion his name in this Life.",
      word(390,611,"Whose son is Caesarion?",29),
      word(227,818,"Plutarch names Caesar",21,true),word(227,845,"as the father.",21,true)),
    vignette("The fifth generation",descent,"The line descends through Germanicus. Claudius adopts the same child.",
      word(1060,111,"Two lines to Nero",31),word(899,829,"Five generations",21,true),word(899,856,"from Antony.",21,true)),
    vignette("The silver basin","Antony · L58794–58811","The elder Antony gives a friend a basin because he has no money to lend. Its shape is imagined.",
      stroke(smooth([[1123,160],[1138,183],[1178,194],[1218,183],[1233,160]],6),2,"#bbbfc3"),
      stroke(ring(1178,160,55,11,44),2,"#e8ebea"),stroke(ring(1178,160,47,6,40)),
      stroke([[1160,192],[1152,198],[1204,198],[1196,192]],2,"#bbbfc3"),
      word(1178,232,"Silver for a friend",21,true)),
  ];
  const name=id=>nodes.find(n=>n.id===id).name;
  const route=(nameOfTour,note,...ids)=>({name:nameOfTour,note,stops:ids.map(name),refs:[0]});
  return {id:companion+"-kin",name:"What does a son inherit?",
    note:"Trace the two accounts of Demetrius’s birth in turn. The father changes. The son waiting for the urn stays the same. Compare the two paths to Nero. Agrippina gives birth to him, Claudius gives him a name.",
    geography:{chart:"genealogy",cartouche:[700,49],nodes,edges,unions,vignettes,
      houses:[{id:"kings",name:"Demetrius",color:"#176365"},{id:"antony",name:"Antony",color:"#9f3c30"},{id:"caesar",name:"Caesar",color:"#5d5180"}]},
    books:books("Selected lines in Clough’s Demetrius, Antony and Caesar. The three families have independent generations. Broken father lines mark alternatives for Demetrius, an attribution in Caesar and adoption in Antony. A marriage to the boy’s mother is compatible with both accounts of Demetrius’s birth.",[
      route("The common account","Demetrius · L57004–57011, L58757–58762. Begin with the king and end with the son who receives the urn.","elder","demetrius","son"),
      route("The other account","Demetrius · L57004–57011, L58757–58762. Begin with the king’s brother. The last two cards stay the same.","brother","demetrius","son"),
      route("Five generations","Antony · L61461–61474. Follow descent to Nero through his mother.","antony","antonia","germanicus","agrippina","nero"),
      route("The adopted son","Antony · L61461–61474. The emperor adopts Domitius after marrying his mother.","claudius","nero"),
    ])};
}

// Natural Earth, ne_10m_land.geojson, v5.1.2. Reproduce these rings with
// kit/map.trace(file,[22.15,37.24,24.16,38.82],{reach:.003,islands:.00029}).land.
// Keep the small crop here so generation needs no downloads.
const coast = [
  [
    [22.73,38.82], [22.77,38.78], [22.79,38.78], [22.82,38.79], [22.83,38.79], [22.86,38.77], [22.87,38.76],
    [22.89,38.77], [22.91,38.78], [22.95,38.76], [23.02,38.75], [23.04,38.75], [23.06,38.73], [23.09,38.65],
    [23.1,38.64], [23.12,38.64], [23.16,38.65], [23.18,38.65], [23.2,38.67], [23.17,38.68], [23.19,38.69],
    [23.2,38.68], [23.25,38.66], [23.31,38.65], [23.33,38.63], [23.34,38.62], [23.33,38.6], [23.29,38.58],
    [23.29,38.56], [23.3,38.57], [23.31,38.57], [23.34,38.55], [23.38,38.54], [23.38,38.53], [23.34,38.52],
    [23.33,38.51], [23.33,38.5], [23.42,38.5], [23.52,38.49], [23.54,38.51], [23.57,38.5], [23.6,38.47],
    [23.57,38.46], [23.57,38.45], [23.6,38.45], [23.6,38.44], [23.59,38.43], [23.63,38.41], [23.67,38.36],
    [23.71,38.34], [23.78,38.34], [23.91,38.3], [23.95,38.29], [23.99,38.25], [24.04,38.22], [24.05,38.21],
    [24.07,38.2], [24.07,38.2], [24.07,38.17], [24.08,38.17], [24.07,38.16], [24.06,38.16], [24.06,38.13],
    [24.05,38.15], [24.04,38.14], [23.99,38.12], [23.99,38.1], [24.01,38.04], [24.03,38.01], [24.01,37.97],
    [24.02,37.94], [24.01,37.93], [24.03,37.92], [24.04,37.92], [24.05,37.91], [24.04,37.9], [24.01,37.89],
    [24.03,37.88], [24.05,37.88], [24.05,37.87], [24.07,37.86], [24.06,37.85], [24.07,37.84], [24.06,37.83],
    [24.05,37.82], [24.08,37.81], [24.08,37.8], [24.09,37.79], [24.08,37.75], [24.06,37.73], [24.07,37.73],
    [24.07,37.72], [24.06,37.72], [24.06,37.71], [24.07,37.71], [24.07,37.7], [24.06,37.71], [24.06,37.7],
    [24.07,37.69], [24.03,37.65], [23.98,37.67], [23.95,37.68], [23.94,37.69], [23.94,37.73], [23.92,37.72],
    [23.91,37.74], [23.9,37.78], [23.89,37.77], [23.88,37.79], [23.87,37.81], [23.85,37.82], [23.83,37.82],
    [23.82,37.83], [23.81,37.83], [23.81,37.81], [23.79,37.81], [23.78,37.8], [23.78,37.81], [23.76,37.82],
    [23.77,37.83], [23.77,37.84], [23.74,37.86], [23.74,37.88], [23.7,37.93], [23.7,37.94], [23.68,37.95],
    [23.63,37.93], [23.63,37.94], [23.64,37.95], [23.64,37.95], [23.63,37.95], [23.61,37.96], [23.56,37.97],
    [23.55,37.98], [23.59,38.01], [23.6,38.02], [23.59,38.04], [23.58,38.05], [23.52,38.04], [23.49,38.03],
    [23.45,38.02], [23.41,37.99], [23.4,37.99], [23.43,37.98], [23.41,37.97], [23.33,37.98], [23.23,37.97],
    [23.19,37.96], [23.14,37.93], [23.09,37.91], [23.05,37.93], [23.04,37.92], [23.02,37.93], [23.01,37.9],
    [23,37.88], [23,37.86], [23.01,37.85], [23.03,37.85], [23.05,37.84], [23.07,37.84], [23.1,37.84], [23.11,37.85],
    [23.15,37.83], [23.18,37.81], [23.18,37.79], [23.18,37.77], [23.13,37.76], [23.12,37.74], [23.15,37.73],
    [23.18,37.72], [23.16,37.68], [23.18,37.64], [23.16,37.64], [23.17,37.61], [23.19,37.61], [23.23,37.58],
    [23.24,37.59], [23.27,37.56], [23.32,37.54], [23.34,37.54], [23.36,37.55], [23.36,37.57], [23.34,37.6],
    [23.31,37.61], [23.31,37.62], [23.35,37.63], [23.4,37.64], [23.41,37.63], [23.4,37.6], [23.39,37.57],
    [23.37,37.56], [23.4,37.54], [23.42,37.54], [23.42,37.53], [23.4,37.52], [23.4,37.51], [23.44,37.51],
    [23.48,37.49], [23.53,37.46], [23.52,37.45], [23.53,37.44], [23.45,37.41], [23.31,37.41], [23.31,37.4],
    [23.26,37.4], [23.26,37.39], [23.23,37.38], [23.23,37.37], [23.24,37.37], [23.26,37.37], [23.25,37.36],
    [23.28,37.35], [23.26,37.34], [23.19,37.34], [23.19,37.33], [23.2,37.3], [23.18,37.3], [23.16,37.3],
    [23.14,37.31], [23.14,37.32], [23.16,37.32], [23.16,37.32], [23.12,37.32], [23.11,37.34], [23.13,37.33],
    [23.12,37.35], [23.1,37.36], [23.09,37.35], [23.07,37.36], [23.07,37.4], [23.09,37.39], [23.11,37.4],
    [23.11,37.43], [23.14,37.41], [23.13,37.45], [23.1,37.46], [23.06,37.45], [23.05,37.46], [23.06,37.47],
    [23.05,37.49], [23.01,37.47], [23,37.46], [22.99,37.5], [22.98,37.51], [22.96,37.52], [22.94,37.52],
    [22.94,37.54], [22.92,37.54], [22.9,37.54], [22.91,37.54], [22.92,37.53], [22.9,37.53], [22.89,37.53],
    [22.85,37.51], [22.82,37.54], [22.83,37.55], [22.8,37.56], [22.8,37.57], [22.8,37.58], [22.78,37.6],
    [22.74,37.58], [22.73,37.57], [22.72,37.54], [22.74,37.52], [22.73,37.49], [22.75,37.47], [22.75,37.44],
    [22.76,37.43], [22.76,37.4], [22.82,37.34], [22.81,37.33], [22.83,37.33], [22.83,37.32], [22.82,37.32],
    [22.82,37.32], [22.83,37.31], [22.85,37.27], [22.87,37.24], [22.15,37.24], [22.15,38.23], [22.16,38.21],
    [22.21,38.2], [22.22,38.19], [22.26,38.19], [22.31,38.17], [22.33,38.18], [22.36,38.16], [22.41,38.14],
    [22.43,38.14], [22.51,38.13], [22.62,38.08], [22.68,38.07], [22.78,38], [22.8,37.98], [22.82,37.97],
    [22.87,37.94], [22.88,37.94], [22.92,37.95], [22.95,37.95], [22.97,37.97], [22.98,37.98], [22.95,38],
    [22.92,38.01], [22.9,38.03], [22.88,38.03], [22.89,38.03], [22.85,38.04], [22.89,38.05], [22.91,38.06],
    [22.94,38.08], [22.97,38.08], [23.02,38.07], [23.04,38.07], [23.07,38.06], [23.17,38.08], [23.19,38.09],
    [23.22,38.1], [23.21,38.12], [23.19,38.13], [23.18,38.13], [23.18,38.14], [23.22,38.15], [23.22,38.16],
    [23.13,38.17], [23.15,38.19], [23.12,38.21], [23.11,38.21], [23.08,38.19], [23.07,38.18], [23.03,38.19],
    [23.03,38.19], [23.05,38.19], [23.03,38.22], [22.95,38.23], [22.93,38.22], [22.92,38.21], [22.95,38.21],
    [22.96,38.2], [22.97,38.19], [22.92,38.2], [22.91,38.19], [22.9,38.24], [22.89,38.24], [22.88,38.23],
    [22.87,38.24], [22.82,38.23], [22.81,38.23], [22.76,38.25], [22.8,38.28], [22.74,38.3], [22.72,38.31],
    [22.7,38.32], [22.68,38.34], [22.68,38.36], [22.67,38.38], [22.65,38.39], [22.63,38.37], [22.64,38.37],
    [22.65,38.36], [22.64,38.36], [22.61,38.36], [22.59,38.34], [22.59,38.33], [22.61,38.32], [22.61,38.32],
    [22.6,38.31], [22.6,38.3], [22.59,38.29], [22.58,38.29], [22.56,38.29], [22.55,38.3], [22.53,38.33],
    [22.54,38.34], [22.53,38.36], [22.48,38.41], [22.47,38.42], [22.4,38.45], [22.41,38.42], [22.37,38.39],
    [22.39,38.38], [22.39,38.39], [22.4,38.38], [22.4,38.37], [22.38,38.36], [22.39,38.35], [22.38,38.34],
    [22.32,38.35], [22.28,38.35], [22.27,38.36], [22.22,38.36], [22.21,38.35], [22.2,38.34], [22.19,38.32],
    [22.17,38.35], [22.15,38.35], [22.15,38.82]
  ],
  [
    [24.16,38.23], [24.14,38.23], [24.15,38.21], [24.13,38.22], [24.13,38.24], [24.16,38.27], [24.16,38.27],
    [24.15,38.28], [24.15,38.28], [24.13,38.27], [24.13,38.26], [24.11,38.26], [24.11,38.28], [24.1,38.28],
    [24.12,38.31], [24.08,38.33], [24.03,38.33], [24.06,38.34], [24.07,38.35], [24.06,38.36], [24.06,38.38],
    [24.04,38.4], [24.04,38.4], [23.98,38.4], [23.91,38.39], [23.84,38.41], [23.79,38.4], [23.71,38.41],
    [23.66,38.4], [23.65,38.41], [23.64,38.42], [23.61,38.46], [23.61,38.45], [23.59,38.45], [23.64,38.5],
    [23.63,38.51], [23.63,38.52], [23.64,38.52], [23.64,38.53], [23.6,38.57], [23.54,38.58], [23.51,38.6],
    [23.5,38.63], [23.45,38.66], [23.45,38.68], [23.38,38.71], [23.35,38.73], [23.34,38.74], [23.32,38.76],
    [23.22,38.82], [23.53,38.82], [23.57,38.79], [23.59,38.79], [23.59,38.77], [23.61,38.78], [23.62,38.77],
    [23.66,38.76], [23.67,38.76], [23.68,38.76], [23.7,38.77], [23.72,38.76], [23.74,38.75], [23.75,38.72],
    [23.81,38.69], [23.86,38.68], [23.91,38.68], [23.95,38.67], [23.97,38.67], [23.98,38.69], [24.01,38.68],
    [24.07,38.68], [24.16,38.65], [24.13,38.64], [24.13,38.64], [24.12,38.61], [24.13,38.6], [24.16,38.58]
  ],
  [
    [23.59,37.37], [23.57,37.36], [23.55,37.35], [23.52,37.35], [23.51,37.35], [23.51,37.33], [23.5,37.32],
    [23.45,37.32], [23.4,37.3], [23.37,37.3], [23.37,37.31], [23.46,37.36], [23.49,37.36], [23.53,37.36],
    [23.55,37.37]
  ],
  [
    [23.55,37.77], [23.56,37.77], [23.54,37.75], [23.55,37.73], [23.53,37.73], [23.53,37.69], [23.48,37.68],
    [23.48,37.68], [23.46,37.69], [23.46,37.7], [23.47,37.71], [23.47,37.71], [23.46,37.72], [23.43,37.73],
    [23.43,37.75], [23.43,37.77]
  ],
  [
    [23.13,37.29], [23.15,37.28], [23.16,37.26], [23.16,37.24], [23.15,37.24], [23.13,37.24], [23.09,37.27],
    [23.11,37.29]
  ],
  [
    [23.48,37.56], [23.48,37.56], [23.5,37.53], [23.53,37.53], [23.53,37.52], [23.51,37.51], [23.48,37.51],
    [23.46,37.51], [23.44,37.52], [23.44,37.53], [23.46,37.53], [23.48,37.54]
  ],
  [
    [23.41,37.9], [23.4,37.91], [23.42,37.93], [23.44,37.94], [23.47,37.93], [23.49,37.96], [23.5,37.97],
    [23.49,37.97], [23.46,37.95], [23.42,37.96], [23.46,37.97], [23.43,37.99], [23.45,37.99], [23.47,37.98],
    [23.47,37.99], [23.47,37.99], [23.5,38], [23.53,37.99], [23.54,37.99], [23.53,37.98], [23.53,37.97],
    [23.55,37.96], [23.55,37.95], [23.57,37.95], [23.54,37.94], [23.54,37.93], [23.52,37.91], [23.52,37.9],
    [23.5,37.91], [23.48,37.89], [23.47,37.88]
  ],
  [[23.94,37.47], [23.94,37.46], [23.93,37.46], [23.92,37.48], [23.9,37.49], [23.9,37.49], [23.92,37.49]],
  [[23.95,37.66], [23.96,37.65], [23.96,37.64], [23.95,37.64], [23.94,37.65], [23.94,37.66]],
  [
    [24.14,37.75], [24.15,37.73], [24.15,37.72], [24.14,37.71], [24.13,37.69], [24.11,37.65], [24.1,37.65],
    [24.1,37.66], [24.13,37.74]
  ]
];

// Natural Earth's 1:10m rivers layer is empty here. The Boeotian Cephisus
// follows J. Becker's modern OSM location for Pleiades 540700 (2022-08-09).
// From pleiades-locations-latest.csv, join the ordered MultiLineString parts,
// kit/map.simplify(coordinates.flat(), .003), then round to .001 degrees.
const cephisus = [
  [22.580,38.673], [22.598,38.674], [22.630,38.660], [22.648,38.629], [22.687,38.629],
  [22.713,38.617], [22.746,38.586], [22.771,38.588], [22.790,38.583], [22.810,38.564],
  [22.802,38.554], [22.811,38.537], [22.831,38.520], [22.860,38.515], [22.891,38.495],
  [22.957,38.489], [22.951,38.473], [22.952,38.449], [22.974,38.425], [23.005,38.414],
  [23.001,38.408], [23.004,38.396], [23.012,38.391], [23.021,38.393], [23.040,38.385],
  [23.058,38.388], [23.069,38.382], [23.088,38.383], [23.203,38.443], [23.245,38.432],
];

// Short axes through selected local highs, sampled from Mapzen Terrain Tiles
// on AWS (Terrarium z9, x287–290 y196–198, 2026-12-17). Leave room for the
// two journeys, their captions and the compass. These are illustrative spines.
const ridges = [
  [[22.309,38.470],[22.312,38.506],[22.320,38.648]],
  [[22.408,38.599],[22.468,38.590],[22.576,38.566],[22.625,38.551],[22.628,38.521]],
  [[22.803,38.401],[22.847,38.338],[22.880,38.300]],
  [[22.974,38.317],[23.015,38.321],[23.070,38.300]],
  [[23.248,38.183],[23.303,38.192],[23.421,38.203]],
  [[23.622,38.170],[23.685,38.170],[23.729,38.190]],
  [[22.315,38.056],[22.419,38.041],[22.460,38.034]],
  [[22.331,37.993],[22.397,37.939],[22.468,37.926],[22.526,37.950],[22.611,37.967]],
  [[22.364,37.841],[22.413,37.772],[22.400,37.713]],
];
const hills = [
  [[23.622,38.695],[23.666,38.689],[23.743,38.663]],
  [[22.968,38.607],[23.001,38.599],[23.029,38.566]],
  [[23.301,38.110],[23.336,38.110],[23.356,38.092]],
  [[23.042,38.023],[23.133,38.021],[23.191,38.004]],
  [[23.803,37.889],[23.806,37.902],[23.822,37.950]],
  [[23.866,38.069],[23.883,38.082],[23.930,38.064]],
  [[22.930,37.748],[23.007,37.748]],
  [[22.946,37.696],[22.977,37.715],[23.045,37.715]],
  [[23.114,37.482],[23.218,37.478],[23.292,37.480]],
];

// Three references to the same city at three moments of the reading.
// The tent and the speaker occupy separate scenes, on no geographic scale.
function memory() {
  const wine="#a54739", ochre="#cb9445", teal="#246463";
  const dress="robe", scale=5.4;
  const figure=(x,y,pose,tint,flip=false)=>person(x,y,{scale,dress,pose,tint,flip});
  const ground=y=>line([[1001,y],[1084,y-2],[1165,y],[1280,y-2],[1330,y]],1.8);
  // Paired ears of grain divide the three memories.
  const rule=y=>group(
    shape([[1169,y-6],[1175,y],[1169,y+6],[1163,y]],"metal",wine),
    ...[-1,1].map(side=>{
      const at=(x,dy=0)=>[1169+side*x,y+dy];
      return group(
        line([at(13),at(193)],1.3),
        ...times(6,i=>[-1,1].map(dir=>{
          const x=14+i*10, h=dir*(6+i*.6);
          return shape([at(x),at(x+4,h*.8),at(x+15,h),at(x+10,h*.28)],"interior",ochre);
        })),
        shape([at(185),at(190,-4),at(197),at(190,4)],"metal",wine),
      );
    }),
  );
  const load=(x,y)=>sack(x,y,{scale:4.6,tint:"#d8b377",turn:-15});
  return group(
    // The outer frame masks the sea. The inset takes each style’s paper colour.
    shape(box(939,0,461,960),"cutaway"),
    shape(box(949,13,438,934),"interior"),
    // The sword and the grain belong to the captions on the map.
    shape([[181,592],[271,593],[299,601],[271,609],[181,610]],"metal","#dcdcd4"),
    line([[182,601],[286,601]],1.5),
    shape(box(129,595,50,12),"roof","#98532d"),
    shape(ring(129,601,10,10),"metal",ochre),
    shape([[172,577],[183,581],[185,621],[172,625]],"metal",ochre),
    ...times(4,i=>line([[142+7*i,595],[146+7*i,607]],1.2)),
    ...[0,1].map(i=>sack(501+25*i,293,{scale:4.7,tint:"#d8b377",turn:i?13:-13})),
    oak(1125,260,{scale:3.5,kind:"oak",seed:8}),
    line([[1125,258],[1125,206],[1114,186],[1093,178]],2.6),
    line([[1125,207],[1145,184],[1154,158]],2.5),
    line([[1145,184],[1165,178]],1.8),
    ...[[1093,178],[1114,186],[1165,178],[1154,158]].map(([x,y])=>
      shape([[x+2,y+2],[x-8,y-1],[x-12,y-8],[x-4,y-7]],"interior","#c7be71")),
    tent(1223,262,{scale:4.4,w:34,h:17,stripe:wine}),
    ground(263),rule(332),
    figure(1061,518,"point",teal),
    ...times(3,i=>shape(box(1004+i*8,540-i*9,112-i*16,9),"masonry","#d7c49d")),
    ...[0,1,2,3].map(i=>figure(1164+i*44,548,i%2?"stand":"hold",[ochre,teal,wine,"#6b6787"][i],true)),
    ground(550),rule(620),
    load(1039,777),figure(1050,837,"carry",teal),
    figure(1125,837,"bow",wine),load(1157,837),load(1200,837),
    figure(1284,837,"point",ochre,true),ground(839),
  );
}

function land() {
  const p=flat([0,0,939,960],[22.28,37.32,24.02,38.73]);
  // Extra representative points from the Pleiades places dump. Antikyra
  // 540642 is the port in Phocis. The text specifies only a shore nearby.
  const point=name=>{
    const row=plate.places.find(r=>r[0]===name);
    return [plate.sources[row[3]-1][1].split("/").at(-1),row[4],row[5]];
  };
  const pins=[
    ["Troezen", [0,38], "city", ...point("Troizen")],
    ["Epidaurus", [-18,2], "city", 570228,23.16015635,37.6334625],
    ["Isthmus", [-18,6], "city", 570317,22.987778,37.941389],
    ["Crommyon", [0,35], "city", 570386,23.116657,37.95001],
    ["Eleusis", [0,-26], "city", 579920,23.537401,38.041101],
    ["Athens", [16,4], "city", ...point("Athenae")],
    ["Chaeronea", [16,-17], "city", ...point("Chaeronea")],
    ["Anticyra", [-20,2], "port", 540642,22.626059,38.375439],
  ];
  const anchors={}, settlements={}, refs={}, sources=[main];
  const controls=pins.map(([id,offset,kind,number,lon,lat])=>{
    const pt=anchors[id]=p.at(lon,lat);
    settlements[id]={at:pt,offset,kind,major:true};
    refs[id]=sources.push("https://pleiades.stoa.org/places/"+number)-1;
    return {id,lon,lat,at:pt};
  });
  const fit = fitProjection({kind:"equirectangular",controls,barAtLatitude:38,scale:{distance:20,units:"km"}});
  assert.ok(fit.maxResidual < 0.1 && !fit.inversions.length);
  const shore=sources.push("https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/")-1;
  const license=sources.push("https://creativecommons.org/licenses/by/3.0/")-1;
  const river=sources.push("https://pleiades.stoa.org/places/540700/osm-location-of-cephissus")-1;
  const osm=sources.push("https://www.openstreetmap.org/copyright")-1;
  const relief=sources.push("https://registry.opendata.aws/terrain-tiles/")-1;
  const roads=[], cuts=[];
  const link=(id,label)=>[{hash:"#parallel-lives?item="+id,label}];
  const stop=(id,place,label,locator,note,links)=>({
    id,place,label,...at(locator,note,[0,refs[place]]),links,
  });
  const path=(from,to,...via)=>{
    cuts.push({from,to,directed:true,via,mode:"land"});
    roads.push({kind:"road",points:[anchors[from],...via,anchors[to]]});
  };
  const youth=[
    stop("theseus/tokens","Troezen","A choice of roads","Theseus · L172–195, L237–245",
      "Aethra shows Theseus the stone. He takes the sword and shoes but refuses to sail. In the comparison Plutarch recalls that Theseus could have stayed here in safety.",link("agency","Choice and necessity")),
    stop("theseus/club","Epidaurus","The club","Theseus · L290–300",
      "Near Epidaurus, Periphetes bars the way. Theseus kills him and takes his club. The town stands for the neighbourhood."),
    stop("theseus/pines","Isthmus","The Bender of Pines","Theseus · L302–315",
      "As he approaches the Isthmus, Theseus kills Sinnis by his own method. The narrow crossing gives a bearing for the story."),
    stop("theseus/phaea","Crommyon","A sow or a woman?","Theseus · L323–332",
      "Theseus turns aside to seek the Crommyonian sow. An alternative makes Phaea a robber living at Crommyon. The town locates that account. The place of the fight is open."),
    stop("theseus/wrestling","Eleusis","Whose account?","Theseus · L332–357",
      "Megarian writers deny that Theseus killed Sciron on this first journey. His encounter with Sciron has no separate stop here. At Eleusis Theseus wrestles Cercyon."),
    stop("theseus/sword","Athens","A father recognises","Theseus · L367–390",
      "Theseus draws his sword as if to cut the meat. Aegeus recognises it, casts down the cup of poison and acknowledges his son.",link("tokens","The tokens at Troezen")),
  ];
  path("Troezen","Epidaurus",[532,811],[492,781],[467,759]);
  path("Epidaurus","Isthmus",[437,725],[415,694],[409,651],[402,611],[377,574]);
  path("Isthmus","Crommyon",[418,520]);
  path("Crommyon","Eleusis",[510,502],[570,487],[612,466],[652,457]);
  path("Eleusis","Athens",[705,461],[737,477],[755,496]);
  const load=[
    stop("grain/measure","Chaeronea","The first load","Antony · L60929–60939",
      "Plutarch’s great-grandfather Nicarchus tells of the townspeople carrying corn on their shoulders. Men with whips hurry them along."),
    stop("grain/shore","Anticyra","The shore nearby","Antony · L60931–60939",
      "They make one delivery to the coast near Anticyra. Back at Chaeronea a second measure is ready when news of Antony’s defeat arrives. The officials flee.",link("news","The second load")),
  ];
  path("Chaeronea","Anticyra",[269,177],[240,215],[205,219]);
  const scenes=[
    ["oak","Alexander’s oak",195,"A local name","charge",
      "Alexander is said to have charged first. Plutarch remembers an oak near the Cephisus. People named it for the king because they said his tent stood beneath it."],
    ["oration","The funeral speech",485,"The bones come home","oration",
      "The Athenians choose Demosthenes to speak when the bones of the fallen come home. Chaeronea names the battlefield. The speech takes place among the Athenians."],
    ["corn","The second load",774,"Nicarchus remembers","news",
      "News of defeat at Actium reaches Chaeronea as the people lift a second load. Antony’s men flee. The people divide the grain. Plutarch learned this story from his great-grandfather."],
  ].map(([key,place,y,label,index,note])=>{
    const xy=anchors[key]=[1169,y];
    settlements[place]={at:xy,offset:[0,-103],kind:"illustrated",major:true};
    return {id:"memory/"+key,place,label,...at(cite(index),note,key==="oak"?[0,river,osm]:[0]),
      links:link(index,"The passage in its Life")};
  });
  const cut=(i,reason)=>cuts.push({from:scenes[i].place,to:scenes[i+1].place,directed:true,break:reason});
  cut(0,"Alexander L41929–41936 to Demosthenes L54721–54734. The next Life here recalls the fallen through a funeral speech.");
  cut(1,"Demosthenes L54721–54734 to Antony L60929–60940. A different war enters a family recollection.");
  const route=(name,note,visits,tint,extra=[])=>({name,note,visits,tint,major:true,
    stops:visits.map(v=>v.place),refs:[...new Set([...visits.flatMap(v=>v.refs),...extra])]});
  return {
    id:companion+"-land",name:"Three returns to Chaeronea",layout:"dense",anchors,sources,passages:cuts,
    note:"Three Lives return to one name. The pictures at right follow the order of the passages. Only the last shows Nicarchus’s family story. At left two journeys invite comparison. Theseus chooses the dangerous road. The people of Chaeronea carry corn under the lash. The news that stops a second delivery travels by an unnamed route.",
    geography:{chart:"land",cartouche:[215,781],compass:[851,107],climate:"none",panels:{x:[939]},scale:{...fit.scale,label:"20 km at 38° N"}},
    scene:memory(),land:{coast:shores(p,coast),rivers:streams(p,[cephisus]),
      ridges:streams(p,ridges),hills:streams(p,hills),roads},
    places:{settlements,titles:{
      "Cephisus":[267,70,28,20,"river"],
      "One delivery":[638,275,0,24,"chamber"],
      "News interrupts the next":[638,305,0,18,"warning"],
      "Gulf of Corinth":[186,359,8,20,"sea"],
      "The choice of Theseus":[211,663,0,23,"chamber"],
      "By land to Athens":[211,694,0,18,"warning"],
      "Saronic Gulf":[629,614,0,20,"sea"],
      "Chaeronea in three Lives":[1169,46,0,22,"polity"],
      "A tent under the tree":[1169,303,0,20,"chamber"],
      "Demosthenes · Athens":[1169,586,0,20,"chamber"],
      "Antony · Nicarchus remembers":[1169,881,0,20,"chamber"],
      "The townspeople keep the grain":[1169,912,0,17,"warning"],
    },regions:{"The land road":[240,361,697,595],"The first delivery":[10,16,732,399],"Three memories":[946,23,440,914]}},
    books:books("Clough, Theseus, Alexander, Demosthenes and Antony. Modern shores simplified from Natural Earth. Projected Pleiades points (contributors, CC BY 3.0) locate places broadly. G. Reger and J. McK. Camp II supply Troezen, Epidaurus, the Isthmus and Crommyon. J.S. Traill supplies Eleusis and Athens. J. Fossey and J. Morin supply Chaeronea and Anticyra. The modern Cephisus follows J. Becker’s Pleiades trace (© OpenStreetMap contributors, ODbL), simplified here. Plutarch gives no precise site for the oak. Ridges and hills sketch high ground from Mapzen Terrain Tiles (EU-funded Copernicus EU-DEM, USGS terrain data). The tracks are schematic. The sword and sacks illustrate the captions. The right margin imagines the scenes outside the scale of the map.",[
      route("Theseus","Theseus · L237–390. A land journey in a story Plutarch asks us to receive with indulgence. The bends sketch a route around the gulf.",youth,"#95422f",[shore,license,relief]),
      route("Three memories","Alexander, Demosthenes and Antony each bring Chaeronea to mind. Open the pictures in turn. No traveller connects them.",scenes,"#87611c"),
      route("The grain carriers","Antony · L60931–60939. The people of Chaeronea make one delivery. The port marks a shore nearby.",load,"#156061",[shore,license,river,osm,relief]),
    ],sources),
  };
}
for (const [id,make] of [[companion,board],[companion+"-kin",kin],[companion+"-land",land]])
  if (!process.argv[2] || path.basename(process.argv[2]) === id) draw(make());
