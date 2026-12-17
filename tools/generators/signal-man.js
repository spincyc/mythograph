// node tools/generators/signal-man.js [data/signal-man[-testimony]]
// Numbering includes the Gutenberg header and blank lines. The text matches
// the SHA-256 in research/expansion-v6/signal-man.json (the story begins at 1604).
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { writeSheet, writeJSON, weigh } = require("../kit/write");

const companion = "signal-man", title = "The Signal-Man";
const sources = ["https://www.gutenberg.org/cache/epub/1289/pg1289.txt"];
const base = {
  companion, title, author: "Charles Dickens", category: "Literary & historical",
  preview: [0, 0, 1400, 960], sources,
};
const passage = lines => ({ locator: "PG 1289 · lines " + lines, refs: [0] });
const book = (limits, routes = []) => [{ title, limits, routes, sources }];
const { shape, box, ribbon, ring, arc, times, group } = K;
const fill = (x, y, w, h, tint, kind = "interior", hatch) => shape(box(x, y, w, h), kind, tint, hatch);
const iron = "#3e3b3b", slate = "#3a4752", paper = "#f6ead2", amber = "#cd9a50";
const beam = (points, width, tint = iron, end = width) => shape(ribbon(points, width, end), "roof", tint);

// The three gestures differ most at the wrist. A front-facing figure puts
// his right arm on the reader’s left. The same pose returns at the portal.
function gesture(x, y, pose, coat, scale = 1) {
  const skin = "#d8ae82";
  const sleeve = (elbow, cuff, fingers, side) => [
    beam([[side * 13, -46], elbow, cuff], 15, K.shade(coat, 1.22), 12),
    shape(ring(...elbow, 7, 7, 9), "roof", K.shade(coat, 1.22)),
    beam([cuff, fingers], 9, skin, 6),
    shape(ring(...fingers, 4.5, 5, 9), "interior", skin),
  ];
  const arms = pose === "shade"
    ? [sleeve([-27,-28],[-22,-9],[-21,-4],-1), sleeve([37,-62],[15,-84],[-2,-84],1)]
    : pose === "mourn"
      ? [-1,1].map(s => sleeve([s*19,-40],[s*6,-62],[s*5,-77],s))
      : [sleeve([-40,-68],[-49,-94],[-53,-104],-1), sleeve([31,-67],[-9,-75],[-18,-75],1),
        [59,69].map(r => K.line(arc(-6,-61,r,r,178,209,8), 1.3))];
  return K.place(group(
    shape([[-20,0],[-22,-44],[-16,-53],[-5,-57],[8,-57],[20,-50],[20,0]], "masonry", coat),
    shape([[-12,-53],[1,-35],[12,-54]],"interior",paper),
    [-27,-14].map(v => shape(ring(1,v,2),"metal",amber)),
    shape(ring(0,-71,12,16,16),"interior",skin),
    shape([[-12,-68],[-14,-80],[-8,-88],[4,-90],[13,-82],[12,-68],[6,-80],[-7,-80]],"roof",iron),
    pose === "shade" && [-4,4].map(a => shape(ring(a,-73,1.3),"metal",iron)),
    K.line([[-3,-63],[3,-63]],1), arms
  ), x, y, { scale });
}

const top = 204, floor = 626, boxFloor = floor - 16;
const anchors = {
  brink: [691,top], path: [145,top], ledge: [361,295], bend: [89,379], shelf: [338,463], turn: [81,545],
  foot: [295,floor], rails: [388,651], room: [559,boxFloor], door: [686,boxFloor], step: [735,floor-8],
  shaft: [934,floor], mouth: [1125,floor], arch: [1226,548],
};
const notches = [anchors.path, anchors.ledge, anchors.bend, anchors.shelf, anchors.turn, anchors.foot];

// A longitudinal section, with the portal turned towards the reader. The
// surface walk is compressed. The notches are repeated in the route itself.
function stone() {
  const rnd = K.dice(1644);
  const bed = (depth, tint, seed) => {
    const seam = K.rough([[0,top+depth],[340,top+depth+6],[691,top+depth],[992,top+depth+25],[1400,top+depth-8]],
      { seed, levels: 4, amp: depth ? 25 : 7, closed: false });
    const etching = times(depth ? 28 : 0, i => {
      const x = 12 + 34*i + rnd(-4,4), y = K.heightAt(seam,x);
      if (x > 740 && y > 437 || x>415 && x<735 && y>255) return;
      const h = rnd(12,50), drift = rnd(-11,5);
      return [
        K.stroke([[x,y],[x+drift,y+h*.4],[x+drift+6,y+h*.5],[x-3,y+h]]),
        times(4,j=>K.stroke([[x+3*j+6,y+2],[x+3*j+drift+6,y+h*rnd(.12,.5)]])),
        depth > 171 && i%2 && shape([[x,y],[x-2,y+h+12],[x+4,y]],"glass","#86abb3"),
      ];
    });
    return [shape([...seam,[1400,floor],[0,floor]],"masonry",tint),etching];
  };
  return [
    bed(0,"#caa079",12), bed(46,"#b78d70",20), bed(109,"#9f816d",21),
    bed(187,"#876f61",23), bed(271,"#6f6460",45), bed(330,"#515661",54),
    notches.slice(1).map((b,i) => {
      const a = notches[i], [left,right] = [a,b].sort((u,v) => u[0]-v[0]);
      const n = 13, delta = (right[0]-left[0])/n;
      const edge = times(n,j => {
        const y = left[1] + (right[1]-left[1])*j/n;
        return [[left[0]+j*delta,y],[left[0]+(j+1)*delta,y]];
      }).flat();
      return [beam([a,b],20,"#5a483d"),shape([...edge,[right[0],right[1]+10],[left[0],left[1]+10]],"masonry","#ead2a5")];
    }),
  ];
}

function portal() {
  const x = 1170, y = 484, outside = 168, inside = 133;
  return [
    K.wall(x-196,276,392,floor-276,{tint:"#796458"}),
    fill(x-205,264,410,13,"#bfa584","foundation"),
    fill(x-199,277,398,11,iron,"roof"),
    [-1,1].map(s => {
      const a = s > 0 ? x+outside : x-196;
      return [fill(a,288,28,floor-288,"#ad9177","masonry","horizontal"),fill(a-6,292,40,14,"#efd1a6","masonry"),
        fill(a-4,floor-37,36,37,"#8f7c6d","foundation")];
    }),
    times(23, i => {
      const a = 180+i*180/23, b = a+180/23, r = outside+(i===11 ? 15 : 0);
      return shape([...arc(x,y,r,r,a,b,3),...arc(x,y,inside,inside,b,a,3)],"masonry",i%2 ? "#ae9281" : "#c4a98c");
    }),
    [-1,1].map(s => times(6,i => fill(s>0 ? x+inside : x-outside,y+i*24,35,24,i%2 ? "#a3836d" : "#d1b48e","masonry"))),
    times(5,i => {
      const radius = inside-i*16;
      return shape([[x+i*11-radius,floor],...arc(x+i*11,y+i*11,radius,radius,180,360,26),
        [x+i*11+radius,floor]],"foundation",["#5c514c","#473f3e","#322f35","#26282d","#171b21"][i],i===4?"cross":undefined);
    }),
  ];
}

function signalBox() {
  const x = 414, y = 481, w = 300;
  return [
    fill(x+29,388,32,89,"#91614e","masonry","brick"), fill(x+23,384,44,9,iron,"roof"),
    K.roof(x,y,w,68,{style:"hip",tint:slate,over:16}),
    fill(x-4,y-5,w+8,12,iron,"roof"),
    fill(x,y+6,w,boxFloor-y-6,"#e1be91","cutaway"),
    fill(x-9,boxFloor,w+20,floor-boxFloor,"#93765e","foundation","brick"),
    [x,x+w-64,x+w-7].map(a=>fill(a,y+6,7,boxFloor-y-6,iron,"roof")),
    K.door(664,521,38,boxFloor-521,{style:"flat",tint:slate}),
    F.hearth(478,boxFloor,{scale:4.6,lit:false,tint:"#b58d6c"}),
    F.table(588,boxFloor,{w:22,scale:4.6,tint:"#74452e"}),
    fill(544,561,29,6,"#734032","roof"), fill(545,557,28,4,paper),
    // The electric bell and the telegraph face are separate.
    fill(588,517,45,51,iron,"roof"), shape(ring(611,539,17,17,20),"interior",paper),
    times(2,i=>K.line([[601+i*10,531],[608+i*10,548]],1.7)),
    [602,611,620].map(a=>shape(ring(a,561,2),"metal",amber)),
    fill(545,518,24,6,iron,"roof"), shape(arc(557,518,11,12,180,360),"metal",amber),
    shape(ring(557,505,3),"metal",amber), beam([[542,501],[542,516]],3),
  ];
}

function light() {
  const [x,y] = anchors.shaft;
  return [
    fill(x-5,388,10,y-388,iron,"metal"),
    [x-38,x-21].map(a => fill(a,403,3,y-403,"#574f4d","metal")),
    times(14,i=>fill(x-38,413+14*i,20,2,iron,"metal")),
    fill(x-48,400,86,7,"#574b41","foundation"),
    times(5,i=>fill(x-48+i*20,369,2,31,iron,"metal")),
    fill(x-50,369,86,3,iron,"metal"),
    fill(x-19,344,38,54,iron,"roof"), K.roof(x-19,345,38,13,{tint:iron}),
    shape(ring(x,369,14,14,22),"interior","#713538"), shape(ring(x-4,365,3,4),"glass","#d8bb99"),
    // Temporary shelter in the third visit, lean-to against the shaft.
    [x-80,x-7].map(a=>fill(a,y-38,4,38,"#714f39","roof")),
    shape([[x-89,y-28],[x-69,y-43],[x+4,y-43],[x+10,y-4],[x-91,y-4]],"masonry","#ada091","diagonal"),
    beam([[x-87,y-27],[x-21,y-27],[x-2,y-40]],2),
  ];
}

function track() {
  const topRail = [[0,640],[960,640],[1090,643],[1170,620],[1225,584],[1236,555]];
  const bottomRail = [[0,683],[970,683],[1100,674],[1190,634],[1232,588],[1239,555]];
  return [
    fill(0,floor,1400,711-floor,"#99816c","foundation"),
    times(31,i=>beam([[9+i*34,632],[30+i*34,694]],10,"#634f44")),
    ...[topRail,bottomRail].map(rail=>beam(K.smooth(rail,16),7,"#b0a699",2)),
    fill(0,702,1400,9,iron,"roof"),
  ];
}

function scene() {
  const scale = 4.6;
  return group(
    fill(0,0,1400,top+60,"#e4c09c"), fill(0,132,1400,top-54,"#f2d39c"),
    shape(ring(1170,147,78,78,48),"interior","#ea8352"),
    K.cloud(921,109,189,9,paper), K.cloud(1193,163,189,15,paper), K.cloud(399,135,150,13,paper),
    stone(), portal(), track(), signalBox(), light(),
    F.person(673,top,{scale,pose:"bow",hat:"brim",tint:"#6e3f32"}),
    [764,794,825].map((x,i)=>F.person(x,floor,{scale,hat:i===1?"brim":"cap",tint:i===1?"#794433":slate})),
    // The man rehearsing the wave against the dark opening.
    [-1,1].map(s=>beam([[1126+s*3,590],[1126+s*6,floor]],9,slate)),
    gesture(1126,592,"wave",slate,0.69),
    // A strip of details in disclosure order. It is separate from the walk.
    fill(0,711,1400,249,paper),
    [350,700,1050].map(x=>K.line([[x,737],[x,925]],1)),
    ["shade","wave","mourn","wave"].map((pose,i)=>{
      const x = 175+350*i;
      return [shape(ring(x,807,68,68,48),"masonry",i===0 ? "#edbd80" : i===3 ? "#b58067" : "#d2c4ab"),
        gesture(x,855,pose,i===0 ? "#6e3f32" : i===3 ? slate : "#375357",0.94)];
    }),
  );
}

function elevation() {
  const key = {
    brink: "Upper brink", path: "Zigzag path", foot: "Foot of the path", rails: "Between the rails",
    room: "Signal box", step: "Box step", shaft: "Danger-light", mouth: "Tunnel mouth", arch: "Inside the tunnel",
  };
  const pin = (id, offset, major = false) => [key[id], { at: anchors[id], offset, major, kind: "illustrated" }];
  const settlements = Object.fromEntries([
    pin("brink",[27,-9],true), pin("path",[52,-14],true), pin("foot",[6,-32]), pin("rails",[0,48]),
    pin("room",[0,-205],true), pin("step",[0,-40]), pin("shaft",[-46,-100]), pin("mouth",[61,-127],true),
    pin("arch",[0,-12]),
  ]);
  const titleAt = (text, x, y, size, kind = "chamber") => [text, { at:[x,y], size, kind }];
  const titles = Object.fromEntries([
    titleAt("The third evening",786,61,33), titleAt("A man rehearses the wave",786,99,23),
    titleAt("Even in sunlight he listens",590,297,22),
    titleAt("for the bell below",590,347,22),
    ...[
      ["First sunset","A hand shades the eyes"],
      ["In the box","A sleeve hides the face"],
      ["Dawn recalled","Two hands, no wave or cry"],
      ["By the tunnel","The right arm waves again"],
    ].flatMap(([name, caption], i) => [
      titleAt(name,175+350*i,899,23),titleAt(caption,175+350*i,927,17),
    ]),
  ]);
  const detail = (at, offset) => ({at,offset,minZoom:2});
  const places = {
    settlements, titles, details: {
      "Electric bell":detail([557,510],[0,-26]), "Telegraph":detail([611,539],[0,-30]),
      "Iron ladder":detail([905,456],[-14,0]), "Tarpaulin":detail([891,602],[0,23]),
    },
    regions: { "The descent":[20,110,745,598], "At the post":[385,316,577,378],
      "The rehearsal":[732,227,657,461], "Hands and sleeves":[10,710,1380,239] },
  };
  const { brink, path: first, foot, door, step, rails } = anchors;
  const walk = (from, to, via) => ({ from:key[from], to:key[to], via, mode:"land" });
  const passages = [
    walk("brink","path",[[brink[0]-125,top-5],[first[0]+83,top-4]]),
    walk("path","foot",notches.slice(1,-1)), walk("foot","rails",[[foot[0]+33,rails[1]-4]]),
    walk("rails","room",[[686,653],step,door]), walk("foot","room",[[foot[0]+99,632],[717,634],step,door]),
    walk("room","step",[door]), walk("foot","shaft",[[foot[0]+97,632],[817,634]]),
    walk("step","shaft",[[754,630],[899,631]]), walk("shaft","mouth",[[1017,629]]),
    walk("mouth","arch",[[1175,610],[1213,582]]),
  ];
  function journey(id, name, time, note, visits, major = true) {
    const scenes = visits.map(([where, tag, label, lines, note, link]) => ({
      id:id+"/"+tag, place:key[where], label, ...passage(lines), note,
      ...(link && { links:[{label:link[0], hash:"#signal-man-testimony?item="+link[1]}] }),
    }));
    return { name, time, major, refs:[0], note, stops:scenes.map(v=>v.place), visits:scenes };
  }
  const routes = [
    journey("first","The visitor’s call","First evening",
      "Lines 1607–1668 and 1683–1776. The man below turns along the railway before he looks up. The visitor must go some way along the top before he can descend.",[
        ["brink","call","A voice overhead","1607–1624","The visitor shades his eyes against the sunset. The signal-man, at the door with his furled flag, looks along the line. Only a shorter second call makes him look up."],
        ["path","flag","A flag points the way","1626–1648","After a train goes through, the signal-man points out a place some two or three hundred yards along the top. The stone underfoot gets wetter with every turn."],
        ["foot","watch","A man waiting","1650–1668","Low on the zigzag the visitor can see the signal-man again. The walls leave a strip of sky and the red light ahead."],
        ["rails","doubt","Each fears the other","1683–1713","The visitor wonders if the signal-man is a spirit. The signal-man thinks he may have seen the visitor before, by the light."],
        ["room","bell","Two pauses","1727–1741, 1756–1776","Even on a climb out of the shadows the signal-man listens anxiously for his bell. Inside, the visitor hears it during ordinary work. Twice more the man looks out. The visitor insists the bell was silent both times.",["Compare both accounts","pauses"]],
      ]),
    journey("second","The visitor’s return","Next night at eleven",
      "Lines 1835–1863 and 2013–2030. The visitor comes down quietly, watches the signal-man imitate the wave and goes outside with him.",[
        ["path","silence","Without calling","1797–1828, 1835–1839","The signal-man asked him to make no sound. When the clocks strike eleven, the visitor starts down."],
        ["foot","lamp","A white light","1835–1841","The signal-man meets him at the bottom. They shake hands and walk to the box together."],
        ["room","gloss","A silent appeal","1852–1863, 2181–2186","The signal-man shields his face with one arm and waves the other. The visitor puts words to the gesture. Only at the close does he tell us he kept them to himself.",["Read the private words","gloss"]],
        ["step","look","No figure now","1988–2028","The visitor stands on the step and the signal-man in the doorway. Both see the light and neither sees a figure by it. This settles nothing about what sounded yesterday.",["What the men dispute","pauses"]],
      ]),
    journey("third","The visitor’s last walk","Next evening before sunset",
      "Lines 2110–2186. From the same brink the visitor sees the familiar wave. He must go down to learn who is making it and why.",[
        ["brink","wave","An unfamiliar man","2110–2128","A sleeve covers a man’s eyes and his right arm waves. There are men watching him. The danger-light is still out."],
        ["path","rush","A hurried descent","2130–2133","The visitor fears that he should have arranged for someone to watch the signal-man. He rushes down the path."],
        ["foot","men","A question","2133–2143","At the end of his descent the visitor asks the men what has happened. They say the signal-man died that morning."],
        ["shaft","name","The driver named","2145–2157","The spokesman lifts the tarpaulin and describes the engine coming upon the signal-man with his back turned. He calls the driver Tom and asks him to show the visitor what happened.",["The identification","name"]],
        ["mouth","warning","The morning retold","2159–2186","Tom goes back to the tunnel mouth. He says he waved even as he covered his eyes against the impending sight. The visitor hears his own private words in Tom’s account of the warning.",["Compare the words","closing"]],
      ]),
    journey("search","The signal-man’s search","An earlier moonlit night, told on the second visit",
      "Lines 1865–1887. The signal-man alone describes the run into the tunnel and back. The figure vanishes outside it.",[
        ["room","voice","A warning cry","1865–1871","He recalls sitting here when he heard a call. He took up his hand lamp, turned it to red and ran."],
        ["step","door","From the door","1866–1871","He saw a figure waving by the red light. The visitor hears this story only after the demonstration."],
        ["shaft","light","A red light","1867–1875","The signal-man says the figure stood just outside the tunnel in the same pose he has shown the visitor."],
        ["mouth","sleeve","An outstretched hand","1872–1879","He says he nearly touched the sleeve before the figure vanished. He denies seeing it go inside."],
        ["arch","distance","Five hundred yards","1879–1882","He reports running five hundred yards into the tunnel. In his lamp’s light he could see distance marks and moisture on the walls."],
        ["mouth","return","A faster run back","1882–1884","Afraid of the tunnel, he ran out faster than he went in."],
        ["shaft","ladder","Up and down","1883–1885","He searched round the danger-light and climbed the iron ladder to the gallery."],
        ["step","back","Back to the box","1885–1887","He came down and ran back to his post to telegraph along the line."],
        ["room","reply","Both ways clear","1885–1887, 2041–2056","He recalls replies from both directions that all was well. Much later he imagines the response to a fresh alarm he cannot explain."],
      ],false),
  ];
  const levels = {
    label:"From daylight to the line", description:"The heights are schematic. Dickens gives no depth for the cutting.",
    levels:[
      {level:1, code:"I", name:"Upper level", canonical:true, xLeft:45, xRight:896, yTop:118, yBottom:top,
        summary:"Lines 1607–1648. The visitor can see down but must walk along the top to find the path."},
      {level:0, code:"G", name:"Rail level", canonical:true, xLeft:203, xRight:1368, yTop:416, yBottom:701,
        summary:"Lines 1650–1668 and 1727–1741. The signal-man’s work keeps him within earshot of the bell."},
    ],
  };
  return {
    ...base, id:companion, name:"Down the cutting", anchors, scene:scene(), places, passages,
    geography:{chart:"elevation", horizon:floor, allEstimated:true, cartouche:[223,77], levels,
      scale:{label:"A section through the cutting"}},
    note:"The visitor looks down on the third evening, before the light is lit (lines 2110–2128). The exposed box shows the fittings he saw on his first visit (1738–1741). The path and rails fold into one plane and the tunnel turns to face us. Depths, distances, buildings and dress are schematic. The four details below compare gestures from different moments.",
    books:book("Project Gutenberg 1289, lines 1604–2186, counting the header and blank lines. The cutting is unnamed. The search is the signal-man’s recollection. The onlookers see a rehearsal of the driver’s actions.", routes),
  };
}

function save(sheet) {
  const dir = process.argv[2] || path.join("data",sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  const { spec } = writeSheet(dir,sheet);
  if (sheet.anchors) {
    // The kit checks numeric positions before the manifest resolves anchors.
    const map = JSON.parse(fs.readFileSync(spec));
    writeJSON(spec,{...map,anchors:sheet.anchors});
    const names = new Map(Object.entries(sheet.anchors).map(([k,v])=>[v,k]));
    for (const field of ["places","passages"]) {
      const anchored = JSON.stringify(sheet[field],(_,v)=>names.get(v) ?? v);
      writeJSON(path.join(dir,map[field]),JSON.parse(anchored));
    }
  }
  const { bytes, limit } = weigh(spec);
  if (bytes >= limit) throw Error(sheet.id + " exceeds its thumbnail budget");
  console.log(sheet.id, bytes, "/", limit);
}
save(elevation());

// The coda, not the driver, is the point where the two accounts join.
// Linking an earlier statement straight to the engine would suggest Tom
// had heard it. Nothing in the story puts him in the box that night.
function testimony() {
  const visitor = "Visitor", keeper = "Signal-man", speaker = "Spokesman", driver = "Driver";
  const witness = (id, name, role, lines, note) => ({ id, name, role, ...passage(lines), note });
  const witnesses = [
    witness("visitor",visitor,"Narrator","1607–1624, 1852–1863, 2181–2186",
      "The visitor calls down from above. He later supplies words of his own for a gesture and tells us at the close that he never spoke them."),
    witness("keeper",keeper,"At the post","1852–1875, 1988–2011",
      "The signal-man saw no face behind the sleeve. He insists he can tell two kinds of ring apart, even if his visitor cannot hear one of them."),
    witness("spokesman",speaker,"At the shelter","2135–2157",
      "He lifts the tarpaulin, reports the morning death and asks the driver to repeat his demonstration."),
    witness("driver",driver,"At the tunnel","2159–2177",
      "The driver tells the visitor what he called out from the engine. His listeners see the gesture that evening."),
  ];
  const proposition = (id,key,label,lines,summary) => ({id,key,label,summary,...passage(lines),evidence:"primary"});
  const propositions = [
    proposition("first","Hearing","First evening","1756–1776",
      "When the station calls, messages follow. Two other pauses take the signal-man to his door."),
    proposition("second","Imitation","Second night","1852–1875, 1923–1946, 1971–2028",
      "The visitor sees two poses. Only one of them has a cry attached to it in the signal-man’s account."),
    proposition("third","Recognition","Third evening","2110–2186",
      "A bystander names the man at the tunnel. The visitor matches the driver’s warning against a voice and a thought."),
  ];
  const carrier = (id,contentKey,label,medium,lines,note,evidence="primary") =>
    ({id,contentKey,label,medium,...passage(lines),note,evidence});
  const carriers = [
    carrier("messages","Hearing","Ordinary calls","Station bell","1756–1766, 1993–1997",
      "The visitor sees the signal-man read messages and send replies when the station calls. He never questions those rings."),
    carrier("pauses","Hearing","Two pauses","A disputed sound","1768–1776, 1988–2011",
      "Both men recall two interruptions. The signal-man says he heard an unusual vibration. The visitor denies hearing it. Neither claims to have seen the bell move.","disputed"),
    carrier("poses","Imitation","Hands and sleeves","Demonstration","1852–1863, 1923–1946, 2116–2128",
      "One arm covers the eyes as the other waves. The signal-man’s second demonstration uses both hands to cover his face. The wave returns on the third visit."),
    carrier("voice","Imitation","“Look out!”","Reported cry","1865–1875, 1971–1986",
      "The signal-man recalls a cry in the moonlight. In the past week the figure has returned at intervals and the voice has called out again."),
    carrier("thought","Imitation","“clear the way!”","Private words","1858–1863, 2181–2186",
      "The visitor supplies the last part of the appeal as he watches the signal-man wave. He keeps it to himself."),
    carrier("view","Imitation","At the door","A shared look","2013–2028",
      "The men agree there is no figure by the light when they look together. Their agreement concerns a different sense on a different night."),
    carrier("account","Recognition","The morning warning","Evening recollection","2135–2177",
      "The spokesman describes a death. The driver tells the visitor which words he shouted that morning. No listener in this group confirms hearing them at the time."),
    carrier("closing","Recognition","One warning","Coda","2170–2186",
      "The visitor hears the reported cry and then his own unspoken plea in Tom’s account."),
  ];
  const actions = [];
  function action(id, actor, kind, carrier, lines, claim, options = {}) {
    actions.push({id, order:actions.length+1, actor, kind, carrier, claim, ...passage(lines),
      note:claim, evidence:"primary", transmission:"direct", ...options});
  }
  action("ordinary", visitor, "hear", "messages", "1756–1766",
    "Several times the station bell interrupts the conversation and the signal-man answers messages.");
  action("denial", visitor, "report", "pauses", "1768–1776, 1993–1997",
    "The visitor says the bell stayed silent through two more pauses.",{evidence:"disputed"});
  action("wave", keeper, "act", "poses", "1852–1863",
    "His left arm covers his face and his right arm waves. He has never seen the face behind that sleeve.",{recipient:visitor});
  action("gloss", visitor, "compose", "thought", "1858–1863, 2181–2186",
    "The visitor puts an appeal to clear the way into the gesture. The words stay in his head.");
  action("cry", keeper, "report", "voice", "1865–1875",
    "He remembers a figure calling down and crying “Look out!” by the red light one moonlit night.",{transmission:"delayed"});
  action("dawn", keeper, "report", "poses", "1923–1946",
    "Six or seven months later at dawn, both hands cover the face. No cry and no wave.",{transmission:"delayed"});
  action("again", keeper, "report", "voice", "1971–1986",
    "For a week the figure has come and gone. He reports the call “Below there! Look out! Look out!”",{transmission:"delayed"});
  action("vibration", keeper, "hear", "pauses", "1988–2011",
    "He says he heard a peculiar vibration twice. He never claimed the bell moved visibly.",
    {evidence:"disputed",transmission:"delayed"});
  action("empty", visitor, "report", "view", "2013–2028",
    "On the second night both men look towards the light together. Neither sees a figure.",{recipient:keeper});
  action("rehearsal", visitor, "report", "poses", "2110–2128",
    "From the brink he sees a man rehearse the wave before a group. The man’s name comes later.");
  action("name", speaker, "report", "account", "2135–2157",
    "The spokesman says the signal-man died that morning and calls on Tom, the driver, to show how.",{recipient:visitor});
  action("warning", driver, "report", "account", "2159–2177",
    "Tom recalls calling “Below there! Look out! Look out! For God’s sake, clear the way!”",
    {recipient:visitor,transmission:"delayed"});
  action("heard", visitor, "hear", "account", "2168–2177",
    "The visitor hears Tom repeat the morning warning in answer to his question.");
  action("echo", visitor, "report", "voice", "1984–1986, 2170–2171, 2181–2186",
    "The visitor recognizes the cry the signal-man recited to him.",{output:"closing"});
  action("private", visitor, "report", "thought", "1861–1863, 2170–2171, 2181–2186",
    "He also recognizes the words he gave the gesture in his own mind.",{output:"closing"});
  const attribution = (id,carrier,label,speaker,status,lines,note) =>
    ({id,carrier,label,speaker,status,...passage(lines),note});
  const attributions = [
    attribution("sound","pauses","Did the bell ring?",keeper,"disputed","1988–2011",
      "The signal-man hears a vibration. The visitor denies a ring. Neither says the bell moved."),
    attribution("unsent","messages","An unsent alarm",keeper,"excluded","2041–2056",
      "He imagines his superiors asking where the danger lies. He sends no such telegram."),
    attribution("two-voices","closing","Who supplied the words?",visitor,"primary","2170–2186",
      "The driver’s cry joins a warning heard by the signal-man to words only the visitor thought."),
  ];
  const spec = {
    work:title, kicker:"Charles Dickens · The Signal-Man", title:"Who put words to the wave?",
    subtitle:"A reported cry and a private thought",
    edition:"Three Ghost Stories · Project Gutenberg 1289",
    colophon:"Follow the two echoes into the closing paragraph. Only the visitor tells us what passed through his mind.",
    propositions, carriers, witnesses, actions, attributions,
  };
  const dynamic = {
    defaultMode:"all", clickAction:"trace",
    modes:[{id:"all",label:"All accounts"},{id:"firsthand-only",label:"Direct access"},
      {id:"disputed-highlight",label:"Disputes and delays"}],
    lenses:[{id:"all",label:"All voices"}, ...witnesses.map(w=>({id:w.id,label:w.name,group:"People"})),
      ...carriers.map(c=>({id:c.id,label:c.label,group:"Sounds and gestures"}))],
    scrubber:{ kind:"stage",label:"Order of telling",min:0,max:actions.length-1,step:1,playable:true,nullable:true,
      nullLabel:"All three visits",stops:actions.map((a,value)=>({value,id:a.id,label:a.order+" · "+a.actor, detail:a.claim})) },
    presets:[
      {id:"rings", label:"Two pauses", focusId:"pauses", note:"Compare the men’s accounts of the same two interruptions."},
      {id:"silence", label:"At dawn", step:5, focusId:"dawn", note:"The visitor sees mourning in this second pose."},
      {id:"words", label:"The last words", focusId:"closing", note:"Trace each part of the driver’s cry back through the visitor’s memory."},
    ],
  };
  return {
    ...base, id:companion+"-testimony", name:"Two voices in a warning",
    note:"Read in order of disclosure. The signal-man looks back on earlier sightings and the driver on the morning accident. The final two links compare phrases in the visitor’s memory. They give the driver no access to the visitor’s thoughts.",
    geography:{chart:"diagram",archetype:"testimony",spec,dynamic},
    books:book("Project Gutenberg 1289, lines 1604–2186 including the header and blank lines in the count. All accounts reach us through the visitor. The men at the tunnel see a rehearsal that evening."),
  };
}
save(testimony());
