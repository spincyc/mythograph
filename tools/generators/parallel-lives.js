// node tools/generators/parallel-lives.js [data/parallel-lives[-VIEW]]
// L counts lines (including blanks and header) in the Clough text, Gutenberg
// 674. The checked index records its hash and includes the trailing blanks.
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { writeJSON, writeSheet } = require("../kit/write");
const { group, shape, box, line, ring, times, smooth } = require("../kit/shapes");
const { person, sack, tree: oak } = require("../kit/figures");
const { tent } = require("../kit/buildings");
const { flat, shores, streams } = require("../kit/map");
const { fitProjection } = require("../fit-projection");
const { compile } = require("../data");
const { plateLimit, renderThumbSVG } = require("../build");
const { readingIndex, anchors: passages, pairs, source } = require("../../research/expansion-v5/parallel-lives.json");
const companion = "parallel-lives", title = "Parallel Lives";
const plate = require("../../data/plates/history.json")[companion];
const main = source.url, criticism = plate.sources.find(([credit]) => credit.startsWith("Oliver"))[1];
const perrin = id => "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Plutarch/Lives/"+id+"*.html";
const at = (locator, note, refs = [0]) => ({ locator, note, refs });
const books = (limits, routes = [], sources = [main]) => [{ title, limits, sources, routes }];
const section = id => readingIndex.find(row => row.id === id);
const lines = ({lines}) => "L" + lines.join("–");
const heading = row => row.heading.toLowerCase().replace(/\b(?!of\b|with\b|and\b|the\b)[a-z]/g, ch => ch.toUpperCase());
const life = id => heading(section(id));
const cite = id => {
  const row = passages.find(p => p.id === id);
  return life(row.unit) + " · " + lines(row);
};
const pathOf = points => "M" + points.map(p => p.map(v => Math.round(10*v)/10).join(" ")).join("L");

// The flocks belong to Romulus alone. Each bird has a distinct pair of
// outstretched wings. The two counts come from the rivals' reported signs.
function flight(x, count) {
  return times(count, i => {
    const col = i % 6, y = (i < 6 ? 69 : 102) - 15 * Math.sin(col * Math.PI / 5);
    return { mark: "shape", at: [x + (col - 2.5) * 58 + (i < 6 ? -6 : 6), y],
      path: "M-23 -6Q-10 -8 -2 -1L0 -4L3 -4L2 -1Q11 -9 23 -6L19 -4L23 -4L16 -2L19 -1Q7 0 2 3L4 8L-4 8L-2 3Q-9 0 -18 -1L-15 -2L-23 -4L-18 -4Z",
      weight: 1.8, fill: "gold", tint: "ink" };
  });
}

// Facing profiles for Plutarch's analogy with portrait painting. The stamp
// and beaded rims are decorative. Neither portrait reproduces an antiquity.
function profile(x, flip) {
  const tint = flip ? "teal" : "red";
  const mark = (path, weight, fill) => ({ mark: "shape", at: [x, 406], path, flip, tint, weight, fill });
  const rim = r => pathOf(ring(0, 0, r, r, 72)) + "Z";
  const beads = times(40, i => {
    const a = i * Math.PI / 20;
    return pathOf([64, 67].map(r => [Math.round(r*Math.cos(a)), Math.round(r*Math.sin(a))]));
  }).join("");
  const brow = flip ?
    "M-28 -3C-40 -39 -13 -55 14 -43L25 -33L26 -21L22 -18L35 -2L25 0L28 6L25 9L27 12L24 14Q27 25 18 24L7 22L10 33L29 44Q-6 66 -38 37Q-19 31 -19 14Z" :
    "M-27 -22Q-7 -54 26 -32L28 -19L38 -5L29 -4L31 1L27 4L30 7L27 10Q27 21 17 20L7 18L6 30L30 43Q-4 66 -39 36L-21 23L-22 7Z";
  const hair = flip ?
    "M-27 3Q-34 -35 -10 -41Q-23 -29 -20 -18L-12 -24L-14 -14L-9 -18L-10 0L-21 9Z" :
    "M-23 15Q-42 23 -32 3Q-49 0 -37 -8Q-51 -22 -33 -25Q-41 -42 -22 -38Q-22 -54 -9 -44Q-3 -62 9 -47Q20 -56 22 -44Q42 -42 25 -29Q10 -42 10 -28Q-5 -36 1 -22Q-14 -21 -7 -9Q-20 -10 -13 4Q-13 19 -23 15Z";
  const detail = flip ?
    "M-26 -6L-26 -21M-7 -20Q9 -32 22 -27M0 -22L14 -25M21 -17L12 -14L20 -13M19 -15L18 -14M21 0L16 6M26 8L19 7M8 21L-1 16" :
    "M-29 -19Q-32 -30 -16 -27Q-11 -25 -9 -31M-17 -33Q-7 -43 0 -39M-30 0Q-35 -10 -22 -13M6 -17Q15 -21 24 -17M23 -14L14 -12L21 -10M21 -14L20 -11M30 3L21 4M7 18L-1 14";
  return [mark(rim(70), 3, "gold"), mark(beads, 2.6), mark(rim(61), 1.2, "paper"),
    mark(brow, 2.5, tint), mark(hair, 2.2, "gold"), mark(detail, 2),
    mark("M-8 -7C-24 -15 -13 11 -6 4L-4 -2L-10 -4M-22 28Q-8 41 17 38M-29 33Q-12 48 12 45", 2)];
}

// The first line of each heading is also its public spine address. The
// smaller range identifies a particular closing passage, not the whole Life.
// Keep Plutarch's reasons and reservations in the entries for the essays.
const endings = {
  111:[1141,1181,"A push or a slip on Scyros? Plutarch reports both versions. Cimon brings back bones that Athens welcomes as those of Theseus."],
  1196:[2252,2292,"Shouts on the day of Romulus’s disappearance recall flight in one account, a surprise attack in another. Plutarch allows the dates might coincide."],
  2296:[2419,2426,"Plutarch reads divine favour in Romulus’s rescue and a warning against Theseus’s birth in the oracle to Aegeus."],
  2430:[3691,3696,"Aristocrates says the ashes went into the sea to prevent a return that might release the Spartans from their oath."],
  3700:[4612,4621,"Tullus derides his predecessor’s piety, turns to superstition in illness and dies by lightning."],
  4625:[4830,4837,"Plutarch especially admires the stranger Numa for winning assent by persuasion where Lycurgus had used force."],
  4841:[5858,5865,"Even Aristotle’s authority leaves Plutarch doubtful that Solon’s ashes were scattered on Salamis."],
  5869:[6511,6520,"A torch briefly touches the funeral site at Velia. The family still claims the privilege of burial there and then relinquishes it."],
  6524:[6633,6641,"Plutarch credits Poplicola with winning provisions and peace by letting his opponent judge the dispute."],
  6645:[7741,7745,"Privileges at Magnesia reach a later Themistocles. Plutarch knew this namesake in the circle of the philosopher Ammonius."],
  7749:[9105,9112,"Camillus presides over the election of the first plebeian consul. Plague carries him off the following year."],
  9116:[10651,10663,"Once other speakers take the stage, the power denounced as tyranny comes to look like the city’s best protection."],
  10667:[11610,11619,"Fabius dies before Hannibal’s final defeat. Each citizen gives a tiny coin toward the funeral as a token of affection."],
  11623:[11703,11710,"The praise of Pericles moves from gifts resisted to buildings that Plutarch thinks Rome could not match before the Caesars."],
  11714:[13147,13169,"Both versions give fire and missiles. The second makes a woman’s brothers responsible for the killing."],
  13173:[14555,14563,"The Volscians quarrel over command after Marcius dies. Defeat costs Tullus his life and brings them under Rome."],
  14567:[14706,14714,"Plutarch faults Coriolanus for resenting neglect while courting nobody, yet ranks him well above Alcibiades in self-control."],
  14718:[16130,16139,"A tomb in the marketplace becomes the centre of the Timoleonteum. The people keep the laws Timoleon left them."],
  16143:[17345,17351,"Adopted into the wealthier house of Africanus, Scipio gives his brother the whole inheritance."],
  17355:[17412,17421,"Plutarch values Aemilius’s composure after losing two sons above Timoleon’s long withdrawal after punishing his brother."],
  17425:[18426,18453,"Thebe muffles the stairs with wool and leads her brothers in to kill Alexander. Plutarch calls it vengeance for Pelopidas."],
  18457:[19486,19492,"The name passes down to Octavia’s son. His mother dedicates a library in his memory and Caesar a theatre."],
  19496:[19596,19603,"For Plutarch the funeral given Marcellus by enemies shows more than the gratitude of friends who buried Pelopidas."],
  19607:[20634,20643,"A digression on civic generosity follows Aristogiton’s impoverished granddaughter home from Lemnos to an Athenian dowry."],
  20647:[21700,21705,"Plutarch follows Cato Salonius’s line down to the philosopher Cato and praises his descendant’s reputation."],
  21709:[21870,21885,"Plutarch admires Aristides for assisting a rival. He faults Cato both for opposing Scipio and for his late marriage."],
  21895:[22602,22611,"Polybius defends the monuments. Rome’s commanders spare the honours of a man who had opposed Romans."],
  22615:[23458,23465,"Some give the embassy an express mission to bring about Hannibal’s death. For Titus himself the record ends peacefully."],
  23469:[23544,23549,"Plutarch proposes a divided award, military skill for Philopoemen and justice and clemency for Flamininus."],
  23553:[24905,24924,"Antigonus rebukes his son for bringing the severed head of Pyrrhus. He sends Helenus back to Epirus."],
  24928:[26582,26591,"The younger Marius proves as cruel as the father he succeeds. Besieged at Praeneste, he takes his own life."],
  26595:[27648,27657,"Sparta fines the men who abandon their engagements to Lysander’s daughters when his death reveals how poor he was."],
  27661:[29130,29139,"Rain holds off until the pyre burns down. Plutarch sees good fortune attending Sylla even at his funeral."],
  29143:[29296,29308,"After weighing their treatment of Athens, Plutarch suggests Sylla achieved more glory and Lysander committed fewer faults."],
  29312:[30131,30137,"Athenian monuments suggest a homecoming for the remains. Nausicrates also reports honours at a tomb in Citium."],
  30141:[31818,31827,"The crowd wants burial in the field of Mars. His brother wins permission to follow the plan for the Tusculan estate."],
  31831:[31940,31948,"The odds faced by Lucullus impress Plutarch, but he hesitates to decide between two men apparently favoured by the gods."],
  31952:[33221,33237,"A barber carries news of defeat from Piraeus. The city tortures him as a rumourmonger until other messengers confirm it."],
  33241:[34556,34565,"Hyrodes has Surena killed. When his own son strangles him, Plutarch sees divine punishment reaching both men."],
  34569:[34740,34745,"On death alone Plutarch favours Crassus. He excuses the man prevailed upon by friends and condemns Nicias for surrendering."],
  34749:[35831,35838,"The account pursues the conspirators to their deaths. Only Aufidius lives to old age, poor and hated in a Spanish village."],
  35842:[36571,36578,"Antigonus himself orders the destruction of the men who betrayed Eumenes. Plutarch sees providence in the choice of agent."],
  36582:[36641,36649,"Plutarch holds that betrayal left Sertorius’s honour intact. He judges Eumenes’s pleas in captivity a further surrender."],
  36653:[38125,38134,"Lacking honey, the escort encloses the royal body in wax for the journey home. The succession runs down to Agis."],
  38138:[41448,41454,"The story follows Theodotus to punishment at the hands of Brutus before returning Pompey’s ashes to Cornelia near Alba."],
  41458:[41629,41637,"Egypt reverses the roles in Plutarch’s argument. Pompey is betrayed by those he trusted. Agesilaus deserts those who trusted him."],
  41641:[44540,44554,"After the poisoning story, Roxana’s forged letter lures Statira to her death. Plutarch describes Perdiccas ruling under the name of Arrhidaeus."],
  44558:[46827,46836,"In the account of Philippi the phantom returns in silence. Brutus dies after the defeat, with a friend’s help according to the story."],
  46840:[48079,48082,"The death of Phocion recalls that of Socrates. Plutarch calls both deaths a fault and misfortune of the city."],
  48086:[50425,50434,"Plutarch directs readers to Brutus for the story of Cato’s daughter, then follows Statyllius to death at Philippi."],
  50438:[51117,51124,"Plutarch praises the king’s design. If his friends have grounds for complaint, he suggests, it is Agis’s trust and mercy."],
  51128:[52391,52404,"A serpent guarding the dead king prompts honours in Alexandria. The philosophers offer an explanation from decaying marrow."],
  52408:[53221,53236,"Scipio’s verdict on Tiberius costs him the crowd’s goodwill. People begin interrupting him when he speaks."],
  53240:[53871,53893,"Cornelia recounts her sons’ fates without tears. Plutarch defends her composure against those who read it as insensibility."],
  53897:[54051,54056,"Tiberius leads in virtue, Agis in fewest faults. Cleomenes surpasses Caius in daring."],
  54060:[55099,55115,"The final reckoning falls on Demades. Plutarch reads his execution as fulfilment of a warning Demosthenes gave him."],
  55119:[56777,56790,"Caesar returns Cicero’s book to a frightened grandson. In the consulship of Cicero’s son the senate removes Antony’s statues."],
  56794:[56931,56941,"Plutarch pities Cicero but admires Demosthenes for using poison. The Life also records a relative’s dissent at L55061–55067."],
  56945:[58775,58790,"After the urn reaches Demetrias, the line of kings runs down to Perseus. Plutarch announces a turn from Macedonian to Roman drama."],
  58794:[61464,61473,"The list ends with Nero. Claudius adopts him, and Plutarch counts his descent from Antony through Agrippina."],
  61477:[61580,61593,"Demetrius lost his men’s loyalty. Antony abandoned loyal men. Plutarch judges the captive king’s death more harshly."],
  61597:[63362,63373,"Hicetes betrays Aristomache and Arete. Accounts differ over whether they were thrown overboard alive."],
  63377:[65218,65230,"A letter would upset Nicolaus’s chronology of Porcia’s death. Plutarch expressly leaves its authenticity open."],
  65234:[65349,65365,"Even adversaries honour Brutus. Plutarch ends with Caesar praising the loyalty of Milan’s magistrates and sparing the statue."],
  65369:[67037,67043,"Perseus goes into a Roman triumph and the royal line ends. Descendants of Aratus still live at Sicyon and Pellene."],
  67047:[68098,68107,"News of Arsames’s death overwhelms the old king. The cruelty of his successor Ochus makes his rule look moderate."],
  68111:[69001,69010,"Plutarch separates the soldiers’ upright commander from the ruler who let favourites profit. His death draws pity but little longing for his rule."],
  69014:[69586,69608,"Plutarch remembers seeing the plain monument at Brixillum. Rufus evades the offer of power through a private door. The soldiers acknowledge Vitellius."],
};

function board() {
  const sources=[main,criticism,perrin("Romulus"),perrin("Caesar"),perrin("Demetrius+Antony"),perrin("Otho")];
  const spec = [];
  const rule = (points, weight = 1, tint = "ink", line = "solid") =>
    spec.push({ mark: "rule", points, weight, tint, line });
  const text = (x, y, text, size = 18, style = "caption", tint) =>
    spec.push({ mark: "text", at: [x,y], text, style, size, tint });
  const card = (id, box, title, size, source, extra) =>
    spec.push({ mark: "card", id, box, title, size, shape: "plain", ...source, ...extra });

  spec.push(...flight(253, 6), ...flight(1147, 12));
  card("remus", [58,90,390,44], "Remus sees six vultures", 23, at("Romulus · L1481–1496",
    "The brothers ask the birds to decide where Rome should stand. Plutarch reports six vultures for Remus. His account of their feeding on carrion leaves the species open.",[0,2]));
  card("romulus-sign", [952,112,390,44], "When does Romulus see twelve?", 23, at("Romulus · L1481–1491",
    "One account gives Romulus twice as many birds. In another, he pretends to see twelve and only sees them when Remus comes over.",[0,2]));
  for (const [x, name] of [[245,"First Life"],[695,"Second Life"],[1158,"Closing comparison"]])
    text(x, 192, name, 15, "heading");
  const themes = {
    founders: ["A city comes together", "A blow at the ditch", "Romulus with Theseus", "Choice or necessity?",
      "Plutarch turns from fable to two founders. Theseus gathers the people of Attica. A question to carry into Romulus is how much each man could choose.",
      "Who strikes Remus? Plutarch gives two names, Romulus and Celer. The opening of the comparison returns to danger faced by both brothers.",
      "The heading reverses the Lives. Theseus could have stayed at Troezen or sailed safely to Athens. Romulus has to escape Amulius."],
    speech: ["A late start in Latin", "A head on display", "Demosthenes and Cicero", "How do they use a joke?",
      "Plutarch came late to reading Latin. He will judge the statesmen by their conduct and declines to rank their speeches. Listen for what he still allows himself to compare.",
      "Antony orders the head and hands displayed at the place where Cicero spoke. In the next section Plutarch brings his voice back.",
      "The comparison sets a specialist beside a general scholar. Plutarch weighs the speakers’ use of humour while declining to match their abilities exactly."],
    power: ["A king in captivity", "A dynasty after death", "Demetrius and Antony", "Who has a right to rule?",
      "Bad examples can teach. Plutarch pairs a man who dies in captivity with one who dies on its verge. Watch how acquiring power and deserving it pull apart.",
      "The story follows Antony’s descendants down to Nero. The comparison then asks how much Antony himself owed to his father.",
      "Antony rose with little help from his father. Demetrius inherited a kingdom. Plutarch admires Antony’s rise and condemns his ambition to enslave Rome."],
  };
  // Each ruler covers just one Life. The short strokes locate the first
  // lines of the selected passages, including those near the very end.
  const captions = {
    purpose:"The two cities", tokens:"A sword and shoes", union:"Uniting Attica", vesting:"A Vestal’s names",
    ditch:"Who struck Remus?", portrait:"A painter’s choice", charge:"The first charge?", warning:"A warning at Babylon",
    poison:"Six years later", dowry:"Cornelia’s dowry", egypt:"After Pompey", child:"Caesarion", after:"Brutus at Philippi",
    limits:"Learning Latin", oration:"The funeral speech", origins:"Cicero’s parents", rostra:"Antony’s order",
    negative:"Bad examples", fathers:"Two possible fathers", retreat:"An appeal at Tarsus", urn:"The urn",
    ancestry:"The Cretan surname", defeat:"The soldiers wait", news:"The second load", descent:"The line to Nero",
  };
  function ruler(id, x, y) {
    const { lines: [start,end] } = section(id);
    const width = 373;
    rule([[x,y],[x+width,y]], 1.5);
    for (const [u,n] of [[x,start],[x+width,end]]) text(u, y+23, String(n), 16, "label");
    for (const p of passages.filter(p => p.unit === id)) {
      const tick = Math.round(x + width * (p.lines[0]-start)/(end-start));
      const note = p.id === "after" ? "The phantom returns in silence before the second battle. Brutus dies after defeat. In Marcus Brutus, Plutarch notes Volumnius’s silence on the apparition. He gives two accounts of who held the sword. Phocion begins on line 46840." :
        p.id === "poison" ? "Six years after Alexander’s death, an allegation takes hold. Those who blame Aristotle cite Hagnothemis, who reportedly heard Antigonus. Plutarch says most people reject the story." : p.report;
      // These short intervals would merge at page scale. Keep the exact x
      // coordinate and place the two pointers on opposite sides of the rule.
      const upper = ["negative","defeat"].includes(p.id);
      const lower = ["fathers","news"].includes(p.id);
      const path = upper ? "M-3 -5H3V2L0 5L-3 2Z" : lower ? "M-3 5H3V-2L0 -5L-3 -2Z" : "M-2 -7H2V7L0 10L-2 7Z";
      spec.push({mark:"shape", path, at:[tick,y+(upper?-7:lower?7:0)], fill:"red", tint:"red", weight:2,
        id:p.id, name:captions[p.id], ...at(cite(p.id)+(p.id==="after"?" · Marcus Brutus · L65043–65054, L65193–65202":""),note,id==="caesar"?[0,3]:[0])});
    }
  }
  for (const [i,pair] of pairs.entries()) {
    const y = [241,406,588,712][i];
    const [a,b] = pair.lives;
    if (pair.comparison) {
      const [left,right,name,test,l,r,end] = themes[pair.id];
      const tags = pair.anchors.map(k => passages.find(p => p.id === k));
      const detail = id => tags.filter(t => t.unit === id).map(lines).join(", ");
      card(a,[65,y-37,360,60],life(a),31,at(life(a) + " · " + detail(a) + (a === "demosthenes" ? ", L54119–54125" : ""),l), {text:left});
      card(b,[515,y-37,360,60],life(b),31,at(life(b) + " · " + detail(b),r), {text:right});
      ruler(a,58,y+(i===3 ? 39 : 32));
      ruler(b,508,y+(i===3 ? 39 : 32));
      const key = tags.at(-1).id;
      card(key,[967,y-36,380,83],name,25,at(cite(key),end,key==="power"?[0,4]:[0]),{shape:"page",text:test,tint:"teal",weight:2});
      rule([[926,y+6],[967,y+6]],2,"teal");
    } else {
      rule([[48,311],[1352,311]],1.2,"gold");
      rule([[48,539],[1352,539]],1.2,"gold");
      spec.push(...profile(393,false),...profile(547,true));
      card("preface",[45,325,260,39],"One preface names both",23,at("Alexander · L41641–41661",
        "Alexander and Caesar appear together in Plutarch’s first sentence. He likens himself to a portrait painter. A jest may reveal character more clearly than a siege."),{tint:"red"});
      card(a,[45,368,260,72],"Alexander",43,at("Alexander · L44411–44417, L44523–44539",
        "Nearchus relays a warning about Babylon. Near the end, a report of poisoning comes up against widespread disbelief. Plutarch distinguishes what was said from what most people believed."));
      card(b,[635,368,260,72],"Caesar",43,at("Caesar · L44558–44569, L46811–46839",
        "Sylla fails to drive Caesar from Cornelia. Long after Caesar’s own death, his Life follows Brutus to a second sight of the phantom and to death at Philippi."));
      text(175,464,"A warning before Babylon",21);
      text(765,464,"Brutus sees the phantom again",21);
      text(765,351,"The story outlives him",23,"label","teal");
      ruler(a,58,494);
      ruler(b,508,494);
      card("gap",[967,335,380,89],"No comparison",33,at("Caesar · L46822–46839 · Phocion · L46840",
        "Brutus dies. The next heading in Clough’s edition opens Phocion, a new Life. The order alone cannot tell us whether Plutarch chose to end here or a comparison was lost."),
        {line:"dashed",tint:"red",shape:"box",text:"A new Life begins · Phocion, 46840",weight:3});
      card("echo",[967,446,380,65],"A deliberate echo?",24,at("Alexander · L44411–44417 · Caesar · L46811–46836 · Oliver, p. 134",
        "As Devin Oliver explains, Christopher Pelling hears an echo in the supernatural endings. A formal comparison might weaken it. Oliver questions whether that effect can prove deliberate omission.",[0,1]),
        {text:"Pelling’s reading · Oliver’s objection"});
    }
  }
  // One spine per heading. The bracket joins the comparison to each Life
  // named by it, with an explicit exception for the two pairs read together.
  const x = i => 64+19*i;
  const labels = new Map();
  readingIndex.forEach((row,i) => {
    if (row.kind !== "comparison") return;
    const n = row.lines[0] === 53897 ? 4 : 2;
    const members = readingIndex.slice(i-n,i);
    const together = members.map(heading).join(", ");
    for (const [k,m] of members.entries()) {
      assert.equal(m.kind, "life");
      labels.set(m.id, "The comparison at line " + row.lines[0] + " brings together " + together + ".");
      const u = x(i-n+k);
      rule([[u,849],[u,837]],1.6,"teal");
    }
    rule([[x(i-n),837],[x(i),837],[x(i),849]],1.6,"teal");
    labels.set(row.id, "The preceding Lives, in order, are " + together + ". The heading reads “" + heading(row) + "”.");
  });
  rule([[45,789],[1355,789]],1.4,"gold");
  text(262,818,"50 Lives · 18 comparisons",20,"label");
  text(929,818,"Open a spine for the closing passage",19);
  readingIndex.forEach((row,i) => {
    const essay = row.kind === "comparison";
    const focus = ["alexander","caesar"].includes(row.id);
    const next = readingIndex[i+1];
    const order = labels.get(row.id) || (next ? "The next heading opens the Life of " + heading(next) + " at line " + next.lines[0] + "." : "Otho is the final Life in this edition.");
    const [first,last,closing]=endings[row.lines[0]];
    assert.ok(first >= row.lines[0] && first < last && last <= row.lines[1],row.id);
    const note=order+" L"+first+"–"+last+" · "+closing;
    const refs=[0,...({caesar:[3],otho:[5],"comparison-of-demetrius-and-antony":[4]}[row.id]||[])];
    const name = essay ? "Comparison · " + row.lines[0] : "Life of " + heading(row);
    const tint = essay ? "teal" : focus ? "red" : "ink";
    spec.push({mark:"shape", path:essay ? "M-7 0H7V43L0 37L-7 43Z" : "M-7 0H7V43H-7Z",
      at:[x(i),849],fill:tint,tint,weight:focus?3:1.2,id:"line-"+row.lines[0],name,...at("Clough · "+lines(row),note,refs)});
    if (!essay) for (const y of [856,884]) rule([[x(i)-6,y],[x(i)+6,y]],focus?3:1,tint);
  });
  text(70,921,"Theseus",16,"label");
  text(x(46)+10,921,"Alexander · Caesar",17,"label","red");
  text(x(54)+27,921,"Four Lives · 53897",16,"label","teal");
  text(x(67),921,"Otho",16,"label");
  return {
    id: companion, name:"How two Lives meet", sources,
    note:"How does Plutarch pair Alexander with Caesar when no closing comparison follows? Open the preface beside the portraits, then the broken frame. In the other rows a page on the right carries a comparison. Each Life has its own line scale. Open the short strokes for passages. Below, each bracket joins a comparison to the Lives it names.",
    geography:{ chart:"diagram", archetype:"board", cartouche:[700,94], spec },
    books:books("Four pairs in detail. The spines follow all 50 Lives and 18 comparisons in Clough’s edition. Each gives a closing passage. Perrin offers another translation of selected episodes. The questions suggest ways to read each pair. The profiles and the flocks are imagined. The spine widths carry no measure of length. Line numbers include the Gutenberg header and blank lines. This English text cannot decide why a comparison is absent.",[],sources),
  };
}

function draw(view) {
  const { id, anchors, ...sheet } = view;
  const dir = process.argv[2] || path.resolve(__dirname,"../../data",id);
  const { spec } = writeSheet(dir, { id, companion, title, author:"Plutarch", category:"Literary & historical",
    preview:[0,0,1400,960], sources:[main], ...sheet });
  if (anchors) {
    // writeSheet checks the resolved coordinates. Keep the original names
    // on disk so the static tracks and visit positions share their ends.
    const byPoint = new Map(Object.entries(anchors).map(([name,p]) => [p,name]));
    for (const s of Object.values(sheet.places.settlements)) s.at = byPoint.get(s.at);
    for (const r of sheet.land.roads) r.points = r.points.map(p => byPoint.get(p) || p);
    writeJSON(spec,{...JSON.parse(fs.readFileSync(spec,"utf8")),anchors});
    writeJSON(path.join(dir,"places.json"),sheet.places);
    writeJSON(path.join(dir,"land.json"),sheet.land);
  }
  const [w] = compile({spec}).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(w));
  assert.ok(bytes < plateLimit(w));
  console.log(id,bytes,plateLimit(w));
}

// A common mother leads to both proposed fathers. The lower half places
// Cleopatra between two houses. Three distinct descents from Antony fan out
// to his seven children, with space below Antonia for the two paths to Nero.
function kin() {
  const sources=[main,perrin("Demetrius"),perrin("Caesar"),perrin("Antony"),perrin("Demetrius+Antony"),perrin("Pompey")];
  const nodes=[], edges=[], unions=[];
  const fathers=cite("fathers"), urn="Demetrius · L58746–58778", descent=cite("descent");
  const rise=cite("power"), child=cite("child"), dowry=cite("dowry");
  const diadem="Demetrius · L57460–57480", captivity="Demetrius · L58700–58724";
  const phila="Demetrius · L57365–57385, L58174–58181, L58780–58786";
  const remarriage="Demetrius · L57952–57959, L58185–58191, L58237–58248";
  const julia="Caesar · L44690–44702, L44997–45016", infant="Caesar · L45365–45375", alba="Pompey · L40307–40324";
  const basin="Antony · L58794–58823", tarentum="Antony · L59702–59718, L59838–59862";
  const thrones="Antony · L60482–60502", tutors="Antony · L61283–61300", heirs="Antony · L61444–61464";
  const twins="Antony · L59884–59892", gowns="Antony · L61020–61026", fulvia="Antony · L59098–59105, L59683–59694";
  const disputed={certainty:"disputed"};
  // L always refers to Clough. Each passage also opens its corresponding
  // Perrin Life or comparison, even where the two translations differ.
  const texts=["Demetrius","Caesar","Antony","Comparison of Demetrius and Antony","Pompey"];
  const refsFor=locator=>{
    const units=locator.split(" · ");
    return [0,...texts.flatMap((name,i)=>units.includes(name)?[i+1]:[])];
  };
  const person=(house,id,x,y,generation,name,epithet,locator,note,solid=false,w=162)=>
    nodes.push({id,name,epithet,house,solid,major:solid,w,h:57,size:17,...at(locator,note,refsFor(locator)),at:[x,y],generation});
  const tie=(from,to,kind,locator,claim,label,extra)=>
    edges.push({from,to,kind,note:locator+" · "+claim,label,pinLabel:!!label,...extra});
  const join=(a,b,xy,kids,busY,locator,claim,kind="marriage")=>
    unions.push({partners:[a,b],...(kids.length && {children:kids}),kind,note:locator+" · "+claim,at:xy,busY});

  const king=(...args)=>person("kings",...args);
  king("elder",127,159,0,"Antigonus","The king",fathers+" · "+diadem,
    "In the common account he is Demetrius’s father. In the other he is the boy’s uncle and later marries his mother. The king sends Demetrius a diadem in either reading.");
  king("stratonice",323,159,0,"Stratonice","Mother",fathers,
    "The daughter of Corrhaeus marries Antigonus. In one account she brings a son to the marriage. In the usual account Philip, who dies young, is the other son of the couple.");
  king("brother",520,159,0,"The king’s brother","The other father",fathers,
    "Some say that this brother of Antigonus was Demetrius’s father. He dies young in their account. The common version already mentions an uncle in explaining the boy’s name.");
  king("demetrius",239,281,1,"Demetrius","Inherits a kingdom",fathers+" · "+rise+" · Demetrius · L58780–58786",
    "The comparison credits Antigonus with winning the kingdom. Paternity remains open. Beyond Phila’s children, the Life names Demetrius the Thin, Demetrius of Cyrene and Alexander in Egypt. Some add a son by Eurydice, Corrhabus.",true);
  king("phila",444,281,1,"Phila","Antipater’s daughter",phila+" · Demetrius · L58469–58479",
    "Antigonus presses his son to marry Craterus’s widow. The Macedonians’ memories of her father help her husband win the throne. When he loses it, Phila dies by poison.");
  king("son",135,389,2,"Antigonus the son","Receives the urn",captivity+" · "+urn,
    "Demetrius asks the garrisons to hold out for his son. Antigonus offers himself as a hostage for his father. He finally meets a fleet carrying his father’s remains from Syria.");
  king("princess",337,389,2,"Young Stratonice","Phila’s daughter",remarriage,
    "Named like her grandmother, she first marries Seleucus. By the time his son Antiochus falls ill with love for her, she already has a son by Seleucus.");
  king("seleucus",532,389,2,"Seleucus","First husband",remarriage+" · "+captivity,
    "Seleucus gives his son and his former wife the rule of Upper Asia. Years later he says he is waiting for their intercession before freeing her father.");
  king("antiochus",473,490,3,"Antiochus","Second husband",remarriage,
    "He is Seleucus’s son by Apama. In Plutarch’s account his father assumes the prince will obey and asks friends to persuade Stratonice if she resists.");
  tie("elder","demetrius","parent",fathers,"Antigonus is his father in the common account.","Most say",disputed);
  tie("stratonice","demetrius","parent",fathers,"The alternative changes the father and the timing of the marriage.",undefined,{via:[[302,222]]});
  tie("brother","demetrius","parent",fathers,"The brother is his father in the second account.","Some say",disputed);
  join("elder","stratonice",[225,159],[],undefined,fathers,"In the alternative this marriage follows the death of Antigonus’s brother.");
  join("demetrius","phila",[341,281],["son","princess"],337,phila,"The final list identifies Phila as the mother of both Antigonus and Stratonice.");
  join("princess","seleucus",[434,389],[],undefined,remarriage,"The proposal comes from Seleucus, who wants an alliance with Demetrius.");
  tie("seleucus","antiochus","parent",remarriage,"His mother is Apama of Persia.");
  join("princess","antiochus",[337,490],[],undefined,remarriage,"Seleucus proclaims the couple king and queen in Upper Asia.");

  const roman=(...args)=>person("caesar",...args);
  roman("cornelia",125,634,0,"Cornelia","Cinna’s daughter",dowry+" · "+julia,
    "Sylla cannot get Caesar to put away Cornelia. Instead he confiscates her dowry. Her death prompts Caesar to speak publicly for a young wife, an innovation here.");
  roman("caesar",317,634,0,"Caesar","Cornelia’s husband",dowry+" · "+child,
    "His Life opens with his refusal to part from Cornelia. Much later it names him as the father of Cleopatra’s son. The victor called Caesar at the close of Antony is a different man.",true);
  roman("cleopatra",530,634,0,"Cleopatra","Queen of Egypt",child+" · "+thrones+" · Antony · L61414–61435",
    "Caesar leaves her queen. Later she sits with Antony on a golden throne above the children. Plutarch reports rival accounts of her death. The victor orders her burial beside Antony.");
  roman("pompey",124,753,1,"Pompey","Caesar’s son-in-law",julia+" · "+alba,
    "The new son-in-law helps secure Caesar’s command in Gaul. In Pompey, Plutarch says even critics of the alliance could understand Pompey’s affection for Julia.");
  roman("julia",318,753,1,"Julia","Cornelia’s daughter",julia+" · "+infant,
    "Caesar breaks her previous engagement to promise her to Pompey. When she dies in childbirth, letters from friends in Rome bring the news to Caesar in Gaul.");
  roman("girl",221,869,2,"Julia’s infant","A daughter in Pompey",infant+" · "+alba,
    "Caesar calls her a child. Pompey specifies a daughter and distinguishes this birth from an earlier miscarriage. The baby survives Julia by only a few days.");
  roman("caesarion",491,753,1,"Caesarion","The Alexandrians’ name",child+" · "+thrones+" · "+tutors,
    "Caesar calls him Caesar’s son. Antony qualifies the attribution when describing the thrones and again in the account of the boy’s flight. The broken line keeps the attribution with Plutarch.");
  join("cornelia","caesar",[221,634],["julia"],697,dowry+" · "+julia,"Sylla’s threats fail to end their marriage. Caesar later arranges their daughter’s match.");
  join("pompey","julia",[221,753],["girl"],815,infant+" · "+alba,"The death of mother and child brings the family alliance to an end in the eyes of friends.");
  tie("caesar","caesarion","parent",child+" · "+tutors,"The second Life qualifies the attribution in the first.","Plutarch says",{dotted:true});
  tie("cleopatra","caesarion","parent",child,"Cleopatra bears Caesarion.");

  const family=(...args)=>person("antony",...args);
  family("cretan",730,144,0,"Antony of Crete","Gives away a basin",basin,
    "Antony’s grandfather was a famous pleader. His father is remembered here for giving a silver basin to a friend who needed money.");
  family("mother",923,144,0,"Julia of Rome","Antony’s mother",basin,
    "She raises Antony and remarries after his father’s death. Plutarch rejects Antony’s story that his stepfather Lentulus was denied burial until Julia intervened.");
  family("antony",745,255,1,"Antony","Rises by his own efforts",rise+" · Comparison of Demetrius and Antony · L61577–61593",
    "The comparison admires his rise with little inherited advantage and condemns his aim of ruling Rome. Plutarch blames Antony for deserting loyal soldiers and Demetrius for driving his away.",true);
  family("fulvia",1064,255,1,"Fulvia","Clodius’s widow",fulvia,
    "Plutarch pictures a woman ready to command generals. After her death at Sicyon, Antony shifts the blame for the war onto her in the course of making peace.");
  family("antyllus",997,360,2,"Antyllus","The eldest",gowns+" · "+tutors,
    "He receives the gown of adulthood while Caesarion joins the register of youths. Betrayed by his tutor, he alone of Antony’s seven children is executed.");
  family("young-antony",1193,360,2,"Young Antony","Fulvia’s other son",heirs,
    "This son of Fulvia survives and rises in favour. Octavia gives him her daughter by Marcellus after the daughter’s marriage to Agrippa ends.");
  family("octavia",1002,458,1,"Octavia","Sister and wife",tarentum+" · Antony · L60472–60481, L61444–61451",
    "She mediates between her brother and her husband at Tarentum. She cares for Fulvia’s children too, then takes in all the surviving children of Antony.");
  family("sister",893,561,2,"Antonia’s sister","Weds Domitius",descent,
    "The family list gives her husband’s name, Domitius Ahenobarbus. It reserves the name Antonia for the daughter who marries Drusus.");
  family("antonia",1094,561,2,"Antonia","Daughter of Antony",descent,
    "Her sons by Drusus are Germanicus and Claudius. One is Nero’s grandfather and the other gives Nero his new name.");
  family("drusus",1282,561,2,"Drusus","Son of Livia",descent,
    "Plutarch identifies Antonia’s husband by his mother Livia and his stepfather Caesar. The marriage leads from the defeated commander’s family into that of the victor.");
  family("germanicus",1089,675,3,"Germanicus","Father of Agrippina",descent,
    "Plutarch follows two of his children, Caius and Agrippina. Her son takes the name Nero Germanicus.");
  family("claudius",1280,675,3,"Claudius","Adopts Domitius",descent,
    "Claudius marries Agrippina after her son’s birth. He adopts the boy and gives him the name of Nero Germanicus.");
  family("caius",1010,785,4,"Caius","Emperor",descent,
    "The account of Germanicus’s children pauses at the violent end of Caius, killed with his wife and child, before following his sister’s son.");
  family("agrippina",1189,785,4,"Agrippina","Mother of Domitius",descent,
    "Her son by Ahenobarbus takes a new name through adoption. Plutarch ends the line by accusing him of killing his mother.");
  family("nero",1194,887,5,"Nero","Lucius Domitius",descent,
    "Plutarch counts five generations from Antony, including Antony himself. Nero is his last example before the comparison, an emperor whom the author remembers from his own time.",true);
  family("alexander",581,875,2,"Alexander","The Sun",twins+" · "+thrones,
    "One of the twins Antony acknowledges. In the public ceremony he wears Median dress. Antony assigns him Armenia and Media and promises Parthia only if it can be conquered.");
  family("moon",747,875,2,"Young Cleopatra","The Moon",twins+" · "+heirs,
    "Cleopatra’s daughter shares her mother’s name. The list at the end of Antony follows her beyond Alexandria to her marriage to King Juba.");
  family("ptolemy",919,875,2,"Ptolemy","Macedonian dress",thrones,
    "The other boy presented as a king of kings wears boots, a mantle and a cap encircled by a diadem. His father allots him Phoenicia, Syria and Cilicia.");
  join("cretan","mother",[827,144],["antony"],198,basin,"Julia is married to Antony of Crete. She raises their son after his father’s death.");
  join("antony","fulvia",[905,255],["antyllus","young-antony"],308,fulvia+" · "+tutors+" · "+heirs,"The tutors’ episode and the closing account distinguish their two sons.");
  join("antony","octavia",[838,458],["sister","antonia"],510,tarentum+" · "+descent,"Octavia bears Antony two daughters. The Life follows Antonia’s descendants most closely.");
  join("antonia","drusus",[1188,561],["germanicus","claudius"],619,descent,"Both sons enter the account of Nero’s family.");
  join("antony","cleopatra",[680,634],["alexander","moon","ptolemy"],690,twins+" · "+thrones,
    "Antony acknowledges the twins. His two sons by Cleopatra appear in the ceremony at Alexandria. The line marks their partnership without deciding its legal status.","liaison");
  tie("germanicus","caius","parent",descent,"The Life names the emperor among Germanicus’s children.");
  tie("germanicus","agrippina","parent",descent,"Agrippina carries the descent to Domitius.");
  tie("agrippina","nero","parent",descent,"Domitius is born before her marriage to Claudius.");
  join("agrippina","claudius",[1280,785],[],undefined,descent,"The marriage follows the birth of Agrippina’s son.");
  tie("claudius","nero","adoptive",descent,"Claudius gives his adopted son a new name.","Adopts",{via:[[1340,725],[1340,887]]});
  const word=(x,y,text,size=22,italic=false)=>({at:[x,y],text,size,italic});
  const stroke=(pts,weight=1.4,fill)=>({path:pathOf(pts),stroke:"trim",weight,fill});
  const vignette=(name,loc,note,...marks)=>({name,...at(loc,note,refsFor(loc)),marks});
  const x=139, y=493;
  const vessel=pts=>pts.map(([u,v])=>[x+u*.78,y+v*.78]);
  const vignettes=[
    vignette("Two possible fathers",fathers,"The king or his brother. Only the first of these accounts has general support in the Life.",
      word(316,100,"Which brother was his father?",31),
      stroke([[630,92],[630,546]]),stroke([[49,546],[630,546]])),
    vignette("A kingdom and an urn",rise+" · "+urn,"The comparison credits the elder Antigonus with winning the kingdom. In the Life the younger Antigonus receives an urn. Its handles and ornament are imagined.",
      word(263,465,"The king leaves",23,true),word(263,490,"a kingdom.",23,true),
      ...[-1,1].map(sign=>stroke(vessel(smooth([[26,-22],[50,-40],[58,-24],[35,5]].map(([u,v])=>[u*sign,v]),6)),4)),
      stroke(vessel([[-33,-36],[-7,-44],[-7,-52],[7,-52],[7,-44],[33,-36],[24,-32],[24,-22],[41,-5],[35,16],[12,40],[25,46],[25,51],[-25,51],[-25,46],[-12,40],[-35,16],[-41,-5],[-24,-22],[-24,-32],[-33,-36]]),2.5,"#ddae55"),
      ...[[-31,-36],[-23,-28],[-36,-6],[-33,10],[-22,44]].map(([u,v])=>stroke(vessel([[u,v],[-u,v]]),2)),
      stroke(vessel(times(11,i=>[-32+6.4*i,i%2?8:-3])),2),word(265,519,"A son takes the urn.",17,true)),
    vignette("The Alexandrians’ name",child+" · "+thrones,"Caesar gives the Alexandrians’ name for the boy. Antony qualifies his paternity.",
      word(319,581,"Whose son is Caesarion?",29),
      word(410,848,"In Antony",21,true),word(410,868,"“reputed son”",21,true)),
    vignette("The fifth generation",descent,"The line descends through Germanicus. Claudius adopts the same child.",
      word(1231,462,"Two lines to Nero",22),word(884,643,"Five generations",21,true),word(884,668,"from Antony.",21,true)),
    vignette("The silver basin","Antony · L58794–58811","The elder Antony gives a friend a basin because he has no money to lend. Its shape is imagined.",
      stroke(smooth([[1123,160],[1138,183],[1178,194],[1218,183],[1233,160]],6),2,"#bbbfc3"),
      stroke(ring(1178,160,55,11,44),2,"#e8ebea"),stroke(ring(1178,160,47,6,40)),
      stroke([[1160,192],[1152,198],[1204,198],[1196,192]],2,"#bbbfc3"),
      word(1203,219,"Silver for a friend",21,true)),
  ];
  const route=(key,name,note,...steps)=>{
    const visits=steps.map(([id,label,locator,detail])=>({
      id:key+"/"+id,place:nodes.find(n=>n.id===id).name,label,...at(locator,detail,refsFor(locator)),
    }));
    return {name,note,visits,stops:visits.map(v=>v.place),refs:[...new Set(visits.flatMap(v=>v.refs))]};
  };
  const routes=[
    route("common","The common account","A son who can stand armed beside the king ends by forbidding his own men to accept his seal.",
      ["elder","The title travels",fathers+" · "+diadem,"In the usual account the king is Demetrius’s father. News of the victory at sea brings Antigonus a diadem. He sends another to his son and addresses him as king."],
      ["demetrius","A javelin in the audience room","Demetrius · L57033–57049, L57847–57856","Antigonus wants ambassadors to see that he trusts his armed son. Later he presents Demetrius to the army as his successor. Neither gesture depends on the narrator proving a blood tie."],
      ["son","An order to disregard orders",captivity,"The captive Demetrius tells his officers to ignore letters in his name, even sealed ones. He wants the cities kept for Antigonus. The heir offers himself in exchange for the prisoner."]),
    route("other","The other account","Begin with the king’s brother. The second account changes who fathered Demetrius. Follow what the king can still give and what his heir receives.",
      ["brother","An early death",fathers,"Some make this brother the father and put his death before the widow’s marriage to Antigonus. In the first account the uncle figures in the explanation of the boy’s name."],
      ["demetrius","A succession in doubt","Demetrius · L57877–57897 · "+rise,"The comparison speaks of inherited power. In battle, however, Demetrius pursues too far and elephants block his return. The old king dies waiting for him."],
      ["son","The last procession",urn,"After three years of captivity Demetrius dies. Antigonus receives the golden urn at sea. At Corinth the oars keep time with a flute and the spectators see the heir weeping. The remains go on to Demetrias."]),
    route("descent","Five generations","Count from Antony through the daughter whom the text calls Antonia. The surname of her son resurfaces in the adopted name of her great-grandson.",
      ["antony","Power and birth",rise,"The comparison asks what Antony’s father could have left him. Little military reputation passes to Antony, yet he wins a share of Caesar’s power."],
      ["antonia","The named daughter",descent,"At the end of the Life one sister is identified through her husband. The second receives a name and praise for her judgment before Plutarch traces her children."],
      ["germanicus","One line continues",descent,"Of Drusus’s two sons it is Germanicus whose children the narrator now counts. Caius’s reign ends violently, but his sister Agrippina has a son."],
      ["agrippina","A birth before a marriage",descent,"The order matters. Agrippina first bears Lucius Domitius to Ahenobarbus. Only then does the narrative give her to Claudius."],
      ["nero","An emperor in living memory",descent,"Nero’s murder of his mother closes the descent. Plutarch counts him fifth from Antony and judges that his conduct nearly ruined the empire."]),
    route("adoption","The adopted son","The second path from Antonia to Nero runs through her other son. One marriage joins two generations of the same family.",
      ["antonia","Two brothers",descent,"The genealogy opens two possible ways forward by naming Germanicus and Claudius side by side. Here follow the future emperor Claudius."],
      ["drusus","A stepfather",descent,"Drusus enters the list as Livia’s son and Caesar’s stepson. The description already makes room for a family tie distinct from descent."],
      ["claudius","A niece and her child",descent,"Agrippina is his brother’s daughter. Their marriage puts Claudius in a position to adopt her son."],
      ["nero","Two names for one boy",descent,"The child introduced as Lucius Domitius reappears as Nero Germanicus. The new name comes from Claudius, while the count of five still goes through Agrippina."]),
    route("asia","Stratonice in Upper Asia","A marriage secures an alliance, then a second marriage brings a kingdom. A promise of release later turns on this couple.",
      ["phila","An advantageous match",phila,"Phila’s earlier marriage to Craterus gives her standing with the Macedonians. Antigonus uses her family ties to argue for the match with his son."],
      ["princess","The daughter sails","Demetrius · L57952–57962, L57976–57985","Seleucus wants an alliance to match those of Lysimachus. Demetrius sets sail with his daughter and Seleucus eventually takes Stratonice to Antioch."],
      ["seleucus","A father hears the diagnosis","Demetrius · L58189–58210, L58227–58248","The physician observes the sick prince’s response to Stratonice. Confronted with the discovery, Seleucus makes a public arrangement for the couple to share rule."],
      ["antiochus","Intercession deferred",captivity+" · Demetrius · L58748–58755","Seleucus holds out the prospect of freeing Demetrius when the couple arrive. Delay outlasts the prisoner. Plutarch records both criticism of Seleucus and his grief."]),
    route("alliance","A marriage between rivals","Read Caesar’s political bargain alongside the domestic catastrophe related in Pompey.",
      ["cornelia","The funeral speech",julia,"Caesar’s public praise of a young wife wins sympathy. Soon the narrator brings back Cornelia as the mother of the daughter whom Caesar gives to Pompey."],
      ["julia","The broken engagement","Caesar · L44997–45007","Already promised to Servilius, Julia is betrothed anew. Cato protests at the use of marriages to distribute public offices."],
      ["pompey","Support in the forum","Caesar · L45012–45017","Pompey backs the laws and secures Caesar’s command. The biographer makes the political return on the marriage immediate."],
      ["girl","A grave in the field of Mars",infant+" · "+alba,"The daughter lives only days. Pompey had planned to bury Julia near Alba. The people take her body to the field of Mars, moved, Plutarch suggests in Pompey, by pity for Julia herself."]),
    route("namesake","Which Caesar?","Compare the wording of the two Lives and keep the dictator apart from the later victor who decides the boy’s fate.",
      ["caesar","A son in the departure notice",child,"The dictator leaves Egypt for Syria. In telling what follows for the queen, Caesar identifies him directly as father."],
      ["cleopatra","A place beside the queen",thrones,"In Antony, the proclamation gives Caesarion a share with his mother. Here the text calls him the reputed son of the earlier Caesar."],
      ["caesarion","An invitation to turn back",tutors,"His mother sends him away with treasure. His tutor Rhodon persuades him to return with the promise of a crown. Plutarch reports a warning against too many Caesars. The boy dies after Cleopatra."]),
    route("fulvia","The sons of Fulvia","The terms of the peace leave Fulvia bearing the blame. Octavia later takes responsibility for her children.",
      ["fulvia","A death at Sicyon",fulvia,"Fulvia falls ill on the way to meet Antony. Once she is dead he can shift blame for the fighting onto her, and friends of both leaders urge a settlement."],
      ["antyllus","A tutor’s betrayal",gowns+" · "+tutors,"At Alexandria Antony celebrates his eldest son’s coming of age. Theodorus later betrays his pupil and steals the jewel at his neck."],
      ["octavia","The children who survive","Antony · L60472–60481, L61444–61451","Even before the final defeat, Octavia looks after Fulvia’s children in Rome. She subsequently raises the survivors of all three households together."],
      ["young-antony","Another marriage",heirs,"When Octavia releases Agrippa from his marriage to her daughter, she gives the young woman to Fulvia’s surviving son. The narrator ranks him high in Caesar’s favour."]),
    route("alexandria","The children of Alexandria","What does acknowledging a child mean at court? The twins receive names, two sons receive territories and the daughter survives the dynasty.",
      ["antony","Names for the twins",twins,"Roman critics resent his acknowledgement of the twins. Antony answers by defending the foundation of royal lines across the world."],
      ["cleopatra","Seats of unequal height",thrones,"Above the crowd stand two thrones of gold on a silver platform. The children sit lower down while Antony distributes realms."],
      ["alexander","An unconquered possession",thrones,"The boy wears a Median tiara. One part of his grant can take effect only in the future, after the conquest of Parthia."],
      ["ptolemy","A different costume",thrones,"The other prince’s cap evokes Alexander’s successors. Plutarch has the princes salute their parents before different guards receive them."],
      ["moon","A marriage after defeat",twins+" · "+heirs,"The girl called Moon in the naming scene reappears as the daughter who marries Juba. The family list puts this survival in the care of Octavia."]),
  ];
  return {id:companion+"-kin",name:"What does a son inherit?",sources,
    note:"Follow the rival father lines down to the same urn. At the foot of the sheet Cleopatra joins the Roman households. All seven of Antony’s children appear, but only one of his daughters leads to the two paths to Nero.",
    geography:{chart:"genealogy",cartouche:[700,49],nodes,edges,unions,vignettes,
      houses:[{id:"kings",name:"Demetrius",color:"#176365"},{id:"antony",name:"Antony",color:"#9f3c30"},{id:"caesar",name:"Caesar",color:"#5d5180"}]},
    books:books("Selected lines in Demetrius, Caesar, Pompey and Antony. The routes follow episodes as well as descent. L counts lines in Clough, including the Gutenberg header. Perrin supplies a second English rendering. The Macedonian panel follows Phila’s children. The other sons occur in Demetrius’s note. The comparison judges how power was acquired. It cannot decide the disputed fatherhood. Broken lines distinguish the reported fathers, the attribution of Caesarion and Claudius’s adoption of Nero. The link from Antony to Cleopatra marks their partnership. Vertical spacing between households carries no measure of time.",routes,sources)};
}
// Natural Earth, ne_10m_land.geojson, v5.1.2. Reproduce these rings with
// kit/map.trace(file,[22.15,37.24,24.16,38.82],{reach:.003,islands:.00029}).land.
// Keep the small crop here so generation needs no downloads.
const coast = [
  [
    [22.73,38.82], [22.77,38.78], [22.79,38.78], [22.82,38.79], [22.83,38.79], [22.86,38.77], [22.87,38.76],
    [22.89,38.77], [22.91,38.78], [22.95,38.76], [23.02,38.75], [23.04,38.75], [23.06,38.73], [23.09,38.65],
    [23.1,38.64], [23.12,38.64], [23.16,38.65], [23.18,38.65], [23.2,38.67], [23.17,38.68], [23.19,38.69],
    [23.2,38.68], [23.25,38.66], [23.31,38.65], [23.33,38.63], [23.34,38.62], [23.33,38.6], [23.29,38.58],
    [23.29,38.56], [23.3,38.57], [23.31,38.57], [23.34,38.55], [23.38,38.54], [23.38,38.53], [23.34,38.52],
    [23.33,38.51], [23.33,38.5], [23.42,38.5], [23.52,38.49], [23.54,38.51], [23.57,38.5], [23.6,38.47],
    [23.57,38.46], [23.57,38.45], [23.6,38.45], [23.6,38.44], [23.59,38.43], [23.63,38.41], [23.67,38.36],
    [23.71,38.34], [23.78,38.34], [23.91,38.3], [23.95,38.29], [23.99,38.25], [24.04,38.22], [24.05,38.21],
    [24.07,38.2], [24.07,38.2], [24.07,38.17], [24.08,38.17], [24.07,38.16], [24.06,38.16], [24.06,38.13],
    [24.05,38.15], [24.04,38.14], [23.99,38.12], [23.99,38.1], [24.01,38.04], [24.03,38.01], [24.01,37.97],
    [24.02,37.94], [24.01,37.93], [24.03,37.92], [24.04,37.92], [24.05,37.91], [24.04,37.9], [24.01,37.89],
    [24.03,37.88], [24.05,37.88], [24.05,37.87], [24.07,37.86], [24.06,37.85], [24.07,37.84], [24.06,37.83],
    [24.05,37.82], [24.08,37.81], [24.08,37.8], [24.09,37.79], [24.08,37.75], [24.06,37.73], [24.07,37.73],
    [24.07,37.72], [24.06,37.72], [24.06,37.71], [24.07,37.71], [24.07,37.7], [24.06,37.71], [24.06,37.7],
    [24.07,37.69], [24.03,37.65], [23.98,37.67], [23.95,37.68], [23.94,37.69], [23.94,37.73], [23.92,37.72],
    [23.91,37.74], [23.9,37.78], [23.89,37.77], [23.88,37.79], [23.87,37.81], [23.85,37.82], [23.83,37.82],
    [23.82,37.83], [23.81,37.83], [23.81,37.81], [23.79,37.81], [23.78,37.8], [23.78,37.81], [23.76,37.82],
    [23.77,37.83], [23.77,37.84], [23.74,37.86], [23.74,37.88], [23.7,37.93], [23.7,37.94], [23.68,37.95],
    [23.63,37.93], [23.63,37.94], [23.64,37.95], [23.64,37.95], [23.63,37.95], [23.61,37.96], [23.56,37.97],
    [23.55,37.98], [23.59,38.01], [23.6,38.02], [23.59,38.04], [23.58,38.05], [23.52,38.04], [23.49,38.03],
    [23.45,38.02], [23.41,37.99], [23.4,37.99], [23.43,37.98], [23.41,37.97], [23.33,37.98], [23.23,37.97],
    [23.19,37.96], [23.14,37.93], [23.09,37.91], [23.05,37.93], [23.04,37.92], [23.02,37.93], [23.01,37.9],
    [23,37.88], [23,37.86], [23.01,37.85], [23.03,37.85], [23.05,37.84], [23.07,37.84], [23.1,37.84], [23.11,37.85],
    [23.15,37.83], [23.18,37.81], [23.18,37.79], [23.18,37.77], [23.13,37.76], [23.12,37.74], [23.15,37.73],
    [23.18,37.72], [23.16,37.68], [23.18,37.64], [23.16,37.64], [23.17,37.61], [23.19,37.61], [23.23,37.58],
    [23.24,37.59], [23.27,37.56], [23.32,37.54], [23.34,37.54], [23.36,37.55], [23.36,37.57], [23.34,37.6],
    [23.31,37.61], [23.31,37.62], [23.35,37.63], [23.4,37.64], [23.41,37.63], [23.4,37.6], [23.39,37.57],
    [23.37,37.56], [23.4,37.54], [23.42,37.54], [23.42,37.53], [23.4,37.52], [23.4,37.51], [23.44,37.51],
    [23.48,37.49], [23.53,37.46], [23.52,37.45], [23.53,37.44], [23.45,37.41], [23.31,37.41], [23.31,37.4],
    [23.26,37.4], [23.26,37.39], [23.23,37.38], [23.23,37.37], [23.24,37.37], [23.26,37.37], [23.25,37.36],
    [23.28,37.35], [23.26,37.34], [23.19,37.34], [23.19,37.33], [23.2,37.3], [23.18,37.3], [23.16,37.3],
    [23.14,37.31], [23.14,37.32], [23.16,37.32], [23.16,37.32], [23.12,37.32], [23.11,37.34], [23.13,37.33],
    [23.12,37.35], [23.1,37.36], [23.09,37.35], [23.07,37.36], [23.07,37.4], [23.09,37.39], [23.11,37.4],
    [23.11,37.43], [23.14,37.41], [23.13,37.45], [23.1,37.46], [23.06,37.45], [23.05,37.46], [23.06,37.47],
    [23.05,37.49], [23.01,37.47], [23,37.46], [22.99,37.5], [22.98,37.51], [22.96,37.52], [22.94,37.52],
    [22.94,37.54], [22.92,37.54], [22.9,37.54], [22.91,37.54], [22.92,37.53], [22.9,37.53], [22.89,37.53],
    [22.85,37.51], [22.82,37.54], [22.83,37.55], [22.8,37.56], [22.8,37.57], [22.8,37.58], [22.78,37.6],
    [22.74,37.58], [22.73,37.57], [22.72,37.54], [22.74,37.52], [22.73,37.49], [22.75,37.47], [22.75,37.44],
    [22.76,37.43], [22.76,37.4], [22.82,37.34], [22.81,37.33], [22.83,37.33], [22.83,37.32], [22.82,37.32],
    [22.82,37.32], [22.83,37.31], [22.85,37.27], [22.87,37.24], [22.15,37.24], [22.15,38.23], [22.16,38.21],
    [22.21,38.2], [22.22,38.19], [22.26,38.19], [22.31,38.17], [22.33,38.18], [22.36,38.16], [22.41,38.14],
    [22.43,38.14], [22.51,38.13], [22.62,38.08], [22.68,38.07], [22.78,38], [22.8,37.98], [22.82,37.97],
    [22.87,37.94], [22.88,37.94], [22.92,37.95], [22.95,37.95], [22.97,37.97], [22.98,37.98], [22.95,38],
    [22.92,38.01], [22.9,38.03], [22.88,38.03], [22.89,38.03], [22.85,38.04], [22.89,38.05], [22.91,38.06],
    [22.94,38.08], [22.97,38.08], [23.02,38.07], [23.04,38.07], [23.07,38.06], [23.17,38.08], [23.19,38.09],
    [23.22,38.1], [23.21,38.12], [23.19,38.13], [23.18,38.13], [23.18,38.14], [23.22,38.15], [23.22,38.16],
    [23.13,38.17], [23.15,38.19], [23.12,38.21], [23.11,38.21], [23.08,38.19], [23.07,38.18], [23.03,38.19],
    [23.03,38.19], [23.05,38.19], [23.03,38.22], [22.95,38.23], [22.93,38.22], [22.92,38.21], [22.95,38.21],
    [22.96,38.2], [22.97,38.19], [22.92,38.2], [22.91,38.19], [22.9,38.24], [22.89,38.24], [22.88,38.23],
    [22.87,38.24], [22.82,38.23], [22.81,38.23], [22.76,38.25], [22.8,38.28], [22.74,38.3], [22.72,38.31],
    [22.7,38.32], [22.68,38.34], [22.68,38.36], [22.67,38.38], [22.65,38.39], [22.63,38.37], [22.64,38.37],
    [22.65,38.36], [22.64,38.36], [22.61,38.36], [22.59,38.34], [22.59,38.33], [22.61,38.32], [22.61,38.32],
    [22.6,38.31], [22.6,38.3], [22.59,38.29], [22.58,38.29], [22.56,38.29], [22.55,38.3], [22.53,38.33],
    [22.54,38.34], [22.53,38.36], [22.48,38.41], [22.47,38.42], [22.4,38.45], [22.41,38.42], [22.37,38.39],
    [22.39,38.38], [22.39,38.39], [22.4,38.38], [22.4,38.37], [22.38,38.36], [22.39,38.35], [22.38,38.34],
    [22.32,38.35], [22.28,38.35], [22.27,38.36], [22.22,38.36], [22.21,38.35], [22.2,38.34], [22.19,38.32],
    [22.17,38.35], [22.15,38.35], [22.15,38.82]
  ],
  [
    [24.16,38.23], [24.14,38.23], [24.15,38.21], [24.13,38.22], [24.13,38.24], [24.16,38.27], [24.16,38.27],
    [24.15,38.28], [24.15,38.28], [24.13,38.27], [24.13,38.26], [24.11,38.26], [24.11,38.28], [24.1,38.28],
    [24.12,38.31], [24.08,38.33], [24.03,38.33], [24.06,38.34], [24.07,38.35], [24.06,38.36], [24.06,38.38],
    [24.04,38.4], [24.04,38.4], [23.98,38.4], [23.91,38.39], [23.84,38.41], [23.79,38.4], [23.71,38.41],
    [23.66,38.4], [23.65,38.41], [23.64,38.42], [23.61,38.46], [23.61,38.45], [23.59,38.45], [23.64,38.5],
    [23.63,38.51], [23.63,38.52], [23.64,38.52], [23.64,38.53], [23.6,38.57], [23.54,38.58], [23.51,38.6],
    [23.5,38.63], [23.45,38.66], [23.45,38.68], [23.38,38.71], [23.35,38.73], [23.34,38.74], [23.32,38.76],
    [23.22,38.82], [23.53,38.82], [23.57,38.79], [23.59,38.79], [23.59,38.77], [23.61,38.78], [23.62,38.77],
    [23.66,38.76], [23.67,38.76], [23.68,38.76], [23.7,38.77], [23.72,38.76], [23.74,38.75], [23.75,38.72],
    [23.81,38.69], [23.86,38.68], [23.91,38.68], [23.95,38.67], [23.97,38.67], [23.98,38.69], [24.01,38.68],
    [24.07,38.68], [24.16,38.65], [24.13,38.64], [24.13,38.64], [24.12,38.61], [24.13,38.6], [24.16,38.58]
  ],
  [
    [23.59,37.37], [23.57,37.36], [23.55,37.35], [23.52,37.35], [23.51,37.35], [23.51,37.33], [23.5,37.32],
    [23.45,37.32], [23.4,37.3], [23.37,37.3], [23.37,37.31], [23.46,37.36], [23.49,37.36], [23.53,37.36],
    [23.55,37.37]
  ],
  [
    [23.55,37.77], [23.56,37.77], [23.54,37.75], [23.55,37.73], [23.53,37.73], [23.53,37.69], [23.48,37.68],
    [23.48,37.68], [23.46,37.69], [23.46,37.7], [23.47,37.71], [23.47,37.71], [23.46,37.72], [23.43,37.73],
    [23.43,37.75], [23.43,37.77]
  ],
  [
    [23.13,37.29], [23.15,37.28], [23.16,37.26], [23.16,37.24], [23.15,37.24], [23.13,37.24], [23.09,37.27],
    [23.11,37.29]
  ],
  [
    [23.48,37.56], [23.48,37.56], [23.5,37.53], [23.53,37.53], [23.53,37.52], [23.51,37.51], [23.48,37.51],
    [23.46,37.51], [23.44,37.52], [23.44,37.53], [23.46,37.53], [23.48,37.54]
  ],
  [
    [23.41,37.9], [23.4,37.91], [23.42,37.93], [23.44,37.94], [23.47,37.93], [23.49,37.96], [23.5,37.97],
    [23.49,37.97], [23.46,37.95], [23.42,37.96], [23.46,37.97], [23.43,37.99], [23.45,37.99], [23.47,37.98],
    [23.47,37.99], [23.47,37.99], [23.5,38], [23.53,37.99], [23.54,37.99], [23.53,37.98], [23.53,37.97],
    [23.55,37.96], [23.55,37.95], [23.57,37.95], [23.54,37.94], [23.54,37.93], [23.52,37.91], [23.52,37.9],
    [23.5,37.91], [23.48,37.89], [23.47,37.88]
  ],
  [[23.94,37.47], [23.94,37.46], [23.93,37.46], [23.92,37.48], [23.9,37.49], [23.9,37.49], [23.92,37.49]],
  [[23.95,37.66], [23.96,37.65], [23.96,37.64], [23.95,37.64], [23.94,37.65], [23.94,37.66]],
  [
    [24.14,37.75], [24.15,37.73], [24.15,37.72], [24.14,37.71], [24.13,37.69], [24.11,37.65], [24.1,37.65],
    [24.1,37.66], [24.13,37.74]
  ]
];

// Natural Earth's 1:10m rivers layer is empty here. The Boeotian Cephisus
// follows J. Becker's modern OSM location for Pleiades 540700 (2022-08-09).
// From pleiades-locations-latest.csv, join the ordered MultiLineString parts,
// kit/map.simplify(coordinates.flat(), .003), then round to .001 degrees.
const cephisus = [
  [22.580,38.673], [22.598,38.674], [22.630,38.660], [22.648,38.629], [22.687,38.629],
  [22.713,38.617], [22.746,38.586], [22.771,38.588], [22.790,38.583], [22.810,38.564],
  [22.802,38.554], [22.811,38.537], [22.831,38.520], [22.860,38.515], [22.891,38.495],
  [22.957,38.489], [22.951,38.473], [22.952,38.449], [22.974,38.425], [23.005,38.414],
  [23.001,38.408], [23.004,38.396], [23.012,38.391], [23.021,38.393], [23.040,38.385],
  [23.058,38.388], [23.069,38.382], [23.088,38.383], [23.203,38.443], [23.245,38.432],
];

// Short axes through selected local highs, sampled from Mapzen Terrain Tiles
// on AWS (Terrarium z9, x287–290 y196–198, 2026-12-17). Leave room for the
// two journeys, their captions and the compass. These are illustrative spines.
const ridges = [
  [[22.309,38.470],[22.312,38.506],[22.320,38.648]],
  [[22.408,38.599],[22.468,38.590],[22.576,38.566],[22.625,38.551],[22.628,38.521]],
  [[22.803,38.401],[22.847,38.338],[22.880,38.300]],
  [[22.974,38.317],[23.015,38.321],[23.070,38.300]],
  [[23.248,38.183],[23.303,38.192],[23.421,38.203]],
  [[23.622,38.170],[23.685,38.170],[23.729,38.190]],
  [[22.315,38.056],[22.419,38.041],[22.460,38.034]],
  [[22.331,37.993],[22.397,37.939],[22.468,37.926],[22.526,37.950],[22.611,37.967]],
  [[22.364,37.841],[22.413,37.772],[22.400,37.713]],
];
const hills = [
  [[23.622,38.695],[23.666,38.689],[23.743,38.663]],
  [[22.968,38.607],[23.001,38.599],[23.029,38.566]],
  [[23.301,38.110],[23.336,38.110],[23.356,38.092]],
  [[23.042,38.023],[23.133,38.021],[23.191,38.004]],
  [[23.803,37.889],[23.806,37.902],[23.822,37.950]],
  [[23.866,38.069],[23.883,38.082],[23.930,38.064]],
  [[22.930,37.748],[23.007,37.748]],
  [[22.946,37.696],[22.977,37.715],[23.045,37.715]],
  [[23.114,37.482],[23.218,37.478],[23.292,37.480]],
];

// Three references to the same city at three moments of the reading.
// The tent and the speaker occupy separate scenes, on no geographic scale.
function memory() {
  const wine="#a54739", ochre="#cb9445", teal="#246463";
  const dress="robe", scale=5.4;
  const figure=(x,y,pose,tint,flip=false)=>person(x,y,{scale,dress,pose,tint,flip});
  const ground=y=>line([[1001,y],[1084,y-2],[1165,y],[1280,y-2],[1330,y]],1.8);
  // Paired ears of grain divide the three memories.
  const rule=y=>group(
    shape([[1169,y-6],[1175,y],[1169,y+6],[1163,y]],"metal",wine),
    ...[-1,1].map(side=>{
      const at=(x,dy=0)=>[1169+side*x,y+dy];
      return group(
        line([at(13),at(193)],1.3),
        ...times(6,i=>[-1,1].map(dir=>{
          const x=14+i*10, h=dir*(6+i*.6);
          return shape([at(x),at(x+4,h*.8),at(x+15,h),at(x+10,h*.28)],"interior",ochre);
        })),
        shape([at(185),at(190,-4),at(197),at(190,4)],"metal",wine),
      );
    }),
  );
  const load=(x,y)=>sack(x,y,{scale:4.6,tint:"#d8b377",turn:-15});
  return group(
    // The outer frame masks the sea. The inset takes each style’s paper colour.
    shape(box(939,0,461,960),"cutaway"),
    shape(box(949,13,438,934),"interior"),
    // The sword and the grain belong to the captions on the map.
    shape([[181,592],[271,593],[299,601],[271,609],[181,610]],"metal","#dcdcd4"),
    line([[182,601],[286,601]],1.5),
    shape(box(129,595,50,12),"roof","#98532d"),
    shape(ring(129,601,10,10),"metal",ochre),
    shape([[172,577],[183,581],[185,621],[172,625]],"metal",ochre),
    ...times(4,i=>line([[142+7*i,595],[146+7*i,607]],1.2)),
    ...[0,1].map(i=>sack(646+25*i,325,{scale:4.7,tint:"#d8b377",turn:i?13:-13})),
    oak(1125,260,{scale:3.5,kind:"oak",seed:8}),
    line([[1125,258],[1125,206],[1114,186],[1093,178]],2.6),
    line([[1125,207],[1145,184],[1154,158]],2.5),
    line([[1145,184],[1165,178]],1.8),
    ...[[1093,178],[1114,186],[1165,178],[1154,158]].map(([x,y])=>
      shape([[x+2,y+2],[x-8,y-1],[x-12,y-8],[x-4,y-7]],"interior","#c7be71")),
    tent(1223,262,{scale:4.4,w:34,h:17,stripe:wine}),
    ground(263),rule(332),
    figure(1061,518,"point",teal),
    ...times(3,i=>shape(box(1004+i*8,540-i*9,112-i*16,9),"masonry","#d7c49d")),
    ...[0,1,2,3].map(i=>figure(1164+i*44,548,i%2?"stand":"hold",[ochre,teal,wine,"#6b6787"][i],true)),
    ground(550),rule(620),
    load(1039,777),figure(1050,837,"carry",teal),
    figure(1125,837,"bow",wine),load(1157,837),load(1200,837),
    figure(1284,837,"point",ochre,true),ground(839),
  );
}

function land() {
  const p=flat([0,0,939,960],[22.28,37.32,24.02,38.73]);
  // Extra representative points from the Pleiades places dump. Antikyra
  // 540642 is the port in Phocis. The text specifies only a shore nearby.
  const point=name=>{
    const row=plate.places.find(r=>r[0]===name);
    return [plate.sources[row[3]-1][1].split("/").at(-1),row[4],row[5]];
  };
  const pins=[
    ["Troezen", [0,38], "city", ...point("Troizen")],
    ["Epidaurus", [-18,2], "city", 570228,23.16015635,37.6334625],
    ["Isthmus", [0,-20], "city", 570317,22.987778,37.941389],
    ["Crommyon", [0,35], "city", 570386,23.116657,37.95001],
    ["Eleusis", [0,-26], "city", 579920,23.537401,38.041101],
    ["Athens", [16,4], "city", ...point("Athenae")],
    ["Chaeronea", [-12,18], "city", ...point("Chaeronea")],
    ["Anticyra", [-20,2], "port", 540642,22.626059,38.375439],
    ["Corinth", [-11, 13], "city", 570182,22.8786143909,37.9056416435],
    ["Sicyon", [-11, -8], "city", 570668,22.7121933108,37.9838192179],
    ["Delphi", [-10, 5], "city", 540726,22.501169,38.482289],
    ["Elatea", [12, 1], "city", 540755,22.7799868711,38.6456333129],
    ["Orchomenus", [12, 9], "city", 540987,22.974702,38.493319],
    ["Parapotamioi", [-14, -3], "city", 541011,22.817862,38.551148],
    ["Thebes", [11, 3], "city", 541138,23.3176534333,38.3199488333],
    ["Plataea", [12, 3], "city", 541063,23.27353775,38.2210753],
    ["Tegyrae", [9, -12], "city", 541126,23.050541,38.512977],
    ["Leuctra", [-10, -1], "city", 540913,23.1821091,38.2544053],
    ["Thriasian plain", [15, 15], "city", 580122,23.625,38.125],
    ["Piraeus", [21, 15], "port", 580062,23.644609,37.937222],
    ["Aegina", [15, 8], "city", 579844,23.4893020837,37.7345625132],
    ["Salamis", [-12, 18], "city", 580101,23.4843388039,37.9426651222],
    ["Psyttalea", [12, 41], "city", 580094,23.5883896217,37.940890668],
    ["Calauria", [22, 21], "city", 570325,23.4762749275,37.5268946789],
    ["Megara", [-13, 2], "city", 570468,23.340163,37.985078],
  ];
  const anchors={}, settlements={}, refs={}, sources=[main];
  const controls=pins.map(([id,offset,kind,number,lon,lat])=>{
    const pt=anchors[id]=p.at(lon,lat);
    settlements[id]={at:pt,offset,kind,major:true};
    refs[id]=sources.push("https://pleiades.stoa.org/places/"+number)-1;
    return {id,lon,lat,at:pt};
  });
  const fit = fitProjection({kind:"equirectangular",controls,barAtLatitude:38,scale:{distance:20,units:"km"}});
  assert.ok(fit.maxResidual < 0.1 && !fit.inversions.length);
  const shore=sources.push("https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/")-1;
  const license=sources.push("https://creativecommons.org/licenses/by/3.0/")-1;
  const river=sources.push("https://pleiades.stoa.org/places/540700/osm-location-of-cephissus")-1;
  const osm=sources.push("https://www.openstreetmap.org/copyright")-1;
  const relief=sources.push("https://registry.opendata.aws/terrain-tiles/")-1;
  const roads=[], cuts=[];
  const link=(id,label)=>[{hash:"#parallel-lives?item="+id,label}];
  const stop=(id,place,label,locator,note,links)=>({
    id,place,label,...at(locator,note,[0,refs[place]]),links,
  });
  const path=(from,to,...via)=>{
    cuts.push({from,to,directed:true,via,mode:"land"});
    // Show one track in a shared corridor. Each direction keeps its own
    // passage for a reader following the events of a particular campaign.
    if (!["Chaeronea/Athens","Piraeus/Elatea","Corinth/Athens","Corinth/Sicyon","Athens/Piraeus",
      "Thebes/Athens","Chaeronea/Thebes"].includes(from+"/"+to))
      roads.push({kind:"road",points:[anchors[from],...via,anchors[to]]});
  };
  const youth=[
    stop("theseus/tokens","Troezen","A choice of roads","Theseus · L172–195, L237–245",
      "Aethra shows Theseus the stone. He takes the sword and shoes but refuses to sail. In the comparison Plutarch recalls that Theseus could have stayed here in safety.",link("agency","Choice and necessity")),
    stop("theseus/club","Epidaurus","The club","Theseus · L290–300",
      "Near Epidaurus, Periphetes bars the way. Theseus kills him and takes his club. The town stands for the neighbourhood."),
    stop("theseus/pines","Isthmus","The Bender of Pines","Theseus · L302–315",
      "As he approaches the Isthmus, Theseus kills Sinnis by his own method. The narrow crossing gives a bearing for the story."),
    stop("theseus/phaea","Crommyon","A sow or a woman?","Theseus · L323–332",
      "Theseus turns aside to seek the Crommyonian sow. An alternative makes Phaea a robber living at Crommyon. The town locates that account. The place of the fight is open."),
    stop("theseus/wrestling","Eleusis","Whose account?","Theseus · L332–357",
      "Megarian writers deny that Theseus killed Sciron on this first journey. His encounter with Sciron has no separate stop here. At Eleusis Theseus wrestles Cercyon."),
    stop("theseus/sword","Athens","A father recognises","Theseus · L367–390",
      "Theseus draws his sword as if to cut the meat. Aegeus recognises it, casts down the cup of poison and acknowledges his son.",link("tokens","The tokens at Troezen")),
  ];
  path("Troezen","Epidaurus",[532,811],[492,781],[467,759]);
  path("Epidaurus","Isthmus",[437,725],[415,694],[394,643],[379,607],[371,575]);
  path("Isthmus","Crommyon",[418,520]);
  path("Crommyon","Eleusis",[510,502],[570,487],[612,466],[652,457]);
  path("Eleusis","Athens",[680,455],[701,454],[719,468],[748,488]);
  const load=[
    stop("grain/measure","Chaeronea","The first load","Antony · L60929–60939",
      "Plutarch’s great-grandfather Nicarchus tells of the townspeople carrying corn on their shoulders. Men with whips hurry them along."),
    stop("grain/shore","Anticyra","The shore nearby","Antony · L60931–60939",
      "They make one delivery to the coast near Anticyra. Back at Chaeronea a second measure is ready when news of Antony’s defeat arrives. The officials flee.",link("news","The second load")),
  ];
  path("Chaeronea","Anticyra",[269,177],[240,215],[205,219]);
  const scenes=[
    ["oak","Alexander’s oak",195,"A local name","charge",
      "Alexander is said to have charged first. Plutarch remembers an oak near the Cephisus. People named it for the king because they said his tent stood beneath it."],
    ["oration","The funeral speech",485,"The bones come home","oration",
      "The Athenians choose Demosthenes to speak when the bones of the fallen come home. Chaeronea names the battlefield. The speech takes place among the Athenians."],
    ["corn","The second load",774,"Nicarchus remembers","news",
      "News of defeat at Actium reaches Chaeronea as the people lift a second load. Antony’s men flee. The people divide the grain. Plutarch learned this story from his great-grandfather."],
  ].map(([key,place,y,label,index,note])=>{
    const xy=anchors[key]=[1169,y];
    settlements[place]={at:xy,offset:[0,-103],kind:"illustrated",major:true};
    return {id:"memory/"+key,place,label,...at(cite(index),note,key==="oak"?[0,river,osm]:[0]),
      links:link(index,"The passage in its Life")};
  });
  const cut=(i,reason)=>cuts.push({from:scenes[i].place,to:scenes[i+1].place,directed:true,break:reason});
  cut(0,"Alexander L41929–41936 to Demosthenes L54721–54734. The next Life here recalls the fallen through a funeral speech.");
  cut(1,"Demosthenes L54721–54734 to Antony L60929–60940. A different war enters a family recollection.");
  // A gap is a gap in the Life, a change of campaign, or an unrecorded
  // crossing. A known endpoint alone cannot put a ship on either shore.
  const gap=(from,to,reason,traveller)=>cuts.push({from,to,directed:true,break:reason,...(traveller && {names:[traveller]})});
  const sail=(from,to,...via)=>{
    cuts.push({from,to,directed:true,mode:"sea",via});
    roads.push({kind:"sealane",points:[anchors[from],...via,anchors[to]]});
  };
  const episode=unit=>(id,place,label,span,note,links)=>{
    const text=section(unit);
    return stop(unit+"/"+id,place,label,heading(text)+" · L"+span,note,
      links || link("line-"+text.lines[0],"Open the Life of "+heading(text)));
  };
  const a=episode("alexander");
  const command=[
    a("band","Chaeronea","Who charged first?","41929–41938",
      "The Life credits Alexander with leading the charge against the Sacred Band only as a report. Plutarch can speak for the tree he remembers. The graves of Macedonians stand nearby.",link("charge","A charge and a local name")),
    a("timoclea","Thebes","A prisoner names her brother","42034–42055, L42065–42083",
      "Years later the army sacks Thebes. Timoclea, brought before Alexander after killing a Thracian officer, identifies herself through Theagenes, who died fighting Philip at Chaeronea. Alexander frees her and her children."),
    a("command","Isthmus","The Greek command","42106–42112",
      "The assembled Greeks name Alexander general for the war against Persia. Envoys and philosophers come to congratulate him. One man nearby makes no move to join the visitors."),
    a("sun","Corinth","Diogenes in the sun","42110–42123",
      "Alexander goes to find Diogenes in the suburb called Cranium. The favour the philosopher wants is an unobstructed share of sunlight. The city marks the neighbourhood of the encounter."),
    a("oracle","Delphi","An answer under pressure","42125–42135",
      "The priestess refuses consultation on a forbidden day. As Alexander tries to drag her to the temple she calls him invincible. He chooses to hear the remark as the oracle he came for."),
  ];
  gap("Chaeronea","Thebes","Alexander L41929–42041. Philip dies, Alexander takes power and a northern campaign intervenes before the rebellion at Thebes.","Alexander in Greece");
  path("Thebes","Isthmus",[568,299],[600,327],[635,367],[626,402],[580,433],[554,481],[477,501],[422,509]);
  path("Isthmus","Corinth",[369,546],[354,549],[337,555]);
  gap("Corinth","Delphi","Alexander L42110–42135. Plutarch takes Alexander to Delphi without specifying how he crossed or went around the gulf.");

  const envoy=episode("demosthenes");
  const alliance=[
    envoy("counsel","Athens","A motion in a silent assembly","54610–54620",
      "Philip has taken Phocis. In the silence Demosthenes proposes an alliance with Thebes. The Athenians send him and others to argue for it."),
    envoy("embassy","Thebes","Competing embassies","54618–54635",
      "Marsyas supplies the names of Philip’s envoys. Plutarch draws on Theopompus for the effect of Demosthenes’s words. The Thebans accept the danger of war."),
    envoy("shield","Chaeronea","The shield left behind","54673–54699, L54721–54725",
      "Plutarch praises the speaker’s courage in advising battle and condemns him for fleeing it. He credits Pytheas with the taunt about the good fortune proclaimed on the discarded shield."),
    envoy("bones","Athens","A public choice","54715–54731",
      "The bones of the dead return for burial. The Athenians choose the very man whose counsel led toward battle to deliver the funeral speech. Plutarch sees that choice as evidence against Theopompus.",link("oration","The funeral speech")),
  ];
  path("Athens","Thebes",[752,484],[713,462],[693,420],[666,395],[635,360],[609,317]);
  path("Thebes","Chaeronea",[532,267],[493,257],[462,249],[438,230],[398,218],[362,189],[319,176]);
  path("Chaeronea","Athens",[345,187],[376,212],[408,231],[473,251],[509,277],[562,303],[607,343],[635,371],[675,420],[695,455],[736,477]);

  const exile=[
    envoy("fine","Athens","The escape","54900–54919",
      "The court he proposed fines Demosthenes fifty talents. He escapes prison. The pursuers he fears turn out to be political enemies bringing money for the journey."),
    envoy("recall","Aegina","A ship sent by decree","54920–54928, L54961–54966",
      "Plutarch names both Aegina and Troezen as places of exile without giving their order. The Athenians send their ship to Aegina, where the homeward passage begins."),
    envoy("harbour","Piraeus","A welcome at the port","54964–54972",
      "Citizens, magistrates and priests come to meet him. Demetrius the Magnesian attributes to the returning exile a boast that his fellow citizens have recalled him entirely of their own accord."),
    envoy("second-flight","Athens","A second departure","54972–54993",
      "The city finds him a public task worth exactly the amount of his fine. The reprieve is brief. At news of the commanders’ approach he flees again and the people sentence him to death."),
    envoy("altar","Calauria","The last sanctuary","55006–55015, L55026–55067",
      "Archias finds him in Neptune’s temple. Demosthenes dies by the altar. Plutarch records several accounts of poison and Demochares’ dissenting view that the gods delivered his relative. The point represents the island."),
    envoy("statue","Athens","Honours after death","55071–55083",
      "The people set up a bronze statue and provide for the eldest of his family. Plutarch disputes the story that the dying man himself composed the inscription at Calauria."),
  ];
  gap("Athens","Aegina","Demosthenes L54900–54928. The text names two refuges and gives no sequence or port of embarkation for the flight.");
  sail("Aegina","Piraeus",[656,644],[670,610],[707,583],[728,560]);
  path("Piraeus","Athens",[750,529],[766,525]);
  gap("Athens","Calauria","Demosthenes L54987–55011. The fugitives disperse. The crossing in light vessels belongs to the pursuers.");
  gap("Calauria","Athens","Demosthenes L55060–55083. The narrative returns to Athens after his death. The statue is a civic honour.");

  const band=episode("pelopidas");
  const returners=[
    band("outlaw","Thebes","The citadel changes hands","17558–17581",
      "The Spartan garrison remains in the Cadmea after the officer responsible loses his post. Pelopidas is among the men who get away and are declared outlaws."),
    band("exiles","Athens","A precedent in reverse","17583–17609",
      "Despite pressure from Sparta, Athens shelters the exiles. Pelopidas points to Thrasybulus, who set out from Thebes to liberate Athens. He asks his companions to reverse that journey."),
    band("hounds","Thriasian plain","A party of hunters","17617–17632",
      "The plan leaves Pherenicus and others on the plain to protect the families if the attempt fails. Twelve go on disguised as hunters with dogs and poles. The point stands for the plain."),
    band("return","Thebes","The morning assembly","17761–17782",
      "Lights, noise and confusion keep the garrison inside the citadel. When the rest of the exiles arrive at daybreak the assembly greets the little party as liberators."),
    band("detour","Orchomenus","An approach cut short","17849–17862",
      "A report that the garrison has gone draws Pelopidas toward the city. News of reinforcements turns him back. Plutarch describes a passage constrained by mountains and the marshes of the Melas."),
    band("pass","Tegyrae","An opening in the line","17880–17903",
      "The retreating Thebans run into Spartans coming from Locris. Offered a lane of escape as the enemy gives ground, Pelopidas instead turns on the men still standing. The authorities disagree on Spartan company strength."),
    band("leuctra","Leuctra","A dispute over a dream","17976–18004, L18015–18035, L18045–18056",
      "Before a later battle, the leaders debate what a dream requires. The augur identifies a chestnut filly as the victim. Plutarch gives Pelopidas in command of the Sacred Band as much credit as Epaminondas for the victory."),
  ];
  path("Thebes","Athens",[590,309],[610,347],[642,376],[664,414],[677,438],[710,456],[751,479]);
  path("Athens","Thriasian plain",[782,484],[764,451],[741,435]);
  path("Thriasian plain","Thebes",[689,391],[656,381],[615,342],[600,321]);
  gap("Thebes","Orchomenus","Pelopidas L17780–17857. The recovery of Thebes precedes a series of operations. The account resumes on the approach to Orchomenus.","Pelopidas and the Sacred Band");
  path("Orchomenus","Tegyrae",[381,144],[395,139],[407,142]);
  gap("Tegyrae","Leuctra","Pelopidas L17900–17986. The Thebans return home. The Life digresses on the Sacred Band before resuming with a later campaign.");

  const runner=episode("aristides");
  const fire=[
    runner("ashes","Plataea","A condition before sacrifice","20371–20390",
      "After victory the Greeks award the prize to the Plataeans. Apollo requires that polluted fires be put out and new fire carried from Delphi before a sacrifice can be made."),
    runner("laurel","Delphi","A runner at the altar","20390–20395",
      "Euchidas volunteers. At Delphi he purifies himself, puts on a wreath of laurel and takes the fire from the altar. The road here sketches the round trip without assigning a path over the heights."),
    runner("delivery","Plataea","Before sunset","20393–20400",
      "Euchidas hands over the fire and collapses. He dies soon after. The claim of a journey out and back in a single day belongs to the account and the epitaph that Plutarch quotes."),
  ];
  const upland=[[500,312],[462,283],[427,264],[388,245],[326,210],[286,190],[241,168],[190,150],[147,157]];
  path("Plataea","Delphi",...upland);
  cuts.push({from:"Delphi",to:"Plataea",directed:true,mode:"land",via:upland.slice().reverse()});
  const straits=[
    runner("crossing","Aegina","A warning by night","19899–19908",
      "While the fleet’s commanders consider leaving Salamis, Aristides sails from Aegina through the enemy ships. His news will force the council to reckon with a passage already closed."),
    runner("rivals","Salamis","The rivals agree","19906–19930",
      "Aristides calls Themistocles out of his tent. The men agree to compete in saving Greece. When his silence in council is read as opposition, Aristides explains that he approves the advice."),
    runner("islet","Psyttalea","The small boats","19932–19947",
      "Aristides lands a picked force on the islet in the straits. His men take prisoners and watch for survivors of the sea battle. Plutarch transmits a report of sacrifice. A trophy marks the fighting."),
  ];
  sail("Aegina","Salamis",[678,646],[691,604],[696,565],[681,546]);
  sail("Salamis","Psyttalea",[677,542],[692,541]);

  const s=episode("sylla");
  const campaign=[
    s("engines","Piraeus","Engines before the harbour","28129–28139",
      "Sylla presses the siege with machines. Plutarch argues that the upper city was already close to starvation and time might have won it at much less cost."),
    s("famine","Athens","The living and the dead","28204–28216, L28251–28261",
      "In Plutarch’s picture of the famine people boil shoes while Aristion feasts. After the assault two exiles plead for the survivors. The date of the capture comes from Sylla’s own memoirs."),
    s("arsenal","Piraeus","A second capture","28272–28286",
      "The port falls after the upper city. Fire destroys Philo’s arsenal. Facing a shortage of supplies and an opponent willing to wait, Sylla takes his army into Boeotia."),
    s("camp","Elatea","The two forces meet","28292–28304",
      "Hortensius descends by night to join Sylla. The combined forces camp at Philoboeotus on the plain of Elatea. The town gives a bearing for the wooded height, whose precise spot is left open."),
    s("citadel","Parapotamioi","A race to the old citadel","28333–28352",
      "Sylla directs his men to the rocky site of a ruined city near the meeting of the Assus and Cephisus. They reach the height before the Brazen Shields. Archelaus turns toward Chaeronea."),
    s("guides","Chaeronea","Local guides","28352–28359, L28379–28400, L28474–28481",
      "The text names Gabinius as the officer sent to relieve the town. Juba names Ericius. The trophy on Thurium credits two townsmen, Homoloichus and Anaxidamus, who offered to guide men along a hidden path."),
    s("festival","Thebes","A stage near the well","28481–28487",
      "Sylla celebrates with performances by the well of Oedipus but calls judges from other cities. He sets aside half the Theban territory to compensate the gods whose treasures he has taken."),
    s("marsh","Orchomenus","What the mud preserves","28489–28519, L28527–28554",
      "A new invading force brings Sylla back from a march north. He rallies his men with a challenge to name the place where they deserted him. Plutarch says fragments of armour still turn up in the mud."),
  ];
  path("Athens","Piraeus",[761,522],[746,530]);
  path("Piraeus","Elatea",[732,517],[716,478],[707,455],[672,443],[623,400],[598,355],[571,309],[535,283],[484,260],[413,227],[370,198],[334,157],[307,116],[287,91]);
  path("Elatea","Parapotamioi",[286,78],[285,100]);
  path("Parapotamioi","Chaeronea",[296,137],[300,145]);
  path("Chaeronea","Thebes",[341,181],[383,208],[427,219],[483,246],[525,254]);
  gap("Thebes","Orchomenus","Sylla L28489–28508. A march toward Thessaly and a change of direction near Melitea intervene before the battle on the marshy plain.","Sylla in Boeotia");

  const king=episode("demetrius");
  const harbour=[
    king("herald","Piraeus","A herald from the ship","57178–57201",
      "Demetrius finds the entrances unguarded. His herald promises freedom and restoration of the old laws in the name of Antigonus. The listeners put down their shields and invite him ashore."),
    king("stilpo","Megara","A philosopher’s losses","57212–57239",
      "Demetrius sails to attack Megara. After a dangerous detour the city surrenders. Stilpo tells the conqueror that nobody has stolen his knowledge, then points out the disappearance of the city’s servants."),
    king("munychia","Piraeus","The fort above the port","57212–57215, L57241–57245",
      "Back from Megara, Demetrius assaults Munychia and has the defences pulled down. The harbour marks the district of the fortress. Plutarch does not specify how he made this return."),
    king("wheat","Athens","The promise of wheat","57241–57253",
      "Only after dealing with the garrison does he enter the upper city. With the constitution restored he announces gifts from his father, wheat and timber for a hundred galleys."),
  ];
  sail("Piraeus","Megara",[702,560],[684,583],[650,598],[617,586],[590,556],[584,530]);
  gap("Megara","Piraeus","Demetrius L57241–57245. The return leads to the assault on Munychia. The narrative supplies no mode of travel.");

  const citizen=episode("aratus");
  const keys=[
    citizen("banker","Sicyon","Gold at the banker’s","65884–65913",
      "Stolen gold brings Erginus to a banker who does business with Aratus. Talk reveals a low part of the citadel wall. Aratus quietly pledges his plate and his wife’s ornaments to finance the attempt."),
    citizen("theatre","Corinth","The keys of the gates","65962–65970, L66027–66058",
      "Mist helps conceal the approach. Later the moon makes the attackers look more numerous. At dawn reinforcements arrive from Sicyon. In the theatre the exhausted Aratus restores the city keys to the Corinthians."),
    citizen("academy","Athens","A report of death","66391–66415",
      "A letter announcing his death reaches Corinth while Aratus himself is there. Angry at the Athenians’ celebrations, he invades as far as the Academy. Later they ask the sick man for help and he comes in a litter."),
    citizen("horse","Corinth","A horse at the door","66600–66617",
      "Faced with hostile Corinthians, Aratus quiets them and walks out as if handing his horse to someone. Only when he nears the citadel does he mount and ride away."),
    citizen("flight","Sicyon","The pursuers fall behind","66615–66629",
      "Thirty soldiers follow Aratus. The Corinthians fail to catch him and give their city to Cleomenes, who values the escape of his opponent as a greater loss than the gain of Corinth."),
    citizen("burial","Delphi","An exception to the burial law","66969–66990",
      "Years later, after Aratus dies at Aegium beyond this map, the Sicyonians want to bury him within their walls. They consult Delphi about setting aside the ancient prohibition."),
    citizen("founder","Sicyon","The festival of the founder","66992–67007, L67035–67043",
      "The answer turns mourning into celebration. Dressed in white, the citizens bring the body from Aegium. At the Aratium they honour Aratus as founder and saviour. The Life closes by recalling descendants still living."),
  ];
  path("Sicyon","Corinth",[256,527],[280,545],[308,553]);
  path("Corinth","Athens",[361,555],[386,529],[420,513],[459,515],[514,495],[566,480],[605,467],[648,450],[694,451],[731,470]);
  gap("Athens","Corinth","Aratus L66410–66604. Political changes in the Achaean cities intervene before the hostile gathering in Corinth.");
  path("Corinth","Sicyon",[296,555],[269,542],[248,522]);
  gap("Sicyon","Delphi","Aratus L66617–66990. Years separate the escape and the mission to the oracle after Aratus dies at Aegium.");
  gap("Delphi","Sicyon","Aratus L66992–66998. The answer reaches Sicyon by an unspecified route. The funeral procession starts at Aegium.");
  const route=(name,note,visits,tint,extra=[])=>({name,note,visits,tint,major:true,
    stops:visits.map(v=>v.place),refs:[...new Set([...visits.flatMap(v=>v.refs),...extra])]});
  return {
    id:companion+"-land",name:"Three returns to Chaeronea",layout:"dense",anchors,sources,passages:cuts,
    note:"Three scenes at right connect a local landmark, a public speech and a family story. On the map Demosthenes goes to Thebes before the battle. Sylla fights a later war near the same town of Chaeronea. Follow one journey at a time. Gaps separate episodes or leave an uncertain crossing open.",
    geography:{chart:"land",cartouche:[215,781],compass:[851,107],climate:"none",panels:{x:[939]},scale:{...fit.scale,label:"20 km at 38° N"}},
    scene:memory(),land:{coast:shores(p,coast),rivers:streams(p,[cephisus]),
      ridges:streams(p,ridges),hills:streams(p,hills),roads},
    places:{settlements,titles:{
      "Boeotia":[625,226,-5,19,"polity"],
      "Attica":[849,375,6,19,"polity"],
      "Cephisus":[446,195,-16,18,"river"],
      "One delivery":[793,305,0,24,"chamber"],
      "News interrupts the next":[793,331,0,18,"warning"],
      "Gulf of Corinth":[186,359,8,20,"sea"],
      "The choice of Theseus":[211,663,0,23,"chamber"],
      "By land to Athens":[211,694,0,18,"warning"],
      "Saronic Gulf":[553,644,0,20,"sea"],
      "Chaeronea in three Lives":[1169,46,0,22,"polity"],
      "A tent under the tree":[1169,303,0,20,"chamber"],
      "Demosthenes · Athens":[1169,586,0,20,"chamber"],
      "Antony · Nicarchus remembers":[1169,881,0,20,"chamber"],
      "The townspeople keep the grain":[1169,912,0,17,"warning"],
    },regions:{"The land road":[240,361,697,595],"The first delivery":[10,16,732,399],"Three memories":[946,23,440,914],
      "The Sacred Band":[198,27,472,369],"The straits":[497,408,430,321],
      "Across the Isthmus":[100,346,725,324],"The last sanctuary":[417,462,499,468]}},
    books:books("Central Greece in nine Lives, with line numbers in Clough including the Gutenberg header. Natural Earth shores omit tiny Psyttalea. Pleiades contributors (CC BY 3.0) supply representative points. G. Reger and J. McK. Camp II cover Sicyon to Megara and Epidaurus to Calauria. J.S. Traill covers Attica, Aegina, Salamis and Psyttalea. J. Fossey and J. Morin cover Boeotia and Phocis. The modern Cephisus follows a simplified trace by J. Becker in Pleiades (© OpenStreetMap contributors, ODbL). High ground follows Mapzen Terrain Tiles (EU-funded Copernicus EU-DEM, USGS terrain data). Tracks and landings are schematic. Island points represent entire islands. The oak’s site and ancient marsh boundaries remain uncertain. The sword, sacks and margin scenes are imagined and outside the scale.",[
      route("Theseus","Theseus · L237–390. A land journey in a story Plutarch asks us to receive with indulgence. The bends sketch a route around the gulf.",youth,"#95422f",[shore,license,relief]),
      route("Three memories","Alexander, Demosthenes and Antony each bring Chaeronea to mind. Open the pictures in turn. No traveller connects them.",scenes,"#87611c"),
      route("The grain carriers","Antony · L60931–60939. The people of Chaeronea make one delivery. The port marks a shore nearby.",load,"#156061",[shore,license,river,osm,relief]),
      route("Alexander in Greece","From a reported charge to an oracle extracted by force. Timoclea’s answer takes Alexander back to the memory of his father’s battle.",command,"#862c43",[shore,license,relief]),
      route("The embassy and the dead","Follow the Athenian proposal to Thebes, then the outcome at Chaeronea. The last leg brings home the bones of the fallen.",alliance,"#7b3926",[license,relief]),
      route("Demosthenes in exile","A civic decree brings the orator home by ship. A death sentence follows his second flight. His death at Calauria leaves Athens with another decision.",exile,"#3a596f",[shore,license]),
      route("Pelopidas and the Sacred Band","The disguised return to Thebes and two later battles. Read the pass near Tegyrae against Plutarch’s account of the last stand at Chaeronea in Pelopidas L17938–17947.",returners,"#3e4f86",[license,relief]),
      route("Fire for Plataea","Aristides preserves a round trip and an epitaph. The return retraces the outward path by convention. The reported time and distance have not been used for the scale.",fire,"#904322",[license,relief]),
      route("Aristides in the straits","A night voyage to warn a political rival precedes an assault in small boats during the battle off Salamis.",straits,"#1b596b",[shore,license]),
      route("Sylla in Boeotia","From the siege of Athens to two battlefields. Notice how the narrator’s knowledge of his home town changes the scale of the account.",campaign,"#674173",[license,river,osm,relief]),
      route("Demetrius at the harbour","A proclamation aboard ship and another in the upper city enclose a siege and a detour. The off-map adventure toward Patrae belongs to Demetrius L57216–57226.",harbour,"#365f50",[shore,license]),
      route("Aratus and the keys","A gate opens at Corinth. Years later the same city turns on Aratus. At Sicyon another question of access outlives him when his neighbours ask to bury him within their walls.",keys,"#89482d",[license,relief]),
    ],sources),
  };
}
for (const [id,make] of [[companion,board],[companion+"-kin",kin],[companion+"-land",land]])
  if (!process.argv[2] || path.basename(process.argv[2]) === id) draw(make());
