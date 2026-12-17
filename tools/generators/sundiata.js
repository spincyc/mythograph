// node tools/generators/sundiata.js [data/sundiata[-VIEW]]
// Sisòkò’s performance, the Berkeley outline and Niane’s reconstruction each keep
// their own names, order of events and citations.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { group, place, shape, line, box, ring, arc, smooth, arrow, ribbon, times } = require("../kit/shapes");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");

const companion = "sundiata", title = "The Epic of Sundiata";
const shared = { companion, title, author: "Fa-Digi Sisòkò, performer", category: "Classical & mythic", preview: [0,0,1400,960] };
const [berkeley, niane, guide] = require("../../data/plates/sacred.json").sundiata.sources.map(s => s[1]);
const scan = "; checked against an unofficial scan with OCR";
const son = location => "Fa-Digi Sisòkò, Son-Jara, trans. John William Johnson (Indiana University Press, 2003), " + location + scan;
const johnsonNote = location => "John William Johnson, Annotations to the Text, Son-Jara (Indiana University Press, 2003), " + location + scan;
const birth = son("p. 155 · the births, lines 1044–1072 and the editorial bridge before 1073");
const mali = chapter => "D. T. Niane, Sundiata, An Epic of Old Mali, trans. G. D. Pickett, "
  + (chapter.includes("pp.") ? "Longman, revised edition 2006, " + chapter
    : "in Humanities in the Ancient and Pre-Modern World, " + chapter + "; checked against an unofficial scan of the anthology");

function write(suffix, make) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  const { anchors, limits, routes = [], ...sheet } = make();
  const books = [{ title, limits, sources: sheet.sources, routes }];
  const { spec } = writeSheet(dir, { id, ...shared, ...sheet, books });
  if (anchors) {
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    for (const [name, pin] of Object.entries(sheet.places.settlements)) pin.at = name;
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  assert(bytes < plateLimit(world), id);
  console.log(id, bytes, "bytes");
}

// Keep the two ranks fixed. The crossed paths are the reversal itself.
// Brackets delimit the supplied scene as in Johnson’s bilingual edition.
function announcements() {
  const sources = [birth, guide, son("pp. 153–155 · the Tarawere exchange and the two messages, 1002–1072"),
    son("pp. 157–161 · the women’s answers, the naming and the counterstroke, 1073–1159"),
    johnsonNote("pp. 283–284 · greetings, messengers, the pause and the shared hut, notes to 1010–1139"),
    johnsonNote("pp. 260–261 · note to line 1, alternative readings of Son-Jara and Keyta")];
  const spec = [], add = mark => spec.push(mark);
  const verse = "Sisòkò · Son-Jara, trans. Johnson, p. 155 · ";
  const bridge = "Johnson · Son-Jara, p. 155 · editorial bridge between 1072 and 1073";
  const after = "Sisòkò · Son-Jara, trans. Johnson, ";
  const source = (id, name, locator, note, refs = [0]) => ({ id, name, locator, refs, note, books: [title] });
  function words(x, y, text, size, style = "label", tint) {
    add({ mark: "text", at: [x,y], text, size, style, tint });
  }
  function rule(points, tint = "gold", weight = 1.4) {
    add({ mark: "rule", points, weight, tint });
  }
  function entry(x,y,w,h,text,tint,size,...evidence) {
    add({ mark: "card", box: [x-w/2,y-h/2,w,h], title: text, shape: "plain", size, tint, ...source(...evidence) });
  }
  const older = "teal", younger = "red";
  for (const [x, heading, sub] of [[234, "Order of birth", "Two sons on the same day"],
    [1166, "Order of news", "What Fata Magan hears"]]) {
    words(x, 75, heading, 33, "title");
    words(x, 109, sub, 21, "caption");
    rule([[x-167,128],[x+167,128]]);
  }
  function rank(id, x, y, rank, name, text, tint, ...evidence) {
    const dx = x < 700 ? -184 : 184;
    words(x+dx, y+17, rank, 58, "title", tint);
    add({ mark: "card", shape: "round", box: [x-144,y-39,288,78], title: name, text, tint, size: 28,
      weight: tint === younger ? 3.4 : 2, ...source(id, x < 700 ? name : "News of " + name, ...evidence) });
  }
  rank("berete", 252, 195, "1", "Dankaran Tuman", "Saman Berete’s son", older,
    verse + "1048–1055 · Johnson’s guide, 262–288 and 1044–1159",
    "At dawn Saman Berete bears the first son. Her instructions to the old women stress her own position as first wife. The verse identifies the baby by his mother here. Johnson’s guide supplies the name Dankaran Tuman.", [2,1]);
  rank("son-jara", 252, 406, "2", "Son-Jara", "Sugulun’s son", younger,
    verse + "1062–1069 and editorial bridge",
    "Born second, Son-Jara is announced first. Johnson’s prose says Tumu Maniya waits to eat until she has delivered her message. The instructions in the verse identify the mother by the journey that brought her to the king.", [2,0]);
  rank("first-news", 1148, 195, "1", "Son-Jara", "The Kondé child", younger, bridge,
    "The matriarch reaches Fata Magan with news of Sugulun’s delivery. Reading along the solid path reverses the order on the left. The account gives the report priority without changing the order in which the boys were born.");
  rank("late-news", 1148, 406, "2", "Dankaran Tuman", "The Berete child", older, bridge,
    "The old women break in with the news of the Berete child. Both groups have now done what was asked of them. Only one report arrived in time to determine which child the father would count as elder.");
  add({ mark: "link", from: "berete", to: "late-news", via: [[461,195],[557,229],[843,372],[939,406]],
    bend: "arc", weight: 4.2, arrow: "end", tint: older, line: "dashed",
    ...source("old-women", "The old women eat", verse + "1055–1062 and the editorial bridge",
      "The old women run with their message. At the offer of food they look at one another and sit down. The telling cuts straight to Sugulun’s delivery. The delay has opened a place for a second set of instructions.", [2,0]) });
  add({ mark: "link", from: "son-jara", to: "first-news", via: [[461,406],[557,372],[843,229],[939,195]],
    bend: "arc", weight: 7, arrow: "end", tint: younger,
    ...source("tumu-maniya", "Tumu Maniya waits to eat", verse + "1063–1072 and editorial bridge",
      "The verse sends the Kuyaté matriarch to the king. The response to her greeting brings a second offer of food. Johnson’s bracketed prose supplies her answer. She will eat once the king has heard her message.", [2,0]) });
  entry(252,286,383,42,"The first wife sends the old women",older,22,
    "warrant","Saman Berete’s instructions",verse + "1050–1054 · Johnson, notes to 1051–1052",
    "Saman Berete speaks of the rivalry a child can bring between co-wives. The first thing she wants the messengers to tell her husband is which wife has borne him a boy. Johnson hears a contest over inheritance here.", [2,4]);
  entry(252,323,380,31,"She trusts them with her son’s rank.",older,17,
    "glance","The pause over food",verse + "1059–1061 · Johnson, note to 1060",
    "The women exchange looks before one speaks of swallowing saliva. Johnson reads this as an excuse for taking time to prepare themselves. The next line settles what happens to that time. They sit down at the food.", [2,4]);
  entry(1148,286,383,42,"The king decides between reports",younger,22,
    "priority","The interval that matters",bridge,
    "The arrival of the second report closes a short interval. Inside it Fata Magan has already assigned the elder’s place to the boy he knows about. The crossing therefore compares sequences alone. No duration can be read from either path.");
  entry(1148,323,380,31,"His choice reaches both mothers.",younger,17,
    "hearsay","A decision carried back",after + "p. 157 · 1097–1111",
    "Both mothers are in one hut. When Saman asks the messengers what went wrong, the Kuyaté matriarch answers her. Fata Magan’s rule reaches the women as reported speech in the resumed performance.", [3]);
  // A shallow bowl is a sign for the repeated invitation. Nothing identifies the food.
  words(700,174,"Two invitations",19,"title","gold");
  add({ mark: "shape", path: "M 636 199 Q 700 173 764 199 Q 755 244 700 244 Q 645 244 636 199 Z",
    fill: "gold", tint: "gold", weight: 2.7, ...source("invitation", "The offer of food",
      verse + "1056–1061 and 1070–1072",
      "Both delegations receive the same invitation after exchanging greetings. The first exchange has an answer and a meal inside the verse. The second reaches the offer, then the singer breaks off. The vessel marks the offer alone.", [2,4]) });
  for (const [y, inset, depth] of [[199,0,24],[207,4,26],[214,8,26]]) {
    add({ mark: "shape", path: "M " + (636+inset) + " " + y + " Q 700 " + (y+depth) + " " + (764-inset) + " " + y, tint: "gold", weight: 1.6 });
  }
  entry(700,382,186,34,"Tumu Maniya",younger,25,
    "commission","The message about Du",after + "pp. 153–155 · 1020–1043 and 1063–1068",
    "Tumu Maniya is to tell Fata Magan that the Taraweres’ journey to Du has borne fruit. Earlier he had given Nakana Tiliba and a token for Sugulun. The message recalls that exchange to identify the mother.", [2]);
  words(700,417,"puts the message first",20,"caption",younger);
  add({ mark: "key", at: [475,449], columns: 2, width: 249, size: 18,
    items: [{text:"Old women · they eat",line:"dashed",arrow:true,tint:older},
      {text:"Bard · she waits",line:"solid",arrow:true,tint:younger}] });
  rule([[51,481],[1349,481]],"gold",2);
  // The central page sits between oversized square brackets, distinct from the spoken responses.
  add({ mark: "band", box:[470,500,460,158], tint:"gold" });
  for (const [x,d] of [[484,1],[916,-1]]) {
    add({mark:"shape",path:"M " + (x+22*d) + " 510 H " + x + " V 648 H " + (x+22*d),tint:"gold",weight:4});
  }
  words(700,531,"Editorial bridge · p. 155",15,"heading","gold");
  add({ mark: "card", box: [510,545,380,67], shape: "page", title: "He names Son-Jara firstborn",
    text: "Fata Magan’s decision", tint: younger, weight: 2.4, size: 25, ...source("recognition", "Fata Magan’s decision", bridge,
      "Johnson’s prose makes the order explicit. Tumu Maniya reports, Fata Magan grants the rank, and the old women speak up only after that decision. The king assigns precedence. The child’s praise-name comes later from his grandmother.") });
  entry(700,634,393,34,"Why the brackets?", "gold",18,
    "pause","A break in the performance","Johnson · Annotations to the Text, p. 284 · between 1072 and 1073",
    "Johnson records a pause after about an hour and a half of singing. Sisòkò picked up the story farther on. The editor fills the interval in prose and keeps the numbering consecutive. Listeners hear about the old women’s gestures first.", [4]);
  words(246,530,"Before the pause",24,"title",older);
  entry(246,571,390,58,"The same greeting twice",older,23,
    "salute","A greeting learned earlier",after + "pp. 153, 155 · 1010–1014, 1056–1057 and 1070–1071",
    "Before the Taraweres speak, the performer gives the greetings once used by men and women in the Manden. Listen for the women’s call and response when each message sets out. The answer gives no hint yet of who will arrive first.", [2]);
  words(246,617,"The second offer hangs in the air.",19,"caption");
  words(246,646,"Verse · 1056–1072",14,"heading");
  words(1154,530,"When singing resumes",24,"title",older);
  entry(1154,571,390,58,"Hands flutter and clasp",older,23,
    "hands","The anxious messengers",after + "p. 157 · 1073–1084 and Johnson, notes to 1076, 1080 and 1084",
    "The singer resumes in a flurry of moving hands. A woman complains of sleeplessness. The singer blames the meal for the forgotten message and calls the uproar a first day of battle. Johnson takes the singular old woman here to mean the group.", [3,4]);
  words(1154,617,"The old women face the uproar.",19,"caption");
  words(1154,646,"Verse · 1073–1084",14,"heading");
  rule([[51,680],[1349,680]]);
  words(700,714,"At the hut",26,"title");
  // The cloth is lifted twice. A doubled hem follows the lower edge, then folds away at either end.
  const scenes = [
    [200,older,"What went wrong?","Saman steps outside","1097–1105",
      "question","The shared hut","The performer places both women in one hut before Saman Berete comes out to question the messengers. Johnson calls the shared confinement unusual and relates it to the coming scene in which the family inspects both infants.",[3,4]],
    [532,younger,"First name heard","The matriarch replies","1106–1111",
      "answer","The rule in reported speech","The matriarch says she spoke first and reports how the husband counted the boy he heard of first as elder. Here the verse confirms the result of the bracketed scene. It gives us the messenger’s account in answer to a mother.",[3]],
    [864,older,"First wife, first son","Saman protests","1112–1122",
      "complaint","Two claims to precedence","Saman Berete answers with two firsts of her own, marriage and childbirth. She blames the messengers for making her child younger. Then she turns to her co-wife and tells her how fortunate she has been.",[3]],
    [1196,younger,"A lion’s name","The grandmother looks","1123–1149",
      "naming","Who names the child?","The grandmother returns with firewood. She checks each infant beneath the cloth and sees hair covering Sugulun’s son from head to foot. Outside she calls out the name Son-Jara. Johnson identifies her as the father’s mother.",[3,4]],
  ];
  for (const [x,tint,label,speaker,lines,id,name,note,refs] of scenes) {
    if (x>200) rule([[x-166,738],[x-166,855]],"gold",1);
    words(x,754,speaker,19,"caption",tint);
    entry(x,794,306,54,label,tint,23,id,name,after + (x<700?"p. 157":"p. 159") + " · " + lines +
      (id==="question"?" · note to 1097":id==="naming"?" · notes to 1125 and 1139":""), note, refs);
    words(x,841,lines,15,"heading");
  }
  add({mark:"shape",path:"M 64 874 Q 90 850 132 859 Q 194 879 260 861 Q 288 857 325 871 L 305 894 Q 256 882 207 896 Q 145 905 102 892 Z",
    tint:older,fill:"teal",weight:2,...source("cloth","Two looks beneath one cloth",after + "p. 159 · 1123–1137",
      "After bathing, both boys lie under a single cover. Their grandmother studies the women first. Then she lifts the cloth to inspect the Berete child and lifts it again to see the Kondé child. This time the first child really is examined first.",[3])});
  add({mark:"shape",path:"M 65 874 Q 85 874 109 887 Q 152 901 206 889 Q 268 875 310 887 M 325 871 L 288 876 L 304 893",tint:older,weight:1.6});
  add({mark:"shape",path:"M 1069 879 Q 1114 856 1155 866 Q 1219 878 1273 852 L 1334 880 Q 1280 907 1200 896 Q 1152 883 1093 902 Z",
    tint:younger,fill:younger,weight:2,...source("lift","Hair from head to foot",after + "p. 159 · 1136–1146 and Johnson, note to 1139",
      "At the second lifting the grandmother sees the sign that makes her laugh and proclaim the name outside. Johnson links the boy’s hair to the lion in his name. The drawing shows two lifts of the same cover in sequence.",[3,4])});
  add({mark:"shape",path:"M 1070 879 L 1108 881 L 1094 901 M 1090 894 Q 1140 876 1203 889 Q 1266 901 1326 877",tint:younger,weight:1.6});
  entry(700,881,690,36,"Does the name recall a disputed inheritance?", "gold",21,
    "inheritance","A disputed name","Johnson · Annotations to the Text, pp. 260–261 · note to 1 and p. 155, editorial bridge",
    "Johnson documents a folk explanation of Keyta as taking an inheritance. The first part of Son-Jara can be heard as thief or as a shortened form of Sugulun. The naming scene plays on one reading. The annotation keeps the other available.", [5,0]);
  entry(700,914,690,30,"Saman now seeks prayers and omens.",older,17,
    "retort","A second pair of commissions",after + "pp. 159–161 · 1151–1159",
    "The Berete mother who sent out messengers now summons two more people. One must pray and the other read signs in the sand. Her request concerns the rival child’s ability to walk. The singer next counts nine years on the ground.", [3]);
  return { name: "Who speaks first?", sources,
    note: "Follow the two messages from birth to announcement. The old women eat. Tumu Maniya waits. Below the paths, the bracketed page shows where Johnson fills a break in the performance. The matriarch tells her side when Saman asks what happened.",
    limits: "Fa-Digi Sisòkò, Son-Jara, translated by John William Johnson, third edition. The invitations end at line 1072. The decision appears first in supplied prose and later in the matriarch’s reported speech. The crossing compares rank. The bowl and two views of one cloth are emblems. Colours follow the two sons.",
    geography: { chart: "diagram", archetype: "board", cartouche: [700,89], spec } };
}
write("", announcements);

// A shared column compares the defeats. No link crosses accounts.
// The letter to the performer belongs in the margin, outside both sequences.
function bard() {
  const sources = [berkeley,
    son("pp. 187–193 · banishment and the nine queens, 1647–1777"),
    son("pp. 193–199 · Doka and the Susu balaphone, 1778–1909"),
    son("pp. 199–215 · the bull, the journey to Mèma and the sigi, 1910–2225"),
    son("pp. 215–225 · the buyers, the siblings and the letter, 2226–2405"),
    son("pp. 225–231 · the shea tree and the grant of land, 2405–2537"),
    son("pp. 233–237 · the bracelet and the three reverses, 2576–2667"),
    son("pp. 239–245 · Sugulun Kulunkan and Fa-Koli, 2668–2827"),
    son("pp. 247–249 · the chase to Kulu-Kòrò, 2828–2887"),
    son("pp. 251–253 · Doka’s rescue and the song of Kaya, 2905–2947"),
    son("pp. 253–259 · Tura Magan and the Jolof campaign, 2949–3083"),
    johnsonNote("pp. 297–298 · the balaphone, the horses, the grave and the ford, notes to 2930–3043"),
    johnsonNote("p. 295 · the private and public burials, notes to 2451 and 2534")];
  const tracks = [
    ["orias","Berkeley","ORIAS summary","#155962"],
    ["allies","Allies","Sisòkò","#375a8b"],
    ["king","Son-Jara","Sisòkò","#9b3121"],
    ["bard","Bards","Sisòkò","#815427"],
  ].map(([id,label,sublabel,tint]) => ({ id,label,sublabel,tint,kind:"thread" }));
  const events = [], byId = new Map(), readings = new Map();
  function add(track,t,id,name,date,ref,where,note,reading,kind="milestone") {
    const locator = (track === "orias" ? "Berkeley ORIAS · " : "Sisòkò · Son-Jara, trans. Johnson · ") + where;
    const event = { id,t,track,name,segment:"story",kind,date,major:true,
      readingOrder:events.length+1,locator,refs:[ref].flat(),note,books:[title] };
    events.push(event);
    byId.set(id,event);
    readings.set(id,reading);
  }
  add("orias",1,"witches","Protectors","Niani",0,"Call to Adventure",
    "Sassouma fears the people will prefer Sunjata to Dankaran Touman. The nine witches sent to kill the prince take his side when they see his generosity.",
    "The plot reaches its intended victim through the very women commissioned to carry it out.");
  add("orias",2,"exile","Over the Niger","Departure",0,"Helpers/Amulet and Crossing the Threshold",
    "Sogolon still fears for her son. She proposes exile. Manding-Bory, Sunjata’s half-brother, goes with them across the river.",
    "Remember who crosses with Sunjata. In the final battle Manding-Bory will bring a warning from the left flank.");
  add("orias",3,"wori","A broken wager","Djedeba",0,"Tests ¶1",
    "A king offers a deadly game after two months of hospitality. Sunjata survives the wager and exposes the plot, but Mansa Konkon sends him away.",
    "Sunjata says he will return even to this host. Another promise will soon be made, to a friend.");
  add("orias",4,"fran","A pledge to Fran","Tabon",0,"Tests ¶2",
    "The king wants to avoid trouble with Sassouma. A short rest is enough for Sunjata to promise Fran Kamara they will fight together on his return.",
    "The king’s advice sends the family farther off. The agreement with his son fixes a point on the journey back.");
  add("orias",5,"viceroy","A possible heir","Ghana to Mema",0,"Tests ¶¶3–4",
    "Illness ends the family’s refuge with the king of Ghana. Tounkara takes Sunjata campaigning and later makes him viceroy. The people of Mema see a possible successor.",
    "Sunjata now has obligations at a second court. Listen for the difficulty of leaving it once the visitors from Niani arrive.");
  add("orias",6,"market","Baobab leaves","Mema",0,"More Tests ¶1",
    "Kolonkan sees baobab leaves for sale. Sogolon recognizes the traders as officials from Niani. They report Sumanguru’s conquest and ask Sunjata to come home.",
    "A daughter recognizes the goods and a mother recognizes the people. Between them the two women bring the request for help into the household.","discovery");
  add("orias",7,"burial","Sogolon’s burial","Mema",0,"More Tests ¶2",
    "Tounkara demands payment for burial. His adviser reads sherds, feathers and straw as a threat to the town. Sogolon receives an honourable burial.",
    "The adviser puts the basket into words for Tounkara. What looks worthless to the king is a picture of the ruins that refusal might bring.");
  add("orias",8,"tabon","A promise to Fran","Tabon",0,"Tests ¶2 and More Tests ¶3",
    "Sunjata leads half the army of Mema to Tabon for Fran Kamara. Sosso Balla blocks the pass. An immediate attack catches the defenders by surprise.",
    "The promise at Tabon determines the first objective. The king who lost at wori drops out of this account of the march.","battle");
  add("orias",9,"boure","An arrow caught","Boure",0,"More Tests ¶4",
    "Sumanguru catches an arrow and vanishes. Sunjata sees him on a hill before he disappears again. The army has won the field, but the king is out of reach.",
    "The spear rebounds, the arrow is caught and the second spear thrust finds no target. Military success leaves a problem for the allies.","battle");
  add("orias",10,"camp","The bard arrives","Sibi",0,"Helpers",
    "Balla Fasseke and Nana Triban escape from Sosso. At Sibi the sister explains how she learned her husband’s secret. Sunjata welcomes the keeper of his deeds.",
    "Nana Triban says Sumanguru himself disclosed the danger of a cock’s spur. The bard who helped her escape will sing for the troops.","revelation");
  add("orias",11.5,"song","A song of Mali","Battle eve",0,"Climax/Final Battle ¶1",
    "After the exchange of challenges Sunjata holds a feast. The bard sings the history of Mali to remind the commander of his birthright.",
    "The troops hear their history while the outcome is still uncertain. The return of the bard has already changed the scene at camp.");
  add("orias",13,"krina","The spur strikes","Krina",0,"Climax/Final Battle ¶¶1–2",
    "Manding-Bory warns of an attack on the left. Sunjata redirects his horsemen. An arrow tipped with a cock’s spur grazes Sumanguru and his powers fail.",
    "A slight wound now does what the earlier direct assault could not. The escape from Sosso made the secret available in time.","battle");
  add("orias",14,"cavern","Into a cavern","Koulikoro",0,"Climax/Final Battle ¶3",
    "Sumanguru sees a black bird and flees. The pursuit goes north. On Mount Koulikoro he disappears into a cavern.",
    "The pursuers have followed the king. The outline next turns to the remnants of his army, who have taken a different path.");
  add("orias",15,"siege","A wall falls","Sosso",0,"Flight",
    "The defeated troops fall back on Sosso. The besiegers breach its wall within a day. Sunjata orders the city destroyed and its people taken prisoner.",
    "The violence does not end with the disappearance on the mountain. The orders extend to the inhabitants of the city.","battle");
  add("orias",16.5,"kaba","Kingdoms restored","Ka-ba",0,"Return ¶1",
    "At Ka-ba beside the Niger, Sunjata restores the kingdoms to their rulers. Several days of celebration precede the return across the river.",
    "A distribution of authority takes place here. A second assembly at the capital will remember it a year later.");
  add("orias",18,"city","A capital rebuilt","Niani",0,"Return ¶¶1–2",
    "After the last troops cross the river Sunjata gives thanks. The villages greet him on the way to damaged Niani. Rebuilding begins.",
    "Follow the change from celebration in the villages to the work of repair in the old capital.");
  add("orias",19.5,"assembly","Rulers gather","A year later",0,"Elixir",
    "Kings and princes assemble in Niani to honour Sunjata for restoring their lands. Berkeley ends with this gathering.",
    "The closing scene gathers the beneficiaries of the settlement back around its author. The bard’s song at the feast belongs before the victory.");
  add("king",1,"banished","A family expelled","Manden",1,"1647–1669",
    "The offer of a hunter’s tail provokes a threat to Son-Jara and his family. Weeping, he turns to Sugulun. She counsels him to greet his brother and leave.",
    "His mother asks how he could have gone had he still been unable to walk. She argues that travel can settle what sitting still cannot.");
  add("bard",1.4,"rasp","A hunter’s song","Departure",1,"1670–1689",
    "The Kuyaté matriarch takes up her iron rasp as the family rises. Her song calls on the hunter and repeats the gesture of taking up the bow.",
    "There is a singing voice at departure even though the story of Doka’s embassy has yet to begin. This singer is a woman.");
  add("king",1.9,"doors","Doors close","Kòlè",1,"1690–1726",
    "The blacksmith patriarch, Jobi the Seer and Tulumbèn of Kòlè all enter the search for shelter. Warnings about the future of the Manden follow the exile from host to host.",
    "Look for the measure of gold in the approach to the king of Kòlè. Sending Son-Jara away again serves those anxious to keep him from power.");
  add("king",2.4,"refuge","Seeking refuge","Nine queens",1,"1768–1777",
    "Son-Jara sits down among the nine queens. When they challenge him for coming, he argues that joining those everyone fears can be a way to safety.",
    "The narration cuts away before the queens decide his fate. The next commission comes from the elder brother.");
  add("bard",2.7,"envoy","Doka sent","The embassy",2,"1778–1785",
    "Dankaran Tuman gives Doka his eldest daughter to bring to Sumamuru. The message names the queens with whom Son-Jara has sought protection.",
    "Doka is charged with a royal errand. Hear how he later answers when the man receiving the embassy asks him to stay.");
  add("bard",3.35,"absent","An absent king","Dark Forest",2,"1795–1810",
    "Doka comes looking for Sumamuru. The king is away and a hawk holds the mallets of his seven-keyed balaphone.",
    "The absent ruler has left a way to summon him, provided someone can recover the implements from the bird.");
  add("bard",3.95,"mallets","A hawk delivers","Susu",2,"1811–1840",
    "When Doka calls to the hawk, the bird delivers the mallets. Doka’s praise draws Sumamuru back from battle.",
    "The song names the king and describes what he wears. Soon Doka will have to explain whose praise he is bound to sing.");
  add("bard",4.45,"refusal","A bard refuses","Susu",2,"1859–1868",
    "Doka says he cannot praise two kings and must return to Son-Jara. Sumamuru cuts both his Achilles tendons and puts him beside the balaphone.",
    "The bard’s refusal depends on an existing obligation. Sumamuru counters it by physically preventing the return.");
  add("bard",4.9,"renamed","Bala Faseke","New name",[2,9],"1869–1879 · compare 2910–2911 and 2928",
    "Asked his name again, the captive still calls himself Doka. Sumamuru washes and shaves his head and calls him Bala Faseke Kuyaté.",
    "The naming is followed by an account of the captive’s children. Listen for both names when the bard next comes face to face with Son-Jara.");
  add("king",5,"usurped","Dankaran flees","Manden",2,"1881–1909",
    "Sumamuru makes war on Dankaran Tuman and drives him out. He puts gourds to people’s mouths and requires them to speak into them.",
    "The embassy backfires. The ruler who sent Son-Jara away must himself seek shelter elsewhere.","battle");
  add("allies",5.25,"bull","A red bull","The queens",3,"1910–1961",
    "Sumamuru sends messengers to the nine queens. A single red bull is offered for the death of the exile in their keeping.",
    "The messengers repeat news of the conquest. The bargain now depends on what the queens make of the offered meat.");
  add("allies",5.9,"buffalo","Nine buffaloes","Council",3,"1962–1994",
    "Son-Jara becomes a lion and brings back nine water buffaloes. The queens compare one animal apiece with a single bull and resolve to let him go.",
    "The queens call a council to weigh the two offers. Their decision about the meat becomes a judgement about who should rule.");
  add("king",6.1,"hawk","A hawk departs","For Mèma",3,"2013–2036",
    "Son-Jara sends word to Sumamuru that a firstborn need not remain the elder. He names his next refuge with the Tunkaras of Mèma and takes the shape of a hawk.",
    "The warning about successors echoes the disputed birth order. The younger son now sends the words back with the enemy’s own messengers.");
  add("allies",6.45,"sira","Sira’s warning","Midnight",3,"2128–2199",
    "Mèma Sira wakes Son-Jara. She warns him what losing the sigi will cost and rehearses the words he must answer when her father casts it.",
    "The warning turns on a change of words. The commission to kill a parent must meet an answer that releases the parent.");
  add("king",6.9,"sigi","The sigi cast","Mèma",3,"2200–2225",
    "Prince Birama beats the royal drum. Son-Jara answers the cast. Kabala Simbon voices the message that he is to go free. Birama repeats the release.",
    "This game turns on the exchange of formulas that Sira rehearsed at night. It takes place at the court in Mèma.");
  add("allies",7.1,"okra","A familiar scent","Market",4,"2238–2267",
    "A woman takes fresh okra and powdered eggplant leaf to Sugulun. Their smell tells her that visitors have come from the Manden. She sends for them.",
    "Sugulun recognizes a homeland by smell before she sees its representatives. The market goer is unnamed in these lines.","discovery");
  add("allies",7.85,"rice","Meat on rice","At home",4,"2325–2381",
    "After Manden Bukari recalls what he endured hunting, the meat on the rice comes to life. Sugulun Kulunkan makes it lie down again and calls the household to eat.",
    "The sister says she has averted her brother’s disgrace. The challenge between the siblings ends in curses that reach into the next generation.");
  add("king",8.1,"shea","A tree in leaf","Dawn",5,"2410–2450",
    "Son-Jara needs shea butter for an offering. Sugulun asks that the dry tree bear fruit before daybreak. At dawn it does. Her son finds she has died.",
    "Fruit falls as the mother who said she could travel no farther leaves the world. The two discoveries share a dawn.","death");
  add("king",8.8,"kapok","The shrouded tree","Mèma",[5,12],"2451–2475 and 2515–2534 · Johnson, notes to 2451 and 2534",
    "Son-Jara lays his mother in the earth and puts a wrapped kapok trunk in the house. Birama demands payment. A sage reads the threat of ruin in the objects sent back.",
    "Johnson distinguishes the secret burial before the request for land from the public burial of the log after the grant.");
  add("allies",9.05,"bracelet","A silver bracelet","Recollection",6,"2576–2583",
    "As the army approaches the crossing, the singer recalls an earlier gift. On the way to Mèma Sugulun gave her silver bracelet to the boatman Sasagalo.",
    "A well dug in advance may satisfy a later thirst. Sugulun’s words come back with the memory of her bracelet.");
  add("king",9.8,"cross","The boatman","The river",6,"2600–2631",
    "Sumamuru pays gold to stop the crossing. After a month on the bank Son-Jara recalls his mother’s bracelet. The boatman recognizes him and carries him across at daybreak.",
    "The boatman asks both for Son-Jara and for Nare Magan Konaté. Recognition by name comes before the promise to ferry the army.");
  add("king",10.4,"rebuffs","Three reverses","Dark Forest",6,"2632–2667",
    "Sumamuru repels three assaults. Each reverse leads to the founding of a town. The bards sing in turn about Anguish, Resolve and Sharing.",
    "After two refusals to move, the song changes to an invitation. Sharing comes just before the sister says the war needs more than one person.","battle");
  add("allies",10.6,"gate","At the gates","The fortress",7,"2668–2716",
    "Sugulun Kulunkan takes on the task of approaching Sumamuru. At his gates she hears of the protections involving millet stalks, a bull and a white cock.",
    "Sumamuru answers the possibility of a trap by explaining why he thinks no one can overcome him. The reply equips his visitor.","revelation");
  add("king",11.25,"secret","His sister returns","Before victory",7,"2732–2745",
    "Asking to fetch bowls and spoons for her household, Sugulun Kulunkan obtains a reason to leave. She brings the secrets of the sacrifices to her brother.",
    "The sister’s return supplies knowledge. The bard whom Sumamuru renamed is still missing.","revelation");
  add("allies",11.55,"fakoli","Fa-Koli volunteers","Son-Jara’s camp",7,"2746–2785, including the transition before 2770",
    "The text moves Fa-Koli into Son-Jara’s camp in a bracketed sentence. In verse he speaks of the loss of his only wife and undertakes the sacrifice.",
    "Fa-Koli answers two calls. He makes the sacrifice and then volunteers to bring the opponents face to face.");
  add("allies",12.35,"chase","Four reprieves","Pursuit",8,"2828–2861",
    "Son-Jara takes the fortress gates. The pursuers let Sumamuru go at Kukuba, Kamasiga, Nyani-Nyani and Bantanba. At each place he says he is unprepared.",
    "The chase has a repeated pause. The next halt, beyond a river, comes because Sumamuru needs water.","battle");
  add("king",13,"change","Sumamuru changes","Kulu-Kòrò",8,"2862–2887",
    "While Sumamuru pauses to drink, Fa-Koli charges. The allies and Son-Jara hold him at bladepoint. He dries up and becomes a sacred object at Kulu-Kòrò.",
    "The water passes to the thirsty fugitive just before the attackers reach him. The singer gives a sound to his sudden drying up.","battle");
  add("king",13.8,"summons","A call to rise","After victory",[2,9],"2905–2911 · compare 1869–1874",
    "Son-Jara declares that the Manden belongs to him. He finds his injured bard and addresses him by the name Bala Faseke Kuyaté.",
    "The call to get up assumes the company can now leave together. The captive’s earlier injury will determine how.");
  add("bard",14.25,"fall","He falls back","After victory",9,"2912–2922",
    "The bard tries twice to stand. Twice he falls back. Between attempts Son-Jara repeats that he has no rival left in the Manden.",
    "Even the king’s repeated assurance of victory cannot get the injured singer to his feet. Someone will have to carry him.");
  add("bard",14.95,"carried","Doka carried","After victory",[2,9],"2923–2930 · compare 1860–1874",
    "Mansa Saman, Sumamuru’s firstborn, carries the singer on his shoulders. The verse calls the rescued man Doka again.",
    "The question about the defeated king’s children identifies a bearer. They put the balaphone above the bard as the company prepares to move.");
  add("bard",15.65,"kaya","A song of Kaya","Homeward",9,"2931–2947",
    "The rescued bard follows Son-Jara. The song of entry into Kaya turns to the purpose of the return and the welfare of the people. The company reaches the Manden.",
    "The praise that follows the rescue can now describe a ruler returning to govern. No date attaches to this movement.");
  add("king",15.85,"dogs","Dogs for horses","Dark Jolof",10,"2949–2964",
    "Two men sent to obtain horses encounter the king of Dark Jolof. He seizes the stallions and sends hounds in their place, mocking Son-Jara as a mere handler of dogs.",
    "A trading expedition becomes a new provocation. Remember the insult when the last campaign takes up the language of hunting again.");
  add("allies",16.3,"grave","A grave dug","Command refused",10,"2996–3015",
    "Fa-Koli and Tura Magan each seek command. When Son-Jara claims it himself, Tura Magan lies down in a grave. The bards warn the expedition will fail without him.",
    "The bards cannot find the missing warrior. Son-Jara has to go to the graveyard himself.");
  add("allies",17.15,"bow","Quiver and bow","Graveyard",10,"3015–3031",
    "Son-Jara calls out the names of ancestors. Tura Magan answers to a name earned at the tomb. He receives bow and quiver and advances to the river.",
    "The contest ends when someone finds the right name to call. The next crossing itself bears Tura Magan’s name.");
  add("allies",18.15,"ford","A man turns back","At the ford",10,"3030–3050",
    "One man doubts the expedition on hearing about the enemy’s iron drums. The others drive him away. His crossing back gives another ford its name.",
    "The objector judges the forces by the music each can muster. His retreat leaves a name for the fearful beside the commander’s passage.");
  add("king",19.6,"jolof","Tura Magan marches","Jolof",10,"3051–3083",
    "Tura Magan kills the king who sent the dogs. The march through Jolof turns the taunt back on the defeated rulers. After the army’s advance the singer addresses Garan and stops.",
    "The last commander in action is Tura Magan. The singer closes with the army still moving against the golden sword and the high throne.","battle");
  const union = entries => [...new Set(entries.flatMap(e => e.refs))];
  const links = [
    ["fran","tabon","His first aim","The promise to Fran fixes the army’s first objective on leaving Mema."],
    ["camp","song","Before battle","The escaped bard can sing at the feast before the armies meet."],
    ["kaba","assembly","Homage","The rulers honour the man who restored their lands at Ka-ba."],
    ["sira","sigi","Rehearsal","Sira supplies the words that allow Son-Jara to answer the cast."],
    ["bracelet","cross","An old gift","The memory of Sugulun’s gift prompts the boatman to recognize the traveller."],
    ["gate","secret","Disclosure","The boast at the gates becomes the knowledge the sister carries out."],
    ["renamed","summons","The same name","Son-Jara calls the captive by the name that Sumamuru gave him.","convergence"],
    ["summons","carried","After victory","Two attempts to obey the summons end in falls. Mansa Saman must take the bard on his shoulders."],
    ["grave","bow","Command","Tura Magan withdraws to the graveyard, where a new praise-name wins his answer."],
  ].map(([from,to,label,note,kind="causal"]) => {
    const ends = [byId.get(from),byId.get(to)];
    return { from,to,kind,label,note,locator:ends.map(e => e.locator).join(" · "),refs:union(ends),books:[title] };
  });
  function route(key,name,note,rows) {
    const visits = rows.map(([eventId,reading,annotation]) => {
      const {name:place,date,locator,refs} = byId.get(eventId);
      return { id:key+"/"+eventId,place,label:date+" · "+place,
        locator:locator+(annotation ? " · Johnson, note to "+annotation : ""),
        note:reading || readings.get(eventId),refs:annotation ? [...refs,11] : refs };
    });
    return {name,note,refs:union(visits),stops:visits.map(v => v.place),visits};
  }
  const account = orias => events.filter(e => (e.track === "orias") === orias).map(e => [e.id]);
  const routes = [
    route("summary","The Berkeley summary","Follow the two promises and the two arrows. The sister and the bard arrive between the first shot and the second.",account(true)),
    route("performance","Sisòkò’s performance","Lines 1647–3083. Follow the cuts from one company to another in the order of the telling. The captive rejoins the victor before the Jolof expedition.",account(false)),
    route("trust","How the younger son gets home","Sisòkò · The women who find an answer, a route or a weakness.",[
      ["banished","Sugulun answers the banishment with an argument for movement. She recalls the years when her son could not have made such a journey."],
      ["buffalo","The queens whom even their visitor fears become arbiters. The division of meat gives them a measure of what he can do."],
      ["sira","Sira gives the warning when everyone should be sleeping. Her rehearsal reverses the murderous orders in the formula of the game."],
      ["okra","It takes a buyer and Sugulun together to bring the visitors in from the market. Recognition begins before the hunters get home."],
      ["rice","Sugulun Kulunkan meets Manden Bukari’s challenge at the meal. A public display of power ends when she calls the company back to the food."],
      ["shea","The mother’s request couples the return of the son with her own departure from the world. The offering depends on the dry tree bearing again."],
      ["bracelet","The singer recalls how Sugulun provided for a journey back even as she travelled away. Her gift will speak for her after her burial."],
      ["gate","The sister who settled the dispute over the rice now goes in person to the enemy gates. She asks to enter his household."],
      ["secret","Bowls and spoons give her an occasion to come back. Domestic errands have again made it possible to carry a message."],
    ]),
    route("names","Who can call the bard?","Sisòkò · The instrument, the forced renaming and the two names heard at the rescue.",[
      ["rasp","The Kuyaté matriarch sings for the hunter as he leaves. Her instrument is the iron rasp. Doka will play a different one."],
      ["envoy","The commission comes from Dankaran Tuman, but Doka will identify himself by his allegiance to the absent younger brother."],
      ["mallets","Doka first has to call to the hawk to obtain the mallets. Then he can use the instrument and his voice to reach the absent king."],
      ["refusal","The player who can summon a king cannot choose to go home. Sumamuru binds Doka to the very instrument that drew him back."],
      ["renamed","Doka repeats his own name after his injury. The king answers with a shaving and a new name."],
      ["summons","Bala Faseke Kuyaté is the name his own patron uses. It identifies the person whose captivity that patron has come to end."],
      ["fall","The answer begins as a movement. Twice a body that cannot sustain its weight interrupts the invitation to leave."],
      ["carried","Johnson explains the sound at the end of the line as the balaphone settling on Mansa Saman’s head. The son carries the instrument as well as Doka.","2930"],
      ["kaya","The company has recovered a voice as well as a player. The praise now names the good of the Manden as the purpose of the journey."],
    ]),
    route("command","Who leads the last campaign?","Sisòkò · An ally in the chase becomes the commander of an expedition after the bard’s rescue.",[
      ["chase","Tura Magan rides among several named pursuers. He has yet to be singled out to command the army."],
      ["change","Tura Magan is first in the list of warriors who hold the thirsty king at bladepoint. Fa-Koli and Son-Jara follow in the list."],
      ["dogs","Johnson identifies the horse buyers as traders and the exchange for dogs as an insult. The new king’s answer will require an army.","2949–2960"],
      ["grave","The warrior lies alive in his own grave when denied command. Johnson connects the gesture with the praise-name used to call him out.","3006–3007"],
      ["bow","The call at the grave draws on Tarawere ancestors. Johnson identifies the sequence as a praise-poem addressed to the warrior’s clan.","3016–3022"],
      ["ford","A man sets the Jolof drums against a performer making percussion with his cheeks. Johnson describes the audience’s laughter at the comparison.","3040–3043"],
      ["jolof","After the death of the king who sent dogs, the insult returns as a refrain. The singer lists rulers overcome and identifies Tarawere kin before he closes."],
    ]),
  ];
  const ticks = [[1,"Exile"],[6,"Refuge"],[9,"Return"],[13,"Victory"],[16,"Afterward"],[19.5,"Closing scenes"]]
    .map(([t,label]) => ({segment:"story",t,label,major:true}));
  const chronology = {
    basis:"The upper track follows the ORIAS teaching summary. The other tracks follow lines 1647–3083 of Fa-Digi Sisòkò’s performance. Read across all three in the order of the verse, including the recollection of the bracelet.",
    uncertainty:"Victory aligns two confrontations for comparison. The spacing orders scenes and implies no common dates. The Radio Mali letter belongs to the performance. Sugulun’s gift is recalled on the return journey.",
    travel:"In ORIAS the sister and bard arrive together. In Sisòkò, Sugulun Kulunkan brings the secrets ahead of the victory. Doka, called Bala Faseke in captivity, still needs to be carried away afterward.",
    refs:sources.map((_,i)=>i),
  };
  return {
    name:"When does the bard return?",sources,routes,
    note:"In Berkeley’s summary Balla Fasseke reaches camp in time to sing before the battle. In Sisòkò’s telling victory comes first. Even then the injured bard needs someone to carry him.",
    limits:"The ORIAS teaching outline ends with homage in Niani. Sisòkò, in Johnson’s 2003 bilingual edition, continues through Tura Magan’s campaign. The same column marks defeat in each telling. Follow the links within a telling and the visits for the order of the sung episodes.",
    geography:{ chart:"timeline",archetype:"chronicle",calendar:"Two tellings · scenes around the victory",
      cartouche:[700,42],tracks,events,links,chronology,axis:{ticks},
      scale:{unit:"scene",xLeft:160,xRight:1350,segments:[{id:"story",mode:"linear",t0:0.35,t1:20.35}]},
      annotations:[
        {at:[725,173],width:275,title:"Different arrivals",text:"In ORIAS the sister and bard reach Sibi together. In Sisòkò the sister brings the secret before the bard is free."},
        {at:[180,413],width:211,title:"A game at Mèma",text:"Lines 2128–2225 · Sira teaches the answer by night. Son-Jara gives it next morning."},
        {at:[1112,567],width:226,title:"Beyond the rescue",text:"Lines 2949–3083 · Dogs sent in place of stallions provoke a new expedition. Tura Magan leads it."},
        {at:[645,820],width:230,title:"The singer pauses",text:"Lines 2395–2405 · A letter asks Fa-Digi to praise Fa-Koli on Radio Mali. He resumes his address to Garan."},
      ],
      dynamic:{defaultProjection:"story",projections:["story"],bookOrder:[title],timeUnit:"Scene",
        presets:[
          {id:"both",label:"Both accounts",projection:"story"},
          {id:"summary",label:"Berkeley",projection:"story",trackIds:["orias"]},
          {id:"singer",label:"Sisòkò",projection:"story",trackIds:["king","allies","bard"]},
        ]},
    },
  };
}
write("-timeline", bard);

const hospitalitySources = [niane,
    mali("Exile, pp. 34–37 · illness, the escort to Mema and promotion"),
    mali("History and The Baobab Leaves, pp. 42–47 · the search, the embassy and the burial"),
    mali("The Return · gifts of troops, Tabon, Négueboria and Kangigné"),
    mali("The Names of the Heroes and Nana Triban and Balla Fasseke · the gathering and the review at Sibi"),
    mali("Krina · Fakoli’s arrival, the battle, the cave and the capture of Sosso"),
    mali("The Empire · Diaghan, the circuit of Kita and the embassy from Do"),
    mali("Kouroukan Fougan or The Division of the World · the assembly and Fran Kamara’s spear"),
    mali("Niani · the crossing, the welcome and the yearly assemblies"),
    mali("Eternal Mali · instructions to visitors and the griot’s travels")];

// In Niane’s Exile the son remembers both months and moons at Djedeba.
// Give the narrated two months a bar, but leave the quoted moons and the
// extra days at Tabon unconverted. Wagadou’s year ends with an illness.
function hospitality() {
  const name = "Who offers shelter?";
  const sources = hospitalitySources;
  const panels = [
    ["road", "Leaving", "step"],
    ["play", "At play", "month"],
    ["refuge", "Three hosts", "step"],
    ["asylum", "Asylum", "year"],
    ["escort", "At Mema", "step"],
    ["army", "The return", "step"],
    ["campaign", "Allies", "step"],
    ["settlement", "The gifts", "step"],
    ["home", "Home", "day"],
  ].map(([id,label,unit]) => ({ id, label, unit }));
  const stations = [
    ["Niani", "Departure and homecoming"],
    ["Djedeba", "Mansa Konkon"],
    ["Tabon", "Fran Kamara"],
    ["Wagadou", "The court of Ghana"],
    ["Mema", "Massiran and Tounkara"],
    ["Négueboria", "A village welcome"],
    ["Sibi", "Kamandjan"],
    ["Krina", "Fakoli joins"],
    ["Koulikoro", "The cave and village"],
    ["Sosso", "Balla as guide"],
    ["Kita", "The Kamaras"],
    ["Do", "Sogolon’s kin"],
    ["Ka-ba", "The assembly"],
  ].map(([name, sublabel], i) => ({ id: "court-" + (i+1), name, sublabel, row: i+1 }));
  const travelers = [{ id: "exiles", name: "Sundiata", color: "#913526",
    note: "Sundiata travels in Sogolon’s household. He goes back at the head of an army supplied by his hosts. Return visits use the same rows." }];
  const samples = [], legs = [];
  const courts = [
    "Exile and Niani · The family leaves the capital. The returning ruler reopens his father’s enclosure and builds new quarters for those who followed him.",
    "Exile · Two months of play with children come before a wager in which the child’s life is at stake.",
    "Exile, The Return and Kouroukan Fougan · Rest for Sogolon, food for an army and a place for Fran’s children at court mark three stages of one alliance.",
    "Exile and The Return · The king first grants asylum and later supplies cavalry.",
    "Exile and The Baobab Leaves · Sundiata earns authority here. Tounkara finds it harder to let him leave than it was to receive him.",
    "The Return · The allies see victory where Sundiata sees a rival still at large.",
    "The Names of the Heroes and Nana Triban and Balla Fasseke · The host is Fran’s cousin. Together they answer the griot’s challenges.",
    "Krina · Newly admitted to the alliance, Fakoli draws the attention of the enemy king.",
    "Krina · The search for one man turns into a wait for the rest of the army.",
    "Krina · The returning prisoner knows the way to the most closely guarded part of the palace.",
    "The Empire · The Kamaras ally with the conqueror after the fall of their king.",
    "The Empire · The mother’s kin receive him here. He sends gifts to the court that granted her a grave.",
    "Kouroukan Fougan and Niani · The king receives the submission of his allies before giving back kingdoms and crossing the river.",
  ];
  stations.forEach((station,i) => { station.note = courts[i]; });
  const transitions = {
    host: "The family’s first host can shelter them within his walls and still be dangerous.",
    games: "The boys’ play with the royal children measures a stretch of apparent safety.",
    wori: "A second kind of game tests the understanding between host and guest.",
    tabon: "The travellers turn to an ally of Niani. This king offers advice and a rest, with a limit on the stay.",
    fran: "While the caravan waits, a child of the host and a child of the guest renew their friendship.",
    palace: "The caravan delivers the exiles to the distant court recommended by the king of Tabon.",
    illness: "Hospitality continues until a change in Sogolon’s health prompts a change of court.",
    caravan: "The king can arrange another welcome through his kin at Mema.",
    massiran: "The courier’s advance makes it possible for an escort to meet the travellers.",
    viceroy: "An absent ruler’s sister first hosts the family. Eventually the son of the guest can stand in for that ruler.",
    appeal: "The delegation from Mali asks Sundiata to leave precisely the position he has earned.",
    grave: "His mother’s death puts the arrangements for departure in the hands of his host.",
    cavalry: "The king who had wanted to keep his viceroy now lends him troops. The next host strengthens the force.",
    feast: "An old promise takes the army south. The son of the ruler who offered a short rest now brings food for an army.",
    girls: "With the contingent from Tabon, Sundiata can take the offensive against Soumaoro himself.",
    cousins: "After the night attack at Kangigné, the narrative gathers the allies at Sibi.",
    oath: "After the review at Sibi, another applicant comes to the camp. The assembled chiefs hear his case before the march to Krina.",
    pursuit: "A strike with the specially prepared arrow starts a chase in which the newest ally knows the ground.",
    tower: "The army catches up with its leader at Koulikoro. At Sosso the man once held there becomes the guide.",
    mountain: "The army moves next against Diaghan and divides. The main force goes with Sundiata to Kita.",
    gifts: "After receiving delegations at Kita the king travels into the country of his mother.",
    spear: "The order to gather at Ka-ba goes out from Do. Sundiata follows the river valley.",
    port: "Several days of celebration follow the assembly before Sundiata calls the army together.",
    canoes: "The recipients of rights on the water put their boats at the service of the returning army.",
  };
  function sample(panel, row, id, label, kind, page, note, end, refs = [panel < 3 ? 0 : 1]) {
    const { id: panelId, label: clock, unit } = panels[panel];
    const station = stations[row-1], prev = samples.at(-1);
    const locator = "Niane · " + (panel < 5 ? "Exile, trans. Pickett, " : "") + page;
    const position = unit === "day" ? (id === "port" ? 0 : 3) : end ? 0 : prev?.panelId === panelId ? prev.position+1 : 1;
    const citation = { locator, note, refs, books: [title] };
    samples.push({ id, place: station.name, label, kind, row, stationId: station.id, panelId, clock, unit,
      travelerId: "exiles", order: samples.length+1, position, end, evidence: "primary", ...citation });
    if (prev) legs.push({ from: prev.id, to: id, locator:prev.locator + " to " + locator,
      note: transitions[id], refs:[...new Set([...prev.refs,...refs])], books:[title] });
  }
  sample(0, 1, "leave", "Exile", "departure", "p. 28",
    "Sogolon leaves Niani with her children. The narrator looks ahead over seven years of exile before recounting where the family stayed.");
  sample(0, 2, "host", "Host", "arrival", "pp. 28–29",
    "Mansa Konkon lodges the strangers within his own enclosure. Niane places Djedeba on the Niger.");
  sample(1, 2, "games", "Games", "dwell", "pp. 29–31",
    "The boys play with the king’s children for two months. Sundiata thanks the king for two months of hospitality, though he also speaks of nearly three moons. The bar follows the narrator’s months.", 2);
  sample(2, 2, "wori", "Wori", "departure", "pp. 30–31",
    "Mansa Konkon concedes the game of wori, withholds the promised sword and expels his guest. Sundiata says he will return to the king.");
  sample(2, 3, "tabon", "A few days", "stop", "p. 31",
    "The king of Tabon delays a caravan so Sogolon can rest for a few days. He recommends a more distant court.");
  sample(2, 3, "fran", "Fran", "departure", "pp. 31–32",
    "This promise is to Fran Kamara. Sundiata will come through Tabon for his friend on his way home. The promise at Djedeba had a different listener.");
  sample(2, 4, "palace", "Asylum", "arrival", "pp. 32–34",
    "The merchants bring the family to Wagadou. The king of Ghana replies to Sogolon in her own language and welcomes the family.");
  sample(3, 4, "illness", "Until illness", "dwell", "p. 34",
    "A year passes before Sogolon falls ill. The bar ends there. Arrangements to send her to Mema follow.", 1);
  sample(4, 4, "caravan", "By camel", "departure", "p. 35",
    "The king entrusts Sogolon and her children to merchants bound for Mema. A courier travels ahead.");
  sample(4, 5, "massiran", "Massiran", "arrival", "pp. 35–36",
    "Massiran receives the family while her brother is campaigning. Tounkara confirms the welcome when he returns.");
  sample(4, 5, "viceroy", "Viceroy", "stop", "pp. 36–37",
    "Sundiata first goes on campaign at fifteen. Three years later he becomes viceroy. Those three years measure his progress at court, only part of his time in Mema.");
  function stop(panel,row,id,label,kind,chapter,note,...refs) {
    sample(panel,row,id,label,kind,chapter,note,undefined,refs);
  }
  stop(5,5,"appeal","Envoys","stop","The Baobab Leaves · pp. 43–45, Magnouma’s sales",
    "Magnouma’s vegetables draw Kolonkan to the merchants. In Sogolon’s room Mandjan explains the two-month search and asks the viceroy to accept the kingship of Mali.",2);
  stop(5,5,"grave","Land","departure","The Baobab Leaves · pp. 46–47, the price of earth",
    "Sogolon dies. Sundiata gives back his powers as viceroy and seeks a grave for her. The adviser reads the basket of scraps as a threat to destroy Mema. Tounkara grants the land.",2);
  stop(5,4,"cavalry","Cavalry","stop","The Return · Tounkara’s contingent and Soumaba Cissé’s blessing",
    "Tounkara provides half his army. The king of Wagadou comes out to meet the travellers and adds half his cavalry. The row identifies the host. The narrative leaves the exact meeting place open.",3);
  stop(5,3,"feast","Feast","arrival","The Return · Fran Kamara after the rout of Sosso Balla",
    "The victors celebrate in the valley through the night. Fran Kamara brings food and the troops enter Tabon at daybreak. The promise made during Sogolon’s brief rest has been kept.",3);
  stop(6,6,"girls","Song","arrival","The Return · the evening at Négueboria",
    "Soumaoro has eluded Sundiata. Singing girls approach and the chief welcomes the victor. The welcome from this vassal of Tabon follows a battle fought alongside Fran.",3);
  stop(6,7,"cousins","Welcome","arrival","The Names of the Heroes · Kamandjan’s greeting, then Nana Triban and Balla Fasseke · the escape and review",
    "Kamandjan greets Sundiata. The gathered griots sing Balla Fasseke’s hymn before he himself reaches camp with Nana Triban. At the review the recovered bard calls on Fran and Kamandjan to demonstrate their strength.",4);
  stop(6,8,"oath","Fakoli","arrival","Krina · the council, the feast and the arrow",
    "The chiefs accept Fakoli’s cause before marching on Krina. At the feast Balla recalls Mali’s kings. In battle Sundiata turns to help Fakoli, then grazes Soumaoro with the arrow tipped with a cock’s spur.",5);
  stop(6,9,"pursuit","Cave","stop","Krina · the shortcut from Bankoumana and the cave",
    "Fakoli leads the pursuers by a difficult shortcut. After Soumaoro vanishes into the cave, Sundiata posts guards and waits for his army in the village. Embassies find him here.",5);
  stop(6,10,"tower","Tower","stop","Krina · Balla opens Soumaoro’s chamber",
    "Balla knows the palace from captivity. He takes Sundiata inside the tower, where the creatures in the chamber are failing. Sundiata orders the city destroyed after its capture.",5);
  stop(7,11,"mountain","Allies","arrival","The Empire · the taking of Kita and the mountain circuit",
    "The people of Kita become allies. After two days going round the mountain, Sundiata finds delegations waiting in the town. These two days measure a circuit, leaving the length of his stay open.",6);
  stop(7,12,"gifts","Gifts","stop","The Empire · Sogolon’s uncle and the gifts for Mema",
    "Sogolon’s uncle receives her son. From Do, Sundiata sends gifts to his former host in Mema and pledges an alliance between their families. The embassy travels back. Sundiata heads for Ka-ba.",6);
  stop(7,13,"spear","Spear","stop","Kouroukan Fougan · return of Fran Kamara’s kingdom",
    "Sundiata takes Fran’s spear, restores his kingdom and recalls the welcome he once received. Fran’s descendants are to grow up at court alongside Mali’s princes.",7);
  stop(8,13,"port","Boats","departure","Niani · the port of Ka-ba in the dry season",
    "The Somono put their dugouts side by side so the troops can cross the Niger without getting wet. The three days measure the army’s journey from Ka-ba to Niani.",8);
  stop(8,1,"canoes","Home","arrival","Niani · entry and yearly assemblies, then Eternal Mali · the glade at Ka-ba",
    "Crowds line the road to the damaged capital. The yearly assemblies start a year later. In Eternal Mali the griot sends listeners back to Ka-ba to remember the earlier settlement.",8,9);
  return { name,sources,
    note:"Which guest becomes a host? Follow Sundiata from Sogolon’s household to the army of his former protectors. In Do he sends gifts back to Mema. At Ka-ba he offers the children of Fran’s house a place in his own.",
    limits:"D. T. Niane in G. D. Pickett’s translation. Exile and The Baobab Leaves use the revised Longman pagination. Later scenes have chapter and episode locators. Each row names a host or scene. The bars time the games and the interval before illness. The last column counts three days on the road. It contributes nothing to stay totals.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Sundiata · Exile and return",
      subtitle:"How former hosts become allies",edition:"D. T. Niane · trans. G. D. Pickett",
      spec:{ title:name,work:title,ordinate:"stop-sequence",panels,travelers,stations,samples,legs,
        notes:["At Tabon Fran feeds the returning army.","At Ka-ba his children gain a place at court."],
        colophon:"The bars measure play and time before illness. The last column measures three days on the road home." } } };
}
write("-itinerary", hospitality);


// Only the inset is projected. No named court, crossing or route from the
// outline is assigned a modern position. The inset sits above the schematic
// terrain so the Niger’s two courses cannot be mistaken for branches.
function nigerInset(paper, water) {
  const { flat, shores, streams } = require("../kit/map");
  const { fitProjection } = require("../fit-projection");
  const bounds = [-20,2,11,21];
  const p = flat([31,735,204,128], bounds);
  // Natural Earth v5.1.2, 1:50m. trace(ne_50m_land, bounds, {reach:0.31,
  // islands:0.5}) and ne_50m_rivers_lake_centerlines with names:["Niger"],
  // reach:0.18. Join the main stem through the inner delta to one outlet.
  const coast = [
    [11,21],[11,2],[9.79,2],[9.69,4.06],[9,4.09],[8.89,4.57],[8.25,4.92],[8.29,4.56],
    [6.92,4.39],[6.77,4.72],[6.86,4.37],[6.08,4.29],[5.46,5.61],[3.72,6.6],[-2,4.76],
    [-3.15,5.35],[-4.36,5.3],[-7.54,4.35],[-10.85,6.47],[-12.88,7.86],[-13.69,9.93],
    [-15.39,11.22],[-15.07,11.6],[-15.5,11.78],[-15.08,11.97],[-15.94,11.79],
    [-16.78,12.47],[-16.44,12.61],[-16.75,13.43],[-15.43,13.47],[-16.44,13.35],
    [-17.54,14.76],[-16.57,15.73],[-16.03,17.89],[-16.51,19.36],[-16.21,20.23],[-17.07,21],
  ];
  const niger = [
    [-10.73,9.09],[-10.8,10.29],[-9.66,10.68],[-7.96,12.63],[-6.95,13.32],[-4.41,14.31],
    [-3.5,16.05],[-3.47,16.16],[-3.22,16.41],[-1.45,17.04],[-0.46,16.96],[0.74,15.41],
    [0.68,14.99],[2.31,13.3],[2.52,12.55],[4.62,11.04],[4.66,10.61],[4.63,9.86],
    [4.76,9.18],[6.29,8.71],[6.72,8.14],[6.74,6.2],[6.45,5.36],[6.27,4.99],[6.08,4.29],
  ];
  const [mainland] = shores(p,[coast]), [course] = streams(p,[niger]);
  const controls = [
    ["upper",niger[0],course[0]], ["bend",niger[9],course[9]],
    ["mouth",niger.at(-1),course.at(-1)], ["cape",coast[31],mainland[31]],
  ].map(([id,[lon,lat],at]) => ({ id,lon,lat,at }));
  const fit = fitProjection({ kind:"equirectangular", controls, tolerance:0.1 });
  assert.ok(fit.maxResidual < 0.1 && !fit.inversions.length);
  return group(
    shape(box(26,701,214,167),"masonry",paper),
    shape(box(...p.box),"water",water,"wave"),
    shape(mainland,"masonry",paper),
    line(course,2.6,"canal"),
  );
}

// The separate strip follows Niane. The audience at the court of Ghana and
// the levy of cavalry on the way home each need their own stop.
function nianeStrip({paper,black,clay,bank,anchors,settlements,passages,routes,titles,label,crag}) {
  const visitor = "#1b6161", fran = "#8d3526", fakoli = "#67467b", king = "#715224";
  const upper = ["Tabon court","Wagadou","Mema court","The muster","Tabon pass",
    "Négueboria","Kangigné","Sibi plain","Krina field","Bankoumana"];
  const lower = ["Koulikoro","Sosso gate","Diaghan","Kita camp","Boudou","Kourou-Koto",
    "Kita","Do","Ka-ba glade","Ka-ba port","Niani court"];
  const parts = [shape(box(26,678,1348,255),"masonry",paper),
    line([[46,723],[1354,723]],1.3)];
  function register(name,x,y,offset) {
    anchors[name] = [x,y];
    settlements[name] = {at:anchors[name],offset:[0,offset],kind:"illustrated",major:true};
  }
  upper.forEach((name,i) => register(name,90+134*i,782,-23));
  lower.forEach((name,i) => register(name,1296-120*i,869,38));
  Object.assign(titles,{
    "D. T. Niane · The road home": label(211,710,22,"warning"),
    "From host to ally":label(493,708,18),
    "Fran’s battles":label(741,708,18),
    "Fakoli’s shortcut":label(970,708,18),
    "After Sosso":label(1218,708,18),
  });
  // Turn the line at Bankoumana. The bend represents a change of row.
  // The two lines are consecutive, with no scale implied by the intervals.
  function journey(key,name,note,tint,legendX,rows) {
    parts.push(shape(arrow([[legendX,701],[legendX+39,701]],{tail:5,neck:5,head:16,length:10}),"roof",tint));
    const visits = rows.map(([id,place,heading,ref,where,note,compare])=>({
      id:key+"/"+id,place,label:heading,refs:[ref],locator:"Niane · Sundiata, trans. Pickett · "+where,note,
      ...(compare && {links:[{label:"Follow the hospitality",hash:"#sundiata-itinerary?item="+compare}]}),
    }));
    for (let i=1;i<visits.length;i++) {
      const from=visits[i-1].place,to=visits[i].place;
      const [x,y]=anchors[from], [u,v]=anchors[to];
      const via = y === v ? [[(x+u)/2,y]] : [[1325,801],[1325,850]];
      const path=smooth([[x,y],...via,[u,v]],12);
      parts.push(shape(ribbon(path,4),"roof",tint));
      const j=Math.ceil(path.length/2);
      parts.push(shape(arrow([path[j-1],path[j]],{tail:4,neck:4,head:15,length:7}),"roof",tint));
      passages.push({from,to,directed:true,via});
    }
    routes.push({name:"Niane · "+name,note,tint,major:true,refs:[...new Set(visits.flatMap(v=>v.refs))],
      stops:visits.map(v=>v.place),visits});
  }
  journey("aid","From host to ally","Hospitality on the way out supplies troops on the way back. The muster is a meeting with the king of Wagadou, whose precise location is open.",visitor,379,[
    ["rest","Tabon court","The caravan waits",1,"Exile, pp. 31–32 · the delayed departure",
      "The king keeps a caravan waiting so Sogolon can rest. His son Fran receives a promise that Sundiata will come back by this way.","fran"],
    ["welcome","Wagadou","Asylum",1,"Exile, pp. 32–34 · the audience with the king of Ghana",
      "The king speaks to the traveller in her own language and receives the family. A year later Sogolon’s health gives him reason to seek a new host for her.","illness"],
    ["mema","Mema court","The viceroy leaves",2,"The Baobab Leaves and The Return, pp. 45–47 · the grant of earth and troops",
      "The dispute over a grave for Sogolon ends with a grant of land. Tounkara gives the departing Sundiata half his army. The cavalry that Sundiata trained forms his own squadron.","grave"],
    ["muster","The muster","A meeting on the road",3,"The Return · Soumaba Cissé blesses the weapons",
      "Warned by a messenger, the king of Wagadou comes out to meet the marchers. He gives half his cavalry. Niane records this encounter before the turn south towards Tabon.","cavalry"],
    ["pass","Tabon pass","The evening charge",3,"The Return · Manding Bory and the rearguard",
      "Sosso Balla blocks the valley with men above and below. Manding Bory commands the rear with cavalry from Wagadou. Sundiata attacks before nightfall.","feast"],
  ]);
  journey("fran","Fran Kamara’s battles","The young friend is now king. Trace his part in the fighting from the feast at the pass to the deployment at Krina.",fran,642,[
    ["arrival","Tabon pass","Late for the battle",3,"The Return · the two armies meet",
      "Fran, now Tabon Wana, arrives after the fighting. He sends food into the valley. At dawn the victors enter Tabon together."],
    ["archers","Négueboria","From hill to valley",3,"The Return · deployments at Négueboria in Bouré",
      "Fran fights beside Sundiata as the archers of Tabon and Wagadou cover the rear. From the hill Soumaoro can see a gap opening in his centre.","girls"],
    ["night","Kangigné","A camp under attack",3,"The Return · the night attack and the pursuit beyond Kangigné",
      "The surprise attack nearly traps Fran. Sundiata breaks the encirclement, then leaves Fran to regroup the troops while he pursues the attackers."],
    ["tree","Sibi plain","The sword stroke",4,"Nana Triban and Balla Fasseke · the military review",
      "At the challenge of the newly arrived griot, Fran renews his oath and splits a mahogany tree with a single blow. His cousin Kamandjan answers at the mountain.","cousins"],
    ["hills","Krina field","Towards the hills",5,"Krina · the cavalry checked by Diaghan",
      "When the cavalry charge meets resistance, Fran extends the line towards the hills with the archers of Wagadou. The fighting spreads across the plain."],
  ]);
  journey("pursuit","Fakoli’s shortcut","Fakoli’s knowledge of the country helps the allies gain on two riders. The pursuit ends in a capture and a disappearance.",fakoli,856,[
    ["join","Krina field","An ally under pressure",5,"Krina · the appeal to the chiefs and the attack on the left",
      "After telling the chiefs what his uncle did to his wife, Fakoli joins the alliance. Soumaoro brings his reserves down on his nephew’s smiths. Manding Bory rides for help.","oath"],
    ["shortcut","Bankoumana","A hard choice for tired horses",5,"Krina · the noon halt at Bankoumana",
      "After a night of riding, Fakoli and Sundiata halt for food and news. Fakoli offers a shortcut up a gully cut by rain. He feeds the tired horses millet during a pause."],
    ["capture","Koulikoro","One prisoner",5,"Krina · Bala taken on the mountain",
      "Fakoli misses his uncle but collides with his cousin Bala. He binds Bala while Sundiata follows Soumaoro on foot to the cave. The pursuers send guards towards the river.","pursuit"],
    ["gate","Sosso gate","A tower taken",5,"Krina · the assault on Sosso’s gate",
      "Fakoli’s smiths take the tower at the gate while flaming arrows set roofs alight. The allies open the city to the main body of the army."],
  ]);
  journey("settlement","Sundiata after Sosso","Follow the main army, then the king’s circuit of the mountain and his return to the Niger. The other columns campaign in Bambougou and the Fouta.",king,1121,[
    ["palace","Sosso gate","The captive returns as guide",5,"Krina · the ascent to the magic chamber",
      "Balla Fasseke leads Sundiata through the palace where he was a prisoner. In the chamber the snake and the owls show the collapse of the absent king’s power.","tower"],
    ["diaghan","Diaghan","An ally of Sosso holds out",6,"The Empire · the fall of Diaghan",
      "The king of Diaghan stays loyal to Soumaoro after Krina. His town falls in a morning. The victors shave the young men’s heads and make soldiers of them."],
    ["camp","Kita camp","East of the town",6,"The Empire · the challenge from the camp",
      "The army divides. Fakoli fights in Bambougou and Fran in the Fouta. Sundiata camps east of Kita and demands submission. The king trusts in the protection of the mountain."],
    ["boudou","Boudou","At the sacred stone",6,"The Empire · circuit of Kita Kourou",
      "After the capture of Kita the army goes round the foot of the mountain. Kamandjan’s people and the people of Boudou eat and dance around a sacred stone."],
    ["water","Kourou-Koto","A camp on the slope",6,"The Empire · Mansa Kourou and the mountain pool",
      "The king welcomes the army for the night. At dawn Sundiata goes to a rock with a small company. Only Balla Fasseke accompanies him from there in search of the pool."],
    ["kita","Kita","The delegations",6,"The Empire · return from Kourou-Koto",
      "Sundiata returns to town after two days around the mountain. Delegations await him from the lands taken by his other commanders.","mountain"],
    ["mother","Do","The buffalo mound",6,"The Empire · Ourantamba and the embassy to Mema",
      "Sundiata visits the mound where the buffalo fell. From his mother’s country he sends gifts to Mema and calls the commanders together at Ka-ba.","gifts"],
    ["glade","Ka-ba glade","Fran’s kingdom restored",7,"Kouroukan Fougan · the spears and the distribution",
      "Before the assembled peoples Sundiata takes Fran’s spear, returns his kingdom and grants his children a place at court. He recalls how Fran once received him as a guest.","spear"],
    ["port","Ka-ba port","A bridge of boats",8,"Niani · the port in the dry season",
      "The Somono arrange dugouts side by side across the Niger. The army walks over them on the way into old Mali.","port"],
    ["court","Niani court","Annual reckoning",8,"Niani · new quarters and the assembly of dignitaries",
      "The walls come down to make room for new quarters. A year later kings and dignitaries give their accounts. Fakoli flees and taxes from Sosso go directly to Niani.","canoes"],
  ]);
  // Four small scenes occupy the space between the lines of travel.
  const dugout = group(shape([[-36,-9],[-25,-4],[17,-4],[34,-13],[26,-2],[17,3],[-23,3]],"roof",clay),
    line([[-24,-2],[18,-2]],1));
  const boats = group([0,1,2].map(i=>place(dugout,0,i*9)),
    [-8,23].map(y=>line([[-46,y],[-44,y+1],[-39,y],[-33,y+1]],1,"canal")));
  const mound = group(shape([[-44,16],[-31,12],[-24,4],[-12,-3],[1,-11],[12,-9],[22,3],[45,16]],"masonry",clay,"diagonal"),
    line([[-28,12],[-18,5],[-4,3],[12,-5]],1));
  const tower = group(shape(box(-36,-10,72,28),"masonry",clay,"brick"),
    [-29,29].map(x=>shape(box(x-7,-20,14,38),"masonry","#bd8544")),
    shape([...arc(0,5,10,12,180,360),[10,18],[-10,18]],"roof",black));
  const pool = group(crag(-15,13,.43),crag(27,13,.36),
    shape(ring(2,13,30,6,18),"water",bank,"wave"));
  parts.push(place(boats,216,817),place(mound,456,825),place(pool,696,826),place(tower,1176,826));
  for (const name of [...upper,...lower]) {
    const [x,y] = anchors[name];
    parts.push(shape([[x-10,y],[x,y-10],[x+10,y],[x,y+10]],"roof",black),
      shape([[x-5,y],[x,y-5],[x+5,y],[x,y+5]],"interior",paper));
  }
  return group(parts);
}

// Berkeley’s two visits to Tabon form the hinge of this schematic.
function roads() {
  const { cave, rider } = require("../kit/figures");
  const { tent } = require("../kit/buildings");
  const sources = [berkeley,niane,...hospitalitySources.slice(2,9)];
  const mapSources = [...sources,
    "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/",
    "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-rivers-lake-centerlines/",
  ];
  const exile = "#245c66", home = "#9b3121", flight = "#77522c";
  const clay = "#c58d52", bank = "#86acaa", paper = "#f5dfaf", black = "#433126";
  const locations = [
    ["Niani", 1220,700, 0,40],
    ["Outward crossing", 1045,525, 39,-11],
    ["Djedeba", 854,416, -7,40],
    ["Tabon", 548,415, 0,-68],
    ["Ghana", 166,365, 0,39],
    ["Mema", 814,125, -48,-27],
    ["Boure", 176,649, 19,21],
    ["Sibi", 381,799, -2,40],
    ["Krina", 1212,370, -3,38],
    ["Mount Koulikoro", 1212,155, 0,-104],
    ["Sosso", 681,797, 0,41],
    ["Ka-ba", 897,748, -10,-37],
    ["Home crossing", 1017,722, 24,49],
  ];
  const anchors = Object.fromEntries(locations.map(([name,x,y]) => [name,[x,y]]));
  const settlements = Object.fromEntries(locations.map(([name,,,dx,dy]) => [name, {
    at: anchors[name], offset: [dx,dy], kind: "illustrated", major: true,
  }]));
  const passages = [], trails = [];
  function connect(from, to, tint, via) {
    const points = smooth([anchors[from], ...via, anchors[to]], 20);
    const width = tint === home ? 11 : tint === exile ? 6 : 4;
    const half = Math.floor(points.length/2);
    // One extra chevron identifies the homeward trail even in Ink.
    const tip = i => shape(arrow([points[i-1],points[i]], { tail: width, neck: width, head: width+16, length: 10 }), "roof", tint);
    trails.push(shape(ribbon(points,width), "roof", tint), tip(half), tint === home && tip(half+1));
    passages.push({ from, to, directed: true, via: points.slice(1,-1).map(p => p.map(Math.round)) });
  }
  function cut(from, to, reason) {
    passages.push({ from, to, directed: true, break: reason });
  }
  connect("Niani", "Outward crossing", exile, [[1164,609],[1109,578]]);
  connect("Outward crossing", "Djedeba", exile, [[967,462]]);
  connect("Djedeba", "Tabon", exile, [[791,401],[675,416]]);
  connect("Tabon", "Ghana", exile, [[443,394],[322,386]]);
  connect("Ghana", "Mema", exile, [[294,306],[431,266],[584,155],[690,117]]);
  connect("Mema", "Tabon", home, [[721,207],[637,267],[598,349]]);
  connect("Tabon", "Boure", home, [[416,528],[284,572]]);
  cut("Boure", "Sibi", "Helpers opens with a gathering of allies. The outline gives no road from Boure to the plain of Sibi.");
  cut("Sibi", "Krina", "Climax/Final Battle moves to Krina with Sumanguru’s advance. Sunjata’s march from camp goes untold.");
  connect("Krina", "Mount Koulikoro", flight, [[1156,281],[1165,211]]);
  cut("Mount Koulikoro", "Sosso", "Flight shifts to the retreat of the army. Sunjata next marches on Sosso from an unstated point.");
  connect("Sosso", "Ka-ba", home, [[769,786]]);
  connect("Ka-ba", "Home crossing", home, [[960,728]]);
  connect("Home crossing", "Niani", home, [[1082,679],[1154,667]]);
  connect("Sosso", "Sibi", flight, [[544,756],[463,751]]);

  cut("Boure", "Krina", "At Boure the king vanishes. The next advance is to Krina. The outline omits the route between these scenes.");

  function route(key, name, note, tint, rows) {
    const visits = rows.map(([id, place, label, section, note, target]) => ({
      id: key+"/"+id, place, label, note, locator: "Berkeley ORIAS · " + section, refs: [0],
      ...(target && { links: [{ label: "Compare the tellings", hash: "#sundiata-timeline?event=" + target }] }),
    }));
    return { name, note, refs: [0], tint, major: true, stops: visits.map(v => v.place), visits };
  }
  const tests = "More Tests", battle = "Climax/Final Battle";
  const routes = [
    route("exile","Sogolon and her children","Crossing and Tests · Two promises punctuate the search for shelter. One is to a hostile king, the other to a friend.",exile,[
      ["departure","Niani","Sogolon’s advice","Call to Adventure and Helpers/Amulet","Sassouma fears people may prefer Sunjata to her own son. Sogolon urges the family to leave."],
      ["niger","Outward crossing","Across the Niger","Crossing the Threshold","Sunjata and his half-brother Manding-Bory cross the Niger with Sogolon."],
      ["game","Djedeba","A king loses","Tests ¶1","Mansa Konkon loses at wori and still drives Sunjata out. The young guest promises the king he will return."],
      ["fran","Tabon","A friend’s promise","Tests ¶2","The exiles head west. The king allows a few days of rest. Sunjata promises to return for his friend Fran Kamara."],
      ["asylum","Ghana","Shelter at court","Tests ¶3","A merchant caravan takes the family to the king of Ghana. He grants asylum. The name here belongs to a court in the story."],
      ["market","Mema","The leaves for sale","Tests ¶¶3–4 and More Tests ¶1","Sogolon’s illness brings the family to Tounkara’s court. At the market Kolonkan sees merchants selling baobab leaves. They have news from home.","market"],
    ]),
    route("return","Sunjata and his army","More Tests to Return · Fran Kamara explains the return to Tabon. Gaps separate the campaign scenes where the narrative changes place.",home,[
      ["army","Mema","An army sets out",tests+" ¶¶2–3","Sunjata buries Sogolon in Mema and takes half the army with him.","burial"],
      ["tabon","Tabon","He keeps his word",tests+" ¶3","Sunjata aims first for Tabon because he promised to come back for Fran Kamara. Sosso Balla waits at the entrance to the pass.","tabon"],
      ["boure","Boure","An arrow caught",tests+" ¶4","In the valley Sunjata’s arrow fails. Sumanguru catches it in flight.","boure"],
      ["camp","Sibi","News at camp","Helpers","Nana Triban and Balla Fasseke reach the allies on the plain of Sibi. His sister can tell Sunjata how to overcome Sumanguru.","camp"],
      ["spur","Krina","An arrow strikes",battle,"The spur on the arrow grazes Sumanguru. He loses his powers and flees.","krina"],
      ["chase","Mount Koulikoro","End of the pursuit",battle,"Sunjata pursues his rival north. Sumanguru disappears into a cavern.","cavern"],
      ["sosso","Sosso","The siege","Flight","Sunjata marches on Sosso. His troops breach the walls and he orders the city destroyed."],
      ["allies","Ka-ba","Kingdoms returned","Return","Here beside the Niger Sunjata restores the kingdoms to their rulers. The later assembly takes place in Niani.","kaba"],
      ["niger","Home crossing","The army crosses","Return","The whole army crosses the Niger. Sunjata gives thanks for a safe crossing."],
      ["home","Niani","Rebuilding","Return and Elixir","Sunjata starts rebuilding the capital. A year later he gathers kings and princes here."],
    ]),
    route("escape","Nana Triban and Balla Fasseke","Helpers · The two arrive together. The singer alone continues into the scene on the eve of battle.",flight,[
      ["leave","Sosso","Escape","Helpers","Balla Fasseke helps Nana Triban escape after she learns Sumanguru’s secret."],
      ["arrive","Sibi","At the camp","Helpers","Sunjata rejoices that the bard who can preserve his deeds has returned.","camp"],
      ["feast","Krina","The bard at the feast",battle+" ¶1","Berkeley places the song in the Krina episode. The point marks the eve of battle. The summary gives no separate location for the feast.","song"],
    ]),
    route("flight","Sumanguru","Climax/Final Battle · The pursuit and flight use the same stretch of road.",flight,[
      ["vanish","Boure","Two disappearances",tests+" ¶4","After catching the arrow, Sumanguru vanishes. Sunjata spots him on horseback on a hill. He vanishes again, leaving Sunjata master of the field.","boure"],
      ["flee","Krina","Flight",battle,"Seeing a bird that foretells misfortune, Sumanguru flees the battle."],
      ["cave","Mount Koulikoro","The cavern",battle,"The pursuit ends at a cavern. Berkeley’s summary leaves Sumanguru hidden there.","cavern"],
    ]),
  ];
  // The two banks frame the illustrated crossings. Keep Mema beside the
  // river (Tests ¶3) and leave the plain around Sibi open (Helpers).
  const river = smooth([[760,-45],[786,36],[850,125],[942,233],[974,367],
    anchors["Outward crossing"],[1024,627],anchors["Home crossing"],[980,804],[956,915],[910,1005]],24)
    .map(point => point.map(Math.round));
  // More Tests ¶¶3–4. Two shoulders flank the pass, then low ground
  // opens between the hills at Boure. The pursuit ends at the cavern.
  const ridges = [
    [[278,464],[335,452],[384,467],[439,453],[478,435]],
    [[568,485],[614,496],[688,485],[749,511]],
    [[1065,100],[1129,128],[1207,110],[1289,133],[1342,100]],
  ];
  const hills = [
    [[53,647],[90,623],[137,620],[209,566],[262,517]],
    [[236,655],[275,633],[314,620],[362,602],[403,564]],
  ];
  const pin = (x,y,r) => group(shape(ring(x,y,r,r,24),"roof",black),shape(ring(x,y,r-5,r-5,24),"interior",paper));
  const at = (name, part) => place(part, ...anchors[name]);
  function crag(x,y,s) {
    return place(group(
      shape([[-77,0],[-60,-12],[-33,-49],[-21,-40],[4,-78],[30,-35],[42,-44],[58,-23],[76,0]],"masonry","#d3ac72","diagonal"),
      shape([[4,-78],[7,-33],[-12,-12],[1,0],[48,0],[19,-48]],"foundation","#997149"),
      line([[-49,-4],[-33,-38],[-30,-25],[-24,-30],[-8,-10]],1)
    ),x,y,{scale:s});
  }
  const board = group(shape(box(-61,-108,122,57),"masonry",clay,"diagonal"),
    [-92,-67].map(y => times(5,i => shape(ring(-46+i*23,y,8,7),"interior",black))),
    [-92,-67].map(y => [0,2,4].map(i => shape(ring(-46+i*23,y,3,3),"interior",paper))));
  const leaf = group(
    line([[0,0],[0,-33]],2),
    [-72,-36,0,36,72].map(turn => place(group(
      shape([[0,0],[-9,-14],[-7,-32],[0,-42],[7,-32],[9,-14]],"roof","#598258"),
      line([[0,-1],[0,-36]],0.9,"wall",1.3)
    ),0,-33,{turn})));
  const wall = group(shape(box(-78,-77,156,48),"masonry",clay,"brick"),
    [-73,-31,31,73].map(x=>shape(box(x-10,-89,20,61),"masonry","#c38444")),
    shape([...arc(0,-54,14,15,180,360),[14,-29],[-14,-29]],"roof",black));
  const landscape = group(
    // An open gate for asylum, unfinished walls at the return.
    at("Ghana",group(
      shape(box(-78,-56,105,30),"masonry",clay,"brick"),
      [-75,-19,21].map(x => shape([[x-10,-26],[x-6,-69],[x+6,-69],[x+10,-26]],"masonry","#b47940")),
      shape(box(-11,-53,24,27),"roof",black),
      shape(box(-15,-59,32,6),"masonry",paper)
    )),
    at("Niani",group(
      shape([[-16,-34],[-16,-57],[22,-57],[22,-72],[58,-72],[58,-49],[88,-49],[88,-34]],"masonry",clay,"brick"),
      shape(box(28,-56,15,22),"roof",black),
      times(3,i=>shape(box(59+i*10,-56,9,7),"masonry",clay))
    )),
    at("Tabon",group(crag(-135,45,.69),crag(89,86,.76))),
    at("Mount Koulikoro",group(crag(0,-10,1.03),cave(0,-14,{w:78,h:31,rim:clay,tint:black}))),
    at("Djedeba",board),
    at("Mema",place(leaf,129,-13)),
    at("Sosso",wall),
    at("Sibi",group(tent(-52,-18,{scale:2.1,stripe:clay}),tent(-108,-18,{scale:1.6,stripe:home}))),
    at("Boure",rider(-43,-29,{plain:true,scale:2.7,gait:"gallop"})),
    at("Krina",group(
      shape(arrow([[-10,-54],[84,-121]],{tail:4,neck:5,head:17,length:19}),"roof",black),
      shape([[-11,-52],[-16,-67],[4,-81],[9,-67],[21,-61],[3,-48]],"masonry",clay,"diagonal")
    )),
    trails,
    // A narrow trail leads away from home, a broader one returns.
    shape(box(26,877,879,49),"masonry",paper),
    shape(box(1012,877,345,49),"masonry",paper),
    shape(arrow([[63,901],[150,901]],{tail:6,neck:6,head:22,length:14}),"roof",exile),
    [447,465].map(x=>shape(arrow([[355,901],[x,901]],{tail:11,neck:11,head:27,length:14}),"roof",home)),
    shape(arrow([[673,901],[759,901]],{tail:4,neck:4,head:20,length:14}),"roof",flight),
  );
  const label = (x,y,size=20,kind="plain",angle=0) => [x,y,angle,size,kind];
  const titles = {
    "Berkeley · ORIAS":label(590,71,23,"plain"),
    "Baobab leaves":label(1001,146,17),
    "A caravan":label(342,363,18,"plain",3),
    "The king offers asylum":label(167,448,17),
    "Wori":label(853,278,18),
    "The pass":label(655,550,18,"range"),
    "A promise to Fran Kamara":label(635,599,27,"warning"),
    "He comes back for his friend":label(635,638,19),
    "An arrow caught":label(120,507,18),
    "in the valley":label(120,534,17),
    "Niger":label(1028,312,23,"river",67),
    "The spur strikes":label(1221,449,17),
    "The chase":label(1082,246,17,"plain",-43),
    "The bard escapes":label(481,712,18),
    "The allies meet":label(347,692,17),
    "Kingdoms returned":label(874,667,17),
    "Rebuilding":label(1221,790,19),
    "Into exile":label(239,909,18),
    "Homeward":label(564,909,18),
    "Flight":label(830,909,18),
    "Gaps mark changes of scene":label(1174,908,18),
  };
  // Keep the projected inset at its own aspect ratio when fitting the
  // schematic river and its banks above the chapter strip.
  const fitY = y => Math.round(0.69*y+16);
  const fit = ([x,y]) => [x,fitY(y)];
  for (const [name,point] of Object.entries(anchors)) {
    anchors[name] = fit(point);
    settlements[name].at = anchors[name];
    settlements[name].offset[1] = Math.round(settlements[name].offset[1]*0.69);
  }
  for (const title of Object.values(titles)) title[1] = fitY(title[1]);
  for (const p of passages) if (p.via) p.via = p.via.map(fit);
  const roads = [
    ["Tabon","Ghana","The merchants’ road to Ghana"],
    ["Ghana","Mema","The escorted approach to Mema"],
    ["Mema","Tabon","The approach to the pass"],
    ["Home crossing","Niani","The road through the villages"],
  ].map(([from,to,name]) => {
    const {via} = passages.find(p=>p.from===from && p.to===to);
    return {name,kind:"track",points:[anchors[from],...via,anchors[to]]};
  });
  const chartRiver = [...river.map(fit),[946,793],[900,877],[865,1005]];
  const chartBanks = ribbon(chartRiver,48,38).map(p => p.map(Math.round));
  const chartCoast = [
    [[-60,-45],[-60,1005],...chartBanks.slice(chartRiver.length)],
    [[1460,-45],...chartBanks.slice(0,chartRiver.length),[1460,1005]],
  ];
  const regions = {
    "The pass and the valley":[38,225,763,275],
    "The allies on the plain":[239,447,544,171],
    "The chase north":[944,21,433,337],
    "Niane’s campaign":[27,678,1347,255],
  };
  for (const part of [...landscape.structures,...landscape.lines]) part.points=part.points.map(fit);
  const strip = nianeStrip({paper,black,clay,bank,anchors,settlements,passages,routes,titles,label,crag});
  const scene = group(landscape,
    at("Tabon",group(shape(ring(0,0,29,29,40),"roof",home),
      shape(ring(0,0,22,22,40),"interior",paper))),
    locations.map(([name])=>at(name,pin(0,0,name==="Tabon"?14:9))),
    place(nigerInset(paper,bank),16,-11,{scale:.72}),strip);
  titles["The Niger in West Africa"] = label(112,510,14);
  titles.Atlantic = label(67,603,13,"sea");
  return {
    name:"Back to Tabon", sources, routes, anchors, passages, scene,
    note:"The promise to Fran Kamara draws the army back through Tabon. Follow Berkeley’s summary above. Below, follow the sequence in Niane from the family’s brief rest to the return to Niani. At Bankoumana the route turns onto the lower row and runs left.",
    limits:"Berkeley ORIAS supplies the upper schematic. Tabon lies west of Djedeba and the pursuit leads north. The bends, tracks, emblems and positions are illustrative. Ghana denotes a court. Only the inset uses Natural Earth’s modern coast and river course. In the separate lower strip, Niane’s chapter sequence includes a meeting with the king of Wagadou on the way back. Diamonds mark scenes, without distances or compass bearings.",
    geography:{chart:"land",sources:mapSources,climate:"none",allEstimated:true,cartouche:[242,57]},
    land:{coast:chartCoast,rivers:[chartRiver],ridges:ridges.map(row=>row.map(fit)),hills:hills.map(row=>row.map(fit)),roads},
    places:{settlements,titles,regions},
  };
}
write("-land", roads);
