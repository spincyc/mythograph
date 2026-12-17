// node tools/generators/river-of-stars.js [data/river-of-stars[-VIEW]]
// All page numbers below count PDF leaves, including Roc’s title page.
const assert = require("node:assert/strict");
const path = require("node:path");
const { readFileSync } = require("node:fs");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { wood } = require("../kit/map");
const { tree, regions } = require("../kit/tree");
const group = "river-of-stars";
const title = "River of Stars";
const plate = require("../../data/plates/kay.json")[group];
const source = row => plate.sources[plate.events[row - 1][3] - 1][1];
const roc = source(7), publisher = source(10), letter = source(18);
const cite = (pages, note) => ({ locator: "I · Roc PDF " + pages, refs: [0], note });
const atInn = (scene, note) => ({ locator: "VIII · " + scene, refs: [1], note });
const volume = (sources, limits, routes = []) => ({ sources, books: [{ title, limits, sources, routes }] });
const last = "Daiyan wounds a man in the thigh with his sixth shot. The last man he shoots dies by the trees. Wang counts the wounded man as the seventh death. Another guard kills him where he lies.";
const irony = "Wang’s praise for the guard’s courage is ironic.";
const papers = "Wang Fuyin keeps copies of his early writing. The dispatch and the memoir he writes in old age both come from the same observer.";

function reckoning() {
  const spec = [];
  const mark = m => spec.push(m);
  const text = (x, y, text, size, style = "label", tint) => mark({ mark: "text", at: [x,y], text, size, style, tint });
  const rule = (points, weight = 1, tint) => mark({ mark: "rule", points, weight, tint });
  const card = (id, box, title, text, evidence, tint, size = 27, shape = "plain") =>
    mark({ mark: "card", id, box, title, text, shape, tint, size, ...evidence });
  const link = (id, from, to, name, evidence, tint) =>
    mark({ mark: "link", id, from, to, name, ...evidence, tint, weight: 3, arrow: "end" });
  const published = { locator: plate.events[9][0], refs: [1], note: plate.events[9][2] };
  const tally = cite("25–27 · the memoir", last + " " + irony);
  const copies = cite("26–27 · the saved papers", papers);

  text(892, 80, "Who killed the seventh outlaw?", 44, "title");
  text(892, 126, "The sixth arrow leaves a man alive.", 25, "caption");
  rule([[458,154],[1330,154]], 1);
  // The seven deaths stay fixed as the reader changes accounts.
  // Six arrowheads descend to one bracket. The last shaft has two hands.
  const xs = [408,510,612,714,816,918,1180];
  const six = xs.slice(0,6);
  mark({ mark: "band", box: [1008,174,344,490], tint: "red" });
  text(201,225,"Seven deaths",18,"heading");
  xs.forEach((x,i) => {
    const tint = i < 6 ? "teal" : "red";
    mark({ mark: "dot", at: [x,215], r: i < 6 ? 16 : 23, tint });
    const y = i < 6 ? 326 : 284;
    rule([[x,244],[x,y-10]],3,tint);
    mark({ mark:"shape", points:[[x-8,y-20],[x,y],[x+8,y-20],[x,y-15]], fill:tint, tint });
    if (i < 6) for (const d of [248,255,262])
      rule([[x-8,d-6],[x,d],[x+8,d-6]],1.5,tint);
  });
  rule([[six[0],334],[six[0],346],[six.at(-1),346],[six.at(-1),334]],3,"teal");
  rule([[663,346],[663,371]],3,"teal");
  card("memoir", [54,355,294,112], "Wang Fuyin", "Memoir · chapter I", copies, "ink", 31, "page");
  card("six", [384,375,558,93], "Six by Daiyan", "Four ahead and two behind", cite("24–27", "The arrows account for all four men blocking the road and two of the three behind the riders. Wang makes a separate reckoning for the third."), "teal", 53);
  card("wound", [1026,295,308,70], "Daiyan wounds", "A man falls on the road", cite("25 · the sixth shot", last), "red", 30);
  card("seventh", [1030,414,300,82], "Another guard kills", "Wang’s ironic praise", tally, "red", 28, "box");
  link("two-bowmen", "wound", "seventh", "Two bowmen, one death", tally, "red");
  rule([[48,521],[1352,521]],1);
  card("publisher", [54,544,294,105], "Publisher", "Book description", published, "ink", 31, "page");
  rule([[408,549],[408,559],[1180,559],[1180,549]],3,"teal");
  for (const x of six.slice(1)) rule([[x,549],[x,559]],2,"teal");
  card("seven", [470,566,645,90], "All seven by Daiyan", "One boy takes every life", published, "teal", 42);
  rule([[48,685],[1352,685]],1);
  text(387,734,"One observer, two records",18,"heading");
  card("dispatch",[56,770,281,102],"Official dispatch","Wang reports the ambush",cite("26 · the inquiry","Wang records the encounter in the same report as his investigation of a village murder."),"ink",26,"page");
  card("papers",[458,770,260,102],"Later memoir","Wang consults his copies",copies,"ink",26,"page");
  link("reuse","dispatch","papers","Wang reuses his papers",copies,"ink");
  rule([[784,724],[784,893]]);
  text(1068,734,"How old was Daiyan?",18,"heading");
  card("fifteen",[812,770,241,99],"Fifteen","Wang’s account",cite("22, 27","The ride takes Daiyan farther from Shengdu than he has ever been in his fifteen years. Wang keeps his age steady."),"teal",37);
  card("twelve",[1078,770,250,99],"Twelve","Some retellings",cite("27 · age variants","The narrator mentions versions that make the boy younger. Wang insists that Daiyan is fifteen."),"red",37);
  return {
    name: "The seventh death",
    ...volume([roc,publisher], "Only the narrator’s account of Wang’s papers survives here. The publisher gives a different attribution."),
    note: "Read the dots as deaths. Only the last column changes hands. The memoir counts the wounded man last, although Daiyan shoots him sixth. " + papers,
    geography: { chart:"diagram", archetype:"board", subtitle:"East of Shengdu · chapter I", cartouche:[242,108], spec },
  };
}

function write(dir, sheet) {
  const { anchors, ...body } = sheet;
  const { spec } = writeSheet(dir, body);
  // The kit first checks concrete positions. Store the names on disk to
  // keep road vertices, landmarks and route stops on the same points.
  if (anchors) {
    const names = new Map(Object.entries(anchors).map(([k,p]) => [p,k]));
    const resolve = v => names.get(v) ?? (Array.isArray(v) ? v.map(resolve)
      : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k,p])=>[k,resolve(p)])) : v);
    writeJSON(spec, { ...JSON.parse(readFileSync(spec, "utf8")), anchors });
    for (const key of ["land","places","passages"]) writeJSON(path.join(dir,key+".json"),resolve(body[key]));
  }
  const { bytes, limit } = weigh(spec);
  console.log(body.id, bytes, "bytes");
  assert.ok(bytes < limit);
}
const views = { "": reckoning, "-road": ambush, "-timeline": sounds, "-kin": families };
for (const [suffix, build] of Object.entries(views)) {
  const id = group + suffix;
  if (!process.argv[2] || path.basename(process.argv[2]) === id)
    write(process.argv[2] || path.join(__dirname,"../../data",id), {
      id, title, author:"Guy Gavriel Kay", category:"Fantasy", companion:group, preview:[0,0,1400,960], ...build(),
    });
}

// Page positions let the two sound traces bracket the narrator’s jump to old age.
// A dial would assign clock times to shots that are over in moments.
function sounds() {
  const books = [title];
  const tracks = [
    ["birds","Birdsong","By the river","#317368"],
    ["gibbons","Gibbons","North slopes","#8f5825"],
    ["road","On the road","Daiyan","#8e3836"],
    ["papers","On paper","Wang Fuyin","#405d83"],
  ].map(([id,label,sublabel,tint]) => ({ id, label, sublabel, tint, kind:"thread" }));
  const events = [];
  function beat(track, t, id, name, date, note, kind = "milestone", pages = t) {
    events.push({ track, t, id, name, date, kind, books, major:true, ...cite(pages, note) });
  }
  beat("birds",21,"change","Different birds","Unseen water","A change in birdsong gives the riders a clue to the river beyond the forest.");
  beat("birds",23,"quiet","Birds fall silent","Four men ahead","As the four step out, Daiyan can still hear the gibbons.");
  beat("birds",29,"return","Birdsong returns","A last look","Daiyan hears the birds again as he prepares to enter the forest.");
  beat("gibbons",21,"slopes","Cries above","North of the path","The party hears gibbons on the steep ground to the north.");
  beat("gibbons",23,"louder","Louder?","Daiyan listens","A tiger can set off the gibbons. Daiyan thinks their cries grow louder, but the passage leaves the cause open.","discovery","22–23");
  beat("gibbons",25,"during","Through the shots","Only moments","The cries continue as Daiyan turns from one group of attackers to the other.");
  beat("gibbons",29,"still","Still calling","No pause","At the point where the birds begin again, the narrator makes clear that the gibbons have never stopped.");
  beat("road",21,"east","East of Shengdu","The party rides","Wang and his guards take the eastern road.");
  beat("road",23,"four","Four ahead","From the woods","Four men stand across the path.","battle");
  beat("road",24,"three","Three behind","A glance back","Three more men cut off retreat. Daiyan fires first at the four ahead.","battle");
  beat("road",25,"sixth","The sixth shot","A thigh wound",last,"battle","25, 27");
  beat("road",28,"arrows","Arrows recovered","Two swords","After the digression the narration returns to Daiyan collecting his arrows. He takes a pair of swords.");
  beat("road",29,"woods","Into the trees","Back on foot","Daiyan leaves by the point where the first four men came out.");
  beat("papers",26,"dispatch","Official dispatch","The village case","The account of the ambush accompanies Wang’s report on the village murder.");
  beat("papers",27,"guard","Another bowman","In old age",papers+" "+irony,"revelation","26–27");
  const spans = [
    ["birds",21,23,"Birdsong changes","I · Roc PDF 21–23. The riders hear the river’s nearness in the birds."],
    ["gibbons",21,29,"The gibbons call throughout","I · Roc PDF 21–25, 29. The last paragraph confirms the cries continued."],
    ["papers",26,27,"Wang’s record","I · Roc PDF 26–27. The narrator turns to Wang’s later writing."],
  ].map(([track,t0,t1,label,note]) => ({ track, t0, t1, label, note, books, h:24, tint:tracks.find(t=>t.id===track).tint }));
  const links = [{ from:"sixth", to:"guard", kind:"convergence", label:"The wounded man", books,
    ...cite("25, 27", "Wang’s memoir resolves the fate of the man who falls with an arrow in his thigh. The guard acts on the road. The account comes later.") }];
  const routes = tracks.map(track => ({
    name:track.label, stops:events.filter(e=>e.track===track.id).map(e=>e.name), refs:[0],
    note:{
      birds:"I · Roc PDF 21, 23, 29. The birds give the encounter a beginning and an end.",
      gibbons:"I · Roc PDF 21–25, 29. The gibbons keep calling even while the birds are quiet.",
      road:"I · Roc PDF 21–29. Daiyan turns twice, first to see the men behind, then to engage them.",
      papers:"I · Roc PDF 26–27. Wang looks back at papers he kept from his youth.",
    }[track.id],
  }));
  return {
    name:"The birds fall silent",
    ...volume([roc], "Chapter I, last nine pages of the Roc sample. A page can contain several shots or a lifetime of recollection.", routes),
    note:"Read down at page 23, then at page 29. Only one sound begins again. On pages 26 and 27 the narrator leaves the road to explain the count of seven.",
    geography:{
      chart:"timeline", archetype:"chronicle", cartouche:[700,42], calendar:"Chapter I · Roc PDF pages",
      chronology:{
        basis:"The page numbers include the title page of the Roc sample. The birds go quiet when four men block the way. They sing again just before Daiyan takes to the woods.",
        uncertainty:"Daiyan wonders why the gibbons cry out. No tiger appears. Pages 26 and 27 bring in Wang’s later writing while the fighters are still on the road in the story.",
        travel:"Follow the sixth shot down to Wang’s memoir. The man who falls is still alive when Daiyan turns to the last runner.",
        refs:[0],
      },
      scale:{ unit:"page", xLeft:158, xRight:1360, segments:[{ t0:20.5,t1:29.5, mode:"linear" }] },
      axis:{ ticks:K.times(9,i=>({ t:21+i, label:"p. "+(21+i), major:true })) },
      tracks, events, spans, links,
      annotations:[
        { at:[688,210], width:389, title:"One sound drops out", text:"Four men come out of the forest. The birds fall silent before the first arrow flies. On the last page the birds sing again. I · pp. 23, 25, 29." },
        { at:[940,412], width:224, title:"A warning?", text:"Gibbons sometimes announce a tiger. Daiyan hears a change in their cries but never learns its cause. I · pp. 22–23." },
        { at:[262,792], width:364, title:"A lifetime in two pages", text:"The narrator leaves Daiyan on the road and follows Wang into old age. A second bowman appears in the memoir to account for the seventh death. I · pp. 26–27." },
      ],
    },
    places:{ regions:{"The ambush":[403,84,474,807],"Wang’s interruption":[820,84,534,807]} },
  };
}

// A cut through the eastern road. The figures are a single instant (PDF 24).
// The trail carries on after the fighting, into the trees the men came from.
function ambush() {
  const anchors = {
    village:[159,487], bend:[382,547], riders:[774,528], front:[1090,521], wood:[1053,691],
  };
  const { village, bend, riders, front } = anchors;
  const sites = [
    ["village","Shengdu",53,"Wang’s request","17–21","Wang asks Ren Yuan for his younger son. After midday Daiyan sets out with the party sent to investigate a death at Guan Family Village."],
    ["bend","A bend",37,"The road closes","21–23","Cliff to the north, forest to the south. The river lies out of sight. Ahead are the Twelve Peaks, eleven by Daiyan’s count. As the path turns, four outlaws step out of the trees."],
    ["riders","Five riders",47,"Between two groups","23–25, 27","Wang and his four guards halt. Daiyan looks back and sees three men behind. He shoots the four ahead before he turns. His arrows kill two more men and wound a third."],
    ["front","Two swords",44,"Back for the arrows","28","Daiyan recovers his arrows from the men behind the party, then from the four who blocked the way. He takes two swords from one of them."],
    ["wood","Into the forest",-70,"One look west","29","Daiyan looks back towards home. He walks into the woods where the first four appeared. The inquiry in Guan Family Village goes on without him."],
  ];
  const settlements = {}, visits = sites.map(([key,place,dy,label,pages,note])=>{
    settlements[place] = { at:anchors[key], major:true, offset:[0,dy], kind:key==="bend" ? "pass":"illustrated" };
    const links = {
      bend:[{label:"The birds fall silent",hash:"#river-of-stars-timeline?event=quiet"}],
      riders:[{label:"The seventh death",hash:"#river-of-stars?item=seventh"},{label:"The sixth shot",hash:"#river-of-stars-timeline?event=sixth"}],
      wood:[{label:"Birdsong returns",hash:"#river-of-stars-timeline?event=return"}],
    }[key];
    return { id:"east/"+key, place, label, ...cite(pages,note), links };
  });
  const via = [
    [[220,503],[301,549]], [[502,507],[606,506],[686,521]], [[893,530],[993,524]], [[1099,566],[1084,624]],
  ];
  const passages = via.map((via,i)=>({from:visits[i].place,to:visits[i+1].place,via}));
  const road = [village,...via[0],bend,...via[1],riders,...via[2],front,[1225,492],[1391,519]];
  const curve = pts=>K.smooth(pts,17).map(p=>p.map(K.round));
  const river = curve([[0,807],[248,825],[501,871],[839,857],[1118,813],[1400,839]]);
  const foliage = wood([[0,590],[159,621],[313,642],[484,605],[615,616],[806,647],[918,613],
    [995,620],[1053,691],[1121,602],[1221,586],[1400,572],[1400,793],[1082,770],[864,807],
    [570,786],[277,751],[0,739]]);
  const cliff = [[302,379],[374,350],[415,361],[448,307],[497,328],[553,289],[670,310],
    [721,298],[840,327],[885,310],[932,318],[996,281],[1161,315],[1203,292],[1350,303]];
  const mountains = [86,111,72,147,109,99,164,116,83,120,86].map((height,i)=>{
    const x = 920+i*40, foot = 245+(i%3)*7;
    const crag = (points,seed)=>K.rough(points,{seed,amp:4,closed:false,levels:2});
    const west = crag([[x-58,foot],[x-16,foot-height*.64],[x,foot-height]],i);
    const east = crag([[x,foot-height],[x+19,foot-height*.44],[x+57,foot]],i+12);
    const spine = crag([[x,foot-height],[x-5,foot-height*.67],[x+11,foot-20]],i+4);
    return K.group(
      K.shape([...west,...east,[x-10,foot-6]],"foundation","#8f896b"),
      K.shape([...spine,...east.reverse()],"masonry","#d3c4a0","diagonal"),
    );
  });
  const scarp = K.rough(cliff,{amp:4,closed:false});
  const base = scarp.slice().reverse().map(([x,y])=>[x,y+44]);
  const scale = 2.45;
  const men = (n,x,y,flip) => K.times(n,i=>F.person(x+(i-(n-1)/2)*35,y-(i%2)*9,
    { scale, flip, pose:"hold", hold:flip && i===2 ? "staff":"sword", tint:i%2 ? "#80422d":"#624831" }));
  const mounted = K.times(5,i=>F.rider(riders[0]+(i-2)*67,riders[1]-27+(i%2)*6,
    {scale, gait:"stand", hat:i===2 ? "cap":"bun", tint:i===2 ? "#9a4037":"#445c60",
      horseTint:["#57402b","#865536","#ac7147","#4d392f","#79412f"][i]}));
  const scene = K.group(
    mountains,
    K.shape([...scarp,...base],"foundation","#b2a482"),
    K.hachures(scarp,{length:33,gap:6,weight:1.1}),
    K.line(scarp,2),
    K.shape(K.ribbon(river,52,60),"water","#87afb4","wave"),
    K.shape(K.ribbon(curve(road),23,34),"interior","#d0ac72"),
    K.place(K.group(K.skyline(-90,-20,164,{low:19,high:38}),
      [-65,5,57].map((x,i)=>K.group(
        K.wall(x-20,-27,40,27,{stuff:"timber"}),
        K.roof(x-30,-27,60,23,{kind:"hip",tint:i===1?"#8a482d":"#67564c"}),
        K.door(x-4,-15,8,15))),
    ),...village,{scale:1.2}),
    men(3,507,492,false), mounted, men(4,front[0],front[1]-26,true),
    [76,153,259,348,461,514,665,746,861,925,980,1139,1209,1302,1365].map((x,i)=>
      F.tree(x,699+Math.sin(i)*11,{h:63+(i%4)*8,seed:111+i,tint:["#717c45","#a27640","#5b704b"][i%3]})),

  );
  const routes = [{
    name:"Ren Daiyan", major:true, refs:[0], stops:visits.map(v=>v.place), visits,
    note:"I · Roc PDF 17–29. Ride east with Wang. At the bend seven men surround the five riders. Daiyan leaves the path on foot.",
  }];
  return {
    name:"East of Shengdu", anchors, scene, passages,
    ...volume([roc],"The illustration stops where Daiyan leaves the road. The eastern village is the party’s destination. The text never brings him there.",routes),
    note:"Chapter I · Roc PDF 21–25, 28–29. North is up. The figures show the moment Daiyan turns to look behind. The trail continues after the fight. Cliff, forest, river and peaks follow his view. The bends, spacing, buildings and dress are imagined. The road has no measured scale.",
    geography:{chart:"land",climate:"none",cartouche:[244,120],compass:[682,126]},
    land:{forests:[foliage], rivers:[river], roads:[{kind:"track",points:road}]},
    places:{settlements, titles:{
      "The Twelve Peaks":[1129,63,0,20,"range"],
      "Gibbons on the slopes":[634,258,0,18,"plain"],
      "Three behind":[503,415,0,20,"warning"],
      "Wang and his guards":[776,395,0,18,"plain"],
      "Four ahead":[1090,411,0,20,"warning"],
      "The river beyond the woods":[682,865,-2,22,"river"],
    },regions:{"Between the outlaws":[337,249,904,542]}},
  };
}

// Put the two sons who left home next to one another. An open gate
// between the families is a moment of shelter, never a line of descent.
function families() {
  const houses = [
    {id:"ren", name:"Ren", color:"#326764"},
    {id:"shao", name:"Shao", color:"#914734"},
  ];
  const bands = houses.map(({id,color},i)=>({
    id, label:i ? "The Shao family · Chunyu":"The Ren family · Shengdu", kind:"house",
    left:i ? 715:32, right:i ? 1368:685, top:94, bottom:635, tint:color,
  }));
  const sons = ["daiyan","missing"];
  const layouts = bands.map(({id,left,right})=>{
    const ren = id==="ren";
    const w = ren ? 216 : 184, gap = ren ? 92 : 24;
    const {person,link,layout} = tree({rows:[278,533],left:left+(right-left-(ren?2:3)*w-(ren?1:2)*gap)/2,right,gap});
    const add = (who,row,name,epithet,evidence) => person(who,row,name,epithet,{
      house:id, size:18, major:!row || sons.includes(who), solid:sons.includes(who), w, h:70, ...evidence,
    });
    if (ren) {
      add("yuan",0,"Ren Yuan","Clerk in Shengdu",{
        locator:"I · Roc PDF 17–20 and VIII · the letter at the inn", refs:[0,1],
        note:"Wang asks Ren Yuan for his younger son as a guard. Later, still grateful to Daiyan, Wang suggests an inn where his father might reach him.",
      });
      add("tzu",1,"Ren Tzu","Elder son",{
        locator:"I · Roc PDF 6–8 and VIII · news from home", refs:[0,1],
        note:"Daiyan hides his bow from his elder brother. Their father’s letter says Wang helped that brother obtain a guard’s post.",
      });
      add("daiyan",1,"Ren Daiyan","Younger son",{
        locator:"I · Roc PDF 29 and VIII · after the signature", refs:[0,1],
        note:"Daiyan looks back towards his parents before entering the forest. He has hoped his father thinks him dead. At the inn it hurts to read how carefully Ren Yuan withholds judgment.",
      });
      for (const child of ["tzu","daiyan"]) link("yuan",child,"parent",{
        note:"I · Roc PDF 6–8, 17–21. VIII · Ren Yuan’s letter updates the younger son on his brother’s life at home.",
      });
    } else {
      add("watchman",0,"Bian’s father","Teacher, then watchman",atInn("Bian on the mine",
        "Bian says soldiers branded her father and he lost his teaching post when her brother fled. He now keeps watch at a mine."));
      add("missing",1,"Absent brother","Fled forced labour",atInn("the demand for labour",
        "Bian describes how her brother resisted the men who came to claim him and fled to the forest. Daiyan doubts that he knows this man."));
      add("bian",1,"Shao Bian","Pan’s elder sister",atInn("the room and the street",
        "Bian leads the fugitives inside and deals with the soldiers. Her account of her late mother’s family leaves their supposed origins in Sardia uncertain."));
      add("pan",1,"Shao Pan","Opens the gate",atInn("after the soldiers leave",
        "Pan hears a threat when Bian tells the soldiers how to treat him if they find him. Ziji thinks she has given them an excuse for Pan being out. Her intention remains open."));
      for (const child of ["missing","bian","pan"]) link("watchman",child,"parent",{
        note:"VIII · Pan and Bian at home. The siblings explain their father’s absence and their brother’s flight.",
      });
    }
    const drawn = layout();
    assert.deepEqual(drawn.crossings,[]);
    return drawn;
  });
  const nodes = layouts.flatMap(l=>l.nodes), edges = layouts.flatMap(l=>l.edges);
  const words = (x,y,text,size,italic=false)=>({text,at:[x,y],size,italic});
  const headings = [
    ["At the inn","A father writes to his son","Daiyan knows his father’s hand.","The letter withholds judgment."],
    ["At the house","A father bears the penalty","Bian’s brother fled into the woods.","His father lost his teaching post."],
  ];
  const vignettes = headings.map(([name,title,line1,line2],i)=>{
    const x = (bands[i].left+bands[i].right)/2;
    return {name, ...atInn(i?"Bian and the mine":"the letter at the inn",line1+" "+line2), marks:[
      words(x,166,title,38),words(x,208,i?"Bian tells the story":"The innkeeper delivers the letter",18,true),
      words(x,602,i?"Pan and Bian hide two men.":"One son stays with Ren Yuan.",19,true),
      words(i?1140:260,742,line1,20),words(i?1140:260,775,line2,20),
    ]};
  });

  // Translate kit contours to the genealogy renderer’s path format.
  const outline = points => "M"+points.map(p=>p.map(K.round).join(" ")).join("L");
  const gate = K.group(
    [-1,1].map(sign=>K.place(K.group(
      K.times(8,i=>K.shape(K.box(34+i*19,-57+(i%3)*4,16,57-(i%3)*4),"masonry")),
      K.shape(K.box(32,-39,158,10)),K.shape(K.box(26,-120,12,120)),
      K.shape([[26,-120],[38,-120],[32,-134]]),
    ),0,0,{flip:sign<0})),
    F.person(-70,0,{scale:4,plain:true,pose:"walk"}),
    F.person(-121,0,{scale:4,plain:true,pose:"walk"}),
    F.person(12,0,{scale:2.7,plain:true,pose:"point",flip:true}),
    K.line([[-215,0],[215,0]],2),
  );
  const scene = K.place(gate,700,808);
  vignettes.push({
    name:"Pan at the gate", ...atInn("Pan offers shelter","Pan takes Daiyan and Ziji into the yard. The fence, gate and figures are a sketch of that meeting."),
    marks:[
      ...scene.structures.map(s=>({path:outline(s.points)+"Z",fill:s.tint?"pen":"card",stroke:"pen",weight:1.3})),
      ...scene.lines.map(s=>({path:outline(s.points),stroke:"pen",weight:s.weight})),
      words(700,870,"At the gate, one absent son asks about the other.",26,true),
      words(700,902,"Chapter VIII   ·   Chunyu",16),
    ],
  });
  return {
    name:"Two sons in the woods",
    ...volume([roc,letter],"Two fathers and their children in chapters I and VIII. Bian’s brother remains unnamed here. The positions compare what happens at home after each son leaves.",[
      { name:"Ren Yuan’s letter", stops:["Ren Yuan","Ren Daiyan"], refs:[0,1], note:"I · Roc PDF 17–21. Wang recruits Daiyan. VIII · The letter at Chunyu. Wang suggests the address. The innkeeper hands over the letter. Its time in transit is unknown." },
      { name:"Bian’s account", stops:["Shao Bian","Absent brother","Bian’s father"], refs:[1], note:"VIII · The talk at the window. Bian explains her brother’s flight and the cost to her father." },
    ]),
    note:"The two sons in the middle face each other across the gap between households. Each son went into the forest. Only Daiyan stands at the gate with Ziji when Shao Pan opens it. The gate is imagined.",
    geography:{chart:"genealogy",cartouche:[700,54],subtitle:"The inn and the gate in Chunyu",houses,bands,nodes,edges,vignettes,
      annotations:[
        { at:[54,254], width:174, title:"A possible address", text:"Wang owes Daiyan his life. He suggests an inn where the young man might be found. VIII · the letter." },
        { at:[1160,254], width:182, title:"A public punishment", text:"Soldiers brand the father’s forehead in the town square. VIII · Bian at the window." },
      ]},
    places:{regions:regions(bands)},
  };
}
