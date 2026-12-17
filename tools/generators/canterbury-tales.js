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
// Companion texts, with Harvard’s fragment numbers and modern glosses.
// Cite all places by Skeat’s group letters even when the number changes.
const parallels = {
  "miller":"millers-prologue-and-tale",
  "reeve":"reeves-prologue-and-tale",
  "law":"man-laws-introduction-prologue-tale-and-epilogue",
  "thopas":"prologue-and-tale-sir-thopas-and-hosts-interruption",
  "second-nun":"second-nuns-prologue-and-tale",
  "canon-yeoman":"canons-yeomans-prologue-and-tale",
  "manciple":"manciples-prologue-and-tale",
  "parson":"parsons-prologue-and-tale",
  "leave":"chaucers-retraction-0"
};
const harvard = id => "https://chaucer.fas.harvard.edu/pages/" + parallels[id];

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
  const urls=[sources[0],...["miller","reeve","law","thopas","manciple","parson","leave"].map(harvard)];
  const refs=key=>{
    const other=({override:"miller",reply:"reeve",link:"law",stop:"thopas",switch:"thopas",sleep:"manciple",
      late:"parson",last:"parson",leave:"leave"})[key];
    return other?[0,urls.indexOf(harvard(other))]:[0];
  };
  function text(x,y,str,size,style="label",tint="ink") {
    spec.push({mark:"text",at:[x,y],text:str,size,style,tint});
  }
  function card(id,box,title,size,key,note,locator,style={}) {
    spec.push({mark:"card",id,box,title,size,shape:"plain",...cite(key,note,locator,refs(key)),...style});
  }
  function edge(id,from,to,name,key,note,locator,more={}) {
    spec.push({mark:"link",id,from,to,name,arrow:"end",weight:3,...cite(key,note,locator,refs(key)),...more});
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
    "At the Tabard the Host offers supper on return to whoever tells the best tales. The other pilgrims will pay. The company swears to accept his judgment. A dissenter risks paying the whole cost of the journey.","A 790–819");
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
  text(700,393,"Red arrows point back to the tale answered",20,"caption","red");

  // Two actual changes in performance. The second teller can be the
  // same pilgrim (left) or a different one chosen by the Host (right).
  rule([[50,405],[1350,405]],1.5);
  text(360,430,"The Host stops the rhyme",17,"heading");
  text(1038,430,"The Knight stops the tragedies",17,"heading");
  card("thopas",[54,441,238,56],"Sir Thopas",23,"stop",
    "A giant has challenged Thopas. The knight has gone back for armour and has taken the road again. The verse breaks off as a new adventure seems about to begin. The Host complains that his ears hurt.",
    "B 1997–2022, 2051–2069, 2090–2115",{shape:"round",text:"B 2108 · Cut short",tint:"red"});
  card("melibee",[422,441,238,56],"Melibee",23,"switch",
    "Chaucer the pilgrim accepts the invitation to use prose. He asks leave to vary the words of a familiar moral story. At its end Harry wishes his wife could have heard about the patient Prudence.",
    "B 2126–2156, prose §§1–2, 3079–3086",{shape:"round",text:"B 2126–2127 · Prose",tint:"teal"});
  edge("substitute","thopas","melibee","Another form","stop",
    "The pilgrim asks why others may continue while he is stopped. The Host will hear a different sort of story, offering prose as one possibility. The speaker keeps his turn.",
    "B 2116–2130 · Harvard VII 926–940",{tint:"teal",weight:2});
  text(357,461,"Same teller",17,"caption","teal");
  rule([[700,418],[700,495]]);
  card("tragedies",[740,441,238,56],"The Monk",23,"enough",
    "In Skeat the last ruler to fall is Croesus. When the Knight protests, he gives an example of a story he would enjoy instead, about a poor man rising to prosperity and keeping it.",
    "B 3917–3969",{name:"The Monk’s last fall",shape:"round",text:"B 3957 · Enough",tint:"red"});
  card("priest",[1108,441,238,56],"The Nun’s Priest",23,"next",
    "The Host asks the priest on the lean horse for cheer. He gets a widow’s cock, a fox and a noisy pursuit. The priest ends with a moral, the Host with a compliment to the teller.",
    "B 3998–4019, 4565–4582, 4626–4639",{shape:"round",text:"B 3999 · A new voice",tint:"teal"});
  edge("decline","tragedies","priest","The Monk declines","enough",
    "The Host first tries to keep the Monk talking. He asks for a hunting story. The Monk refuses to play on and invites somebody else to take over. The choice of the priest falls to the Host.",
    "B 3978–4008",{tint:"teal",weight:2});
  text(1043,461,"New teller",17,"caption","teal");
  rule([[50,510],[1350,510]],1.5);
  text(700,544,"Who silences the Parson?",30);
  text(700,570,"B 1163–1190 · Four readings of the same exchange",18,"caption");
  card("link",[55,643,251,90],"The Parson",30,"link",
    "The Host calls on the parish priest. When the Parson objects to his swearing, the Host predicts a sermon. A voice cuts in to stop it. Compare the names at B 1179.",
    "B 1163–1180 and apparatus at 1163, 1179",{shape:"page",text:"The Host invites him",weight:1.8});
  text(181,617,"B 1166–1167",17,"heading");
  text(181,770,"Who objects to a sermon?",20,"caption");
  const readings = [
    ["seld","Shipman","Seld. · Skeat’s choice",
      "Skeat prints the Shipman as the objector, following Seld. His copy for this exchange, Cp., gives another name.",
      "The Shipman refuses to hear an exposition of the Gospel. With this reading the same man offers to wake the company and goes on to tell the tale of the merchant.",
      "Skeat takes the closing rubric of this prologue from Seld. His next heading also names the Shipman. In his text the speaker at B 1179 and the named teller coincide."],
    ["cp","Squire","Cp. · Skeat’s base copy",
      "The Squire speaks in Cp. Skeat reports the same name in Roy., Slo., Pt. and Ln. Moving the fragments cannot decide this reading.",
      "The manuscript from which Skeat takes the exchange has the Squire intervene. Even the pronoun shifts at B 1181. Cp. reads the third person singular where Seld. has the first person plural.",
      "Taking the name from Cp. would change the speaker of the objection. The Squire’s account of Cambinskan opens separately at F 9. Here the Host congratulates a mariner after the merchant’s story."],
    ["harley","Summoner","Harley",
      "Harley puts the objection into the Summoner’s mouth. It also lacks the last five lines of this speech.",
      "With Harley’s name the Summoner prevents the sermon and offers to tell a tale. He still gets as far as that offer at B 1185. The lines about ringing a merry bell and knowing little Latin are absent.",
      "The Summoner has a separate tale about a begging friar in Yorkshire at D 1709. Accepting Harley’s reading for one line of dialogue would give no reason to move that story to Saint-Denis."],
    ["hengwrt","No exchange","Hengwrt, Ellesmere and Cm.",
      "Hengwrt, Ellesmere and Cm. omit all of B 1163–1190. Both the invitation and the refusal disappear. The Shipman keeps his tale.",null,
      "Here there is no promise of a new tale to match up with a speaker. The broken line lets us compare the Shipman’s opening independently of the missing dialogue. It implies no immediate succession of tales."]
  ];
  for (const [i,[id,speaker,witness,note,objection,attribution]] of readings.entries()) {
    const y=612+i*59, tint=i===3?"ink":"violet";
    card(id,[545,y-25,310,50],speaker,23,"link",note,rows.link.locator,
      {shape:"page",text:witness,tint,weight:i===0?2.7:1.3,line:i===3?"dashed":"solid"});
    if (i<3) edge("voice-"+id,"link",id,speaker+" at B 1179","link",objection,"B 1178–1190 and notes at 1179–1186",
      {via:[[433,y]],bend:"arc",weight:2.2,tint,arrow:"none"});
    edge("tale-"+id,id,"shipman","The tale · "+witness,"shipman",
      attribution,"B 1163–1190 and apparatus · B 1191–1199, 1625–1631"+([""," · F 1–12"," · D 1709–1717",""][i]),
      {via:[[967,y]],bend:"arc",weight:2.2,tint,line:i===3?"dashed":"solid",arrow:"none"});
  }
  text(1219,617,"B 1191–1199",17,"heading","teal");
  card("shipman",[1094,643,251,90],"The Shipman",30,"shipman",
    "Whichever reading we take for the objection, the tale itself opens in the Shipman’s name. A rich merchant in Saint-Denis must keep an expensive house.",
    "B 1179 and apparatus · B 1191–1199",{shape:"page",text:"He tells the tale",tint:"teal",weight:2.4});
  text(1219,770,"A merchant in Saint-Denis",20,"caption","teal");
  rule([[51,826],[1349,826]]);
  card("manciple",[49,850,228,62],"The Manciple",23,"sleep",
    "The Cook has fallen from his horse. His replacement offers him wine before telling of Phoebus and the white crow. A mother’s advice against repeating news is the Manciple’s final word.",
    "H 46–55, 82–104, 238–265, 346–362",{text:"H 362 · Hold your tongue",shape:"page"});
  card("company",[383,850,235,62],"The company",23,"late",
    "As the Manciple finishes, a village comes into view. The Host wants the Parson to supply the one missing tale. When he offers a meditation, the riders decide to give him a hearing.",
    "I 1–29, 52–66",{text:"I 61 · All agree",shape:"page"});
  edge("join","manciple","company","From IX to X","late",
    "The Parson’s prologue opens with the end of the Manciple’s Tale. Here the text tells us which performance came just before. Changing the places of other fragments need never disturb this pair.",
    "H 359–362 · I 1–16",{tint:"teal",weight:2});
  card("meditation",[730,850,282,62],"The Parson",23,"last",
    "The last pilgrim to speak takes Jeremiah’s paths as his starting point. He teaches a way of penitence leading to the heavenly Jerusalem and closes with the joy of heaven.",
    "I 47–51, prose §§1, 5, 103",{name:"The Parson’s meditation",text:"I 49–51 · Heavenly Jerusalem",shape:"page",tint:"teal"});
  edge("summons","company","meditation","The Host speaks for all","last",
    "The riders ask the Host to convey their wish. He welcomes whatever the Parson wants to say and promptly adds a condition of his own. The sun is going down, so the speaker should be brief.",
    "I 61–74",{tint:"teal",weight:2});
  card("leave",[1122,850,229,62],"The maker",23,"leave",
    "After the Parson’s teaching, the maker asks for prayers. His withdrawal applies to the Canterbury stories that tend towards sin. He names no winning tale.",
    rows.leave.locator,{text:"I §104 · A leave-taking",shape:"page"});
  edge("close","meditation","leave","After the last pilgrim","leave",
    "The heading introduces the maker of the book. He asks for the grace to practise penitence, confession and satisfaction. His prayer echoes the preceding teaching without opening another turn in the contest.",
    "I prose §§5, 103–104, pp. 643–644",{weight:1.6,arrow:"none",line:"dashed"});
  return {id:companion,name:"Whose turn?", sources:urls,
    note:"The Host names the Monk. The Miller breaks in, and the Reeve answers him in kind. Compare two interruptions in the middle row. Teal arrows lead to the next performance or invitation. Below, read the four alternatives separately. At B 1179 the name of the objector changes from copy to copy. In Hengwrt the exchange disappears. The name over the merchant’s tale holds steady.",
    geography:{chart:"diagram",archetype:"board",cartouche:[700,89],spec},
    books:book("The group letters and lines follow W. W. Skeat’s second edition. The manuscript readings come through his notes at B 1163 and 1179. No arrangement of the fragments gives us a final authorial choice. In Harvard the dialogue is the epilogue in II and Sir Thopas has VII line numbers. The printed references here use Skeat’s B for both.",[],urls)};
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

// Each strip follows the action in the order the teller gives it. A change
// of actor, a gap in travel or a biblical destination needs its own break.
// The two ends of a return journey have separate visit IDs and captions.
const strips = [
  ["knight","The Knight · Two rivals for Emelye","Follow Palamon and Arcite from the battlefield to a second combat. The ground on which they fought privately finally receives the funeral pyre.",[
    ["field","Thebes","Two survivors","A 983–1025","After Theseus defeats Creon his men find two wounded cousins among the dead. Their arms identify them as members of the royal house of Thebes."],
    ["prison","Tower","A shared view","A 1020–1031, 1051–1079, 1112–1133","Theseus sends the pair to Athens as prisoners for life. Through the bars Palamon catches sight of Emelye in the garden. When Arcite looks too, fellowship gives way to rivalry."],
    ["duel","Grove","Two ways out","A 1204–1217, 1390–1429, 1462–1483, 1576–1609, 1631–1660","Banished on pain of death, Arcite comes back in disguise. Palamon escapes and hides in a grove. He hears Arcite name himself there, then fights him the next day.","Arcite returns by way of Thebes. Palamon drugs the jailer and escapes at night."],
    ["contest","Lists","A public verdict","A 1688–1713, 1848–1866, 2655–2695","Theseus finds the duel and substitutes a public tournament. He awards Emelye to Arcite, but a fury sent at Saturn’s request startles the victor’s horse. The saddle injures his chest.","Theseus gives the rivals time to assemble a hundred knights apiece."],
    ["fire","Funeral pyre","A procession back","A 2801–2817, 2853–2870, 2894–2904, 2942–2956","Arcite dies. Theseus chooses the very grove of the cousins’ first combat for the pyre. A procession bears the body through the main street."],
    ["union","Athens","The second settlement","A 2963–2985, 3071–3108","Long after the funeral, Theseus brings Palamon and Emelye before the assembly. He asks them to turn loss into a lasting bond. Palamon marries her."]
  ]],
  ["miller","The Miller · Three tubs in Oxford","Follow the carpenter’s household upstairs and down, then cross the street with Absolon. The cry that brings the tubs down means one thing outside the house and another inside.",[
    ["board","Oxford","A paying guest","A 3187–3218","A carpenter takes in boarders. Nicholas, a scholar with an astrolabe and a taste for private intrigues, has a room to himself."],
    ["door","Locked room","A show of prophecy","A 3407–3448, 3466–3523","Nicholas has provisions taken to his room and stays there motionless. John’s servant breaks the door down. Nicholas tells John a flood is due."],
    ["rafters","Rafters","Three vessels apart","A 3546–3575, 3619–3653","John hangs a trough and two other vessels high under the roof. When he sleeps, Alison and Nicholas climb down their ladders and take his bed."],
    ["kiss","Window","A kiss in the dark","A 3694–3746","Outside the carpenter’s wall Absolon begs Alison for a kiss. She offers him her backside through the open window. Nicholas laughs and Absolon resolves to get even."],
    ["smith","Forge","An iron on loan","A 3760–3786","Across the street Gerveys is sharpening plough irons. Absolon takes a hot coulter by its cold end and slips out without telling the smith what it is for."],
    ["fall","John’s floor","Two meanings of water","A 3787–3847","At the window this time Nicholas takes the burn. His cry for water wakes John, who cuts his rope and breaks an arm in the fall. The neighbours see the tubs and believe the lovers."]
  ]],
  ["law","The Man of Law · Custance twice adrift","Custance leaves Rome under an agreement between rulers. Her two voyages in a rudderless ship and her later returns to her father unfold on very different terms.",[
    ["bride","Rome","A marriage treaty","B 232–252, 267–289, 316–322","The emperor agrees to send his daughter to the Sultan of Syria on condition of conversion. Custance bids her parents farewell and goes aboard."],
    ["feast","Syria","A deadly welcome","B 393–410, 414–445","The Sultan’s mother welcomes the bride and invites the party to a feast. Her conspirators kill the Sultan and his Christian company. Custance goes to sea in a ship without steering.","sea"],
    ["wreck","Northumbria","Caught in the sand","B 463–469, 505–535, 589–608, 659–694","A constable finds Custance in a stranded ship and takes her in. After the murder of his wife Hermengild a knight accuses the guest. His false oath exposed, King Alla marries Custance.","sea"],
    ["letters","Beach","The same ship again","B 720–751, 785–809, 823–838, 864–875","Alla’s mother Donegild substitutes letters on both legs of a messenger’s journey. A forged order sends Custance and her son Maurice back aboard the very ship in which she came."],
    ["kin","Senator’s home","Two reunions","B 967–987, 1010–1023, 1044–1075, 1100–1116","A Roman senator finds mother and son at sea. In Rome, Maurice’s face prompts the visiting Alla to seek out Custance. She then reveals herself to her father.","sea"],
    ["widow","England","A short peace","B 1128–1145","Custance goes back to England with Alla. The teller breaks into the account of their happiness to ask how long joy lasts. In about a year the king dies.","The teller takes husband and wife straight from the reunion in Rome to their life in England."],
    ["home","Rome again","The last homecoming","B 1146–1162","Widowed, Custance returns to Rome of her own accord. She kneels before her father and devotes the remainder of her life to good works.","The destination survives without an itinerary for the widow’s return."]
  ]],
  ["wife","The Wife of Bath · Who chooses?","The queen sends a condemned knight out to learn what women want. The answer that saves him in public becomes a choice he must make in private.",[
    ["violence","From the river","A crime on the way back","D 882–893","Riding back from the river, a knight in Arthur’s household rapes a woman walking alone. Public outcry brings the crime before the king."],
    ["trial","Arthur’s court","A stay of execution","D 891–912","The queen and other ladies persuade Arthur to put the condemned knight in her hands. She allows him a year and a day to find a satisfactory answer to her question."],
    ["quest","Houses","Incompatible answers","D 913–932","The knight goes from house to house asking what women most desire. His informants suggest riches, honour, pleasure and much else. No two agree."],
    ["bargain","Forest edge","A promise first","D 983–1022","As the knight turns home the dancers he sees at the edge of a forest vanish. An old woman on the green offers an answer in exchange for a future request."],
    ["assembly","Hearing","A second claim","D 1023–1068","Before the assembled women he answers that women want sovereignty over husband or lover. No one objects. The old woman now asks the court to enforce his promise and make him marry her."],
    ["choice","Marriage bed","Authority in practice","D 1083–1108, 1219–1256","His wife challenges the knight’s objections to her age, looks and birth. Offered a choice between beauty and fidelity, he leaves it to her. She promises him both."]
  ]],
  ["clerk","The Clerk · Griselda’s lost children","Watch the distance between the mother and her children. The reader learns where Walter sends them while Griselda has every reason to believe them dead.",[
    ["promise","Saluzzo","A question of succession","E 57–82, 113–151, 169–177","Walter’s people fear what will happen to them if he dies without an heir. Their marquis agrees to marry on condition that they accept his choice."],
    ["proposal","Village well","The wedding party turns","E 267–301, 344–365","Griselda comes home with water, hoping to finish her chores in time to see the new bride pass. Walter calls her by name. He wants her own promise of obedience."],
    ["marriage","Palace","A new ruler","E 372–392, 414–445","The women dress her and Walter rides with her to the palace. Griselda soon proves adept at resolving disputes, including in her husband’s absence."],
    ["children","Bologna","A concealed household","E 538–561, 582–596, 676–686","A servant takes first the daughter and later the son from Griselda. Walter has them secretly brought to Bologna, where his sister can raise them."],
    ["banishment","Father’s door","The old coat","E 805–821, 868–919","Walter dismisses Griselda. Barefoot in her shift, she returns to her father. He has kept her old coat, fearing all along that one day she would need it.","The children travel in secret. The mother returns only as far as her father’s house."],
    ["feast","Great hall","The supposed bride","E 950–980, 1010–1016, 1028–1074, 1117–1136","Called back to prepare a wedding, Griselda asks Walter to spare his new bride the trials she endured. He identifies the girl and boy as her children. The son will succeed him."]
  ]],
  ["franklin","The Franklin · What Dorigen can see","Two shores, a garden and a busy street mark the changing force of a promise. The rocks disappear from view. Whether they move is another question.",[
    ["separation","Penmark","A knight goes overseas","F 797–817","Dorigen and Arveragus settle near Penmark in Brittany. Seeking military distinction, Arveragus goes to England for two years."],
    ["coast","High bank","Black rocks","F 836–870, 891–897","Letters from her husband bring some comfort. Outside her seaside castle Dorigen watches the ships and sees in every black rock a danger to his return."],
    ["condition","Garden","An impossible condition","F 898–920, 965–1005","Her friends choose a garden to keep the sea out of view. Here Dorigen jokingly promises Aurelius her love if he clears every rock from the coast."],
    ["magic","Orléans","The price of an illusion","F 1157–1186, 1219–1234","Aurelius and his brother encounter a magician just short of Orléans. He entertains them at his house and asks a thousand pounds for the removal of the rocks.","The story leaves Dorigen to follow Aurelius and his brother in search of a clerk."],
    ["illusion","Breton coast","No rock in sight","F 1239–1245, 1261–1268, 1290–1307, 1326–1346","Back in Brittany the magician makes all the rocks seem to have vanished. Aurelius reports success and offers Dorigen the chance to look. She goes home in despair."],
    ["release","High street","A meeting short of the garden","F 1471–1489, 1499–1548, 1592–1624","Arveragus tells his wife to keep her word. Aurelius meets her on the way to the garden and releases her. On hearing why, the magician in turn cancels his fee."]
  ]],
  ["pardoner","The Pardoner · Setting out to kill Death","Three companions swear to stand together. A load too large to carry in daylight parts them long enough to make two murder plots possible.",[
    ["bell","Tavern","The passing bell","C 661–690","Three drinkers hear a bell as a corpse passes. A boy recognizes a former companion and says that a thief called Death struck him down."],
    ["old","Stile","Less than half a mile","C 695–718, 750–767","The men swear brotherhood and set out to kill Death. At a stile they accost an old man. He directs them up a crooked path to an oak in a grove."],
    ["money","Oak","A different quarry","C 768–810, 821–832","The three find gold and forget the hunt. They draw lots for provisions while they wait for nightfall. The two who stay behind plan to kill the youngest."],
    ["poison","Apothecary","A story about rats","C 837–867","The youngest imagines keeping all the gold. In town he tells an apothecary he has vermin to kill and buys poison to use against his companions."],
    ["wine","Next street","Three bottles","C 868–877","In the next street he obtains three bottles. He puts poison into two and reserves the third for himself, expecting a long night carrying gold."],
    ["death","Grove again","The search succeeds","C 878–894","On his return the pair murder him as planned. Before burying the body they settle down to drink. One passes the poisoned bottle to the other and both die."]
  ]],
  ["shipman","The Shipman · A hundred francs","Follow the money while the merchant travels. The monk can tell the merchant the truth about who has the money and still conceal what it paid for.",[
    ["guest","Saint-Denis","A visit before business","B 1191–1208, 1244–1262","Before leaving for Bruges a merchant invites a familiar guest from Paris. The monk, Daun John, comes to Saint-Denis with gifts for the household."],
    ["request","Garden walk","A private request","B 1266–1287, 1368–1394","While the merchant works behind a closed door his wife asks Daun John for a hundred francs. He promises to bring the money while her husband is away."],
    ["loan","After dinner","A second request","B 1439–1488","After dinner the monk borrows exactly that sum from the merchant. He asks him to keep the transaction secret and leaves for his abbey."],
    ["double","Bruges","Meanwhile at home","B 1489–1513","The merchant trades in Bruges. Back in Saint-Denis the monk pays the wife with the borrowed money in exchange for a night together.","The scene divides between the merchant’s business in Flanders and the monk’s visit to Saint-Denis."],
    ["payment","Paris","A claim of repayment","B 1514–1557","Home again, the merchant needs to raise money in Paris. He calls on the monk, who says he has handed the sum to the merchant’s wife."],
    ["reckoning","Bedchamber","A debt transferred","B 1560–1624","The merchant wants to know why his wife never reported receiving the money. She says she spent it on clothes and offers to settle the debt in bed."]
  ]],
  ["second-nun","The Second Nun · Cecilia’s house in Rome","The house changes purpose with each return. Valerian brings his new faith back to the marriage chamber. Cecilia leaves the house to become a church.",[
    ["marriage","Wedding","An unseen guardian","G 120–170","At their wedding Cecilia sings to God in her heart. Alone with Valerian she tells him of an angel guarding her. He demands to see the angel himself."],
    ["baptism","Appian Way","A hidden teacher","G 170–188, 200–217","Cecilia sends Valerian to the poor on the Appian Way to find Urban. He finds him among the tombs of saints and receives baptism."],
    ["garlands","Chamber","Two crowns","G 218–247, 349–356","Home again, Valerian finds Cecilia and the angel with crowns of roses and lilies. His brother Tiburce notices the scent. In time he too goes to Urban."],
    ["trial","Sacrifice","The brothers refuse","G 359–380, 391–408","Ordered to sacrifice, the brothers first convert Maximus and his people. At the place of sacrifice they kneel, refuse to offer incense and are beheaded."],
    ["bath","Hot bath","Three blows","G 512–538","Almachius sends Cecilia home to be burned in the bath. The heat leaves her untouched. An executioner strikes three times and the law forbids another blow.","The focus returns to Cecilia after the brothers’ execution and her own dispute with Almachius."],
    ["church","Church","Three days","G 537–553","Cecilia lives long enough to teach and entrust her people to Urban. After her burial he consecrates her house as the church that bears her name.","The same building acquires a new use after Cecilia’s death."]
  ]],
  ["close","The last speakers · Beyond the map","From a remembered departure to a spiritual destination. The closing cues belong to the travelling company and the maker. Their spacing gives no distances.",[
    ["lodging","Hostelry","Looking back","G 584–598","The Yeoman recalls seeing the pilgrims ride out of their lodging that morning. He told his master about the company. The inn in this recollection gets no name.",null,"join"],
    ["loss","On the road","An elusive master","G 682–720","As the Yeoman talks, the Canon pulls close enough to listen and tries to stop him. The Host urges the servant on. The Canon rides away in shame.","The Yeoman’s memory gives way to what happens after the pair catch up at Boughton.","flee"],
    ["fall","Bob-up-and-down","A rider at the rear","H 1–15, 26–30, 46–55","At a little town under the Blean on the Canterbury road, the Host notices the Cook nodding in the rear. The Manciple offers to relieve him. The Cook falls.","H names the town but gives no distance from the Canon’s departure. Its site remains open.","sleep"],
    ["wine","Back in saddle","The gourd changes hands","H 51–64, 75–104","The company gets the Cook back onto his mount. The Manciple offers him wine, the Cook returns the gourd, and the Host calls for the Manciple’s tale.","The riders right the Cook where he fell. The exchange supplies no new town.","sleep"],
    ["end","Village edge","One more voice","I 1–25, 61–74","The Manciple has finished when the riders enter the outskirts of an unnamed village. The Host calls for a last performance. The company agrees to make room for the Parson’s meditation.","The Manciple’s tale stands between the offer of wine and the narrator’s shadow reading.","late"],
    ["vision","Heavenly city","A spiritual goal","I 47–51, prose §§1, 103–104","The Parson shows the way to the heavenly Jerusalem by penance. The maker closes by asking his listeners and readers for prayers. No return feast takes place on the page.","The Parson’s pilgrimage is spiritual. The narrator records no arrival at the Canterbury shrine.","parson"]
  ]]
];

function road() {
  const base="https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_";
  const urls=[sources[0],sources[1],base+"land.geojson",base+"rivers_lake_centerlines.geojson"];
  const names=["prime","view","near","quarrel","join","goal"].map(key=>rows[key].place);
  const [dept,green,near,deadline,join,goal]=names;
  const controls=names.map(id=>{
    const [lon,lat]=locations[id];
    return {id,lon,lat,at:project({kind:"mercator",kx:680,ky:680,offset:[136,41140]},{lon,lat}).map(round)};
  });
  const fit=fitProjection({kind:"mercator",controls,barAtLatitude:51.35,scale:{distance:10,units:"km"}});
  assert.ok(fit.maxResidual<0.1 && !fit.inversions.length);
  const frame={box:[0,0,940,480],at:(lon,lat)=>project(fit,{lon,lat}).map(round)};
  const coast=shores(frame,landDegrees);
  const rivers=streams(frame,riversDegrees);
  // The inset beside the map shows the first ride as a scene at dawn.
  const inn=rows.meet.place,water=rows.lot.place;
  const estimates={[inn]:[1007,347],[water]:[1324,347]};
  const anchors={...estimates}, settlements={}, refs={};
  const offsets=[[-13,16],[13,16],[-17,-4],[-22,4],[-18,35],[0,-34]];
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
  // The inset and reading strips use their own paper. Neither is part of
  // the Natural Earth shoreline. Only the upper left bears a scale.
  const scene=group(
    shape(box(940,0,460,480),"masonry","#f2dfb9"),
    shape(box(0,480,1400,480),"masonry","#f7e8ca"),
    shape([[50,43],[58,59],[42,59]],"roof",teal),
    line(arc(50,82,9,9,0,360,16),2.2,"wall"),
    shape(ring(50,113,8,8,16),"roof",red),
    sight(dept,4),sight(green,4),sight(near,8),prospect(deadline),prospect(goal),
    shape(ring(x,y,10,10,24),"roof",red),line(arc(x,y,15,15,0,360,24),1.35),
    line([[x-8,y+16],[x-50,441],[530,441]],1.2,"cable"),
    rider(115,380,{scale:4.2,dress:"robe",hat:"hood",gait:"gallop",tint:"#433c32",horseTint:"#a99d8a"}),
    rider(252,380,{scale:4.2,dress:"cloak",hat:"brim",gait:"gallop",tint:red,horseTint:"#895632"}),
    line([[34,386],[344,386]],1.3,"deck"),
    sun(1065,260,15),
    house(1007,338,{scale:2.1,w:40,pitch:16,stuff:"timber",roofTint:red}),
    rider(1100,339,{scale:2.4,hat:"brim",tint:teal}),
    rider(1162,339,{scale:2.4,dress:"cloak",hat:"hood",tint:red,horseTint:"#897761"}),
    rider(1241,339,{scale:2.4,hat:"hair",tint:"#775b33"}),
    rider(1324,339,{scale:2.4,flip:true,hat:"brim",gait:"stand",horseTint:"#9c8468"}),
    line([[956,343],[1372,343]],1.8,"deck"),
    [0,1,2].map(i=>shape(box(982,399+16*i,i===2?58:111,7),"metal",i===2?red:gold))
  );
  const titles={
    "The Thames":[210,140,0,17,"river"],
    "Thames estuary":[756,196,-10,23,"sea"],
    "The Host points them out":[166,229,0,19,"plain"],
    "One prompt to the Reeve · A 3905–3908":[166,254,0,16,"warning"],
    "Three places in sight":[165,58,0,19,"plain"],
    "Two still ahead":[165,89,0,19,"plain"],
    "One meeting on the road":[165,120,0,19,"plain"],
    "The Monk’s turn":[431,316,0,19,"warning"],
    "Nearby · B 3114–3117":[431,341,0,17,"plain"],
    "The Summoner’s deadline":[610,363,0,18,"warning"],
    "Before he gets there · D 847":[610,388,0,16,"plain"],
    [goal]:[anchors[goal][0],anchors[goal][1]-30,0,20,"plain"],
    "Their goal":[870,435,0,18,"warning"],
    "A 793–801":[870,456,0,16,"plain"],
    "The Canon and his Yeoman":[190,417,0,22,"plain"],
    "They catch up after Cecilia’s tale":[190,447,0,18,"plain"],
    "Only the Yeoman stays":[448,422,0,20,"warning"],
    "G 554–592, 694–726":[448,451,0,17,"plain"],
    "Two tales each way · A 790–805":[1170,233,0,22,"plain"],
    [inn]:[1046,371,0,19,"plain"],
    "Kent · Modern bearings":[425,61,0,26,"plain"],
    "Six clues on the Canterbury road":[425,94,0,18,"warning"],
    "The company rides out · A 822–826":[1214,263,0,16,"plain"],
    [water]:[1270,371,0,19,"plain"],
    "The shortest lot":[1231,407,0,21,"warning"],
    "The Knight goes first · A 835–855":[1231,438,0,17,"plain"],
    "Scene order · No scale":[233,518,0,18,"warning"],
    "Double strokes mark a break":[1167,518,0,18,"warning"],
    "Nine tales and the final speakers":[700,518,0,23,"plain"]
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
    {from:inn,to:water,directed:true,mode:"land",via:[[1120,347],[1210,345],[1302,348]]},
    ...[
      "A 822–855 to A 3905. The Knight and the Miller tell their tales between the draw and the next sight.",
      "A 3906–3907. The Host points twice in the same speech.",
      "D 844–849. The Summoner sets a deadline. His words give no position on the road.",
      "B 3114–3117. Rochester is near. The order of these two mentions differs between editions.",
      "G 554–562. The five-mile limit begins at the end of Cecilia’s story, with no starting place named."
    ].map((reason,i)=>({from:stops[i+1],to:stops[i+2],directed:true,break:reason}))
  ];
  const routes=[
    {name:"Pilgrims",major:true,stops,visits,refs:urls.map((_,i)=>i),
      note:"A 19–34 and 790–855 give the meeting, departure and draw. Follow the later names as they occur in fragment order through G 554–592. Two sightings share a single speech. The threat at D 847 leaves Sittingbourne ahead."}
  ];
  const regions={"Kent":[0,0,940,480],"The first ride":[940,0,460,480],
    "Rivals, households and exiles":[0,480,700,480],"Promises and final turns":[700,480,700,480]};
  const gloss={};
  for (const id of ["miller","law","second-nun","canon-yeoman","manciple","parson"])
    gloss[id]=urls.push(harvard(id))-1;
  const rails=[line([[700,541],[700,929]],1.4,"deck")];
  for (const [i,[id,name,note,scenes]] of strips.entries()) {
    const left=i<5?0:700, y=576+(i%5)*81;
    const color=(i%5)%2?teal:red;
    titles[name]=[left+350,y-17,0,19,(i%5)%2?"plain":"warning"];
    const stops=[],visits=[];
    // A stroke follows the same party. A gap leaves the two scenes
    // adjacent on the page without joining them into a physical journey.
    for (const [j,[key,place,label,locator,note,transition,event=id]] of scenes.entries()) {
      const x=left+81+round(538*j/(scenes.length-1));
      const ref=gloss[id]??gloss[({join:"canon-yeoman",flee:"canon-yeoman",sleep:"manciple",late:"parson",parson:"parson"})[event]];
      const at=[x,y];
      estimates[place]=anchors[place]=at;
      titles[place]=[x,y+25,0,place.length>12?15:17,"plain"];
      if (j) {
        const from=stops.at(-1),x0=anchors[from][0],xm=round((x+x0)/2);
        const segment={from,to:place,directed:true};
        if (transition && transition!=="sea") {
          passages.push({...segment,break:locator+" · "+transition});
          for (const dx of [-3,3]) rails.push(line([[xm+dx-2,y+4],[xm+dx+2,y-4]],1.3));
        } else {
          passages.push({...segment,mode:transition||"land",via:[[xm,y-3]]});
          rails.push(line([[x0+7,y],[xm,y-3],[x-7,y]],1.3,transition?"cable":"deck"));
        }
      }
      rails.push(shape([[x-6,y],[x,y-5],[x+6,y],[x,y+5]],"roof",color));
      stops.push(place);
      const jump=(label,target)=>({label,hash:"#"+companion+"-timeline?event="+target});
      const links=id==="close"
        ?key==="vision"?[jump("Penance","parson-end"),jump("The maker","leave")]:[jump("The company",event)]
        :j<2?[jump("The teller",id)]:[jump("Inside the tale",id+"-end")];
      visits.push({id:id+"/"+key,place,label,locator,note,refs:ref?[0,ref]:[0],links});
    }
    routes.push({name,note,stops,visits,tint:color,refs:[...new Set(visits.flatMap(v=>v.refs))]});
  }
  return {id:companion+"-road",name:"The draw at dawn",sources:urls,anchors,
    note:"At upper right the company leaves the Tabard at dawn. On the Kent map triangles show places in sight, rings the Summoner’s deadline and the goal, and a disc the meeting at Boughton. Only that map uses the scale at 51.35° north, modern GeoNames localities (CC BY 4.0) and Natural Earth shores and river. Below, read each row from left to right. Diamonds mark scenes, solid lines a change of place and dashes a voyage. Double strokes separate changes of viewpoint or gaps in travel.",
    geography:{chart:"land",climate:"none",survey:true,panels:{y:[480]},compass:[829,98],cartouche:[1170,77],
      scale:{...fit.scale,width:round(fit.scale.width),label:"10 km in Kent · Inset positions estimated"}},
    scene:group(scene,rails),land:{coast,rivers},places:{settlements,estimates,titles,regions},
    passages,
    books:book("The inn and watering place form a schematic first ride. Only the Kent panel uses Mercator coordinates. The lower strips trace scenes within nine tales and then the company’s last exchanges, with no scale or implied bearings. Bob-up-and-down and the last village remain unplaced. At I 1–51 the party still has a tale to hear. No arrival at Canterbury follows.",routes,urls)};
}
publish(road());

// One entry per performance in fragment order. A short introduction
// supplements the opening. The last surviving episode gets its own
// selectable mark, including where a continuation is missing.
// [introduction locator, note, last scene, episode locator, note]
const performances={
  "knight":[
    "A 835–858, 875–892","The Knight omits the Amazon campaign to give the others time to compete for supper.",
    "Two prayers", "A 2221–2244, 2367–2407, 2655–2695, 2801–2817, 3071–3108", "Palamon asks Venus for Emelye, expressly leaving open how he will win her. Arcite appeals to Mars for victory. He wins the tournament but dies after his horse falls. In time Theseus brings about the marriage of Palamon and Emelye."
  ],
  "miller":[
    "A 3136–3151, 3167–3186","He blames the Southwark ale. The Reeve objects. Readers who share that concern may turn the page.",
    "Water!", "A 3510–3526, 3619–3653, 3728–3746, 3787–3849", "John sleeps in the rafters awaiting a flood. Alison’s trick kiss brings Absolon back with hot iron. Burned, Nicholas shouts for water. John cuts himself loose. The broken arm is real, yet his account of the flood makes him a laughingstock."
  ],
  "reeve":[
    "A 3857–3868, 3881–3917","The Host interrupts Osewold’s reflections on age with two place names. Osewold now promises to repay the Miller.",
    "The cradle", "A 4013–4044, 4059–4103, 4193–4228, 4249–4276, 4294–4324", "Symkin frees the horse to steal flour unseen. After Aleyn goes to the miller’s daughter, John moves the cradle to trick the miller’s wife into his bed. Aleyn follows it too. His boast to the wrong man costs Symkin the flour."
  ],
  "cook":[
    "A 4325–4364","Roger promises Harry Bailly a story about an innkeeper later. For now his subject is an apprentice.",
    "New lodging", "A 4372–4402, 4403–4422 and colophon", "Perkyn Revelour would rather dance or gamble than keep shop. His master dismisses him to protect the other apprentices. Perkyn sends his bed to a fellow gambler whose wife runs a shop as a cover. The text leaves the new household there."
  ],
  "law":[
    "B 33–53, 90–99, 125–144","The lawyer says Chaucer has used up the best stories. He promises prose but tells a merchant’s story in stanzas.",
    "Home again", "B 414–445, 508–539, 686–695, 736–753, 785–804, 967–976, 1010–1075, 1128–1157", "Custance survives a massacre, drifts to Northumbria and marries Alla. Forged letters send her and Maurice back to sea. A senator rescues them. In Rome Alla recognizes Custance’s features in the boy. The reunited couple return to England, then the widowed Custance to Rome."
  ],
  "wife":[
    "D 1–8, 669–685, 788–822, 829–856","In her own account of marriage the Wife ends a fight about Jankyn’s book by winning control at home.",
    "Her choice", "D 882–912, 983–1016, 1023–1069, 1219–1264", "The queen gives a knight convicted of rape a chance to save his life. The old woman who supplies the answer demands marriage. Saying women desire authority wins the court over. Giving his wife the actual choice between beauty and fidelity wins him both."
  ],
  "friar":[
    "D 1265–1298","The Host urges the Friar to spare the Summoner. The Summoner himself invites the attack, confident he can answer.",
    "The curse", "D 1375–1386, 1445–1454, 1539–1571, 1608–1644", "A summoner befriends a devil. The carter who curses his horses in anger soon takes it back. The widow facing extortion means every word. When the summoner refuses to repent, the devil takes him and her pan."
  ],
  "summoner":[
    "D 1665–1708","The Summoner prefaces this reply with a vision of a friar discovering where the devil keeps his order.",
    "The wheel", "D 1767–1780, 2123–2155, 2164–2188, 2243–2294", "A friar swears to divide a sick man’s gift equally among his brothers before Thomas lets a fart into his hand. The friar complains to the lord. A squire proposes a twelve-spoked cartwheel to distribute a fresh one from the hub."
  ],
  "clerk":[
    "E 1–34, 40–56","Asked for plain language, the Clerk says he learnt the tale from Petrarch in Padua.",
    "The children", "E 582–596, 676–686, 895–918, 1028–1075, 1142–1157, 1177–1190", "Walter banishes Griselda after taking her children. Her supposed successor turns out to be her daughter. The Clerk applies the ordeal to patience under God. The envoy urges wives to speak up and husbands to forgo such tests."
  ],
  "merchant":[
    "E 1213–1244","The Merchant contrasts his own wife with Griselda. Married just two months, he declines to elaborate.",
    "The pear tree", "E 2041–2048, 2070–2079, 2115–2125, 2253–2271, 2340–2415", "May copies the key to January’s private garden for Damian. Pluto restores the blind husband’s sight at the very moment the lovers meet in the pear tree. Proserpine has promised May an answer. She persuades January to doubt his newly recovered vision."
  ],
  "squire":[
    "F 1–12, 70–91, 130–165","Asked to speak of love, the Squire starts at court with a brass horse and a ring that translates birdsong.",
    "The falcon", "F 143–155, 408–443, 497–512, 621–657, 661–672", "A ring lets Canacee hear a wounded falcon describe the tercel who left her for a kite. She dresses its wounds and makes a mew beside her bed. The Squire promises a reconciliation through Cambalus and several martial adventures. Their narration never follows."
  ],
  "franklin":[
    "F 673–720","The Host cuts short the Franklin’s praise of the Squire. The Franklin promises a Breton lay in plain language.",
    "A debt forgiven", "F 985–1003, 1285–1307, 1471–1491, 1500–1548, 1592–1624", "The coastal rocks seem to vanish, fulfilling Dorigen’s impossible condition. Arveragus insists she keep her promise. Aurelius releases her, then the magician forgives his fee. The Franklin asks which of the three acted most freely and supplies no verdict."
  ],
  "physician":[
    "C 1–34, 72–104","The Physician lets Nature describe her handiwork and addresses those responsible for the young before the judge appears.",
    "The verdict", "C 121–155, 178–209, 222–229, 251–276", "Apius conspires with Claudius to have Virginia declared a slave stolen as a child. Virginius kills her and brings her head to court. The crowd saves him from hanging. Apius kills himself in prison. Virginius pleads for Claudius, whose sentence becomes exile."
  ],
  "pardoner":[
    "C 312–328, 329–355, 423–434","Others demand a moral lesson where the Host wants laughter. The Pardoner admits he preaches against greed for profit.",
    "The wine", "C 661–684, 759–810, 837–894, 919–957", "Looking for Death, three drinkers find gold. Two murder the third, then drink his poisoned wine. The Pardoner promptly offers the listening pilgrims protection against a sudden death on the road. He names the Host as his first customer and gets an obscene refusal."
  ],
  "shipman":[
    "B 1163–1190 with notes, 1191–1203, 1625–1631","Skeat assigns the disputed preamble to the Shipman. Harvard places it after the lawyer’s tale. Both print the Shipman’s name.",
    "The loan", "B 1368–1394, 1459–1488, 1496–1513, 1535–1556, 1570–1624", "A monk borrows a hundred francs to buy a night with the lender’s wife. He tells the husband he has repaid the loan through her. She says she thought it a gift and offers her husband repayment in bed. He forgives her."
  ],
  "prioress":[
    "B 1625–1648, 1668–1687","The Host invites the Prioress courteously. She invokes Mary and praises God through children’s voices.",
    "The grain", "B 1710–1748, 1758–1766, 1776–1826, 1840–1879", "In the Prioress’s antisemitic miracle story a schoolboy learns a hymn by ear. She falsely accuses Jews of his murder and recounts collective punishment. The dead child sings until the abbot removes a grain from his tongue."
  ],
  "thopas":[
    "B 1881–1905","The Host teases a pilgrim for studying the ground. Asked for mirth, he offers an old rhyme.",
    "No duel", "B 1977–2022, 2029–2069, 2090–2115", "Sir Thopas wants an elf queen. Challenged by the giant Olifaunt he puts off the duel until he can return in armour. A shower of stones, a return to town and a detailed account of equipment follow. The Host stops the rhyme before the fight."
  ],
  "melibee":[
    "B 2116–2156, prose §1, 3079–3086","The same teller defends retelling a story in different words by analogy with the Evangelists.",
    "Mercy", "B prose §§2–3, 74–78", "Three enemies enter by the windows, beat Prudence and wound Sophie. When the men submit, Melibee still proposes confiscation and perpetual exile. Prudence warns that such a sentence could renew the war. He forgives the injuries and asks for divine mercy in turn."
  ],
  "monk":[
    "B 3114–3123, 3155–3184","The Monk offers Edward’s life or tragedies from his cell. He disclaims chronological order.",
    "Croesus", "B 3437–3447, 3544–3559, 3597–3645, 3917–3956", "After such reversals as Zenobia’s defeat and Ugolino’s starvation with his children, Skeat ends the sequence with Croesus. Rain saves him from the fire. He mistakes that reprieve for lasting favour. His daughter correctly interprets his dream as a warning of the gallows."
  ],
  "nun-priest":[
    "B 3983–4019","The Monk declines a hunting story. The Host wants the priest on the lean horse to cheer the company.",
    "The escape", "B 4085–4115, 4471–4487, 4510–4528, 4565–4582, 4595–4636", "Pertelote dismisses Chauntecleer’s dream of a predator. The fox flatters him into singing with his eyes shut and seizes him. During the chase the cock persuades the fox to taunt the pursuers. The jaws open. The cock flies to a tree."
  ],
  "second-nun":[
    "G 1–35, 85–119","The translator offers the legend as work against idleness and interprets Cecilia’s name in several ways.",
    "The church", "G 170–188, 217–247, 349–356, 391–408, 512–553", "Baptized by Urban, Valerian sees Cecilia’s angel. His brother follows him in conversion and both are executed. Cecilia survives the heated bath and three sword blows long enough to entrust her followers to Urban. He consecrates her house after her death."
  ],
  "canon-yeoman":[
    "G 586–614, 682–726","He first praises his master’s skill. When his testimony changes, the Canon orders silence and the Host encourages him.",
    "A false recipe", "G 1012–1035, 1088–1093, 1159–1202, 1260–1284, 1315–1341, 1364–1386, 1410–1425, 1472–1481", "A different canon fools a London priest with hidden silver and a substituted bar. The priest pays forty pounds for a recipe that fails. The Yeoman urges listeners to put out the fire and abandon the search for the stone."
  ],
  "manciple":[
    "H 26–55, 68–104","Warned that the Cook might question his accounts, the Manciple gives him wine. The Host credits Bacchus with peace.",
    "The crow", "H 130–147, 238–271, 292–319, 346–362", "The white crow sees Phoebus’s wife with her lover and tells him. Phoebus kills her, breaks his bow and turns on the messenger. The crow loses its song and white plumage. The Manciple recalls his mother’s counsel to suppress news whether true or false."
  ],
  "parson":[
    "I 1–29, 30–74","The riders favour his offer of a meditation. Speaking for them, the Host urges brevity before sunset.",
    "Penance", "I prose §§1, 5, 102–103, pars. 75–82, 106–110, 1070–1080", "The Parson takes one of Jeremiah’s roads. He names three parts of penance, contrition, confession and satisfaction. Near the end he answers despair with the possibility of rising again after a fall. His destination is heavenly joy. The maker’s leave follows under its own heading."
  ],
};

function timeline() {
  const urls=[...sources,...Object.keys(parallels).map(harvard)];
  function references(key) {
    const parallel=({invite:"miller",override:"miller",prime:"reeve",reply:"reeve",shadow:"law",contract:"law",
      priest:"law",link:"law",stop:"thopas",switch:"thopas",join:"canon-yeoman",flee:"canon-yeoman",
      sleep:"manciple",late:"parson",last:"parson",consent:"parson"})[key]??key;
    return parallels[parallel]?[0,urls.indexOf(harvard(parallel))]:[0];
  }
  const tracks=[
    ["road","On the road","Places and clocks","#206980"],
    ["host","The Host","Rules and calls","#8c541e"],
    ["voices","The company","Interventions","#a03432"],
    ["verse","Verse","Tale openings","#245f49"],
    ["prose","Prose","Tale openings","#5c4577"],
    ["inside","Inside the tales","Outcomes and breaks","#713f20"],
    ["copy","The text","Breaks and close","#51423b"]
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  // A single event for the two names in the prompt at A 3905–3908.
  const frame={
    contract:["host","A tale by agreement","The Host invokes the company’s voluntary submission. The Man of Law answers that a man ought to accept the law he gives to another.","B 33–45","II"],
    book:["voices","A book burned","After the quarrel over his book, Jankyn hands the Wife control of the household. The account of her fifth marriage prompts a complaint about the length of her preamble.","D 788–831","III"],
    scholar:["host","Plain speech","The Host asks for an adventure in language the company can follow. The Clerk answers with an account of learning a story from Petrarch.","E 7–34","IV"],
    newlywed:["voices","Two months wed","The Merchant answers the Clerk with complaints about his own marriage. Asked to elaborate, he switches to a tale of another husband.","E 1213–1244","IV"],
    count:["host","A tale or two","The Franklin has been praising the Squire. The Host recalls a different minimum from the one he laid down at the Tabard and insists he begin.","F 673–708","V"],
    moral:["voices","No ribaldry","The Host calls for laughter after Virginia’s death. Some pilgrims want a moral lesson instead. The Pardoner asks for a drink and a cake.","C 312–328","VI"],
    consent:["voices","The riders agree","The pilgrims ask the Host to convey their assent to the Parson. The Host reminds the speaker that the sun is going down.","I 61–74","X"],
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
    "shadow contract law",
    "book quarrel wife friar summoner",
    "scholar clerk newlywed merchant",
    "squire gap count franklin",
    "physician moral pardoner kiss",
    "priest link shipman prioress thopas stop switch melibee near monk enough next nun-priest",
    "second-nun join flee canon-yeoman",
    "sleep manciple",
    "late last consent parson leave"
  ];
  const fragments=study.orders.find(o=>o.id==="fragment").fragments;
  const segments=[],eras=[],ticks=[],events=[];
  const minor=new Set(["meet","prime","reply","kiss","switch","near","flee","sleep"]);
  const letters="ABDEFCBGHI";
  for (const [i,group] of keys.entries()) {
    const id="part-"+(i+1), names=group.split(" "), t0=events.length+0.5,t1=t0+names.length+names.filter(key=>performances[key]).length;
    segments.push({id,t0,t1,weight:t1-t0+0.8,mode:"linear"});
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
      const refs=[...references(key),...(tale?[2]:[])];
      if (key==="shipman") refs.push(urls.indexOf(harvard("law")));
      const locator=where ?? (key==="last"?"I 15–46":key==="near"?"B 3114–3117 · A 3118–3119":rows[key].locator);
      const t=events.length+1;
      events.push({id:key,track,name,t,readingOrder:t,segment:id,era:id,kind:"milestone",
        date:fragments[i]+" · "+locator.split(/[,·]| and /)[0].trim(),
        major:!minor.has(key),...cite(key,note,locator,refs),
        ...(["shadow","link","priest","late"].includes(key)&&{certainty:"disputed"})});
      if (tale) {
        const [startWhere,introduction,ending,endWhere,outcome]=performances[key];
        const opening=events.at(-1);
        opening.note+=" "+introduction+" ("+startWhere+")";
        events.push({id:key+"-end",track:"inside",name:ending,t:t+1,readingOrder:t+1,segment:id,era:id,
          kind:"milestone",major:true,date:tale.label,...cite(key,outcome,endWhere,references(key))});
      }
    }
  }
  const event=id=>events.find(e=>e.id===id);
  const links=[
    ["scholar","clerk","A borrowed story","causal","The Clerk consents and sets a tale he associates with Padua in the country of Saluzzo."],
    ["clerk","newlywed","Griselda’s opposite","causal","It is Griselda’s patience that brings the Merchant’s own marriage to mind."],
    ["count","franklin","The Franklin obeys","causal","The Host cuts short the praise of the Squire and the Franklin agrees to tell a lay."],
    ["physician","moral","A remedy for pity","causal","The Host wants a remedy for the pain of hearing Virginia’s fate. Others limit what the Pardoner may tell."],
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
    ...(["thopas","stop","enough","next","last","scholar","count"].includes(from)&&{curve:from==="last"?14:-8}),
    ...cite(from,note,event(from).locator+" · "+event(to).locator,[...new Set([...references(from),...references(to)])])}));
  const routes=study.orders.map(({id,fragments})=>{
    const stops=fragments.flatMap(fragment=>study.reading.filter(t=>t.fragment===fragment).map(t=>t.label));
    return {name:id==="fragment"?"Fragment order":"Skeat’s order",stops,refs:[0,1,2],
      note:id==="fragment"?"Harvard’s fragments I–X put the Wife of Bath after the Man of Law. Follow all 24 openings. The pilgrim who tells Sir Thopas gets a second start with Melibee.":
        "Skeat’s contents place VII and VI just after II. The Shipman follows the Man of Law, and Rochester comes before the threat about Sittingbourne. The two final fragments still touch at I 1."};
  });
  // The timeline reader shows the selected event’s note and references.
  // Each stop therefore points to an independently cited event, including
  // the tale outcomes, instead of keeping evidence in map-only visit cards.
  function tour(name,note,keys) {
    const entries=keys.map(event);
    routes.push({name,note,stops:entries.map(e=>e.name),refs:[...new Set(entries.flatMap(e=>e.refs))]});
  }
  tour("Inside the tales","Read the last surviving scenes of the 24 tales in fragment order. Where a text trails off, follow only as far as Skeat prints it. The maker’s leave comes after the final lesson.",
    study.reading.map(t=>t.id+"-end"));
  tour("Counting tales","Read the terms whenever somebody tries to enforce them. The four proposed performances per rider dwindle to one outstanding obligation. The closing page never awards supper.",
    ["terms","lot","invite","override","contract","count","last","consent","leave"]);
  tour("Replies in kind","One occupation answers another. Watch the Host try to keep the peace and listen for the moment a teller names the person he has repaid.",
    ["miller","prime","reply","reeve-end","cook","book","quarrel","friar","friar-end","summoner","summoner-end"]);
  tour("Who can stop a story?","Compare a missing continuation with a refusal, a change of form and an escape. The final speaker asks his audience whether he may proceed.",
    ["break","gap","link","thopas-end","stop","switch","enough","next","flee","parson"]);
  const chronology={
    basis:"Read across Harvard’s ten fragments. Roman numerals mark the fragments, letters Skeat’s groups. The two tours give the same 24 openings in different orders. Chaucer the pilgrim tells both Sir Thopas and Melibee.",
    uncertainty:"Spacing gives the order of passages. April dates vary at B 5, and the hour varies at I 5. Neither clock measures the journey. Skeat’s placement of VII after II leaves the speaker at B 1179 in dispute.",
    travel:"Compare the Miller’s intervention at A 3118–3136 with the breaks at A 4422 and F 672. Only the first gives us a pilgrim demanding the floor.",
    refs:[0,1,2]
  };
  return {id:companion+"-timeline",name:"Twenty-four beginnings",sources:urls,
    note:"Which breaks can the pilgrims hear? The Host stops Sir Thopas and asks the same pilgrim to try again. The Cook’s and Squire’s tales break off on the page. The verse and prose marks locate all 24 openings. The next row takes each tale as far as its text survives. Select a mark for the passages. The two opening tours compare fragment order with Skeat’s edition.",
    geography:{chart:"timeline",archetype:"chronicle",calendar:"Fragments I–X · Skeat’s group letters",cartouche:[700,45],
      chronology,tracks,eras,events,links,
      annotations:[
        {at:[540,168],width:248,title:"The road in two orders",text:"Here the threat about Sittingbourne comes before the sight of Rochester. In Skeat it follows. The threat sets a deadline. D 844–849 and B 3116."},
        {at:[579,625],width:200,title:"A turn deferred",text:"The Monk gets the turn near Rochester that he lost at A 3118. B 3114–3188."},
        {at:[305,625],width:242,title:"One pilgrim, two tales",text:"Chaucer the pilgrim starts over after the Host stops his rhyme. Count Sir Thopas and Melibee separately. B 2109–2156."},
        {at:[921,863],width:242,title:"A gap or an interruption?",text:"Three names compete at B 1179. Hengwrt omits the exchange. At B 1191 the Shipman begins."}
      ],
      scale:{unit:"passage",segments,xLeft:161,xRight:1350},axis:{ticks}},
    places:{regions:{"First six fragments":[160,70,658,835],"From the Shipman to the Parson":[818,70,558,835]}},
    books:book("These are performances in a reading order. The maker’s leave falls outside the count. The Host’s claim that only one tale remains gives no final headcount, date or winner. The event labels use Skeat’s group letters and line or paragraph numbers throughout. In Harvard the exchange at B 1163–1190 appears as an epilogue in II. Here the exchange travels with the Shipman in VII, following Skeat’s heading.",routes,urls)};
}
publish(timeline());
