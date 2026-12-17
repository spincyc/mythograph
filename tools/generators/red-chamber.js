// node tools/generators/red-chamber.js [data/red-chamber[-kin|-garden]]
// The Chengjia transcription is the common witness. The same chapter can
// tell us both what happened that night and who found out days later.
const path = require("node:path");
const fs = require("node:fs");
const K = require("../kit/shapes");
const { curtains } = require("../kit/figures");
const { tree } = require("../kit/tree");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { plateLimit, renderThumbSVG } = require("../build");
const plate = require("../../data/plates/asia.json")["dream-of-the-red-chamber"];

const title = "Dream of the Red Chamber", companion = "red-chamber";
const unique = a => [...new Set(a)];
const round = pts => pts.map(p => p.map(K.round));
function view(suffix, name, note, limits, geography) {
  const sources = [], routes = [];
  const book = { title, sources, limits: "Chengjia, 1791, edited by Cheng Weiyuan and Gao E. " + limits, routes };
  const sheet = { id: companion + suffix, name, title, author: "Traditionally attributed to Cao Xueqin",
    category: "Classical & mythic", companion, preview: [0, 0, 1400, 960], note, geography, sources, books: [book] };
  function cite(chapter, scene, note) {
    const chapters = [].concat(chapter);
    const refs = chapters.map(n => {
      const url = plate.sources.find(([label]) => label.includes("· chapter " + n + " ·"))[1];
      if (!sources.includes(url)) sources.push(url);
      return sources.indexOf(url);
    });
    return { locator: (chapters.length > 1 ? "Chapters " : "Chapter ") + chapters.join(", ") + " · " + scene, refs, note };
  }
  return { sheet, routes, cite };
}

// Bamboo in moonlight outside the lodge. A leaf grows out to the tip
// and comes back along a second curve.
function bamboo() {
  const stems = [], leaves = [];
  for (const side of [-1, 1]) {
    const stalk = K.smooth([[side*17,65],[side*12,20],[side*3,-26],[side*15,-76]]);
    stems.push(stalk);
    for (const [x,y] of [stalk[5],stalk[12],stalk[16]]) {
      const tip = [x+side*(y<-45?30:48),y-17];
      stems.push([[x,y],tip]);
      for (const [d,h] of [[19,-28],[31,-4],[16,25]]) {
        const [u,v] = tip;
        leaves.push(K.smooth([tip,[u+side*(d/2+2),v+h/2-7],[u+side*d,v+h],[u+side*(d/2-4),v+h/2+1]],5,true));
      }
    }
  }
  return K.group(stems.map(pts => K.line(pts,2.5)),leaves.map(pts => K.shape(pts,"roof","#326457")));
}

function hearing() {
  const spec = [];
  const { sheet, cite } = view("", "Out of earshot",
    "Why can readers connect Daiyu’s death to the wedding while Baoyu cannot? The narrator brings the two rooms into one hour. No cry crosses the gap. At the foot of the picture follow the order of the telling. Baochai gives Baoyu the news before the narrator takes us back to the lodge.",
    "The hour in chapter 98 gives no minute for the unveiling. The source of the music remains uncertain. The lantern and bamboo stand for the two scenes. The authorship of the continuation remains open.",
    { chart:"diagram", archetype:"board", cartouche:[700,103], subtitle:"Who can hear whom?", spec });
  const claim = (id,name,...args) => ({ id,name,books:[title],...cite(...args) });
  const text = (x,y,text,size,tint,style="label") => spec.push({ mark:"text", at:[x,y], text, size, style, tint });
  const rule = (points,tint,weight=2,line) => spec.push({ mark:"rule", points:round(points), tint,weight,line });
  const shape = (pts,fill,tint,weight=2,more) => spec.push({
    mark:"shape", points:round([...pts,pts[0]]), fill,tint,weight,...more });
  const card = (x,y,w,h,title,size,tint,more,shape="plain") => spec.push({
    mark:"card", box:[x-w/2,y-h/2,w,h], title,size,shape,tint,weight:3,...more });
  const left = 268, right = 1132, wedding = "red", mourning = "teal";
  const unveiling = "the lamp and Xiren’s answer", silence = "the cries at Xiaoxiang Lodge";

  text(left,68,"97 · Before the veil lifts",18,wedding,"heading");
  card(left,113,400,53,"Xueyan attends the bride",30,wedding,
    claim("maid","A familiar face",97,"the wedding procession",
      "Baoyu sees Xueyan helping the veiled bride. Daiyu brought Xueyan from home, so the sight of her makes him as happy as if he had seen Daiyu herself."));
  text(left,161,"Baoyu expects Daiyu",24,"ink","caption");
  text(right,68,"98 · At the bedside",18,mourning,"heading");
  card(right,113,401,53,"Zijuan holds vigil",30,mourning,
    claim("vigil","Who is left with Daiyu?",98,"return to the wedding day",
      "Xueyan has already gone. Zijuan gives Daiyu a few spoonfuls of pear juice mixed with longan broth. Daiyu clings to her hand."));
  text(right,161,"Xueyan has gone",24,"ink","caption");

  // Two circles, one bracket. The bracket is the narrator’s only
  // synchronisation. It never pins the lifting of the veil to the death.
  for (const [x,tint] of [[left,wedding],[right,mourning]]) {
    for (const r of [207,214]) rule(K.arc(x,469,r,r,0,360,96),tint,r===207?1.2:4);
    rule([[x,255],[x,205],[700+Math.sign(x-700)*198,205]],"gold",2.4);
    shape([[x-8,205],[x,197],[x+8,205],[x,213]],"gold","gold");
  }
  card(700,215,382,52,"One wedding hour",44,"gold",
    claim("hour","One wedding hour",98,"the narrator returns to Daiyu’s deathbed",
      "Chengjia chapter 98 places Daiyu’s last breath in the hour when Baoyu marries Baochai. The narrator supplies the connection. There is no way to match the instant of death to the lifting of the veil."));
  text(700,266,"The narrator joins the two scenes",22,"ink","caption");

  // One lantern recalls the procession. The exact design is ornamental.
  rule([[left,263],[left,309]],"gold",3);
  const lamp = pts => pts.map(([x,y]) => [left+x,374+y]);
  shape(lamp(K.ring(0,0,79,52,40)),wedding,wedding,3,
    claim("lantern","The wedding lights",97,"the arrival of the bridal chair",
      "Twelve pairs of palace lanterns enter in procession. Later Baoyu takes a light himself and looks again at the face under the veil."));
  for (const r of [28,58]) rule(lamp(K.arc(0,0,r,52,0,360,48)),wedding,1.5);
  for (const y of [-57,47]) shape(lamp(K.box(-30,y,60,10)),"gold",wedding,2);
  for (let i=-2;i<=2;i++) rule(lamp([[i*2,58],[i*4,80-Math.abs(i)*2]]),wedding,2);
  shape(K.ring(right+32,336,42,42,36),"gold","gold",1.2);
  const grove = K.place(bamboo(),right,389,{scale:1});
  for (const l of grove.lines) rule(l.points,mourning,l.weight);
  for (const s of grove.structures) shape(s.points,mourning,mourning,1.4);

  text(left,499,"Bridal chamber",21,wedding,"heading");
  card(left,549,353,57,"Baoyu marries",42,wedding,
    claim("veil","The face under the veil",97,unveiling,
      "Baoyu lifts the veil, rubs his eyes and looks by lamplight. He thinks he sees Baochai, then wonders if he is dreaming. It takes repeated questions before Xiren says her name."));
  text(left,604,"His bride is Baochai",25,"ink","caption");
  text(right,499,"Xiaoxiang Lodge",21,mourning,"heading");
  card(right,549,353,57,"Daiyu dies",42,mourning,
    claim("death","Daiyu’s last breath",98,silence,
      "At 瀟湘館, Zijuan and the others break into loud weeping. Tanchun and Li Wan weep too. The account of this moment comes after Baochai has told Baoyu of the death."));
  text(right,604,"The mourners cry out",25,"ink","caption");

  // The music has no known point of origin. The cries travel towards
  // the bridal room only as far as the bar.
  spec.push({ mark:"link", from:[613,375], to:[895,375], arrow:"end", line:"dotted", weight:3.8, tint:"gold",
    ...claim("music","Distant music?",98,"the mourners listen again",
      "For a moment the mourners think they hear distant music. It vanishes when they listen closely. Outside, Tanchun and Li Wan find wind in the bamboo and moonlight moving across the wall. They never trace the sound to the wedding.") });
  text(700,349,"Distant music?",31,"gold");
  text(700,414,"It fades as they listen",23,"ink","caption");
  spec.push({ mark:"link", from:[898,511], to:[529,511], arrow:"end", weight:7, tint:mourning,
    ...claim("unheard","The unheard cries",98,silence,
      "The bridal rooms are too far from Xiaoxiang Lodge for anyone there to hear the weeping. The reader can put the wedding and the death together. Baoyu cannot do so by ear.") });
  for (const x of [511,519]) rule([[x,479],[x,543]],wedding,5);
  card(700,565,376,59,"No cries reach him",43,wedding,
    claim("distance","Beyond earshot",[23,98],"the distance between the rooms",
      "Chapter 23 had placed Baoyu’s Yihong Court close to Daiyu’s lodge. The room at issue now is the bridal chamber. Chapter 98 explicitly places it far away."));
  text(700,611,"The rooms are too far apart",23,"ink","caption");

  // The lower rule follows the telling, from the lamp to the chair.
  for (const [a,b] of [[53,451],[949,1347]]) rule([[a,726],[b,726]],"gold",1.5,"double");
  text(700,732,"In the order of the telling",21,"gold","heading");
  const telling = [
    [207,"97 · Xiren","Names the bride","Baoyu still asks for Daiyu",wedding,
      claim("xiren","Xiren names Baochai",97,unveiling,
        "At first Xiren identifies the woman only as his new wife. Pressed again, she names Baochai. Baoyu wants to know what has become of Daiyu.")],
    [530,"98 · Baochai","Reports Daiyu’s death","He asks if it is true",wedding,
      claim("news","Baochai tells Baoyu",98,"after Xiren speaks of illness",
        "Xiren says only that Daiyu is ill. Baochai tells Baoyu outright that Daiyu has died. The family had kept it from him for fear of what the shock might do.")],
    [870,"98 · The narrator","Goes back in time","Death and wedding coincide",mourning,
      claim("return","Back to the wedding day",98,"return to the lodge after the disclosure",
        "Only now does the narrator bring us to Daiyu’s deathbed. We learn the hour and hear the mourners. Then we see Grandmother Jia telling Baochai and asking her to keep it from Baoyu.")],
    [1193,"98 · Baoyu","Reaches the lodge","He weeps at the coffin",mourning,
      claim("coffin","At last in the same room",98,"the bamboo chair",
        "They carry Baoyu to the lodge in a bamboo chair. At Daiyu’s coffin he asks Zijuan what Daiyu said before she died.")],
  ];
  for (const [x,who,action,result,tint,more] of telling) {
    text(x,785,who,18,tint,"heading");
    card(x,831,264,57,action,30,tint,more);
    text(x,891,result,21,"ink","caption");
  }
  for (let i=1;i<telling.length;i++) {
    const a = telling[i-1][5], b = telling[i][5];
    spec.push({ mark:"link", from:a.id, to:b.id, tint:"gold", weight:2.5, arrow:"end",
      id:a.id+"-"+b.id, name:["From name to news","The turn back","The visit follows"][i-1], locator:a.locator+" · "+b.locator,
      refs:unique([...a.refs,...b.refs]), note:[
        "Xiren gives him the bride’s name on the wedding night. It takes Baochai herself to tell him that Daiyu has died.",
        "The telling turns back from Baochai’s disclosure to the hour of the wedding. The disclosure itself comes later in Baoyu’s life.",
        "The account moves forward again, from the night when no cries reached Baoyu to the day when he can mourn in the lodge.",
      ][i-1] });
  }
  return sheet;
}

function write(sheet) {
  const dir = process.argv[2] || path.resolve(__dirname,"../../data",sheet.id);
  if (path.basename(dir)!==sheet.id) return;
  const { spec } = writeSheet(dir,sheet);
  if (sheet.anchors) {
    // The kit checks numeric points first. Keep the names in the published
    // geometry so the gates and the turns of the chair share anchors.
    const names = new Map(Object.entries(sheet.anchors).map(([key,point])=>[point,key]));
    const map = JSON.parse(fs.readFileSync(spec,"utf8"));
    writeJSON(spec,{...map,anchors:sheet.anchors});
    for (const field of ["places","passages"]) {
      const named = JSON.stringify(sheet[field],(_,value)=>names.get(value) ?? value);
      writeJSON(path.join(dir,map[field]),JSON.parse(named));
    }
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  if (bytes>=plateLimit(world)) throw Error(sheet.id+" exceeds its print budget");
  console.log(sheet.id,bytes,"/",plateLimit(world));
}

write(hearing());

function family() {
  const { sheet, routes, cite } = view("-kin","Baoyu’s two cousins",
    "Follow Jia Zheng up to his parents and down through his sister to Daiyu. Then start again at Lady Wang and cross to her sister, Baochai’s mother. Both women are Baoyu’s cousins. Only the line to Baochai carries a marriage.",
    "Three generations around the cousins in Chengjia chapters 2–4. The four families’ pact of protection supplies no lines of descent. The two pendants are emblems. The wedding belongs to the disputed continuation.",
    { chart:"genealogy", cartouche:[700,60], subtitle:"Two lines of kinship, one wedding" });
  const t = tree({ rows:[175,387,612], gap:120, couple:65, left:65, right:1335 });
  const person = (id,row,name,epithet,house,...args) =>
    t.person(id,row,name,epithet,{house, size:18, w:row===2?208:174,h:row===2?84:66,
      major:row===2,solid:row===2,...cite(...args)});
  const rong = "Leng Zixing on the Rong branch", sisters = "the Wang sisters and the Xue children";
  person("daishan",0,"Jia Daishan","Rongguo","jia",2,rong,
    "Leng Zixing names the sons of Jia Daishan and his wife, born Shi. He later identifies Jia Min as their sister.");
  person("shi",0,"Grandmother Jia","Born Shi","shi",[2,98],"the Rong branch and the visit to Baochai",
    "Daiyu is her daughter’s child and Baoyu her son’s. She tells Baochai that Daiyu died in the wedding hour and warns her to keep it from Baoyu.");
  person("ruhai",1,"Lin Ruhai","Daiyu’s father","lin",2,"Yucun becomes tutor",
    "Yucun teaches Lin Ruhai’s daughter. Only in conversation with Leng Zixing does he learn how his pupil belongs to the Jia family.");
  person("min",1,"Jia Min","Zheng’s sister","jia",2,"the missing strokes in a name",
    "When Leng names Jia Min as Zheng’s sister, Yucun remembers how Daiyu reads the character 敏 differently and leaves out strokes when she writes it.");
  person("zheng",1,"Jia Zheng","Baoyu’s father","jia",2,rong,
    "One of Grandmother Jia’s sons. His sister Jia Min marries into the Lin family. Lady Wang is his wife.");
  person("wang",1,"Lady Wang","Baoyu’s mother","wang",[2,4],"the Rong household and the Xues",
    "Leng Zixing’s account puts Baoyu among Lady Wang’s children. Chapter 4 identifies Baochai’s mother as her sister.");
  person("aunt",1,"Aunt Xue","Born Wang","wang",4,sisters,
    "She and Lady Wang have the same mother. Aunt Xue comes to the Jia house with her children Xue Pan and Xue Baochai.");
  person("daiyu",2,"Lin Daiyu","His father’s niece","lin",[2,3,98],"the tutor’s pupil, the jade and the lodge",
    "Daiyu comes to her maternal grandmother. When Baoyu asks whether she has any jade, she says she has none. Chapter 98 takes us back to her deathbed while he marries his other cousin.");
  person("baoyu",2,"Jia Baoyu","The bridegroom","jia",[2,3,8,97],"the child born with jade and the wedding",
    "Jia Zheng and Lady Wang’s son compares his jade first with what Daiyu lacks, then with Baochai’s gold lock. Seeing Xueyan attend his bride, he expects to marry Daiyu.");
  person("baochai",2,"Xue Baochai","His mother’s niece","xue",[4,8,97,98],"Aunt Xue’s daughter, the lock and the wedding",
    "Baochai is the daughter of Lady Wang’s sister. Xiren has to name her for Baoyu. In chapter 98 it is Baochai herself who tells him that Daiyu has died.");

  // Edges and unions accept a note only. Each chapter is linked at its endpoints.
  t.marry("daishan","shi",["min","zheng"],{note:"Chapter 2 · Leng names Jia Min as sister to Jia Zheng in the Rong branch."});
  t.marry("ruhai","min",["daiyu"],{note:"Chapter 2 · Lin Ruhai and Jia Min’s daughter is the tutor’s pupil."});
  t.marry("zheng","wang",["baoyu"],{note:"Chapter 2 · Leng describes the birth of Lady Wang’s son with jade in his mouth."});
  t.link("wang","aunt","kin",{label:"Sisters",pinLabel:true,note:"Chapter 4 · These two sisters are the mothers of the bridal pair."});
  t.link("aunt","baochai","parent",{note:"Chapter 4 · Aunt Xue’s daughter travels with her to the Jia household."});
  t.marry("baoyu","baochai",[],{ color:"#993628",weight:7,label:"Wedding · 97",pinLabel:true,
    note:"Chapter 97 · Baoyu marries his mother’s niece. He has expected his father’s niece instead." });
  const { nodes, edges, unions, crossings } = t.layout();
  if (crossings.length) throw Error(crossings.join("\n"));
  const x = id=>nodes.find(n=>n.id===id).at[0];
  // Give the two sisters and their children the same amount of room.
  // Each child's line falls vertically from the parent or parental union.
  const parental = unions.find(u=>u.children?.includes("baoyu"));
  const lin = unions.find(u=>u.children?.includes("daiyu"));
  const wedding = unions.find(u=>u.partners.includes("baoyu"));
  const move = (id,v)=>nodes.find(n=>n.id===id).at[0]=v;
  move("baoyu",parental.at[0]);
  move("daiyu",lin.at[0]);
  move("baochai",x("aunt"));
  wedding.at[0]=(x("baoyu")+x("baochai"))/2;
  const text = (x,y,text,size,italic=false)=>({at:[x,y],text,size,italic});
  const path = (pts,weight=1.5,fill)=>({path:"M"+round(pts).map(p=>p.join(" ")).join(" L"),stroke:"trim",weight,fill});
  const vignette = (name,chapter,scene,note,...marks)=>({name,...cite(chapter,scene,note),marks});
  const jade = (x,y)=>[
    path(K.arc(x,y,46,55,0,360,42),3,"card"),
    path(K.arc(x,y,38,47,0,360,42)),
    path(K.arc(x,y-31,4,4,0,360,18),2),
    path(K.arc(x,y-58,12,27,0,360,28),2),
    ...[-10,0,10].map(dx=>path([[x+dx,y+15],[x+dx,y-9]],3)),
  ];
  // Read the lower illustrations as two comparisons. The lock appears
  // beside the jade only in the second of them.
  const lock = (x,y)=>[
    path(K.arc(x,y-30,32,47,180,360,22),3),
    path(K.arc(x,y-30,24,40,180,360,22)),
    path(K.smooth([[-55,-34],[0,-28],[55,-34],[66,-13],[55,12],[39,19],[24,29],[0,41],[-24,29],[-39,19],[-55,12],[-66,-13],[-55,-34]].map(([a,b])=>[x+a,y+b]),7),3,"card"),
    ...[-27,-9,9,27].map(dx=>path([[x+dx,y-12],[x+dx,y+6]],4)),
    ...[-28,0,28].map(dx=>path([[x+dx,y+(dx?29:41)],[x+dx,y+63],[x+dx-5,y+75],[x+dx+5,y+75],[x+dx,y+63]],2)),
  ];
  const vignettes = [
    vignette("A tutor’s clue",2,"the spelling of Jia Min’s name",
      "Yucun remembers what Daiyu does when she has to write the last character of her mother’s name.",
      text(184,155,"A tutor’s clue",28),text(184,193,"Daiyu skips strokes",21,true),
      text(184,221,"in her mother’s name.",21,true)),
    vignette("One warning",98,"Grandmother Jia speaks to Baochai",
      "She tells Baochai exactly when Daiyu died and asks her to keep the news from Baoyu.",
      text(1080,155,"A grandmother’s warning",28),text(1080,193,"She tells the bride when Daiyu died",21,true),
      text(1080,221,"and asks her to keep it from Baoyu.",21,true)),
    vignette("The two questions",[3,8],"the jade and the gold lock",
      "The two cousins give Baoyu different ways to read his jade. The outlines suggest the objects without reproducing the inscriptions.",
      path([[63,708],[1337,708]],1),path([[65,714],[1335,714]],1),
      ...jade(160,822),text(439,783,"3 · Daiyu has no jade",30),
      text(439,830,"When she tells him so,",24,true),text(439,862,"Baoyu throws his away.",24,true),
      ...jade(736,822),...lock(1192,814),text(959,783,"8 · Baochai has gold",30),
      text(959,830,"The words on her lock",24,true),text(959,862,"echo those on his jade.",24,true)),
  ];
  Object.assign(sheet.geography,{ nodes, edges, unions, vignettes,
    houses:[
      {id:"lin",name:"Lin",color:"#296459"},{id:"jia",name:"Jia",color:"#883625"},
      {id:"shi",name:"Shi",color:"#724f77"},{id:"wang",name:"Wang",color:"#25607a"},{id:"xue",name:"Xue",color:"#936123"},
    ]});
  function trace(name,ids,...args) {
    const {refs,note,locator} = cite(...args);
    routes.push({name,stops:ids.map(id=>nodes.find(n=>n.id===id).name),refs,note:locator+" · "+note});
  }
  trace("Through Jia Zheng",["baoyu","zheng","shi","min","daiyu"],[2,3,98],"the Rong branch, the visit and the warning",
    "Baoyu and Daiyu share their grandmother through her son and her daughter. Daiyu visits her in chapter 3. In chapter 98 she asks the bride to keep Daiyu’s death from Baoyu.");
  trace("Through Lady Wang",["baoyu","wang","aunt","baochai"],[2,4,8,97],sisters,
    "Baoyu’s mother and Baochai’s mother are sisters. Their children compare the jade and the lock in chapter 8 and marry in chapter 97.");
  return sheet;
}
write(family());

// Roofs, lattice doors and columns are pictorial signs, with the same
// three-bay frontage at the two mansions described in chapter 3.
const vermilion = "#a43f29", tiles = "#345f5a", gold = "#bc8546", plaster = "#f3deb5";
function pavilion({bays=3, shade=tiles, open=false, tower=false}={}) {
  const step=40, span=bays*step/2, eave=span+27;
  const timber=(x,y,w,h,tint=vermilion)=>K.shape(K.box(x,y,w,h),"masonry",tint);
  const roof=()=>K.group(
    K.shape([[-eave,-65],[-span-4,-61],[-span+17,-67],[-span+28,-80],[span-28,-80],[span-17,-67],[span+4,-61],[eave,-65],
      [span+9,-54],[span-9,-51],[-span+9,-51],[-span-9,-54]],"roof",shade),
    K.line([[-eave,-66],[-span-3,-62],[-span+17,-68],[-span+26,-79],[-span+22,-86],[-span+30,-82],[span-30,-82],
      [span-22,-86],[span-26,-79],[span-17,-68],[span+3,-62],[eave,-66]],1.8),
    K.times(11,i=>K.line([[(i-5)*(span-24)/5,-79],[(i-5)*(span+8)/5,-55]],0.75,"wall",1.55)));
  const floor=()=>K.group(
    timber(-span,-51,span*2,51,plaster),
    K.times(bays,i=>{
      const x=-span+step*i+step/2;
      return K.group(
        timber(x-13,-41,26,38,open&&i===(bays-1)/2?"#442c24":gold),
        K.line([[x,-40],[x,-4]],1.2),
        K.line(K.comb([x-12,-36],[x-12,-20],4,[24,0]),0.85),
        K.line(K.comb([x-10,-40],[x+10,-40],6,[0,23]),0.7,"wall",1.45));
    }),
    K.times(bays+1,i=>timber(-span+step*i-2.5,-48,5,46)),
    timber(-span-9,-51,span*2+18,6),roof());
  return K.group(tower&&K.place({structures:floor().structures,lines:[]},0,-59,{scale:0.78}), floor(),
    timber(-span-10,-4,span*2+20,5,"#aa9472"),timber(-span-15,1,span*2+30,4,plaster));
}

function garden() {
  const { sheet,cite,routes } = view("-garden","Gates and gardens",
    "Daiyu passes Ningguo and turns in by the west corner gate of Rongguo. Above the street, follow the numbers in the list of garden homes. Baoyu and Daiyu count on being close. The room beyond hearing on his wedding night is a different one.",
    "The street runs west to the left. The garden follows chapter 23 in list order. Its seven residents move together. The bridal room stands apart because its site is unknown. All three drawings are schematic. The roofs and spacing are illustrations.",
    {chart:"land", survey:true, allEstimated:true, climate:"none", cartouche:[700,71], panels:{y:[517]}});
  const anchors = {
    ning:[794,878], rong:[408,878], west:[135,878], inner:[155,641], bridal:[1196,760],
    middle:[601,878], turn:[262,878],
  };
  const places = {
    ning:"Ningguo", rong:"Rongguo", west:"West corner gate", inner:"Hanging-flower gate", bridal:"Bridal chamber",
  };
  const titles = {
    "23 · Grand View Garden":[700,262,0,32,"warning"],
    "Seven homes in list order":[700,302,0,23,"chamber"],
    "Day 22 of the second month":[225,287,0,22,"chamber"],
    "They move in together":[1164,287,0,23,"warning"],
    "3 · Daiyu arrives":[625,589,0,34,"warning"],
    "New bearers take up the chair":[625,634,0,22,"chamber"],
    "West to Rongguo":[492,919,0,19,"warning"],
    "97 · The wedding":[1196,587,0,25,"warning"],
    "98 · Out of earshot":[1196,853,0,22,"chamber"],
    "Site unknown":[1196,892,0,19,"warning"],
  };
  const visit = (id,key,label,chapter,scene,note,links)=>({id,place:places[key],label,...cite(chapter,scene,note),links});
  const item = (id,label)=>({label,hash:"#red-chamber?item="+id});
  function route(name,note,visits,tint) {
    routes.push({name,note,major:true,visits,tint,stops:visits.map(v=>v.place),refs:unique(visits.flatMap(v=>v.refs))});
  }
  route("Daiyu’s arrival","Chapter 3 · Her chair goes west along the street. She enters Rongguo through a side gate and changes bearers before the next threshold.",[
    visit("arrival/ning","ning","The first plaque",3,"the two stone lions",
      "Daiyu looks out of her chair. North of the street she sees a gate of three bays and reads the plaque 寧國府. She recognises the elder branch of the family."),
    visit("arrival/rong","rong","Past the main gate",3,"west of Ningguo",
      "A little way west she sees another gate of three bays. This is 榮國府. Her party passes the main entrance without going in."),
    visit("arrival/west","west","A side entrance",3,"turn into Rongguo",
      "Daiyu enters through the west corner gate. Before the chair rounds a bend the party stops. Four young men take over from the first bearers."),
    visit("arrival/inner","inner","Down from the chair",3,"the hanging-flower gate",
      "The bearers withdraw. The women lift the curtain and help Daiyu out at the 垂花門. She will meet her maternal grandmother inside.",
      [item("return","Grandmother Jia and Baochai")]),
  ],vermilion);

  // With a change of bearers the text goes inside. Break at the threshold.
  // The lower line is a later visit across a chapter cut, never a sound path.
  const passages = [
    {from:places.ning,to:places.rong,directed:true,via:[anchors.middle]},
    {from:places.rong,to:places.west,directed:true,via:[anchors.turn]},
    {from:places.west,to:places.inner,directed:true,break:"Chapter 3 · The first party stops and new bearers take up the chair inside Rongguo."},
    {from:places.bridal,to:"Xiaoxiang Lodge",directed:true,break:"Chapters 97–98 · Baoyu learns of the death before he is taken to the coffin. No continuous path from the wedding is given."},
  ];
  const homes = [
    ["heng","Hengwu","Baochai",147,153,[4,18,23],"Yuanchun’s names and the move",
      "The residential list begins with Xue Baochai at 蘅蕪苑. Her mother’s earlier lodgings at Pear Fragrance Court belong to a different part of the story.",
      [item("news","Baochai tells Baoyu")]],
    ["xiao","Xiaoxiang Lodge","Daiyu",416,153,23,"the bamboo and the choice of rooms",
      "Daiyu wants the bamboo at Xiaoxiang. Baoyu is glad because his Yihong Court will be close. They are speaking of their garden residences.",
      [item("unheard","Where the cries stop")]],
    ["jin","Zhuijin Tower","Yingchun",980,153,23,"the third assignment",
      "The list puts Jia Yingchun in 綴錦樓, between the assignments to Daiyu and Tanchun."],
    ["yan","Qiuyan study","Tanchun",1250,153,[23,37],"the move and the poetry society",
      "Tanchun’s assignment reads 秋掩書齋. The poetry society gathers at 秋爽齋, Qiushuang study, in chapter 37. The difference in names cannot establish that she moved."],
    ["liao","Liaofeng","Xichun",1108,441,[2,23],"Leng’s four girls and the fifth assignment",
      "Jia Xichun takes 蓼風軒. Leng Zixing calls her Jia Zhen’s sister. Living with these relatives leaves her connection to the Ning branch intact."],
    ["rice","Rice Fragrance Village","Li Wan",700,441,[18,23],"the apricot banner and the sixth assignment",
      "Yuanchun judges the poem and changes 澣葛山莊 to 稻香村. Only in chapter 23 does the list put Li Wan here."],
    ["yi","Yihong Court","Baoyu",282,441,[23,41],"the seventh assignment and Granny Liu’s visit",
      "The list closes with Jia Baoyu at 怡紅院. Granny Liu falls asleep here in chapter 41 as a visitor. This is the court that Baoyu says is close to Daiyu’s lodge.",
      [item("distance","Which rooms are far apart?")]],
  ];
  const drawings = [];
  homes.forEach(([id,place,who,x,y,chapters,scene,note,links],i)=>{
    anchors[id]=[x,y];
    places[id]=place;
    titles[(i+1)+" · "+who]=[x,y+54,0,23,"warning"];
    drawings.push(K.place(pavilion({tower:id==="jin",shade:id==="yi"?vermilion:id==="rice"?gold:tiles}),
      x,y,{scale:id==="jin"?0.77:id==="rice"?0.88:0.98}));
    route(who+"’s residence","Chapter 23 · "+who+" moves to "+place+" on the same day as the others. The list gives a home without tracing a path.",[
      visit("garden/"+id,id,who+" moves in",chapters,scene,note,links),
    ],tiles);
  });
  route("Baoyu at the coffin","Chapters 97–98 · The bridal room is out of earshot of the lodge. Only later, after Baochai has told him, can Baoyu mourn there.",[
    visit("wedding/veil","bridal","The bride’s name",97,"Xueyan, the veil and the lamp",
      "Baoyu keeps asking who the bride is until Xiren names Baochai. The bridal room is separate from his earlier home at Yihong Court.",
      [item("veil","Baoyu lifts the veil"),item("unheard","The unheard cries")]),
    visit("wedding/coffin","xiao","The bamboo chair",98,"the visit after Baochai speaks",
      "The narrator goes back to the wedding hour. The mourners at 瀟湘館 are too far away for the bridal party to hear them. Later Baoyu is carried here to see Daiyu’s coffin.",
      [item("news","Baochai breaks the news"),item("coffin","What Baoyu asks Zijuan")]),
  ],vermilion);

  const wall = (x,w)=>K.group(K.shape(K.box(x,764,w,51),"masonry",plaster,"brick"),
    K.shape(K.box(x-2,755,w+4,11),"roof",tiles));
  const frame = (x,y,w,h)=>K.line([...K.box(x,y,w,h),[x,y]],1.5);
  const scene = K.group(
    drawings,
    K.place(bamboo(),283,117,{scale:0.43}),
    // Double rules set the unlocated wedding apart from the street.
    frame(1023,539,342,384),frame(1029,545,330,372),
    K.place(K.group(
      curtains(0,-142,{w:228,h:144,swags:3,tint:vermilion}),
      K.shape(K.ring(0,-58,49,34,40),"interior",vermilion),
      K.shape(K.box(-19,-97,38,7),"metal",gold),K.shape(K.box(-19,-26,38,7),"metal",gold),
      K.line([[0,-101],[0,-96]],2.5),
      [18,37].map(rx=>K.line(K.arc(0,-58,rx,33,0,360,36),2)),
      [-2,-1,0,1,2].map(i=>K.line([[i*2,-18],[i*4,3-Math.abs(i)*2]],2)),
    ),...anchors.bridal),
    wall(49,910),
    K.place(pavilion({open:true}),anchors.west[0],anchors.west[1]-63,{scale:0.79}),
    K.place(pavilion({open:true}),...anchors.inner,{scale:0.95}),
    ...["rong","ning"].map(key=>K.place(pavilion({shade:vermilion}),anchors[key][0],anchors[key][1]-63,{scale:1.62})),
    K.shape(K.arrow([[953,878],[744,878],[310,878],[135,878]],{tail:4,neck:7,head:25,length:29}),"roof",vermilion),
  );
  const settlements = Object.fromEntries(Object.entries(places).map(([key,name])=>
    [name,{at:anchors[key],offset:[0,["ning","rong","west"].includes(key)?-36:26],major:true,kind:"illustrated"}]));
  const regions = {"The garden list":[20,20,1360,490],"Daiyu’s arrival":[20,523,980,415],"The wedding":[1015,532,358,401]};
  return {...sheet,anchors,scene,places:{settlements,titles,regions},passages};
}

write(garden());
