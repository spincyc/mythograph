// node tools/generators/canterbury-tales.js [data/canterbury-tales[-road|-timeline]]
const assert = require("node:assert/strict");
const path = require("node:path");
const { compile } = require("../data");
const { plateLimit, renderThumbSVG } = require("../build");
const { fitProjection, project } = require("../fit-projection");
const { writeSheet, writeJSON } = require("../kit/write");
const { line, shape, ring, group, round, box, sun, arc } = require("../kit/shapes");
const { rider } = require("../kit/figures");
const { house } = require("../kit/buildings");
const { shores, streams } = require("../kit/map");

const companion = "canterbury-tales", title = "The Canterbury Tales";
const plate = require("../../data/plates/poetry.json")[companion];
const locations = require("../../data/volume-locations.json")[companion];
const study = require("../../research/expansion-v3/canterbury-tales.json");
const sources = [plate.sources[0][1], ...["order", "index"].map(id => study.citations.find(c => c.id === id).url)];
const common = { companion, title, author:"Geoffrey Chaucer", category:"Literary & historical", preview:[0,0,1400,960] };
const book = (limits, routes=[], urls=sources) => [{ title, sources:urls, limits, routes }];

// Key each frame passage separately from its tale, even where a reading
// changes the teller's name. Deptford and Greenwich share a line range.
const rows = Object.fromEntries([...study.reading, ...study.events].map(({id,locator,fragment}) => {
  const row = plate.events.find(([where,,, ,site]) =>
    where === locator && (id !== "view" || site === "Greenwich"));
  assert.ok(row, locator);
  const [, , note, source, place] = row;
  assert.equal(plate.sources[source-1][1],sources[0]);
  return [id,{locator,note,place,fragment}];
}));
function cite(key, note, locator, refs=[0]) {
  return { locator:locator || rows[key].locator, note:note || rows[key].note, books:[title], refs };
}

function board() {
  const spec = [];
  function text(x,y,str,size,style="label",tint="ink") {
    spec.push({mark:"text",at:[x,y],text:str,size,style,tint});
  }
  function card(id,box,title,size,key,note,locator,style={}) {
    spec.push({mark:"card",id,box,title,size,shape:"plain",...cite(key,note,locator),...style});
  }
  function edge(id,from,to,name,key,note,locator,more={}) {
    spec.push({mark:"link",id,from,to,name,arrow:"end",weight:3,...cite(key,note,locator),...more});
  }
  function rule(points,weight=1,tint="gold") {
    spec.push({mark:"rule",points,weight,tint});
  }

  // A speaker’s scroll breaks across the Host’s more decorous invitation.
  // Folded ends leave the two short reply arrows visible in monochrome.
  for (const flip of [false,true]) {
    spec.push({mark:"shape",at:[700,310],flip,fill:"red",tint:"red",weight:2.4,
      path:"M-190 -27 Q-248 -5 -308 -52 L-295 -2 L-319 37 Q-252 74 -184 48 Z"});
    spec.push({mark:"shape",at:[700,310],flip,fill:"gold",tint:"red",weight:2,
      path:"M-243 33 Q-264 56 -184 48 L-179 19 Z"});
  }
  spec.push({mark:"shape",fill:"red",tint:"red",weight:3,
    path:"M459 343 V238 Q700 204 941 238 V343 Q700 312 459 343 Z"});
  rule([[468,330],[468,246],[580,235],[700,231],[820,235],[932,246],[932,330]],1.1,"red");
  text(700,263,"The Miller",22,"heading","red");
  card("miller",[484,270,432,53],"“I wol speke”",52,"override",
    "The Miller insists on speaking or leaving. The Host has told him to wait for a better man. Now he gives way. A scholar takes lodgings in an Oxford carpenter’s house.",
    "A 3118–3136, 3187–3196",{name:"The Miller takes the turn",tint:"red"});

  text(255,62,"The bargain · A 790–805",16,"heading");
  card("terms",[54,74,402,50],"Two tales each way",31,"terms",
    "At the Tabard the Host offers supper on return to whoever tells the best tales. The other pilgrims will pay.");
  text(255,146,"A supper for the winner",20,"caption");
  text(1145,62,"The last request · I 15–46",16,"heading");
  card("last",[944,74,402,50],"Just one more tale",31,"last",
    "The Host now says that only one tale is lacking. He turns to the Parson, who will tell no fable. The surviving close records neither a winner nor a supper.",
    "I 15–46 and §104, p. 644");
  text(1145,146,"The Parson offers prose",20,"caption");
  rule([[48,178],[365,178]]);
  rule([[1035,178],[1352,178]]);
  card("knight",[55,261,248,64],"The Knight",32,"knight",
    "The Knight draws the shortest lot. He begins with Theseus in Athens. The Host wants someone to match the tale.",
    "A 822–867, 3109–3119",{shape:"round",tint:"teal",weight:2.2});
  card("monk",[391,162,218,47],"The Monk",23,"override",
    "The Host calls on the Monk. His tragedies have to wait until the company is near Rochester.",
    "A 3118–3119 · B 3114–3117, 3181–3188",{shape:"round",line:"dashed"});
  edge("invite","knight","monk","The Host’s invitation","override",
    "The Host wants the Monk to answer the Knight. The Miller seizes on that very idea of paying back a tale.",
    "A 3118–3127",{line:"dashed",weight:1.8});
  text(177,359,"First by lot · A 835–855",19,"caption");
  text(762,197,"The Host calls on him",19,"caption");
  card("reeve",[1097,261,248,64],"The Reeve",32,"reply",
    "The Reeve is a carpenter. He takes the Miller’s Oxford carpenter as a slight and pays him back with a tale about a miller in Trumpington.",
    "A 3913–3927",{shape:"round",tint:"teal",weight:2.2});
  text(1221,359,"A carpenter · A 3913–3917",19,"caption");
  edge("answer",[380,293],"knight","The Miller answers the Knight","override",
    "Unsteady in the saddle, the Miller shouts his claim to answer the Knight before anyone else.",
    "A 3120–3136",{tint:"red",weight:6});
  edge("payback","reeve",[1020,293],"The Reeve answers the Miller","reply",
    "The trades change places. The Reeve tells of a miller after a miller has told of a carpenter.",
    "A 3187–3196, 3913–3927",{tint:"red",weight:6});
  text(700,393,"Solid arrows point back to the tale answered",20,"caption","red");

  rule([[50,421],[1350,421]],1.6);
  text(700,466,"Who silences the Parson?",35);
  text(700,496,"B 1163–1190 · Four readings of the same exchange",19,"caption");
  card("link",[55,600,251,90],"The Parson",30,"link",
    "The Host calls on the parish priest. When the Parson objects to his swearing, the Host predicts a sermon. A voice cuts in to stop it. Compare the names at B 1179.",
    "B 1163–1180 and apparatus at 1163, 1179",{shape:"page",text:"The Host invites him",weight:1.8});
  text(181,575,"B 1166–1167",17,"heading");
  text(181,727,"Who objects to a sermon?",20,"caption");
  const readings = [
    ["seld","Shipman","Seld. · Skeat’s choice","Skeat prints the Shipman as the objector, following Seld. His copy for this exchange, Cp., gives another name."],
    ["cp","Squire","Cp. · Skeat’s base copy","The Squire speaks in Cp. Skeat reports the same name in Roy., Slo., Pt. and Ln. Moving the fragments cannot decide this reading."],
    ["harley","Summoner","Harley","Harley puts the objection into the Summoner’s mouth. It also lacks the last five lines of this speech."],
    ["hengwrt","No exchange","Hengwrt, Ellesmere and Cm.","Hengwrt, Ellesmere and Cm. omit all of B 1163–1190. Both the invitation and the refusal disappear. The Shipman keeps his tale."]
  ];
  for (const [i,[id,speaker,witness,note]] of readings.entries()) {
    const y=549+i*73, tint=i===3?"ink":"violet";
    card(id,[545,y-30,310,60],speaker,26,"link",note,rows.link.locator,
      {shape:"page",text:witness,tint,weight:i===0?2.7:1.3,line:i===3?"dashed":"solid"});
    if (i<3) edge("voice-"+id,"link",id,speaker+" at B 1179","link",note,rows.link.locator,
      {via:[[433,y]],bend:"arc",weight:2.2,tint,arrow:"none"});
    edge("tale-"+id,id,"shipman","The tale · "+witness,"shipman",
      "The attribution at B 1179 and the heading at B 1191 answer different questions. The merchant’s story belongs to the Shipman.",
      "B 1163–1190 and apparatus · B 1191–1199",
      {via:[[967,y]],bend:"arc",weight:2.2,tint,line:i===3?"dashed":"solid",arrow:"none"});
  }
  text(1219,575,"B 1191–1199",17,"heading","teal");
  card("shipman",[1094,600,251,90],"The Shipman",30,"shipman",
    "Whichever reading we take for the objection, the tale itself opens in the Shipman’s name. A rich merchant in Saint-Denis must keep an expensive house.",
    "B 1179 and apparatus · B 1191–1199",{shape:"page",text:"He tells the tale",tint:"teal",weight:2.4});
  text(1219,727,"A merchant in Saint-Denis",20,"caption","teal");
  rule([[51,826],[1349,826]]);
  card("manciple",[52,846,270,65],"The Manciple finishes",22,"late",
    "The Parson’s prologue begins by recalling the end of the Manciple’s Tale. This join between fragments IX and X is explicit.",
    "I 1–16",{text:"I 1",shape:"page"});
  card("leave",[1078,846,270,65],"The maker takes leave",22,"leave",
    "After the Parson’s teaching, the maker asks for prayers. His withdrawal applies to the Canterbury stories that tend towards sin. He names no winning tale.",
    rows.leave.locator,{text:"I §104",shape:"page"});
  text(700,868,"The Parson speaks last among the pilgrims",29,"label","teal");
  text(700,902,"I 1–51 · He points the way to the heavenly Jerusalem",21,"caption");
  return {id:companion,name:"Whose turn?", sources:[sources[0]],
    note:"The Host names the Monk. The Miller breaks in, and the Reeve answers him in kind. Below, read the four alternatives separately. At B 1179 the name of the objector changes from copy to copy. In Hengwrt the exchange disappears. The name over the merchant’s tale holds steady.",
    geography:{chart:"diagram",archetype:"board",cartouche:[700,89],spec},
    books:book("The group letters and lines follow W. W. Skeat’s second edition. The manuscript readings come through his notes at B 1163 and 1179. No arrangement of the fragments gives us a final authorial choice.",[],[sources[0]])};
}

function publish({anchors,...sheet}) {
  if (process.argv[2] && path.basename(process.argv[2])!==sheet.id) return;
  const dir=process.argv[2] || path.resolve(__dirname,"../../data",sheet.id);
  const {spec}=writeSheet(dir,{...common,...sheet});
  if (anchors) {
    // The drawing kit checks raw points. The compiler accepts named anchors.
    const map=require(path.resolve(spec));
    writeJSON(spec,{...map,anchors});
    for (const [name,place] of Object.entries(sheet.places.settlements)) place.at=name;
    for (const name of Object.keys(sheet.places.estimates)) sheet.places.estimates[name]=name;
    writeJSON(path.join(dir,map.places),sheet.places);
  }
  const [world]=compile({spec}).worlds;
  const bytes=Buffer.byteLength(renderThumbSVG(world));
  assert.ok(bytes<plateLimit(world),sheet.id);
  console.log(sheet.id,bytes,plateLimit(world));
}
publish(board());

// Natural Earth v5.1.2, clipped in kit/map to [-.35,51,1.5,51.8].
// Keep four decimals here because Deptford and Greenwich are very close.
const landDegrees = [
  [
    [-0.35,51], [-0.35,51.8], [1.1911,51.8], [1.1678,51.7902], [1.1354,51.7817], [1.0654,51.7753], [1.0466,51.777],
    [1.0373,51.7822], [1.0233,51.8], [0.9207,51.8], [0.887,51.7821], [0.8835,51.7647], [0.8737,51.7473],
    [0.862,51.7456], [0.846,51.7368], [0.8235,51.7338], [0.7918,51.7412], [0.7671,51.7394], [0.6986,51.72],
    [0.7493,51.7085], [0.7608,51.6927], [0.7891,51.7101], [0.853,51.7189], [0.8836,51.7269], [0.9124,51.7415],
    [0.93,51.7436], [0.9456,51.7337], [0.9474,51.7252], [0.9382,51.7064], [0.9518,51.6784], [0.9417,51.673],
    [0.938,51.6645], [0.9382,51.6413], [0.9347,51.6359], [0.9115,51.6238], [0.9385,51.625], [0.9518,51.617],
    [0.9245,51.5883], [0.8733,51.5595], [0.8163,51.5372], [0.7713,51.5283], [0.6921,51.5363], [0.6506,51.5358],
    [0.6441,51.5351], [0.6234,51.522], [0.5823,51.5165], [0.5689,51.5084], [0.5527,51.518], [0.5254,51.5169],
    [0.4561,51.5056], [0.4417,51.477], [0.4285,51.4671], [0.3845,51.4531], [0.4484,51.4599], [0.4568,51.4631],
    [0.4696,51.4804], [0.5348,51.4917], [0.6948,51.477], [0.7095,51.4705], [0.7219,51.4563], [0.7232,51.4467],
    [0.7131,51.4412], [0.6924,51.4395], [0.641,51.4442], [0.6094,51.4251], [0.5728,51.4196], [0.5545,51.4122],
    [0.5765,51.3936], [0.5859,51.3911], [0.6719,51.3911], [0.7129,51.3842], [0.7004,51.4098], [0.7053,51.4195],
    [0.7264,51.419], [0.7284,51.4062], [0.7393,51.3879], [0.7534,51.3715], [0.7644,51.3644], [0.9772,51.3492],
    [1.1009,51.3732], [1.4238,51.3921], [1.4483,51.3829], [1.4391,51.3501], [1.4251,51.333], [1.4186,51.3297],
    [1.383,51.3298], [1.3776,51.3262], [1.3806,51.3048], [1.4043,51.2614], [1.4131,51.2217], [1.4048,51.1835],
    [1.3845,51.1517], [1.3572,51.131], [1.2904,51.1165], [1.263,51.1033], [1.23,51.1037], [1.2181,51.101],
    [1.1921,51.0826], [1.1722,51.0774], [1.1067,51.0764], [1.0872,51.073], [1.0276,51.0417], [0.9824,51]
  ],
  [
    [0.9115,51.4122], [0.9325,51.3977], [0.9421,51.383], [0.9364,51.371], [0.9115,51.3644], [0.7948,51.3706],
    [0.7751,51.3753], [0.7576,51.3864], [0.7339,51.4122], [0.7468,51.4396], [0.7539,51.4457], [0.7669,51.4479],
    [0.8908,51.421], [0.9115,51.4122]
  ]
];
const riversDegrees = [
  [
    [-0.35,51.4], [-0.3344,51.3984], [-0.3237,51.4009], [-0.3155,51.4073], [-0.3082,51.419], [-0.3188,51.428],
    [-0.3204,51.4361], [-0.3082,51.4457], [-0.3231,51.4647], [-0.3101,51.4727], [-0.2596,51.4758],
    [-0.2471,51.4852], [-0.2365,51.4873], [-0.2261,51.4842], [-0.2099,51.4706], [-0.1983,51.4674],
    [-0.1793,51.4701], [-0.1355,51.4872], [-0.1022,51.5091], [-0.0848,51.5117], [-0.0377,51.4975],
    [-0.0066,51.4941], [0.0207,51.5024], [0.0483,51.4912], [0.072,51.4925], [0.1287,51.5046], [0.1484,51.5052],
    [0.1685,51.4995], [0.1884,51.4838], [0.2034,51.4765], [0.2747,51.46], [0.3063,51.4669], [0.3223,51.467],
    [0.3376,51.4488], [0.3564,51.4464], [0.3845,51.4532]
  ]
];

function road() {
  const base="https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_";
  const urls=[sources[0],sources[1],base+"land.geojson",base+"rivers_lake_centerlines.geojson"];
  const names=["prime","view","near","quarrel","join","goal"].map(key=>rows[key].place);
  const [dept,green,near,deadline,join,goal]=names;
  const controls=names.map(id=>{
    const [lon,lat]=locations[id];
    return {id,lon,lat,at:project({kind:"mercator",kx:990,ky:990,offset:[192,59855]},{lon,lat}).map(round)};
  });
  const fit=fitProjection({kind:"mercator",controls,barAtLatitude:51.35,scale:{distance:10,units:"km"}});
  assert.ok(fit.maxResidual<0.1 && !fit.inversions.length);
  const frame={box:[0,0,1400,667],at:(lon,lat)=>project(fit,{lon,lat}).map(round)};
  const coast=[...shores(frame,landDegrees),box(0,667,1400,293)];
  const rivers=streams(frame,riversDegrees);
  // The strip below the map shows the first ride as a scene at dawn.
  const inn=rows.meet.place,water=rows.lot.place;
  const estimates={[inn]:[247,859],[water]:[999,860]};
  const anchors={...estimates}, settlements={}, refs={};
  const offsets=[[-13,16],[13,16],[-17,-4],[-22,4],[-20,20],[0,-34]];
  for (const [i,id] of names.entries()) {
    anchors[id]=frame.at(...locations[id].slice(0,2));
    if (id!==goal) settlements[id]={at:anchors[id],offset:offsets[i],kind:"illustrated",major:true};
    refs[id]=urls.push(locations[id][3])-1;
  }
  const red="#a4412a",gold="#cf973c",teal="#256666";
  const sight=(name,r)=>{
    const [x,y]=anchors[name];
    return shape([[x,y-r],[x+r,y+r],[x-r,y+r]],"roof",teal);
  };
  const prospect=name=>{
    const [x,y]=anchors[name];
    return group([10,14].map(r=>line(arc(x,y,r,r,0,360,24),r===14?2.8:1.1,"wall")));
  };
  const [x,y]=anchors[join];
  const scene=group(
    shape([[66,51],[74,67],[58,67]],"roof",teal),
    line(arc(66,94,10,10,0,360,16),2.2,"wall"),
    shape(ring(66,129,9,9,16),"roof",red),
    sight(dept,5),sight(green,5),sight(near,9),prospect(deadline),prospect(goal),
    shape(ring(x,y,12,12,24),"roof",red),line(arc(x,y,17,17,0,360,24),1.35),
    line([[x-10,y+18],[x-62,575],[833,575]],1.2,"cable"),
    // The two newcomers. One turns away after the Yeoman starts talking.
    rider(193,543,{scale:5.6,dress:"robe",hat:"hood",gait:"gallop",tint:"#433c32",horseTint:"#a99d8a"}),
    rider(369,543,{scale:5.6,dress:"cloak",hat:"brim",gait:"gallop",tint:red,horseTint:"#895632"}),
    line([[87,552],[485,552]],1.4,"deck"),
    line([[159,558],[452,558]],1,"guide",1.45),
    sun(292,757,32),
    house(152,852,{scale:3.5,w:40,pitch:16,stuff:"timber",roofTint:red}),
    rider(428,855,{scale:3.5,hat:"brim",tint:teal}),
    rider(563,855,{scale:3.5,dress:"cloak",hat:"hood",tint:red,horseTint:"#897761"}),
    rider(739,855,{scale:3.5,hat:"hair",tint:"#775b33"}),
    rider(902,855,{scale:3.5,flip:true,hat:"brim",gait:"stand",horseTint:"#9c8468"}),
    line([[66,861],[1001,861]],1.8,"deck"),
    // Only the shortest lot is specified. The lengths and number of
    // comparison sticks in the emblem are illustrative.
    [0,1,2].map(i=>shape(box(1101,736+25*i,i===2?98:182,11),"metal",i===2?red:gold))
  );
  const titles={
    "The Thames":[251,171,0,17,"river"],
    "Thames estuary":[1112,235,-9,28,"sea"],
    "The Host points them out":[214,270,0,20,"plain"],
    "One prompt to the Reeve · A 3905–3908":[214,300,0,17,"warning"],
    "Three places in sight":[191,65,0,21,"plain"],
    "Two still ahead":[191,100,0,21,"plain"],
    "One meeting on the road":[191,135,0,21,"plain"],
    "The Monk’s turn":[607,398,0,19,"warning"],
    "Nearby · B 3114–3117":[607,425,0,17,"plain"],
    "The Summoner’s deadline":[905,474,0,18,"warning"],
    "Before he gets there · D 847":[905,498,0,17,"plain"],
    [goal]:[anchors[goal][0],anchors[goal][1]-32,0,21,"plain"],
    "Their goal":[1261,579,0,20,"warning"],
    "A 793–801":[1261,607,0,17,"plain"],
    "The Canon and his Yeoman":[287,603,0,26,"plain"],
    "They catch up after Cecilia’s tale":[287,632,0,19,"plain"],
    "Only the Yeoman stays":[677,570,0,27,"warning"],
    "G 554–592, 694–726":[677,609,0,18,"plain"],
    "The first ride · a scene at dawn":[595,708,0,26,"plain"],
    [inn]:[153,900,0,22,"plain"],
    "Two tales each way · A 790–805":[165,927,0,16,"warning"],
    "The company rides out · A 822–826":[532,910,0,20,"plain"],
    [water]:[890,909,0,23,"plain"],
    "The shortest lot":[1191,848,0,26,"warning"],
    "The Knight goes first":[1191,885,0,20,"plain"],
    "A 835–855":[1191,914,0,17,"plain"]
  };
  const steps=[
    ["meet","A supper on return","The narrator joins the pilgrims at the Tabard in Southwark. Canterbury lies ahead. Supper here is the proposed prize, and it depends on their return.","A 19–34, 790–805"],
    ["lot","The first draw","At dawn the company rides to St Thomas’s watering. The Host halts his horse to call for lots. The Knight draws first place."],
    ["prime","One prompt, two sights","The Host wants the Reeve to begin. He calls attention to Deptford and to the time of day."],
    ["view","The second name","Greenwich follows in the very next line of the same speech. The Reeve will answer a tale against carpenters with one against millers.","A 3905–3917"],
    ["quarrel","A deadline ahead","Before he reaches Sittingbourne the Summoner will make the Friar sorry. That threat comes before the Rochester cue in fragment order and after it in Skeat. Neither sequence demands a ride back."],
    ["near","A town close by","The Host urges the Monk to ride on and tell a tale. Rochester is close by. The party need never halt there."],
    ["join","Two riders catch up","At Boughton under Blean the Canon and his Yeoman overtake the pilgrims. The company has ridden less than five miles since the end of Cecilia’s story. The Canon later flees. His Yeoman stays to talk.","G 554–592, 694–726"]
  ];
  const visits=steps.map(([key,label,note,locator])=>{
    const place=rows[key].place;
    return {id:"pilgrims/"+key,place,label,note,locator:locator||rows[key].locator,
      refs:[0,...(refs[place]?[refs[place]]:[]),...(key==="quarrel"?[1]:[])],
      links:[{label:"Open the telling",hash:"#"+companion+"-timeline?event="+(key==="view"?"prime":key)}]};
  });
  const stops=visits.map(v=>v.place);
  const passages=[
    {from:inn,to:water,directed:true,mode:"land",via:[[411,870],[620,864],[802,869]]},
    ...[
      "A 822–855 to A 3905. The Knight and the Miller tell their tales between the draw and the next sight.",
      "A 3906–3907. The Host points twice in the same speech.",
      "D 844–849. The Summoner sets a deadline. His words give no position on the road.",
      "B 3114–3117. Rochester is near. The order of these two mentions differs between editions.",
      "G 554–562. The five-mile limit begins at the end of Cecilia’s story, with no starting place named."
    ].map((reason,i)=>({from:stops[i+1],to:stops[i+2],directed:true,break:reason}))
  ];
  return {id:companion+"-road",name:"The draw at dawn",sources:urls,anchors,
    note:"Begin below. Only the first ride joins two stops. Above, triangles mark places the Host points out, rings mark the Summoner’s deadline and the goal of Canterbury, and a disc marks the meeting at Boughton. The strip is an imagined scene. The Mercator map uses modern GeoNames localities (CC BY 4.0) and Natural Earth shores and river. The scale applies above at 51.35° north.",
    geography:{chart:"land",climate:"none",survey:true,panels:{y:[667]},compass:[1290,119],cartouche:[493,77],
      scale:{...fit.scale,width:round(fit.scale.width),label:"10 km above"}},
    scene,land:{coast,rivers},places:{settlements,estimates,titles,regions:{"Kent":[0,0,1400,667],"The first ride":[0,667,1400,293]}},
    passages,
    books:book("The Tabard and the watering place stand in a schematic scene. The modern towns above give bearings. The road itself, Bob-up-and-down and the last unnamed village remain unplaced. At I 1–51 the party still has a tale to hear. No arrival at Canterbury follows.",[
      {name:"Pilgrims",major:true,stops,visits,refs:urls.map((_,i)=>i),
        note:"A 19–34 and 790–855 give the meeting, departure and draw. Follow the later names as they occur in fragment order through G 554–592. Two sightings share a single speech. The threat at D 847 leaves Sittingbourne ahead."}
    ],urls)};
}
publish(road());

function timeline() {
  const tracks=[
    ["road","On the road","Places and clocks","#206980"],
    ["host","The Host","Rules and calls","#8c541e"],
    ["voices","The company","Interventions","#a03432"],
    ["verse","Verse","Tale openings","#245f49"],
    ["prose","Prose","Tale openings","#5c4577"],
    ["copy","The text","Breaks and close","#51423b"]
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  // A single event for the two names in the prompt at A 3905–3908.
  const frame={
    meet:["road","At the Tabard","At nightfall the narrator joins some twenty-nine pilgrims in Southwark. This is the opening company. Its membership will change."],
    terms:["host","Two each way"],
    lot:["host","The draw"],
    invite:["host","The Monk invited","The Host calls for the Monk to match the Knight’s tale.","A 3118–3119","I"],
    override:["voices","The Miller insists","Invited to answer the Knight, the Monk loses the turn to the Miller. The Host asks the Miller to wait. He threatens to leave."],
    prime:["road","Two sights","Deptford and Greenwich follow one another in the same prompt to the Reeve."],
    reply:["voices","A carpenter replies"],
    break:["copy","The Cook breaks off","Hengwrt alone says Chaucer made no more of this tale. Ellesmere leaves a blank, and Harley lacks even the final eight lines printed here."],
    shadow:["road","Ten by the shadow","Seeing each tree’s shadow as long as the tree is tall, the Host reckons ten. Skeat prints 18 April. Ellesmere gives 28 and Harley 13."],
    quarrel:["voices","Before Sittingbourne","The Friar threatens a tale about a summoner. The Summoner promises retaliation before Sittingbourne. The Host orders silence so the Wife can begin."],
    gap:["copy","A third part begun","The Squire’s third part breaks off at line 672. The Franklin’s praise comes next in Skeat. The break alone cannot tell us that the Franklin interrupted him."],
    kiss:["voices","A kiss for peace"],
    priest:["host","The Parson invited","In the disputed exchange the Host calls on the parish priest. Hengwrt, Ellesmere and Cm. lack the entire exchange.","B 1163–1169 and note at 1163","VII"],
    link:["copy","Whose objection?","At B 1179 Skeat prints the Shipman with Seld. His base copy gives the Squire and Harley the Summoner. Hengwrt, Ellesmere and Cm. omit the exchange. The tale itself remains the Shipman’s."],
    stop:["host","No more rhyme","The Host says the pilgrim’s rhyme hurts his ears. He demands a different kind of tale."],
    switch:["voices","A second start","The same pilgrim who tried Sir Thopas now offers a moral tale in prose."],
    near:["road","Rochester nearby","The Host calls on the Monk as they ride near Rochester. His first invitation came just after the Knight."],
    enough:["voices","Enough tragedies","The Knight stops the Monk’s long succession of falls from fortune. The Host agrees."],
    next:["host","A different priest","The Monk declines the Host’s request for a tale of hunting. The Host turns to the Nun’s Priest and asks for something cheerful.","B 3995–4010","VII"],
    join:["road","Two catch up","The Canon and Yeoman catch up at Boughton under Blean. Less than five miles have passed since the close of Cecilia’s tale."],
    flee:["voices","The Canon flees"],
    sleep:["road","A drowsy Cook","Near Bob-up-and-down the Manciple offers to excuse the Cook, who falls off his horse."],
    late:["road","Four or ten?","After the Manciple finishes, the party approaches an unnamed village. Skeat prints four o’clock. He reports ten in the manuscripts."],
    last:["host","One tale left","The Host calls on the Parson for a final tale. The Parson refuses fable and offers moral instruction in prose."],
    leave:["copy","The maker’s leave","The maker asks for prayers. He withdraws those Canterbury tales conducive to sin, leaving their names open. The supper and the winner go unmentioned."]
  };
  const keys=[
    "meet terms lot knight invite override miller prime reply reeve cook break",
    "shadow law",
    "quarrel wife friar summoner",
    "clerk merchant",
    "squire gap franklin",
    "physician pardoner kiss",
    "priest link shipman prioress thopas stop switch melibee near monk enough next nun-priest",
    "second-nun join flee canon-yeoman",
    "sleep manciple",
    "late last parson leave"
  ];
  const fragments=study.orders.find(o=>o.id==="fragment").fragments;
  const segments=[],eras=[],ticks=[],events=[];
  const minor=new Set(["meet","prime","reply","kiss","switch","near","flee","sleep"]);
  const letters="ABDEFCBGHI";
  for (const [i,group] of keys.entries()) {
    const id="part-"+(i+1), names=group.split(" "), t0=events.length+0.5,t1=t0+names.length;
    segments.push({id,t0,t1,weight:names.length+0.8,mode:"linear"});
    eras.push({id,segment:id,t0,t1,label:fragments[i]});
    ticks.push({label:letters[i],t:(t0+t1)/2,segment:id,major:true});
    for (const key of names) {
      assert.equal(rows[key]?.fragment ?? frame[key][4],fragments[i]);
      const tale=study.reading.find(t=>t.id===key);
      const [track,name,detail,where]=tale?[tale.form,tale.label]:frame[key];
      let note=detail||rows[key].note;
      if (tale) {
        const teller=study.cast.find(c=>c.id===tale.teller).name;
        note=teller+" · "+tale.form+". "+note;
      }
      const refs=tale?[0,2]:[0];
      const locator=where ?? (key==="last"?"I 15–46":key==="near"?"B 3114–3117 · A 3118–3119":rows[key].locator);
      const t=events.length+1;
      events.push({id:key,track,name,t,readingOrder:t,segment:id,era:id,kind:"milestone",
        date:fragments[i]+" · "+locator.split(/[,·]| and /)[0].trim(),
        major:!minor.has(key),...cite(key,note,locator,refs),
        ...(["shadow","link","priest","late"].includes(key)&&{certainty:"disputed"})});
    }
  }
  const event=id=>events.find(e=>e.id===id);
  const links=[
    ["lot","knight","First by lot","causal","The Knight accepts the first turn."],
    ["invite","override","The Miller cuts in","divergence","The Monk has been invited. The Miller refuses to wait."],
    ["override","miller","The Host yields","causal","The Miller begins the Oxford tale."],
    ["miller","reeve","Payback","causal","The Reeve answers the slight to his trade."],
    ["quarrel","summoner","The threat kept","causal","The Summoner makes a friar the target of his tale."],
    ["priest","link","A disputed voice","divergence","Where the exchange survives, the objector’s name varies."],
    ["thopas","stop","Cut short","divergence","The Host stops the verse in mid-performance."],
    ["stop","melibee","Same teller","causal","The change of form lets the same speaker keep the floor."],
    ["enough","next","A fresh voice","causal","The Knight has had his fill of tragedies. The Host turns to the Nun’s Priest."],
    ["next","nun-priest","A new beginning","causal","The priest obliges with a tale that begins in a widow’s cottage."],
    ["manciple","late","One tale ends","convergence","The Parson’s prologue explicitly recalls the end of the Manciple’s tale."],
    ["last","parson","Prose","causal","The Parson will have no part in telling fables."]
  ].map(([from,to,label,kind,note])=>({from,to,label,kind,...(from==="priest"&&{certainty:"disputed"}),
    ...cite(from,note,event(from).locator+" · "+event(to).locator)}));
  const routes=study.orders.map(({id,fragments})=>{
    const stops=fragments.flatMap(fragment=>study.reading.filter(t=>t.fragment===fragment).map(t=>t.label));
    return {name:id==="fragment"?"Fragment order":"Skeat’s order",stops,refs:[0,1,2],
      note:id==="fragment"?"Harvard’s fragments I–X put the Wife of Bath after the Man of Law. Follow all 24 openings. The pilgrim who tells Sir Thopas gets a second start with Melibee.":
        "Skeat’s contents place VII and VI just after II. The Shipman follows the Man of Law, and Rochester comes before the threat about Sittingbourne. The two final fragments still touch at I 1."};
  });
  const chronology={
    basis:"Read across Harvard’s ten fragments. Roman numerals mark the fragments, letters Skeat’s groups. The two tours give the same 24 openings in different orders. Chaucer the pilgrim tells both Sir Thopas and Melibee.",
    uncertainty:"Spacing gives the order of passages. April dates vary at B 5, and the hour varies at I 5. Neither clock measures the journey. Skeat’s placement of VII after II leaves the speaker at B 1179 in dispute.",
    travel:"Compare the Miller’s intervention at A 3118–3136 with the breaks at A 4422 and F 672. Only the first gives us a pilgrim demanding the floor.",
    refs:[0,1,2]
  };
  return {id:companion+"-timeline",name:"Twenty-four beginnings",sources,
    note:"Which breaks can the pilgrims hear? The Host stops Sir Thopas and asks the same pilgrim to try again. The Cook’s and Squire’s tales simply break off on the page. Follow the verse and prose openings in either tour.",
    geography:{chart:"timeline",archetype:"chronicle",calendar:"Fragments I–X · Skeat’s group letters",cartouche:[700,45],
      chronology,tracks,eras,events,links,
      annotations:[
        {at:[540,180],width:248,title:"The road in two orders",text:"Here the threat about Sittingbourne comes before the sight of Rochester. In Skeat it follows. The threat sets a deadline. D 844–849 and B 3116."},
        {at:[439,302],width:245,title:"A turn deferred",text:"After the Knight, the Host calls on the Monk. Near Rochester he tries again. This time the Monk begins. A 3118 and B 3114–3188."},
        {at:[305,752],width:242,title:"One pilgrim, two tales",text:"Chaucer the pilgrim starts over after the Host stops his rhyme. Count Sir Thopas and Melibee separately. B 2109–2156."},
        {at:[917,847],width:244,title:"A gap or an interruption?",text:"Three names compete at B 1179. Hengwrt omits the exchange. The Shipman still tells the tale at B 1191."}
      ],
      scale:{unit:"passage",segments,xLeft:161,xRight:1350},axis:{ticks}},
    places:{regions:{"First six fragments":[160,70,658,835],"From the Shipman to the Parson":[818,70,558,835]}},
    books:book("These are performances in a reading order. The maker’s leave falls outside the count. The Host’s claim that only one tale remains gives no final headcount, date or winner.",routes)};
}
publish(timeline());
