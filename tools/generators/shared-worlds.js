// node tools/generators/shared-worlds.js [data/shared-worlds-VIEW]
// Each board has its own book. Reprints are witnesses to the same story.
// New sample URLs stay local so the boards also build before registration.
const path = require("node:path");
const { ring, times, round, turned } = require("../kit/shapes");
const { writeSheet } = require("../kit/write");
const plates = require("../../data/plates/worldbooks.json");
const works = require("../../data/works/worldbooks.json");

const group = "shared-worlds";
const sample = key => "https://samples.overdrive.com/?crid=" + key + "&.epub-sample.overdrive.com";
const sources = {
  "the-private-life-of-elder-things": "https://read.amazon.com/kp/embed?asin=B01LJY091U",
  "written-in-stars": "https://read.amazon.com/kp/embed?asin=B0DM1V12CD",
  "web-of-ruin": "https://read.amazon.com/kp/embed?asin=B0CN7FJDWD",
  "the-bloody-deluge": "https://samples.overdrive.com/bloody-deluge?.epub-sample.overdrive.com",
  "even-in-the-cannons-mouth": sample("d90dab0b-404f-4917-8cbb-c796a60fe01a"),
  "redemptions-blade": sample("71b10a08-e97e-404e-8dbf-4a305c3f28cf"),
  "belts-and-bracers": sample("a07bad82-4ea6-455c-8cc0-2ffe41f2b29b"),
  "raised-in-darkness": sample("3583493b-2ab6-4b7a-b70f-56e9d2e5a752"),
  "day-of-ascension": sample("d20012d6-2c29-4880-ac3b-23432ce7b565"),
  "the-long-and-hungry-road": sample("2b0d0a2e-c5f4-43f0-acbe-0b26ced88f11"),
  "on-the-shoulders-of-giants": sample("321924dc-78ab-4aa9-8725-1ee06238aaa5"),
  "starseers-ruin": sample("8918a30f-aa0d-4f66-92d1-1bad0e335a51"),
};

function board(work, suffix, name, subtitle, cartouche, note, limits, spec, ...prior) {
  const id = suffix ? group + "-" + suffix : group;
  const dir = process.argv[2] || path.join(__dirname, "../../data", id);
  if (path.basename(dir) !== id) return;
  const { title, author } = works.find(w => w.id === work);
  const urls = [sources[work], ...prior.map(n => plates[work].sources[n - 1][1])].filter(Boolean);
  const { bytes, limit } = writeSheet(dir, {
    id, name, title, author, category: "Science fiction", companion: group,
    preview: [0, 0, 1400, 960], note, sources: urls,
    geography: { chart: "diagram", archetype: "board", cartouche, subtitle, spec },
    books: [{ title, limits, sources: urls, routes: [] }],
  });
  if (bytes >= limit) throw Error(id + " exceeds the diagram budget");
  console.log(id, bytes, "/", limit);
}

const cite = (id, name, locator, note, ...refs) => ({ id, name, locator, note, refs: refs.length ? refs : [0] });
const text = (x, y, text, size = 28, tint = "ink", style = "label", anchor) =>
  ({ mark: "text", at: [x, y], text, size, tint, style, anchor });
const head = (x, y, words, tint) => text(x, y, words, 19, tint, "heading");
const gloss = (x, y, words, tint) => text(x, y, words, 24, tint, "caption");
const rule = (points, tint = "ink", weight = 2, line) => ({ mark: "rule", points, tint, weight, line });
const form = (path, tint, weight = 3, fill, claim, line) => ({ mark: "shape", path, tint, weight, fill, line, ...claim });
const dot = (x, y, r, shape, tint, claim) => ({ mark: "dot", at: [x,y], r, shape, tint, ...claim });
const line = pts => "M" + pts.map(p => p.map(round).join(" ")).join("L");
const oval = (x, y, rx, ry = rx) => line(ring(x, y, rx, ry, 48)) + "Z";
const label = (x, y, w, h, title, tint, claim, size = 28, shape = "plain") =>
  ({ mark: "card", box: [x-w/2,y-h/2,w,h], title, size, tint, shape, ...claim });
const arrow = (from, to, tint, claim, line = "solid", weight = 4, via) =>
  ({ mark: "link", from, to, tint, line, weight, arrow: "end", via, bend: via ? "arc" : "straight", ...claim });

// The two snarls recur at different scales. The second muzzle fits in a pair of arms.
function care() {
  const titles = require("../../research/tchaikovsky/shared-worlds.json").contents.feast;
  const wolf = "M-114 73L-81 10L-111 16L-76 -25L-98 -34L-68 -48L-84 -134L-23 -90L24 -96L63 -138L55 -62L74 -38L134 -12L121 9L82 15L112 35L89 52L49 46L26 96L5 79L-31 132L-39 94L-101 122L-77 68Z";
  const eye = "M-53 -105L-37 -67L-63 -68ZM19 -42L54 -35L35 -26ZM118 -15L111 2M82 15L52 14L89 40M-59 32L-29 66L-6 30M-70 65L-36 84";
  const spec = [
    { mark: "band", box: [42, 651, 403, 48], tint: "teal" },
    head(899, 83, "Care · story seven", "teal"),
    text(899, 153, "The son hears the same snarl", 44),
    head(666, 248, "Kitchen · age seven", "red"), head(1131, 248, "Stairs · now", "teal"),
    rule([[895,227],[895,721]], "gold", 1.6),
    { ...form(wolf, "red", 4, "red", cite("snarl", "The child cowers", "Care · kitchen memory",
      "Steve remembers his father turning into a wolf. The children cower at their mother’s feet as his jaws snap.", 1)), at:[657,458], scale:1.25 },
    { ...form(eye, "red", 3), at:[657,458], scale:1.25 },
    { ...form(wolf, "teal", 4, "teal", cite("weakness", "The wolf flinches", "Care · foot of the stairs",
      "Steve can see the ribs and the gaps between teeth. His father flinches, sniffs and recognises him.", 1)), at:[1130,438], scale:0.77, flip:true },
    { ...form(eye, "teal", 3), at:[1130,438], scale:0.77, flip:true },
    form("M955 447Q1020 570 1120 568L1170 552Q1186 571 1140 592Q1026 644 955 498ZM1314 441Q1266 539 1215 556Q1180 569 1168 591Q1217 617 1314 494Z",
      "teal", 4, "teal", cite("arms", "The son lifts his father", "Care · closing exchange",
        "Steve masters his impulse to snarl back. He gathers his father up to carry him upstairs.", 1)),
    text(666,677,"The child shrinks back",34,"red"), text(1131,677,"The man lifts him",36,"teal"),
    gloss(666,718,"He fears those jaws."), gloss(1131,718,"He sees the exposed ribs."),
    label(899,833,640,74,"A chairlift is still a promise","teal",
      cite("chairlift","The promised chairlift","Care · Steve’s last words","Steve promises to have a chairlift fitted. The story ends before any installation.",1),31,"round"),
    head(86,239,"List"), head(174,239,"Story"), rule([[47,255],[444,255]],"gold"),
    rule([[462,46],[462,914]],"gold"), text(86,290,"1",21), gloss(322,290,"Introduction"),
  ];
  titles.forEach((name, i) => {
    const y=345+i*55, tint=i===6 ? "teal" : "ink";
    const alias = i===9 ? "The Sun in the Morning" : "";
    const note = i===9 ? "NewCon’s description calls the final Apt story The Sun in the Morning. The contents use The Sun of the Morning." :
      i===6 ? "The introduction makes Care eighth in the list. The two scenes here follow the author’s reprint." :
      i===8 ? "The villagers debate the wisdom of accepting a predator as protector. Their lost kin weigh against the offer." :
      i===0 ? "The title story opens the fiction after the introduction." :
      "Story " + (i+1) + " follows " + titles[i-1] + " in NewCon’s contents.";
    spec.push(text(86,y+7,String(i+2),22,tint),text(174,y+7,String(i+1),22,tint),
      label(325,y,237,47,name,tint,cite("story-"+(i+1),alias || name,"NewCon · contents "+(i+2) +
        (i===8 ? " · The God Shark, leadership debate" : ""),note,0,...(i===8 ? [2] : i===6 ? [1] : [])),i===6 ? 30 : 19));
  });
  spec.push(text(86,900,"12",21),gloss(322,900,"Author note"));
  board("feast-and-famine", "", "The wolf on the stairs", "Imaginings 6 · NewCon Press", [239,121],
    "The left columns count every item and then stories alone. Open Care at the seventh story. Compare the father’s teeth in the kitchen memory with the son’s arms at the stairs.",
    "The contents follow NewCon. Care and The God Shark follow the author’s reprints, whose wording may differ from the 2013 collection.",spec,1,2,3);
}

function deluge() {
  const spec = [
    head(263,135,"Former student", "teal"),head(1137,135,"Former tutor","red"),
    label(262,262,392,88,"Katy Lewkowitz","teal",cite("katy","Katy drives","Chapter 1 · Amidst the Bones, opening",
      "Katy has driven for two days and half a night. Her exhaustion makes the abandoned cars hard to avoid."),38,"round"),
    label(1138,262,392,88,"Emil Weber","red",cite("emil","Emil argues","Chapter 1 · argument about diesel",
      "Emil challenges Katy’s assumption that the other vehicles are empty. His familiar voice reminds her of her old tutor."),38,"round"),
    arrow("emil","katy","red",cite("teacher","Emil taught Katy","Chapter 1 · Katy settles back in the driver’s seat",
      "Katy remembers the days when Emil was her tutor. Then his careful speech never wore on her.")),
    text(700,237,"Taught",29,"red"),
    label(267,405,383,60,"Rest before driving","teal",cite("sleep","Katy wants to stop","Chapter 1 · outskirts of Wrocław",
      "The van runs out of fuel outside Wrocław. Katy insists she must sleep before she can drive safely."),31),
    gloss(267,460,"She fears a crash."),
    label(1133,405,392,60,"Siphon more diesel","red",cite("fuel","Emil offers to look","Chapter 1 · the other vehicles",
      "Emil offers to look for diesel while Katy sleeps. The offer alone tells us nothing about what he finds."),31),
    gloss(1133,460,"He fears pursuit."),
    form(oval(700,455,135)+oval(700,455,118)+oval(700,455,38)+
      "M587 422L667 435M582 454L666 469M733 435L813 422M734 469L818 454M681 489L673 569M719 489L727 569","teal",5,
      undefined,cite("wheel","Who has the wheel?","Chapter 1 · opening and recollection of Forst",
        "The pair have fled the executions at Forst. Katy drives while Emil speaks from the back. His objections have to contend with the driver’s limits.")),
    gloss(700,624,"Out of fuel at dusk"),
    arrow([182,650],[1218,650],"teal",cite("guide","Katy tries to protect Emil","Author’s synopsis · The Bloody Deluge",
      "Tchaikovsky describes Katy guiding her former mentor towards safety in Poland. The two arrows show who helps whom.",1),"dashed",6),
    text(341,612,"Tries to protect",32,"teal"),
    label(1112,557,427,73,"A threat to hang Emil","red",cite("threat","An unplaced threat","Journal of the Plague Year · PT308",
      "The travellers report a threat to hang Emil. Its location remains uncertain.",2),26,"page"),
    rule([[181,689],[181,727],[682,727],[700,745],[718,727],[1219,727],[1219,689]],"gold",4),
    label(700,792,581,75,"Together at the abbot’s table","ink",cite("table","A shared table","Journal of the Plague Year · PT321–322",
      "At Jasna Góra the abbot addresses Doctor Weber. Katy and Emil sit together at the table.",3,4),38),
    label(700,879,760,58,"SFBook’s separate rescue trip remains open","ink",
      cite("return","A second crossing?","SFBook · Journal of the Plague Year, Katy’s return",
        "The review describes a return to Poland to rescue Emil. The van scene and the two passages at the monastery leave that extra journey unconfirmed.",5,0,3,4),24,"page"),
  ];
  board("the-bloody-deluge","deluge","Who leads whom?", "The stranded van · chapter 1", [700,115],
    "Follow the arrows from teacher to student, then from driver to passenger. The dashed arrow gives Katy’s aim in the author’s synopsis. The bracket joins two people at the same table.",
    "Chapter 1 follows the standalone OverDrive sample. The threat and monastery meal follow passage checks in Journal of the Plague Year. Neither establishes a separate rescue trip.",spec,4,2,5,6,7);
}


// A hinge separates order on the page from order of events.
function belts() {
  const spec = [
    form("M56 70Q340 17 682 86V872Q344 819 56 874ZM718 86Q1060 17 1344 70V874Q1064 819 718 872Z","gold",3,"paper"),
    rule([[700,83],[700,882]],"gold",5),head(96,243,"List"),head(196,243,"Tale"),head(435,243,"Opening pages","teal"),
    text(96,335,"1",52),label(435,309,337,55,"Introduction","ink",cite("editor","Justina Robson","Ebook · end of the introduction",
      "Justina Robson signs the introduction. This first item in the contents has no story number."),32),
    gloss(435,362,"Justina Robson"),rule([[74,407],[657,407]],"gold"),
    text(96,508,"2",56,"teal"), text(196,508,"1",56,"teal"),
    label(441,486,412,85,"Belts and Bracers","teal",cite("plural","Belts and Bracers","Ebook · title leaf before One · PT12–13",
      "The heading in ISBN 9781786181527 gives the plural under Adrian Tchaikovsky’s byline. The introduction puts the first story second in the contents.",0,1),43,"round"),
    gloss(441,573,"Adrian Tchaikovsky"),
    rule([[74,627],[657,627]],"gold"),
    head(367,695,"Author’s site and two reviews","red"),
    label(367,753,465,70,"Belt and Bracers","red",cite("variant","The singular variant","After the War · author introduction and two reviews",
      "The author’s page, Lata and Birmingham Science Fiction Group call the same novella Belt and Bracers. The ebook heading resolves this edition’s spelling.",2,3,4),35),
    rule([[235,791],[499,791]],"red",3,"dashed"),
    head(1032,150,"One · on the barge","blue"),
    label(1032,212,561,70,"A relic goes on display","blue",cite("barge","Aboard the barge","Belts and Bracers · One, Lodovi’s case",
      "The barge is heading east for Arven. Lodovi opens a case and shows the Lily Oriflamme. The direction of travel alone cannot establish arrival."),36),
    form("M797 301L1278 301L1241 359H863ZM888 300V275H1170V300M932 274V256H1085V274","blue",3,"blue"),
    rule([[810,375],[1255,375]],"blue",2),
    head(1032,449,"Two · twenty days earlier","teal"),
    label(1032,507,558,67,"Cinquetann Riverport","teal",cite("riverport","The doctors’ shop","Belts and Bracers · Two, opening recollection",
      "Twenty days earlier in Cherivell, Catt returns from court. In the shop a large man eats bread while Fisher waits in the back room."),36),
    form("M853 566L975 588Q995 665 975 736L853 762Q816 666 853 566Z M862 585L962 604M862 741L962 720M873 608L951 626L953 700L867 720Z",
      "gold",4,"gold",cite("bracer","Nystal’s bracer","Belts and Bracers · Two, Fisher identifies the customer",
        "Fisher identifies Doctor Crabbe as the buyer of Nystal’s Regulating Bracer. The magician managed to make just one. The drawing is an emblem.")),
    form(oval(911,663,22)+"M889 664H933M911 640V685","gold",3),
    text(1150,627,"One buyer",32),text(1150,674,"Doctor Crabbe",33,"teal"),gloss(1150,728,"One bracer"),
    gloss(1032,810,"The meeting precedes the voyage."),
  ];
  board("belts-and-bracers","belts","First story, second item","The Art of the Steal · 2020 ebook",[367,133],
    "Compare the first two items on the left. The right leaf opens the first two numbered sections of Tchaikovsky’s story. Two goes back twenty days to the shop.",
    "The OverDrive sample gives the plural heading, the barge and the shop. The open book and bracer are illustrations. The singular spelling identifies the same tale.",spec,1,2,3,4);
}

function cannon() {
  const spec = [
    head(616,86,"Rebellion’s synopsis","gold"),
    label(633,146,456,66,"A mission to Prospero","ink",cite("envoys","The embassy","Rebellion · standalone synopsis",
      "Don Pedro, John, Jacques and Helena travel to seek help from Prospero. The names in this summary are only part of the cast.",1),31),
    dot(1220,136,36,"ring","gold",cite("milan","Intended Milan","Act I · Parolles’s boast and Rebellion’s synopsis",
      "Parolles boasts he could reach Milan on foot over water. It remains the intended destination here.",0,1)),
    arrow([893,136],"milan","gold",cite("appeal","An intended appeal","Rebellion · the appeal to Prospero",
      "The delegation means to see Prospero in Milan. The weather interrupts the voyage.",1),"dotted"),
    text(1220,74,"Milan",34,"gold"),
    // A crest cut away from the wave leaves the wreck exposed.
    form("M48 397Q85 335 171 354C392 390 349 206 568 236C469 256 497 332 564 325Q653 308 684 401Q729 346 812 376C986 444 1042 218 1245 256Q1148 275 1193 332Q1237 386 1348 353V495Q1160 538 1030 486Q900 446 745 498Q582 531 428 488Q232 456 48 506Z",
      "blue",4,"blue",cite("wreck","A wreck in Illyria","Act I · Illyria, 1601, first stage direction",
        "The storm is over when the scene opens. Ropes, spars and wet cloth lie on the shore. Birds cast shadows over the sand.")),
    form("M154 393Q411 420 445 281M766 420Q939 473 1105 312M114 443Q312 398 393 434M1126 403Q1190 450 1288 417","blue",2),
    form("M565 376L677 234L668 263L690 245L596 389ZM632 317L772 278L776 291L638 335Z","ink",3,"gold"),
    label(695,431,404,75,"Illyria · 1601","blue",cite("shore","After the storm","Act I · opening stage directions and the moving heap",
      "One bundle on the shore begins to move and cough. The entrance names the survivor as Parolles."),44,"round"),
    head(249,569,"Parolles","red"),head(701,569,"Benedick","teal"),head(1157,569,"The young archer","red"),
    form("M127 686L277 619L302 622L287 642L139 711ZM133 663L163 733M137 700L83 722L89 737L145 711","red",3,undefined,
      cite("lost","Parolles reaches for a sword","Act I · the first reply on the beach",
        "A stranger answers his vow to stay ashore. Parolles reaches for the sword he has lost to the sea."),"dashed"),
    form("M580 686L730 619L755 622L740 642L592 711ZM586 663L616 733M590 700L536 722L542 737L598 711","teal",3,"teal",
      cite("help","An outstretched hand","Act I · the introductions",
        "Benedick still has his sword. He offers a hand and the two men exchange names.")),
    form("M1073 599Q1273 665 1073 746L1137 675ZM1113 675L1260 675L1231 660M1260 675L1231 691","red",4,undefined,
      cite("halt","One remaining arrow","Act I · the challenge on the beach",
        "A youth orders Benedick to stop. Benedick notes the empty quiver and a single shaft. The youth lowers the bow and recognises him.")),
    text(228,793,"A lost sword",30,"red"),text(692,793,"A helping hand",30,"teal"),text(1153,793,"A lowered bow",30,"red"),
    label(700,870,1160,75,"Two tracks lead towards a voice","blue",cite("voice","A voice interrupts the walk",
      "Act I · the walk before the challenge","The men find no earlier human tracks on the beach. Benedick silences Parolles, and they hear a voice lamenting the sea."),33),
  ];
  board("even-in-the-cannons-mouth","cannon","After the storm","Act I · the standalone novella",[220,119],
    "The open ring marks the appeal the party hoped to make. The wave opens the stage direction. Below it, compare what the three figures on shore can do with their weapons.",
    "Act I in the OverDrive sample establishes the shore and the exchange. Rebellion names the delegation and its purpose. The scene gives no meeting in Milan.",spec,1);
}

function blade() {
  const chapter = (id,name,where,note) => cite(id,name,"Chapter 1 · "+where,note);
  const spec = [
    head(700,96,"Bladno · chapter one","red"),
    text(700,152,"From battlefield to shelter",38),
    label(1156,122,379,110,"Six more years of war","red",chapter("battle","An indecisive battle","opening retrospective",
      "The alliance suffers heavy losses and Celestaine kills the dragon. Each side sees a victory. The war lasts another six years."),27,"page"),
    form("M174 609Q361 157 845 264Q1050 313 1205 486","gold",8,undefined,
      chapter("spine","Vermarod’s remains","the road back",
        "On her return, Celestaine recognises the curve of Vermarod’s spine. People have settled beneath the ribs.")),
  ];
  // Ribs, shacks and pennants stand for the new settlement. Their numbers
  // and positions are illustrative.
  for(let i=0;i<10;i++) {
    const x=225+84*i, y=239+Math.round(Math.pow(x-729,2)/960);
    spec.push(form("M"+x+" "+y+"Q"+(x-63)+" "+(y+98)+" "+(x-70)+" 613L"+(x-46)+" 606Q"+(x-25)+" "+(y+90)+" "+(x+20)+" "+(y+2)+"Z","gold",2,"gold"));
  }
  for(let i=0;i<7;i++) {
    const x=145+i*83, y=612-(i%3)*15;
    spec.push(form(line([[x,y],[x+37,y-42],[x+87,y],[x+39,y-19],[x,y]])+"Z","teal",2,"teal"));
  }
  spec.push(
    form("M1024 565Q990 473 1064 441L1011 377L1111 425L1135 350L1165 432L1231 475L1320 499L1312 557L1263 572L1231 558L1216 604L1198 562L1166 572L1154 598L1145 567L1114 572L1101 603L1088 564Z"+
      oval(1111,503,45,32)+oval(1279,522,14,10),"red",4,"paper",chapter("skull","The Skull Cup","the tavern below the jaw",
        "Celestaine once drove her sword through the dragon’s skull. A taverner has dug below the jaw to turn that same bone into a roof.")),
    form("M1113 397V269L1215 289L1113 318","red",3,"red"),
    label(705,431,581,83,"The Skull Cup","red",chapter("meeting","An uncomfortable choice","the balcony table",
      "Celestaine has arranged to meet Amkulyah here. She regrets choosing a confined space for a man who endured forced labour underground."),42,"round"),
    label(705,534,550,63,"The pledge survives the war","teal",chapter("pledge","The prince hears her pledge","Amkulyah’s reply",
      "Celestaine renews her promise to help Amkulyah recover what the Aethani lost. She reads doubt in his face."),31,"round"),
    rule([[45,639],[1354,639]],"gold",4),
    head(258,699,"Fellow travellers","teal"),head(700,699,"At the table","red"),head(1147,699,"A remedy?","teal"),
    label(258,764,400,70,"Nedlam and Heno","teal",chapter("company","Two companions","Celestaine asks about the dragon",
      "Neither saw Vermarod alive. Heno has seen smaller dragons. Both accompany Celestaine to Bladno."),32),
    label(700,764,422,70,"Prince Amkulyah","red",chapter("wings","The loss of flight","the Aethani in human art",
      "Human art gives the Aethani feathered wings. Celestaine studies the prince and recognises how badly the pictures mislead."),32),
    label(1147,764,406,70,"A sword can only cut","teal",cite("sword","Limits of the weapon","Chapter 3 · the search for an artefact",
      "Celestaine has a sword that can cut through anything. She reflects that it cannot heal wounds or mend wings."),31),
    gloss(258,822,"They know other battles."),gloss(700,822,"He doubts what she can do."),gloss(1147,822,"She needs another kind of magic."),
    rule([[260,853],[260,883],[1140,883],[1140,853]],"teal",3,"dashed"),text(700,923,"The search for healing remains open.",23,"teal"));
  board("redemptions-blade","blade","Under dragonbone","OverDrive sample · chapters 1–3",[222,121],
    "The skull that Celestaine pierced now shelters a meeting. Open the bone, the tavern and the pledge. The dashed bracket gathers those involved in the search. The ribs and roofs are emblems.",
    "The sample establishes a meeting and a pledge at Bladno. Six years measures the war after the battle. The date of the companions’ departure and the outcome of the search remain open.",spec);
}


// The story opens after the enquiry. The folded report points back to its cause.
function raised() {
  const after = (id,name,where,note) => cite(id,name,"Aftermath · interrogation session one · "+where,note);
  const inquiry = (id,name,where,note) => cite(id,name,"Shargrin · investigatory stage · "+where,note);
  const spec = [
    head(860,75,"First on the page · interrogation","red"),
    label(648,151,362,67,"Vulpern arrives","red",after("chair","A chair already occupied","first paragraph",
      "The subject sits gagged while an acolyte tests the connections. Vulpern walks in on preparations already under way."),31),
    label(1111,151,400,67,"Jerrin takes the lead","red",after("writ","Jerrin’s writ","the two inquisitors",
      "Jerrin displays a sealed writ authorising her to lead when she sees fit. Vulpern gives way and requests a chair."),31),
    label(879,222,775,62,"Her first question goes back to Harghesh","ink",after("first","The first question","Jerrin turns to the subject",
      "Jerrin begins with the arrival of Inquisitor Harghesh. The next section goes back to his assignment."),27),
    rule([[55,278],[1345,278]],"red",3),
    head(263,373,"The assignment","gold"),
    label(263,442,387,70,"Higher crop yields","gold",inquiry("harvest","A question about the tithe","Harghesh’s assignment",
      "Shargrin is growing more food. Harghesh comes to judge whether the Imperium can raise its tithe."),36),
    gloss(263,512,"Can the world give more?"),
    form("M485 328H813L907 423V717H485ZM813 328V423H907","gold",4,"paper"),
    head(655,395,"One message"),
    ...times(4,i=>rule([[538,452+22*i],[i===3 ? 738 : 840,452+22*i]],"gold",2)),
    label(695,578,404,75,"Recurring deformities","red",inquiry("clue","The sentence Vulpern notices","the last transmission",
      "A reference to recurrent physical abnormalities lies among production and population figures. Vulpern reads it as a discreet warning."),32,"round"),
    form(oval(692,666,38)+oval(692,666,29)+"M674 683L691 647L711 683L674 683Z","red",3,"red",
      inquiry("message","The sole report","the delayed dispatch",
        "Harghesh sends one brief message. He and his party disappear. The report crosses the warp and waits on desks before it reaches Vulpern.")),
    head(1139,373,"The response","teal"),
    label(1138,442,398,70,"Hours to act","teal",inquiry("dispatch","A rapid departure","the expedition",
      "Within hours of the alert being understood, Jerrin, Vulpern and a Deathwatch force are on their way to Shargrin."),36),
    gloss(1139,512,"Two inquisitors set out."),
    label(264,669,396,73,"Over a year missing","red",inquiry("delay","Time lost","Vulpern reads the report",
      "By the time Vulpern reads the message, Harghesh has been missing for more than a year. The text gives no exact interval."),29),
    rule([[110,711],[418,711]],"red",3,"dashed"),
    text(1137,682,"A warning at last",29,"teal"),
    rule([[978,711],[1287,711]],"teal",3),
    rule([[55,776],[1345,776]],"gold",2),
    head(700,826,"One story · two opening credits"),
    label(315,880,495,72,"Inferno! Volume 6","gold",cite("debut","The debut","Black Library · Inferno! Volume 6, contents","Black Library marks this opening story as Tchaikovsky’s debut.",1),32),
    label(1009,880,670,72,"Inferno! A Warhammer 40,000 Collection","teal",
      cite("reprint","One debut, then a reprint","Black Library · contents of both anthologies",
        "Black Library calls the first appearance in Volume 6 a debut. The later collection opens with the same story. This reading follows that reprint.",1,2,0),26),
  ];
  board("raised-in-darkness","darkness","A delayed warning","Inferno! · anthology reprint sample",[230,140],
    "Jerrin’s first question takes the reader back to the report. Read from the higher crop yields to the line that arrests Vulpern. Compare the delay with the speed of his response.",
    "The opening sections of the Inferno! Warhammer 40,000 collection establish the inquiry on Shargrin. The report prompts suspicion. Its wording alone cannot convict anyone.",spec,1,2);
}

function ascension() {
  const hearing = (id,name,where,note) => cite(id,name,"Chapter 1 · "+where,note);
  const gear = (x,y,r,n) => line(times(n*4,i=>{
    const a=i*Math.PI/(n*2),d=(i%4<2 ? 1 : 0.87)*r;
    return [x+Math.cos(a)*d,y+Math.sin(a)*d];
  }))+"Z"+oval(x,y,r*0.72);
  const spec = [
    head(302,86,"Morod · chapter 1","gold"),head(1107,86,"Morod · chapter 2","teal"),
    label(280,155,395,78,"Triskellian waits","gold",hearing("petitioner","A petitioner in line","the Genetor proposals",
      "Triskellian waits to present his order’s plans. He thinks Burzulem favours other petitioners."),37),
    label(1128,155,397,78,"Davien looks below","teal",cite("davien","Davien’s family","Chapter 2 · the two hierarchies",
      "Davien’s family comes from the mines and manufactoria. Poison is part of daily life for those without the priests’ mechanical replacements."),36),
    rule([[55,227],[1345,227]],"gold",2),
    head(237,300,"The hearing","gold"),rule([[407,246],[407,741]],"gold"),head(918,300,"Tan’s estimates for a mercury alloy","red"),
    form(gear(227,488,140,15)+oval(227,488,79)+oval(227,488,30),"gold",3,"gold",
      hearing("cogs","Who weighs the bids?","Alloysia on the dais",
        "Burzulem crouches above the petitioners. Alloysia holds the old calculating engine that weighs their requests.")),
    ...times(6,i=>form(oval(227+55*Math.cos(i*Math.PI/3),488+55*Math.sin(i*Math.PI/3),11),"gold",2,"paper")),
    label(227,688,340,66,"Tan wins funds","gold",hearing("bursary","The bursary","Tan yields the floor",
      "Burzulem makes a generous allocation to Tan. Triskellian steps forward next."),30),
    rule([[1000,344],[1000,699]],"ink",2),
    text(1000,734,"0",25),
  ];
  // Equal lengths per percentage point. Each estimate has a different denominator.
  for (const [y,delta,metric,claim] of [
    [395,2,"Durability",hearing("durability","A stronger product","Tan’s estimates",
      "Tan forecasts a two per cent gain in durability from reviving the technique.")],
    [511,4,"Production speed",hearing("speed","A faster process","Tan’s estimates",
      "Tan forecasts a four per cent increase in production speed.")],
    [627,-11,"Workers’ lifespan",hearing("lifespan","A shorter working life","the figure buried in the proposal",
      "Exposure to mercury would cut the workers’ estimated lifespan by eleven per cent. Triskellian expects later production to suffer.")],
  ]) {
    const x=1000+42*delta, tint=delta>0 ? "teal" : "red";
    const left=delta>0 ? 1000 : x, right=delta>0 ? x : 1000;
    spec.push(form(line([[left,y-24],[right,y-24],[right,y+24],[left,y+24]])+"Z",tint,3,tint,claim),
      text(delta>0 ? 966 : 1032,y+9,metric,29,tint,"label",delta>0 ? "end":"start"),
      text(delta>0 ? x+88 : x-66,y+11,(delta>0 ? "+" : "–")+Math.abs(delta)+"%",35,tint));
  }
  spec.push(rule([[55,775],[1345,775]],"gold",2),head(700,834,"A cost paid below","red"),
    text(700,893,"A shorter life for the people who make the metal",37,"red"));
  board("day-of-ascension","ascension","Who pays for speed?", "OverDrive sample · two views of Morod", [700,118],
    "Tan gives three estimates to the same hearing. Length measures percentage points from zero. Each row compares a different quantity with its own baseline. The second chapter turns to Davien’s people.",
    "The percentages are Tan’s forecasts in chapter 1. Chapter 2 describes exposure on Morod without identifying Davien or her family as workers in this proposed process.",spec);
}

function road() {
  const opening = (id,name,where,note) => cite(id,name,"Blood of the Imperium · The Long and Hungry Road · "+where,note);
  const spec = [
    head(888,83,"The fleet’s hunger","violet"),
    text(888,147,"A signal from a living world",56,"violet"),
    form("M63 466Q111 376 210 418Q300 443 351 492Q258 563 152 524Q101 505 63 466Z","violet",4,"violet",
      opening("sensor","A vessel feels gravity","the fragile ship",
        "A delicate ship at the fleet’s centre detects gravity with its spines. It draws the other ships towards the system.")),
    ...times(12,i=>{
      const x=101+i*16,h=124-i*3;
      return form("M"+x+" 422Q"+(x-12)+" "+(419-h/2)+" "+(x-48)+" "+(423-h)+
        "M"+x+" 510Q"+(x-28)+" "+(516+h/2)+" "+(x-47)+" "+(511+h),"violet",2);
    }),
    form(oval(220,477,42,30)+oval(220,477,15),"violet",4,"paper"),
    text(208,706,"A sensory ship",32,"violet"),
    label(220,764,362,62,"No literal scent","violet",opening("scent","An analogy withdrawn","opening paragraphs",
      "The narrator tries the language of smell and immediately questions it. Receptors respond to a stimulus with a cascade of instructions."),25),
    form(oval(742,493,239)+oval(742,493,193),"teal",3,undefined,
      opening("orbit","The pull of Chertes","the change of approach",
        "The planet’s gravity triggers a change of course towards stable orbit. The other members follow in succession.")),
    form(oval(742,493,172),"teal",3,"teal",opening("world","Chertes","the living world and its Imperial name",
      "The fleet senses seas, forests and cities. The Imperial reckoning names Chertes and counts twelve billion people.")),
    text(742,458,"Chertes",49,"teal"),text(742,519,"Twelve billion",32),gloss(742,564,"Imperial subjects"),
    arrow([609,241],[326,366],"violet",opening("call","A possible meal","the fleet’s past failures",
      "The signal promises food. On previous voyages the fleet has sometimes found a lifeless world after spending its own reserves."),"dotted",4),
    arrow([355,501],[482,501],"violet",opening("approach","The fleet responds","arrival in the system",
      "Gravity, warmth and mental activity stir the ships’ living organs.")),
    head(1180,297,"The magus","red"),
    label(1180,379,334,93,"Bartilam wakes","red",opening("first","Before the alarms","Bartilam wakes",
      "Bartilam knows before the Navy’s alarms and the warning choir on the moon. He believes he will announce ascension."),31,"round"),
    form("M1129 483V596L1244 632V448ZM1091 501H1129V579H1091Z M1269 486Q1310 539 1269 594 M1298 459Q1359 540 1298 621",
      "red",4,"red",opening("prayer","Prayer on the public vox","the hive tenements",
        "The magus calls his people to prayer over public information boxes. The message sounds in a language that came to him in childhood.")),
    text(1180,704,"A call to prayer",32,"red"),
    rule([[65,820],[1335,820]],"gold"),
    text(700,886,"He hears a blessing. The fleet senses food.",51,"violet"),
  ];
  board("the-long-and-hungry-road","road","A call answered","Blood of the Imperium · story two",[230,118],
    "The dotted line carries the distant promise of food. The solid arrow follows the fleet’s response. The rings show approach and orbit schematically. The loudspeaker opens Bartilam’s call.",
    "The anthology sample establishes the arrival and the prayer. The later capture comes from a reader transcription and lies beyond these opening passages. Distances and sizes are symbolic.",spec);
}


function giants() {
  const scene = (id,name,where,note) => cite(id,name,"On the Shoulders of Giants · chapter 1 · "+where,note);
  const spec = [
    head(892,76,"Rosforth’s new vantage","teal"),
    text(892,142,"Above the line of shields",44),
    rule([[58,222],[1342,222]],"gold",2),
    head(269,300,"Once · gun crew","red"),
    label(269,373,404,64,"An Ironweld gun","red",scene("gun","The gunner’s trade","the smith’s son",
      "Rosforth recalls working out how high to aim, and rising from powder squire to command of a gun."),33),
    form("M123 581L390 547L399 601L135 640ZM385 524L417 517L426 619L397 623Z"+oval(229,652,74)+oval(229,652,16),
      "red",4,"paper",scene("shield","What the shield hides","Rosforth leans on the rail",
        "At ground level the weapon’s large shield obscured the action. Rosforth had to rely on his marshal’s orders.")),
    ...times(4,i=>rule(turned([[229,582],[229,722]],i*45,229,652),"red",2)),
    form("M434 434L495 424L523 729H458Z","red",4,"red"),
    rule([[99,481],[434,481]],"red",4,"dashed"),
    gloss(269,797,"The shield blocks the view."),
    label(269,861,410,70,"He dreams of his legs","red",scene("blast","A gunner’s loss","the fire at the gun",
      "He remembers a burning creature on the shield, then a blast. In dreams he still has his legs. He continues to fight in a different role."),27),
    rule([[557,256],[557,905]],"gold",2),
    // An emblem of the change in sight line. No ballistic angle or range is known.
    form("M602 732L615 631Q632 543 756 531L793 548L821 499L890 495L936 522L926 571L971 560L937 620L911 627L901 670Q953 700 986 764H600Z",
      "gold",4,"gold",scene("ogor","Slobda carries Rosforth","mid-morning on the battlefield",
        "Slobda moves through the remains of a fight that began before dawn. A pole fixed to her back carries Rosforth’s crow’s nest.")),
    form("M659 628V427H684V613ZM613 427L591 351H762L741 427ZM627 379H724M648 378V421M701 378V421",
      "teal",4,"paper",scene("balance","A practised adjustment","Slobda reaches for a prize",
        "After early arguments Slobda now bends her knees to pick things up. Rosforth stays upright at his rail.")),
    form(oval(672,298,23)+"M633 350Q665 293 705 350ZM888 540L913 543L899 552ZM921 578L890 592M860 520L843 503L838 537","teal",4,"teal"),
    rule([[723,290],[1315,290]],"teal",4),
    text(1063,352,"Only fliers see farther",32,"teal"),
    label(1153,458,364,98,"A clear shot","teal",scene("shot","Above both armies","the sorcerer",
      "Rosforth credits himself with shooting the orruk sorcerer over the heads of both sides. He soon gives up looking for the body."),35,"round"),
    label(1175,608,342,116,"A steady perch","gold",scene("rail","The rail","Slobda’s knees",
      "A bend at the waist once left him dangling. Bending at the knees keeps the platform level."),31),
    gloss(1176,699,"She bends her knees."),
    text(970,844,"Slobda carries him.",39,"teal"),
    gloss(970,894,"The partnership changes what he can see."),
  ];
  board("on-the-shoulders-of-giants","giants","A gunner’s view","Opening novella · chapter 1",[218,119],
    "Compare the interrupted sight line behind the gun with Rosforth’s clear view from Slobda’s back. Open the platform to see how they keep it steady. The profiles compare viewpoints without measuring range.",
    "Only Tchaikovsky’s opening novella in the OverDrive anthology sample. The remembered blast and the new role establish a change of duties. Chapter 1 gives no itinerary for the later flight.",spec);
}

function ruin() {
  const memory = (id,name,where,note) => cite(id,name,"Part 1 · chapter 1, Vael · "+where,note);
  const spec = [
    head(917,73,"Vael · chapter one","violet"),
    text(917,145,"Which battle is he fighting?",45),
    head(235,301,"Temple plaza","gold"),head(1160,301,"City walls","teal"),
    label(235,380,373,88,"Scaled fighters","gold",memory("plaza","A first descent","the temple",
      "Lightning brings Vael to a temple plaza under a clear sky. He fights scaled opponents with crested heads."),32),
    label(235,475,387,93,"Crosillan questions","gold",memory("doubt","Crosillan objects","the commander’s order",
      "Crosillan doubts that these are enemies of Sigmar. The commander insists that the fight continue."),30),
    label(235,584,391,101,"Empty space below","gold",memory("void","A broken surface","the stone breaks",
      "Stone and statues break as more Stormcasts arrive. Vael glimpses empty space before the account cuts away."),29),
    form("M625 240L786 240L699 373H853L672 646L697 474H566Z",
      "violet",5,"violet",memory("lightning","Another descent","Vael forgets",
        "Vael loses his sense of self in the lightning. He comes down on walls under cloud. The cut gives no measured time between scenes.")),
    label(1160,380,374,88,"Rats at the gates","teal",memory("rats","The threat he sees","the battlements",
      "Vael looks out at a mass of rodents. Allies call to him as they begin to climb over each other."),32),
    label(1160,475,400,93,"Orruks in memory","red",memory("orruks","The gates in memory","Vael turns",
      "He remembers orruks breaking gates he sees under assault by rats. The memory competes with the danger before him."),30),
    label(1160,584,396,101,"The dead he expects","red",memory("dead","A different enemy","Vael calls for Nagash’s hosts",
      "He asks where the armies of Nagash are. He recalls his death at their hands in a lost city."),29),
    form("M55 803V680H132V728H190V680H272V728H330V680H412V728H470V680H535V803ZM866 803V680H928V728H989V680H1071V728H1129V680H1211V728H1269V680H1345V803Z","teal",3,"teal"),
    form("M552 725L592 674L696 741L663 798L616 776L559 819L542 803L600 764ZM793 694L825 690L808 742L776 729ZM730 796L749 738L771 783Z","red",3,"red",
      memory("hands","A dropped hammer","the first rat",
        "Vael drops his hammer. When the first rat crests the wall, he kills it with his hands before he can think.")),
    text(700,897,"His hands answer the rat on the wall.",41,"teal"),
  ];
  board("starseers-ruin","ruin","Battles in memory","Part 1 · Raised from Dust · sample",[229,118],
    "The lightning cuts from a plaza to battlements. Read down the right side to separate the enemy Vael sees from the fighters he remembers. The fallen hammer opens his response.",
    "The OverDrive sample opens with Vael’s shifting perceptions. His memories supply neither a dated sequence of sieges nor an identification of the temple with the wreck sought in the synopsis.",spec);
}

// Each envelope counts a letter received since Donald was reported missing.
// The fish stands for the narrator’s example, without a species reconstruction.
function donald() {
  const witness = (id,name,where,note) => cite(id,name,"Donald · "+where,note);
  const spec = [
    head(909,76,"Donald · Adrian Tchaikovsky","teal"),
    text(909,153,"A visitor sees an ugly fish",46),
    head(233,278,"Before the visit to Hull","teal"),
    label(233,351,374,88,"At the conference","teal",witness("meeting","Two specialities","conference recollection",
      "Donald Toomey wins the narrator over to sustainable fishing. Donald listens in turn to his new friend’s enthusiasm for classifying fish."),31),
    gloss(233,426,"A grant opens a door."),
    label(233,503,374,90,"One year together","teal",witness("grant","A start in research","the assistantship",
      "The narrator blames Donald’s difficulties finding a post on his activism. A year as the narrator’s assistant leaves Donald time for marine ecology."),31),
    label(233,621,374,90,"Letters and gifts","blue",witness("parcels","Packages from a friend","the post at Hull",
      "Once Donald takes a post at Hull he sends letters and specimens at intervals the narrator puts at four or five months."),31),
    form("M537 269H863V302Q945 315 945 404V716Q945 763 899 763H501Q455 763 455 716V404Q455 315 537 302Z","blue",4,"blue"),
    form("M517 230H883V270H517ZM549 289H850","gold",4,"gold"),
    form("M473 397Q562 382 695 397Q827 411 927 397M472 429V693M920 465V702","blue",2),
    form("M503 513Q551 437 677 457L732 416L774 445L749 470Q800 501 831 505L898 451L876 521L895 574L826 535Q771 552 728 562L767 597L695 584L662 568Q540 565 503 533L564 530Z",
      "teal",5,"teal",witness("fish","The juvenile Xiphactinus","the office cases",
        "The narrator points out a juvenile Xiphactinus. The visitor remarks on its looks. A genus and a life stage leave both species and origin open.")),
    form(oval(569,492,9)+"M604 476Q641 505 610 549M655 504L733 532L660 529ZM520 512L531 523L534 515L546 523L550 517","teal",3),
    text(700,662,"Xiphactinus",41,"teal"),
    gloss(700,710,"juvenile · species unstated"),
    head(1166,278,"At the institute","red"),
    label(1166,355,380,90,"Missing three years","red",witness("absence","The institute’s account","unannounced visit",
      "Colleagues at Hull agree on how long Donald has been missing. The narrator only guesses what they think has happened to him."),30),
    ...times(5,i => {
      const x = 995 + 70*i;
      return form("M"+x+" 458H"+(x+59)+"V503H"+x+"ZM"+x+" 458L"+(x+30)+" 484L"+(x+59)+" 458","blue",2.5,"blue");
    }),
    label(1166,577,380,89,"Five letters since","blue",witness("letters","Five letters with specimens","after the disappearance",
      "The narrator counts five letters with specimens since that disappearance and has written back to a post office box. The correspondence supplies no whereabouts."),31,"round"),
    label(1166,711,380,99,"Private collection","gold",witness("private","Beyond publication","the later gifts",
      "The specimens get harder to classify. Worried about his reputation, the narrator keeps them for himself and stops trying to publish."),30),
    rule([[47,793],[1353,793]],"gold",2),
    label(249,863,409,96,"A typed demand","red",witness("demands","A different messenger","the summit",
      "Donald’s friend types out demands for fishing restrictions and cleaner oceans and tells the interrogator to pass them on. He denies knowing Donald’s location."),32),
    gloss(698,861,"Who is questioning whom?"),
    label(1151,863,409,96,"A warning","red",witness("warning","The example of Portsmouth","closing warning",
      "The narrator cites a wave at Portsmouth and asks the visitor to imagine London in its place. His threat leaves responsibility for the wave unproved."),32),
  ];
  board("the-private-life-of-elder-things","donald","Five letters","Donald · Tchaikovsky · story 1",[226,121],
    "Start with the fish. For the collector it has a genus and a life stage. For the interrogator it looks ugly. Count the letters that complicate the report from Hull, then open the demands the collector wants delivered.",
    "The Alchemy Press Kindle sample includes Adrian Tchaikovsky’s complete Donald, from its byline to the warning before Adam Gauntlett’s Pitter Patter. The narrator gives one side of the interview. The jar illustrates the act of naming a fish.",spec);
}

// Fragments run up both slopes. The suspended throne and the round mirror
// separate the student's first view of the chamber from his teacher's guesses.
function stars() {
  const opening = (id,name,where,note) => cite(id,name,"Written in Stars · opening · "+where,note);
  const spec = [
    head(899,64,"Aboard the Celestial Eye of Tepok","violet"),
    text(899,137,"What can Acamatl read in Irixi?",49),
    head(227,266,"Acamatl’s judgment","green"),
    label(227,345,367,92,"Small Irixi","green",opening("clutch","The skink in the brood pools","Irixi’s hatching",
      "Acamatl thinks of Irixi as his least promising pupil. The account suggests that early magic may have saved the little skink from his clutchmates."),36),
    label(227,475,367,86,"Dutiful","green",opening("duty","The minimum virtue","the pupil’s merits",
      "Acamatl can commend Irixi for doing his duty. The praise amounts to little because he demands as much of every seraphon."),32),
    form("M226 690Q214 600 300 547Q320 629 226 690ZM221 670Q155 670 126 577Q220 580 221 670ZM228 728Q214 641 281 576M222 663L150 597",
      "green",4,"green",opening("garden","A future among plants","the ship’s gardens",
        "Irixi prepares robes and performs minor ritual tasks. His skill with plants leads Acamatl to imagine a life for him in the temple-ship’s gardens.")),
    gloss(227,767,"A gardener, perhaps."),
    form("M425 733L700 196L975 733","violet",4),
    ...[false,true].map(flip => ({
      ...form("M-210 630L-178 639L-128 571L-156 526ZM-139 493L-105 489L-93 463L-101 417ZM-85 393L-49 371L-30 305L-50 322Z","gold",3,"gold"),
      at:[700,0],flip,
    })),
    form("M630 505L603 404L640 422L652 370H748L760 422L797 404L770 505H802V557H598V505ZM630 505H770M618 528H782",
      "violet",4,"violet",opening("throne","Sek’atta’s throne","inside the chamber",
        "Sek’atta sits with eyes closed on a stone throne that floats above a circular mirror of obsidian in the middle of the chamber.")),
    form(oval(700,709,231,55),"violet",5,"violet"),
    form(oval(700,709,199,40),"violet",1.8),
    label(700,610,297,61,"Sek’atta","violet",opening("walls","The incomplete prophecy","the sloping walls",
      "Fragments of scripture cover parts of the chamber walls. Sek’atta supplements visions with pieces his servants recover. Centuries of work still lie ahead."),30),
    text(700,712,"Obsidian mirror",31,"violet"),
    head(1174,266,"A teacher’s burden","violet"),
    label(1174,342,378,91,"The Old Ones’ plan","violet",opening("plan","Each has a part","the imagined emissary",
      "The narrator imagines a foreigner asking Acamatl to pick a future star. For the priesthood, high and low alike already serve the Old Ones’ design."),29),
    label(1174,467,378,93,"Doing too much","gold",opening("excess","A peril in excelling","individual ambition",
      "Acamatl fears the consequences of someone exceeding an assigned role as much as those of someone falling short."),31),
    label(1174,593,378,94,"No time for sleep","violet",opening("interpreter","An exhausted interpreter","the senior Starseers",
      "Acamatl interprets the wishes of the mage-priest Sek’atta. Other Starseers can sleep in restorative pools while his strength drains away."),30),
    label(1174,722,378,96,"A choice ahead","violet",opening("choice","A teacher’s doubts","the likely candidates",
      "He expects to pass on some duties to a pupil. Just as he seems sure of the likely candidates, he finds himself reconsidering Irixi."),31),
    rule([[51,809],[1349,809]],"gold",2),
    gloss(231,877,"The pupil enters."),
    label(700,873,557,83,"Irixi’s first visit here","green",opening("summons","An unfamiliar room","the meditation chamber",
      "Acamatl has summoned Irixi to Sek’atta’s meditation chamber. Irixi has never seen inside it. His oversized robe trails on the stone and his tail twitches."),32,"round"),
    gloss(1161,877,"The prophecy has gaps."),
  ];
  board("written-in-stars","stars","The unlikely pupil","Opening · Kindle sample",[227,112],
    "Acamatl sees a future gardener in Irixi. Read his own duties on the right, then look inside Sek’atta’s chamber. The gaps along the slopes stand for the pieces still missing from the prophecy.",
    "The Kindle opening reaches the unfinished prophecy aboard the Celestial Eye of Tepok. Acamatl has yet to settle the succession to his duties. The later encounter at the tower in Ghyran lies beyond this sample.",spec);
}

// Leave a gap in every turn of the web. A few spiders escaping through it
// represent the departing brood. The story never counts them.
function web() {
  const opening = (id,name,where,note) => cite(id,name,"Web of Ruin · opening · "+where,note);
  const strands = ring(700,475,266,289,12);
  const point = (i,k) => strands[i].map((v,n) => round([700,475][n]+(v-[700,475][n])*k));
  const turn = k => {
    let path = "M"+point(2,k).join(" ");
    for (let i=2;i<12;i++) {
      const end = point((i+1)%12,k);
      const mid = point(i,k).map((v,n) => round(0.43*(v+end[n])+0.14*[700,475][n]));
      path += "Q"+mid.join(" ")+" "+end.join(" ");
    }
    return form(path,"gold",2);
  };
  const spider = "M-4 -4L-20 -23L-32 -16M-4 0L-24 -9L-36 -2M-4 3L-25 7L-34 17M-4 6L-18 16L-19 30M4 -4L20 -23L32 -16M4 0L24 -9L36 -2M4 3L25 7L34 17M4 6L18 16L19 30";
  const spec = [
    head(898,61,"The Hollow Barbs · opening","red"),
    text(898,130,"Why does Vexen claim the brood?",47),
    head(224,267,"After the ambush","red"),
    label(224,342,369,90,"Many Sockets","red",opening("canyon","An ambush recalled","the Darkoath column",
      "The band attacked in a canyon near exhausted varanite workings Vexen calls Many Sockets. The Darkoath rallied. Four others of the band fell besides Oruthir."),32),
    label(224,474,369,95,"Oruthir is dead","red",opening("death","A fallen Broodmaster","the boulders",
      "Vexen finds the body of Oruthir of the Hollow Barbs across the boulders, with three dead Darkoath Savages around him."),31),
    head(224,585,"Who failed whom?","red"),
    gloss(224,641,"Did he go too far?"),
    label(224,722,369,89,"Could they follow?","gold",opening("blame","Two explanations","the counterattack",
      "The account leaves open whether Oruthir pushed too far or his followers lacked the strength to keep up."),30),
    ...times(12,i => i===1 ? [] : [rule([point(i,0.41),point(i,1)],"gold",2.3)]).flat(),
    ...[0.46,0.61,0.76,0.91].map(turn),
    form("M654 405Q700 426 746 405L761 463L821 538L765 520L742 551L684 533L628 547L570 525L634 467ZM653 461L631 513M736 447L766 504",
      "red",4,"red",opening("cloak","An abandoned cloak","the escaping brood",
        "The spiders that lived in Oruthir’s cloak leave his cold body. Some seek cover under stones and others burrow into the bloodied sand.")),
    ...[[793,518,0.54],[856,553,0.75],[924,633,1]].map(([x,y,scale]) => ({
      ...form(spider+oval(0,-10,10,12)+oval(0,8,7,7),"ink",3,"ink"),at:[x,y],scale,
    })),
    head(1171,267,"Elmeash sees defeat","violet"),
    label(1171,342,379,90,"The Watcher’s gifts","violet",opening("gifts","Elmeash’s evidence","the Doomweaver’s objection",
      "Elmeash points to Oruthir’s extra limbs and clawed feet as signs of favour from the Eightfold Watcher. His death leaves her doubting the band’s standing."),29),
    label(1171,471,379,93,"Join Tostveg?","violet",opening("rival","A rumoured transformation","another survivor speaks",
      "A survivor repeats a rumour about Tostveg growing a third arm and fangs and expects him to accept the band. Vexen predicts sacrifice instead."),32),
    head(1171,585,"Vexen sees a test","teal"),
    label(1171,689,379,123,"Favour to earn","teal",opening("test","A different reading","Vexen answers Elmeash",
      "Vexen calls the loss an opportunity to prove strength. In his account, favour must be earned."),32),
    rule([[55,799],[1345,799]],"gold",2),
    label(345,872,600,91,"The spiders escape him","red",opening("reach","A failed attempt","Vexen reaches for the brood",
      "Vexen tries to claim the fleeing brood through the seeds of Chaos in their shells. He lacks the power of a Broodmaster."),35),
    label(1055,872,600,91,"He claims the title","teal",opening("claim","A declaration","end of sample",
      "Vexen declares that he will be Broodmaster. The sample ends before the band answers him."),35,"round"),
  ];
  board("web-of-ruin","web","The broken web","Oruthir’s cloak · Kindle sample",[227,112],
    "Open the cloak to see what escapes Vexen, then compare the readings Elmeash and Vexen offer the survivors. The last pair sets an unsuccessful attempt beside a confident declaration.",
    "The Kindle opening ends with Vexen’s claim to leadership. The few spiders in the drawing stand for an uncounted brood. The sample gives no sighting of Garat-Ulm and leaves the later hunt outside the frame.",spec);
}

// Build all. A single output directory restricts the run to one title.
care();
deluge();
belts();
cannon();
blade();
raised();
ascension();
road();
giants();
ruin();
donald();
stars();
web();
