// node tools/generators/river-of-stars.js [data/river-of-stars[-VIEW]]
// All page numbers below count PDF leaves, including Roc’s title page.
const assert = require("node:assert/strict");
const path = require("node:path");
const { readFileSync } = require("node:fs");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { wood } = require("../kit/map");
const { regions } = require("../kit/tree");
const group = "river-of-stars";
const title = "River of Stars";
const plate = require("../../data/plates/kay.json")[group];
const source = row => plate.sources[plate.events[row - 1][3] - 1][1];
const roc = source(7), publisher = source(10), letter = source(18);
const cast = source(2), festival = source(12);
const garden = "https://gizmodo.com/your-exclusive-first-look-at-guy-gavriel-kays-epic-new-466102459";
const yenling = "https://kcls.overdrive.com/media/1189694";
const xi = "https://books.google.com/books?id=6Iz5qLUgj9kC&pg=PT45";
// Chapter references marked AST follow the Russian print translation.
// The publisher’s catalogue entry identifies the edition.
const translated = "https://ast.ru/book/zvezdnaya-reka-154621/";
const evidence = (locator, note, ...refs) => ({ locator, refs, note });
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
  text(892, 126, "Seven arrows find their marks. One man is still alive.", 25, "caption");
  rule([[458,154],[1330,154]], 1);
  // The seven deaths stay fixed as the reader changes accounts.
  // Six arrowheads descend to one bracket. The last shaft has two hands.
  const xs = [408,510,612,714,816,918,1180];
  const six = xs.slice(0,6);
  mark({ mark: "band", box: [1008,162,344,483], tint: "red" });
  text(201,221,"Seven deaths",17,"heading");
  mark({mark:"key",at:[73,239],size:17,items:[
    {shape:"circle",tint:"teal",text:"Killed by Daiyan"},
    {shape:"circle",tint:"red",text:"Killed by another guard"},
  ]});
  text(200,309,"Numbers give the firing order.",15,"caption");
  // Number by firing order. The final shot joins the five other outright
  // kills, leaving shot six alone over the two-hand attribution.
  const shots = [
    [1,"First death","24","Daiyan realizes that only Wang is valuable to anyone hoping for a ransom. He scarcely registers reaching for his bow before the first man blocking the road is dead."],
    [2,"No time to react","24","The second man dies before the group reacts to the first death. Only then does Daiyan hear an outlaw cry out."],
    [3,"Already in flight","24–25","By the time of the cry the third arrow is on its way. After it strikes, one of the four men ahead is still standing."],
    [4,"Last man ahead","25","A shout comes from behind. Daiyan finishes with the group in front before turning his mount with his knees."],
    [5,"The nearest first","25","The first man charging from behind reaches about ten paces before the arrow strikes his chest. Daiyan later teaches the principle he follows here."],
    [7,"At the trees","25, 28","Daiyan’s final target runs for the wood and dies at its edge. Daiyan starts with the rear group when he goes back for his arrows."],
    [6,"A wound in the thigh","25, 27","This man starts turning away as Daiyan shoots. His fall leaves him alive. Only the later account supplies the second bowman."],
  ];
  xs.forEach((x,i) => {
    const tint = i < 6 ? "teal" : "red";
    const [shot,name,pages,note] = shots[i];
    mark({ mark:"dot",id:"shot-"+shot,name,at:[x,215],r:i<6?16:23,tint,
      label:"Shot "+shot,side:"above",size:16,...cite(pages+" · shot "+shot,note) });
    const y = i < 6 ? 326 : 284;
    rule([[x,244],[x,y-10]],3,tint);
    mark({ mark:"shape", points:[[x-8,y-20],[x,y],[x+8,y-20],[x,y-15]], fill:tint, tint });
    if (i < 6) for (const d of [248,255,262])
      rule([[x-8,d-6],[x,d],[x+8,d-6]],1.5,tint);
  });
  rule([[six[0],334],[six[0],346],[six.at(-1),346],[six.at(-1),334]],3,"teal");
  rule([[663,346],[663,364]],3,"teal");
  card("memoir", [54,340,294,112], "Wang Fuyin", "Memoir · chapter I", evidence("I · Roc PDF 14, 26–27 and UK Principal Characters · Elsewhere in Kitai", "The official on the road is the sub-prefect of Shengdu. The judicial magistrate is away. It is the sub-prefect who will write both accounts.",0,4), "ink", 31, "page");
  card("six", [384,367,558,88], "Six by Daiyan", "Four ahead and two behind", cite("24–27", "The arrows account for all four men blocking the road and two of the three behind the riders. Wang makes a separate reckoning for the third."), "teal", 48);
  card("wound", [1026,295,308,70], "Daiyan wounds", "A man falls on the road", cite("25 · the sixth shot", last), "red", 30);
  card("seventh", [1030,414,300,82], "Another guard kills", "Wang’s ironic praise", tally, "red", 28, "box");
  link("two-bowmen", "wound", "seventh", "Two bowmen, one death", tally, "red");
  card("hits",[378,461,570,44],"Seven hits","Daiyan misses what the other guards do",
    evidence("I · HarperCollins, just before the passage on legends","Daiyan knows he hit seven men. During the exchange he noticed nothing the other guards did. The memoir supplies a detail his own immediate reckoning cannot.",4),"ink",19);
  rule([[48,516],[1352,516]],1);
  card("publisher", [54,536,294,95], "Publisher", "Book description", published, "ink", 31, "page");
  rule([[408,536],[408,546],[1180,546],[1180,536]],3,"teal");
  for (const x of six.slice(1)) rule([[x,536],[x,546]],2,"teal");
  card("seven", [470,550,645,85], "All seven by Daiyan", "One boy takes every life", published, "teal", 42);
  rule([[48,655],[1352,655]],1);
  text(364,680,"One observer, two records",17,"heading");
  card("dispatch",[56,691,247,65],"Official dispatch","Wang reports the ambush",
    cite("26 · the inquiry","Wang records the encounter in the same report as his investigation of a village murder. The resolution of that other death wins him a commendation."),"ink",23,"page");
  card("papers",[403,691,247,65],"Later memoir","Wang consults his copies",
    cite("26–27 · a writer in old age","The papers from a minor western post are still available to the older man. The passage names the dispatch as one of the records he draws on. The reader learns how he assigns credit through the narrator."),"ink",23,"page");
  link("reuse","dispatch","papers","Wang reuses his papers",copies,"ink");
  rule([[684,672],[684,850]]);
  text(1020,680,"How old was Daiyan?",17,"heading");
  card("fifteen",[726,691,250,65],"Fifteen","Wang’s account",cite("22, 27","The ride takes Daiyan farther from Shengdu than he has ever been in his fifteen years. Wang keeps his age steady."),"teal",32);
  card("twelve",[1067,691,250,65],"Twelve","Some retellings",cite("27 · age variants","The narrator mentions versions that make the boy younger. Wang insists that Daiyan is fifteen."),"red",32);
  rule([[48,767],[1352,767]],1);
  const ast = (scene,note) => evidence(scene+" · AST 2014",note,5);
  card("lead",[48,783,173,61],"Six elsewhere","X · A new report",
    ast("X · the chief magistrate in Jingxian remembers the previous autumn","Wang hears that an outlaw from the marsh has killed six agents of Flowers and Rocks with arrows. He questions survivors. This report concerns a later attack on a different party. Its six casualties have no place in the count above."),"blue",19,"page");
  card("address",[265,783,173,61],"An inn in Chunyu","Wang’s suggestion",
    evidence("VIII · opening of the letter and X · Wang remembers his inquiry","The survivors describe a man older than the boy Wang last saw near Guan Family Village. A story gives the archer a western origin. Wang suggests a place to write without knowing for certain whom the messenger might find.",2,5),"blue",18,"page");
  link("guess","lead","address","A guess about a name",
    ast("X · from the survivors’ description to the letter west","Wang hears of the quick, accurate shooting and of a young leader from the far west. His office lets him question the men. The magistrate still has to guess whether Ren Yuan will write."),"blue");
  card("father",[483,783,173,61],"Ren Yuan’s letter","VIII · At the inn",
    evidence("VIII · Ren Yuan’s letter in the market inn","Ren Yuan says Wang still thanks Daiyan for his life. The father reports Wang’s gratitude without assigning a number of deaths. This is how the reader first learns of the address, before the account of Wang’s inquiry in X.",2),"blue",18,"page");
  link("delivery","address","father","A place to send news",
    evidence("VIII · the innkeeper and the signature","The innkeeper delivers a letter in a familiar hand. Ren Yuan has written to ask for news. His words carry weight with an outlaw who had hoped his father believed him dead ever since the ride.",2),"blue");
  card("cliff",[713,783,262,61],"Which story lasts?","II · Shan on Red Cliff",
    evidence("II · in Xi Wengao’s gazebo, after Chen speaks of his brother","Shan asks how repeating one account shapes what readers accept. Her example is a poem that moves a battlefield. Her question also applies to the count that follows Daiyan into print.",3),"ink",21,"box");
  card("seven-told",[1054,783,282,61],"Seven again","XVI · What Shan hears",
    ast("XVI · the second night, before the summons east","The account of what Shan learns in the old capital gives Daiyan seven deaths as a boy. The narrator summarizes what she hears. We never hear his exact words about the men on the road."),"teal",21,"box");
  link("stories","cliff","seven-told","The listener changes places",
    evidence("II · Red Cliff in the gazebo and XVI · the story of leaving home","In Yenling Shan presses a poet about the power of the only account readers know. In Xinan she hears a story about the man beside her. The reader already has access to Wang’s different reckoning.",3,5),"teal");
  rule([[48,856],[1352,856]],1);
  card("doors",[48,868,240,57],"Two open doors","XXX · Hang Hsien’s offer",
    ast("XXX · the prime minister’s visit to the prisoner in Shantong","The minister brings poison. He also offers the commander a way out of prison on a promise that he will live in obscurity. Both men have learned formality from their fathers. In private they can consider alternatives the court will never discuss."),"red",18,"box");
  card("cup",[380,868,239,57],"A hand on a cup","Daiyan thinks of his father",
    ast("XXX · after the minister leaves, the last movement in the cell","Daiyan thinks of Shan, then of his father in the west. He takes the nearest cup. The narration breaks here. The next report concerns a body that no one ever found. The reader never sees Daiyan drink."),"red",18,"box");
  link("choice","doors","cup","Where the scene breaks",
    ast("XXX · the wine and the pause before the story of the shrines","The visitor explains what the wine will do and speaks of an open passage. The scene gives the prisoner time to consider both. The final gesture leaves room for incompatible accounts of his fate."),"red");
  card("statue",[710,868,266,57],"The chained minister","One verdict in stone",
    ast("XXX · the shrines to the commander","At many memorials Hang Hsien kneels in chains. The popular story blames him for killing Daiyan against the emperor’s wishes. The figure gives worshippers a culprit even though the stories differ over the means of death."),"red",18,"box");
  link("absence","cup","statue","The absent body",
    ast("XXX · the change from the cell to the shrines","A missing body should have prevented the establishment of a tomb. Instead, the narrator describes many places where visitors can honour the commander and direct their anger at the image of the minister."),"red");
  card("fox",[1062,868,274,57],"A rescue by the fox?","Another ending circulates",
    ast("XXX · the dispute after the description of the shrines","Some argue that the fox woman took him from the prison. Others doubt such a being would help a mortal. Shan’s later disappearance from public life encourages more conjecture. Her songs survive without settling the dispute."),"teal",18,"box");
  link("rivals","statue","fox","Two accounts of a disappearance",
    ast("XXX · from the memorials to the story of the marks on his back","The shrine story requires a dead commander. The rival story explains why there is no body. In the opening, readers can compare the arrow wounds with Wang’s account. Here the narrator withholds the decisive observation."),"teal");
  return {
    name: "The seventh death",
    ...volume([roc,publisher,letter,yenling,cast,translated], "The narrator describes Wang’s papers. The publisher credits all seven deaths to Daiyan. The letter in VIII reports gratitude without another tally. In XVI the narrative gives seven again as Shan learns about his youth. XXX preserves incompatible endings. The AST chapters follow the 2014 Russian translation."),
    note: "Read each dot as one death, numbered by the shot that struck the man. The last column follows the wounded man. He is hit sixth. The runner at the trees is hit seventh. " + papers + " The blue row traces the letter back to a separate encounter. The final row asks how much we can establish about one last death.",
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

// Keep the Roc page coordinates for the road and give each later scene
// a position in reading order. Horizontal distance never stands for years.
function sounds() {
  const books = [title], sources = [roc,letter,festival,yenling,garden,xi,translated];
  const tracks = [
    ["birds","Birdsong","Woods, gardens, song","#317368"],
    ["gibbons","Warnings","What people hear","#8f5825"],
    ["road","On the road","Travellers","#8e3836"],
    ["papers","On paper","Accounts and letters","#405d83"],
    ["home","At home","Family decisions","#714973"],
    ["court","The court","Orders and labour","#79632f"],
    ["arms","War","Orders and outcomes","#965333"],
  ].map(([id,label,sublabel,tint]) => ({ id, label, sublabel, tint, kind:"thread" }));
  const events = [];
  const add = (track,t,id,name,date,proof,kind="milestone")=>
    events.push({ track, t, id, name, date, kind, books, major:true, ...proof });
  const beat = (track,t,id,name,date,note,kind,pages=t)=>add(track,t,id,name,date,cite(pages,note),kind);
  const spring = (scene,note)=>evidence("II · "+scene,note,2);
  const host = (scene,note)=>evidence("II · "+scene,note,3);
  const throne = (scene,note)=>evidence("IV · "+scene,note,4);
  beat("birds",2,"bells","Muffled bells","Early morning","Mist hides the peaks. The temple sounds remote from the bamboo grove.");
  beat("home",3,"academy","School shuts","Two weeks earlier","Tuan Lung closes the only local school. The harvest has left the families no money for lessons.","milestone","3–6");
  beat("papers",8,"book","A printed manual","One summer","More than a year before the ride Tuan gave Daiyan instructions on making arrows and caring for a bow.");
  beat("court",11,"lost","Fourteen lost","In Tuan’s songs","The teacher sings of the Xiaolu conquest two hundred years earlier. A ruined wall still marks the loss.");
  beat("papers",13,"complaint","Murder reported","Before noon","Word reaches Shengdu in time to require a journey the same day. Neither the sheriff nor the judicial magistrate can go.","milestone","12–14");
  beat("court",16,"exception","Four will do","Lo Fong’s reminder","Only three guards remain available. A clause allowing four instead of five sends Wang looking for just one more bowman.");
  beat("home",19,"parents","No secret","In the fields","The runner finds Daiyan. At home he learns that his parents knew about Tuan’s gift all along.","revelation","19–20");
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

  add("arms",31,"march","Kislik orders","A look ahead",spring("opening campaign","The narrator anticipates a march north through the desert against Erighaya. Some advisers see the fighting as preparation for war with the Xiaolu."),"jump");
  add("road",33,"walk","A spring walk","Yenling",spring("the return from the city wall","The telling turns back to a spring before the march. Shan walks with Lin Kuo two and a half years after Daiyan entered the woods."));
  add("court",34,"express","Peony express","Every morning",spring("opening blooms","Six relay stations can bring fresh flowers to Hanjin in a day and a night. The narrator describes a recurring service."));
  add("home",35,"promise","Betrothal","Previous winter",spring("Shan remembers the match","Shan expects to be married by the next spring. Her father has looked for someone who can accept the unusual education he gave her."));
  add("papers",36,"xi","Xi at home","Late morning",evidence("II · Penguin ebook PT45 and the exile remembered in Xi’s garden",
    "The official historian, once prime minister to two emperors, waits for visitors at home. The following passage reveals why he has time for visitors. Xi has himself been banished from court.",5,3));
  add("court",37,"banish","Different exiles","Xi reflects",host("comparing sentences","Xi can live in Yenling. His former pupil Chen has been sent to Lingzhou. Chao, the younger brother, is allowed to stay on the family farm."));
  add("road",38,"arrival","Four guards","Chen visits",host("Chen reaches the gazebo","Chen thinks his escort will allow him a short visit if he keeps moving south. He intends to go by the family farm."));
  add("papers",39,"cliff","Red Cliff","A challenge",host("Shan questions the poet","If a poet keeps locating a famous battle far from its site, what will his readers believe? Shan has memorized both poems."));
  add("birds",40,"gazebo","Garden song","Morning light",host("tea and wine","The company sits listening to the birds. The reunion that Xi had feared would end in tears continues into the day."));
  add("home",41,"brother","A brother lost","After dinner",host("the education of a daughter","Shan remembers the death that made her an only child. Her father began teaching her the material an examination candidate would learn."),"revelation");
  add("papers",42,"lamp","Two books","By the bed",host("the scroll and the printed book","Xi has left two texts and a reading lamp for Shan. The door to the corridor remains ajar."));
  add("birds",43,"owl","An owl calls","After dark",host("the room near the garden","Shan hears an owl and crickets from the garden. Later the birds go quiet and a footstep sounds in the corridor."));
  add("gibbons",44,"shriek","A shriek outside","During the visit",host("the talk by the lamp","Something screams in the garden. Shan takes it for the sound of a death. The men on the road had also listened for danger beyond sight."));
  add("home",45,"hand","The open door","End of II",host("the corridor","After Chen leaves, Shan follows him to the door. He turns back. The chapter stops with her hand still outstretched."));
  add("road",47,"officer","In disguise","Midsummer",evidence("III · opening in Hsiang Prefecture",
    "Ziji leads a party north towards the Great River. A merchant’s hat and hemp tunic hide his role as a military officer.",3));
  add("home",48,"sisters","A cruel nickname","Childhood",evidence("III · Ziji on his sisters",
    "The heat and his bad temper recall the mockery that made a posting far from home attractive. One sister has died and the other has married.",3));

  add("court",50,"stone","The new rock","An autumn morning",throne("the emperor looks up","Wenzong contemplates the great rock brought to Hanjin in a year. Men died while finding it a place in the garden."));
  add("papers",51,"script","Thirteen strokes","Slender Gold",throne("a special way to write garden","Wenzong has shaped the written word for his garden to distinguish the Genyue. Kai praises the subtlety of the change."));
  add("birds",52,"songbirds","Nightingales","Before winter",evidence("IV · losses in the garden and I · Roc PDF 21–22","Some died last winter. Kai promises more from the south. Daiyan had wondered how nightingales caught near Shengdu could reach the court.",4,0));
  add("court",53,"rivals","Failing sight","Days earlier",throne("the painting and Hang Dejin","Kai turned their appreciation of the emperor’s painting into a reflection on how little the ageing Hang Dejin could see."));
  add("gibbons",54,"weeping","A gardener cries","Along the path",throne("the final sound","A sound interrupts the painter before he can begin. The guards show no reaction. Wenzong thinks he hears a gardener crying."),"discovery");

  // From III onward the translated text also supplies scenes beyond the English samples.
  const ast = (scene,note) => evidence(scene+" · AST 2014",note,6);
  const later = (track,t,id,name,date,scene,note,kind) => add(track,t,id,name,date,ast(scene,note),kind);
  later("arms",48.5,"disaster","Erighaya","III · News","III · Ziji considers another posting",
    "A northwest campaign sounded like a way out for Ziji. He and the young archer already know what came of the thrust across the desert that the opening of II anticipated. The news will take longer to reach the emperor.");
  later("road",49,"join","An outlaw","III · The road","III · exchange of names before the return to the capital in IV",
    "The officer facing a drawn bow learns that the archer is Ren Daiyan. He volunteers the very nickname his sisters had made him dread. The laughter that follows marks his step into the outlaw company.");
  later("arms",55,"news","Defeat reported","IV · In the garden","IV · Hang Dejin answers Wenzong about Wu Tong",
    "A gardener has told Wenzong of disaster in the northwest. Hang knows of it through his own sources. Dispatches go to Kai, the minister responsible for the appointment. The emperor is among the last in his capital to learn what happened.","revelation");
  later("papers",56,"revoke","Exile revoked","V · Two letters","V · Wenzong questions Kai on the garden path",
    "Kai treats the meeting in Yenling as a conspiracy. Xi and Shan have written that Kuo did not expect to meet Chen there. Wenzong cancels Kuo’s banishment and advances him two ranks. He wants to meet Shan and her husband.");
  later("home",57,"island","Mah’s cough","V · Lingzhou","V · on the island that same day",
    "Far to the south the exiled poet lies awake worrying about his son. Mah should be facing his examinations. Chen doubts that he can persuade him to leave. The account ties their day of storms to the bright morning at court.");
  later("birds",58,"cold","A single bird","V · In the cold","V · Kai alone after speaking with Yu-lan",
    "A bird sounds in the cold after the women fall silent. Kai is watching his wife leave. The private reckoning over who caused his disgrace has turned to the woman who dared suggest teaching their daughter to write.");
  later("gibbons",59,"attempt","A blow","VI · The corridor","VI · Sun Shiwei enters the house in the clan compound",
    "The intruder follows the corridor towards Shan’s room believing he has slipped inside unnoticed. A blow to the head stops him. Before opening his eyes he hears a woman say she told the men that she had left him alive.","discovery");
  later("court",60,"sentenced","Kai goes south","VI · Two weeks","VI · consequences of Sun Shiwei’s confession",
    "The captured man gives Yu-lan’s name. She takes her own life before she can be arrested. Officials clear Kai of involvement in his wife’s attempt. His own disgrace sends a reduced household south of the Great River.");
  later("papers",61,"poem","Written twice","VI · The temple","VI · the poem on the wall and the dated order",
    "Chen sees the writing on the temple wall become clear again. When an order finally reaches him the next spring, its date matches the day of the change on the wall. The letter permits a return to the farm.");
  later("road",62,"north","Two reach home","VI · After rain","VI · north from Lingzhou",
    "Chen, his son and a young servant leave before the rains. They wait out the season by the southern range. The servant dies there. Father and son cross the mountains in autumn and reach family land after the New Year.");
  later("arms",63,"dance","A forced dance","VII · Black River","VII · the autumn gathering of tribes",
    "Te-kuan demands a dance from Wan’yen despite the Altai kaghan’s protest. Yao-kan persuades his cousin to let the war-leader live. The telling looks ahead to the violent deaths of emperor and adviser with the Altai watching.","jump");
  add("birds",65,"geese","Unseen geese","Morning rain",atInn("the crossing","Daiyan and Ziji hear geese above the Great River. The northern bank only comes into view past halfway."));
  add("court",66,"levy","Taxes and labour","North bank",atInn("hostility in Chunyu","Higher taxes pay for the Kislik war. Flowers and Rocks agents demand unpaid labour along the river. The combination makes the town hostile to officials."));
  add("road",67,"inn","Into Chunyu","After dark",atInn("the farmers and the inn","They hide their weapons in a wood and enter with men coming in from the fields. The inn lies near the market."));
  add("papers",68,"letter","A father’s hand","At the table",atInn("stained letter","Wang believes Daiyan is alive and suggests the inn. Ren Yuan sends news of Tzu’s promotion. The innkeeper drops the letter on the table."));
  add("home",69,"restraint","No judgment","After the signature",atInn("Daiyan’s reaction","His father’s restraint brings the household vividly to mind. He once hoped his family would think him dead."));
  add("road",70,"recognition","Recognized","After drinking",atInn("from inn to singing house","Daiyan insists on leaving the inn despite Ziji’s warning. A girl knows who he is. She goes to alert the soldiers."));
  add("gibbons",71,"marching","Footsteps","From the street",atInn("Ziji’s earlier watch","Ziji remembers hearing troops approach. The men have already jumped from the window by the time this part of the escape is told."));
  add("road",72,"gate","Pan’s gate","Across the lane",atInn("the conversation in shadow","The boy disputes Ziji’s count of the soldiers and offers a way in. The fugitives cross the lane when they hear pursuit."));
  add("court",73,"brand","A public brand","Bian looks back",atInn("her brother’s flight","The older brother resisted the labour levy, broke a man’s arm and fled. His father lost his teaching post and was branded before the town."),"revelation");
  add("home",74,"market","What feeds them","Bian explains",atInn("the market","Bian admits that she deals with soldiers. Some give her tea or rice. Her younger brother does not have to worry about feeding the household."));
  add("gibbons",75,"patrol","Outside the door","The patrol",atInn("Bian and Dou Yan","Bian calls to the passing soldiers. The men hiding inside can only listen. Her request to beat Pan may give him an excuse to be out."));
  add("road",76,"resolve","A second turn","After Pan returns",atInn("last paragraph","The men still need a way out of Chunyu. Daiyan suddenly knows what else he must do. He compares this instant to the moment he walked into the forest. The selection stops there."),"revelation");

  later("road",77,"escape","North, then east","VIII · Before dawn","VIII · after Pan’s return, beyond the reading passage",
    "Pan’s scouting shows a weakness in the cordon. Each fugitive kills a soldier and puts on a uniform. They take the soldiers’ places, then slip backwards out of the line. North of Chunyu they turn east to recover the hidden weapons.");
  later("birds",78,"orioles","First orioles","VIII · The marsh","VIII · the crossing back and the patrol",
    "Back in the marsh Daiyan watches the migrating birds and hears the first orioles. The certainty he felt in the dark house needs action. He confides in Ziji, who proposes five men to approach. They cross north again in early autumn.");
  later("home",80,"hauling","Stone levy","IX · The lake","IX · Sima Peng remembers a body brought to the gate",
    "The stone in Wenzong’s garden has another history. Peng’s brother dies helping to raise a rock from the lake for the Genyue. The official who brings the body goes in search of more workers. Getting it to the boat takes the summer.");
  later("gibbons",81,"ritual","Two voices","IX · Gongzhu","IX · Peng watches the ritual at home",
    "At Daiyan’s insistence Teacher Tuan goes to the sick girl. Her mother hears Zhi-li’s own voice among the cries, then hears a boy speak in a voice too deep for him. A burial follows the ritual. The girl enters temple service.");
  later("arms",82,"sentry","A decoy sound","X · No moon","X · O-Yan on watch",
    "A sound to the right turns the young Jeni guard’s head. The arrow follows. The narrator explains that someone made the sound for that purpose. The attack by the Altai breaks the settlement that followed the dancing.","battle");
  later("papers",83,"clue","Six elsewhere","X · Jingxian","X · Wang remembers interviewing the surviving agents",
    "Reports credit a young outlaw with shooting six men in a raid on Flowers and Rocks. The description and a story of a western origin remind Wang of the boy he saw entering the forest. This is why he sent Ren Yuan the address.");
  later("court",84,"hire","New guards","X · Wang’s terms","X · after the murder investigation",
    "A killing engineered by the outlaws brings Wang to the district to investigate. Daiyan wants military service. Wang arranges an intermediate posting in his own guard. Two days later they leave with six newly employed men.");
  later("home",85,"mourning","Xi remembered","XI · The brothers","XI · Lu Chao’s news on the day for graves",
    "The Lu brothers have received word of Xi’s death. In mourning him they also face another separation. Chao has been summoned out of exile to carry a message far to the north. The poet will remain behind.");
  later("gibbons",86,"shield","A cry for help","XI · Genyue","XI · on the way back to the clan compound",
    "Leaving the emperor’s gathering, Shan is forced to her knees by the man escorting her. His cry brings guards running. They climb the hill on the right. She has seen enough to ask him about that direction later.");
  later("court",87,"retire","No succession","XII · At tea","XII · Hang Dejin and his son",
    "Hang has opposed an alliance with the Altai. With Wenzong determined to consider it, the old minister prepares to leave office. The succession that father and son had imagined can no longer be direct.");
  later("papers",88,"shield-story","Shan objects","XII · The bells","XII · among the bronzes at the house",
    "Shan watched Daiyan turn his shield after stopping the arrow. He sent the guards the wrong way. She asks his companion about discarding the bow. We already know Ziji broke it and threw the pieces into a stream.","revelation");
  later("arms",89,"aim","A claim","XII · At the bell","XII · the declaration beside the old bronze",
    "Pressed to explain himself in front of Shan and her father, Daiyan identifies himself by a future achievement. He says he will recover the Fourteen Prefectures. Shan will remember the force of the words.");
  later("court",91,"embassy","An embassy","XIII · The tent","XIII · Chao and Mah before Wan’yen",
    "Chao speaks through an interpreter with his nephew behind him. Wan’yen says the Altai can destroy the Xiaolu with or without assistance. Chao already knows what he intends to tell his emperor when he returns.");
  later("road",92,"patrols","North in secret","XIV · The border","XIV · the newly promoted commander’s journey back",
    "Daiyan has learned to pass among the people north of the border by changing his hair and clothing. The appointed officer gathers his own information. On the return journey he hides in a little shed.");
  later("gibbons",93,"fox","The cry","XV · By the lake","XV · walking back to the horse",
    "Daiyan has pleaded with the fox woman for time in his own world. She dismisses him. Walking away with his back to her, he feels a burning pain and cries out. In Xinan Shan’s hand will find the marks.","discovery");
  later("home",94,"lovers","Shan and Daiyan","XVI · Xinan","XVI · before the message calling him east",
    "The two become lovers. Shan learns how he left his home and later the marsh. In this account the number of men he killed as a boy is seven. What he tells Ziji on the road east will omit Shan.");
  later("road",96,"intercept","Surrounded","XVI–XVII · Yenling","XVI · imperial road west of Yenling and XVII · the guard captain",
    "Riding east in response to a summons, Daiyan is thinking of his father when men surround him and Ziji in broad daylight. The next chapter opens with the history of the man who commands the retired minister’s guard.");
  later("papers",98,"reply","An envoy speaks","XVIII · The court","XVIII · the testimony of the returning envoy",
    "Lu Mah watches his uncle step forward to speak before the Dragon Throne. The same man he admired for his composure before Wan’yen must now justify his words at home. Kai has the office once held by Hang.");
  later("birds",99,"carrier","A secret bird","XIX · A report","XIX · the former minister considers news of the audience",
    "A forbidden carrier bird has brought Hang Dejin advance notice of proceedings at court. Distance and blindness have left him dependent on others for news. They have hardly put an end to his planning.");
  later("court",100,"music","New music","XIX · New Year","XIX · ceremonies and the visit to the imperial tomb",
    "Ritual music takes its intervals from measurements of the emperor’s fingers. At the Cold Food Festival Wenzong kneels at his father’s tomb. The planned war is being presented as an act of devotion to a parent.");
  later("arms",102,"retreat","A retreat","XX · Golden River","XX · news of the western defeat",
    "A messenger brings word that the western line has failed. Daiyan orders his own sixty thousand men away from the Golden River. Hills give the archers a place from which to cover the coming fight.","battle");
  later("court",104,"refusal","A refusal","XXI · Hanjin","XXI · the commander’s last proposal in the throne room",
    "Daiyan wants to send birds out at night to summon the forces regrouping in the west. A sortie could coincide with their arrival. The emperor refuses. In the next scene two guards escort Daiyan from the hall.");
  later("home",105,"burial","A winter burial","XXII · The farm","XXII · the riders follow tracks in snow",
    "Altai riders enter the house of the blind former prime minister. Hang Dejin’s burial in the valley has to proceed without the full rites. The narrator then looks ahead to peonies flowering in Yenling despite the war.");
  later("birds",106,"blooms","Spring ahead","XXII · Yenling","XXII · last glimpse of the city",
    "The narrator can look ahead to another flowering even in this year. No celebration is promised. The opening of the next chapter goes back to the winter in which Shan loses her father.","jump");
  later("home",107,"linloss","Kuo dies","XXIII · Winter","XXIII · opening before the New Year",
    "Lin Kuo dies before the New Year. The first appearance of Shan walking through the flower market had been at his side. Here the narrative returns from the promise of spring to an earlier death.");
  later("gibbons",109,"signal","An owl again","XXIV · The grove","XXIV · at the tunnel exit",
    "A call in imitation of a marsh owl tells Ziji whom to expect in the dark. Daiyan is back with Prince Zhizeng. At the prince’s name those waiting in the bamboo kneel, including Shan.");
  later("road",110,"prince","A prince out","XXIV · Hanjin","XXIV · the rescue in the snow",
    "Daiyan and Kang Junwen enter the enemy camp by deception while the invaders are in the city. The man who returns with them was sent out as a hostage. The grove outside the tunnel becomes the first gathering around him.");
  later("arms",111,"wai","At the store","XXIV · The square","XXIV · Qi Wai’s last stand",
    "Qi Wai waits in the square with a sword he barely knows how to use. The collection he and Shan once studied lies behind him. A rider kills him and the doors are broken open.","battle");
  later("home",114,"slope","A place to stay","XXV · The Lu farm","XXV · after the fall of Hanjin",
    "At the brothers’ estate the elderly poet observes the arrivals and considers where a new court might sit. The country needs an emperor. Shan’s presence in this household will become part of the family’s final years.");
  later("arms",116,"cliff-fight","Red Cliff again","XXVI · The river","XXVI · Ziji waits on the high bank",
    "The Altai attempt a crossing near the old battlefield. Their advance party and the horses driven into the water are parts of a plan the defenders have anticipated. Ziji waits in the wet grass for the sounds from below.","battle");
  later("gibbons",117,"horses","Horses in water","XXVI · Before light","XXVI · the noise below Ziji",
    "The sound of frightened horses reaches the bank. The ambush succeeds. This is as far into Kitai as the invasion will reach. The telling next returns to the loss of a single husband.");
  later("home",118,"mourner","Shan wakes","XXVII · A dream","XXVII · the terracotta soldiers",
    "Shan wakes crying after a dream in which she and Wai were together underground among the clay soldiers. The Lu property has begun to feel like home. She goes to the altar with her mother’s earrings.");
  later("papers",119,"mah","A son buried","XXVII · The farm","XXVII · the narrator considers how to tell Mah’s life",
    "After considering more than one way to tell the story of a life cut short, the narrator describes Lu Mah’s burial on the family land. His father watches his son lowered into the earth. O-Yan too died young.");
  later("court",120,"minister","A son in office","XXVIII · Shantong","XXVIII · the first thoughts of the new prime minister",
    "Hang Hsien now serves Zhizeng at the southern court. His father had placed him in the south before the new emperor reached it. He wonders how much of the present the dead man arranged.");
  later("arms",121,"recall","Recall","XXVIII · North","XXVIII · the commander’s letter and XXX · what people know",
    "Daiyan’s army is north of the Wai. He has written of recovering the capital. His orders send him back instead. News of how close he came to attempting it will reach the public despite the court.");
  later("road",123,"cell","Six guards","XXIX · Shantong","XXIX · after the argument over peace",
    "The emperor defends his decision to trade and settle a border. Daiyan asks what becomes of his people in the occupied capital. Six guards lead him to the solitary prison on the hill beside the palace.");
  later("papers",124,"trial","A charge stalls","XXX · Treason","XXX · the judges and the printed poem",
    "The first judge leaves on family business, the second pleads ill health. Admirers of the commander complicate any prosecution. Hang Hsien considers how the presses help words attributed to the prisoner circulate.");
  later("court",125,"doors","Open doors","XXX · The visit","XXX · minister and commander in the cell",
    "The minister brings poison and leaves two doors open. Daiyan could leave if he promises to disappear into another life. Both men credit their fathers with teaching them how to speak with such formality.");
  later("home",126,"cup","One cup","XXX · Alone","XXX · the last moment before the shrines",
    "Daiyan thinks of Shan, then of his father back where the rivers begin. He takes the cup nearest him. We do not see him drink. No one ever finds a body.","revelation");
  later("road",127,"rumour","A carriage","XXX · Rumour","XXX · what is known of Shan after the deaths of the Lu brothers",
    "Shan leaves the estate in a carriage with one companion. A story sends her to the far west. The narrator leaves the destination and the identity of her companion open.");
  later("birds",128,"song","River of Stars","XXX · Afterlives","XXX · the song, the pilgrimage and the brush",
    "Shan’s song survives in cradles, schools and fields. Shengdu becomes a place of pilgrimage. Visitors can tend the grave of Daiyan’s parents even as accounts of their son’s end multiply. The book closes on the act of writing.");

  // Keep the page-by-page sound comparison readable on the overview.
  // Open the closer view for the interior scenes between journeys.
  const close = new Set(["cold","book","promise","lamp","sisters","express","rivals","hauling","join","patrols","market","recognition","marching","reply","burial","mourner","songbirds"]);
  for (const event of events) if (close.has(event.id)) event.minZoom=1.45;
  events.sort((a,b)=>a.t-b.t);
  const spans = [
    ["birds",21,23,"Birdsong changes","I · Roc PDF 21–23. The riders hear the river’s nearness in the birds."],
    ["gibbons",21,29,"The gibbons call throughout","I · Roc PDF 21–25, 29. The last paragraph confirms the cries continued."],
    ["papers",26,27,"Wang’s record","I · Roc PDF 26–27. The narrator turns to Wang’s later writing."],
    ["home",35,45,"A day in Yenling","II · Shan thinks of her betrothal in the morning. By night she is weighing who gets to choose how she lives."],
    ["court",50,54,"The Genyue","IV · Wenzong thinks about his duties and the garden before a sound intrudes."],
    ["road",67,77,"One night in Chunyu","VIII · From the inn to the house. Daiyan begins by hiding his identity. He admits to Pan that the two are outlaws."],
    ["arms",31,48.5,"The desert march","II and III · The advance north that opens II has ended in a disaster by the time Ziji hears the news."],
    ["home",57,62,"Mah and Chen","V–VI · The son remains by his father on Lingzhou until they can travel back to their own land."],
    ["papers",83,88,"Who shot?","X–XII · Wang recognizes an archer from descriptions. Shan works backwards from the turn of a shield."],
    ["arms",102,111,"The invasion","XX–XXIV · A breach in the western defences forces a retreat. The Altai enter Hanjin in the snow."],
    ["court",120,125,"Peace","XXVIII–XXX · A minister who wants a settlement must also decide what to do with a general whose popularity threatens it."],
  ].map(([track,t0,t1,label,note]) => ({ track, t0, t1, label, note, books, h:18, tint:tracks.find(t=>t.id===track).tint }));
  const link = (from,to,kind,label,proof)=>({ from,to,kind,label,books,...proof });
  const links = [
    link("sixth","guard","convergence","The wounded man",cite("25, 27","Wang’s memoir resolves the fate of the man who falls with an arrow in his thigh. The guard acts on the road. The account comes later.")),
    link("complaint","exception","causal","Before noon",cite("12–16","A report before midday requires a departure today. The lack of bowmen makes Lo Fong’s exception decisive.")),
    link("woods","walk","time-jump","Two and a half years",evidence("I · Roc PDF 29 and II · the two peonies","The narrator measures the interval from Daiyan’s departure into the trees to Shan’s walk beside her father.",0,2)),
    link("march","walk","retrograde","An earlier spring",spring("after the orders for Erighaya","The scene in Yenling precedes the northern march announced at the opening of the chapter.")),
    link("banish","arrival","causal","Under escort",host("Xi and his former pupil","Chen must keep moving towards Lingzhou. His sentence governs the length of his visit.")),
    link("letter","restraint","causal","An absent son",atInn("the signature and what follows","The words his father uses to withhold judgment force Daiyan to picture him at home.")),
    link("levy","brand","causal","A father pays",atInn("the levy and Bian at the window","Resistance to conscription for the Network costs a father his teaching post. Bian explains a punishment already inflicted.")),
    link("patrol","resolve","convergence","Pan slips inside",atInn("after the patrol","The boy reappears as the soldiers move on. Daiyan’s realization comes immediately after he asks for Pan’s report.")),
    link("disaster","news","causal","Who knew first?",ast("III · Ziji on Erighaya and IV · the gardener’s news","Two men on a country road know of the disaster before the man on the Dragon Throne. A grieving gardener brings the report into the garden before the responsible minister can explain it.")),
    link("revoke","island","convergence","On the same day",ast("V · the shift from Hanjin to Lingzhou","Kuo has been spared the journey south. On the same day we find the poet whose presence brought him under suspicion enduring the rains on the island.")),
    link("poem","north","causal","An order arrives",ast("VI · the date on the order and the journey home","The letter that eventually reaches Lingzhou permits the poet to leave. Its date makes it possible to compare the decision at court with the change on the temple wall.")),
    link("clue","hire","causal","Wang’s debt",ast("X · Wang remembers the western boy and negotiates terms","Wang’s earlier attempt to find the archer helps explain why Daiyan can seek a private meeting. It still takes a killing to bring the magistrate within reach.")),
    link("fox","lovers","causal","Marks on his back",ast("XV · the fox and XVI · in Xinan","The burning pain by the lake leaves writing on the commander’s body. The marks Shan can feel with her fingers when they are alone will enter the stories of his disappearance.")),
    link("blooms","linloss","retrograde","Back to winter",ast("XXII · final paragraph and XXIII · opening","The bloom in Yenling anticipates a spring that the next chapter has yet to reach. Lin Kuo dies in winter, shortly before the New Year.")),
    link("signal","prince","convergence","The owl call",ast("XXIV · return to the bamboo","The two riders coming back to the grove now have a third man with them. The bird call keeps Ziji from attacking. He learns the prince’s name only after they are inside.")),
    link("doors","cup","causal","What can be known?",ast("XXX · Hang Hsien leaves the prison","The minister gives the commander a choice. The cup appears in the final gesture. What follows is an account of a missing body and of the stories that grow around its absence.")),
  ];
  const descriptions = [
    "I–XXX · Follow the changing sounds from the river road to Xi’s garden, the imperial groves and the marsh. A messenger bird takes the story back to court. The final song travels into ordinary homes.",
    "I–XXVI · Gibbons call even when the birds fall silent. A shriek, a sob and marching feet each demand an interpretation. On the steppe a sound is a trap. Outside Hanjin it is a signal.",
    "I–XXX · Daiyan leaves the company he has saved. A boy later lets him through a gate. He will lead a prince out of captivity and return to the court that imprisons him.",
    "I–XXX · The printed manual and memoir give way to a poet’s version of a battle, imperial orders and personal letters. The minister discovers what it means when the public has access to the presses.",
    "I–XXX · Trace the children who leave home, the obligations that take Mah to the island, Peng’s losses at the lake and the father who comes last to Daiyan’s mind.",
    "I–XXX · The army and the garden reach Chunyu as demands for money and work. The change of prime minister and the relocation of the court alter what a commander owes his ruler.",
    "II–XXVIII · Follow a campaign announced before it begins, a dance that almost leads to war, the defence of the Golden River and the fighting at the Great River. The last order sends the commander home.",
  ];
  const routes = tracks.map((track,i)=>{
    const path = events.filter(e=>e.track===track.id);
    return {name:i===1?"Gibbons":track.label,stops:path.map(e=>e.name),refs:[...new Set(path.flatMap(e=>e.refs))],note:descriptions[i]};
  });
  const segments = [[1,20,11],[20,30,19],[30,46,15],[46,64,16],[64,90,21],[90,101,10],[101,113,11],[113,130,15]].map(([t0,t1,weight],i)=>({
    t0,t1,weight,mode:"linear",breakAfter:[4,5,6].includes(i),
  }));
  const eras = ["I · Morning","I · The ambush","II · Festival","III–VII · Exile","VIII–XII · Service","XIII–XIX","XX–XXIV","XXV–XXX · South"]
    .map((label,i)=>({label,t0:segments[i].t0,t1:segments[i].t1}));
  return {
    name:"The birds fall silent",
    ...volume(sources,"Selected scenes from all five parts. The author’s VIII reading ends before Pan reports. The continuation and later chapters follow the Russian translation by N. Ibragimova, verse by K. Torshina, AST 2014. The final gesture with the cup leaves Daiyan’s fate open.",routes),
    note:"Read down at page 23, then at page 29. Only one sound begins again. Zoom in to follow the other voices and journeys. The page axis opens out around the shots, then gives way to scenes. The narrator can jump from a wound to an old man’s memoir within two pages. Shan’s flowers give us one much longer interval exactly.",
    geography:{
      chart:"timeline",archetype:"chronicle",cartouche:[700,42],calendar:"I · Roc PDF pages     /     II–XXX · selected scenes",
      chronology:{
        basis:"Reading order. Chapter I counts the title leaf. After page 29 the marks locate scenes within chapters. The opening of II looks ahead to a march before turning back to the festival.",
        uncertainty:"The gibbons could warn of a tiger. None appears. The emperor hears what sounds like crying. Shan leaves the Lu estate, but her destination is a rumour.",
        travel:"Follow the sixth shot to Wang’s memoir. Compare Daiyan’s exit into the forest with the decision he reaches in Chunyu. Watch for his father again as he reaches for the cup.",
        refs:[0,1,2,3,4,5,6],
      },
      scale:{unit:"reading",xLeft:158,xRight:1360,segments},
      axis:{ticks:[[2,"p. 2"],[13,"p. 13"],[21,"p. 21"],[23,"p. 23"],[25,"p. 25"],[27,"p. 27"],[29,"p. 29"],
        [33,"Spring"],[39,"Gazebo"],[44,"Night"],[50,"Garden"],[57,"Island"],[63,"Dance"],[68,"Inn"],[76,"Gate"],
        [83,"Report"],[89,"Bell"],[95,"Xinan"],[102,"Retreat"],[109,"Grove"],[116,"River"],[123,"Cell"],[128,"Song"]]
        .map(([t,label])=>({t,label,major:true}))},
      tracks, events, spans, links, eras,
      annotations:[
        { at:[165,19],width:322,title:"One sound drops out",text:"The birds go quiet before Daiyan shoots. Only as he leaves do they begin to sing again. I · pp. 23–29." },
        { at:[914,19],width:322,title:"A warning?",text:"Gibbons can announce a tiger. Daiyan hears a change in their cries but never learns its cause. I · pp. 22–23." },
        { at:[186,839],width:194,title:"A lifetime in two pages",text:"The narrator follows Wang into old age. Only the memoir tells us what the other guard did. I · pp. 26–27." },
      ],
    },
    places:{regions:{"The ambush":[267,84,207,825],"Wang’s interruption":[356,84,142,825],"The Peony Festival":[456,84,172,825],"Chunyu":[773,84,130,825],"The fall of Hanjin":[1083,84,133,825],"The southern court":[1195,84,180,825]}},
  };
}

// The regional map follows the map in Penguin’s sample. Each of the other
// three panels expands one place. The figures show the instant on PDF p. 24.
function ambush() {
  const sources = [roc, letter, festival, yenling, garden, translated];
  const anchors = {}, settlements = {}, names = {}, passages = [], routes = [];
  function site(key, name, x, y, dy = 21, kind = "landmark", major = false, minZoom = 1) {
    anchors[key] = [x,y];
    names[key] = name;
    settlements[name] = { at:anchors[key], kind, offset:[0,dy], major, minZoom };
  }
  function journey(id, name, tint, note, rows) {
    const visits = rows.map(([key,label,proof,links],i)=>{
      const count = rows.slice(0,i).filter(r=>r[0]===key).length;
      return { id:id+"/"+key+(count ? "-again":""), place:names[key], label, ...proof, links };
    });
    const refs = [...new Set(visits.flatMap(v=>v.refs))];
    routes.push({ name, major:true, tint, stops:visits.map(v=>v.place), visits, refs, note });
  }
  const pathBetween = (a,b,via,mode) => passages.push({from:names[a],to:names[b],via,mode});
  const arc = (a,b,...via) => pathBetween(a,b,via);
  const cut = (a,b,reason) => passages.push({from:names[a],to:names[b],break:reason});
  const second = (part,note) => evidence("II · "+part,note,3);
  const spring = (part,note) => evidence("II · "+part,note,2);
  const ast = (part,note) => evidence(part+" · AST 2014",note,5);
  const capital = (part,note) => evidence("IV · "+part,note,4);
  const event = (id,label) => ({label,hash:"#river-of-stars-timeline?event="+id});

  // Shengdu. The empty strip beside the village holds the morning summons.
  site("grove","Bamboo grove",77,377,21);
  site("fields","Fields",160,350,21);
  site("home","Ren house",95,293,21);
  site("shed","Shed",48,248,-17);
  site("office","Yamen",130,237,-14);
  site("village","Shengdu",218,273,34,"illustrated",true);
  site("rest","Roadside halt",277,300,27,"landmark",false,1.6);
  site("bend","A bend",345,304,35,"pass");
  site("rear","Three bodies",387,282,23,"illustrated",false,1.8);
  site("riders","Five riders",502,286,30,"illustrated",true);
  site("trees","Last runner",408,337,22,"landmark",false,1.7);
  site("front","Two swords",621,280,29,"illustrated",true);
  site("wood","Into the forest",602,367,30,"illustrated",true);
  site("guan","Guan Family Village",716,224,-24,"city");
  journey("east","Ren Daiyan","#9a4133","I · Roc PDF 17–29. At the bend seven outlaws surround five riders. Follow Daiyan back to collect his arrows, then forward again on foot.",[
    ["village","Wang’s request",cite("17–21","Wang asks Ren Yuan for his younger son. After midday Daiyan rides east to help investigate a death at Guan Family Village.")],
    ["bend","The road closes",cite("21–23","Cliff to the north, forest to the south. The river lies out of sight. Ahead are the Twelve Peaks, eleven by Daiyan’s count. As the path turns, four outlaws step out of the trees."),[event("quiet","The birds fall silent")]],
    ["riders","Between two groups",cite("23–25, 27","Wang and his four guards halt. Daiyan looks back and sees three men behind. He shoots the four ahead before he turns. His arrows kill two more men and wound a third."),[
      {label:"The seventh death",hash:"#river-of-stars?item=seventh"},event("sixth","The sixth shot")]],
    ["rear","Back for the arrows",cite("28 · after the memoir","Daiyan dismounts. He starts with the men who had blocked retreat. The five riders in the picture show the earlier moment when he saw them.")],
    ["trees","At the tree line",cite("25, 28","One of the bodies lies at the edge of the wood. This was the last man Daiyan shot, the one who ran for cover.")],
    ["front","A different weight",cite("28 · the largest outlaw","Daiyan retrieves the four arrows from the first group. He straps on two swords and has to shift his quiver. His practice blades were bamboo.")],
    ["wood","One look west",cite("29","Daiyan looks back towards home. He walks into the woods where the first four appeared. The inquiry in Guan Family Village goes on without him."),[event("return","Birdsong returns")]],
  ]);
  journey("summons","The runner and the bow","#426f59","I · Roc PDF 2–3, 19–20. A runner intercepts Daiyan on his way back from practice. What he thought was a secret is already known at home and in the yamen.",[
    ["grove","A solitary exercise",cite("2–3","Daiyan turns and thrusts between bamboo trunks, leaving broken blades underfoot to make the ground more difficult.")],
    ["fields","A message",cite("19","On his way across the fields he meets the runner the sub-prefect has sent. The order calls for the bow and arrows.")],
    ["home","What his parents knew",cite("19–20","His mother says Teacher Tuan explained his gift to them. The runner waits outside while she packs.")],
    ["shed","Hidden weapons",cite("20 · the satchel","Daiyan fetches the bow and quiver from their hiding place.")],
    ["home","A farewell",cite("20 · the doorway","There is food, cold tea and a set of his father’s clothes. His mother tugs gently at his hair.")],
    ["office","To his father",cite("20–21","Back with the runner at the yamen, Daiyan mistakes the danger of the trip. He cannot understand his father’s fear.")],
  ]);
  journey("inquiry","Wang Fuyin","#44577c","I · Roc PDF 12–16, 21–27. A report before noon obliges the sub-prefect to go himself. Only the account of his later career takes us beyond the ambush.",[
    ["office","The duty falls to Wang",cite("12–16","The sheriff has taken eight bowmen north and the magistrate five to the abbey. Lo Fong reminds Wang the rules allow four. Just three are available.")],
    ["village","The fourth bowman",cite("17–21","The party rides with the clerk’s son making up the shortfall. Wang has chosen a broad-backed mare.")],
    ["rest","Time to stretch",cite("22–23","Wang keeps dismounting, then wants help back up at once. The single mark stands for several pauses. The villager on his donkey falls far behind.")],
    ["bend","The path turns",cite("23","A night in Guan Family Village has begun to seem attractive. The four who block the path have three swords and a staff.")],
    ["riders","A raised hand",cite("24","Wang calls the halt about twenty paces short of the outlaws. Daiyan thinks a ransom for the sub-prefect may be the point.")],
    ["guan","A separate death",cite("13, 26","The narrator reports a successful investigation and the execution of the murderer. Wang receives a commendation. The arrival and the rest of the ride go untold.")],
  ]);
  const road = [anchors.village,anchors.rest,[307,309],anchors.bend,[379,287],anchors.rear,anchors.riders,[547,288],anchors.front,[680,262],anchors.guan];
  arc("grove","fields",[129,366]);
  arc("fields","home",[138,323],[115,321]);
  arc("home","shed",[59,277]);
  arc("home","office",[129,274],[128,249]);
  arc("office","village",[163,249],[175,267]);
  arc("village","rest",[253,288]);
  arc("rest","bend",[307,309]);
  arc("village","bend",...road.slice(1,3));
  arc("bend","riders",...road.slice(4,6));
  arc("riders","rear",[448,282]);
  arc("rear","trees",[392,309]);
  arc("trees","front",[459,323],[541,298]);
  arc("front","wood",[628,314],[608,342]);
  cut("riders","guan","I · Roc PDF 26. Wang’s dispatch supplies the result of the inquiry. Daiyan leaves before the ride resumes.");

  // The bend in the Golden River, the Wai and the Great River keep their
  // north-to-south order. Expand the eastern end of the imperial road.

  site("relay","Yenling",1070,212,27,"city",true);
  site("post","Six post stations",1183,222,29,"illustrated");
  site("hanjin","Hanjin",1297,186,-21,"capital",true);
  site("farm","Lu farm",1253,356,24);
  site("rice","Rice country",1157,391,21,"landmark",false,1.5);
  site("passes","Two ranges",1096,432,27,"pass");
  site("origin","Lake bed",1046,414,26);
  site("quay","River landing",1171,357,25);
  site("canal","Great Canal",1319,355,22);
  site("hill","First hill",1344,217,24,"landmark",false,1.65);
  site("rock","Genyue",1350,173,-17);
  const changes = [[1100,215],[1131,218],[1163,221],[1203,224],[1236,220],[1264,207]];
  const express = [anchors.relay,...changes.slice(0,3),anchors.post,...changes.slice(3),anchors.hanjin];
  journey("relay","Imperial flower post","#963852","II · The peony express. Six unnamed stations lie between the cities. The six posts on the road show their count only. A day and a night is a fast run.",[
    ["relay","The first blooms",spring("festival streets","The first flowers of the season start a daily morning express east. The text never gives the flowers in Shan’s hands to a courier.")],
    ["post","The reserved lane",spring("the postal express","Riders and horses change along the middle lane of the imperial road. Select this stretch for all six stations together. Their names and intervals are unknown.")],
    ["hanjin","For the emperor",spring("the express’s destination","The relay can put fresh peonies within reach of the emperor in Hanjin while festival crowds are still filling Yenling.")],
  ]);
  arc("relay","post",...changes.slice(0,3));
  arc("post","hanjin",...changes.slice(3));
  journey("stone","Flowers and Rocks","#755533","IV · The emperor’s recollection. A year for the great stone, then a second move inside the garden. The lake and landing have no names in this account.",[
    ["origin","A find under water",capital("the new rock","A nearby sub-prefect learns of the rock beneath a lake and tells the Network. Neither the emperor nor the reader sees the lifting operation.")],
    ["quay","Overland first",capital("the year of transport","The overland haul comes before the river journey. The lake and the point where the stone reached the Great River are drawn here for sequence alone.")],
    ["canal","From river to canal",evidence("IV · the rock’s journey and Penguin map · Great Canal","The stone travels by river and canal. The map places the canal east of the marsh and shows it running north towards the capital.",4,3)],
    ["hanjin","A year’s work",capital("arrival in Hanjin","Wenzong understands that the journey from the lake to Hanjin has taken a year. He gives much more thought to where the stone will stand.")],
    ["hill","First placement",capital("consulting the geomancers","He wants the rock to crown an artificial hill. Advice from his geomancers requires a move. Workers die during the handling in the Genyue.")],
    ["rock","A mountain in miniature",capital("the ivory pavilion","From his favourite pavilion the emperor looks up at the newly placed rock. To him it can stand for one of the Five Holy Mountains.")],
  ]);
  arc("origin","quay",[1114,401],[1137,377]);
  const waterway = [anchors.quay,[1204,350],[1265,356],[1295,348],anchors.canal];
  pathBetween("quay","canal",waterway.slice(1,-1),"river");
  const north = [anchors.canal,[1316,291],[1326,245],[1322,211],anchors.hanjin];
  pathBetween("canal","hanjin",north.slice(1,-1),"river");
  arc("hanjin","hill",[1317,209]);
  arc("hill","rock",[1361,198]);
  journey("exile","Lu Chen’s sentence","#70518c","II · Xi anticipates what lies south of Yenling. Chen plans to visit the farm on the way. The route shows what they expect as far as the ranges. Lingzhou lies off the sheet.",[
    ["relay","A pause allowed",second("Chen joins the guests","Chen tells Xi he may stay a night or two with four guards under orders to keep him moving south.")],
    ["farm","Family on the river",evidence("II · Chen answers about Chao and XXV · East Slope, AST 2014","The poet intends to go by his brother’s farm. His wife will remain there. The river map names the family estate East Slope. A later scene there finds Chen considering a new court.",3,5)],
    ["rice","Beyond the river",second("Xi awaits the guests","Xi imagines the journey across the river and the rice country. The southern line is the prospect facing his friend.")],
    ["passes","The way to Lingzhou",second("Xi on the worst exile","Two mountain ranges and dense wet forest stand between the exiled poet and the island. His departure from Yenling still lies ahead.")],
  ]);
  arc("relay","farm",[1129,257],[1198,304]);
  arc("farm","rice",[1191,371]);
  arc("rice","passes",[1120,412]);

  // Hanjin is the hinge of these readings. The regional panel follows only
  // movements the story locates. A change of scene without a road is a break.
  site("shu","Shuquian",952,160,21,"city",true);
  site("gold","A crossing",971,142,-14,"pass",false,1.5);
  site("northland","The lost prefectures",1007,120,-16,"landmark",false,1.65);
  site("stable","A shed at night",989,141,24,"landmark",false,2);
  site("xinan","Xinan",965,224,21,"city",true);
  site("little","Little Gold Hill",1045,192,-19,"landmark",false,1.6);
  site("dizeng","Dizeng",1064,357,-17,"city",true);
  site("jing","Jingxian",1160,337,-17,"city",true);
  site("marsh","Marsh camp",1005,386,18);
  site("watch","Northern shore",1021,351,-18,"landmark",false,1.6);
  site("red","Red Cliff",1110,361,22,"landmark",false,1.4);
  site("wai","North of the Wai",1208,256,-17,"landmark",false,1.3);
  site("tunnel","Tunnel mouth",1346,210,24,"landmark",false,1.7);
  site("tent","Altai camp",1368,186,-14,"landmark",false,1.85);
  site("south","Shantong",1327,428,26,"capital",true);
  site("cell","Hill prison",1363,410,-17,"landmark",false,1.7);
  journey("service","From marsh to court","#86602b","VIII–XII · Outlaws enter Wang’s service. The marsh and river crossing follow Springett’s map. The cut north omits the interval before Wang’s promotion.",[
    ["marsh","Five names",ast("VIII · after the return by ferry","Daiyan discusses leaving with Ziji. They sound out five men, one by one. All agree to go.")],
    ["watch","A different season",ast("VIII · the last crossing","The same boatman takes the enlarged party north in early autumn. For Daiyan the night crossing closes his years as an outlaw.")],
    ["dizeng","A summons for Wang",ast("X · the sickle in the field","The band plans a killing that will require the chief magistrate to investigate. The men can approach the official who once needed a fourth bowman.")],
    ["jing","Guards on the payroll",ast("X · Wang’s proposal","The chief magistrate and his new guards travel east together. Military service is still in the future. The river map supplies Jingxian’s position.")],
    ["hanjin","A bow in pieces",ast("XII · Ziji remembers the waterfall","After Wang moves north, the two men serve him in Hanjin. Ziji drops pieces of a bow into a stream after the staged attack in the garden.")],
  ]);
  pathBetween("marsh","watch",[[1008,369]],"river");
  arc("watch","dizeng",[1041,342]);
  arc("dizeng","jing",[1092,340],[1123,336]);
  cut("jing","hanjin","XII · Ziji remembers the promotion and their move north. No itinerary is given.");

  journey("border","Daiyan beyond the border","#28625d","XIV–XVIII · The commander gathers information for himself, encounters Shan in the old capital and receives a summons east. The shed marks a night on the way back. Its exact location is unknown.",[
    ["shu","An officer by the river",ast("XIV · opening at Shuquian","His new command numbers five thousand. He has spent time finding out what he can in and around the trading city near the Golden River.")],
    ["gold","A secret crossing",ast("XIV · the retrospect","He crosses the Golden River without announcing himself. The text identifies the crossing without giving its precise location.")],
    ["northland","Braided hair",ast("XIV · the disguise","Inside one of the lost prefectures he can pass among the people with a change of clothing and hairstyle. He is trying to learn about the empire on the other side.")],
    ["stable","Shelter on the return",ast("XIV · the night in hiding","The opening finds him hidden in a shed on the way south. The scene supplies neither a village name nor a distance from the water.")],
    ["xinan","Marks on his back",ast("XVI · before the summons east","Shan and Daiyan spend the night together in the old capital. She learns the story of the man who left his home as a boy.")],
    ["little","West of Yenling",ast("XVI · on the imperial road and XVII · the guards","Ziji catches up with Daiyan on the way east. They are surrounded in daylight to the west of Yenling. The hill locates the retired minister’s estate, not the exact point of interception.")],
    ["hanjin","At the throne",ast("XVIII · audience after the embassy","Lu Mah watches his uncle report to the emperor. Daiyan also has business to put before the throne. No day by day account of the remainder of the ride survives in this scene.")],
  ]);
  arc("shu","gold",[957,149]);
  arc("gold","northland",[983,125]);
  arc("northland","stable",[997,126]);
  cut("stable","xinan","XIV–XVI · The return includes the encounter by the lake. Its position relative to the shed is not plotted.");
  arc("xinan","little",[999,215],[1025,207]);
  cut("little","hanjin","XVII–XVIII · The interception and the audience mark two different episodes.");

  journey("hostage","A prince taken out","#90482d","XXI–XXV · A failed appeal, an escape from Hanjin and a prince brought back through the snow. The camp and grove are enlarged and placed for the sequence.",[
    ["hanjin","No sortie",ast("XXI · the last proposal and XXII · the palace steps","Daiyan proposes a night message to the western army. The emperor refuses. Guards escort the commander out of the hall and into the winter morning.")],
    ["tunnel","Snow in the bamboo",ast("XXIII · three horses and XXIV · the return","The city is burning. Ziji can supply horses. Two men ride into the night. The grove by the tunnel will give the people waiting there a place to regroup.")],
    ["tent","Passing as riders",ast("XXIV · the sentries in camp","Daiyan and Kang Junwen leave the horses and enter on foot. Kang can speak to the men. Their deception takes them past the sentries.")],
    ["tunnel","Three come back",ast("XXIV · an owl call","Daiyan gives a bird call to identify himself. When he names Prince Zhizeng, the people in the grove kneel. The prince still needs proper clothing.")],
    ["farm","East Slope",ast("XXV · Chen considers a new court","At the Lu family estate the poet considers where the court can gather now that Hanjin has fallen. Shan and Daiyan are both under his roof.")],
  ]);
  arc("hanjin","tunnel",[1314,198],[1324,205]);
  arc("tunnel","tent",[1355,199]);
  cut("tunnel","farm","XXIV–XXV · The view changes from the bamboo to the house of the Lu brothers. No straight march is implied.");

  journey("recall","The command to return","#75416c","XXV–XXX · The defence of the river, a renewed advance and the end of a command. The river symbol marks a battle near the old site. The actual bank and the line of advance are uncertain.",[
    ["farm","One night on family land",ast("XXV · wind chimes at East Slope","Lu Chen lies awake thinking about the future of the empire and the two people he believes are together in his house. The commander must leave again.")],
    ["red","Another battle near Red Cliff",ast("XXVI · the attempted crossing","The Altai are trying to pass the Great River. The waiting defenders have learned of the horses taken upstream. The ambush stops the advance. Distance from the ancient site is uncertain.")],
    ["wai","An invitation withheld",ast("XXVIII · Hang Hsien and the latest dispatch","The commander is now north of the Wai. The prime minister has held back his most recent letter to the emperor. An assault on Hanjin remains a plan.")],
    ["south","An argument about peace",ast("XXIX · the southern audience","Recalled to Shantong, Daiyan asks what becomes of the people north of the Wai. Zhizeng insists on the agreement for peace, trade and a boundary.")],
    ["cell","A lake below",ast("XXIX · six guards and XXX · the cups","The prison stands beside the palace on a hill. The commander can see the lake through the bars by standing on a bench. The last scene in the cell leaves his choice unresolved.")],
  ]);
  cut("farm","red","XXV–XXVI · No distance along the river follows from either the poem or the battle’s later name.");
  cut("red","wai","XXVI–XXVIII · The crossing and the later northern command are separated by further fighting.");
  cut("wai","south","XXVIII–XXIX · A recall intervenes. The army does not retake Hanjin in these chapters.");
  arc("south","cell",[1345,425]);

  // The Wei garden is a separate attraction, never a stop for the Lins.
  site("wall","City wall",83,714,27,"fortress",true);
  site("long","Long Life Temple Road",243,677,28,"illustrated",true);
  site("garden","Xi’s garden",451,580,-19,"illustrated",true);
  site("gazebo","Painted gazebo",571,619,24,"illustrated");
  site("dinner","Dining room",679,798,24);
  site("lamp","Shan’s room",584,718,-23,"landmark",true);
  site("door","Corridor",623,761,24);
  site("wei","Wei garden",160,812,26,"temple",true);
  site("boat","Pond",267,849,27,"port");
  site("island","Peony island",370,864,29,"landmark",true);
  journey("lin","Lin Shan","#95416a","II · A morning walk and the end of the evening at Xi Wengao’s. The invitation is for Lin Kuo. By nightfall his daughter has made her own impression on both poets.",[
    ["wall","Two flowers",spring("Shan beside her father","At seventeen Shan is out in the festival crowd. She has a crimson flower in her hair and carries a yellow one.")],
    ["long","Back up the road",spring("the walk from the wall","Shan and Lin Kuo walk back along the stalls. The grafting of flowers reminds her of fitting fresh words to a familiar melody.")],
    ["garden","A third bow",second("Xi receives the Lins","Shan bows twice, then adds one to match her father. She singles out Xi’s essay about song. Their host grows no peonies.")],
    ["gazebo","An argument about a place",second("Lu Chen and Red Cliff","When the exiled poet joins them, Shan asks what readers will believe if a poet repeatedly locates an old battle at the wrong cliff.")],
    ["dinner","Withdrawing early",second("after leaving the dining room","Shan and her father leave the two old friends together after dinner. The dining room lies between the front of the house and her quarters.")],
    ["lamp","A light at the back",second("the desk and the lamp","A servant has left the door ajar. Chen says he saw the light. His own chamber is at the front, so Shan knows he first had to come looking.")],
    ["door","Her choice",second("last lines of the chapter","Chen declines her offer and leaves. Shan opens the door again and holds out her hand. He is halfway down the corridor when he turns.")],
  ]);
  arc("wall","long",[136,687],[181,697]);
  arc("long","garden",[308,658],[374,624]);
  arc("garden","gazebo",[482,611],[530,597]);
  arc("gazebo","dinner",[674,670],[708,735]);
  arc("dinner","lamp",anchors.door);
  arc("lamp","door",[611,737]);
  journey("wei","Visitors to the Wei garden","#477747","II · Admission covers a trip in a small boat. The guards enforce a strict division between admiring a blossom and touching one.",[
    ["wei","Ten cash",spring("the Wei family’s price","The family charges for entry to a walled garden where some of the festival’s most prized blooms grow.")],
    ["boat","A small boat",spring("the pond crossing","Admission includes the crossing to an island. No street or distance from the Lins’ route is supplied.")],
    ["island","Look and smell",spring("guards among the flowers","The best peonies grow on the island. Anyone touching a blossom risks a beating. There is no indication that Shan visited it.")],
  ]);
  arc("wei","boat",[206,844]);
  pathBetween("boat","island",[[314,849],[343,853]],"river");

  // Chunyu. A patrol passes the front door. The lane and gate are at the back.
  site("river","Great River",1271,895,28,"port",true);
  site("bank","North bank",1241,856,-17);
  site("cache","Hidden weapons",1324,776,30,"illustrated",true);
  site("town","Chunyu",1162,785,29,"city",true);
  site("inn","Market inn",974,765,25,"city",true);
  site("music","Singing house",868,689,25,"landmark",true);
  site("alley","Alley",939,648,-13,"landmark",false,1.4);
  site("lane","Moonlit lane",1031,677,22);
  site("gate","Wooden gate",1117,649,35);
  site("yard","Yard",1158,618,18,"landmark",false,1.4);
  site("room","Shao house",1217,586,24,"illustrated",true);
  site("street","Front door",1216,541,-19);
  site("fence","Fence",1065,583,-17);

  journey("crossing","Daiyan and Ziji","#386985","VIII · From a wet morning crossing to a spring night in Chunyu. Follow the outlaws to the inn where a letter awaits, then to the house that hides them.",[
    ["river","Geese overhead",atInn("opening in the rain","The two men cross early. They can hear geese through the rain without being able to see them.")],
    ["bank","Land in sight",atInn("the far shore","Only after passing the midpoint can they make out the northern bank. Chunyu is a little way inland.")],
    ["cache","Knives only",atInn("approach and count of soldiers","They hide their swords and Daiyan’s bow and quiver in a wood. Only when soldiers pursue them does the text place it to the east.")],
    ["town","With the farmers",atInn("after dark","Daiyan wears a straw hat. They join men heading home from the fields. There is a small barracks on the west side of town.")],
    ["inn","A familiar hand",atInn("two fires and a letter","The innkeeper, once an outlaw, drops a letter on the table. Daiyan recognizes the writing before he reads what his father has chosen to say.")],
    ["music","Recognition",atInn("after the letter","Daiyan insists on going despite Ziji’s warning. The girl recognizes him. Ziji notices her hurry out and hears soldiers approaching.")],
    ["alley","Through the window",atInn("flight remembered","Both men jump down from the bedroom. Daiyan left his cloak behind in the bedroom. The letter is still in his trousers.")],
    ["lane","How many soldiers?",atInn("under the wall","They crouch in shadow. Ziji thinks about twenty. A child listening across the lane suggests perhaps two hundred, counting another force passing through.")],
    ["gate","An offer from a boy",atInn("Pan challenges the fugitives","Shao Pan opens a gate on his side. The men hesitate until they hear the sounds of pursuit closing in.")],
    ["yard","A birch rod",atInn("a surprise in the yard","Bian is waiting for her brother. Daiyan disarms her while Ziji bolts the gate. Daiyan decides to trust her.")],
    ["room","Into the dark",atInn("Bian invites them in","There is only one room. Ziji watches the street through the window. Bian explains why her family has reason to resent the soldiers.")],
  ]);
  pathBetween("river","bank",[[1249,884]],"river");
  arc("bank","cache",[1305,842],[1336,815]);
  arc("cache","town",[1252,794]);
  arc("town","inn",[1076,783],[1003,765]);
  arc("inn","music",[915,749],[879,727]);
  arc("music","alley",[888,661]);
  arc("alley","lane",[978,661]);
  arc("lane","gate",[1074,682]);
  arc("gate","yard",[1132,625]);
  arc("yard","room",[1192,612]);
  journey("scout","Shao Pan","#ae5a31","VIII · The boy goes out again to scout. His return surprises both men. No one in the room sees his whole circuit.",[
    ["room","An errand",atInn("can Chunyu be surrounded?","Daiyan doubts that even two hundred soldiers could ring the town while searching houses. He tells Pan what he needs.")],
    ["yard","A shadow",atInn("the door opens a crack","The boy is so hard to follow that the men can scarcely distinguish him in the yard.")],
    ["fence","Over the fence",atInn("leaving without the gate","Pan vaults the fence instead of reopening the wooden gate through which he brought the men.")],
    ["street","Back past Bian",atInn("when the soldiers move on","Bian waits outside the open door. A shadow slips past her. Pan has overheard the order she gave the men.")],
    ["room","Two readings",atInn("the last exchange","Pan complains that Bian told the soldiers to beat him. Ziji thinks she explained his being outside. The reading stops before Pan’s report. Follow A way out of Chunyu for what happens next.")],
  ]);
  arc("yard","fence",[1115,609]);
  cut("fence","street","VIII · Pan disappears over the fence. His route outside the yard goes unseen.");
  arc("street","room",[1226,562]);
  journey("sister","Shao Bian","#8a446c","VIII · A sister who knows soldiers by name keeps the search out of her house. Pan is away for much of what she tells the outlaws.",[
    ["yard","Facing the men",atInn("the birch rod","Bian resists Daiyan when he seizes her. His appeal to her feelings for her absent brother nearly misfires.")],
    ["room","By the embers",atInn("her father’s former work","Bian describes the public branding of her father. His son had fled a labour levy for Flowers and Rocks.")],
    ["street","Calling to Dou Yan",atInn("conversation with the patrol","Bian steps out, calls one soldier by name and trades jokes with the men. She says her brother is out chasing excitement.")],
    ["room","The door closes",atInn("after Pan slips in","Bian follows Pan inside and closes the door. The troops have moved on without searching the room.")],
  ]);
  site("cordon","Cordon",1288,529,26,"landmark",false,1.55);
  site("northgate","North edge",1328,505,17,"landmark",false,1.7);
  site("turn","Turn east",1365,522,22,"landmark",false,1.6);
  journey("breakout","A way out of Chunyu","#764a2f","VIII · Beyond the author’s reading. Pan locates a gap and the outlaws use the soldiers’ own line to escape.",[
    ["room","A signal from Pan",ast("VIII · Bian asks their names","The men wait until Pan can signal that it is safe to cross. Ziji gives his name and tells Bian she can trust the innkeeper.")],
    ["cordon","Two uniforms",ast("VIII · the thin line","Their scout’s observations help the two men pick a place to break through. Each kills a soldier with a knife. They hide the bodies and put the uniforms over their own clothes.")],
    ["northgate","In the line",ast("VIII · the north edge","They take the places of the two soldiers and wait. When they can, they step quietly backwards out of the cordon.")],
    ["turn","Farther north",ast("VIII · before dawn","Once they are beyond the line they keep heading north before turning to the east. The compass directions survive. The street names do not.")],
    ["cache","The wood again",ast("VIII · their weapons","They reach the eastern wood near morning. Their next crossing of the Great River will come after several more days on this bank.")],
  ]);
  cut("room","cordon","VIII · Pan gives them the opportunity. The path from the yard to the two soldiers goes untold.");
  arc("cordon","northgate",[1308,517]);
  arc("northgate","turn",[1348,497]);
  arc("turn","cache",[1370,604],[1364,681],[1347,723]);

  const curve = pts=>K.smooth(pts,16).map(p=>p.map(K.round));
  const river = curve([[14,429],[189,440],[314,426],[477,443],[621,433],[759,442]]);
  const foliage = wood([[236,359],[334,342],[424,360],[482,336],[551,345],[602,367],[659,330],[744,320],
    [755,402],[687,389],[614,403],[508,395],[437,416],[340,401],[240,410]]);
  const cliff = [[310,213],[355,202],[375,192],[401,162],[448,169],[497,161],[538,171],[570,149],[623,159],[662,143]];
  const mountains = [48,67,43,84,58,47,95,69,51,72,57].map((height,i)=>{
    const x = 508+i*21, foot = 143+(i%3)*4;
    const crag = (points,seed)=>K.rough(points,{seed,amp:2,closed:false,levels:2});
    const west = crag([[x-34,foot],[x-9,foot-height*.64],[x,foot-height]],i);
    const east = crag([[x,foot-height],[x+10,foot-height*.44],[x+35,foot]],i+12);
    const spine = crag([[x,foot-height],[x-3,foot-height*.67],[x+6,foot-10]],i+4);
    return K.group(
      K.shape([...west,...east,[x-6,foot-4]],"foundation","#8f896b"),
      K.shape([...spine,...east.reverse()],"masonry","#d3c4a0","diagonal"),
    );
  });
  const scarp = K.rough(cliff,{amp:2,closed:false});
  const base = scarp.slice().reverse().map(([x,y])=>[x,y+28]);
  const scale = 1.15;
  const men = (n,x,y,flip) => K.times(n,i=>F.person(x+(i-(n-1)/2)*17,y-(i%2)*4,
    { scale, flip, pose:"hold", hold:flip && i===2 ? "staff":"sword", tint:i%2 ? "#80422d":"#624831" }));
  const mounted = K.times(5,i=>F.rider(502+(i-2)*33,276+(i%2)*3,
    {scale, gait:"stand", hat:i===2 ? "cap":"bun", tint:i===2 ? "#9a4037":"#445c60",
      horseTint:["#57402b","#865536","#ac7147","#4d392f","#79412f"][i]}));
  const roof = (x,y,w,tint="#80543d")=>K.group(
    K.wall(x-w/2,y-w*.52,w,w*.52,{stuff:"timber"}),K.roof(x-w*.61,y-w*.52,w*1.22,w*.34,{style:"hip",tint}),
    K.door(x-w*.1,y-w*.32,w*.2,w*.32));
  const paintedTrees = (xs,y,size)=>xs.map((x,i)=>F.tree(x,y+Math.sin(i)*6,{h:size+(i%4)*4,seed:111+i,tint:["#717c45","#a27640","#5b704b"][i%3]}));
  const pond = K.rough(K.ring(370,843,134,75),{amp:5});
  const townRiver = curve([[782,911],[944,883],[1049,893],[1135,909],[1271,895],[1390,908]]);
  const longRoad = [anchors.wall,[136,687],[181,697],anchors.long,[308,658],[374,624]];
  const wall = [[795,95],[870,92],[938,119],[1015,96],[1142,121],[1214,108],[1281,81],[1373,103]];
  const scene = K.group(
    mountains,
    K.shape([...scarp,...base],"foundation","#b2a482"),
    K.hachures(scarp,{length:21,gap:4,weight:.7}), K.line(scarp,1.5),
    [river,townRiver].map(r=>K.shape(K.ribbon(r,r===river?23:45,36),"water","#87afb4","wave")),
    K.shape(K.ribbon(curve(road),12,16),"interior","#d0ac72"),
    K.skyline(171,260,90,{low:9,high:16}), [184,217,248].map((x,i)=>roof(x,273,24,i===1?"#8a482d":"#67564c")),
    men(3,380,272,false), mounted, men(4,621,268,true),
    paintedTrees([263,308,356,454,475,515,539,565,646,669,717,730],386,34),
    paintedTrees([41,56,87,103],368,29),
    changes.map(([x,y])=>K.group(K.line([[x,y],[x,y-12]],2),K.shape([[x,y-12],[x+10,y-9],[x,y-5]],"roof","#994531"))),
    F.rider(1144,203,{scale:.87,gait:"gallop",hat:"cap",tint:"#8e433b"}),
    K.shape(K.rough(K.ring(370,846,61,29),{amp:3}),"foundation","#b5b47c","diagonal"),
    F.boat(278,848,{scale:1.1}), paintedTrees([336,355,383,406],838,17),
    paintedTrees([411,437,473,493,517],606,36),roof(571,619,52),
    K.times(5,i=>roof(125+i*46,651-Math.max(0,i-2)*10,25,i%2?"#9a4037":"#67564c")),
    F.person(260,667,{scale:1.3,pose:"walk",tint:"#374e64"}),F.person(238,670,{scale:1.14,pose:"walk",tint:"#9a4037"}),
    paintedTrees([1295,1310,1326,1347,1367],777,44),
    roof(1217,586,42), F.boat(1246,891,{crew:2,scale:1.2}),
    roof(855,583,34),roof(888,583,22),roof(819,583,22),
    K.line([[796,586],[916,586]],2),
    K.line([[544,756],[580,756],[580,797],[606,797]],1),
    K.line([[654,687],[654,730],[715,730]],1),
    K.line([[1175,561],[1190,561],[1190,540],[1242,540],[1242,561],[1258,561]],1.5),
    K.wall(1062,549,6,100),K.wall(1062,646,44,6),K.wall(1129,646,156,6),K.wall(1279,549,6,100),
    men(4,1014,526,false), F.person(1119,651,{scale:.9,pose:"point"}),
    F.person(1067,667,{pose:"walk"}),F.person(1090,665,{pose:"walk"}),
  );
  const track = (kind,points)=>({kind,points});
  return {
    name:"Roads of Kitai", preview:[0,0,770,475], anchors, scene, passages,
    ...volume(sources,"Selected journeys in I–XXX. The poet’s route shows what his friends expect in II. V and VI confirm his time on Lingzhou and his return. The end of VIII and the later movements follow the Russian translation, AST 2014. No course is plotted for the rumour of Shan’s last journey.",routes),
    note:"Upper right · The Penguin map gives the order of rivers, cities, marshes and the Long Wall. The imperial road is enlarged. The six pennants count the unnamed post stations. The farm follows East Slope on the map. The lake, the haul to the canal, the battle site and the troop positions are schematic. Elsewhere · Separate, unscaled views of Shengdu, Yenling and Chunyu. North is up. The eastern road shows the moment Daiyan looks behind him. His trail continues through the fight. Buildings, dress and street plans are imagined from the scenes.",
    geography:{chart:"land",climate:"none",cartouche:[185,53],compass:[437,87],symbolScale:.65,panels:{x:[770],y:[475]}},
    land:{
      forests:[foliage,wood([[32,326],[85,319],[116,360],[94,403],[41,395]]),
        wood([[1290,704],[1357,684],[1377,710],[1378,793],[1304,792],[1279,758]])],
      rivers:[river, townRiver,
        [[820,180],[889,172],[941,145],[992,140],[1028,177],[1111,184],[1173,154],[1235,125],[1284,128],[1316,163],[1380,178]],
        [[785,278],[867,267],[975,275],[1002,291],[1024,271],[1124,278],[1176,267],[1293,289],[1381,285]],
        [[783,354],[881,345],[908,358],[978,357],[1038,350],[1092,362],...waterway,[1380,349]],
        [[1070,273],[1084,301],[1113,305],[1163,321]],
      ],
      hills:[[[806,58],[899,69],[981,48],[1060,62],[1110,47],[1207,65],[1336,48]],
        [[974,186],[980,206],[1005,217],[1028,224]],[[398,143],[448,151],[491,138]]],
      ridges:[[[793,314],[827,328],[888,335]],[[1082,444],[1124,431],[1163,418]]],
      lakes:[pond,K.rough(K.ring(1046,414,36,17),{amp:2})],
      marshes:[[[978,376],[1015,363],[1045,373],[1039,404],[1006,395],[993,408]],
        [[1221,280],[1249,263],[1293,272],[1298,286],[1265,294]]],
      deserts:[[[805,165],[856,148],[916,162],[898,212],[920,248],[859,252],[818,225]]],
      roads:[track("track",road),track("highway",express),track("highway",[anchors.xinan,[1012,211],anchors.little,anchors.relay]),track("canal",north),
        track("wall",wall),track("street",longRoad),track("wall",[[78,546],anchors.wall,[103,884]]),
        track("wall",[[142,884],[139,785],[273,760],[413,757],[482,792],[518,870],[480,914]]),
        track("lane",[anchors.dinner,anchors.door,anchors.lamp]),track("lane",[anchors.alley,[978,661],anchors.lane,[1074,682],[1277,676]]),
        track("street",[[799,539],[1017,534],anchors.street,[1369,519]])],
      blocks:[{kind:"civic",points:[[526,670],[654,672],[730,728],[717,848],[579,832],[540,790]]},
        {kind:"district",points:[[805,635],[903,626],[918,683],[886,731],[815,738]]},
        {kind:"district",points:[[940,714],[1018,719],[1032,794],[950,810]]}],
    },
    places:{settlements,titles:{
      "The Twelve Peaks":[620,34,0,17,"range"], "Gibbons on the slopes":[489,209,-4,13,"plain"],
      "Three behind":[395,238,0,14,"warning"],"Four ahead":[623,238,0,14,"warning"],
      "The river beyond the woods":[392,444,0,15,"river"],"Xiaolu Empire":[1106,34,0,19,"polity"],
      "Long Wall":[1170,95,-5,15,"plain"],"Golden River":[1090,174,4,13,"river"],
      "Erighaya":[847,146,0,16,"warning"],"Kislik":[857,229,0,16,"desert"],"Wai River":[1092,287,2,14,"river"],"Kitai":[1214,429,0,24,"polity"],
      "Great River valley":[892,371,0,13,"river"],"Yenling · Peony Festival":[212,530,0,20,"region"],
      "Flower stalls":[228,592,0,16,"plain"],"Ten cash at the gate":[334,788,0,15,"plain"],
      "At Xi Wengao’s":[619,531,0,17,"plain"],"The search in Chunyu":[938,842,0,18,"region"],
      "Soldiers":[928,510,0,15,"warning"],"Barracks":[859,603,0,16,"plain"],
    },regions:{
      "Between the outlaws":[303,119,388,293],"Shengdu and the inquiry":[9,10,751,452],
      "Northern and central Kitai":[780,10,610,452],"The Peony Festival":[9,485,751,464],"Chunyu at night":[780,485,610,464],
    }},
  };
}

// Put the two sons who left home next to one another. The open gate
// between the families is a moment of shelter, never a line of descent.
function families() {
  const sources = [roc,letter,cast,festival,yenling,garden,xi,translated];
  const houses = [], bands = [], nodes = [], unions = [], edges = [];
  function band(id,name,label,color,left,right,top,bottom) {
    houses.push({id,name,color});
    bands.push({id,label,kind:"house",left,right,top,bottom,tint:color});
  }
  const green = "#326764", red = "#914734", blue = "#405980", gold = "#8e652e", plum = "#784666";
  band("ren","Ren","Ren · Shengdu",green,24,565,85,298);
  band("shao","Shao","Shao · Chunyu",red,835,1376,85,298);
  band("lu","Lu","Lu · Two sentences",plum,24,659,314,527);
  band("lin","Lin","Lin · A daughter learns",green,669,925,314,527);
  band("qi","Qi","Qi · The sixth degree",blue,935,1376,314,527);
  band("throne","Imperial line","The Dragon Throne",gold,24,369,543,780);
  band("hang","Hang","Hang · Tutor and minister",blue,381,692,543,780);
  band("kai","Kai","Kai · Flowers and Rocks",red,704,1025,543,780);
  band("sima","Sima","Gongzhu",green,1036,1376,543,780);
  band("zhao","Zhao","Zhao · Before the marsh",plum,24,435,796,936);
  band("xiaolu","Xiaolu","Xiaolu · At court",gold,447,749,796,936);
  band("altai","Altai","Altai · War leadership",green,761,1063,796,936);
  band("jeni","Jeni","Jeni · Brothers",blue,1075,1376,796,936);

  const list = (section,note)=>evidence("Principal Characters · "+section,note,2);
  const spring = (part,note)=>evidence("II · "+part,note,4);
  const autumn = (part,note)=>evidence("IV · "+part,note,5);
  const person = (house,id,name,epithet,x,y,w,proof,more={}) => {
    const solid = ["daiyan","missing"].includes(id);
    nodes.push({id,name,epithet,house,at:[x,y],w,h:56,size:w>=150?16:14,
      major:solid||["yuan","watchman","shan","chen","wenzong","kai","dejin"].includes(id),solid,...proof,...more});
  };
  const node = id => nodes.find(n=>n.id===id);
  const follow = (id,scene,note) => {
    const n=node(id);
    n.refs.push(7);
    n.locator+=" and "+scene+" · AST 2014";
    n.note+=" "+note;
  };
  const tie = (from,to,kind,note,more={})=>edges.push({from,to,kind,note,...more});
  const child = (parent,kid,note,more)=>tie(parent,kid,"parent",note,more);
  const pair = (a,b,children,note,kind="marriage")=>{
    const [x,y] = node(a).at, [u,v] = node(b).at;
    unions.push({id:a+"-"+b,partners:[a,b],children,kind,at:[(x+u)/2,(y+v)/2],note});
  };

  person("ren","wang","Wang Fuyin","Sub-prefect",116,154,150,evidence("I · Roc PDF 16–19 and VIII · the letter",
    "Wang can decide whether to hire the clerk’s elder son. He takes the younger on the road instead. By the time Ren Yuan writes, Wang has moved to Jingxian and still feels a debt to Daiyan.",0,1));
  person("ren","yuan","Ren Yuan","Clerk in Shengdu",295,154,150,evidence("I · Roc PDF 16–20 and VIII · the innkeeper’s delivery",
    "Ren Yuan would like his younger son to start as a runner and perhaps become a clerk. Wang needs a bowman immediately. Later he suggests an inn where the father might reach his son.",0,1));
  person("ren","renmother","Daiyan’s mother","Packs for the ride",466,154,154,evidence("I · Roc PDF 19–20 and VIII · news from home",
    "His mother already knows about the bow when Daiyan hurries home. She packs a change of his father’s clothing. Later Ren Yuan writes that news from the boy would ease her heart.",0,1));
  person("ren","tzu","Ren Tzu","Elder son",116,252,150,evidence("I · Roc PDF 8, 16 and VIII · news from home",
    "Daiyan hides his bow from the brother who might claim it by seniority. Tzu is away training with Sheriff Lao during the inquiry. Their father says Wang helped secure him a post as a guard.",0,1));
  person("ren","daiyan","Ren Daiyan","Younger son",295,252,150,evidence("I · Roc PDF 29 and VIII · after the signature",
    "Daiyan hopes his parents think him dead in the forest. His father’s restraint in the letter hurts.",0,1),
    {aliases:["Little Dai"]});
  person("ren","tuan","Tuan Lung","Teacher Tuan",466,252,154,cite("6, 8, 19","Tuan founded an academy after failing twice in the capital. He gives his pupil a bow and instructions for making arrows, explaining the gift to his parents as a help to his studies."));
  for (const parent of ["yuan","renmother"]) {
    child(parent,"tzu","I · Roc PDF 8, 16 and VIII · the family news. Tzu is the elder of the two sons. His training may lead to a post alongside his father.");
    child(parent,"daiyan","I · Roc PDF 11, 19–21. Both parents hope for a scholar. Father and mother each know more about Daiyan’s practice than he believes.");
  }
  tie("wang","tzu","bond","VIII · The letter credits Wang with helping Ren Tzu become a guard before leaving Shengdu.",{label:"Secures a post"});
  tie("tuan","daiyan","bond","I · Roc PDF 8. Teacher Tuan hands Daiyan the bow in private after school.",{label:"Gives the bow"});

  person("shao","watchman","Bian’s father","Teacher, then guard",1015,154,172,atInn("Bian on the mine",
    "Bian says soldiers branded her father in the square and he lost his teaching post when her brother fled. He now keeps watch at a mine."));
  person("shao","shaomother","Bian’s mother","Died before the visit",1213,154,169,atInn("Pan in the lane and Bian on her hair",
    "Pan says his mother is dead. According to his sister, her mother’s people came from the west. The family guesses Sardia. Bian reports what others told her about their hair."));
  person("shao","missing","Absent brother","Fled forced labour",937,252,165,atInn("the men sent to collect him",
    "Recruited for Flowers and Rocks, he broke a man’s arm and fled to the forest. Daiyan doubts that he knows this man. Bian says her brother wanted her to be a singing girl."));
  person("shao","bian","Shao Bian","Pan’s elder sister",1114,252,156,atInn("the room and the street",
    "Bian leads the fugitives inside and deals with the soldiers. Some men she talks to in the market give her tea or rice to help feed her family."));
  person("shao","pan","Shao Pan","Opens the gate",1281,252,150,atInn("after the soldiers leave",
    "Pan hears a threat when Bian tells the soldiers how to treat him if they find him. Ziji thinks she has given them an excuse for Pan being out. Her intention remains open."));
  for (const kid of ["missing","bian","pan"]) child("watchman",kid,
    "VIII · The talk in the lane and at home. Pan and Bian explain their father’s absence and what their brother’s flight cost him.");
  for (const kid of ["bian","pan"]) child("shaomother",kid,
    "VIII · Pan tells the men his mother is dead. Bian traces her red hair to her mother’s family.");

  // Route the parents down before turning towards the children. The layout
  // otherwise tries a long diagonal through the neighbouring parent’s card.
  for (const e of edges.filter(e=>e.kind==="parent"))
    e.via = [[node(e.from).at[0],203],[node(e.to).at[0],203]];

  // The poet has two wives in Shan’s account. It does not identify Mah’s mother.
  person("lu","chaowife","Chao’s wife","At the farm",95,383,119,spring("Chen’s answer about his brother",
    "The younger Lu brother’s household includes his wife and six children. They are living on family land by the Great River."));
  person("lu","chao","Lu Chao","Younger brother",252,383,126,spring("the examinations and the New Policies",
    "Chao ranked third the year Chen placed first. He served twice as an envoy to the Xiaolu and spoke against Hang Dejin’s policies. His exile allows him to stay with his family."));
  person("lu","chen","Lu Chen","Poet in exile",489,383,149,evidence("II · Xi awaits his guest, the conversation in the garden and Shan’s room",
    "Xi’s former pupil is under guard on his way to Lingzhou. At the gazebo he recognizes a distant connection to Lin Kuo’s late wife. Later he offers to read Shan’s writing and speaks of returning.",4));
  person("lu","sixkids","Six children","At the farm",172,477,154,spring("the cost of dissent",
    "The narrator counts six children in Chao’s household. Their uncle worries that some winters the family may have little besides chestnuts."),{kind:"lineage"});
  person("lu","firstwife","First wife","Dead",327,477,114,spring("Shan thinks of Chen’s family",
    "Shan knows the poet has outlived his first wife. The passage gives neither her name nor the identity of the son’s mother."));
  person("lu","mah","Lu Mah","Chen’s son",463,477,116,evidence("Principal Characters · Elsewhere in Kitai and II · Shan’s thoughts by the lamp",
    "Shan fears he may have to bring his father’s body north.",2,4));
  person("lu","secondwife","Second wife","Stays with Chao",588,477,120,spring("the night visit and Chen’s plan",
    "Chen says his wife is staying with his brother’s family. It is Shan’s later thought that distinguishes this second wife from the first."));
  pair("chaowife","chao",["sixkids"],"II · Xi remembers the younger brother’s family after hearing where they are now.");
  tie("chao","chen","kin","II · The talk in the gazebo. Brothers who once excelled together in the examinations now face very different terms of banishment.",{label:"Brothers"});
  pair("firstwife","chen",[],"II · Shan’s room. The death of the poet’s first wife precedes the meeting in Yenling.");
  pair("chen","secondwife",[],"II · The garden conversation and the visit after dinner. His second wife stays at the farm while Chen heads south.");
  child("chen","mah","Principal Characters · Elsewhere in Kitai. Lu Mah is named as Chen’s son. II · Shan thinks the son is older than she is.");

  person("lin","linmother","Shan’s mother","Lu’s distant kin",733,383,115,spring("Chen greets Lin Kuo and Shan recalls the tea",
    "Chen calls the dead woman a distant relative. Shan treasures her lapis earrings. Mother and daughter alone had seen Kuo’s less guarded handwriting in letters home."));
  person("lin","kuo","Lin Kuo","Court gentleman",862,383,112,evidence("II · Long Life Temple Road and the conversation in the gazebo",
    "Kuo passed on his third attempt but has no office. He publishes a study of Yenling’s gardens.",3,4));
  person("lin","linson","Shan’s brother","Deceased",733,477,115,spring("after dinner, the education of a daughter",
    "Shan remembers the loss of her brother as the turning point in her education. The account gives no cause of death."));
  person("lin","shan","Lin Shan","Songwriter",862,477,112,evidence("Principal Characters · Elsewhere in Kitai and II · the thought after dinner",
    "Listed as Kuo’s only child, Shan remembers the loss of the brother whose schooling she inherited.",2,4));
  tie("chen","linmother","kin","II · Lu Chen greets the court gentleman. He gives no exact degree or connecting ancestors.",{label:"Distant kin"});
  pair("linmother","kuo",["linson","shan"],"II · In Xi’s garden Chen identifies the late wife. After dinner Shan remembers her brother and the schooling that followed his death.");

  person("qi","lao","Qi Lao","Wai’s father",1006,383,111,spring("Lin Kuo answers Lu Chen",
    "Lin Kuo names his future son-in-law’s father and gives the relationship to the emperor as sixth degree. Xi thinks he has met the father."));
  person("qi","qimother","Wai’s mother","At the tea",1142,383,118,spring("Shan remembers the introductions",
    "Shan sees the familiar disapproval of her education in Wai’s mother. She takes comfort in the fact that a bride in the clan need not serve the household in person."));
  person("qi","aunt","Her aunt","At the tea",1299,383,124,spring("the first meeting over tea",
    "The older relative present with Wai and his mother is the mother’s aunt. Shan remembers both women as part of the occasion."));
  person("qi","wai","Qi Wai","Collector",1074,477,144,evidence("II · the betrothal and the stele, and Principal Characters · Elsewhere in Kitai",
    "Shan’s husband in the list, her intended at the festival, Wai travels in search of steles and bronzes.",4,2));
  child("lao","wai","II · Lin Kuo identifies the son of Qi Lao when Lu Chen asks about the proposed match.");
  child("qimother","wai","II · The remembered tea. Shan recalls the prospective husband seated with his mother.");
  tie("qimother","aunt","kin","II · Wai’s mother and her aunt attend the introductions together.",{label:"Niece and aunt"});
  pair("shan","wai",[],"Principal Characters · Elsewhere in Kitai gives the marriage. II · Lin Kuo tells Chen his daughter and Qi Wai are to wed after the New Year.");

  person("throne","oldking","His father","Earlier policy",113,610,143,autumn("the rites and the Kislik war",
    "Wenzong believes the war was his father’s wish. At court a cleric claims to bring the dead ruler’s approval of the gardens and ceremonial music."));
  person("throne","oldqueen","His mother","Ruled Kitai",280,610,142,autumn("the return to his father’s policies",
    "Wenzong remembers the time his mother governed with disapproval. He presents his own rule as a return to his father’s course."));
  person("throne","wenzong","Wenzong","Emperor of Kitai",198,677,141,evidence("IV · the ivory pavilion and Principal Characters · Associated with the court",
    "The painter on the Dragon Throne takes dynastic continuity seriously. His sons learn the Path and the Cho Master. Two sons appear by name in the character list.",5,2));
  person("throne","chizu","Chizu","Son and heir",113,744,143,list("Associated with the court",
    "The list names Chizu as heir among the emperor’s many sons."));
  person("throne","jen","Zhizeng","Ninth son",280,744,142,list("Associated with the court",
    "Wenzong’s ninth son also goes by Prince Jen."),{aliases:["Prince Jen"]});
  for (const parent of ["oldking","oldqueen"]) child(parent,"wenzong","IV · Wenzong weighs his parents’ contrasting approaches to rule while he considers his own imperial duties.");
  for (const kid of ["chizu","jen"]) child("wenzong",kid,"Principal Characters · Associated with the court. The list gives the two sons different descriptions.");

  person("hang","xi","Xi Wengao","Former minister",460,638,133,evidence("II · Penguin ebook PT45, followed by Xi on his exile",
    "Historian and poet, Xi served the previous emperor as prime minister and briefly served the present one. Now banished to his own home, he recalls courteous debates with his old rival.",6,4));
  person("hang","dejin","Hang Dejin","Prime minister",615,638,135,evidence("II · Xi remembers and IV · Wenzong’s reflections",
    "Former tutor to Wenzong and adviser to two rulers, Hang once exchanged verse with Xi.",4,5));
  person("hang","hsien","Hang Hsien","Dejin’s son",615,739,135,list("Associated with the court",
    "The list names the minister’s son."));
  tie("xi","dejin","bond","II · Xi calls Hang an old rival. Their former courtesy before the last emperor makes the present exile more pointed.",{label:"Old rivals"});
  child("dejin","hsien","Principal Characters · Associated with the court names the minister’s son.");

  person("kai","yulan","Yu-lan","Wife",754,638,85,list("Associated with the court",
    "The character list identifies Yu-lan as the wife of the deputy prime minister. It distinguishes her position from Tan Ming’s."));
  person("kai","kai","Kai Zhen","Deputy minister",864,638,98,evidence("II · Chen’s banishment and IV · the Network",
    "Kai handles banishments and devises the garden’s supply network with Wu Tong.",4,5));
  person("kai","ming","Tan Ming","Concubine",974,638,85,list("Associated with the court",
    "One of Kai Zhen’s concubines. The list names only Tan Ming in that role."));
  person("kai","wu","Wu Tong","Commander",882,739,114,evidence("Principal Characters · Associated with the court and IV · the garden, VIII · the taxes",
    "A eunuch allied to Kai and recently commander in the northwest, Wu also helped devise Flowers and Rocks. The same two undertakings reach Chunyu as a tax and a labour levy.",2,5,1));
  pair("yulan","kai",[],"Principal Characters · Associated with the court. The list identifies Yu-lan as Kai’s wife.");
  pair("kai","ming",[],"Principal Characters · Associated with the court names Tan Ming among his concubines.","liaison");
  tie("kai","wu","bond","IV · Wenzong credits Kai and Wu with devising Flowers and Rocks.",{label:"Garden supply"});
  tie("dejin","kai","bond","IV · Kai uses their discussion of the painting to suggest that the ageing minister can no longer see its details.",{label:"Rival influence",via:[[615,588],[864,588]]});

  // The Sima household is the cost of the garden seen from the village.
  function villager(id,name,role,x,y,scene,note) {
    person("sima",id,name,role,x,y,96,evidence("IX · "+scene+" · AST 2014",note,7),{h:41,size:13});
  }
  villager("pengfather","Her father","A family claim",1150,596,"the family name",
    "He claims descent from a celebrated poet. Peng and her husband doubt the story. No line connects him to that remote ancestor.");
  villager("pengbrother","Her brother","At the lake",1090,646,"the body at the gate",
    "He worked the same fields as Peng’s husband and father. He dies while helping to raise a stone from the lake. The official who brings him back goes on looking for labourers.");
  villager("peng","Sima Peng","Silk earnings",1200,646,"the hidden money",
    "Peng has put aside money from her silk work. She sets out to pay for help for the daughter whose singing she remembers. The character list places her in Gongzhu.");
  villager("husband","Her husband","A farmer",1315,646,"before and after the levy",
    "He too doubts the family’s claim to descent from a poet. Peng remembers him as a changed man after they see their son march north.");
  villager("zhili","Zhi-li","Priestess",1090,700,"the ritual and what follows",
    "The elder daughter survives. The temple where she once sang becomes her home. She serves there and eventually takes vows.");
  villager("younger","A sister","Married north",1200,700,"the younger daughter",
    "Her marriage takes her to a village to the north. She dies delivering her first child, a son. Her sister Zhi-li does not marry.");
  villager("conscribed","A son","Drafted at 17",1315,700,"the road north",
    "The soldiers take the only son north. Peng remembers waiting until the dust settles behind the company. She never sees him again. The narration does not say that he dies.");
  villager("grandson","Her baby","Lived briefly",1200,751,"the child",
    "The younger daughter’s son survives his mother only a short time. The narrator looks ahead from the night of the ritual to a family without surviving grandchildren.");
  for (const id of ["peng","zhili"]) {
    node(id).refs.push(2);
    node(id).locator += " and Principal Characters · Elsewhere in Kitai";
  }
  child("pengfather","pengbrother","IX · Peng recalls the three men who farmed together before one died at the lake.");
  child("pengfather","peng","IX · Her father’s story of descent opens her chapter.");
  pair("peng","husband",["zhili","younger","conscribed"],"IX · Peng remembers the common fields. After the ritual the narrator gives the different futures of the three children.");
  unions.find(u=>u.id==="peng-husband").busY=673;
  child("younger","grandson","IX · The first birth costs the younger daughter her life. Her son lives only a short time.");

  person("zhao","dead","One sister","Deceased",93,875,112,evidence("III · Ziji remembers home",
    "One of the two sisters who teased the young Ziji has died. He fears attracting her ghost if he thinks ill of her.",4));
  person("zhao","ziji","Zhao Ziji","Officer",229,875,115,evidence("III · opening march and VIII · Chunyu",
    "His sisters’ mockery makes distant service attractive. In Chunyu the officer hides from troops.",4,1));
  person("zhao","married","Other sister","Married",365,875,112,evidence("III · the second sister",
    "Ziji has heard of his sister’s unhappiness with her husband and mother-in-law. His memory of childhood still gets in the way of sympathy.",4));
  for (const sister of ["dead","married"]) tie("ziji",sister,"kin","III · Marching north, Ziji remembers his two sisters and the taunting nickname that he feared would follow him.");
  for (const [house,a,b,label,proof] of [
    ["xiaolu",["tekuan","Te-kuan","Emperor"],["yaokan","Yao-kan","Adviser"],"Cousins","Te-kuan’s cousin serves as his principal adviser, bringing a relative into the business of rule."],
    ["altai",["wanyen","Wan’yen","War-leader"],["baiji","Bai’ji","Brother"],"Brothers","Wan’yen leads the Altai in war. The list gives the title of kaghan to Yan’po. It establishes a brother for the war-leader without connecting either man by blood to the kaghan."],
    ["jeni",["opang","O-Pang","Kaghan"],["oyan","O-Yan","Youngest brother"],"Brothers","The Jeni ruler and his youngest brother appear together. The description leaves any other brothers unnamed."],
  ]) {
    const {left} = bands.find(b=>b.id===house);
    person(house,...a,left+76,875,121,list("On the steppe",proof));
    person(house,...b,left+226,875,121,list("On the steppe",label==="Cousins"?
      "Yao-kan has two ties to Te-kuan in the list, kinship and a place at his side in council.":
      house==="altai"?"Bai’ji is Wan’yen’s brother.":"The family description gives O-Yan’s position among the brothers without designating him as an heir."));
    tie(a[0],b[0],"kin","Principal Characters · On the steppe. "+proof,{label});
  }
  person("qi","steward","Wai’s steward","His lover",1268,477,150,
    evidence("XXIV · the wait before the storehouse, AST 2014","Wai thinks of the man who oversaw the household and shared his life. He hopes he has reached safety in the south. Wai’s last thoughts preserve both this attachment and his worry for Shan.",7));
  pair("wai","steward",[],"XXIV · While he waits for the riders, Wai remembers his steward as his lover.","liaison");
  tie("daiyan","shan","liaison","XVI · Xinan, and XXV · East Slope, AST 2014. The commander and the poet become lovers. The account of her later departure in XXX never names her companion.",{
    via:[[295,306],[664,306],[664,535],[862,535]],label:"In Xinan",
  });
  person("kai","kaidaughter","Daughter","Offered lessons",755,739,87,
    evidence("V · Kai and Yu-lan after the garden audience, AST 2014","Yu-lan recalls that Shan offered to teach their daughter to write verse. For Yu-lan it is one more reason to condemn Shan.",7));
  unions.find(u=>u.id==="yulan-kai").children=["kaidaughter"];
  follow("daiyan","XII · the message home and XXX · the prison","When Wang takes his guards to Hanjin, Daiyan writes home. In the cell his last thought before taking the cup is of his father.");
  follow("shan","XVI · Xinan and XXX · the carriage","Her lover tells her of leaving home. Her last travelling companion goes unnamed. A rumour sends them west.");
  follow("kuo","V · the cancelled order and XXIII · winter","Shan helps clear his name after the visit. During the siege cold and illness take him before the New Year.");
  follow("wai","XXIV · the storehouse and XXVII · the letter","He dies defending the collection. A letter reports the identification of his body and those of his parents.");
  follow("mah","V · Lingzhou, XIII · the embassy and XXVII · the grave","Mah survives exile with his father and accompanies his uncle north to the Altai. At East Slope it is Chen who watches his son’s burial.");
  follow("dejin","XII · tea with Hsien and XXII · burial","Opposing the alliance costs his son immediate succession. Altai riders later reach his home. The valley becomes his burial place.");
  follow("hsien","XXVIII · the new government and XXX · the shrines","His father had him placed in Shantong. Here he becomes prime minister to Zhizeng. At later shrines people spit on his image and hold him responsible for the commander’s death.");
  follow("jen","XXIV · the grove and XXVIII · the new court","Sent to the Altai as a hostage, he reaches the grove with his rescuers. By the time Hsien recalls his arrival in Shantong the ninth son is the emperor.");
  follow("chizu","XXVIII · Zhizeng at court","The new emperor asks after his brother and father in captivity. The new court has taken shape in the south without the original heir.");
  follow("yulan","VI · the confession","The would-be killer of Shan gives Yu-lan’s name before dying. She takes her own life before the officials can arrest her.");
  follow("kai","VI · the departure and XXVIII · Hsien remembers","Kai loses rank and leaves the city. Hsien later looks back on Kai’s appointment as prime minister before the fall of Hanjin as part of Dejin’s design.");
  follow("ziji","III · the bowman and XII · the stream","He volunteers the nickname to Daiyan as he joins the outlaws. Back in official service the two men stage a shooting in the garden.");
  follow("yaokan","VII · the forced dance","The adviser warns that killing Wan’yen could start a war among the assembled tribes. The narrative looks ahead to the deaths of both cousins.");
  follow("baiji","X · the broken oath and XXI · the brothers","The younger brother argues that an oath to the Xiaolu has no force once the Altai cease to acknowledge their superiority. He later persuades the kaghan to accept an imperial title.");
  follow("oyan","X · the night sentry","An Altai archer makes a noise to turn O-Yan’s head. The youngest brother dies on watch before the larger attack.");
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
  const scene = K.place(gate,700,226,{scale:.56});
  const words = (x,y,text,size=16,italic=true)=>({text,at:[x,y],size,italic});
  const vignettes = [{
    name:"Pan at the gate", ...atInn("Pan offers shelter","Pan takes Daiyan and Ziji into the yard. The fence, gate and figures are a sketch of that meeting."),
    marks:[
      ...scene.structures.map(s=>({path:outline(s.points)+"Z",fill:s.tint?"pen":"card",stroke:"pen",weight:1.1})),
      ...scene.lines.map(s=>({path:outline(s.points),stroke:"pen",weight:s.weight})),
      words(700,121,"Two absent sons",24,false),
      words(700,254,"Pan lets one in.",18),words(700,277,"Daiyan asks about the other.",15),
    ],
  },{
    name:"Xi at home", ...spring("exile in Yenling","Xi keeps his own house and garden while other opponents of Hang are sent much farther away."),
    marks:[words(459,717,"Xi keeps",15),words(459,736,"his garden",15),words(459,755,"in exile.",15)],
  }];
  const tour = (name,ids,refs,note)=>({name,stops:ids.map(id=>node(id).name),refs,note});
  const routes = [
    tour("Ren Yuan’s letter",["wang","tzu","yuan","renmother","daiyan"],[0,1],
      "I · Roc PDF 16–21. VIII · The letter. Wang helps Tzu secure a post and suggests the inn. Yuan reports his wife’s health and asks the younger son for news. The time in transit is unknown."),
    tour("Bian’s account",["bian","missing","watchman","pan","ziji"],[1],
      "VIII · At the window. Bian recounts the price her father paid for her brother’s flight. With him away at night, Pan answers to Bian. Ziji hears a possible cover story in what she tells the patrol."),
    tour("A bow and a vacancy",["tuan","daiyan","tzu","yuan","wang"],[0],
      "I · Roc PDF 8, 16–20. Daiyan conceals Tuan’s gift from Tzu. His brother’s absence with the sheriff leaves a vacancy. Ren Yuan’s hoped-for clerk becomes Wang’s fourth bowman."),
    tour("Who learns to write?",["linson","kuo","shan","wai","qimother"],[3,4,2],
      "II · Festival and tea. A son’s death changes who receives Kuo’s teaching. Shan now needs a husband who accepts it. Wai interests her despite the familiar reserve of his mother. The list gives the marriage."),
    tour("A family divided by exile",["dejin","chao","sixkids","secondwife","chen","mah"],[4,2],
      "II · The garden and the lamp. Chao opposed Hang. Exile leaves him with the children and his brother’s wife on family land. Chen faces the island. Shan expects a son to go too. The list names Mah."),
    tour("Two generations at court",["oldking","xi","dejin","wenzong","kai","wu"],[6,4,5],
      "II · Xi’s tea and IV · the pavilion. Xi served two rulers. His old rival taught the younger one. Wenzong now prizes the garden that Kai and Wu have made possible."),
    tour("What the throne passes on",["oldking","oldqueen","wenzong","chizu","jen"],[5,2],
      "IV · The rites. Wenzong prefers his father’s policies to his mother’s. The character list identifies an heir and a ninth son. This order compares their positions without predicting who will reign."),
    tour("The minister’s son",["dejin","kai","hsien","jen","daiyan"],[7],
      "XII · Tea. XXVIII · The southern court. XXX · The cell. Dejin blocks the succession he and Hsien had hoped for. Kai takes office first. Already in the south when Zhizeng arrives, Hsien becomes his minister and must decide how to deal with the commander."),
    tour("The ninth son",["wenzong","chizu","jen","daiyan","shan","hsien"],[2,7],
      "Character list and XXIV · Bamboo. XXVIII · Shantong. Wenzong has a designated heir. A younger son goes to the enemy as a hostage. Daiyan helps bring him to the grove where Shan kneels. Hsien will serve him as emperor."),
    tour("The shared collection",["kuo","shan","daiyan","wai","steward","qimother","lao","chen"],[4,7],
      "II · Tea. XVI · Xinan. XXIV · The store. XXVII · The altar. Marriage grows out of a delight in collecting. Each spouse forms another attachment. After receiving word of the deaths of Wai and his parents, Shan makes a place for him at the Lu estate."),
    tour("No surviving grandchild",["pengfather","pengbrother","peng","husband","conscribed","zhili","younger","grandson"],[7],
      "IX · From Peng’s father’s claim about an ancestor to her last view of her son. The fields lose a worker to the stone. One child enters the temple, a second dies in childbirth and a third goes north with the army."),
    tour("The cost of a dance",["opang","tekuan","wanyen","yaokan","baiji","oyan"],[2,7],
      "VII · Black River and X · the sentries. After O-Pang dances, Te-kuan demands the same of the Altai war-leader. His cousin persuades him to stop short of killing Wan’yen. An oath loses its force and O-Pang’s youngest brother dies on watch."),
    tour("Who comes home?",["chen","mah","chao","shan","wai"],[4,7],
      "II · Shan’s expectation. VI · Return from Lingzhou. XIII · Embassy. XXVII · East Slope. Mah survives the place where Shan feared his father might die. He serves his uncle in the north. On the estate Chen buries his son and Shan mourns Wai."),
    tour("The sixth degree",["chen","kuo","lao","wai","shan"],[4,2],
      "II · The question in the gazebo. Chen asks about the match. Kuo names the father and explains the family’s distance from the throne. Wai and Shan can marry without the permission required within five degrees."),
  ];
  return {
    name:"Two sons in the woods",
    ...volume(sources,"Titles on the cards follow the character list at first appearance. The routes trace changes of office, the southern succession and the deaths at Hanjin. Later chapters follow the AST 2014 translation. No child is assigned to an unspecified mother. The identity of Shan’s last companion is open.",routes),
    note:"The solid cards mark the two sons who left. Only Daiyan is at Pan’s gate with Ziji. Below them, a death changes the course of Shan’s education. Her mother’s distant kinship with Lu Chen leads back to the gazebo where he asks about her future. The court row follows Wenzong’s memory of his parents. The bottom row compares siblings and cousins. The gate is imagined.",
    geography:{chart:"genealogy",cartouche:[700,44],subtitle:"What the children inherit",houses,bands,nodes,unions,edges,vignettes},
    places:{regions:regions(bands)},
  };
}
