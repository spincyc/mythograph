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
  const urls = [sources[work], ...prior.map(n => typeof n === "number" ? plates[work].sources[n - 1][1] : n)].filter(Boolean);
  const { bytes, limit } = writeSheet(dir, {
    id, name, title, author, category: "Science fiction", companion: group,
    preview: [0, 0, 1400, 960], note, sources: urls.filter(u => u.startsWith("https:")),
    geography: { sources:urls, chart: "diagram", archetype: "board", cartouche, subtitle, spec },
    books: [{ title, limits, sources: urls.filter(u => u.startsWith("https:")), routes: [] }],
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

// A second scene can use a different scale. Keep the original paths in
// local coordinates, including their hit regions, rather than tracing a
// smaller version. The title cartouche has a fixed font and stays separate.
function inset(marks, scale, x, y) {
  const point = ([a,b]) => [round(x + a * scale),round(y + b * scale)];
  return marks.map(mark => {
    const m = { ...mark };
    if (m.at) m.at = point(m.at);
    if (m.mark === "shape") {
      m.at ??= [x,y];
      m.scale = Math.round((m.scale ?? 1)*scale*1000)/1000;
    }
    if (m.points) m.points = m.points.map(point);
    if (m.via) m.via = m.via.map(point);
    if (m.box) m.box = [...point(m.box), ...m.box.slice(2).map(v => round(v*scale))];
    if (m.size) m.size = Math.max(13,round(m.size*scale));
    if (m.weight) m.weight = Math.max(1,round(m.weight*scale));
    if (m.r) m.r = Math.max(2,round(m.r*scale));
    for (const end of ["from","to"]) if (Array.isArray(m[end])) m[end] = point(m[end]);
    return m;
  });
}
const key = (x,y,...items) => ({
  mark:"key", at:[x,y], size:17,
  items:items.map(([tint,text,line]) => ({ tint,text,line })),
});
const pin = (x,y,words,tint,claim,w=220,size=23) =>
  label(x,y,w,38,words,tint,claim,size);
const passage = (title,ref) => (id,name,where,note) =>
  cite(id,name,title+" · "+where,note,ref);
const sketch = (tint,...paths) => paths.map(p => form(p,tint,2));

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
        (i===8 ? " · The God Shark, leadership debate" : ""),note,0,...(i===8 ? [2] : i===6 ? [1] : i===0 || i===9 ? [3] : [])),i===6 ? 30 : 19));
  });
  spec.push(text(86,900,"12",21),gloss(322,900,"Author note"));
  const here = passage("Care",1), then = passage("The God Shark",2);
  const pivot = spec.findIndex(m => m.id === "chairlift")+1;
  const page = [
    spec[0],...inset(spec.slice(1,pivot),0.72,138,0),...spec.slice(pivot),
    rule([[1112,48],[1112,623]],"gold"),
    head(1241,66,"Homecoming","teal"),
    pin(1241,110,"Three weeks","teal",here("recovery","Two kinds of preparation","opening · the private hospital and Steve’s renovations",
      "Steve pays for three weeks in a private hospital after his father’s surgery. He needs that time to make a bedroom for him in the house. Dad’s time with the nurses also gives Steve some idea of the strain ahead.")),
    pin(1241,164,"Three days","red",here("australia","Hannah’s warning","the telephone call to Australia · Christmases past",
      "Hannah remembers how little time together it takes to set the family at odds. She moved to Australia to get away. Steve recognises real concern for him in her warning, even as he longs for another chance.")),
    pin(1241,218,"The seat belt","teal",here("buckle","When to stand back","the passenger seat · before the cigarette",
      "The brusque instruction to buckle up gets a glare. Steve sees the hands shake and waits for his father to fasten the belt himself. Offering him a smoke seems a safer way to help.")),
    pin(1241,272,"A room below","teal",here("room","The games room","the tour of the house · bedroom and bathroom",
      "Steve has given up his games room to put a bedroom and bathroom on the ground floor. Keeping his father off the stairs has shaped the arrangements before he even arrives.")),
    pin(1241,326,"The match","red",here("game","An old sound","the television · his father on the sofa",
      "Football can still draw that deep rumble out of his father. Steve feels the force of a sound he remembers from being small. In the childhood kitchen the noise of another argument distracts Dad from a match.")),
    pin(1241,380,"After supper","red",here("refusal","The upstairs toilet","eggs and potatoes · the quarrel over the stairs",
      "There is a toilet downstairs. Dad insists on using the one upstairs. Steve worries that he will fall, yet simply standing there to help gives Dad someone to turn on when he cannot manage the climb.")),
    form("M1133 558H1173V535H1210V512H1247V489H1284V466H1321V443H1358V463L1179 576H1133Z","teal",2,"teal",
      here("steps","One flight too many","at the foot of the stairs · the change",
        "Twice now Steve has seen his father face something his body struggles to do. In the car he could leave him to it. Here the risk of injury holds Steve at the foot of the stairs.")),
    ...sketch("teal","M1173 535H1165M1210 512H1202M1247 489H1239M1284 466H1276M1321 443H1313",
      "M1147 558V492L1261 420H1279","M1165 509L1274 440M1193 535V492M1231 512V468M1268 489V444"),
    pin(1241,605,"A breath","teal",here("choice","What the son can do","the answering snarl · Steve closes his eyes",
      "Steve has taken courses to keep his temper under control. He has practised on clients and colleagues. Just when he feels able to best his father, he takes a breath and looks again.")),
    rule([[482,653],[1358,653]],"gold"),
    head(919,684,"The God Shark · story nine", "gold"),
    pin(586,731,"The vote","red",then("poll","A reason to choose a predator","the debate over the next valley",
      "The people know what their prospective leader has eaten. They also like the thought of those teeth turned on their neighbours. Hostility to the next valley helps carry the proposal."),194),
    form("M517 834C546 809 594 797 639 810L673 830L640 830L654 846L641 861Q577 872 517 847L489 874L493 840L481 809Z","red",2.5,"red",
      then("majority","An exception in the promise","the candidate’s offer · the majority clause",
        "The immortal candidate offers to carve a pledge against doing wrong to the people or consuming them. A majority can still authorise a meal. Even a prosperous reign leaves the outvoted in danger.")),
    ...sketch("red","M560 811L552 778Q581 788 589 804Z","M611 831Q588 837 573 854L606 851Z",
      "M624 817L630 819L626 821ZM608 815L604 825M602 816L598 826M596 817L592 827","M637 830H619L634 846H655M635 831L632 836L628 831M645 846L641 841L638 846"),
    pin(586,907,"By majority","red",then("harm","Who pays for prosperity?","after the election · the exceptions",
      "The narrator counts two groups outside the general security. Those in the next valley suffer, as do subjects at home who find themselves on the wrong side of a vote."),196),
    pin(819,731,"Mount Nod","gold",then("carved","The dimensions of a letter","the pledge · the slopes of Mount Nod",
      "The God-Shark promises letters eight feet across and nine feet deep. The very size of the carving makes it plausible that a human community can hold an immortal to its word."),220),
    form("M699 861L744 811L759 820L807 756L840 796L857 786L931 861Z","gold",2.5,"gold",
      then("read","A promise in public","the first years · reminders and reparation",
        "When the God-Shark eats somebody without a vote, people can point to the writing. Sometimes they must point twice. The words give them grounds to demand and receive reparation.")),
    ...sketch("gold","M735 834L770 834L790 806L809 812L839 796M806 756L810 784L829 799",
      "M777 824H850M780 832H826M832 832H853M773 840H864M786 848H848","M857 786L865 820L905 860M858 808L880 828"),
    pin(819,907,"Reparation","gold",then("breach","What a reminder achieves","the early reign · the forgetful ruler",
      "The breaches recur. Making amends can follow an appeal to the inscription, but even the clearest lettering has failed to prevent the deaths."),218),
    pin(1046,731,"The stump","gold",then("loss","The mountain wears away","the change of tense · centuries later",
      "The speaker’s ancestors chose a permanent ruler. The speaker now sits beside what is left of the mountain. The two have aged at very different rates."),193),
    arrow([921,804],[1007,841],"gold",then("erosion","Letters disappear","centuries of erosion · each successive year",
      "The words grow harder to distinguish from year to year. Total loss still lies ahead when the descendants tell their story.")),
    form("M971 861L998 843L1024 846L1041 831L1082 836L1094 850L1124 855L1133 861Z","gold",2,"gold",
      then("charcoal","Labour of reading","the scholars · charcoal rubbings",
        "Scholars now have to take rubbings of the marks that once settled disputes. Even the scope of the God-Shark’s undertaking has become a question.")),
    ...sketch("gold","M1019 851H1029M1035 851H1052M1064 849H1071M1033 856H1047M1052 856H1059",
      "M1088 782H1137L1125 805H1098ZM1093 809H1130V815H1093Z","M1111 778Q1098 772 1110 753Q1109 763 1116 766Q1123 775 1111 778Z"),
    form("M1093 789L1029 826M1097 801L1077 826","gold",2,undefined,
      then("lamps","Reading by shadow","the scholars · lamps at an angle",
        "The scholars try light from the side as well as charcoal. A faint depression might cast a shadow when it can no longer be read head on."),"dashed"),
    pin(1046,907,"Angled lamps","gold",then("time","An approaching limit","the prediction after the rubbings",
      "The narrator expects the words to be beyond recovery soon. That forecast gives the deputations a reason to seek a fresh inscription while the present one can still be read."),201),
    pin(1255,731,"The envoys","red",then("petition","A new surface","the delegations · a request to renew the pledge",
      "Delegates ask for the undertaking to be carved again on another material. Accounts of these audiences suggest a very selective deafness."),204),
    ...sketch("red","M1166 780Q1252 746 1343 780L1330 801L1316 778L1295 807L1279 781L1255 809L1233 781L1214 807L1193 780L1181 800Z",
      "M1166 844L1181 822L1193 843L1214 818L1233 846L1255 817L1279 846L1295 818L1316 843L1330 823L1343 844Q1255 878 1166 844Z"),
    pin(1255,907,"Some eaten","red",then("delegates","The price of asking","last lines · waiting beside the rock",
      "Some delegates have themselves been eaten. Fewer people are now inclined to object. The descendants wonder about the wisdom of the choice their ancestors made."),204),
  ];
  board("feast-and-famine", "", "The wolf on the stairs", "NewCon Press · contents", [239,109],
    "Count the stories beside NewCon’s numbering, then follow Steve home on the right. The two wolves show what he sees seven years into his life and what he sees now. Compare his spoken promise with the one carved on Mount Nod. Red marks danger, teal the work of care and gold the changing inscription.",
    "The contents follow NewCon. Care and The God Shark follow the author’s complete reprints. Their wording may differ from the 2013 collection. The other eight entries locate stories in the book.",page,1,2,3,4);
}

function deluge() {
  const spec = [
    // The road ends at an empty fuel gauge. Only the two arrows between the names
    // and below the wheel describe the relationship between the travellers.
    form("M53 142H238M67 155H131M156 155H222","ink",2),
    form("M61 123V67Q61 56 73 56H164Q178 56 184 66L209 93L225 98Q231 100 231 112V125H61Z","teal",3,"teal"),
    form("M72 67H136V95H72ZM151 67H174L199 95H151Z","teal",2.2,"paper"),
    form("M145 57V125M153 105H165M64 108H75V116H64M230 106H220V114H230","teal",2),
    ...[96,196].flatMap(x => [
      { ...form("M-17 0C-17 -23 17 -23 17 0C17 23 -17 23 -17 0Z","ink",3,"paper"),at:[x,125] },
      dot(x,125,7,"ring","ink"),
    ]),
    text(367,98,"Flight from Forst",28,"teal"),
    gloss(367,139,"After the executions"),
    form("M1166 151V143C1166 26 1340 26 1340 143V151Z","red",3,"paper"),
    form("M1181 127C1199 53 1307 53 1325 127","ink",2.5),
    form(times(9,i => line(turned([[1253,67],[1253,i%2 ? 76 : 82]],(i-4)*19,1253,143))).join(""),"ink",2.5),
    text(1184,171,"E",19,"red"),text(1322,171,"F",19),
    form("M1255 137L1192 128L1250 146Z","red",2.5,"red"),
    dot(1253,142,8,"circle","red"),
    text(1021,98,"The van stops",30,"red"),
    gloss(1021,139,"Out of fuel at dusk"),

    head(262,208,"Former student","teal"),head(1138,208,"Former tutor","red"),
    label(262,266,392,78,"Katy Lewkowitz","teal",cite("katy","Katy drives","Chapter 1 · Amidst the Bones, opening",
      "Katy has driven for two days and half a night. Her exhaustion makes the abandoned cars hard to avoid."),38,"round"),
    label(1138,266,392,78,"Emil Weber","red",cite("emil","Emil argues","Chapter 1 · argument about diesel",
      "Emil challenges Katy’s assumption that the other vehicles are empty. His familiar voice reminds her of her old tutor."),38,"round"),
    arrow("emil","katy","red",cite("teacher","Emil taught Katy","Chapter 1 · Katy settles back in the driver’s seat",
      "Katy remembers the days when Emil was her tutor. Then his careful speech never wore on her.")),
    text(700,243,"Taught",29,"red"),

    form("M59 366H133M391 366H465M935 366H1010M1268 366H1341","gold",2),
    head(262,372,"At the wheel","teal"),head(1138,372,"In the back","red"),
    label(262,421,383,55,"Rest before driving","teal",cite("sleep","Katy wants to stop","Chapter 1 · outskirts of Wrocław",
      "The van runs out of fuel outside Wrocław. Katy insists she must sleep before she can drive safely."),33),
    gloss(262,472,"She fears a crash."),
    label(1138,421,392,55,"Siphon more diesel","red",cite("fuel","Emil offers to look","Chapter 1 · the other vehicles",
      "Emil offers to look for diesel while Katy sleeps. The offer alone tells us nothing about what he finds."),33),
    gloss(1138,472,"He fears pursuit."),
    text(262,540,"Two days and half a night",27,"teal"),
    gloss(262,575,"How long Katy has driven"),
    label(1138,534,368,53,"A threat to hang Emil","red",cite("threat","An unplaced threat","Journal of the Plague Year · PT308",
      "The travellers report a threat to hang Emil. Its location remains uncertain.",2),26,"page"),
    gloss(1138,593,"The place is uncertain."),

    // The view through the upper spoke is a road vanishing into dusk.
    form(oval(700,453,151),"teal",5,"teal",cite("wheel","Who has the wheel?","Chapter 1 · opening and recollection of Forst",
      "The pair have fled the executions at Forst. Katy drives while Emil speaks from the back. His objections have to contend with the driver’s limits.")),
    form(oval(700,453,131),"teal",3.5,"paper"),
    form("M599 381H801M617 366H680M753 350H775","gold",2),
    form("M677 381C677 348 723 348 723 381Z","gold",2.5,"gold"),
    form("M606 421L692 381H708L794 421M644 392H613M763 396H797","ink",2),
    form("M700 385V389M700 393V398","ink",3),
    form("M577 408L669 426L650 469L569 449ZM823 408L731 426L750 469L831 449Z","teal",3.5,"teal"),
    form("M670 580L681 486H719L730 580Q700 588 670 580Z","teal",3.5,"teal"),
    form("M592 431L636 440M808 431L764 440M700 516V565","teal",2.5),
    form(oval(700,453,52),"teal",4,"paper"),
    form(oval(700,453,36),"teal",2,"teal"),
    form(line(ring(700,453,16,16,6))+"Z","teal",2.5,"paper"),
    form(times(6,i => line(turned([[700,426],[700,431]],i*60,700,453))).join(""),"teal",3),
    arrow([206,661],[1194,661],"teal",cite("guide","Katy tries to protect Emil","Author’s synopsis · The Bloody Deluge",
      "Tchaikovsky describes Katy guiding her former mentor towards safety in Poland. The two arrows show who helps whom.",1),"dashed",5),
    text(700,644,"Tries to protect",32,"teal"),

    // At the shared table each traveller has a place. The separate trip stays outside.
    rule([[206,682],[206,707],[680,707],[700,725],[720,707],[1194,707],[1194,682]],"gold",3),
    head(700,765,"Jasna Góra","gold"),
    label(700,809,581,65,"Together at the abbot’s table","ink",cite("table","A shared table","Journal of the Plague Year · PT321–322",
      "At Jasna Góra the abbot addresses Doctor Weber. Katy and Emil sit together at the table.",3,4),38),
    ...[206,1194].flatMap(x => [
      form(oval(x,797,62),"gold",2.6,"gold"),
      form(oval(x,797,47),"gold",2,"paper"),
      { ...form("M-94 749V778Q-94 790 -85 790Q-76 790 -76 778V749M-85 749V854","gold",3),at:[x,0] },
      { ...form("M85 854V784C69 784 73 747 85 747C97 747 101 784 85 784","gold",3),at:[x,0] },
    ]),
    label(700,888,710,58,"SFBook’s separate rescue trip remains open","ink",
      cite("return","A second crossing?","SFBook · Journal of the Plague Year, Katy’s return",
        "The review describes a return to Poland to rescue Emil. The van scene and the two passages at the monastery leave that extra journey unconfirmed.",5,0,3,4),24,"page"),
  ];
  const mid = passage("Journal of the Plague Year · The Bloody Deluge",6);
  const end = passage("The Bloody Deluge · standalone edition",7);
  const ride = [
    ...inset(spec,0.775,8,32),
    rule([[1097,41],[1097,757]],"gold"),
    head(1230,62,"The separation","teal"),
    ...[1168,1230,1292].flatMap(x => [
      form(oval(x,108,22),"ink",2.4,"ink"),
      form(oval(x,108,16),"gold",2,"paper"),
      rule([[x-11,105],[x+11,105]],"gold"),
      rule([[x-8,112],[x+8,112]],"gold"),
    ]),
    pin(1230,158,"Three headlamps","red",cite("lights","At the end of the street","Chapter 1 · the dogs and the motorbikes",
      "The barking dogs have given them away. Katy nearly collides with Emil as she runs. He is already facing the lights of the bikes. Their quarrel over the need for sleep has given way to a fight for survival."),240),
    pin(1230,203,"One extra rider","teal",cite("rescue","The horsewoman","Chapter 1 · Katy’s plea to the mounted archer",
      "Katy asks the archer to take Emil. He can barely keep his seat, so the woman moderates the horse’s pace. Even so, Katy on foot could never keep up. Getting Emil away means leaving Katy behind."),240),
    pin(1230,248,"An empty pistol","red",cite("gate","The garden gates","Chapter 2 · History’s Repeaters · escape through the fence",
      "Katy takes a knife from the fallen rider. A gate blocks her escape, then shields her from gunfire. At the next gate she bloodies her pursuer’s nose with the empty pistol and bluffs him into putting his own weapon down."),240),
    pin(1230,293,"Where is Emil?","teal",mid("news","News from the rescuers","PT298, PT300 · a warning reaches the party",
      "Rescued in her turn, Katy asks about Emil before she remembers to thank her helpers. She learns that the people to whom he was taken are already moving and that he has gone on to Jasna Góra."),240),
    rule([[1120,332],[1340,332]],"gold"),
    head(1230,372,"Jasna Góra","gold"),
    form("M1123 535V477H1142V493H1160V477H1179V493H1193V453H1204V424L1230 394L1256 424V453H1267V493H1281V477H1300V493H1318V477H1337V535Z","gold",2.5,"gold",
      mid("decision","A meal and a decision","PT314, PT320 · Leszek’s quarters",
        "Leszek introduces himself as abbot. An invitation to dinner gives him occasion to decide the fate of his guests. Candlelight and lanterns share his quarters with one electric light. The tower stands for his authority here.")),
    ...sketch("gold","M1204 424H1256M1193 453H1267M1193 460H1267M1123 503H1193M1267 503H1337",
      "M1220 447V438Q1230 425 1240 438V447ZM1193 493V535M1267 493V535",
      "M1213 535V503Q1213 489 1230 480Q1247 489 1247 503V535M1230 480V535",
      "M1145 514V527M1169 514V527M1291 514V527M1315 514V527"),
    pin(1230,573,"Emil refuses","red",mid("conscience","No pretence of faith","PT322, PT341 · Emil’s answer and Katy’s attempts to persuade him",
      "Emil is prepared to risk his life. Katy can imagine many ways of observing the forms of devotion, from mouthing a hymn to baptism. Nothing she says will induce him to profess a faith he lacks."),242),
    pin(1230,624,"The Leopard","red",mid("armour","New arrivals in the camp","PT355 · Leszek calls for Tomasz",
      "From above, Tomasz identifies a Leopard 2A4M CAN in the growing encampment of the Order. He recognises signs of use in the way it moves. The force at their gates now has a tank."),242),
    pin(1230,675,"A nail driven in","red",mid("nail","Danziger and Leszek","PT425 · the abbot’s hand",
      "Danziger drives a nail through the abbot’s hand into wood. Where Leszek could decide the fate of strangers over a meal, his own body has now become a means to draw the defenders outside."),242),
    pin(1230,726,"A sally","teal",end("sally","The defenders come out","PT154 · Danziger turns towards the camp",
      "Soldiers are trying to alert the camp. Danziger realises that the defenders have come out to fight, just as he hoped they would to rescue the abbot."),243),
    rule([[52,775],[1348,775]],"gold"),
    head(148,813,"Between tents","red"),
    form("M49 905L98 846L147 905H49ZM98 846H180L228 905H147M98 846L89 905H112ZM159 846L150 905M98 846L57 876L41 906M180 846L250 906","red",2.5,"red",
      end("ropes","Resistance breaks into skirmishes","PT156 · Jenna in the camp",
        "Jenna hauls Katy between tents and over the ropes. The fighting has broken up into smaller encounters. Katy can already imagine the enemy recovering from the surprise.")),
    pin(407,822,"The sword breaks","red",end("steel","Tomasz catches Danziger","PT158 · the duel",
      "Hamid’s steel prevails against the old metal in Danziger’s weapon. It breaks at the guard. Tomasz strikes his opponent in the ribs. Gunfire interrupts his triumph."),260),
    ...sketch("red","M303 887H332V881H305ZM332 867V902H342V867ZM342 876H376L364 887L379 895H342Z",
      "M408 876H487L515 886L487 895H408L396 887ZM382 865L385 876M386 896L391 908"),
    pin(674,822,"The Order scatters","red",end("break","The rout","PT158 · the flight of the Order",
      "Some fire at the mounted fighters and bring down horses and riders. Most of the Order run. The collapse of the force leaves plenty of fighting to be done."),244),
    pin(674,886,"Behind the walls","teal",end("surgery","Night and day","PT159 · Tomasz brought back to Jasna Góra",
      "Katy fires until her ammunition runs out. Tomasz is brought back within the walls. Katy and Hamid work alongside the others to save the wounded."),244),
    pin(948,822,"Paul grieves","teal",end("paul","Loss after the fighting","PT160 · Jenna and Magdayeva in the open air",
      "Paul has come out with them, still grieving for Tomasz. Where Jenna sees a future, Paul imagines the next ruler who might raise an army."),234),
    pin(948,886,"The Kraków road","teal",end("road","A field of rubbish","PT160 · the animals at dawn",
      "In the dawn chill the animals stir on the road to Kraków. Beyond them the Order’s camp has become a churned field of discarded rubbish. The road gives the scene a bearing. Arrival lies outside this passage."),234),
    ...sketch("teal","M1100 856H1350M1219 856L1116 911M1237 856L1344 911",
      "M1228 861V868M1228 880V901M1134 881H1155M1304 871H1332"),
    form("M1194 856C1194 812 1262 812 1262 856Z","gold",2,"gold"),
    ...sketch("gold","M1183 836L1169 831M1199 817L1190 805M1228 811V793M1257 817L1266 805M1273 836L1287 831"),
  ];
  board("the-bloody-deluge","deluge","Who leads whom?", "The van and the siege", [550,116],
    "Start at the wheel. The red arrow runs from teacher to student. The dashed arrow gives Katy’s aim in the author’s synopsis. Their places at the table reunite them after the separation at right. Read the fighting and its aftermath along the foot. The tower and table are emblems.",
    "Chapters 1 and 2 follow the OverDrive sample. Indexed passages in the anthology and standalone editions have separate page counts. The last check reaches the Kraków road at dawn. The intervening journey and the precise end of the text remain incomplete.",ride,4,2,5,6,7,
    "Adrian Tchaikovsky, The Bloody Deluge, in Journal of the Plague Year (Abaddon, 2014), PT298–300, PT314, PT320–322, PT341, PT355 and PT425, the rescuers, Leszek’s dinner and the siege.",
    "Adrian Tchaikovsky, The Bloody Deluge (Abaddon, 2014), PT154–160, the sally, the tents, Tomasz and Danziger, the wounded and the dawn road.");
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
    head(367,695,"Author’s site","red"),
    label(367,753,465,70,"Belt and Bracers","red",cite("variant","The singular variant","After the War · introductory list of works",
      "Tchaikovsky’s page calls the novella Belt and Bracers. The ebook heading resolves this edition’s spelling.",2,0),35),
    rule([[235,791],[499,791]],"red",3,"dashed"),
    head(1032,150,"One · on the barge","blue"),
    label(1032,212,561,70,"A relic goes on display","blue",cite("barge","Aboard the barge","Belts and Bracers · One, Lodovi’s case",
      "The barge is heading east for Arven. Lodovi opens a case and shows what she believes to be the Lily Oriflamme. The arrival itself belongs to Three, after the return to the shop."),36),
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
  const border = passage("Belts and Bracers · Three",3);
  const city = passage("Belts and Bracers · Four",3);
  const trade = passage("The Art of the Steal · Belts and Bracers",4);
  const change = passage("The Art of the Steal · Belts and Bracers",5);
  const leaves = inset(spec,.71,203,80);
  leaves.find(m=>m.id==="barge").title="A suspect relic";
  leaves.find(m=>m.id==="barge").box[0]+=31;
  leaves.push(
    form("M800 294V201H806V293M806 208Q837 199 865 210L855 221L865 234Q833 223 806 235Z","blue",2.4,"blue",
      cite("flag","Lodovi’s apparent treasure","Belts and Bracers · One, Catt’s private admission to Fisher",
        "Lodovi believes she is displaying a powerful rallying standard. Catt tells Fisher the reformers lack the genuine Lily Oriflamme. A second switch will later take the doctors themselves by surprise.")),
    ...sketch("blue","M834 225Q813 210 830 214Q835 222 835 225Q850 207 843 222L834 225V229","M836 285H1026M870 268H963M819 326H1082M828 333H1072"),
    ...times(5,i=>({...form("M-14 -9H14V9H-14ZM-9 -5L9 5M-9 5L9 -5","blue",1.6,"paper"),at:[864+38*i,310]})),
    form("M1040 291L1070 271H1090L1110 291ZM1073 271V249H1087V271","gold",2.2,"gold",
      cite("cargo","A second errand on the same boat","Belts and Bracers · One, the Caskenny brandy on deck",
        "Crabbe depends on the pair for an introduction at Athaln. Catt hopes it will be quick. On deck he cannot explain that reformers below are preparing to oppose the authorities they need to approach.")),
    // The river turns into a canal under Athaln’s bridge.
    head(124,80,"Three","blue"),
    pin(126,124,"The border","blue",border("crossing","New carriers","the Shelliac handover",
      "Two Shelliac crews transfer cargo and passengers at the border. Fisher handles the inspection near a ruined fort. Catt notices the plainer boat and the paperwork on the Arven side."),191),
    form("M40 183H66V198H90V183H116V198H142V183H168V198H191V183H212V279H186Q186 216 126 216Q66 216 66 279H40Z",
      "blue",2.6,"blue",border("canal","Inside Athaln’s wall","the search of the barge",
        "When Catt comes on deck the river has become a stone-sided canal. A bridge hides the sky, placing him inside the wall of Athaln. Fisher and Crabbe emerge with their luggage.")),
    ...sketch("blue","M41 208H210M41 227H78M174 227H212M41 251H61M191 251H212",
      "M54 211V226M202 211V227M101 209V220M151 209V220M126 209V216",
      "M55 278Q55 236 88 219M198 278Q198 236 165 219"),
    ...times(5,i=>({...form("M0 0Q13 8 27 0Q40 -8 54 0Q67 8 81 0Q95 -8 108 0","blue",1.8),at:[62+14*(i%2),266+11*i]})),
    pin(126,350,"Athaln","blue",border("arrival","Three travellers under guard","on deck with the soldiers",
      "Catt cannot afford to advertise his business with the Grand Master in earshot of Lodovi’s reformers. The soldiers’ orders apply to the three doctors. Lodovi later explains why she is free to visit."),188,26),
    pin(125,409,"Oversy","blue",border("guard","A demonstration at close range","the Gryphon Guard on the bank",
      "Catt finds himself looking straight into the creature’s throat as his protective magic falters. At a command it leaps back, landing on human feet. Oversy is smiling at him."),188,25),
    arrow([125,440],[125,478],"blue",border("permit","A client in command","Johannes Keymarque at the door",
      "The Master of the Orchid Order wears all the warrior orders’ signs at his throat. More immediately useful is the fact he is a client. Confirmation that Catt has brought the item changes his reception."),"solid",2),
    head(124,526,"Four","teal"),
    pin(127,568,"Sealed papers","teal",city("papers","A licensed address","the boarding house",
      "Keymarque’s papers let all three lodge where foreigners are permitted. Their host’s extraordinary attentions reveal the force of that seal even outside official chambers."),197),
    pin(126,632,"Irongarden","teal",city("garden","The requested introduction","the visit to the Chapter House",
      "Crabbe wants the doctors to press his case as soon as the Grand Master receives the wand. The next day they go to the Irongarden, where the Flower Council meets."),189,25),
    // The open pincer faces the single bracer on the page.
    head(1270,80,"Nystal","gold"),
    pin(1270,124,"A limited model","gold",trade("maker","The maker as model","PT59 · Nystal",
      "Crabbe describes the bracer as a way of making its wearer more like its maker. That narrow purpose explains why an engraving of Nystal will matter when Catt finally understands what he has seen."),193,22),
    pin(1270,176,"The belts","gold",trade("model","Where to find a Gryphon","PT62 · Gryphon",
      "How is a form to be copied if nobody has seen the original? The doctors consider whether successive generations of guards could have relied on earlier belt wearers for their model."),192),
    form("M1334 414L1265 382L1237 340Q1186 314 1195 222Q1211 263 1250 266L1261 290L1274 280L1288 301Q1315 279 1251 212Q1360 242 1333 345L1351 374Z",
      "red",3,"red",change("pincer","The return of the bracer","PT110–111 · Nystal, Vathesk and Oversy",
        "Keymarque orders Oversy to take Crabbe. Catt sees a shell, pincers and many eyes. Oversy offers the bracer back too late. Smaller limbs replace it as a pincer cuts him down.")),
    ...sketch("red","M1254 339L1292 319L1327 344M1269 354L1295 340L1334 364",
      "M1278 369L1329 393M1307 309Q1329 265 1279 236M1205 264Q1213 307 1253 316",
      "M1289 353L1299 350L1310 362L1302 368Z"),
    pin(1270,467,"A Vathesk","red",change("native","A mistaken likeness","PT110–111 · Crabbe and Nystal",
      "Catt had wondered why Crabbe bore only a poor likeness to the man in the engraving. The sight of Crabbe’s native form reveals how much work the single bracer was doing."),194,24),
    pin(1270,538,"Copied belts","red",change("switch","What the copies displaced","PT111 · Sartorian and belts",
      "The Sartorian’s workmanship could fool a veteran wearer. Catt understands that Crabbe exchanged copies for the true belts. His account leaves the mechanics of the substitution uncertain."),196),
    pin(1270,611,"Dorhambri","red",change("mention","A place remembered","PT113 · Dorhambri and Vathesk",
      "Catt reminds Fisher that he freed Vathesk at Dorhambri. Fisher evades the question of whether one was Crabbe. The remembered place is separate from the visit to Athaln."),191,24),
    text(1270,653,"In recollection",20,"red","caption"),
    rule([[44,741],[1357,741]],"gold",2),
    // Follow three changes of container or contents below the leaves.
    form("M68 773H152Q173 830 152 896H68Q50 830 68 773ZM64 790H157M60 812H161M61 853H160M63 880H155",
      "gold",2.8,"gold",trade("barrel","An awkward rescue","PT84–85 · Crabbe",
        "A barrel solves one problem of removal from the cells but creates a problem of weight. After Crabbe emerges in an alcove Catt introduces the Satchel of Prodigious Contents. Lodovi meets them near the Garden.")),
    ...sketch("gold","M81 774Q67 835 81 895M139 774Q154 835 139 895","M99 774V895M121 774V895"),
    pin(331,800,"An occupied barrel","gold",trade("weight","An unexpected burden","PT83–84 · Nystal",
      "The confinement of a wearer of the bracer in a barrel prompts a joke about whether Nystal ever liked such close quarters. The rescue tests what the order to resemble a magician can mean."),307,25),
    text(331,861,"A captive emerges.",23,"gold","caption"),
    arrow([491,820],[542,820],"gold",undefined,"solid",2),
    pin(711,800,"A silent monkey","gold",trade("dummy","Testing the supposed Sartorian","PT92–93 · Sartorian",
      "When instructions produce no response Catt suspects he has asked too much. Then he recognises a long-dead monkey in clothes made by the very artefact he thought he possessed."),285,25),
    text(711,861,"The clothes are a clue.",23,"gold","caption"),
    arrow([875,820],[932,820],"red",undefined,"solid",2),
    pin(1133,800,"Crabbe writes","red",change("letter","The offer of further business","PT113 · monkey, knitted and leg, before Secrets and Lights",
      "Another monkey comes with a note from Crabbe about the next stage of their business. Catt has already seen enough of his customer’s legs to recoil from the phrasing."),354,26),
    text(1133,861,"A joke closes the account.",23,"red","caption"),
    key(241,894,["blue","Entry into Arven"]),key(604,894,["gold","Objects and copies"]),key(986,894,["red","The late disclosures"]),
  );
  board("belts-and-bracers","belts","First story, second item","The Art of the Steal · 2020 ebook",[463,155],
    "Read the numbered introduction and tale on the left leaf, then the barge and the twenty-day reversal on the right. Continue at the bridge in the left margin. Compare the single bracer with the copied belts and read the last message below.",
    "The OverDrive sample runs into Four and places the doctors inside Athaln in Arven. Indexed passages continue to Crabbe’s note before the next contributor. The flag, cargo, bridge, pincer and barrel are emblems. Catt’s memory of Dorhambri establishes no detour on this voyage.",leaves,1,2,
    "Adrian Tchaikovsky, Belts and Bracers, The Art of the Steal (2020), Three and Four, Shelliac transfer, Athaln’s wall, Keymarque’s seal and the Irongarden.",
    "Adrian Tchaikovsky, Belts and Bracers, indexed edition PtoCEAAAQBAJ, PT59, PT62, PT83–85 and PT92–93, transformation, the barrel and the supposed Sartorian.",
    "Adrian Tchaikovsky, Belts and Bracers, PtoCEAAAQBAJ, PT110–113, Oversy, the belt exchange, the Dorhambri conversation and the note before Secrets and Lights.");
}

function cannon() {
  // The same blade, hilt and pommel, drawn once as an absence and once as a possession.
  function sword(x, tint, claim, lost) {
    const engrave = (path, weight, fill, note) => ({
      ...form(path,tint,weight,lost ? undefined : fill,note,lost ? "dashed" : "solid"),at:[x,0],
    });
    return [
      engrave("M-75 662L88 584L132 579L101 610L-62 690L-126 721L-135 703Z",3.5,tint,claim),
      engrave("M-68 676L114 588M-55 659L-45 665L-46 678",2),
      engrave("M-98 638L-90 634L-39 712L-49 718L-67 688L-83 660Z",3,"paper"),
      engrave("M-138 699L-120 702L-119 721L-135 731L-150 721L-151 707Z",3,tint),
      engrave("M-118 695L-110 713M-108 690L-100 708M-98 685L-90 703M-88 680L-80 698",2),
    ];
  }
  const spec = [
    head(643,65,"Rebellion’s synopsis","gold"),
    label(643,111,456,60,"A mission to Prospero","ink",cite("envoys","The embassy","Rebellion · standalone synopsis",
      "Don Pedro, John, Jacques and Helena travel to seek help from Prospero. The names in this summary are only part of the cast.",1),34),
    gloss(643,167,"Don Pedro, John, Jacques and Helena"),
    dot(1220,116,36,"ring","gold",cite("milan","Intended Milan","Act I · Parolles’s boast and Rebellion’s synopsis",
      "Parolles boasts he could reach Milan on foot over water. It remains the intended destination here.",0,1)),
    arrow([893,116],"milan","gold",cite("appeal","An intended appeal","Rebellion · the appeal to Prospero",
      "The delegation means to see Prospero in Milan. The weather interrupts the voyage.",1),"dotted",3),
    text(1220,63,"Milan",32,"gold"),
    gloss(1034,91,"Intended destination","gold"),

    // The two crests frame the wreck. Keep the shore label and its hit area below the tide.
    form("M48 318Q98 284 175 307C327 353 326 191 508 211C410 243 464 320 528 299Q580 285 625 333Q723 397 814 306Q872 250 943 294C997 324 1042 217 927 208C1092 167 1139 346 1259 302Q1316 278 1352 309V405C1170 461 1072 372 861 408Q684 434 533 413C340 378 235 470 48 407Z",
      "blue",4,"blue",cite("wreck","A wreck in Illyria","Act I · Illyria, 1601, first stage direction",
        "The storm is over when the scene opens. Ropes, spars and wet cloth lie on the shore. Birds cast shadows over the sand.")),
    form("M50 338Q93 310 154 325C324 396 342 238 427 235C394 303 455 348 520 323Q557 310 612 351","blue",2),
    form("M824 331C895 256 939 364 1001 305Q1043 267 1004 225C1102 257 1126 391 1267 324Q1315 301 1350 331","blue",2),
    form("M82 354Q216 394 305 348M168 396Q351 362 411 293M290 393Q381 377 413 345","blue",2.4),
    form("M1055 289Q1128 388 1211 374M1026 292Q1063 358 1120 371M1165 389Q1255 392 1323 346","blue",2.4),
    form("M64 391Q118 415 209 410M380 380Q456 368 528 390M975 376Q1032 359 1091 386M1245 411Q1291 411 1331 392","blue",2),
    form("M464 269Q494 276 512 262C501 278 481 286 464 269ZM974 243Q962 258 940 253Q957 269 974 243Z","blue",2,"paper"),
    form("M493 233Q541 198 568 223M506 240Q535 228 551 240M895 222Q871 202 842 221M913 237Q895 224 878 238","blue",2.4),
    ...[[566,244,6],[588,228,4],[846,250,7],[830,229,4]].map(([x,y,r]) => dot(x,y,r,"ring","blue")),

    // The stage direction gives bird shadows, wet cloth, ropes and spars.
    ...[[77,246,1],[202,260,0.72],[1123,213,0.86],[1237,249,1.12]].map(([x,y,scale]) => ({
      ...form("M0 0Q29 -5 44 13Q61 -12 91 -13Q61 -1 45 28Q31 8 0 0Z","ink",2,"ink"),at:[x,y],scale,
    })),
    form("M571 384L701 194L694 232L721 208L602 398Z","ink",3,"gold"),
    form("M585 378L676 247M600 368L644 304","ink",2),
    form("M654 290Q693 349 762 311Q787 351 849 375C783 359 710 412 664 352L645 339Z","ink",3,"paper"),
    form("M670 307Q692 364 742 366M710 326Q754 353 783 342M767 353Q785 359 803 357M661 321L673 343","ink",2),
    form("M537 315L826 234L833 252L542 335Z","ink",3,"gold"),
    form("M552 322L614 305M724 274L813 248","ink",1.7),
    form("M645 279L666 295M653 276L674 294M661 273L682 292M642 291L680 278M633 300L675 286","ink",3),
    form("M552 332C542 375 461 367 473 343C494 309 545 363 449 378M820 257C813 315 875 375 929 342C951 326 920 306 900 335Q877 363 954 368","ink",2.6),
    form("M506 397Q567 378 619 399M733 396Q810 372 884 391","blue",3),
    label(700,471,404,69,"Illyria · 1601","blue",cite("shore","After the storm","Act I · opening stage directions and the moving heap",
      "One bundle on the shore begins to move and cough. The entrance names the survivor as Parolles."),42,"round"),
    rule([[51,471],[462,471]],"blue",2),rule([[938,471],[1349,471]],"blue",2),

    head(244,551,"Parolles","red"),head(700,551,"Benedick","teal"),head(1156,551,"The young archer","red"),
    rule([[465,530],[465,796]],"gold",1.8),rule([[935,530],[935,796]],"gold",1.8),
    ...sword(244,"red",cite("lost","Parolles reaches for a sword","Act I · the first reply on the beach",
      "A stranger answers his vow to stay ashore. Parolles reaches for the sword he has lost to the sea."),true),
    ...sword(700,"teal",cite("help","An outstretched hand","Act I · the introductions",
      "Benedick still has his sword. He offers a hand and the two men exchange names."),false),

    // The only shaft lies alongside the lowered bow. No arrow protrudes from the quiver.
    form("M1018 590L1054 718Q1071 739 1084 709L1071 579Z"+
      "M1095 591C1126 590 1170 587 1212 622C1247 664 1249 707 1247 740L1237 719C1231 676 1222 656 1202 633C1179 613 1159 605 1116 601Z"+
      "M1315 669L1331 696L1303 681L1313 679Z","red",3,"red",cite("halt","One remaining arrow","Act I · the challenge on the beach",
        "A youth orders Benedick to stop. Benedick notes the empty quiver and a single shaft. The youth lowers the bow and recognises him.")),
    form("M1018 590C1015 577 1068 566 1071 579C1075 591 1020 605 1018 590Z","red",3,"paper"),
    form("M1025 615L1073 605M1048 699L1082 691M1038 625L1059 679","red",2),
    form("M1095 591L1247 740M1192 626L1203 615M1199 631L1210 620M1206 638L1218 629M1211 645L1223 636","red",2.5),
    form("M1213 579L1313 679","red",3),
    form("M1216 583V599L1237 619V603L1254 604L1234 584Z","red",2.5,"paper"),
    text(244,771,"A lost sword",30,"red"),text(700,771,"A helping hand",30,"teal"),text(1156,771,"A lowered bow",30,"red"),
    gloss(244,802,"He reaches for it in vain."),gloss(700,802,"He still has his blade."),gloss(1156,802,"The quiver is empty."),

    // Two walkers leave staggered prints. Spacing and count are illustrative.
    form("M50 822Q204 806 326 820Q499 835 718 818Q892 805 1106 821Q1224 831 1350 813","gold",2),
    ...times(6,i => [
      { ...form("M0 -6Q-7 0 0 6H11V-6ZM19 -6C26 -10 44 -9 44 0C44 9 26 10 19 6Z","gold",2,"gold"),at:[74+i*79,850+14*(i%2)] },
      { ...form("M0 -7Q-9 0 0 7H12V-7ZM20 -6C29 -10 49 -11 49 0C49 11 29 10 20 6Z","gold",2,"gold"),at:[103+i*77,904-14*(i%2)] },
    ]).flat(),
    label(913,864,620,52,"Two tracks lead towards a voice","blue",cite("voice","A voice interrupts the walk",
      "Act I · the walk before the challenge","The men find no earlier human tracks on the beach. Benedick silences Parolles, and they hear a voice lamenting the sea."),33),
    gloss(913,910,"Someone laments the sea."),
    form("M1320 855Q1303 875 1320 895M1296 846Q1273 875 1296 904M1271 837Q1239 875 1271 913","blue",3),
  ];
  const tavern = passage("Even in the Cannon’s Mouth · Abaddon ebook",2);
  const knife = passage("Even in the Cannon’s Mouth · Abaddon ebook",3);
  const close = passage("Even in the Cannon’s Mouth · Abaddon ebook",4);
  const play = inset(spec,.74,10,53);
  play[1].box[0]+=40;
  play[1].box[2]-=40;
  play[2].at[0]+=30;
  play.push(
    rule([[1049,45],[1049,909]],"gold",2),
    head(1207,79,"A third weapon","violet"),
    // A pulse runs down the hilt of the knife the Scot gives Don John.
    form("M1181 156H1219L1213 245H1249V262H1218L1209 396L1198 435L1183 396L1176 262H1146V245H1181Z",
      "violet",3,"violet",knife("gift","From the Scot to Don John","PT41–43 · knife and Orsino",
        "Don John first feels the blade against his throat, then receives the same weapon in his hand. The Scot wants Orsino killed and signs of Aragon left by the body.")),
    form(oval(1200,139,23),"violet",2.6,"violet"),
    ...sketch("violet","M1198 268V411M1183 270L1192 387M1172 251H1224","M1186 163L1217 173M1186 180L1216 190M1186 216L1214 226",
      "M1138 201H1172L1188 191L1196 217L1208 175L1216 205L1227 201H1255"),
    pin(1207,480,"A hidden intruder","violet",knife("unseen","A route through shadows","PT50–51 · Orsino and knife",
      "The Scottish Blade allows Don John to pass guards and servants unseen. At the threshold his remaining hesitation concerns the kind of man the killing would make him."),289,24),
    pin(1207,536,"A stolen purse","violet",close("theft","Two items disappear","PT60 · purse and knife",
      "The thief takes the knife to cover the theft of a purse. Parolles acquires the more powerful object almost incidentally. Soldiers fall upon Don John."),288,24),
    pin(1207,592,"An open hand","violet",close("hand","Payment divided","PT64 · purse and knife",
      "Parolles can keep the purse. When a hand is held out for the knife he looks at the dull blade in astonishment. Compare this request with Benedick’s offer of a hand on the shore."),284,24),
    rule([[1085,636],[1335,636]],"gold",2),
    form("M1183 673H1227V703Q1270 727 1262 771Q1205 800 1148 771Q1141 727 1183 703Z","blue",2.8,"blue",
      close("flask","The last prop","PT48 and PT64 · flask, immediately before About the Author",
        "A flask figures in the plan for getting into the garrison. A silver flask reappears in the final address. Milan is spoken to the reader across the boundary between worlds.")),
    ...sketch("blue","M1176 673V662H1234V673ZM1183 686H1227M1183 697H1227",
      "M1164 760Q1206 779 1247 760M1190 711Q1163 723 1162 746"),
    pin(1207,825,"Milan again","blue",close("last","Two mentions of Milan","PT56 · Pedro, and PT64 · Milan",
      "Macbeth tells Pedro that the wizard of Milan was murdered in his tower. The final turn towards the reader names the city again. Neither utterance records an arrival of the embassy."),283,26),
    text(1207,882,"A city in whose world?",22,"blue","caption"),
    rule([[48,761],[1012,761]],"gold",2),
    pin(202,808,"Ganymede and Jacques","teal",cite("names","Names on the beach","Act I · after the challenge",
      "The archer names himself and his older companion, a philosopher with the delegation. As lightning probes the wreckage Parolles proposes retreat and nearly collides with Helena."),328,24),
    pin(523,808,"Viola and Feste","teal",tavern("taproom","The disguised pair","PT26–28 · Viola and knife",
      "Viola scans the taproom for four foreigners. A knife pins a sleeve to the table and Feste moves round to box the strangers in. That small blade has an immediate practical use."),286,24),
    pin(849,808,"At the garrison","teal",tavern("garrison","The stage resets","Act IV · PT34–35 · Viola",
      "The act opens on the garrison with Don John whispering to Viola’s drunken kinsman. The order to confine a prisoner with Pedro places the embassy’s difficulties inside the fortifications."),290,24),
    arrow([355,867],[424,867],"teal",undefined,"solid",2),
    pin(202,867,"Parolles gets a part","teal",knife("boast","A useful liar","PT48 and PT52 · Parolles",
      "A talent for extravagant tales becomes a part in a plan. As Parolles piles one improbable detail on another, Orsino questions him and the hall fills with listeners."),294,24),
    pin(581,867,"A battle invented","teal",close("lepanto","The performance continues","PT60 · Pedro and Orsino",
      "Parolles keeps his audience at the imaginary battle of Lepanto. Challenges from his listeners provide fresh material. His performance draws attention at exactly the moment theft depends on distraction."),283,24),
    pin(878,867,"Orsino listens","teal",close("accounts","Contradictory reports","PT61 · Orsino and Viola",
      "After a single fabulist comes a crowd of competing accounts. Orsino hears his wife, his fool and his prisoners before dismissing everyone but Viola."),259,24),
    key(55,904,["red","Weapon missing or spent","dashed"]),
    key(414,904,["teal","A part to play"]),
    key(734,904,["violet","The Scottish Blade"]),
  );
  board("even-in-the-cannons-mouth","cannon","After the storm","Illyria · shore and garrison",[184,122],
    "The open ring is an intended destination. Compare the swords on the shore, then follow the performers along the foot. A separate column tracks the Scottish Blade from a threat to a request. The silver flask returns attention to Milan.",
    "Act I follows the OverDrive sample. Later scenes are checked in indexed passages of the standalone novella through the address before About the Author. The objects have no archaeological scale. Reports about the wizard and the closing address do not confirm a meeting in Milan.",play,1,
    "Adrian Tchaikovsky, Even in the Cannon’s Mouth (Abaddon, 2016), edition kOA_CwAAQBAJ, PT26–28 and PT34–35, the taproom and Act IV at the garrison.",
    "Adrian Tchaikovsky, Even in the Cannon’s Mouth, kOA_CwAAQBAJ, PT41–43, PT48 and PT50–52, the Scottish Blade, a part for Parolles and the hall.",
    "Adrian Tchaikovsky, Even in the Cannon’s Mouth, kOA_CwAAQBAJ, PT56 and PT60–64, Macbeth’s news, the theft, Orsino’s hearing and the last address.");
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
  const journey = passage("Redemption’s Blade · Solaris ebook",1);
  const crown = passage("Redemption’s Blade · Solaris ebook",2);
  const ending = passage("Redemption’s Blade · Solaris ebook",3);
  const quarter = inset(spec.slice(0,-2),.68,6,65);
  quarter[0].at[0]=quarter[1].at[0]=534; quarter[1].text="A shelter of bone";
  quarter.push(
    // The sword is straight. The remedy follows a chain of owners and
    // conjectures. The four lozenges below count candidates, not gems.
    rule([[977,57],[977,634]],"gold"),
    head(1163,81,"A different relic","gold"),
    pin(1163,133,"One gold sun","teal",cite("market","A lead in the market","Chapter 3 · the Grennish dealer",
      "Beneath the tent Celestaine buys a name. The dealer directs her across the Cherivell border to Doctor Catt in Cinquetann Riverport. This is a lead on a buyer, well before she has a remedy."),341,28),
    form("M1016 216L1075 190L1116 228L1164 173L1213 228L1261 190L1315 216L1282 314H1047Z",
      "gold",3,"gold",journey("dominion","An unworn emblem","PT47 · crown",
        "The Kinslayer meant the crown to proclaim dominion over the world. Celestaine’s defeat of him prevented him from wearing it. A relic of power now attracts a search for healing.")),
    ...sketch("gold","M1030 219L1074 204L1118 245L1164 192L1210 245L1263 204L1301 219M1038 282H1293M1043 298H1288",
      "M1060 260Q1090 244 1116 271Q1143 260 1164 230Q1186 260 1212 271Q1240 244 1270 260"),
    form("M1164 216L1188 246L1164 273L1140 246Z","blue",2.8,"blue",
      crown("gem","An object under repair","PT321 · Catt",
        "Catt fits a blue gem back into its setting with fingers still partly splinted. The work combines precise handling and magic. It is the opposite of a sword stroke.")),
    ...times(2,i=>({...form("M-12 0Q0 -24 12 0Q0 24 -12 0ZM-7 0H7M0 -7V7","gold",2,"paper"),at:[1074+183*i,234]})),
    pin(1163,357,"Ralas remembers","gold",journey("ralas","A life the crown might change","PT122–125 · Ralas",
      "Ralas recalls what followed his capture and waking on a stone table among Heart Takers. He also knows of the crown’s several relics. His own history complicates any hope that its power has only one possible use."),344,25),
    pin(1163,414,"Heno suspects a trap","red",journey("warning","A conjecture about the wearer","PT247 · crown",
      "Heno wonders if the Kinslayer’s magic might take control of whoever wears the crown. He offers a possibility. The later sight of the gems feeding rage does not by itself settle the question of control."),356,25),
    arrow([1163,446],[1163,495],"red",crown("grip","A struggle over the hammer","PT307 and PT319 · Nedlam",
      "Nedlam gets past Wall’s hammer even when disarmed. A later blow costs her the effort of swinging her ironbound club one-handed. The difference between body and weapon matters again."),"solid",2.7),
    pin(1163,527,"Wall and the crown","red",crown("wall","Stolen power in use","PT319 · crown",
      "Celestaine sees the light of the gems feeding Wall’s rage in the fight. She moves to strike at his exposed throat and is knocked back. The power she wants to put to healing is already at work."),370,26),
    pin(1163,585,"After victory","teal",crown("win","A death and an unfinished task","PT325 · Nedlam",
      "Nedlam calls the fight a victory. Celestaine can point to Lord Wall’s death but wants evidence that their actions have actually improved the world."),342),
    rule([[46,655],[1354,655]],"gold",2),
    head(275,705,"The Aethani quarter","teal"),
    head(711,705,"Amkulyah","gold"),
    head(1149,705,"Heno","red"),
    ...times(4,i=>({...form("M0 -29L29 0L0 29L-29 0ZM-15 0L0 -15L15 0L0 15Z","teal",2.6,"teal"),at:[160+i*74,763]})),
    pin(271,836,"Four stand in front","teal",ending("four","A doubtful crowd","PT330–332 · Aethani, Kul and prince",
      "The makeshift quarter reminds Celestaine how much the refugees have lost besides wings. Amkulyah gathers a sceptical crowd. Four older Aethani stand out in front of the others."),419,27),
    arrow([441,766],[540,766],"gold",ending("refusal","Who gets the first chance?","PT332 · Ralas",
      "Ralas expects the prince to take precedence. Kul backs away when Ralas gestures with the crown. Celestaine has to rethink what the prince wanted from the outset."),"solid",3),
    ...[false,true].flatMap(flip=>times(6,i=>({
      ...form("M-22 0Q-61 -30 -130 -18Q-97 0 -61 5L-22 0ZM-29 -2L-86 -11","gold",1.8,"paper"),
      at:[707,742+i*9],flip,scale:round(1-i*.09),
    }))),
    pin(708,836,"He never flew","gold",ending("never","What restoration leaves out","PT332 · wings",
      "Kul’s wings had barely developed when they were taken. He asks who could teach him to fly if he got them back. Restoration of a body would still leave a break in the transmission of skill."),355,27),
    arrow([859,766],[971,766],"red",ending("memory","Heno’s memory","PT335 · Celest and flying",
      "Unlike the prince, Heno has seen the Aethani ride the air. What begins as a memory of wonder turns into an admission of his people’s part in destroying Aethan."),"solid",3),
    pin(1158,766,"He remembers flight","red",ending("responsibility","An admission","PT335–336 · flying and Aethani",
      "Heno refuses to leave the blame with the Kinslayer. He speaks of cruelty as a choice he made. Later opposition to the warlord cannot on its own erase his participation."),352,25),
    pin(1158,836,"Celestaine stops him","red",ending("wrist","A companion about to leave","PT336 · Celest",
      "Heno considers finding Thukrah and helping somehow. Celestaine catches his wrist. The immediate question has shifted from what to give the prince to what the companions owe each other."),355,25),
    key(56,887,["gold","Relic or lost capacity"],["teal","A promise to repair"]),
    text(783,913,"Who would teach him to use the wings?",32,"teal","caption"),
  );
  board("redemptions-blade","blade","Under dragonbone","Bladno and the Aethani quarter",[207,118],
    "Follow the promise made under Vermarod’s jaw into the market and the struggle over the crown. At the foot, compare a prince too young to remember flight with Heno, who remembers it all too well. The wing devices evoke the art in chapter 1.",
    "Chapters 1–3 follow the OverDrive sample. Later episodes use indexed passages of the Solaris ebook, including the crowd and Heno’s confession. PT numbers are search locators, not print pages. Gaps remain between these passages and after the exchange at PT336. No individual restoration is inferred.",quarter,
    "Adrian Tchaikovsky, Redemption’s Blade (Solaris, 2018), indexed edition rrNcDwAAQBAJ, PT47, PT122–125 and PT247, the history and risks of the crown.",
    "Adrian Tchaikovsky, Redemption’s Blade, rrNcDwAAQBAJ, PT307, PT319, PT321 and PT325, Nedlam’s attack, Wall’s power, the repair and Celestaine’s doubt.",
    "Adrian Tchaikovsky, Redemption’s Blade, rrNcDwAAQBAJ, PT330–332 and PT335–336, the Aethani gathering, the prince’s refusal and Heno’s admission.");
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
  const sampling = passage("Raised in Darkness · investigatory stage",3);
  const leak = passage("Raised in Darkness · military intervention",4);
  const chair = passage("Raised in Darkness · Aftermath",5);
  const verdict = inset(spec,.66,0,58);
  verdict[0].at[0] = 628;
  verdict[1].box[0]+=77;
  verdict[1].box[2]-=77;
  verdict[1].size=17;
  verdict[3].box[0]+=66;
  verdict[3].box[2]-=66;
  verdict.push(
    rule([[930,50],[930,919]],"gold",2),
    head(1155,71,"2 · The same questions","red"),
    pin(1155,116,"Four rounds","red",chair("repetition","Repeated questions","interrogation session two · Jerrin’s fourth round",
      "Jerrin keeps returning to motive, allegiance and help. The answers change little. Vulpern privately entertains an explanation in which the machinery of empire itself might produce heretics."),351,27),
    // The cup survives all the way to the last line.
    form("M1051 191H1233Q1224 271 1156 274H1129Q1064 271 1051 191ZM1230 205C1302 184 1286 254 1204 252",
      "red",3,"red",chair("tea","Tea from a dead world","interrogation session two · first paragraph",
        "The leaves come from a world reduced to ash. Vulpern helped bring that about. His sip recalls another sacrifice demanded in the name of keeping the Imperium alive.")),
    ...sketch("red","M1041 278H1243Q1224 292 1199 292H1085Q1057 292 1041 278Z",
      "M1057 211H1226M1064 225H1220M1229 212C1274 198 1261 244 1214 242",
      "M1100 181Q1109 170 1099 164Q1090 158 1098 145M1145 181Q1160 164 1149 157Q1139 151 1144 139M1188 181Q1198 170 1191 157"),
    head(1155,350,"The intervention","teal"),
    pin(1155,392,"Nine days to Malador","teal",leak("nine","An advance resisted","Deathwatch against the barricades",
      "The defenders engineer cave-ins and turn farm machinery against the advance. Nine days is the time it takes Deathwatch to reach Malador. Two other isolated caverns exceed its capacity to attack at once."),393,25),
    pin(1155,443,"A leak to trace","teal",leak("pattern","A pattern of ambushes","the lost sampling teams",
      "The locals anticipate the movements of Deathwatch. Jerrin interrogates the officials. Vulpern, criticised for sitting in his office, tries to find a pattern in the losses."),381),
    arrow([1155,469],[1155,506],"teal",leak("ruse","A false starting point","Vulpern tells Donaghl the plan",
      "Vulpern tells the governor he will burn Edrigor first. He later acknowledges that contamination there could be contained. The announced plan is a way of finding who passes warnings."),"dashed",2.8),
    pin(1155,542,"Families leave Edrigor","teal",leak("convoy","Who received the warning?","the detachment in the tunnels",
      "A detachment stops families carrying their possessions out of Edrigor. Word of the supposed purge has travelled. Vulpern goes alone to confront Donaghl."),388,25),
    pin(1155,600,"A working arrangement","teal",leak("bargain","Donaghl’s explanation","before the pict screen",
      "Donaghl says the cult gave workers purpose and helped him feed the Imperium. Vulpern warns what a hungry fleet will do. The governor’s argument rests on keeping people fed in the present."),390),
    pin(1155,654,"The governor saves him","teal",leak("blade","A reversal beside the screen","the second attack on Vulpern",
      "A genestealer gets past Vulpern’s shots and catches him in his armour. Donaghl uses a power sword to kill it. He then lays the weapon on the desk in front of the armed inquisitor."),380),
    rule([[971,692],[1333,692]],"gold"),
    head(1155,744,"3 · Beside the chair","red"),
    pin(1155,786,"Donaghl is the prisoner","red",chair("prisoner","The subject identified","interrogation session three · Donaghl speaks",
      "The chair beside the subject is now occupied by the man the prisoner saved. Jerrin has preserved Donaghl for execution. Vulpern would have spared him this interrogation but cannot overrule the writ."),392,25),
    pin(1155,844,"People as mushrooms","red",chair("crop","The harvest turned around","interrogation session three · the last analogy",
      "The governor extends the image of the fungal crop to the Guard and even the Space Marines. In his account the empire cultivates people in ignorance and feeds one generation to another."),379),
    pin(1155,900,"Vulpern sips in silence","red",chair("silence","The unanswered question","interrogation session three · final line",
      "Donaghl invites the inquisitor to speak for the Emperor. Vulpern has no reply. The cup that carried a memory of destruction in session two closes the interview."),388,26),
    rule([[43,687],[898,687]],"gold",2),
    head(466,728,"Malador · fifty workers detained","gold"),
    // Each compartment counts one worker. Deaths are the remainder.
    ...times(50,i=> {
      const x=76+i%10*30,y=764+Math.floor(i/10)*30;
      const tint=i<29?"teal":i<36?"gold":"red";
      return {...form(i<29?"M-11 -11H11V11H-11ZM-6 0L-2 5L6 -5":
        i<36?"M-11 -11H11V11H-11ZM-4 -7V7M4 -7V7":"M-11 -11H11V11H-11ZM-6 -6L6 6M6 -6L-6 6",
        tint,1.7,tint),at:[x,y]};
    }),
    key(379,762,["teal","29 cleared"],["gold","7 in custody"],["red","14 dead"]),
    pin(714,774,"Three on the belt","red",sampling("sample","A small display from a larger seizure","Jerrin’s quarantine room",
      "Twenty-nine are cleared of deformity and seven others remain in custody. The deaths are the remainder of the fifty, fourteen by subtraction. Only three bodies are displayed on the stopped belt."),349,25),
    pin(714,831,"An extra arm","red",sampling("arm","The last body","Vulpern examines the conveyor",
      "Protective equipment could conceal the first two workers’ unusual heads and eyes. The third worker has a jointed arm with three claws. The repeated signs in a report now have a physical example."),337,25),
    pin(667,887,"Thirteen per cent of processing","gold",sampling("processing","The cost of closure","Donaghl objects to isolating Malador",
      "A ring of working land and a lake supply a plant built into the rock. Donaghl puts Malador’s contribution at thirteen per cent of processing output. His concern for the tithe survives the discovery on the belt."),435,24),
  );
  board("raised-in-darkness","darkness","A delayed warning","Three sessions · Shargrin",[194,121],
    "Jerrin’s question opens an investigation in retrospect. Count the detained workers at Malador below the report. The right side follows the second session through a false announcement and a real evacuation to the third session’s unanswered question.",
    "The complete reprint in Inferno! A Warhammer 40,000 Collection ends with Vulpern and his tea before The Exorcism of Karsa V. Fourteen deaths follow by subtraction. Neither the announced burning of Edrigor nor Donaghl’s scheduled execution is shown.",verdict,1,2,
    "Adrian Tchaikovsky, Raised in Darkness, Inferno! A Warhammer 40,000 Collection, investigatory stage, processing station Malador and the examination of fifty workers.",
    "Adrian Tchaikovsky, Raised in Darkness, military intervention stage, the nine-day advance, the Edrigor ruse and Donaghl’s suite.",
    "Adrian Tchaikovsky, Raised in Darkness, Aftermath, interrogation sessions two and three, the tea, the governor’s comparison and the last unanswered question.");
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
  // Lift the chart without changing its horizontal scale. The space below
  // follows two readings of the same shot, then Davien’s journey home.
  const plots = spec.slice(0,5);
  const compact = y => round(218+(y-220)*.61);
  for (const m of spec.slice(5,-3)) {
    if (m.id === "cogs" || m.fill==="paper") {
      plots.push(...inset([m],.61,88,84));
      continue;
    }
    if (m.path) m.path=m.path.replace(/ (-?[\d.]+)/g,(_,v)=>" "+compact(+v));
    if (m.points) m.points=m.points.map(([x,y])=>[x,compact(y)]);
    if (m.at) m.at[1]=compact(m.at[1]);
    if (m.box) m.box=[m.box[0],compact(701)-24,m.box[2],48];
    plots.push(m);
  }
  const petition = passage("Day of Ascension · chapter 1",1);
  const shots = passage("Day of Ascension · chapter 1",2);
  const below = passage("Day of Ascension · chapter 2",3);
  const crossing = passage("Day of Ascension · chapters 1–2",0);
  plots.push(
    rule([[50,560],[1350,560]],"gold",2),
    head(221,600,"The next petition","gold"),
    head(690,600,"Two views of a shot","red"),
    head(1157,600,"Davien’s way home","teal"),
    rule([[424,586],[424,916]],"gold"),
    rule([[955,586],[955,916]],"gold"),
    // The scroll that travels up to the dais is missing a seal.
    form("M91 633H322Q307 649 317 680L322 719H99Q86 705 91 688Q99 652 91 633Z","gold",2.5,"paper",
      petition("scroll","The Genetor case","the servitor takes the scrolls",
        "The research centres on adapting the skitarii in the field. Triskellian has to send the proposal up to the rulers of Morod before he can make his case in person.")),
    form("M91 633Q73 635 81 652H311Q314 633 329 633Q342 638 333 652H312M99 719H335Q354 714 342 700H113C89 698 96 724 109 712","gold",2.6,"gold"),
    ...sketch("gold","M116 667H242M116 678H259M116 690H201","M146 638H261M147 645H285"),
    form(oval(285,677,16),"red",2.5,undefined,petition("seal","An absent warrant","Alloysia leafs through the research",
      "Alloysia looks for a dispensation or precedent. The absence of a seal forces the petitioner to explain how he would reconstruct lost procedures."),"dashed"),
    pin(222,753,"Gaps in the records","gold",petition("gaps","What fills the gaps?","the statistical model",
      "Triskellian calls his method reconstruction. Burzulem hears invention. Where Tan got funding for reviving an old technique, the suggestion of experimentation costs the Genetors theirs."),340,26),
    arrow([222,780],[222,808],"gold",petition("denial","No research allocation","Burzulem instructs Alloysia",
      "The same pair who approved a toxic process reject this petition. The ruling turns on what counts as inherited knowledge, a criterion the percentages do not measure."),"solid",2),
    pin(222,838,"A conscription quota","gold",petition("quota","A different task","plans for Ascension Day",
      "Burzulem makes Triskellian responsible for meeting the conscription quota. This decision reaches into the districts whose inhabitants supplied the human denominator in Tan’s argument."),360,25),
    text(221,894,"Who will pay for speed?",23,"gold","caption"),
    // The fabric connects the act of pleading to the act of rescue.
    form("M478 667Q564 615 657 661L697 646L718 667L766 652L819 680L919 651V703Q798 735 669 696L612 711L593 688L556 704L535 680L478 705Z",
      "red",2.5,"red",shots("robe","A grip on the robe","at the edge of the dais",
        "In pleading for reconsideration Triskellian has taken hold of the Fabricator General’s robe. He finds himself imagining what a small change of position would do to the hierarchy.")),
    ...sketch("red","M488 682Q543 645 604 660L625 675M621 659L640 676L669 666M768 667L832 692L898 674",
      "M656 690L694 680L711 694L736 679L795 700M845 704L902 689"),
    pin(576,753,"He pulls","red",shots("pull","One movement, two motives","gunfire among the priests",
      "With the robe still in his fist, the petitioner pulls Burzulem down. The action he has just imagined as a sacrilege saves the very man who has humiliated him."),202,26),
    arrow([689,753],[726,753],"red",crossing("same","The misstep in the other account","the gunfire and the news of failure",
      "The reader sees Triskellian’s hand before Davien hears about an accident of movement. Her news supplies the assassin’s name. The two views together identify the failed attempt."),"solid",2),
    pin(842,753,"Sakiri misses","red",below("hero","A fallen champion","Davien receives the news",
      "Davien remembers how many overseers Sakiri has killed and how the rangers disappeared. The champion of the district has been captured in the attempt on Burzulem’s life."),211,24),
    pin(575,813,"An arm lost","red",shots("arm","The surviving researcher","a skitarius helps him up",
      "Triskellian reaches towards his severed arm. On a world where much of his body has already been replaced, he is reluctant to lose another part he was born with."),224),
    pin(841,813,"A life spared","red",shots("prisoner","A public explanation","the order to keep her alive",
      "He gives the need for a public execution as a reason to keep the prisoner alive. His attention to her head suggests quite another line of interest for a Genetor."),212),
    key(497,858,["teal","Gain or hope"],["red","Human cost"],["gold","Decision at the hearing"]),
    form("M1030 713V689H1057V665H1084V641H1110V618H1142V641H1111V665H1085V689H1059V713Z","teal",2.4,"teal",
      below("lock","A way through the palace","a side lock of the Palatium",
        "Davien slips out through an old lock that few priests know still works. She has had to wait to learn what happened, and now her family needs the news urgently.")),
    ...sketch("teal","M1169 714V661L1203 640L1236 661V714ZM1236 714V649L1278 631L1316 655V714Z",
      "M1185 673H1196V684H1185ZM1206 673H1217V684H1206ZM1255 665H1266V678H1255ZM1282 665H1295V678H1282Z",
      "M1186 714V694H1208V714M1265 714V690H1285V714M1160 720H1325"),
    pin(1158,751,"South Chasm","teal",below("chasm","The district at risk","Auctorites and its tenements",
      "The rich districts near the Palatium expect a celebration. The conscription teams are heading outwards towards homes like Davien’s beneath the crowded tenements."),336,26),
    pin(1158,812,"The chapel below","teal",below("union","A second hierarchy","the Congregation of the Divine Union",
      "Davien’s hidden congregation grew out of ties between mine and factory workers. The same girl who serves the priests carries her own people warnings and the locations of supplies."),362),
    pin(1158,877,"An angel in each star","teal",below("stars","Where the creeds divide","the promises taught in childhood",
      "Davien learned early that her family’s teaching differs from the public catechism. What binds her to it is a promise that the Emperor’s angels will descend and change the faithful."),367),
  );
  board("day-of-ascension","ascension","Who pays for speed?", "Morod · the hearing and its aftermath", [700,118],
    "Each row starts from its own baseline. Equal lengths mean equal percentage changes. Below, compare the two proposals and follow the consequences of one tug at a robe from the dais to South Chasm.",
    "Tan gives estimates. Chapter 2 does not identify Davien’s family as workers in that process. The stair is a sign of passage between hierarchies. The OverDrive sample stops at the promise of the angels, before the uprising and the fate of Morod.",plots,
    "Adrian Tchaikovsky, Day of Ascension (Black Library, 2022), chapter 1, Triskellian’s scrolls, the demand for precedent and the conscription order.",
    "Adrian Tchaikovsky, Day of Ascension, chapter 1, the grip on the robe, the attempted assassination and the Genetor’s instructions to the skitarii.",
    "Adrian Tchaikovsky, Day of Ascension, chapter 2, the Palatium side lock, news of Sakiri’s capture and the secret faith in South Chasm.");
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
  const moon = passage("The Long and Hungry Road · Blood of the Imperium",1);
  const surface = passage("The Long and Hungry Road · Blood of the Imperium",2);
  const retreat = passage("The Long and Hungry Road · Blood of the Imperium",3);
  const descent = inset(spec.slice(0,-2),.68,221,49);
  // The moon and the chapel flank the two receivers. Below them, the
  // broken front line is read left to right, from the Fifth to the Ninth.
  descent.push(
    head(133,261,"The moon","blue"),
    form(oval(133,379,90),"blue",3,"blue",moon("lunar","A front line by chance","Conn-Four’s report to Ashblend",
      "The sanctuary was built away from humanity. Its orbital position now puts the moon between the invaders and the planet. Conn-Four expects to inflict losses without surviving.")),
    ...[[96,353,28],[160,321,13],[174,399,32],[108,433,14]].map(([x,y,r])=>
      form(oval(x,y,r,r*.73),"blue",1.7,"paper")),
    ...times(4,i=>({...form("M0 0L36 -25L10 6ZM-7 3L-18 11M-7 10L-11 14","blue",2,"blue"),at:[175+i*14,313+i*31]})),
    pin(132,501,"Four clear shots","blue",moon("batteries","The batteries fall silent","opening of the lunar assault",
      "The batteries discharge four times before the living pods hit. The defenders can identify the organic equivalents of their own weapons even as these new weapons overwhelm them."),208,23),
    pin(132,549,"Power down","blue",moon("ashblend","A last vote","Ashblend in the inner sanctum",
      "Ashblend brings the mission to a formal close. The others signal assent. As the doors give way they shut off their own power, turning the lights in his mind to darkness."),210),
    pin(132,593,"Silence on vox","blue",moon("staven","How the loss reaches orbit","Staven on the cruiser",
      "Staven tells Captain Joal the moon has gone silent. On the bridge of the Emperor’s Avenging Blade the loss registers as an absence of signals."),210),
    head(1244,190,"The low city","red"),
    form("M1173 402V318H1195V278L1243 220L1292 278V318H1315V402Z","red",2.7,"red",
      surface("chapel","The song above the chapel","Bartilam among the congregation",
        "The magus continues the service from his chapel in the low city. A burning governor’s palace and falling cities can look like answered prayer from here.")),
    ...sketch("red","M1216 402V355Q1217 331 1243 307Q1269 331 1270 355V402M1243 311V401",
      "M1182 325V394M1196 325V394M1291 325V394M1305 325V394M1195 278H1292",
      "M1231 275L1243 247L1255 275M1214 285L1227 310L1243 291L1260 310L1273 285"),
    pin(1244,451,"Former comrades","red",surface("turn","Weapons turned round","the brood-brother detachments",
      "Detachments embedded in the army turn their weapons on their former comrades. Burrows sees a unit collapse from within. Bartilam sees loyalty finally declared."),226,22),
    pin(1244,506,"A friend for now","red",surface("friend","A provisional recognition","the scent of allies",
      "The invaders initially recognise the turncoats as allies. The narrator qualifies that recognition immediately. Shared action at this moment offers little assurance of a permanent exemption."),225,23),
    pin(1244,562,"Another stimulus","red",surface("reflex","What the fleet receives","the hive fleet above the assault",
      "Prayers register along with the losses inflicted by tanks. The fleet responds to damage by producing another army. The response can be explained without attributing any understanding of worship to it."),229,22),
    key(1115,66,["violet","Signal to the fleet","dotted"],["blue","Lunar defence"],["red","The congregation"],["teal","Walsh’s troops"]),
    rule([[44,623],[1355,623]],"gold",2),
    head(219,667,"Left flank","teal"),head(691,667,"The vox-tower","red"),head(1170,667,"The retreat","teal"),
    // A breach through the Fifth, a contested broadcast and the tank
    // carrying Walsh. The marks give order, not ground distances.
    ...times(2,j=>({...form("M-87 0H87V19H52V66H-52V19H-87ZM-33 20V64M-16 20V64M0 20V64M16 20V64M33 20V64",
      "teal",2.4,"teal"),at:[114+j*212,712]})),
    form("M212 687L190 734L222 744L208 800L249 735L217 725L238 687Z","red",2.4,"red",
      surface("fifth","The Fifth is gone","Burrows reports to Walsh",
        "The scout describes pods splitting open on the neighbouring unit and soldiers turning on one another. The destruction of the Fifth removes the force guarding Walsh’s left.")),
    arrow([430,744],[552,744],"teal",surface("impact","Another landing","Kirn identifies the impact",
      "Walsh is preparing to strike at the turncoats when something else lands. Kirn places the impact between their position and the garrison."),"solid",3),
    form("M651 791L690 693L730 791ZM663 761H717M673 729H707M666 760L707 729M716 760L675 729M690 691V680","red",2.7,undefined,
      surface("tower","Armour and infantry","the rush towards the vox-tower",
        "The Ninth’s armour gives Walsh a chance to attack the strongpoint. The Fourth and the cultists resist. Speakers carry a prophecy over the fighting, but the passage does not establish who controls the tower afterwards.")),
    ...[false,true].map(flip=>({...form("M-34 17Q-72 52 -30 87M-52 3Q-102 49 -46 99M-74 0Q-126 47 -71 111","red",2.4),at:[690,683],flip})),
    arrow([824,744],[957,744],"violet",surface("pods","A pod changes course","the Blade intercepts the first pod",
      "The cruiser knocks one pod off its intended course. The second is already travelling. The launch of the third turns the danger back towards the cruiser itself."),"solid",3),
    form("M1017 744H1084L1104 704H1217L1237 744H1303V767L1271 800H1054L1017 767ZM1101 720H1008V709H1101",
      "teal",3,"teal",retreat("tank","The view from the Ninth","Walsh atop a tank",
        "The column passes towns with strange new growths. What looks like a second invasion to the soldiers is already digestion to the narrator. Walsh can hear the coughing among his troops.")),
    ...times(6,i=>form(oval(1064+39*i,771,17),"teal",2,"paper")),
    ...sketch("teal","M1024 751H1296M1125 706V692H1186V705M1141 714H1190V732H1141ZM1201 716L1212 734",
      "M1048 750L1036 764L1058 791H1261L1283 764L1270 750"),
    pin(222,842,"The Sixth exposed","teal",surface("sixth","The captain shapes a unit","Walsh gives his orders",
      "Walsh answers the scout with a series of small practical orders. The narrator briefly describes the Sixth in the same language of organisation that made many creatures into one fleet."),355,26),
    pin(691,842,"Muffled voices","red",retreat("masks","Why the ratling takes the vox","the failure of the masks",
      "Soldiers have to keep wiping spores from their masks. The regular communications officer repeatedly took his off to speak and died. Burrows has taken over his work."),363,26),
    pin(1170,842,"Kyvestia lost","teal",retreat("kyvestia","A continent goes quiet","Burrows reports from the vox",
      "Walsh asks where the loss occurred. Burrows has to explain that resistance is over across an entire continent. The scale of the answer defeats the captain’s question."),356,26),
    pin(700,902,"Walsh plans to regroup at Edrepolis","teal",retreat("city","A destination still open","Burrows reports the Second and Tenth",
      "Elements of two other formations are digging in at Edrepolis. Walsh wants a place to regroup. His message states an intention to join them and leaves the arrival unresolved."),1017,27),
  );
  board("the-long-and-hungry-road","road","A call answered","Blood of the Imperium · story two",[220,115],
    "Follow the dotted signal to the ship and the solid approach to Chertes. The moon and the chapel give two readings of the arrival. Below, follow Walsh from a broken flank past the contested broadcast to his message for Edrepolis.",
    "The anthology sample reaches the retreat and Burrows’ last report to Walsh. It ends before the fate of Edrepolis or Bartilam’s last encounter with the fleet. The four rays count shots. The rings and the distance between fronts have no physical scale.",descent,
    "Adrian Tchaikovsky, The Long and Hungry Road, Blood of the Imperium (Black Library, 2024), Ashblend’s lunar sanctuary, the batteries and Staven’s report.",
    "Adrian Tchaikovsky, The Long and Hungry Road, the scout’s return, Bartilam in the chapel, the attack on the vox-tower and the fleet’s three pods.",
    "Adrian Tchaikovsky, The Long and Hungry Road, retreat with the Ninth, Burrows on vox, Kyvestia and Edrepolis.");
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
  const march = passage("On the Shoulders of Giants · chapter 2",1);
  const returnTrip = passage("On the Shoulders of Giants · chapter 3",2);
  const defence = passage("On the Shoulders of Giants · chapter 4",3);
  const field = inset(spec,.69,9,83);
  // Keep both gun profiles in view while following the detachment down
  // the right margin, then read back along the selected shield line.
  field.push(
    ...inset([
      ...sketch("red","M126 580L113 590L118 628L134 640M134 596L384 565M311 558L319 611",
        "M443 454L483 448L508 708H468ZM451 502L488 498M456 556L493 552M460 614L498 611",
        "M639 335L703 332L762 307L761 321L710 345L641 346Z"),
      ...sketch("teal","M670 453V564M626 426L666 479L732 426M609 400H748",
        "M630 636Q680 589 758 617L793 692M655 607L694 641L673 676L639 646Z",
        "M670 680Q657 694 680 711Q689 705 691 690M686 704L713 762"),
      form("M862 645L914 631L892 674L854 686L786 658L807 623Z","gold",3,"paper",
        scene("stoop","A reach with consequences","the aftermath of the orruk fight",
          "The prize Slobda wants is on the ground. An efficient movement for one body risks a fall for the other. Their solution changes her way of collecting spoils.")),
      ...sketch("gold","M805 637L848 657L900 645M833 649L832 670M854 662L853 683M874 658L875 678",
        "M623 733L668 715M734 704Q786 717 823 753M922 704L966 751M897 694L938 751"),
    ],.69,9,83),
    rule([[960,48],[960,715]],"gold",2),
    head(1163,78,"2 · On the march","teal"),
    pin(1163,119,"Belching Ellenbrand","teal",march("pace","A cannon sets the pace","opening, Barachen’s crew",
      "The column can go no faster than Barachen’s Ironweld cannon over uneven ground. A gun sets the pace for an entire body of troops long after Rosforth has left his own piece behind."),356,26),
    pin(1163,165,"A glint between trees","teal",march("trees","An uncertain sighting","Slobda prompts her rider",
      "Light on steel becomes visible through the trees. Rosforth calls down to the column and Slobda strikes her shield with her mace. Seeing other troops tells him little about their allegiance."),358),
    arrow([1163,191],[1163,227],"teal",march("formation","The first response","Barachen unfolds the shields",
      "The gunners unfold the Ironweld’s shields and the Steelhelms lock their own on either side. The pair help organise a defence against people who turn out to need protection."),"solid",2),
    pin(1163,255,"Hammerhal Ghyra","teal",march("colours","The colours resolve","the second column emerges",
      "Red and green standards give the approaching group a name. Too few helms and shields and too little discipline distinguish this line of people from another marching army."),342,27),
    pin(1163,300,"Newhalt’s refugees","teal",march("sound","A warning without a direction","the surgeon and Theorn recall the gnawing",
      "Grippe had heard the gnawing before disaster struck Newhalt Amarine. The lack of an obvious direction made it hard to interpret. Theorn recalls precautions that failed."),354),
    head(1163,366,"3 · Back through rain","blue"),
    pin(1163,406,"Tap left or right","blue",returnTrip("roots","Partners without speech","following the column’s traces",
      "In the dark Slobda picks her way from root to root while Rosforth follows fading marks on the ground. A tap of the gun on one side or the other tells her which way to go."),342,27),
    arrow([1163,433],[1163,467],"blue",returnTrip("loss","A camp of the dead","the remains of Loucher’s army",
      "Marieda had hoped to return to the main force. The pair find its camp strewn with bodies. Movement among the dead briefly suggests survivors until the rats emerge."),"solid",2),
    pin(1163,498,"Loucher’s camp","blue",returnTrip("footprints","A trail works both ways","rejoining the marchers",
      "Rosforth and Slobda do not have to cover the whole distance back. Marieda’s people and the refugees have followed the ogor’s footprints. A brief cheer dies when they read Rosforth’s face."),343,27),
    pin(1163,548,"Salvage the armour","blue",returnTrip("salvage","A second reason to return","Marieda and the workers",
      "Rosforth proposes retrieving arms and ammunition for the survivors. Marieda thinks of the labour already invested in every shield. Saving what others made offers one way to ask artisans to strip a battlefield."),354),
    head(1163,611,"4 · Under the trees","gold"),
    pin(1163,650,"The shield catches","gold",defence("snag","The limits of size","two trees and a low branch",
      "Branches nearly sweep the rail while Slobda’s shield catches between trunks. What had given an excellent view on the battlefield becomes a liability beneath the canopy."),356,26),
    pin(1163,694,"A smaller party","gold",defence("selection","A mixed detachment","Rosforth chooses twelve",
      "Rosforth chooses six veterans and six Newhalt people who know the woods. The equal groups below give the count in this selection. The arrangement of the devices does not reconstruct their formation."),349),
    rule([[54,733],[1347,733]],"gold",2),
    key(65,796,["red","Gunner’s blocked view","dashed"],["teal","Rider’s clear view","solid"],["blue","Return to camp"],["gold","Forest action"]),
    ...times(12,i=>{
      const x=348+i*81+(i>=6?36:0), tint=i<6?"teal":"gold";
      return [
        { ...form("M-29 -30L0 -38L29 -30L25 7Q21 26 0 38Q-21 26 -25 7Z",tint,2.5,tint),at:[x,832] },
        { ...form(i<6?"M-21 -24L0 -29L21 -24L17 6Q13 20 0 29Q-13 20 -17 6ZM0 -27V28M-17 -1H18":
          "M0 24V-20M-13 10L0 19L13 9M-18 -5L0 7L18 -5M-16 -14L0 -26L16 -14",tint,2),at:[x,832] },
      ];
    }).flat(),
    pin(551,771,"Six veterans","teal",defence("veterans","People who can stand firm","the search party",
      "The first half of the party earns its place through experience in the line. Rosforth counts on Marieda to use the halt to remind the others how to form up."),338),
    pin(1070,771,"Six from Newhalt","gold",defence("newhalt","Work in the woods","opening and the later selection",
      "The refugees now wear equipment that visibly failed its first owners. The detachment needs another skill they already possess, familiarity with the trees."),366),
    pin(551,904,"Grippe treats the wounded","teal",defence("wound","A gap in the line","the stab under the arm",
      "As vermin spread around the flanks, a soldier takes a blade under the arm. Grippe hauls the casualty back and begins treating the wound while the withdrawal continues."),451),
    pin(1070,904,"Selias demands a spell","gold",defence("spell","No bolt to see","Theorn’s gesture at the retreat",
      "Selias drags Theorn out from Slobda’s shadow. His gesture makes the rats recoil even though Rosforth sees no lightning. The sample cuts off before he can assess the effect."),461),
  );
  board("on-the-shoulders-of-giants","giants","A gunner’s view","The opening novella · chapters 1–4",[186,124],
    "Compare the shield with the elevated sight line. Follow the pair into the forest on the right. The twelve devices at the foot count the two groups Rosforth selects. Open the captions above and below them for the selection and the retreat.",
    "The OverDrive anthology sample reaches Theorn’s gesture in chapter 4. The profiles convey sight and obstruction without measuring range. The later fate of the refugees and the reported chapter 9 cellar story remain outside this reading.",field,
    "Adrian Tchaikovsky, On the Shoulders of Giants (Black Library, 2024), chapter 2, the sighting on the march, the Hammerhal standards and Newhalt’s account.",
    "Adrian Tchaikovsky, On the Shoulders of Giants, chapter 3, the rain, Loucher’s camp and the proposal to equip the refugees.",
    "Adrian Tchaikovsky, On the Shoulders of Giants, chapter 4, the salvaged kit, Rosforth’s selection in the forest and the retreat from the halberdiers.");
}

function ruin() {
  const memory = (id,name,where,note) => cite(id,name,"Part 1 · chapter 1, Vael · "+where,note);
  const spec = [
    head(743,82,"Vael · chapter one","violet"),
    text(743,144,"Which battle is he fighting?",44),
    rule([[1066,57],[1066,174]],"gold"),
    { mark:"key",at:[1102,79],size:20,items:[
      { tint:"gold",text:"At the temple" },
      { tint:"teal",text:"On the battlements" },
      { tint:"red",line:"dashed",text:"In Vael’s memory" },
    ] },

    // A lintel under a clear sky. The fracture in the paving carries on below the column.
    form("M50 277L284 214L518 277V329H50Z","gold",3,"gold"),
    form("M61 280H506M90 276L284 225L476 276","gold",2),
    form("M249 277C252 235 314 235 319 277Z","gold",3,"paper"),
    form("M237 269L213 261M245 256L233 248M284 240V231M323 256L335 248M331 269L355 261","gold",2),
    text(284,313,"Temple plaza",24,"gold","heading"),
    ...[87,481].flatMap(x => [
      { ...form("M-31 329H31V345H23L16 361H-16L-23 345H-31ZM-28 345H28","gold",2.6,"gold"),at:[x,0] },
      { ...form("M-16 361H16L19 625H-19Z","gold",2.5,"paper"),at:[x,0] },
      { ...form("M-7 370L-10 616M7 370L10 616","gold",1.5),at:[x,0] },
      { ...form("M-22 625H22V636H31V649H-31V636H-22ZM-22 636H22","gold",2.6,"gold"),at:[x,0] },
    ]),
    form("M464 496L482 478L472 466L498 442M482 478L498 474","gold",3),
    label(284,374,312,51,"Scaled fighters","gold",memory("plaza","A first descent","the temple",
      "Lightning brings Vael to a temple plaza under a clear sky. He fights scaled opponents with crested heads."),35),
    gloss(284,420,"Their heads bear crests."),
    label(284,474,312,51,"Crosillan questions","gold",memory("doubt","Crosillan objects","the commander’s order",
      "Crosillan doubts that these are enemies of Sigmar. The commander insists that the fight continue."),33),
    gloss(284,520,"Are these Sigmar’s enemies?"),
    label(284,574,312,51,"Empty space below","gold",memory("void","A broken surface","the stone breaks",
      "Stone and statues break as more Stormcasts arrive. Vael glimpses empty space before the account cuts away."),33),
    gloss(284,620,"The stone gives way."),
    form("M50 649H275L243 672L265 699L228 689L212 718L170 705L155 735H50Z","gold",3,"gold"),
    form("M50 684H161L170 705M122 649V684M97 684V735M161 684H214L243 672","gold",2),
    form("M304 649H518V702H453L434 718L402 701L365 713L341 689L293 675Z","gold",3,"gold"),
    form("M319 683H427L453 702M395 649V683M469 649V682H518","gold",2),
    form("M287 699L320 708L343 741L301 748L271 722ZM287 699L305 726L331 723M305 726L301 748","gold",2.5,"gold"),
    form("M202 750L238 729L254 749L224 771ZM386 749L414 747L397 782Z","gold",2.5,"gold"),
    form("M251 792L273 784L260 819ZM338 779L358 792L341 801Z","gold",2,"gold"),

    // The flash is a cut between the two scenes. It has no time scale.
    form("M626 220H788L692 385H847L648 652L700 462H561Z",
      "violet",5,"violet",memory("lightning","Another descent","Vael forgets",
        "Vael loses his sense of self in the lightning. He comes down on walls under cloud. The cut gives no measured time between scenes.")),
    form("M635 232H664L590 449H578ZM678 398H820L681 586L789 412H669Z","violet",2,"paper"),
    form("M606 295L572 330L577 345L538 385M573 330L553 327L535 341","violet",3),
    form("M752 281L784 259L801 271L843 227M801 271L822 280L861 260","violet",3),
    form("M759 503L786 489L807 525L836 516L863 549M807 525L808 559L830 590","violet",3),
    form("M679 539L644 560L637 550L585 613M644 560L640 587L616 628","violet",3),

    // The present danger sits above two memories, both set off by a broken edge.
    form("M918 267Q939 236 983 247C999 204 1070 196 1103 238C1116 235 1131 237 1147 249Q1184 202 1236 241Q1282 226 1310 267Z","teal",3,"teal"),
    form("M957 267Q990 250 1020 261Q1053 225 1088 263M1147 249Q1163 245 1175 261M1210 267Q1243 246 1273 260","teal",1.8),
    form("M882 282H1350V329H882Z","teal",3,"teal"),
    text(1116,313,"City walls",24,"teal","heading"),
    form("M882 329V626H896M1350 329V626H1336","teal",3),
    label(1116,374,388,51,"Rats at the gates","teal",memory("rats","The threat he sees","the battlements",
      "Vael looks out at a mass of rodents. Allies call to him as they begin to climb over each other."),35),
    gloss(1116,420,"They climb over each other."),
    form("M927 640H904V441H1328V640H1305","red",2.5,undefined,undefined,"dashed"),
    label(1116,474,390,51,"Orruks in memory","red",memory("orruks","The gates in memory","Vael turns",
      "He remembers orruks breaking gates he sees under assault by rats. The memory competes with the danger before him."),33),
    gloss(1116,520,"He recalls the gates breaking."),
    label(1116,574,390,51,"The dead he expects","red",memory("dead","A different enemy","Vael calls for Nagash’s hosts",
      "He asks where the armies of Nagash are. He recalls his death at their hands in a lost city."),33),
    gloss(1116,620,"Where are Nagash’s hosts?"),

    // A rat crests the parapet as the hammer falls.
    form("M878 822V695H974V723H992V695H1043V723H1092V695H1145V723H1193V695H1248V723H1297V695H1350V822Z","teal",3,"teal"),
    form("M878 744H1071M1161 744H1350M878 781H1040M1192 781H1350","teal",2),
    form("M915 744V781M999 744V781M964 781V822M1023 781V822M1208 781V822M1301 781V822M1235 744V781M1319 744V781","teal",2),
    form("M1038 822C1038 706 1194 706 1194 822ZM1054 822C1054 730 1178 730 1178 822","teal",3,"paper"),
    form("M1075 822V772M1095 822V757M1116 822V754M1137 822V757M1157 822V772M1060 790H1172M1055 806H1177","teal",2),
    form("M1056 680Q1096 701 1142 676C1186 649 1208 669 1244 660","ink",3.5),
    form("M934 674L963 656Q963 633 983 650C1020 624 1067 650 1056 680L1042 695H1026L1020 680L988 679L971 695H953L971 679Z","ink",3,"ink"),
    form("M1020 681Q999 658 1032 657M973 651L981 658M954 672L925 666M954 675L924 683","ink",2),
    dot(958,665,3.5,"circle","ink"),

    form("M593 727L635 668L753 746L712 805L661 771L588 829L570 806L639 757Z","violet",4,"violet",
      memory("hands","A dropped hammer","the first rat",
        "Vael drops his hammer. When the first rat crests the wall, he kills it with his hands before he can think.")),
    form("M608 737L649 678M696 795L737 736M658 734L678 710L687 741L666 764Z","violet",2.5),
    form("M580 798L598 820M591 790L608 813M603 781L620 804M614 773L631 795","violet",2),
    form("M762 653L737 707M801 657L768 725M808 695L785 737","violet",2.5),
    text(700,897,"His hands answer the rat on the wall.",41,"teal"),
  ];
  const memoryEnd = passage("Raised from Dust · chapter 1 · Vael",1);
  const stores = passage("Raised from Dust · chapter 2 · Kenlo",2);
  const garden = passage("Raised from Dust · chapter 3 · Irixi",3);
  const records = inset(spec.slice(0,-1),.7,5,81);
  records[1].text="Which battle is this?";
  records.push(
    rule([[995,49],[995,916]],"gold",2),
    head(1184,79,"3 · High Azyr","green"),
    pin(1184,124,"Irixi’s garden","green",garden("sphere","A measured sphere","the Celestial Eye of Tepok",
      "Generations of care have made the garden spherical to exacting tolerances. Irixi imagines noticing and correcting even a claw’s breadth of error in the chamber."),301,30),
    // The section follows the text from the pool through planters and
    // epiphytes to the sunwell. The vine lengths carry no numeric value.
    form(oval(1185,340,159),"green",3,"paper"),
    form(oval(1185,195,59,15),"gold",2.6,"gold",garden("sunwell","The sunwell","the apex of the garden",
      "Hanging plants fill the upper half of the room, closing in towards the light at its highest point. The arrangement reverses the upward tiers below the equator.")),
    ...times(7,i=>{
      const x=1185+(i-3)*38,y=357-Math.round(Math.sqrt(159**2-(x-1185)**2)), l=53+18*(i%3);
      return {...form("M0 0Q15 27 0 "+l+"M5 16Q-21 12 -7 34L5 16M4 42Q30 13 22 38Z","green",1.8,"green"),at:[x,y]};
    }),
    ...[151,142,124,103,80].map((r,i)=>form(oval(1185,343+i*28,r,12),"green",2,"green")),
    form(oval(1185,479,56,11),"blue",2.4,"blue",garden("pool","The lower hemisphere","tiers of planters",
      "Concentric plantings rise from the permanent pool as far as the midpoint. The section gives their arrangement. The number of rows is illustrative.")),
    pin(1183,544,"A human sees beauty","green",garden("colour","A visitor’s small vocabulary","the visitor a century earlier",
      "A human admires the flowers and envies the time spent on decoration. Irixi is struck by how little the visitor can distinguish among the colours and how much the visitor misses about the work."),341,25),
    arrow([1183,573],[1183,621],"green",garden("seeds","A reading before planting","astronomical observations and the Astromatrix",
      "The planting itself follows predictions and observations. The interwoven growth a visitor sees is already the result of knowledge gathered elsewhere."),"solid",2),
    pin(1183,661,"A Starseer reads","green",garden("codex","A living record","flowers and the stone codex",
      "Vine growth and the opening of flowers supply messages to enter in a stone codex. The next readers can use them for prediction. In this practice cultivation and interpretation depend on each other."),342,26),
    arrow([1183,693],[1183,741],"green",garden("plan","Recovering a plan","the faith of the crew",
      "The crew believes Chaos has obscured parts of a once perfect plan. The conviction that information survives makes attending to new growth one method of restoring the lost record."),"solid",2),
    pin(1183,781,"The crystal domes","green",garden("domes","Two places of work","Irixi’s daily routine",
      "Irixi also measures the heavens from the vessel’s domes. A small life divided between observation and cultivation would be satisfying. The narrator warns that other plans are in store."),340,25),
    text(1183,858,"Can information be lost?",24,"green","caption"),
    rule([[38,682],[968,682]],"gold",2),
    head(253,727,"1 · At the mirror","violet"),
    head(735,727,"2 · Forty days from Lethis","blue"),
    pin(252,779,"The broken mask","violet",memoryEnd("mask","The first death in service","the renewed vision of falling stone",
      "Vael remembers broken statues raining onto another battle below. A champion tears away his mask and wounds his face. The memory preserves the mistake that Crosillan tried to stop."),407,25),
    pin(252,833,"A face without scars","violet",memoryEnd("mirror","A reflection without a record","the halls of the Stormcasts",
      "Reforging restores Vael’s face and erases the physical evidence of successive deaths. He puts the tooth marks back himself to retain a memory he fears he will lose."),408,25),
    pin(252,891,"A decision to return","violet",memoryEnd("oath","The choice he cannot voice","his nameless comrade",
      "Vael remembers refusing Sigmar’s offer and being remade anyway. He cannot say so to the comrade whose name he has lost. He resolves to go back before the memory disappears."),416,25),
    rule([[484,717],[484,909]],"gold",2),
    pin(735,779,"Perlo’s journal map","blue",stores("map","An old soldier’s sketch","the campfire and the mask",
      "Kenlo struggles to supply horseshoe nails and eleven pairs of boots. His sister Perlo uses a soldier’s journal, rough maps and a sketch of a mask to identify the wood ahead."),431,25),
    pin(735,833,"A wound in the wood","blue",stores("intrusion","The trees beside the march","Perlo and Stanner at the forest edge",
      "Fenwech’s column skirts the trees. Perlo senses an intrusion the land cannot cover. Kenlo jokes about removing treasure as a cure. His sister takes the idea seriously."),450,25),
    pin(735,891,"Empty packs","blue",stores("expedition","A party apart","Lofus brings twenty and Stanner guides",
      "Lofus brings twenty volunteers with room to carry things back. Kenlo supplies rope, tools, blankets, food and even spare boots. At the toast Lofus names gold and Perlo power."),424,25),
  );
  board("starseers-ruin","ruin","Battles in memory","Raised from Dust · three viewpoints",[200,123],
    "Follow Vael through the lightning, then down to his restored face. Beside him, Perlo reads a map of the woods. On the right, follow the garden from water to light and compare the human visitor’s account with Irixi’s.",
    "The OverDrive sample reaches the warning of new plans for Irixi in chapter 3. The juxtaposition compares ways of recovering information. It cannot date Vael’s memories, identify the wreck from a remembered plaza alone or give the outcome of the expedition.",records,
    "Adrian Tchaikovsky, Starseer’s Ruin (Black Library, 2025), part 1, chapter 1, the falling statues, the mirror and Vael’s unspoken refusal.",
    "Adrian Tchaikovsky, Starseer’s Ruin, part 1, chapter 2, the army’s stores, Perlo’s map and the party that Stanner will guide.",
    "Adrian Tchaikovsky, Starseer’s Ruin, part 1, chapter 3, High Azyr, the spherical garden, its visitor and the stone codex.");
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
  const exchange = passage("Donald · the collector’s interview",1);
  const evidence = passage("Donald · visit to Hull and the letters",2);
  const summit = passage("Donald · final exchange before Pitter Patter",3);
  const study = inset(spec.slice(0,-4),.82,128,12);
  // An identification mark on the jar, filaments in the fins and the
  // postmarks are emblems. The correspondence gives no dispatch dates.
  study.push(
    ...inset([
      ...sketch("teal","M583 508Q592 513 613 507M579 521L604 521M553 486L578 479",
        "M623 483C641 503 644 518 625 547M750 486L815 508M725 542L810 528",
        "M835 515L882 477M842 520L867 512M837 526L878 556",
        "M687 456L730 429L715 458M718 457L746 435L733 463M689 565L732 584L720 566"),
      ...times(7,i => ({...form("M0 0Q10 7 0 14M4 12Q14 19 4 26","teal",1.4),at:[645+14*i,467+i*2]})),
      ...times(5,i => ({...form("M0 0L20 -16M39 -16L59 0M4 -36H12V-29H4Z","blue",1.7),at:[995+70*i,498]})),
      form("M607 342H793V383H607ZM614 349H786V376H614Z","gold",2,"paper",
        exchange("looks","A visitor’s verdict","the response to the specimen",
          "The visitor’s reaction reaches us through the collector. An unflattering judgment about appearance invites a lesson in naming, while the question that brought the visitor to the study waits.")),
      text(700,368,"The office cases",21,"gold"),
      arrow("meeting","grant","teal",exchange("opening","An opening for two researchers","the conference and the grant",
        "Each researcher listens to the other’s enthusiasm. Later the grant gives the narrator the means to employ Donald. That chain of favours helps explain why letters continue after the job ends."),"solid",2,[[437,428]]),
      arrow("grant","parcels","blue",exchange("change","A change of address","the move to Hull",
        "Working together lasts a year. Appointment at Hull ends the assistantship, yet the exchange survives in a physical form that will outlast Donald’s presence at the institute."),"solid",2),
      arrow("letters","private","blue",evidence("withheld","A narrowing audience","the decision against publication",
        "The gifts continue as the prospect of publication recedes. The collection that the visitor can inspect has become evidence few of the narrator’s professional peers will see."),"solid",2),
    ],.82,128,12),
    rule([[48,657],[1350,657]],"gold",2),
    ...spec.slice(-3).map(m=>({...m,...(m.box?{box:[m.box[0],666,m.box[2],59],size:26}:{at:[698,705]})})),
    // The two flows pass through the narrator in opposite directions.
    form("M40 240H135V301H40ZM40 240L88 275L135 240M40 301L75 266M135 301L101 266","blue",2.7,"blue",
      exchange("interval","The old rhythm","letters from Hull",
        "Four or five months describes a rough interval between packages while Donald is at Hull. It gives no schedule for the five letters the narrator counts after the disappearance.")),
    ...sketch("blue","M45 235L88 207L131 235M53 229V196H121V229","M63 209H111M63 217H111M63 225H88"),
    arrow([87,319],[87,399],"blue",evidence("address","The reply","the post office box",
      "A reply can go to a box. That answers the practical problem of sending a letter without answering the investigator’s question about where to find its recipient."),"dashed",3),
    form("M51 533V419H123V533ZM42 419Q87 380 132 419ZM45 533H129V550H45Z","blue",2.6,"blue"),
    form("M62 439H112V452H62ZM63 467H111V521H63Z","blue",2,"paper"),
    ...sketch("blue","M74 477H100M74 485H100M74 493H91","M52 424H122M45 540H129"),
    text(87,582,"P.O. box",20,"blue"),
    form("M1266 212H1356V296H1266ZM1272 220H1350V240H1272Z","red",2.5,"paper",
      evidence("clock","An institutional clock","the unannounced call",
        "The visit catches the narrator up with a date his correspondence has hidden from him. Only the duration of the absence commands agreement among the colleagues at Hull.")),
    ...times(3,i=>({...form("M0 0V29M-5 0H5M-5 29H5","red",2.7),at:[1291+20*i,254]})),
    text(1311,234,"Hull",18,"red"),
    text(1311,328,"Years",20,"red"),
    // The written demands go one way. London is a conditional warning.
    form("M65 755H217L242 781V904H65ZM217 755V781H242","teal",2.7,"paper",
      summit("typing","Who made this document?","the collector produces a typed text",
        "The narrator says he did the typing. The document places him inside the transmission of Donald’s wishes. He does more than show a visitor what came in the post.")),
    ...times(3,i=>({...form("M0 0H12V12H0ZM20 3H120M20 10H100","teal",1.8),at:[87,797+29*i]})),
    pin(405,788,"Fishing restrictions","teal",summit("fishing","A subject taken up again","the list of demands",
      "At the conference, sustainable fishing was a subject on which Donald could persuade another researcher. Here limits on fishing have become a demand directed beyond the university."),288,24),
    pin(405,836,"Cleaner oceans","teal",summit("clean","The intended audience","the environmental summit",
      "The demand for cleaner seas puts the approaching summit on the interview’s timetable. Donald’s friend has found someone he expects can take a message there."),285),
    arrow([553,814],[741,814],"teal",summit("relay","The visitor as courier","instructions to pass the document on",
      "A visitor who came looking for a person is asked to leave carrying a text. The narrator needs access to people with power, just as the interrogator needs access to Donald."),"solid",3),
    pin(866,813,"The summit","teal",summit("delivery","A pending delivery","instructions before the warning",
      "The collector asks the visitor to pass the demands up the chain. The interview establishes the request. Whether the document reaches the summit remains an open question."),218,27),
    form("M1032 864C1101 868 1111 841 1150 795C1205 731 1299 745 1325 805Q1263 759 1244 811Q1231 852 1354 851V871H1032Z",
      "blue",3,"blue",summit("wave","One city named, another imagined","the wave at Portsmouth",
        "Portsmouth supplies the actual example in the narrator’s account. Substitution of another city is a way of pressing his visitor to act. No wave in London follows within the story.")),
    ...sketch("blue","M1074 857Q1117 848 1156 801Q1200 750 1261 763","M1139 841Q1183 778 1222 780Q1163 812 1222 851",
      "M1167 837Q1178 858 1194 863M1227 812Q1216 845 1275 859M1290 831Q1272 828 1260 813"),
    pin(1090,901,"Portsmouth","blue",summit("example","An example with no author","the last threat",
      "The collector can exploit the wave in argument without having to prove what caused it. His control of the conversation is easier to establish than control of the sea."),166,21),
    arrow([1180,900],[1240,900],"red",undefined,"dashed",2),text(1301,907,"London?",21,"red"),
    key(280,869,["teal","Document to deliver","solid"],["blue","Reply by post","dashed"]),
    key(614,879,["red","Imagined substitution","dashed"]),
  );
  board("the-private-life-of-elder-things","donald","Five letters","Donald · the opening story",[306,116],
    "Start at the jar. Compare the return address on the left with the three years counted at Hull on the right. Count the envelopes. At the foot, follow the typed demands out of the study and read the two city names in different moods.",
    "The Alchemy Press Kindle sample contains the whole of Donald between its byline and Pitter Patter, locations 95–202. Only the collector’s side of the interview is heard. The specimen, letter box and wave are illustrative. The five envelopes count letters without assigning them dates.",study,
    "Adrian Tchaikovsky, Donald, The Private Life of Elder Things (Alchemy Press, 2016), first story, conference, assistantship, letters and display cases.",
    "Adrian Tchaikovsky, Donald, the narrator’s unexpected visit to the institute, the five later letters and the decision to keep a private collection.",
    "Adrian Tchaikovsky, Donald, closing paragraphs before Pitter Patter, the typed demands and the warning that substitutes London for Portsmouth.");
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
  const ship = inset(spec,.73,15,58);
  const priest = passage("Written in Stars · Kindle loc. 29",3);
  const chamber = passage("Written in Stars · last spread from loc. 41",4);
  const tower = passage("Black Library · Written in Stars",1);
  const author = passage("Tchaikovsky · Warhammer Community interview",2);
  // Incomplete tablets and the images they frame. The pointed gaps are
  // windows onto the undrawn parts of the text, not a transcription.
  ship.push(
    ...inset([
      ...[false,true].flatMap(flip => [
        "M-189 604L-167 565L-154 574L-179 610ZM-186 617L-169 620M-174 597L-166 582",
        "M-128 479L-112 457L-118 478ZM-112 467L-107 479",
        "M-71 374L-52 340L-48 350L-60 369ZM-57 332L-49 326",
      ].map(d=>({...form(d,"gold",1.8),at:[700,0],flip}))),
      // The closed eyes sit beneath a heavy brow on the hovering throne.
      form("M655 470Q665 444 658 419Q642 385 674 389Q700 399 726 389Q758 385 742 419Q735 444 745 470L766 493H634Z",
        "teal",3,"teal",chamber("silence","Closed eyes","Sek’atta at rest",
          "The mage-priest sits with eyes shut. Acamatl has the taxing job of interpreting a will that the pupil cannot read from a glance at the throne.")),
      ...sketch("teal","M665 406Q675 410 688 403M712 403Q725 410 735 406M683 418Q700 423 717 418",
        "M661 450Q681 472 720 467L737 448M672 475Q705 485 728 475"),
      ...sketch("violet","M615 423L628 470L640 487M785 423L772 470L760 487",
        "M644 510H756M630 536H663L674 545H726L737 536H770"),
      form("M672 283L700 242L728 283L700 326ZM687 283L700 266L713 283L700 300Z","gold",2,"gold",
        chamber("visions","Two kinds of fragment","prophecy on the walls",
          "A vision supplies only part of the record. Other parts return in the hands of servants. The emblem marks the distinction without assigning any particular fragment to a vision.")),
      ...[false,true].map(flip=>({...form("M-113 702L-101 709L-113 716M-144 701L-131 709L-144 717M-167 707H-157","violet",2),at:[700,0],flip})),
      ...sketch("green","M219 655L183 647M209 645L206 616M193 633L164 627M174 617L173 600",
        "M236 651L233 619M250 625L278 612M264 600L265 578M229 673L256 650"),
      arrow("clutch","duty","green",priest("merit","What counts as merit?","Acamatl’s assessment",
        "Surviving the brood pool takes an unusual aptitude. In the teacher’s later reckoning, simply doing what one should gives no pupil an advantage."),"solid",2),
      arrow("plan","excess","violet",opening("warning","The danger of a star","the emissary’s question",
        "An outsider’s question assumes that exceptional promise counts in a pupil’s favour. Acamatl’s account of service makes the same ambition a danger."),"solid",2),
      arrow("interpreter","choice","violet",priest("relief","A reason to delegate","the older Starseers and the shortlist",
        "The thought of handing over duties follows Acamatl’s comparison with colleagues free to rest. An immediate problem of exhaustion gives the question of aptitude its urgency."),"solid",2),
    ],.73,15,58),
    rule([[1028,48],[1028,914]],"gold",2),
    head(1200,71,"Ghyran","blue"),
    pin(1200,118,"A reading of the sky","blue",tower("observation","The order","The Story · first sentence",
      "Black Library gives the purpose of Irixi’s journey. A specific astronomical observation calls for the use of an ancient Seraphon tower in the Realm of Life."),298,26),
    // Lines of sight converge above the broken tower. No star position,
    // masonry course or elevation of the site is given by the synopsis.
    form("M1203 158L1210 182L1237 190L1210 197L1203 223L1196 197L1169 190L1196 182Z","blue",2.4,"blue"),
    form(oval(1203,190,10),"blue",1.6,"paper"),
    ...sketch("blue","M1177 165L1187 175M1220 206L1230 216","M1178 215L1187 206M1219 174L1228 165"),
    rule([[1130,330],[1183,218]],"blue",2,"dotted"),
    rule([[1271,330],[1223,218]],"blue",2,"dotted"),
    form("M1099 480L1120 466L1135 327H1169L1178 351L1194 328L1212 341L1236 301H1266L1285 466L1308 480Z",
      "blue",3,"blue",tower("tower","An occupied ruin","The Story · arrival",
        "Irixi finds Sigmarites already using the ruins. The tower preserves its value for observation even though its new occupants put it to a different use.")),
    ...sketch("blue",
      "M1133 354H1176M1184 354H1272M1128 394H1180M1224 394H1276M1125 428H1180M1224 428H1280",
      "M1152 328V354M1253 354V383M1166 354V394M1240 394V428M1150 394V428M1164 428V465M1258 428V465",
      "M1120 466H1285M1109 473H1295M1142 436H1153V454H1142ZM1264 436H1274V454H1264Z",
      "M1180 466V393Q1201 354 1224 393V466M1189 466V398Q1201 373 1215 398V466"),
    form("M1069 494L1099 480H1308L1342 494Z","blue",2,"paper"),
    pin(1200,536,"Sigmarites inside","blue",author("contact","First contact","answer about Irixi’s earlier adventure",
      "Tchaikovsky went back to Irixi’s first encounter with humans after writing Starseer’s Ruin. The later composition of this short story reverses the order of the adventures."),300,27),
    arrow([1200,568],[1200,612],"orange",author("allies","An alliance with limits","Irixi and the witch hunter",
      "The author places the two on the same side in the Grand Alliance. He locates the comedy in the gulf between what matters to each of them."),"dashed",3),
    pin(1200,651,"The witch hunter","orange",tower("hunter","A second purpose","The Story · last clause",
      "The witch hunter intends to exploit the confusion for a private mission. That creates another use for the encounter without explaining how the two plans will turn out."),311,28),
    gloss(1200,700,"A mission of their own"),
    rule([[50,750],[997,750]],"gold",2),
    head(261,795,"Routine service","green"),
    pin(261,840,"Preparing the robes","green",priest("robes","A garment for another","Irixi’s minor tasks",
      "Preparing robes belongs with Irixi’s small ritual responsibilities. His promise among the plants catches his teacher’s attention more readily than this work."),350,26),
    arrow([454,842],[574,842],"green",chamber("threshold","Two appearances of cloth","Irixi crosses the chamber floor",
      "A robe served as a measure of ordinary service. Now a robe too big for the wearer makes the pupil’s own entrance conspicuous. The comparison does not require the two garments to be identical."),"solid",3),
    head(787,795,"A first summons","violet"),
    pin(787,840,"A trailing hem","violet",chamber("hem","The pupil in motion","robe and twitching tail",
      "The dragging robe and moving tail make the newcomer easy to picture beside the seated mage-priest. The pupil’s unfamiliarity with the room matters more than any ceremonial title."),358,26),
    text(525,906,"How much of the plan can a servant see?",32,"violet","caption"),
    key(1060,781,["green","Irixi at work"],["violet","Duties aboard ship"],["blue","Tower in the synopsis"],["orange","Different aims","dashed"]),
  );
  board("written-in-stars","stars","The unlikely pupil","A summons and an assignment",[182,122],
    "Look up the slopes between Irixi and Acamatl. The gaps in the gold tablets stand for parts of the prophecy still missing. Below them, follow the changing role of the robes. The blue sight lines belong to the later assignment in the publisher’s account.",
    "The Kindle opening ends in Sek’atta’s chamber. The author and Black Library describe the human encounter separately. The tower is an emblem, with no implied constellation. Neither the night’s outcome nor an appointment as Acamatl’s successor can be read from the opening.",ship,1,3,
    "Adrian Tchaikovsky, Written in Stars (Black Library, 2024), Kindle opening, loc. 29, the gardens, ritual service and the need for a deputy.",
    "Adrian Tchaikovsky, Written in Stars (Black Library, 2024), Kindle spread beginning at loc. 41, Irixi’s entrance and the fragmentary prophecy.");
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
  const field = passage("Web of Ruin · Kindle loc. 20",1);
  const contest = passage("Web of Ruin · Kindle spread from loc. 28",2);
  const hunt = passage("Black Library · Web of Ruin",3);
  const ambush = inset(spec,.78,154,14);
  // Broken rock to the west, two incompatible tests of a leader to
  // the east. The large spider belongs to the publisher’s description.
  ambush.push(
    ...inset([
      turn(.54),turn(.84),
      ...sketch("red","M656 415Q696 433 744 415L744 435Q701 459 654 437ZM672 442L655 497M716 444L730 514",
        "M648 449L603 520L645 526M690 482L674 521L688 527M747 456L787 514L766 507"),
      arrow("canyon","death","red",field("rally","The attack turns","the column rallies",
        "The chance of striking the passing Darkoath column depends on surprise. Their recovery changes the relative positions of the two groups and puts the Broodmaster’s advance in question."),"solid",2),
      arrow("gifts","rival","violet",contest("arms","Which changes count?","the signs attributed to Tostveg",
        "Elmeash can look at the dead leader’s feet. The signs attributed to the proposed replacement reach the band at second hand. The two claims of favour carry different kinds of evidence."),"dashed",2),
    ],.78,154,14),
    // Five losses on this side. Three enemy dead are visible at the
    // body. Those figures cannot be used to count the whole opposing force.
    ...times(2,j=>({...form("M0 0L28 -25L43 -23L65 -54L92 -50L113 -27L157 0Z","gold",2.7,"gold"),
      at:[41,292+204*j],flip:false})),
    ...[0,204].flatMap(dy=>inset(sketch("gold","M12 -3L51 -12L70 -39L103 -34L111 -21L142 -3",
      "M43 -23L51 -12L70 0M111 -21L92 -14L81 0"),1,41,292+dy)),
    pin(118,341,"Hollow Barbs","red",field("loss","Losses in the band","Oruthir and four others",
      "Five fallen on the band’s side include Oruthir. The central split in the web distinguishes the loss of the one capable of directing the spiders from the loss in numbers."),125,20),
    ...times(5,i=>dot(58+30*i,385,i===0?12:8,i===0?"diamond":"cross","red")),
    pin(118,541,"Darkoath","gold",field("near","A smaller field of view","the bodies on the rocks",
      "Three enemy dead lie close enough to Oruthir to be part of the scene Vexen surveys. That count has a narrower scope than the reckoning of casualties in his own band."),122),
    ...times(3,i=>dot(87+31*i,580,9,"cross","gold")),
    rule([[207,200],[207,598]],"gold",1.6),
    rule([[1193,200],[1193,598]],"gold",1.6),
    // A claw is visible on the dead leader. The third arm is hearsay.
    form("M1242 248L1288 242L1299 284L1331 302L1348 339L1323 324L1298 315L1293 333L1260 361L1269 327L1274 315L1247 320L1218 345L1228 302L1251 284Z",
      "violet",2.7,"violet",contest("claws","The body as evidence","Elmeash on the Eightfold Watcher",
        "A changed foot would once have given the band reason to trust its leader’s standing. The same foot is visible on a body the Watcher has failed to preserve.")),
    ...sketch("violet","M1252 272L1293 263M1249 287L1286 280M1232 306L1242 318M1271 331L1288 339M1326 300L1318 318"),
    text(1279,400,"Seen",23,"violet"),
    form("M1210 501L1264 469L1294 433L1332 437L1346 460L1315 490L1292 488L1235 537Z",
      "violet",2.8,undefined,contest("rumour","Another model of favour","what is said of Tostveg",
        "The possibility of going to Tostveg depends on more than the story about an extra arm and fangs. It depends on his willingness to take the survivors in. Vexen expects a different reception."),"dashed"),
    ...sketch("violet","M1272 464L1291 480M1295 443L1307 461L1328 468M1307 435L1320 451L1338 457"),
    text(1279,576,"Reported",23,"violet"),
    rule([[51,758],[1349,758]],"gold",2),
    key(64,797,["red","Band losses"],["gold","Dead near Oruthir"],["violet","Rumour","dashed"],["teal","Later quarry in synopsis"]),
    pin(467,807,"Power claimed","teal",contest("voice","A claim in words","the last declaration",
      "Vexen has an answer to the Doomweaver’s despair. His words can be addressed to the band even as the cloak’s inhabitants continue to disregard him."),300,26),
    pin(463,875,"Power to demonstrate","teal",hunt("proof","What a leader must show","publisher description · the hierarchy",
      "The publisher makes control of dangerous arachnids a test of rank. It gives the failed attempt at the cloak a bearing on the future hunt that the declaration alone cannot have."),322),
    arrow([629,842],[764,842],"teal",hunt("pursuit","Why seek another spider?","publisher description · the pursuit",
      "Leadership supplies the motive. The publisher names the kind of creature a Broodkin goes after without identifying where the quarry is caught or how the pursuit ends."),"dashed",3),
    form(oval(900,826,34,43)+oval(900,882,24,23),"teal",3,"teal",
      hunt("quarry","A tainted arachnarok","publisher description · the quarry",
        "A single enormous spider is the object of the later pursuit. Its scale here contrasts it with the escaping multitude. The two images belong to different points in the story.")),
    ...[false,true].flatMap(flip=>[
      "M-17 868L-53 839L-72 789L-117 782","M-17 877L-57 854L-109 812L-132 825",
      "M-20 884L-65 872L-95 883L-125 917","M-16 897L-45 906L-51 924",
      "M0 798L-17 813L-6 832L-23 843M-6 894L-13 914L0 903",
    ].map(d=>({...form(d,"teal",3),at:[900,0],flip}))),
    pin(1191,820,"Arachnarok","teal",hunt("ideal","The sacred shape","publisher description · mutagens",
      "The Broodkin seek substances that will change their bodies to bring them closer to the shape of their god. The same animal form offers a model to imitate and a quarry to subdue."),285,28),
    text(1191,878,"Can he master it?",25,"teal","caption"),
  );
  board("web-of-ruin","web","The broken web","A claim after the ambush",[222,115],
    "Count the Hollow Barbs separately from the bodies beside Oruthir. The diamond singles out the leader. Compare the claw Elmeash can see with the rumoured arm. The gap lets the cloak’s brood escape. Read the larger quarry below the rule as a prospect.",
    "The Kindle opening ends before the band answers Vexen. Black Library supplies the later hunt. The picture gives no count of spiders, no location for that hunt and no outcome for Vexen. The names and reversal in later reader accounts still need a primary passage.",ambush,
    "Adrian Tchaikovsky, Web of Ruin (Black Library, 2023), Kindle loc. 20, the bodies on the boulders, the ambush and the abandoned cloak.",
    "Adrian Tchaikovsky, Web of Ruin, Kindle spread from loc. 28, the Doomweaver, the rumour about Tostveg and Vexen’s claim.",
    "https://books.apple.com/cz/book/web-of-ruin/id6472039584");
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
