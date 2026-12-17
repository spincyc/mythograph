// node tools/generators/open-window.js [data/<sheet-id>]
// Saki, The Open Window. Line numbers count the raw UTF-8 lines in PG 269.
// The two drawings of the spaniel deliberately share the same outline.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const plate = require("../../data/plates/stories.json")["the-open-window"];

const companion = "open-window", title = "The Open Window";
const sources = [plate.sources[0][1]];
const limits = "Lines count from the start of David Price’s text of Beasts and Super-Beasts, including blank lines. The story runs from 1256 to 1395. Vera alone supplies the bog and the grave by the Ganges. The narrator leaves the singer and the man in the white coat unnamed.";
const common = { companion, title, author: "Saki (H. H. Munro)", category: "Literary & historical", sources, preview: [0, 0, 1400, 960] };
const source = (lines, note) => ({ locator: "ll. " + lines, refs: [0], note });
const book = routes => ({ title, sources, limits, routes });
const label = (x, y, size, kind = "chamber") => ({ at: [x, y], size, kind });
const rect = (x, y, w, h, tint, kind = "interior", hatch) => K.shape(K.box(x, y, w, h), kind, tint, hatch);
const wood = "#704330", oak = "#a5714c", cream = "#f9efd9", brass = "#d6a452";
const green = "#395e58", red = "#9d362d";
const floor = 565, drive = 857;
const room = "Receiving room", door = "Hall door", gravel = "Gravel drive", gate = "Front gate";
const lawn = "Lawn", opening = "French window", road = "Road", hedge = "Hedge";

function spaniel(x, y, scale) {
  // Loose ears, a low head and a long feathered tail. The lawn dog faces left.
  const fur = (points, tint, kind = "roof") => K.shape(K.smooth(points, 3, true), kind, tint);
  const leg = (x, skew, color) => K.shape([[x,-16],[x+skew,-5],[x+skew-4,-2],[x+skew-3,0],
    [x+skew+3,0],[x+skew+4,-5],[x+6,-17]], "roof", color);
  return K.place(K.group(
    leg(-13, -4, wood), leg(5, 6, wood),
    fur([[13,-23],[24,-22],[31,-18],[38,-17],[34,-14],[29,-14],[22,-18],[14,-18]], oak),
    fur([[-21,-25],[-6,-24],[11,-25],[18,-22],[18,-15],[11,-10],[0,-13],[-12,-11],[-18,-13]], "#985027"),
    leg(-16, 2, "#985027"), leg(11, -3, "#985027"),
    fur([[-29,-25],[-25,-30],[-19,-29],[-15,-23],[-18,-17],[-24,-16],[-31,-15],[-35,-20],[-30,-21]], "#b36736"),
    fur([[-22,-26],[-16,-27],[-12,-21],[-12,-13],[-16,-9],[-21,-11],[-22,-18]], wood, "metal"),
    K.shape(K.ring(-34, -20, 2.5, 1.7), "metal", "#30241c"),
    K.shape(K.ring(-26, -23, 1.1), "metal", "#30241c"),
    K.line([[-32,-17],[-28,-18],[-25,-17]], 0.65),
    K.times(3, i => K.line([[-20 + i*2,-22],[-19 + i*2,-17],[-19 + i*2,-14]], 0.42))
  ), x, y, { scale });
}

function frontispiece() {
  const cx = 841, cy = 113;
  return K.group(
    rect(36, 30, 1328, 166, "#f0dfbd"),
    [46,180].map(y => K.line([[456,y],[724,y],[735,y+4],[746,y],[cx-28,y]], 1.2)),
    [46,180].map(y => K.line([[cx+28,y],[961,y],[972,y+4],[983,y],[1333,y]], 1.2)),
    [85,79,71].map((r,i) => K.shape(K.ring(cx, cy, r, r, 64), ["metal","roof","interior"][i], [wood,brass,cream][i])),
    spaniel(cx, cy+27, 1.8),
    K.times(5, i => K.line([[cx-31+12*i,cy+32],[cx-23+12*i,cy+32]], 1.1))
  );
}

// Each leaf swings into the room. The view of the lawn between them stays
// entirely open. No path for the party heads out through the hall door.
function casement(x, flip) {
  const post = (u, v) => [-93*u, 246-29*u + (floor-246+47*u)*v];
  const pane = (a, b, c, d, tint, kind) => K.shape([post(a,b),post(c,b),post(c,d),post(a,d)], kind, tint);
  return K.place(K.group(
    pane(0,0,1,1,wood,"roof"), pane(.03,.01,.96,.99,"#ebcd92","masonry"),
    K.times(2, col => K.times(5, row => {
      const u = .09 + col*.43, v = .039 + row*.187;
      return [pane(u,v,u+.37,v+.173,"#adc7bf","glass"), K.stroke([post(u+.08,v+.115),post(u+.24,v+.049)])];
    })),
    K.shape(K.ring(-88,416,3,7), "metal", brass),
    K.line([[-87,416],[-78,414]], 2)
  ), x, 0, { flip });
}

function hunter(x, coat, tint) {
  const scale = 10.25;
  return K.group(
    F.person(x, floor-7, { scale, dress: "coat", tint, hat: "brim", flip: true, pose: "walk" }),
    // A gun tucked under each arm. The returning coat lies over shoulders.
    K.shape([[x+42,439],[x+37,450],[x+15,454],[x-17,475],[x-20,469],[x+12,447]], "roof", wood),
    K.line([[x-17,471],[x-65,502]], 3.8),
    coat && [
      K.shape([[x-11,424],[x-25,439],[x-13,454],[x-8,438],[x+7,444],[x+18,503],
        [x+33,509],[x+42,494],[x+24,435],[x+13,423]], "glass", "#fffdf2"),
      K.line([[x+17,436],[x+22,463],[x+33,502]], 1.1),
    ]
  );
}

function atDusk() {
  const x = 698, right = 1232, width = right-x, s = 10.25;
  const frame = (left,top,w,h) => [rect(left-6,top-6,w+12,h+12,wood,"roof"),rect(left,top,w,h,oak,"masonry")];
  const rng = K.dice(269);
  return K.group(
    rect(88,213,1264,floor-213,"#e9cb99","cutaway"),
    // Panelling and the open hall door, seen from inside.
    rect(89,434,598,131,oak,"roof"), rect(89,431,598,9,wood,"roof"),
    K.times(6, i => frame(243+i*70,459,53,89)),
    frame(122,287,103,278), rect(131,296,85,269,"#3d3834","foundation","diagonal"),
    rect(106,275,135,13,wood,"roof"), rect(116,265,115,9,oak),
    K.shape([[130,297],[101,288],[101,569],[130,565]], "masonry", oak),
    K.shape(K.ring(109,440,4), "metal", brass),
    // The open window. The ridgeline is a silhouette behind the lawn.
    frame(x-9,229,width+18,335), rect(x,242,width,floor-242,"#9bb5bf","glass"),
    K.shape([...K.smooth([[x,384],[x+90,362],[x+240,379],[x+382,345],[right,366]],15),
      [right,525],[x,525]],"masonry","#728989","horizontal"),
    K.shape([...K.rough([[x,401],[x+84,389],[x+157,401],[x+282,386],[x+410,396],[right,377]],
      { levels:4, amp:12, seed:1326, closed:false }),[right,465],[x,465]],"roof","#537268"),
    K.shape([[x,410],[x+153,420],[x+338,404],[right,417],[right,floor],[x,floor]],"interior","#a5a96f","diagonal"),
    K.times(32, () => {
      const left = rng(x+15,right-30), y = rng(425,549);
      return K.stroke([[left,y],[left+8,y-1],[left+13,y]],"metal",green);
    }),
    casement(x,false), casement(right,true),
    rect(84,203,1275,12,wood,"roof"), rect(94,215,547,9,brass,"metal"),
    // The room at the instant Framton turns from Vera to the window.
    rect(83,floor,1275,17,wood,"roof"), rect(225,floor-5,389,17,red,"roof","cross"),
    K.times(21,i => K.shape(K.ring(236+18*i,floor+3,5,5,4), "interior",brass)),
    F.person(301,floor-6,{scale:s,pose:"point",dress:"gown",tint:green}),
    F.chair(408,floor-6,{scale:s,back:11,tint:wood}),
    F.person(420,floor-6,{scale:s,pose:"sit",tint:"#52627a"}),
    F.person(547,floor-6,{scale:s*.93,pose:"hold",dress:"gown",hat:"long",tint:red}),
    hunter(790,true,green),hunter(915,false,wood),hunter(1040,false,"#505956"),
    spaniel(1149,floor-7,1.82)
  );
}

function bicycle(x, y) {
  const wheel = dx => [
    K.line(K.arc(dx,-43,43,43,0,360,40), 4.2),
    K.line(K.arc(dx,-43,39,39,0,360,40), 1),
    K.times(12,i => {
      const a = i*Math.PI/6;
      return K.line([[dx,-43],[dx+39*Math.cos(a),-43+39*Math.sin(a)]],.75);
    }),
    K.shape(K.ring(dx,-43,4),"metal",brass)
  ];
  return K.place(K.group(wheel(-64),wheel(64),
    K.line([[-64,-43],[-30,-102],[-9,-43],[-64,-43],[-31,-96],[41,-96],[-9,-43]],4),
    K.line([[64,-43],[33,-119],[7,-119],[11,-130]],4),
    K.line([[-32,-110],[-28,-96]],4), K.line([[-45,-110],[-18,-110]],6),
    K.line(K.arc(-9,-43,12,12,0,360,18),2.5), K.line([[-19,-52],[3,-33]],2),
    F.person(-28,-110,{pose:"ride",turn:12,scale:10.2,tint:"#74453d",hat:"cap"})
  ), x, y, { flip:true, scale:.89 });
}

function flight() {
  const rng = K.dice(1380);
  return K.group(
    // The left sweep carries the reader out onto the drive below the room.
    K.shape([[131,floor],[215,floor],[178,635],[178,748],[210,811],[308,drive],
      [1350,drive],[1350,drive+18],[182,drive+18],[91,844],[47,770],[47,682],[68,610]],"interior","#c4a57e","horizontal"),
    rect(254,drive,1094,19,"#c2ae8e","masonry","diagonal"),
    K.times(37,() => {
      const left = rng(128,609), y = rng(drive+3,drive+15);
      return K.stroke([[left,y],[left+4,y-1],[left+8,y]],"metal",wood);
    }),
    // A gate seen edge on and a second leaf foreshortened. The text gives no
    // dimensions or handedness, so these angles carry no geographic bearing.
    [555,677].map(x => [rect(x,694,25,163,oak,"masonry","brick"), rect(x-5,681,35,13,wood,"roof"),
      K.shape(K.ring(x+12,670,12),"metal",brass)]),
    K.times(4,i => rect(491+17*i,738-i*7,9,119+i*7,green,"roof")),
    [769,825].map(y => rect(487,y,70,8,wood,"roof")),
    F.person(386,drive,{scale:10.9,pose:"run",tint:"#52627a"}),
    // His hat hangs from the trailing hand.
    K.place(K.group(
      K.shape([[-14,3],[-11,25],[11,25],[14,3]],"roof",wood),
      K.shape(K.ring(0,3,25,4,18),"metal",wood)
    ),355,drive-103,{turn:28}),
    K.line([[423,711],[430,723],[465,843]],4),
    K.shape([[752,drive],...K.rough([[749,763],[783,738],[812,750],[862,733],[905,769]],{levels:2,amp:13,closed:false}),[910,drive]],"roof","#788345","cross"),
    K.times(21, () => {
      const x = rng(764,884), y = rng(758,845), d = rng(-13,13);
      return [K.stroke([[x,y],[x+d,y-14]]), K.stroke([[x+d/2,y-7],[x+d/2+8,y-10]])];
    }),
    bicycle(1040, drive),
    K.times(3, i => K.line([[1160+i*20,775+25*i],[1250+i*28,775+25*i]], 1.3))
  );
}

function elevation() {
  const anchors = {
    room: [419,floor+30], door: [157,floor+30], opening: [709,floor+30], lawn: [1116,floor+30],
    gravel: [331,drive+31], gate: [628,drive+31], road: [1119,drive+31], hedge: [836,drive+31],
    turn: [101,697], threshold: [867,floor+24]
  };
  const spot = at => ({ at, offset: [0,24], major: true });
  const places = {
    settlements: {
      [room]: spot(anchors.room), [door]: spot(anchors.door), [opening]: spot(anchors.opening),
      [lawn]: spot(anchors.lawn), [gravel]: spot(anchors.gravel), [gate]: spot(anchors.gate),
      [road]: spot(anchors.road), [hedge]: spot(anchors.hedge)
    },
    titles: {
      "Vera to Framton": label(590,94,16,"polity"), "Lost with the men": label(590,139,28,"warning"),
      "Vera to the household": label(1145,94,16,"polity"), "The reason he ran": label(1145,139,28,"warning"),
      "First he looks at Vera": label(423,299,21),
      "Then he turns": label(423,334,21),
      "A brown spaniel follows three men": label(966,310,24),
      "Framton runs for the gate": label(340,661,22),
      "A cyclist turns into the hedge": label(1030,661,22)
    },
    details: {
      "Mrs Sappleton": { at:[301,376],offset:[0,-11],minZoom:2 },
      "Framton": { at:[420,415],offset:[0,-12],minZoom:2 },
      "Vera": { at:[547,389],offset:[0,-12],minZoom:2 },
      "Coat over shoulders": { at:[789,377],offset:[0,-15],minZoom:1.7 },
      "Tired spaniel": { at:[1148,492],offset:[0,-12],minZoom:1.7 }
    }
  };
  const leg = (from,to,via) => ({ from, to, via, mode:"land", directed:true });
  const passages = [
    leg(room,door,[[299,floor+26]]),
    leg(door,gravel,[[115,627],anchors.turn,[114,790],[178,854],[237,880]]),
    leg(gravel,gate,[[484,drive+24]]),
    leg(lawn,opening,[anchors.threshold]),
    leg(opening,room,[[551,floor+25]]),
    leg(road,hedge,[[1000,drive+22],[946,drive+24]])
  ];
  const visit = (id,place,label,lines,note,links = []) => ({
    id, place, label, ...source(lines,note),
    links: links.map(([label,item]) => ({ label, hash: "#open-window-testimony?item=" + item }))
  });
  const route = (name,note,tint,visits) => ({ name, note, major:true, tint, refs:[0], stops: visits.map(v => v.place), visits });
  const routes = [
    route("Framton Nuttel","Lines 1360–1379. Mrs Sappleton announces the party. Framton looks at Vera first. He takes the hall door while the men approach the window.",red,[
      visit("caller/turn",room,"A look at Vera","1360–1367","Framton tries to express sympathy. Vera’s horrified stare sends him round in his seat to look out.",[["What Vera told him","bog"]]),
      visit("caller/flight",door,"Hat and stick","1373–1378","A young voice sings. Framton grabs his things and bolts. He gives no reason.",[["Compare the refrain","refrain"]]),
      visit("caller/drive",gravel,"Barely noticed","1376–1378","Along with the door and gate, the drive barely registers as he runs."),
      visit("caller/gate",gate,"Out of earshot","1376–1379","The gate ends Framton’s part in the visit. Vera can now tell the household what she says he confided to her.",[["Vera’s explanation","cemetery"],["Who believes it?","answer"]])
    ]),
    route("The coat bearer","Lines 1369–1375 and 1381–1383. Three figures approach with a dog. Saki singles out the wearer of the white mackintosh as he comes in.",green,[
      visit("bearer/lawn",lawn,"At their heels","1369–1374","The white coat hangs over shoulders. A tired brown spaniel follows the three men across the lawn.",[["Compare coat positions","coat"],["The missing dog","loss"]]),
      visit("bearer/window",opening,"The usual way in","1381–1383","The man in the white coat comes in through the open window. Most of the mud has dried, he says.",[["The aunt’s carpets","mud"]]),
      visit("bearer/question",room,"Who ran away?","1381–1387","The newcomer asks who fled. Mrs Sappleton identifies the caller and compares his behaviour to seeing a ghost.",[["The aunt’s reply","ghost"]])
    ]),
    route("The cyclist","Lines 1376–1379. The cyclist avoids a collision with Framton. No words pass between them in the account.","#434975",[
      visit("cyclist/road",road,"On the road","1378–1379","The cyclist comes along the road as Framton flees. The direction of approach is a drawing choice."),
      visit("cyclist/swerve",hedge,"A near collision","1378–1379","The rider has to run into the hedge. Saki gives no account of an injury.",[["The cost of flight","swerve"]])
    ])
  ];
  return {
    ...common, id:companion, name:"Two ways through",
    note:"Follow the spaniel from Vera’s first tale to her second. The room shows the instant Framton looks out. Below it, the drive curves round to show his flight and the cyclist’s swerve. The coat bearer enters later. The two scenes share ground level. Dimensions, poses, dress, window panes, panelling and the sweep of the drive are illustrative. The dog above stands for the two stories. The distant landscape is decorative.",
    geography:{ chart:"elevation", horizon:drive, cartouche:[241,62], allEstimated:true, scale:{ label:"October twilight · two moments" } },
    levels: { label:"One threshold", description:"The lower scene continues outside at ground level.",
      levels:[{ level:0, code:"G", name:"Room", canonical:true, xLeft:120, xRight:1232, yTop:224, yBottom:floor,
        summary:"The lawn opens off the room." }] },
    scene:K.group(frontispiece(),atDusk(),flight()), anchors, places, passages, books:[book(routes)]
  };
}

function testimony() {
  // Keep Vera’s two stories independent. The evidence for the act of telling
  // them is direct, but her attributions to her aunt and her caller are not.
  const propositions = [], carriers = [], actions = [], witnesses = [], attributions = [];
  const track = (id,label,medium,subject,lines,note,evidence="primary") => {
    const key = id + "-claim";
    const proof = source(lines,note);
    propositions.push({ id:key, key, label:subject, evidence, ...proof, summary:proof.locator + " · " + note });
    carriers.push({ id, label, medium, contentKey:key, evidence, ...proof });
  };
  track("visit","A letter and a visit","Framton’s reply","About four years","1278–1296",
    "His sister stayed about four years ago. Framton knows little beyond the name and address. Vera puts the tragedy three years back.");
  track("loss","Vera’s first tale","The moor","A spaniel lost","1308–1324",
    "Vera tells Framton that three men vanished in a bog. A little brown spaniel went missing with them. She attributes the details of their departure to her aunt.","disputed");
  track("carpets","Her aunt’s greeting","The marshes","Mud on the carpets","1334–1347",
    "Mrs Sappleton expects her husband and brothers back from shooting. The window is their usual way in. She worries about mud on her carpets.");
  track("return","The view at dusk","The open window","A spaniel in sight","1360–1379",
    "The hostess announces the party. Framton turns from Vera to the lawn. Three armed men draw near with a tired brown spaniel. A voice sings and Framton bolts.");
  track("absence","The newcomer’s question","By the window","A guest gone","1381–1387",
    "The man in the white coat asks who fled. Mrs Sappleton can name the guest. She has no farewell from him to report.");
  track("dogs","Vera’s second tale","The Ganges","The spaniel blamed","1389–1395",
    "Vera now makes the spaniel explain the stranger’s departure. Only her account puts a pack of dogs over a grave by the Ganges.","disputed");

  const witness = (id,name,lines,note) => {
    const proof = source(lines,note);
    witnesses.push({ id, name, ...proof, note:proof.locator + " · " + note });
  };
  const caller = "Framton", niece = "Vera", aunt = "Mrs Sappleton", man = "Coat bearer", listeners = "Household";
  witness("framton",caller,"1281–1293, 1344–1347, 1376–1379","The guest speaks of his sister’s visit. Later he thinks in terms of the anniversary. His flight ends his part in the conversation.");
  witness("vera",niece,"1295–1326, 1389–1395","Vera gives a different explanation of the dog to each audience. Saki’s closing line credits her with an unusual speed of invention.");
  witness("aunt",aunt,"1326–1338, 1385–1387","The hostess arrives after the bog story. She expects her family home and later describes the caller’s abrupt departure.");
  witness("bearer",man,"1381–1383","He saw a man run away and wants a name. His greeting suggests the husband, though the narrator identifies him by his coat.");
  witness("household",listeners,"1389–1395","The people left behind are the audience for Vera’s new story. No reply follows.");

  const act = (id,actor,kind,carrier,lines,claim,recipient,transmission="direct") => {
    actions.push({ id, order:actions.length+1, actor, kind, carrier, recipient, claim, transmission,
      evidence:transmission === "hearsay" ? "disputed" : "primary", ...source(lines,claim) });
  };
  act("sister",caller,"report","visit","1281–1293","His sister stayed about four years ago. He knows only his hostess’s name and address.",niece);
  act("date",niece,"hear","visit","1295–1296","Vera dates the loss after the sister’s stay, picking up Framton’s own words.");
  act("bog",niece,"report","loss","1295–1296, 1308–1324","Vera puts the loss three years back. She says her aunt still waits for three men and a spaniel.",caller,"hearsay");
  act("heard",caller,"hear","loss","1326–1332","Asked if Vera has amused him, the visitor tells her aunt he found her interesting.");
  act("mud",aunt,"report","carpets","1334–1338","The hunters will be home soon and will spoil her carpets.",caller);
  act("anniversary",caller,"act","loss","1340–1347","He tries to change the subject. He thinks he has called on the anniversary.");
  act("look",caller,"act","return","1360–1372","He turns from Vera’s horrified face to three men and a brown spaniel on the lawn.");
  act("flight",caller,"act","return","1373–1379","A young voice sings. Framton flees through the hall door and down the drive.");
  act("question",man,"report","absence","1381–1383","Coming in through the window, the man asks who ran away.",aunt);
  act("ghost",aunt,"report","absence","1385–1387","She names Framton and says he acted as though he had seen a ghost.",man);
  act("cemetery",niece,"report","dogs","1389–1393","Vera says Framton feared dogs after a pack kept him in a grave overnight. She blames the spaniel.",listeners,"hearsay");

  const margin = (id,label,carrier,speaker,status,lines,note) =>
    attributions.push({ id,label,carrier,speaker,status,...source(lines,note) });
  margin("coat","Arm or shoulders?","return","Vera and the narrator","attested","1319–1321, 1369–1372",
    "Vera puts a white coat over an arm. One man returns with it over his shoulders. The two moments differ.");
  margin("refrain","Who sings?","return","Vera","inferred","1320–1322, 1373–1374",
    "Vera names Ronnie. The young voice at dusk adds a few words to the refrain and goes unnamed.");
  margin("swerve","Who pays for it?","return","Narrator","attested","1376–1379",
    "A cyclist has to steer into the hedge to miss Framton.");
  margin("motive","Did he fear dogs?","dogs","Vera","disputed","1363–1372, 1389–1393",
    "Framton feels a chill of fear before he looks outside. Only Vera says that he confessed a fear of dogs.");
  margin("answer","Who believes Vera?","dogs","Narrator","unknown","1389–1395",
    "Framton has gone. Saki remarks on Vera’s quick invention. The story ends before any reply.");
  return {
    ...common, id:"open-window-testimony", name:"Vera’s two audiences",
    note:"At dusk a brown spaniel comes into view. Framton has already heard that a dog went missing. After his flight Vera makes the dog the reason he ran. Follow the accounts in speaking order. The broken lines from Vera mark what she attributes to others. The last story has an audience but no recorded reply.",
    geography: {
      chart:"diagram", archetype:"testimony", kicker:"Saki · The Open Window", edition:"Beasts and Super-Beasts · John Lane, 1914",
      subtitle:"Who can challenge Vera’s second tale?",
      spec:{ title:"One spaniel, two audiences", work:title,
        colophon:"Follow Framton to his last turn. The household hears the cemetery story after he leaves.",
        propositions, carriers, actions, witnesses, attributions }
    },
    books:[book([])]
  };
}

function write(view, dir) {
  const { spec } = writeSheet(dir,view);
  if (view.anchors) {
    // The kit checks positions numerically. Keep the names in the delivered files.
    const map = JSON.parse(fs.readFileSync(spec,"utf8"));
    const names = new Map(Object.entries(view.anchors).map(([key,p]) => [p,key]));
    for (const field of ["places","passages"]) {
      const text = JSON.stringify(view[field],(_,value) => names.get(value) ?? value);
      writeJSON(path.join(dir,map[field]),JSON.parse(text));
    }
    writeJSON(path.join(dir,"levels.json"),view.levels);
    writeJSON(spec,{ ...map, anchors:view.anchors, levels:"levels.json" });
  }
  const { bytes,limit } = weigh(spec);
  if (bytes >= limit) throw Error(view.id + " over budget");
  console.log(view.id, bytes, "of", limit, "bytes");
}
if (require.main === module) {
  const out = process.argv[2];
  for (const view of [elevation(), testimony()]) {
    if (!out || path.basename(out) === view.id) write(view, out || path.join(__dirname,"../../data",view.id));
  }
}
