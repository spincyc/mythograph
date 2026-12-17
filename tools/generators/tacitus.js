// node tools/generators/tacitus.js [data/tacitus[-VIEW]]
// Keep the paper, the procedural order and the benefit on separate marks.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { plateLimit, renderThumbSVG } = require("../build");
const { compile } = require("../data");
const { fitProjection } = require("../fit-projection");
const M = require("../kit/map");
const { arc, box, group, line, ring, shape, times, column, stairs, turned } = require("../kit/shapes");
const { person, crowd, chair } = require("../kit/figures");
const source = require("../../research/expansion-v5/tacitus.json");
const title = "Tacitus, Annals";
const common = { companion: "tacitus", title, author: "Tacitus", category: "Literary & historical", preview: [0,0,1400,960] };
const red = "#963730", teal = "#176364", gold = "#885b14", blue = "#314d72";
const roman = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI"];

// Each section has a locator. Existing dossier references link directly to
// the section. Additional passages share the source for their book.
function witness() {
  const sources = [];
  function ref(url) {
    if (!sources.includes(url)) sources.push(url);
    return sources.indexOf(url);
  }
  function cite(key, note) {
    const locators = [], refs = [];
    for (const k of key.split(" ")) {
      // Named anchors belong to the pinned dossier. Additional readings
      // use the same section numbering, with one witness per complete page.
      if (/^\d+\.\d+$/.test(k)) {
        const [book, section] = k.split(".");
        locators.push(roman[book]+"."+section);
        refs.push(ref(source.source.url+"/Book_"+book));
        continue;
      }
      const anchor = source.anchors.find(a => a.id === k);
      assert.ok(anchor,k);
      const [book, section] = anchor.section.slice(1).split(".");
      locators.push(roman[book] + "." + section);
      refs.push(ref(anchor.url));
    }
    return { locator: locators.join(", "), refs:[...new Set(refs)], note };
  }
  function books(limits,routes=[]) {
    if (!routes.length) return [{title,sources,limits,routes}];
    // The map may have additional sources for inscriptions and family ties.
    const used=[...new Set(routes.flatMap(r=>r.refs))];
    const local=v=>({...v,refs:v.refs.map(n=>used.indexOf(n))});
    return [{title,sources:used.map(i=>sources[i]),limits,
      routes:routes.map(r=>({...local(r),visits:r.visits?.map(local)}))}];
  }
  return { sources, ref, cite, books };
}

// Visits describe a particular passage even when a route revisits a person.
function reading(cite, places, id, name, time, tint, note, steps) {
  const visits = steps.map(([step, subject, key, label, detail]) => ({
    id:id+"/"+step, place:places[subject], label, ...cite(key,detail),
  }));
  return {name,time,tint,note,major:true,stops:visits.map(v=>v.place),
    refs:[...new Set(visits.flatMap(v=>v.refs))],visits};
}

const denial = "Libo denies the handwriting. Tacitus gives no finding that establishes who wrote the paper.";
const sale = "A Senate decree protects a master facing death from this use of evidence. Tiberius orders the sale of those enslaved by Libo one by one to a state agent so they can be questioned under torture. Tacitus gives no answers from them.";
const death = "Libo dies by his own hand at home. The prosecution continues in the Senate. Tiberius swears he would have intervened to save him.";
const reward = "The accusers divide Libo’s property. II.30 names Trio, Catus, Fonteius Agrippa and Caius Vibius among them. Tacitus gives no individual shares.";
const calendar = "Gallus Asinius, Papius Mutilus and Lucius Apronius move to make 13 September a festival. The date marks Libo’s death. It gives no date for the division of his property.";
const spain = "Against Piso, Fulcinius Trio raises old charges of intrigue and extortion in Spain. Tacitus says the outcome of this part alone could decide neither guilt nor acquittal in the greater matter.";
const poison = "Servaeus, Veranius and Vitellius allege that Piso poisoned Germanicus. The charge belongs to these speakers.";
const doubt = "Tacitus finds the case for poisoning weak. He distinguishes it from the attacks on Piso’s conduct that the defence cannot answer.";

function hearing() {
  const { sources, cite, books } = witness(), spec = [];
  const add = mark => spec.push(mark);
  const text = (x,y,text,size,style="label",tint="ink") => add({mark:"text",at:[x,y],text,style,size,tint});
  const rule = (x,y,to,tint="ink") => add({mark:"rule",points:[[x,y],[to,y]],tint,weight:1.25});
  function card(id, x, y, w, h, label, caption, key, note, extra = {}) {
    add({mark:"card",id,box:[x-w/2,y-h/2,w,h],title:label,text:caption,name:label,size:24,...cite(key,note),...extra});
  }
  function link(from,to,name,key,note,extra={}) {
    add({mark:"link",id:from+"-"+to,from,to,name,arrow:"end",weight:2.8,...cite(key,note),...extra});
  }
  text(914,84,"Who benefits from Libo’s prosecution?",40,"title","red");
  text(914,132,"One report reaches Tiberius. Trio takes the other to the consuls.",25,"caption");
  rule(502,162,1326,"red");

  text(250,220,"II.27–29 · The informants",17,"heading");
  const a = 137, b = 367;
  card("catus",a,305,188,78,"Firmius Catus","Encourages Libo","catus inform","Tacitus says Libo’s friend Catus encouraged him to consult astrologers and interpreters of dreams, then gathered people to testify.",{shape:"plain"});
  card("junius",b,305,188,78,"Junius","A second disclosure","inform","Libo has approached Junius about summoning the dead. Junius goes to Fulcinius Trio.",{shape:"plain"});
  card("flaccus",a,455,194,78,"Flaccus","An imperial confidant","inform","Flaccus Vescularius, closer to Tiberius than Catus is, carries the accusation to the emperor.",{tint:"teal"});
  card("trio",b,455,194,78,"Fulcinius Trio","Asks for an inquiry","inform charge","Trio takes Junius’s information to the consuls. Follow him down to the later prosecution of Piso and see where his part ends.",{tint:"blue"});
  card("emperor",a,615,194,86,"Tiberius","Declines an audience","inform hearing","Tiberius declines to meet Catus. In the Senate he reads out the charges and the accusers’ names.",{shape:"round",tint:"teal"});
  card("consuls",b,615,194,86,"The consuls","The Senate assembles","inform hearing","Trio asks the consuls for a Senate inquiry. Libo’s appeals from house to house fail. He reaches the doors in a litter and leans on his brother.",{shape:"round",tint:"blue"});
  link("catus","flaccus","The first report","inform","Catus first names the man and his supposed crime through Flaccus.",{tint:"teal"});
  link("flaccus","emperor","A messenger retained","inform","The emperor says Flaccus can go on bringing him information.",{tint:"teal"});
  link("junius","trio","Junius speaks","inform","Junius tells Trio about the approach Libo made to him.",{tint:"blue"});
  link("trio","consuls","Trio demands a hearing","inform","Trio goes straight to the consuls.",{tint:"blue"});

  // A folded corner and two open rings. No specimen of the disputed
  // handwriting survives in the passage.
  text(704,220,"II.30 · The hearing",17,"heading");
  add({mark:"shape",points:[[532,260],[829,260],[873,304],[873,531],[532,531],[532,260]],tint:"ink",fill:"paper",weight:2});
  add({mark:"rule",points:[[829,260],[829,304],[873,304]],tint:"ink",weight:2});
  card("paper",704,325,278,74,"Whose hand?","Names and mysterious marks","paper","The paper lists Caesars and senators. Beside the names are marks whose significance the prosecution treats as sinister. The outline here stands for the paper.",{size:33,shape:"plain"});
  rule(558,371,847);
  for (const [id,y,label,note] of [
    ["claim",417,"Vibius names Libo","Vibius offers to state the charges. The prosecutor attributes this writing to Libo."],
    ["denial",482,"Libo denies it",denial],
  ]) add({mark:"dot",id,at:[577,y],label,r:13,shape:"ring",tint:"red",size:25,...cite("paper",note)});
  card("sale",704,617,342,92,"Tiberius orders a sale","For questioning under torture","paper",sale,{size:23,tint:"ink"});
  text(704,698,"The hand remains in dispute.",23,"caption","red");

  text(1131,220,"II.31–32 · After Libo’s death",17,"heading");
  card("death",1131,290,386,76,"The case continues","Libo has died at home","posthumous",death,{size:28,shape:"plain"});
  // A pair of laurel sprays frames the people who profit. It represents
  // the rewards collectively and makes no claim about each accuser’s cut.
  for (const side of [-1,1]) {
    const stem = arc(1131,478,195*side,138,-56,83,18);
    add({mark:"rule",points:stem,tint:"gold",weight:2});
    for (let i=1;i<stem.length;i+=2) {
      const [x,y]=stem[i], [u,v]=stem[i-1];
      for (const d of [-1,1]) {
        const dx=(u-x)*1.4 + d*(v-y)*.64, dy=(v-y)*1.4 - d*(u-x)*.64;
        const p=(a,b)=>[Math.round(x+dx*a-dy*b),Math.round(y+dy*a+dx*b)];
        add({mark:"shape",points:[p(0,0),p(.4,.11),p(1,0),p(.5,-.1),p(0,0)],tint:"gold",fill:"gold",weight:1});
      }
    }
  }
  card("estate",1131,462,333,112,"The accusers\nshare Libo’s estate",undefined,"paper rewards",reward,{size:36,name:"The accusers’ reward",tint:"red",weight:3,shape:"round"});
  text(1131,553,"Trio · Catus",22);
  text(1131,582,"Agrippa · Vibius",22);
  link("death","estate","A posthumous reward","posthumous rewards","Proceedings outlive the defendant. The next section opens with the distribution of his wealth.",{tint:"red",weight:5});
  card("office",1017,675,218,74,"Praetorships","For senatorial accusers","rewards","Accusers of senatorial rank receive praetorships ahead of their turn.",{size:22,shape:"plain"});
  card("festival",1248,675,206,74,"13 September","A motion for a festival","rewards",calendar,{size:21,line:"dashed"});

  rule(48,743,473,"blue");
  rule(520,743,1350,"blue");
  add({mark:"key",at:[60,690],width:207,columns:2,size:16,items:[
    {shape:"ring",tint:"red",text:"Whose writing?"},
    {line:"solid",tint:"teal",arrow:true,text:"A report passed on"},
  ]});
  text(149,787,"III.13–14",18,"heading");
  text(149,819,"Piso’s trial",29);
  card("spain",440,798,276,72,"Trio on Spain","Intrigue and extortion","charge",spain,{size:25,tint:"blue"});
  link("trio","spain","Trio accuses again","inform charge","In the case against Piso, Trio speaks about Spain. The poisoning allegation has other speakers.",{onFocus:"trio",tint:"blue",line:"dashed",bend:"elbow",via:[[496,455],[496,756],[440,756]]});
  card("poison",809,798,344,72,"Poisoning alleged","Servaeus, Veranius and Vitellius","charge",poison,{size:25,line:"dashed"});
  card("doubt",1212,798,267,72,"Weak evidence","Tacitus on poisoning","defence",doubt,{size:25,shape:"plain"});
  link("poison","doubt","One weak charge","charge defence",doubt,{weight:2});
  rule(48,850,1350,"blue");
  text(149,884,"VI.38",18,"heading");
  text(149,916,"Trio’s will",27);
  card("will",440,894,276,66,"Trio writes","He faces accusers himself","6.38","Trio anticipates an attack by accusers. In his will he attacks Macro and the leading imperial freedmen, and mocks the emperor’s old age and retirement.",{size:23,tint:"blue"});
  card("heirs",809,894,344,66,"His heirs suppress it","Charges against Macro and others","rewards 6.38","The heirs try to keep the insults out of circulation. Their action contrasts with the public accusations that once earned Trio a share in Libo’s property.",{size:23});
  card("reading",1212,894,267,66,"Tiberius orders a reading","The insults become public","6.38","Tiberius orders a public reading. Was he displaying tolerance or hoping to learn from insults what flatterers might conceal? Tacitus leaves both possibilities open.",{size:22,tint:"teal"});
  link("will","heirs","The heirs’ decision","6.38","The words suppressed by the heirs were Trio’s own accusations.",{tint:"blue"});
  link("heirs","reading","An order to disclose","6.38","Public reading reverses the heirs’ decision. It settles neither the accusations nor the emperor’s motive.",{tint:"teal"});
  return {name:"Libo’s accusers", sources, note:"Read the two disclosures downwards. Open Trio to follow him into Piso’s trial. In the last row his own accusations survive his heirs’ attempt at suppression. The open rings on the paper keep attribution and denial together. The laurels frame the beneficiaries of a prosecution that continues after Libo’s death.",
    geography:{chart:"diagram",archetype:"board",cartouche:[250,108],subtitle:"A disputed hand and a divided estate",spec},
    books:books("Wikisource, based on Church and Brodribb. II.30–32 leaves authorship open. The last two rows follow the accuser at III.13–14 and VI.38. The paper and laurels are emblems. No sum or proportion appears in the account.")};
}

function write(id, sheet) {
  const dir = process.argv[2] || path.join("data",id);
  const {spec} = writeSheet(dir,{...common,id,...sheet});
  if (sheet.anchors) {
    writeJSON(spec,{...JSON.parse(fs.readFileSync(spec)),anchors:sheet.anchors});
    const places = sheet.places;
    for (const [key, place] of Object.entries(places.settlements)) place.at = key;
    writeJSON(path.join(dir,"places.json"),places);
    for (const road of sheet.land.roads) road.points=road.points.map(p=>Object.keys(sheet.anchors).find(k=>p===sheet.anchors[k])||p);
    writeJSON(path.join(dir,"land.json"),sheet.land);
  }
  const [world] = compile({spec}).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  assert.ok(bytes < plateLimit(world));
  console.log(id,bytes,plateLimit(world));
}

function chronicle() {
  const {sources, ref, cite, books} = witness();
  const sections={
    first:"1.1", warrant:"1.6", impostor:"2.39", silence:"2.40", mitigate:"3.18",
    rumour:"4.11", ceiling:"4.69", january:"4.70", images:"5.4", sword:"5.7", sighting:"5.10",
    admit:"6.8", reversal:"6.9", record:"6.24", will:"6.38",
    pyre:"11.3", papers:"11.34", costumes:"12.41", drink:"13.16", actor:"13.20", reply:"13.21",
    walkout:"14.12", verse:"14.48", vote:"14.49", exile:"14.63", captive:"15.51", chair:"15.57",
    publish:"15.73", signet:"16.19", approach:"16.27", garden:"16.34",
  };
  const section=id=>sections[id]||id;
  const tracks = [
    ["report","Reports","Claims and doubts",teal],
    ["witness","Testimony","Who is heard",gold],
    ["act","Power","Who can decide",red],
    ["end","Afterwards","What survives",blue],
  ].map(([id,label,sublabel,tint]) => ({id,label,sublabel,tint,kind:"thread"}));
  const eras=[], segments=[], events=[], ticks=[];
  function run(id,label,rows,last=false) {
    const t0=events.length+.5, t1=t0+rows.length;
    segments.push({id,t0,t1,mode:"linear",weight:rows.length,breakAfter:!last});
    eras.push({id,segment:id,label,t0,t1});
    for (const [key,track,name,note,kind="milestone",disputed=false] of rows) {
      const t=events.length+1, passage=cite(section(key),note);
      events.push({id:key,track,name,segment:id,era:id,t,readingOrder:t,date:passage.locator,
        ...passage,kind,certainty:disputed?"disputed":"canonical",major:true,books:[title]});
      if (t === t0+.5 || t===t1-.5 || (t-t0-.5)%3===0 && t<t1-1.5)
        ticks.push({segment:id,t,label:passage.locator,major:true});
    }
  }
  run("senate","I–V · From a paper to a book",[
    ["first","report","A historian’s claim","Tacitus begins by tracing forms of rule in Rome. He distinguishes the distortions born of fear while emperors lived from the hatred that could write freely after their deaths."],
    ["nola","end","News from Nola","A single announcement couples the death of Augustus with the authority of Tiberius. Tacitus cannot say whether the successor found Augustus alive."],
    ["warrant","witness","An order denied","The centurion reports the killing of Postumus. Tiberius denies giving the order. Sallustius Crispus, who sent written instructions, urges silence about the household.","divergence",true],
    ["law","report","Words as treason","Tacitus traces the change that lets charges of treason reach writings as well as actions."],
    ["statue","end","A statue sold","An imperial image goes with the sale of a property. Tiberius writes that no religious offence attaches to including the statue in the sale."],
    ["marcellus","act","A split decision","Marcellus is acquitted of treason. The question of extortion goes to a commission.","divergence"],
    ["catus","witness","Catus tempts","Tacitus gives the informer a role before the alleged offences. He encourages Libo to consult astrologers and to spend his way into debt."],
    ["inform","report","Two disclosures","Catus speaks through Flaccus to Tiberius. Junius speaks to Trio, who seeks an inquiry."],
    ["hearing","act","The names read","Tiberius reads out the charges and accusers in the Senate. Accounts differ on whether Libo is feigning illness."],
    ["paper","report","Libo denies it",denial+" Tiberius orders a sale so that people enslaved by Libo may be questioned under torture.","divergence",true],
    ["posthumous","act","Libo dies",death,"death"],
    ["rewards","end","Estate divided","Libo’s accusers share his property. A separate motion commemorates his death on 13 September.","revelation"],
    ["impostor","report","Postumus alive?","Clemens fails to rescue the exiled grandson. Resemblance, carefully timed appearances and rumours allow him to assume his former master’s identity."],
    ["silence","act","A secret removal","A crowd gathers at Ostia. Agents seize Clemens by pretending to support him. Tiberius orders him killed in private and there is no inquiry into the alleged backers.","death"],
    ["body","report","Poison at Antioch?","Onlookers disagree about the signs on Germanicus’s body before cremation.","divergence",true],
    ["charge","witness","Piso accused","Trio raises older charges concerning Spain. "+poison],
    ["defence","report","A weak charge",doubt],
    ["piso","end","A sealed paper","Piso seals a paper at home. He is found dead.","death"],
    ["letter","report","A second letter?","Tacitus declines to confirm either the reported instructions from Tiberius or the story of an executioner. Keep the rumoured letter separate from the paper at III.15.","milestone",true],
    ["mitigate","act","Name kept","Tiberius modifies the proposals following Piso’s death. The public register is to keep Piso’s name. The emperor invokes earlier cases."],
    ["rumour","witness","Rumour rejected","Tacitus rejects a story that Tiberius handed Drusus a poisoned cup. He asks readers to test a rumour against both the quality of its authorities and the likelihood of the conduct."],
    ["cordus","act","Cordus accused","Secundus and Natta accuse Cremutius Cordus over his history."],
    ["copies","end","Hidden copies","A decree orders the history burned. Readers conceal copies and the text later reaches publication.","discovery"],
    ["ceiling","witness","Above the ceiling","Three senators conceal themselves under the roof. They can hear Sabinus speak without spoiling the appearance of a private conversation."],
    ["january","end","New Year’s Day","An imperial letter demands vengeance. The Senate condemns Sabinus. A further letter thanks the senators and leaves other supposed enemies unnamed.","death"],
    ["images","report","Raised portraits","A crowd surrounds the Senate with the images of Agrippina and her son. Sejanus interprets the display as an invitation to revolt."],
    ["delay","act","Vote deferred","The Senate stops short of a final sentence. The next surviving words belong to another moment."],
  ]);
  run("fragment","V–VI · A broken thread",[
    ["resume","report","A speech in progress","A fragment about Sejanus resumes after the loss. The English edition retains the older numbering here."],
    ["sword","end","No further charge","The unnamed speaker conceals a sword in his clothing. His death here ends the pursuit. Tacitus expressly says the emperor adds no accusation afterwards.","death"],
    ["sighting","witness","An island report","A young man is taken for Germanicus’s son Drusus. A report reaches Tiberius. Tacitus leaves both the origin and outcome of the episode open.","milestone",true],
    ["admit","act","Terentius admits it","Terentius acknowledges friendship with Sejanus and asks the Senate to distinguish the obligations of friends from conspiracy against the state."],
    ["reversal","end","Accusers punished","The speech has an effect. Earlier offences also count against the accusers when they are sentenced to banishment or death.","revelation"],
    ["record","witness","A prisoner overheard","Tiberius exposes years of surveillance of Drusus. Even the prisoner’s sighs and whispered thoughts have been recorded for an audience beyond the guards."],
    ["will","report","Trio’s will","Trio’s heirs suppress his attacks on Macro and the emperor. Tiberius has the words read publicly. Tacitus offers several explanations for the order."],
    ["candidates","act","Three considered","Tiberius weighs the claims of two grandsons and of Claudius."],
    ["alarm","report","News from Misenum","On 16 March Caius receives congratulations before word comes that Tiberius has rallied."],
    ["end","end","Tiberius","Tacitus closes his account of Tiberius. Books VII–X are lost.","death"],
  ]);
  run("palace","XI–XVI · Doors and hearings",[
    ["chamber","act","A private hearing","Claudius hears Asiaticus in his chamber. Messalina is present. The Senate never hears the defence."],
    ["pyre","end","A pyre moved","Vitellius’s plea for mercy gives Asiaticus a choice of death. Before dying he has his pyre moved so its smoke will spare the leaves of his trees.","death"],
    ["retrospect","report","A missing account","Tacitus refers back to the killing of Caius. His earlier narrative of it is lost."],
    ["papers","witness","Narcissus cuts in","Asked to hear the mother of his children, Claudius is instead handed a file of accusations by Narcissus as Messalina tries to speak."],
    ["messalina","end","Names erased","Claudius hears of Messalina’s death over dinner. The Senate orders the removal of her name and statues from public and private places.","death"],
    ["rename","act","Nero adopted","Claudius adopts Domitius, who takes the name Nero. Britannicus loses supporters."],
    ["costumes","witness","Two names","Nero addresses the other boy as Britannicus. He hears his own earlier name, Domitius, in reply. Agrippina presents the exchange as contempt for the adoption."],
    ["palace","report","Good news issued","Favourable bulletins come out while Agrippina detains Britannicus and his sisters."],
    ["acclaim","end","Nero acclaimed","The gates open at noon on 13 October. Some soldiers reportedly ask about Britannicus. Acclamation comes before the Senate’s decrees.","convergence"],
    ["drink","witness","Cold water","At dinner the hot drink has passed the taster. Tacitus places the poison in the water used to cool it. Nero offers an explanation as Britannicus collapses."],
    ["funeral","end","Buried that night","The diners return to their pleasures. Britannicus is buried on the Campus Martius in a storm. Some people interpret the weather as divine anger.","death"],
    ["actor","report","Paris reports","A late report from Paris alarms Nero. Burrus objects to proceeding against the emperor’s mother on the word of a single person from an enemy household."],
    ["reply","act","Agrippina answers","Agrippina confronts the deputation sent to question her, then obtains an audience with her son. The result is punishment for accusers and rewards for her friends."],
    ["rivals","report","Two versions","Cluvius blames Agrippina for an alleged incestuous advance. Fabius Rusticus blames Nero. Tacitus examines why one version commanded greater belief.","divergence",true],
    ["walkout","end","Thrasea leaves","The Senate competes in gratitude after Agrippina’s death. Thrasea walks out. Tacitus sees danger to him and little encouragement to others."],
    ["verse","witness","Verses at dinner","Cossutianus Capito brings a charge of treason over verses recited by Antistius. Thrasea argues for exile with confiscation in place of execution."],
    ["vote","act","The vote holds","The consuls send the decision to Nero. Even after his reply, read as a sign of offence, Thrasea stands by his motion and the Senate by its vote."],
    ["exile","end","An island exile","Nero’s edict sends Octavia to Pandataria. Tacitus contrasts its claim of abortion with the earlier charge of barrenness."],
    ["fire","report","Who lit the fire?","Tacitus finds both accident and imperial design in his sources.","divergence",true],
    ["captive","witness","One informer","Epicharis has withheld names from the captain she hopes to recruit. His accusation lacks corroboration. Nero nonetheless keeps her in custody."],
    ["chair","end","Silence kept","On the way to renewed torture Epicharis takes her own life. Tacitus contrasts the names she protected with the disclosures made by men of high standing.","death"],
    ["publish","act","A proclamation","Nero addresses the Senate and publishes evidence and confessions. Tacitus acknowledges that the plot existed even as he records public doubts about the punishments."],
    ["signet","end","A broken seal","Petronius sends Nero a sealed account of the emperor’s conduct. He then breaks his signet so that nobody can use it to endanger others."],
    ["absence","report","Absences counted","Cossutianus counts the occasions on which Thrasea has stayed away. A prosecutor’s list turns the senator’s absence from public business into an argument against him."],
    ["approach","act","Armed guard","Cohorts occupy the temple of Venus Genetrix. Men with visible swords block the approach to the Senate. A speech from Nero avoids naming anyone."],
    ["daughter","witness","Servilia called","Servilia’s inquiry about her family’s safety enters the case against her father."],
    ["family","report","A father’s plea","Soranus asks that his daughter’s case be heard separately from his own. Egnatius testifies against Soranus."],
    ["sentence","act","The Senate rules","The Senate distinguishes banishment from a choice of death."],
    ["garden","end","News in the garden","A friend recounts the decision to Thrasea. Thrasea urges his visitors to leave and asks Arria to remain alive for their daughter."],
    ["stop","end","Thrasea turns","Thrasea turns to Demetrius. The surviving passage breaks off before any reply.","milestone"],
  ],true);
  const links = [
    ["posthumous","rewards","After death","The Senate pursues the case even after Libo dies. The property goes to his accusers."],
    ["body","defence","Signs of poison","The disputed signs at Antioch and the weak evidence at trial are two different judgments."],
    ["cordus","copies","A decree evaded","The order to burn the book fails to extinguish it."],
    ["palace","acclaim","Doors open","Agrippina keeps Britannicus inside before Nero appears at noon."],
    ["ceiling","january","Secret listeners","The staged confidence leads to a letter of accusation. A Senate vote answers the emperor’s demand for vengeance."],
    ["admit","reversal","An avowal","The unusual defence of a friendship helps turn the case against those who brought it."],
    ["chamber","pyre","A choice of death","The chamber hearing draws a plea for mercy. What Vitellius offers is a choice of death."],
    ["drink","funeral","A single night","The attendants carry Britannicus away. Preparations for a funeral are already in place."],
    ["verse","vote","A lesser sentence","The Senate upholds the alternative to execution proposed by Thrasea."],
    ["family","sentence","Two cases?","Soranus asks for a separation before the Senate gives its decision."],
  ].map(([from,to,label,note])=>({from,to,label,shortLabel:label,kind:["ceiling","admit","verse"].includes(from)?"causal":"convergence",books:[title],...cite(section(from)+" "+section(to),note)}));
  const chronology = {
    basis:"The sequence follows selected sections in the Wikisource translation. Read II.30–32 across the four lines. Libo contests the handwriting, the Senate pursues the case after his death and the accusers receive his estate.",
    uncertainty:"Steps count passages. The breaks mark a loss after V.5 and the missing Books VII–X. V.6 opens mid-speech. At XVI.35 the text ends as Thrasea turns to Demetrius.",
    refs:[ref(source.source.url),...cite("paper posthumous rewards delay resume end arrest chamber stop").refs],
  };
  const names=Object.fromEntries(events.map(e=>[e.id,e.name]));
  const sequence=events.slice(events.findIndex(e=>e.id==="marcellus"));
  const routes=[{name:"From Marcellus to Thrasea",stops:sequence.map(e=>e.name),
    refs:[...new Set(sequence.flatMap(e=>e.refs))],
    note:"In II.31 Libo’s death fails to end the case. In IV.35 a book survives the decree to burn it. In XVI.35 it is Tacitus’s own account that breaks off."}];
  function trail(id,name,time,color,note,rows) {
    routes.push(reading(cite,names,id,name,time,color,note,rows.map(([key,label,text,refs=section(key)])=>[key,key,refs,label,text])));
  }
  trail("beginnings","Telling a death","I.1–II.40",teal,"Tacitus promises to resist both flattery and the animosities of hindsight. His first succession offers several tests of that promise.",[
    ["first","Why the earlier records differ","Fear marks accounts written under a living ruler. Hatred can distort what is written after his death. The preface makes both dangers relevant to this history."],
    ["nola","A report with two parts","Livia sends for Tiberius. Reports of improvement continue until a single bulletin discloses that Augustus is dead and the succession settled."],
    ["warrant","The case that might reach the Senate","When Tiberius says that the killing of the grandson must be justified before the Senate, Crispus fears that the blame will settle on him. He has passed on the written order."],
    ["impostor","A face and a rumour","Clemens takes time to grow his beard. He lets others spread the story and limits opportunities for a close look. Tacitus comments on the different speeds of truth and falsehood."],
    ["silence","Who supplied the money?","The prisoner cannot be made to name his helpers. After the private execution the alleged involvement of people close to the emperor remains unexamined."],
  ]);
  trail("libo","How an accuser profits","I.72–II.32",red,"Start with the scope of treason. Compare the fate of an image with that of writing attributed to a defendant, then follow the estate after the hearing.",[
    ["law","From deeds to words","Tacitus contrasts offences against an army or public authority with the later use of the law against defamatory writing. Augustus supplies a precedent."],
    ["statue","What goes with a house?","One charge against Falanius concerns the sale of property that included an image of Augustus. Tiberius allows the image to change hands too."],
    ["marcellus","Two questions separated","A vote on treason does not dispose of Marcellus’s entire record as governor. The extortion charge still has its own forum."],
    ["catus","A friend’s incentives","Catus reminds Libo of his family connections and urges conspicuous spending. The friendship that gives him access also puts him in a position to supply material for an accusation."],
    ["inform","Two channels","Tiberius declines to meet Catus and leaves Flaccus in place as messenger. Across a different chain of informants, Junius prompts Trio to approach the consuls."],
    ["paper","An evasive transaction","The paper bears mysterious signs by the names of Caesars and senators. The emperor answers an obstacle to questioning the enslaved household by arranging individual sales."],
    ["posthumous","What Tiberius says afterwards","Libo dies at home during the adjournment. Tiberius then declares that he would have intervened for his life. The defendant can no longer test that claim."],
    ["rewards","Two kinds of benefit","Property is shared among accusers. Early advancement to praetorships goes specifically to those of senatorial rank. The proposal for a commemorative day is a separate motion."],
  ]);
  trail("piso","What Piso leaves","II.73–III.18",blue,"The death of Germanicus prompts an inquiry. When the accused dies, the Senate faces new questions about documents and his children’s inheritance.",[
    ["body","The same body","The body lies exposed at Antioch before cremation. Observers divide on whether it bears signs of poison. Their expectations about Piso affect the reading."],
    ["charge","An assignment of roles","Germanicus’s companions first object to Trio’s claim on the case. When speeches begin, he addresses Spain. Other speakers attack Piso’s behaviour in Syria and allege poisoning.","3.10 charge"],
    ["defence","A public banquet","The account of a dish tainted beside Germanicus would require the deed to escape the eyes of many guests. The narrator finds the allegation poorly supported."],
    ["piso","From the Senate to the house","Piso returns to the Senate at his sons’ insistence. Afterwards he writes and seals a paper at home. At daybreak his body is found beside a sword."],
    ["letter","Three different assertions","Older men reported secret orders and an executioner. Tacitus confirms neither. What Tiberius reads aloud from Piso concerns the innocence of his sons."],
    ["mitigate","An attempted erasure","Cotta would remove Piso’s name from the public register. Tiberius answers with precedents for leaving names intact after offences against the ruling house.","3.17 3.18"],
  ]);
  trail("sejanus","Who can hear a friend?","IV.68–VI.38",gold,"Follow the cost of an overheard conversation. The missing account of Sejanus’s fall divides one set of accusations from another.",[
    ["ceiling","Privacy arranged","A listener behind a door might give himself away. Three senators choose the space under the roof instead. The fourth man draws Sabinus into speaking freely.","4.68 4.69"],
    ["january","The calendar of punishment","The usual prayers open a letter that goes on to demand vengeance. The contrast shocks onlookers who associate the first day of the year with sacrifices and restraint."],
    ["images","A crowd as evidence","Portraits outside the Senate and invented speeches attributed to former consuls give Sejanus material for a complaint about revolt and disorder."],
    ["delay","The last intact decision","One limit remains on the senators’ declaration of readiness for vengeance. A final sentence is forbidden. The English edition marks the missing years immediately afterwards."],
    ["resume","A voice without an introduction","A fragment counts speeches and the speaker weighs two perils, accusation for friendship and the duty to accuse a friend. The original introduction is lost."],
    ["admit","The defence of Terentius","What subject could see through the honours the emperor had bestowed on Sejanus? Terentius centres his defence on the publicly visible part of that career."],
    ["reversal","An adverse record","The accusers’ own earlier offences matter when the Senate punishes them. Tacitus gives their past as well as the effect of the speech."],
    ["will","The former accuser","Trio helped prosecute Libo and spoke against Piso. Now threatened himself, he writes attacks into his will. His heirs suppress them, only for the emperor to order a reading.","inform charge 6.38"],
  ]);
  trail("doors","Who reaches the emperor?","XI.2–XIII.21",red,"Watch who controls access to Claudius and then to Nero. An audience can end in death, a failed appeal or rewards for friends.",[
    ["chamber","The chamber audience","Messalina attends the private hearing of the man whose gardens she covets. The force of the defence draws tears from her. Outside the room she warns Vitellius against letting him escape.","arrest chamber"],
    ["pyre","Mercy redefined","When Claudius considers acquittal, Vitellius invokes his friendship with the defendant. His plea ends with an apparently merciful proposal to let Asiaticus choose his death."],
    ["papers","A competing voice","Messalina now needs a hearing herself. Narcissus has taken a seat in the carriage. Her appeal as mother of the children competes with his papers and accusations.","11.33 11.34"],
    ["messalina","At the table","The report arriving at dinner omits how Messalina died. Claudius has no questions. A decree of erasure follows, extending even to private places."],
    ["palace","A guarded succession","News of the emperor’s condition goes out while Agrippina keeps the children inside. The release of information and the release of a candidate follow different schedules."],
    ["acclaim","A moment of uncertainty","Some in the guard are said to look around for Britannicus. Nero’s appearance wins the day. The soldiers have already decided by the time the Senate meets."],
    ["actor","An accusation after dark","Paris ordinarily brings amusement. On this occasion he brings an accusation so alarming that Nero considers removing the commander of his own guard."],
    ["reply","The advantage of an audience","Agrippina insists on seeing Nero in person. Once admitted she asks for action against her opponents and benefits for supporters. The issue of her own innocence recedes."],
  ]);
  trail("thrasea","Thrasea in and out of the Senate","XIV.12–XVI.35",teal,"A walkout and a successful motion give two measures of the same senator’s power. Absence itself eventually enters the case against him.",[
    ["walkout","A solitary departure","Others compete in offering thanks for the emperor’s safety. Thrasea breaks his usual habit of quiet acquiescence by leaving the sitting."],
    ["verse","A legal alternative","Antistius recites verses at dinner. Thrasea answers the proposal for execution by pointing to existing penalties and proposes confinement on an island with confiscation."],
    ["vote","A majority stays firm","The consuls send the resolution to Nero. His reply formally leaves room for acquittal while showing his displeasure. This time the Senate stays with Thrasea."],
    ["absence","A prosecutor’s calendar","Cossutianus measures loyalty by attendance, beginning with the annual oath. He urges Nero to leave the proceedings to the Senate."],
    ["approach","The route to a vote","The approaches to the Senate fill with armed men. Inside, a quaestor reads a complaint against unnamed senators for neglecting their duties."],
    ["sentence","Who gains?","Thrasea, Soranus and Servilia may choose how to die. Eprius and Cossutianus receive equal monetary awards. Ostorius receives a smaller sum and official distinctions."],
    ["garden","Forewarning","A friend brings the decision ahead of the quaestor. Thrasea asks those gathered in the garden to leave while they can still avoid sharing his danger."],
    ["stop","An unfinished exchange","Thrasea addresses the young official as he makes a libation. The manuscript tradition leaves the last movement towards Demetrius without a completed exchange."],
  ]);
  return {name:"What outlives a hearing?",sources,note:"Read from left to right in Tacitus’s order. The lower line follows the fate of a defendant, a book or even a passage after the authorities have spoken. Double strokes mark losses in the text.",
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,42],calendar:"Selected sections in reading order",chronology,
      annotations:[
        {at:[181,164],width:233,title:"II.30 · A disputed hand",text:"Libo denies the writing. A change of owner opens the way to questioning under torture."},
        {at:[422,164],width:208,title:"III.15–16 · Two papers",text:"Piso seals one. Tacitus will not vouch for the letter of orders."},
        {at:[640,164],width:209,title:"V.5–6 · A gap in the debate",text:"A sentence is deferred. The next fragment opens mid-speech."},
        {at:[861,164],width:215,title:"After VI.51 · Four books lost",text:"When the account resumes in XI, Claudius already holds power."},
        {at:[1088,164],width:253,title:"XVI.35 · The last turn",text:"Thrasea faces Demetrius. The surviving account breaks off."},
      ],
      tracks,events,links,eras,axis:{ticks},scale:{segments,xLeft:163,xRight:1348,breakGap:38}},
    books:books("Sections follow the English transcription based on Church and Brodribb. Reports are placed where Tacitus tells them. Intervals between sections have no calendar scale.",
      routes)};
}

// The two hearings share a city. Keep both illustrations off the
// projection, so neither purports to locate a door or a private room.
function hearings(titles) {
  const cx=1140, width=412, x=cx-width/2, top=329, bottom=784, scale=5.5;
  const caption=(y,s,size=21,kind="chamber")=>{titles[s]=[cx,y,0,size,kind];};
  caption(75,"Who hears the defence?",30);
  caption(121,"II.29–32 · Libo",23,"warning");
  caption(417,"Tiberius names the accusers.",20);
  caption(452,"They divide Libo’s property.",22,"warning");
  caption(550,"XI.1–2 · Asiaticus",23,"warning");
  caption(862,"Claudius hears him in private.",20);
  caption(895,"Messalina is present.",22,"warning");
  const actor=(dx,y,tint,pose,flip=false,dress="robe")=>person(cx+dx,y,{pose,tint,flip,scale,dress});
  const seat=(dx,y)=>group(chair(cx+dx,y,{scale,flip:true,back:14}),actor(dx,y,red,"sit",true));
  const floor=y=>group(shape(box(x-5,y,width+10,10),"masonry","#ccaa74"),shape(box(x-11,y+10,width+22,6),"foundation","#eccb90"));
  const lintel=(y,w)=>shape(box(cx-w/2,y,w,12),"roof","#aa6941");
  return group(
    shape(box(896,21,484,915),"interior","#f4e7ca"),
    line([[x,91],[x+width,91]],1.5),line([[x-12,500],[x+width+12,500]],2),
    shape([[x-9,189],[cx,140],[x+width+9,189]],"roof","#c58049"),
    shape([[x+40,182],[cx,151],[x+width-40,182]],"interior","#ebcd92"),
    lintel(189,width+18),
    times(6,i=>column(x+18+i*(width-36)/5,201,18,top-201)),
    crowd(cx,top,{scale,w:56,rows:1,n:9,tint:"#6f6254"}),
    actor(-113,top,blue,"stand"), actor(-73,top,teal,"reach"),
    stairs(cx+45,top,39,26,3),shape(box(cx+84,top-26,76,26),"masonry","#e2bf7e"),
    actor(128,top-26,red,"hold",true),
    shape([[cx+71,top-100],[cx+107,top-94],[cx+107,top-66],[cx+71,top-72]],"interior","#fff7db"),
    floor(top),
    shape(box(x+16,bottom-177,width-32,177),"cutaway","#ead5a6","diagonal"),
    lintel(bottom-189,width-8),
    [x+17,x+width-17].map(u=>column(u,bottom-177,22,177)),
    actor(-130,bottom,teal,"spread"),actor(-65,bottom,blue,"point"),
    seat(68,bottom), actor(135,bottom,gold,"stand",true,"gown"), floor(bottom));
}

function italy() {
  const {sources,ref,cite,books}=witness(), area=[0,0,880,960];
  const projection=M.flat(area,[12.05,40.36,14.78,42.31]);
  // Natural Earth v5.1.2 GeoJSON, ne_10m_land and ne_10m_rivers_lake_centerlines.
  // Clip [11.7,40,15,42.7]. Shores at .0025 degrees with four decimals, Tevere at .004.
  const water=require("../../data/tacitus-land/waters.json");
  const land={coast:M.shores(projection,water.land),rivers:M.streams(projection,water.rivers)};
  const settlements={}, controls=[], credit={}, refsByName={};
  for (const [key,name,offset] of [
    ["rome","Rome",[19,-9]],["bovillae","Bovillae",[-14,14]],["misenum","Misenum",[22,29]],
    ["baiae","Baiae",[-18,8]],["nola","Nola",[-15,8]],
  ]) {
    const p=source.places.find(p=>p.id===key), [lon,lat]=p.lonLat, at=projection.at(lon,lat);
    settlements[name]={at,offset,kind:"city",major:key==="rome"||key==="baiae"};
    controls.push({id:name,at,lon,lat});
    refsByName[name]=ref(p.url);
    credit[name]=p.creators;
  }
  // Additional Pleiades representative points rounded to four decimals.
  // The number after the name is the place ID in the public CSV export.
  const catalogue=ref("https://atlantides.org/downloads/pleiades/dumps/pleiades-places-latest.csv.gz");
  for (const [name,id,lon,lat,offset] of [
    ["Ostia",422995,12.2893,41.7535,[-10,21]],
    ["Antium",422837,12.6289,41.4479,[-12,16]],
    ["Tusculum",423108,12.7072,41.7980,[12,-13]],
    ["Tarracina",433143,13.2488,41.2911,[-8,24]],
    ["Formiae",432839,13.6035,41.2560,[-6,24]],
    ["Sinuessa",433122,13.8448,41.1522,[-18,18]],
    ["Capua",432754,14.2502,41.0860,[17,6]],
    ["Capreae",432752,14.2291,40.5497,[18,13]],
    ["Cumae",432808,14.0563,40.8479,[-13,-9]],
    ["Puteoli",432815,14.1217,40.8258,[9,-19]],
    ["Neapolis",433014,14.2529,40.8400,[19,9]],
    ["Pompeii",433032,14.4854,40.7494,[18,17]],
    ["Pandataria",433011,13.4248,40.7939,[-17,15]],
    ["Lake Fucinus",432853,13.5472,41.9950,[29,1]],
  ]) {
    const at=projection.at(lon,lat);
    settlements[name]={at,offset,kind:"city"};
    controls.push({id:name,at,lon,lat});
    refsByName[name]=catalogue;
    credit[name]=id+" · "+(id<430000?"L. Quilici, S. Quilici Gigli":"N. Purcell");
  }
  const project=points=>points.map(p=>projection.at(...p));
  // Relief strokes locate landforms, not elevation contours. The two marked
  // ends of the Simbruini and the Tifata ridge follow the gazetteer extents.
  land.ridges=[
    project([[13.331,41.912],[13.401,41.899],[13.482,41.85],[13.57,41.84],[13.646,41.791]]),
    project([[14.343,41.429],[14.372,41.45],[14.405,41.454],[14.431,41.46],[14.488,41.451]]),
    project([[14.266,41.127],[14.287,41.124],[14.305,41.12],[14.332,41.115],[14.354,41.103]]),
  ];
  land.hills=[
    project([[12.678,41.747],[12.696,41.757],[12.71,41.752],[12.741,41.73]]),
    project([[13.889,41.189],[13.916,41.171],[13.932,41.157],[13.941,41.144]]),
    project([[14.39,40.814],[14.418,40.827],[14.43,40.822],[14.454,40.808]]),
  ];
  // Mark Fucinus with a small
  // water symbol at the representative point, without drawing an ancient shore.
  const [fx,fy]=settlements["Lake Fucinus"].at;
  land.lakes=[arc(fx,fy,23,12,0,360,18)];
  const fit=fitProjection({kind:"equirectangular",controls,barAtLatitude:41.335,scale:{distance:50,units:"km"}});
  assert.ok(fit.maxResidual<4&&!fit.inversions.length);
  const titles={
    "Tiber":[222,126,-66,18,"river"],"Tyrrhenian Sea":[279,583,30,27,"sea"],
    "Adriatic Sea":[825,51,33,16,"sea"],"Campania":[717,507,-8,26,"plain"],
    "XI.1 · Under guard":[418,371,39,20,"warning"],
    "I.5 · Augustus":[786,612,0,17,"chamber"],"VI.50 · Tiberius":[675,774,0,17,"chamber"],
    "Simbruini":[460,294,20,16,"range"],"Tifernus":[755,400,0,16,"range"],
    "Via Appia":[308,415,41,16,"warning"],"Latium":[321,168,-5,21,"plain"],
    "XV.39 · The fire":[96,177,0,15,"chamber"],"XVI.10 · Pollutia":[557,461,0,16,"chamber"],
    "XIV.63 · Octavia":[436,759,0,16,"chamber"],"IV.67 · Retreat":[703,867,0,16,"chamber"],
    "II.41 · Statues":[194,337,0,17,"chamber"],
  };
  settlements["Senate House"]={at:[1060,373],kind:"illustrated",major:true,offset:[20,6]};
  settlements["Imperial chamber"]={at:[1046,820],kind:"illustrated",major:true,offset:[20,6]};
  const court=hearings(titles), anchors=Object.fromEntries(Object.entries(settlements).map(([k,v])=>[k,v.at]));
  const link=(label,hash)=>({label,hash});
  function stop(id,place,label,key,note,links=[]) {
    const passage=cite(key,note);
    if (credit[place]) {
      passage.note+=" Pleiades · "+credit[place]+" · CC BY 3.0.";
      passage.refs.push(refsByName[place]);
    }
    return {id,place,label,...passage,links};
  }
  const route=(name,time,tint,note,visits)=>({name,time,tint,note,visits,major:true,
    stops:visits.map(v=>v.place),refs:[...new Set(visits.flatMap(v=>v.refs))]});
  const routes=[
    route("Asiaticus","XI.1–2",red,"Crispinus takes his prisoner from Baiae to Rome. Tacitus gives the endpoints only. In the illustrated margin, Claudius hears Asiaticus without the Senate.",[
      stop("asiaticus/arrest","Baiae","Taken in chains","arrest","Claudius sends Crispinus to arrest Asiaticus. A warning about a proposed journey to the armies of Germany has reached the emperor. The destination of the prisoner is Rome."),
      stop("asiaticus/rome","Rome","A prisoner in Rome","arrest","Crispinus brings Asiaticus to the capital in chains. The line from Baiae gives only the direction of the transfer."),
      stop("asiaticus/hearing","Imperial chamber","Messalina listens","arrest chamber","Messalina covets the gardens of Asiaticus. She attends his hearing before Claudius in the emperor’s chamber. He is denied a hearing before the Senate.",[link("The break before Claudius","#tacitus-timeline?event=chamber")]),
    ]),
    route("Under Tiberius","I.5, II.29–32, II.41 and VI.50",blue,"Begin with the news from Nola. Turn to Libo’s hearing in the margin, the statues honouring Augustus and finally news from Misenum. Each change of scene skips passages.",[
      stop("news/nola","Nola","A joint announcement","nola","News of Augustus’s death comes together with the announcement of Tiberius’s authority. Tacitus cannot settle whether Tiberius found Augustus alive."),
      stop("libo/hearing","Senate House","The emperor reads","hearing paper posthumous rewards","Tiberius reads out the accusations. Libo contests the handwriting. His accusers divide his property after his death.",[link("Who takes the estate?","#tacitus?item=estate"),link("The disputed hand","#tacitus?item=denial")]),
      stop("news/bovillae","Bovillae","Augustus in stone","triumph","Statues honour Augustus here. Tacitus then turns to the triumph of Germanicus on 26 May. The rivers appear in the procession as images.",[link("The Amisia in the campaign","#tacitus-itinerary?item=meeting")]),
      stop("news/misenum","Misenum","Premature congratulations","alarm","On 16 March Caius receives congratulations. Then word comes that Tiberius has rallied.",[link("The message at Misenum","#tacitus-timeline?event=alarm")]),
    ]),
  ];
  const [x,y]=anchors.Baiae,[u,v]=anchors.Rome;
  const via=[[Math.round((x+u)/2)+33,Math.round((y+v)/2)-48]];
  // An emblem of the prisoner’s chains above the transfer, outside
  // the two court scenes. Its links represent no count or actual size.
  const chain = times(7,i=>{
    const dx=(i-3)*31,dy=32*Math.cos(dx/77),angle=-23*Math.sin(dx/77);
    const link=turned(arc(0,0,24,i%2?6:13,0,360,24),angle);
    return line(link.map(([x,y])=>[x+574+dx,y+55+dy]),3.25);
  });
  titles["Asiaticus in chains"]=[574,135,0,25,"chamber"];
  titles["Baiae to Rome"]=[574,162,0,19,"chamber"];
  const scene=group(court,chain);
  // Via Appia, simplified through the principal towns. The route of
  // Crispinus is unknown. Only its own journey includes the transfer bend.
  land.roads=[{kind:"track",points:[anchors.Rome,anchors.Bovillae,...project([[12.673,41.721],
    [12.877,41.561],[13.064,41.417]]),anchors.Tarracina,...project([[13.428,41.357],[13.533,41.29]]),
    anchors.Formiae,...project([[13.768,41.242]]),anchors.Sinuessa,...project([[14.017,41.146],[14.217,41.103]]),anchors.Capua]}];
  const passages=[{from:"Baiae",to:"Rome",directed:true,via},
    {from:"Rome",to:"Imperial chamber",directed:true,break:"XI.2 takes us inside the hearing. The margin imagines the room."},
    {from:"Nola",to:"Senate House",directed:true,break:"II.29 takes up Libo’s prosecution in the illustrated margin, long after the news from Nola in I.5."},
    {from:"Senate House",to:"Bovillae",directed:true,break:"II.41 records a commemoration of Augustus after the prosecution of II.29–32."},
    {from:"Bovillae",to:"Misenum",directed:true,break:"VI.50 turns to news of another emperor’s death."}];
  // Each row states what the move from the preceding scene means. Only
  // the attested transfers get a line. Other scenes are reading breaks.
  function journey(id,name,time,tint,note,rows) {
    const visits=rows.map(([key,place,label,locator,detail])=>stop(id+"/"+key,place,label,locator,detail));
    routes.push(route(name,time,tint,note,visits));
    for (let i=1;i<rows.length;i++) {
      const from=visits[i-1].place,to=visits[i].place,step=rows[i][5];
      if (passages.some(p=>p.from===from&&p.to===to)) {
        assert.equal(step,undefined);
        continue;
      }
      assert.ok(step,from+" to "+to);
      passages.push({from,to,directed:true,...(Array.isArray(step)?{via:project(step)}:{break:step})});
    }
  }
  journey("ashes","The ashes and the accused","III.2–16",teal,"In the funeral procession watch for signs of grief. At the trial that follows, watch the effect on Piso of an emperor whose feelings cannot be read.",[
    ["meet","Tarracina","Two princes come out","3.2","Drusus and Claudius come this far to meet the mourners. Officers have carried Germanicus’s ashes through the towns with bare standards and reversed fasces."],
    ["torches","Rome","Torches on the Campus","3.4","The remains enter the tomb of Augustus. Men gather by tribe, soldiers under arms and magistrates without insignia. Public enthusiasm for the widow disquiets Tiberius.",[[13.064,41.417],[12.842,41.573],[12.671,41.723],[12.59,41.8]]],
    ["charges","Senate House","Who may accuse?","3.10 charge defence","The dead prince’s companions resist Trio’s claim to conduct the prosecution. He is allowed to speak about Piso’s earlier record. The charge of poisoning comes from others.","The scene moves into the Senate. Its symbol in the margin stands for the public hearing in Rome."],
    ["home","Rome","A face without anger","piso","The senators’ voices disturb Piso less than the unreadable expression of Tiberius. Carried home, Piso seals a paper. Next morning he is found dead.","The focus shifts away from the Senate. The city point includes approaches to Rome as well as addresses within it."],
    ["orders","Senate House","What did the paper say?","letter","Tacitus has heard a story about a document said to contain instructions from Tiberius. He will not certify that account. The letter Tiberius reads aloud appeals for Piso’s sons."],
  ]);
  journey("retreat","How far from Rome?","IV.57–VI.50",gold,"The proclaimed reason for the journey is a pair of dedications. The emperor later comes close enough to visit gardens on the Tiber without entering the city.",[
    ["leave","Rome","A small company","4.57 4.58","Tiberius leaves with one senator, Sejanus, one other eminent knight and companions chosen for their conversation. Tacitus doubts that Sejanus alone accounts for the emperor’s long absence."],
    ["jupiter","Capua","The first temple named","4.57 4.59","A dedication to Jupiter is one stated purpose of the withdrawal. On the way the emperor narrowly survives a fall of rock at dinner near the hills of Fundi. Sejanus shields him.","IV.57 names the dedications together. The accident in IV.59 is an intervening scene away from both towns."],
    ["augustus","Nola","The other dedication","nola 4.57 4.67","A temple honours Augustus in the town where his death was announced. Only after the dedications does Tacitus describe the edict asking the public to leave Tiberius alone.","IV.57 gives a pair of purposes without specifying the order of visits."],
    ["island","Capreae","A watched approach","4.67 6.20","From the mainland the emperor withdraws across the strait. The scarcity of safe landings lets a guard observe arrivals. Here the young Caius learns to match his grandfather’s moods.","IV.67 gives the island destination after the dedications. The point of embarkation is unspecified."],
    ["portraits","Senate House","A crowd outside","5.2 5.3 5.4 5.5","Tiberius excuses his absence from his mother’s funeral by letter. When the Senate receives charges against Agrippina and her son Nero, a crowd surrounds the building with their portraits, protesting that the letter is forged. Tiberius reserves judgment to himself.","We follow a letter addressed to the Senate. Its author stays away."],
    ["banks","Rome","At the edge of the city","5.6 6.1","After the break at V.5 Tacitus resumes mid-speech in V.6. Now Tiberius sails along the coast and visits gardens on the Tiber. Tacitus doubts that he ever intended to enter Rome."],
    ["villa","Misenum","The last villa","alarm end","After repeated moves the emperor settles in a villa on the promontory once owned by Lucullus. Caius receives congratulations before news arrives that Tiberius has stirred again.","VI.50 names Tiberius’s last residence after many changes of place. In XIV.62 Misenum identifies a command. Neither episode describes travel from Rome."],
  ]);
  journey("messalina","A message to Ostia","XI.26–38",blue,"The emperor leaves to sacrifice. His return puts three people in competition for his ear. Track which speaker actually rides beside him.",[
    ["wedding","Rome","A wedding in his absence","11.26 11.27","Messalina waits for Claudius to leave before the ceremony with Silius. Tacitus interrupts the story to acknowledge just how incredible his account will sound."],
    ["informants","Ostia","Two intermediaries","retrospect 11.30","Narcissus recruits two women close to Claudius. One tells him of the marriage, the other confirms it. Narcissus can now be called in to speak.","XI.26–30 alternates between bride and emperor. XV.39–43 changes viewpoint between city and port. The dumping scheme remains a proposal here."],
    ["carriage","Rome","The seat beside Claudius","11.32 11.33 11.34","Messalina heads along the road to Ostia on a refuse cart. Narcissus rides in the emperor’s carriage, interrupts her appeal and puts papers before Claudius to draw his eyes away.",[[12.335,41.785],[12.398,41.813],[12.459,41.866]]],
    ["erasure","Senate House","A name to remove","messalina","Claudius finishes dinner after being told of the death. A senatorial decree orders Messalina’s name and statues to be removed. Her children survive her."],
  ]);
  journey("works","A spectacle and a vacancy","XII.41–69",red,"Nero in triumphal dress and Agrippina in cloth of gold appear before crowds. Narcissus tries to defend himself when the engineering fails. His absence later gives Agrippina her opportunity.",[
    ["circus","Rome","Two costumes","12.41","At the circus the childhood clothes of Britannicus make Nero’s triumphal robe conspicuous. When Britannicus calls him Domitius, Agrippina treats the greeting as an attack on the adoption."],
    ["tunnel","Lake Fucinus","A second attempt","12.56 12.57","Crowds come from Rome for the mock naval battle above the new outlet. The tunnel proves too shallow. After further excavation the rush of water alarms the diners and Agrippina accuses Narcissus of theft.","XII.56 places the emperor and Agrippina at the lake for a separate spectacle. The crowd includes visitors from Rome."],
    ["illness","Sinuessa","The freedman takes the waters","12.65 12.66","Narcissus opposes the condemnation of Lepida. Anxiety and illness send him to the waters of Sinuessa. In his absence Agrippina considers what sort of poison to use.","XII.65–66 follows Narcissus in a later dispute, well after the work at the lake."],
    ["bulletins","Rome","Contradictory signs","12.67 palace acclaim","Writers cited by Tacitus describe a poisoned dish of mushrooms. Favourable bulletins continue while Agrippina detains the children. The opening of the palace gates at noon discloses who will appear.","XII.67 returns to the emperor’s last meal and the palace. Narcissus is away."],
    ["vote","Senate House","Acclamation first","acclaim","Soldiers have already hailed Nero by the time the decrees follow. The account makes room for a moment when some of them reportedly looked for Britannicus."],
  ]);
  journey("towns","Who speaks for a town?","XIII.31–XV.22",teal,"Compare imperial grants with the conflicting voices that reach Rome from Puteoli. Tacitus also tests what a fresh allocation of veterans achieves in practice.",[
    ["veterans","Capua","Reinforcements","13.31","Capua and Nuceria receive more veterans. Tacitus gives the measure a brief entry alongside distributions to the city populace and a payment to the treasury."],
    ["stones","Puteoli","Stones and threats","13.48","Violence between townspeople and the leading citizens produces two deputations. The threat of fire raises fears of an armed struggle.","XIII.48 changes towns. The dispute at Puteoli has its own deputations."],
    ["delegates","Senate House","Two accounts","13.48","Council delegates complain of popular violence. Delegates of the populace complain of official greed. Caius Cassius is appointed to restore order.","The hearing of the competing deputations is represented by the public chamber in the margin."],
    ["cohort","Puteoli","A military answer","13.48 14.27","Cassius proves too severe for the town. The Scribonii receive a praetorian cohort and order returns after executions. Later Nero grants colonial privileges.","XIII.48 changes from a hearing to the intervention in the town. XIV.27 records the later grant."],
    ["settlement","Antium","Soldiers disperse","14.27","Tacitus questions the results of settling veterans at Antium and Tarentum. Many leave again for provinces where they served. The shared loyalties of the old settlements are absent.","XIV.27 compares two measures in different colonies. No transfer of settlers from Puteoli is described."],
    ["quake","Pompeii","A city damaged","15.22","An earthquake destroys much of this populous Campanian town. The bare notice comes among the year’s prodigies, without a local account of rebuilding.","XV.22 places the damage at Pompeii at the end of a later year."],
  ]);
  journey("mother","The invitation to Baiae","XIV.3–13",red,"The letter of invitation suggests a reconciliation. After Agrippina survives the wreck and dies at her villa, a second letter gives the Senate the emperor’s version.",[
    ["estate","Tusculum","A retreat encouraged","14.3","Nero avoids private meetings and praises his mother’s desire for quiet whenever she withdraws to her gardens or one of her estates. Tacitus names two of them."],
    ["origin","Antium","The journey begins","14.3 14.4","Antium is both an estate in the earlier list and the place from which Agrippina approaches her son. Repeated assurances have encouraged her to come.","XIV.3 names alternative retreats. Only XIV.4 identifies the starting point of this visit."],
    ["banquet","Baiae","A litter before the ship","14.4 14.5","Nero takes his mother to Bauli. Despite doubts about a warning she comes to Baiae by litter. On the return voyage the weighted cabin roof falls. The wounded Agrippina reaches the Lucrine lake in small boats.","XIV.4 gives the origin and the shore reception. Bauli intervenes before the trip to Baiae in a litter."],
    ["road","Misenum","A grave on the road","14.7 14.8 14.9","Anicetus undertakes the attack at the villa. Agrippina’s household later gives her a modest tomb on the road to Misenum. The locality identifies the road’s destination only.","XIV.5–9 includes a wreck, a rescue and a murder. The location of the grave on the road is left open."],
    ["letter","Neapolis","The emperor’s letter","14.10 14.11","Nero withdraws from the sight of the bay. He tells the Senate that his mother’s messenger was caught with a dagger. Tacitus asks who could believe in an accidental wreck under these circumstances.","XIV.10 changes the subject from Agrippina’s burial to Nero’s withdrawal."],
    ["walkout","Senate House","One senator leaves","14.12","The nobles compete in proposing thanksgivings. Thrasea walks out. Tacitus observes that the gesture puts Thrasea in danger without giving others a beginning of freedom.","XIV.12 takes up the public response in Rome. Nero is still in Campania."],
    ["welcome","Rome","A crowded reception","14.13","Nero’s courtiers have promised an enthusiastic welcome. On his return he finds the Senate and the population coming out to meet him, with ranks ordered by age and sex."],
  ]);
  journey("octavia","Images of Octavia","XIV.60–64",blue,"The public display of Octavia’s images in Rome contrasts with what Poppaea is shown at the end of the episode.",[
    ["statues","Rome","Flowers for Octavia","14.60 14.61","After her banishment to Campania, news of a reprieve sends crowds to the Capitol. They carry Octavia’s images to the forum and temples and throw down those of Poppaea."],
    ["evidence","Misenum","A commander enlisted","14.62","When the enslaved women undermine the charge, Nero needs a confession. He turns to Anicetus, already implicated in his mother’s death. Misenum locates the fleet he commands. The interview site remains open."],
    ["order","Pandataria","An inconsistent edict","14.63 14.64","The accusation of abortion contradicts the earlier charge of barrenness. Confined here, Octavia tries to save herself by invoking kinship with Nero and the memory of Agrippina.","XIV.62–63 passes from a witness identified by his naval command to the place of exile."],
    ["proof","Rome","A final sight","14.64","After the execution Octavia’s head is taken to Rome and shown to Poppaea. Tacitus pauses over the recurrence of official thanksgiving after such deaths.",[[13.301,40.961],[13.116,41.129],[12.899,41.282],[12.646,41.413],[12.393,41.627],[12.298,41.751],[12.424,41.821]]],
  ]);
  journey("fire","Grain up, rubble down","XV.23, 38–43",gold,"Nero’s birthplace is also the point from which he returns when Rome burns. At the port the direction of cargo changes with the work of relief and reconstruction.",[
    ["birth","Antium","Two visits in one book","15.23 15.39","The birth of Nero’s daughter brings proposals for games at Antium. Later Tacitus places Nero here at the outbreak of the great fire in Rome."],
    ["return","Rome","Fire at the palace","fire 15.39","Tacitus finds competing explanations for the outbreak. Nero comes back only as the flames approach his residence. The Campus Martius, public buildings and imperial gardens are opened to the homeless.",[[12.636,41.535],[12.602,41.657],[12.548,41.774]]],
    ["supply","Ostia","Supplies for the homeless","15.39","Food comes from Ostia as well as neighbouring towns. Nero also reduces the price of grain. A rumour about a performance during the fire undercuts the effect of his measures."],
    ["clearance","Rome","Room to rebuild","15.40 15.43","Open ground helps arrest the first blaze. In the rebuilding, street widths and building heights are regulated. Nero promises colonnades and cleared sites."],
    ["return-load","Ostia","The return cargo","15.43","Ships that bring grain up the Tiber are to carry debris back down. The marshes at the port become the designated dumping ground. Tacitus describes a plan for using the empty return voyage."],
  ]);
  journey("fleet","Storm and conspiracy","XV.46–74",teal,"Two different dangers involve the fleet. After a fatal sailing order, the next threat to the emperor comes from an approach to one of the captains.",[
    ["deadline","Formiae","A deadline at sea","15.46","Nero has fixed a day by which the fleet must return to Campania. The pilots leave Formiae in heavy seas. Tacitus has just stressed the absence of war."],
    ["point","Misenum","Trying to round the cape","15.46","The sailors are trying to round the promontory when the wind catches the squadron. The mark indicates the objective of the manoeuvre. No successful rounding is claimed.",[[13.618,41.194],[13.716,41.089],[13.817,40.912],[13.957,40.82],[14.036,40.785]]],
    ["loss","Cumae","Ships ashore","15.46","A southwesterly drives the ships onto the shores of Cumae. Triremes and smaller craft are lost. Tacitus gives no individual wreck positions.","XV.46 gives the shore on which the ships were lost. Their precise position off the cape is unknown."],
    ["captain","Misenum","Epicharis approaches a captain","15.51","During a later stay in Campania Epicharis tries to win over officers of the fleet. She names no conspirators to Proculus. He cannot substantiate his report when confronted with her.","XV.51 opens a different episode. Misenum identifies the fleet whose officers Epicharis hopes to recruit."],
    ["villa","Baiae","A proposal refused","15.52","The conspirators want to strike during Nero’s visits to Piso’s villa. Piso objects to killing a guest at his table. Tacitus also reports a political explanation of his reluctance.","XV.52 concerns a proposed site. No attack takes place at the villa."],
    ["circus","Rome","An alternative plan","15.53","The plan shifts to the games for Ceres. Lateranus is to approach as a suppliant. Pliny places Antonia, Claudius’s daughter, alongside Piso in the plan. Tacitus records the claim with conspicuous reservations."],
    ["record","Senate House","Who gets to speak?","15.73 15.74","Nero addresses the Senate and issues a proclamation with recorded evidence and confessions. Tacitus accepts the existence of the conspiracy while preserving the dispute about the fate of individuals."],
  ]);
  journey("appeal","The last appeals","XVI.10–35",blue,"A plea at the emperor’s door, a sealed account at Cumae and a message from the Senate bring the reader to the last surviving conversation.",[
    ["watch","Formiae","Under surveillance","16.10","When his freedman turns accuser, Lucius Vetus retires to his estate. Soldiers watch him secretly. His daughter Pollutia is still grieving for her murdered husband."],
    ["doors","Neapolis","An audience refused","16.10","Pollutia goes at her father’s bidding but cannot gain access to Nero. She waits at his doors, alternating pleas with threats, and fails to move him.",[[13.72,41.27],[13.863,41.176],[14.043,41.136],[14.204,41.092],[14.231,40.962]]],
    ["message","Formiae","No hope of a hearing","16.11","Pollutia sends word that she has given up hope. Vetus refuses to make the emperor his principal heir. Three members of the family die together. The prosecution continues after burial.","XVI.11 returns to the father by a message. No route back for Pollutia is supplied."],
    ["seal","Cumae","A signet broken","16.19","A different accused man, Petronius, is detained at Cumae. He sends Nero a sealed account of the emperor’s conduct and breaks the ring so it cannot be used against others.","XVI.19 takes up the separate case of Petronius on the emperor’s journey to Campania."],
    ["cohorts","Senate House","An armed approach","16.27 daughter family sentence","Soldiers guard approaches to the Senate. Servilia is called in her father’s case. Soranus asks for separate hearings. The decision distinguishes banishment from a choice of death.","XVI.27–33 moves to the Senate proceedings against Thrasea, Soranus and their associates."],
    ["colonnade","Rome","The last turn","16.34 stop","News reaches Thrasea in his garden. He receives the quaestor in a colonnade and takes Helvidius and Demetrius inside. The surviving text breaks off as he turns towards Demetrius. No precise address survives here."],
  ]);
  const geographySources=[...sources,
    "https://whc.unesco.org/en/list/1708/",
    "https://www.unesco.it/wp-content/uploads/2016/10/TENTATIVE-LIST.pdf",
    "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
    "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/",
    "https://creativecommons.org/licenses/by/3.0/"];
  return {name:"Two hearings in Rome",sources:geographySources,scene,land,passages,anchors,
    note:"Libo faces the Senate. Claudius grants Asiaticus a hearing only in his chamber. The chains are an emblem. The two scenes at right imagine the settings, dress and gestures. At left the bend between Baiae and Rome is schematic. The river and shores follow modern Natural Earth outlines. The thin road through Tarracina is the Via Appia. Journeys connect stated endpoints schematically and skip changes of scene. The lake symbol marks the location of Fucinus. Pleiades points and relief symbols under CC BY 3.0 · L. Quilici and S. Quilici Gigli for Albanus 422826, N. Purcell for Simbruini 433120, Tifernus 433155, Tifata 433153, Massicus 432931 and Vesuvius 433189.",
    geography:{chart:"land",climate:"none",panels:{x:[880]},compass:[745,292],cartouche:[235,814],scale:{...fit.scale,label:"50 km in Italy"}},
    places:{settlements,titles,regions:{"Latium":[26,165,414,373],"Campanian shore":[479,414,400,487],"Italy":area,"Hearings":[880,0,520,960]}},
    books:books("Wikisource numbering. Books VII–X are lost after VI.51. XI.1 resumes under Claudius. The lines between the port and the capital give direction only. The arrest gives no intermediate stops. Via Appia follows UNESCO’s Rome to Capua corridor. Sailing lines, bends and the lake symbol are schematic. City points locate episodes at the scale of the town, including approaches and estates. Pleiades CSV identifiers accompany new locality points. Rome and Bovillae · L. Quilici and S. Quilici Gigli. Nola, Misenum and Baiae · N. Purcell. CC BY 3.0.",routes)};
}

// Three arrivals belong at one step in I.60. The later orders have
// different recipients and do not document three completed returns.
function rhine() {
  const {sources,cite,books}=witness();
  const travelers=[
    ["cohorts","Caecina",red],["later","Germanicus",blue],["horse","Cavalry",gold],
    ["fleet","Four legions",teal],["shore","Vitellius","#754676"],
  ].map(([id,name,color])=>({id,name,color}));
  const stations=[
    ["fosse","Drusus’s fosse","bank","Germanicus takes his ships into the channel named for his father."],
    ["bructeri","The Bructeri","join","Caecina takes forty cohorts through their country."],
    ["frisii","The Frisii","join","Pedo brings cavalry through Frisian territory."],
    ["lakes","The lakes","join bank","Both expeditions use the lakes."],
    ["amisia","Amisia","join split bank storm","A meeting and a parting in Book I. The fleet waits on the left bank in Book II."],
    ["luppia","Toward the Luppia","join","The army ravages the country between the two rivers."],

    ["bridges","Long Bridges","split","Caecina is advised to hurry through this stretch."],
    ["rhine","Rhine","split bridge","Some cavalry receive orders to make for the Rhine by the coast. Agrippina saves a bridge from destruction."],
    ["beach","Tidal shore","1.70","Vitellius takes two legions along the coast to lighten the ships. The shore floods."],
    ["refuge","High ground","1.70","Vitellius finds a way up and brings his men to a refuge for the night."],
    ["visurgis","Visurgis","1.70 brothers 2.10","This English text names the river at the reunion in I.70. In the next campaign it separates Arminius and Flavus."],
    ["ocean","Open sea","bank storm","Germanicus first sails through to the Amisia. On the return a storm breaks up the fleet."],
    ["chauci","Land of the Chauci","return","Germanicus’s own ship gets through. Crews returning on the ebb tide supply the vessels for a search."],
    ["marsi","The Marsi","2.25","A report that an eagle has been buried in a wood prompts Germanicus to send a force to recover it."],
    ["quarters","Winter quarters","recall","After an expedition that restores morale the troops return to their winter stations. The letters from Tiberius follow in the narrative."],
    ["triumph","Rome","triumph","The triumph brings images of rivers and mountains before spectators. Tacitus leaves the individual rivers unnamed in the procession."],
  ].map(([id,name,key,note],i)=>{
    const passage=cite(key,note);
    return {id,name,row:i+1,...passage,sublabel:passage.locator,note:passage.locator+" · "+note};
  });
  const panels=[
    {id:"meeting",label:"I · Three forces meet",unit:"step",min:1,max:14},
    {id:"storm",label:"II · The fleet scatters",unit:"step",min:1,max:11},
  ];
  const samples=[], legs=[];
  function mark(travelerId,position,stationId,id,kind,label,key,note,dashed=false) {
    const panel=panels[travelerId==="later"?1:0];
    const item={id,travelerId,stationId,panelId:panel.id,position,order:samples.length+1,unit:"step",clock:panel.label,
      kind,label,evidence:"primary",books:[title],...cite(key,note)};
    const prior=samples.findLast(s=>s.travelerId===travelerId);
    if (prior) legs.push({from:prior.id,to:id,refs:[...new Set([...prior.refs,...item.refs])],
      locator:[...new Set([prior.locator,item.locator])].join(" and "),note,...(dashed?{dashed:true}:{})});
    samples.push(item);
  }
  mark("cohorts",1,"bructeri","caecina","stop","40 cohorts","join","Caecina takes forty Roman cohorts through the Bructeri to distract the enemy.");
  mark("horse",2,"frisii","pedo","stop","Pedo","join","Pedo leads cavalry through the territories of the Frisii. Tacitus gives no count here.");
  mark("fleet",3,"lakes","ships","stop","4 legions","join","Germanicus puts four legions on board for the passage through the lakes.");
  // I.60 gives no priority to these arrivals. The middle traveler sits
  // on the rail first, leaving the two outside slots for the other arms.
  mark("horse",4,"amisia","mounts","arrival","Cavalry","join","The horsemen join the infantry and the ships in the same passage.");
  mark("cohorts",4,"amisia","foot","arrival","Infantry","join","Tacitus expressly brings the infantry, cavalry and fleet to the Amisia at the same time.");
  mark("fleet",4,"amisia","meeting","arrival","Fleet","join","All three parties meet here. The place along the river remains open.");
  mark("fleet",5,"luppia","advance","stop","Between rivers","join","The soldiers march on. The area ravaged extends between the Amisia and the Luppia.");
  mark("fleet",6,"amisia","embark","departure","Back aboard","split","Germanicus brings the army back to the Amisia and takes his legions aboard.");
  mark("horse",7,"amisia","part","departure","A part","split","The return instruction concerns only part of the cavalry. Tacitus does not name Pedo here.");
  mark("horse",8,"rhine","coast","uncertain","Coast order","split","Some cavalry are ordered to take the coast to the Rhine. Their arrival is left open.",true);
  mark("cohorts",9,"amisia","parting","departure","Caecina","split","At the return to the Amisia each division has its own instructions.");
  mark("cohorts",10,"bridges","hurry","uncertain","Advice","split","Caecina receives advice to move quickly past Long Bridges. No coordinates follow from it.",true);
  mark("cohorts",11,"rhine","rumour","report","Bridge saved","bridge","A rumour of disaster nearly costs the army the bridge. Agrippina keeps it open. Tacitus credits Pliny for the scene of her greeting returning legions.",true);
  mark("shore",12,"beach","vitellius","departure","Vitellius","1.70","The second and fourteenth legions leave the ships under Publius Vitellius. Germanicus hopes to ease navigation over shoals as the tide ebbs.");
  mark("shore",13,"refuge","night","stop","Overnight","1.70","A north wind and a high tide erase the boundary between field and sea. On higher ground the men spend a night without fire or adequate food.");
  mark("shore",14,"visurgis","daybreak","arrival","Rejoin fleet","1.70","Daylight lets the troops see land again. The English transcription names the Visurgis where they embark. Their return disproves a rumour that they drowned.");
  mark("later",1,"fosse","channel","departure","New voyage","bank","In a later campaign Germanicus takes his fleet through Drusus’s fosse.");
  mark("later",2,"lakes","crossing","stop","Lakes","bank","The voyage takes Germanicus through the lakes to the ocean.");
  mark("later",3,"ocean","outward","stop","Outward","bank","The fleet crosses open water on its way to the Amisia.");
  mark("later",4,"amisia","delay","stop","Several days","bank","Germanicus leaves the ships on the left bank. The troops need the right bank. Building bridges costs several days, with no exact count.");
  mark("later",5,"visurgis","voices","stop","Flavus","brothers 2.10","Arminius and Flavus call across the Visurgis. Stertinius restrains Flavus when the argument threatens to become a fight. The ships stayed on the Amisia.",true);
  mark("later",6,"amisia","return","departure","Most embark","storm","In high summer some legions set out by land. Germanicus embarks most of them and takes the fleet down the Amisia.",true);
  mark("later",7,"ocean","dispersal","stop","The storm","storm","Wind drives the ships apart and throws some onto islands. This is a later danger than the rumour at the Rhine bridge.");
  mark("later",8,"chauci","trireme","arrival","One trireme","return","Germanicus’s trireme alone gets through here. When battered ships return he has them repaired and sends them out to find survivors.");
  mark("later",9,"marsi","eagle","stop","Eagle","2.25","Rumours of the fleet’s loss raise hopes of war. Germanicus marches against the Marsi. Troops recover an eagle after Mallovendus identifies the wood. The march is a new operation.",true);
  mark("later",10,"quarters","letters","stop","Recall","recall","The soldiers return to winter quarters. Germanicus asks for another year. Tiberius presses him to come back for a triumph and offers a second consulship to be held in person.");
  mark("later",11,"triumph","procession","arrival","26 May","triumph","Germanicus celebrates his triumph with five children in the chariot. Spectators see mountains, rivers and battles in representation. Tacitus stresses that the war was treated as finished after the recall.",true);
  return {name:"Two returns from the Amisia",sources,
    note:"At I.60 all three parties meet at once. The dashed branches at I.63 show orders and advice. Agrippina keeps the bridge open. Vitellius brings two legions back to the ships after a separate flood. Book II follows Germanicus from the storm to the triumph.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Tacitus · Annals",edition:"I.60–70 · II.8–41",
      subtitle:"Which party comes back?",
      spec:{title:"Two returns from the Amisia",work:"Annals",ordinate:"stop-sequence",panels,travelers,samples,stations,legs,
        notes:["I.63 · The cavalry order names only some of the horsemen.","II.8 · The bridge delay lasts several days. No exact count survives."],
        colophon:"Steps follow the telling. A return to the same river gives no length of stay. Dashes mark orders or changes of scene."}},
    books:books("Church and Brodribb tradition. I.60 synchronizes the three arrivals. I.63 gives two directions for the return. II.8 records an unmeasured delay. I.70 uses the English page’s river name at the reunion. No station stands for a surveyed crossing. The final move skips from recall to procession in II.41.")};
}

function family() {
  const {sources,ref,cite,books}=witness();
  const nodes=[], edges=[], unions=[], names={};
  const parallels={
    augustus:"Augustus",claudius:"Claudius",caius:"Caligula",tiberius:"Tiberius",
  };
  function person(id,x,y,generation,name,epithet,key,note,house,extra={}) {
    names[id]=name;
    const {parallel, ...more}=extra, passage=cite(key,note);
    if (parallel) passage.refs.push(ref("https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Suetonius/12Caesars/"+parallels[parallel]+"%2A.html"));
    nodes.push({id,name,epithet,at:[x,y],generation,size:15,w:143,h:60,...passage,house,
      ...(house==="rule" && {major:true,solid:true}),...more});
  }
  person("augustus",360,134,0,"Augustus","Adopts Tiberius","adopt nola 1.8","Augustus requires his stepson Tiberius to adopt Germanicus in turn. At Nola news of his death comes with the transfer of authority. The will brought by the Vestals names two heirs.","rule");
  person("livia",610,134,0,"Livia","Julia Augusta","1.8 1.14 augusta","The will brings the widow into the Julian family. Senators seek further honours for her and Tiberius resists them. Her obituary returns to the marriage which brought two sons into Augustus’s orbit.","claus",{aliases:["Julia Augusta"]});
  person("father",868,134,0,"Tiberius Nero","Livia’s first husband","augusta end","The exile returns to Rome after the settlement with Sextus Pompeius. Tacitus names Nero as the father of the future emperor and recalls how the boy accompanied his father into exile.","claus");

  person("agrippa",115,242,1,"Marcus Agrippa","Augustus’s son-in-law","adopt 1.53","Twice in succession consul, Agrippa marries into the household. Suetonius, Augustus 63–65, lists the five children of his marriage with Julia and describes the adoption of their sons.","julian",{parallel:"augustus",w:159});
  person("daughter",335,242,1,"Julia the elder","Augustus’s daughter","1.53 3.24","Tacitus recalls her marriages to Agrippa and later Tiberius. Her father confines her on Pandateria and then at Rhegium. She dies in the new reign.","julian");
  person("tiberius",671,242,1,"Tiberius","Adopts Germanicus","adopt nola 1.24 end preference","Augustus requires the adoption although Tiberius has a son. A letter summons him home from the edge of Illyria. Tacitus cannot establish whether he found Augustus alive.","rule");
  person("drusus",957,242,1,"Drusus the elder","Tiberius’s brother","adopt wife end","Brother and sometime rival in popularity of Tiberius. Germanicus is his son by birth. Suetonius, Claudius 1.6, names the three children of his marriage who survived him.","claus",{parallel:"claudius",w:162});
  person("antonia",1180,242,1,"Antonia","Mother of Germanicus","3.3 3.18","Neither the histories nor the daily record reveal to Tacitus any conspicuous tribute by the bereaved mother. He offers possible reasons for her absence from the record.","claus");

  person("lucius",92,352,2,"Lucius Caesar","Spain in prospect","adopt end","Lucius is on his way to the armies in Spain when he dies. Both brothers had been marked out for consulships. Tacitus leaves room for more than one explanation of their early deaths.","julian",{w:126});
  person("gaius",232,352,2,"Caius Caesar","Back from Armenia","adopt end","The elder generation’s Caius dies on the return from Armenia while still suffering from a wound. His loss helps concentrate expectations on Tiberius.","julian",{w:127});
  person("postumus",381,352,2,"Postumus","Exiled to Planasia","adopt nola 1.6","Agrippa Postumus is the grandson kept under guard. A rumour of reconciliation with Augustus precedes the murder that Tacitus places first among the crimes of the new reign.","julian",{aliases:["Agrippa Postumus"],w:132});
  person("little-julia",529,352,2,"Julia the exile","Granddaughter","3.24 4.71","Augustus banishes both his daughter and granddaughter. Tacitus returns to the younger Julia at her death, after long exile, and describes the support she received from Augusta.","julian",{w:132});
  person("son",756,352,2,"Drusus the younger","The emperor’s son","1.24 2.43 3.31 4.8","Sent to the Pannonian mutineers, Drusus eventually shares a consulship with his father. When he dies, Germanicus’s children appear before the Senate in his place.","claus",{w:170});
  person("livilla",976,352,2,"Livia the younger","Germanicus’s sister","2.84 4.3 4.39 4.40","Also called Livilla in Suetonius, Claudius 1.6. Drusus’s widow presses Sejanus to keep his promise of marriage. Tiberius answers his request by considering the rivalries it could provoke.","claus",{parallel:"claudius",aliases:["Livilla"],w:165});
  person("bride",709,446,3,"Julia Drusi","Wife of Nero Caesar","3.29 4.60 6.27","The daughter of Drusus marries the eldest son of Germanicus. She tells her mother about her husband’s troubled nights. After Nero’s death her marriage to Rubellius Blandus provokes regret at Rome.","claus",{w:122});
  person("first-twin",838,446,3,"One twin","Dies in childhood","2.84 4.15","The birth delights the grandfather. When Tacitus records the death of one of the twins he leaves this child unnamed.","claus",{w:116});
  person("second-twin",981,446,3,"Young Tiberius","Drusus’s surviving son","2.84 4.15 candidates","The boy is nearest to Tiberius by blood but young. Suetonius, Tiberius 76, names him together with Caius as an equal heir to the estate. That document concerns property.","claus",{parallel:"tiberius",w:147});

  person("elder",603,542,2,"Agrippina the elder","Augustus’s grandchild","wife exit child 2.71 6.25","Germanicus persuades his pregnant wife to leave the camp with their son. Later he asks his friends to show Rome his widow and six children. Tacitus doubts the official version of her death.","julian",{w:183});
  person("germanicus",1067,542,2,"Germanicus","Son of Drusus","adopt wife exit younger preference","Pallas cites this adoption as a precedent. Suetonius, Caligula 7, distinguishes the six children who outlived Germanicus from three who died young.","rhine",{parallel:"caius",w:133});
  person("claudius",1196,542,2,"Claudius","Adopts Domitius","3.2 arrest match preference rename acclaim","Claudius goes to meet his brother’s ashes. After the lost books he already rules. Pallas persuades him to give Britannicus an older companion. The adopted son takes precedence.","rule",{w:107});
  person("messalina",1322,542,2,"Messalina","Appeals in vain","11.32 11.34 11.37 messalina","Sends the children to embrace their father. Narcissus interrupts her appeal to Claudius as their mother and later sends the order that leads to her death.","claus",{w:106});

  person("older-nero",99,657,3,"Nero Caesar","Eldest son","2.43 3.29 4.60 5.3 delay","This Nero marries Julia, daughter of Drusus. His wife relays his private words to her mother. After Augusta’s death a letter attacks him and his mother Agrippina.","rhine",{w:132});
  person("brother",231,657,3,"Drusus","Nero’s rival","4.60 5.10 6.23 6.24","Sejanus holds out hopes of empire to the younger brother. The young man seen in the islands gives a different account of his parentage. After Drusus dies, Tiberius has records of the prisoner’s words read out.","rhine",{w:110});
  person("caius",364,657,3,"Caius","Called Caligula","child 6.20 alarm retrospect","The little boy of the camp scenes becomes the compliant companion of Tiberius on Capreae. At Misenum he receives congratulations prematurely. XI.29 recalls a lost account of his assassination.","rhine",{aliases:["Caligula"],w:117});
  person("drusilla",494,657,3,"Drusilla","Marries Cassius","6.15","Tiberius chooses Lucius Cassius from a long-established plebeian family. A letter to the Senate announces two marriages among the daughters of Germanicus.","rhine",{w:115});
  person("sister",620,657,3,"Julia","Marries Vinicius","6.15","The second bride in the emperor’s announcement marries Marcus Vinicius of Cales. Tacitus comments on his eloquence and the contrast between the two grooms’ families.","rhine",{w:115});
  person("julia",775,657,3,"Julia Agrippina","Germanicus’s daughter","4.75 younger match 12.7 palace 14.7 14.8","First married to Cneius Domitius, she later marries her uncle Claudius. She plans her son’s marriage to Octavia and detains Britannicus at the succession. The fleet commander later attacks her at home.","rhine",{w:162});
  person("aenobarbus",967,657,3,"Cn. Aenobarbus","Nero’s father","4.75 match","Tiberius arranges the match with Germanicus’s daughter and notes the groom’s descent through his grandmother Octavia. Tacitus identifies him as the father when Agrippina seeks another match for their son.","domus",{aliases:["Cneius Domitius"],w:148});
  person("octavia",1155,657,3,"Octavia","Claudius’s daughter","match 12.9 12.58 14.63 14.64","Her betrothal to Silanus gives way to a match with Domitius. The marriage follows the adoption. Under sentence on Pandataria, she appeals to her kinship with the man who divorced her.","claus");
  person("britannicus",1310,657,3,"Britannicus","Kept inside","preference rename palace 13.16 funeral","Claudius’s son loses supporters after the adoption. Agrippina detains him while favourable bulletins go out. His burial follows his death on the same night.","claus",{w:118});
  person("nero",922,784,4,"Nero","Born Domitius","match rename acclaim 14.60 16.6","Adoption gives Domitius the name Nero. At noon on 13 October he emerges from the palace. The soldiers acclaim him before the Senate follows. His marriage to Octavia ends in divorce.","rule",{aliases:["Domitius"]});
  person("poppaea",683,784,4,"Poppaea","Also named Augusta","14.60 15.23 16.6","Poppaea marries Nero after Octavia’s divorce. Mother and infant share an imperial title. Tacitus attributes the pregnant Poppaea’s death to Nero’s violence and rejects a report of poison.","domus");
  person("infant",802,894,5,"Augusta","Born at Antium","15.23","Nero welcomes his daughter at the colony where he was born. Vows, games and a temple decree give way within four months to proposals for honours to the dead child.","domus");

  const marry=(a,b,at,children,busY,note)=>unions.push({partners:[a,b],at,kind:"marriage",children,busY,note});
  marry("augustus","livia",[485,134],[],undefined,"V.1 · Livia brings children by an earlier marriage to the household. She has no further issue.");
  marry("livia","father",[739,134],["tiberius","drusus"],190,"I.3, V.1 and VI.51 · The two stepsons. Augustus adopts Tiberius after the death of Drusus.");
  marry("agrippa","daughter",[229,242],["lucius","gaius","postumus","little-julia","elder"],296,"I.3, I.41 and I.53 · Suetonius, Augustus 64, supplies the full sibling list.");
  marry("daughter","tiberius",[503,242],[],undefined,"I.53 · Julia’s later marriage. Tacitus recalls her contempt for Tiberius while her two sons still prospered.");
  marry("drusus","antonia",[1071,242],["livilla","germanicus","claudius"],295,"I.33, II.84 and III.2–3 · Suetonius, Claudius 1.6, identifies all three surviving children.");
  marry("son","livilla",[867,352],["bride","first-twin","second-twin"],402,"II.84, III.29, IV.15 and IV.60 · A daughter and twin sons. Only one twin survives to be considered for the succession.");
  marry("elder","germanicus",[837,542],["older-nero","brother","caius","drusilla","sister","julia"],579,"I.33, I.40–41, II.71 and Suetonius, Caligula 7 · The six children who survived their father.");
  marry("claudius","messalina",[1259,542],["octavia","britannicus"],618,"XI.32–34 · Messalina appeals to her husband as the mother of these two children.");
  marry("nero","octavia",[1115,784],[],undefined,"XII.58 and XIV.60 · The marriage ends with Nero’s charge of barrenness.");
  marry("poppaea","nero",[802,784],["infant"],836,"XIV.60 and XV.23 · The new wife and their daughter both receive the name Augusta.");
  const tie=(from,to,kind,label,note,via)=>edges.push({from,to,kind,label,note,via,pinLabel:!!label});
  tie("augustus","daughter","parent",undefined,"I.53 · Julia’s father orders her exile.");
  tie("augustus","tiberius","adoptive","Adopts","I.3 · Augustus takes his stepson as a son.");
  tie("tiberius","son","parent",undefined,"I.24 and III.31 · Tiberius sends his son to Pannonia and later shares a consulship with him.");
  tie("tiberius","germanicus","adoptive","Adopts","I.3 · Augustus requires Tiberius to adopt Germanicus.",[[636,301],[636,494],[981,494]]);
  marry("julia","aenobarbus",[865,657],[],undefined,"IV.75 · Tiberius directs that this marriage be celebrated at Rome.");
  marry("julia","claudius",[970,589],[],undefined,"XII.3 and XII.7 · Agrippina is the emperor’s niece. Claudius secures a change in the marriage law.");
  unions.at(-1).bridge=true;
  tie("julia","nero","parent","Mother","XII.3 · Domitius is Agrippina’s son.");
  tie("aenobarbus","nero","parent","Father","XII.3 · Tacitus names Cneius as the boy’s father.");
  tie("claudius","nero","adoptive","Adopts","XII.26 · Adoption gives Domitius the name Nero.",[[1203,607],[1064,607],[1064,708]]);
  const routes=[];
  const trail=(...args)=>routes.push(reading(cite,names,...args));
  trail("heirs","The will and the watch","I.3–8",red,"Separate the sequence of deaths from the names in the will. The document appears after the new emperor has already issued orders.",[
    ["kin","agrippa","adopt","A second son-in-law","Augustus accepts Agrippa into the family after Marcellus dies. He is building on a military partnership already marked by consecutive consulships."],
    ["spain","lucius","adopt","A journey cut short","Before the two boys have left childhood Augustus seeks consulships for them. Lucius never reaches the Spanish armies."],
    ["wound","gaius","adopt","The second loss","Caius dies on the return from Armenia. Tacitus sets Livia’s possible treachery beside the possibility of fate, without deciding between them."],
    ["recall","postumus","nola","A rumoured reconciliation","A story circulates about a secret visit by Augustus to his grandson’s island. It raises hopes of a recall. Tacitus declines to settle what passed there."],
    ["letter","livia","nola","A guarded house","Livia summons her son by letter and guards the approaches to the house at Nola. Reassuring bulletins precede the single announcement of death and succession."],
    ["watch","tiberius","1.6 1.7","Who gave the order?","Tiberius disclaims the order to kill Postumus. In Rome his modest proclamation as tribune contrasts with his readiness to give the guard its watchword."],
    ["will","augustus","1.8","Two named heirs","The Vestals bring the will to the Senate. Grandchildren and great-grandchildren stand behind Tiberius and Livia in the order of inheritance."],
  ]);
  trail("twins","The claim by birth","I.24–VI.46",blue,"Follow the expectations attached to the emperor’s son and then to his two boys. The news of their birth reaches an audience still mourning Germanicus.",[
    ["mission","son","1.24 1.25","The father’s voice","Drusus takes leading men and a guard to the mutineers. In a lull in the shouting he reads the letter in which his father recalls service with these legions."],
    ["affinity","tiberius","2.43 2.44","A preference described","Tacitus ascribes the emperor’s preference to the bond of blood. He goes on to distinguish the rivalry of the households from the relations between the two princes."],
    ["birth","livilla","2.84","Two children at once","The emperor celebrates an unusual birth. The people read the twins’ arrival as a further setback for Germanicus’s grieving family."],
    ["consul","son","3.31","Colleagues in office","Drusus serves his second consulship alongside his father in his fourth. Tacitus contrasts their relationship with the earlier shared office of Tiberius and Germanicus."],
    ["loss","first-twin","4.15","One boy dies","The death of a twin is recorded as a further blow after Drusus’s death. Tacitus places it beside the loss of a close friend of the emperor."],
    ["child","second-twin","candidates","Near in blood","The surviving son is still a child when Tiberius weighs the succession. The advantage in years and popularity lies with the son of Germanicus."],
  ]);
  trail("brothers","The sons of Germanicus","II.71–VI.50",teal,"The Senate is asked to stand in place of a father. Sejanus later offers one brother advancement at the other’s expense.",[
    ["plea","germanicus","2.71","The dying request","Germanicus asks his friends to set his six children before the people. He appeals to their mother’s descent from Augustus as well as her marriage to him."],
    ["early","older-nero","3.29","Five years early","Tiberius seeks leave for Nero to stand for the quaestorship five years ahead of time. The announcement of his marriage to the daughter of Drusus increases the rejoicing."],
    ["fathers","tiberius","4.8","A public guardianship","The dead Drusus had been asked to raise the boys as his own. Tiberius now takes them by the hand and asks senators to act as fathers to them."],
    ["whispers","bride","4.60","An intimate route to Sejanus","When her husband cannot sleep, Julia passes on even his sighs. Her mother Livia relays the reports to Sejanus. A marriage once greeted with delight has given his opponents access to Nero’s private life."],
    ["rival","brother","4.60","An offer from Sejanus","Drusus is encouraged to imagine his elder brother removed. Tacitus says that Sejanus is already considering the eventual ruin of the younger as well."],
    ["letter","elder","5.3 delay","An accusation read","A letter attacks mother and son after Augusta’s death. The surviving debate stops short of a final sentence. Part of the account is lost here."],
    ["record","brother","6.23 6.24","The prisoner’s words","After Drusus starves to death, the disclosure of years of observation appals listeners. Even private murmurs had entered the record."],
    ["rally","caius","6.20 alarm","A premature greeting","The brother who kept silent about the family’s ruin receives congratulations at Misenum. Word that Tiberius has revived abruptly changes the scene."],
  ]);
  trail("marriages","Marrying into power","IV.75–XII.58",gold,"Compare how Tiberius arranges three marriages and how one of the brides comes to arrange another match for the next generation.",[
    ["rome","julia","4.75","Chosen for Domitius","Tiberius gives Germanicus’s daughter to a man who can count Augustus as a great-uncle. He orders the marriage to be celebrated in Rome."],
    ["cassius","drusilla","6.15","The house of Cassius","Tiberius also arranges this marriage. The groom’s family is ancient but plebeian and his father has reared him strictly."],
    ["vinicius","sister","6.15","A husband from Cales","For Julia the emperor chooses the son and grandson of consuls. He gives both husbands a restrained commendation in his letter to the Senate."],
    ["vacancy","messalina","messalina younger","A vacant marriage","The emperor learns at dinner of Messalina’s death. The next book opens with freedmen divided over the choice of her replacement."],
    ["uncle","claudius","match 12.7","A decree for an uncle","Visits by a niece give her influence before marriage. Claudius then asks for a general decree allowing men to marry their brothers’ daughters."],
    ["bride","octavia","12.9 12.58","A betrothal fulfilled","Betrothal makes Domitius the emperor’s prospective son-in-law and the equal of Britannicus. He is sixteen when he marries Octavia as Nero."],
  ]);
  trail("gates","The two sons of Claudius","XII.25–XIII.17",red,"Pallas recommends the adoption as protection for Britannicus. At the gates of the palace and later at dinner the two boys’ positions diverge.",[
    ["model","germanicus","preference","An earlier adoption","In Pallas’s argument the existence of a son by birth is precisely what makes Tiberius’s adoption of Germanicus useful as a precedent."],
    ["decree","claudius","preference rename","A new name in law","Claudius repeats the argument before the Senate. The law brings Domitius into the Claudian family under the name Nero."],
    ["dress","nero","12.41","A public contrast","Nero is given the dress of manhood early. At the circus his triumphal attire contrasts with the childhood dress of Britannicus."],
    ["inside","julia","palace","Held at the bedside","While encouraging reports circulate Agrippina embraces Britannicus and keeps him from leaving. She detains the sisters as well."],
    ["gate","nero","acclaim","The soldiers’ answer","At noon on 13 October the doors open. Some soldiers reportedly look for Britannicus. Nero’s reception at the camp precedes the Senate’s decrees."],
    ["drink","britannicus","13.14 13.16 funeral","The forgotten heir","Agrippina invokes the claim of Claudius’s son against Nero. At dinner poison enters an already tasted drink with the cooling water. Burial comes that same night."],
  ]);
  trail("augustae","Two titles at Antium","XIV.60–XVI.6",blue,"Nero’s second marriage produces a mother and daughter with the same title. Follow the funeral honours that survive them both.",[
    ["divorce","octavia","14.60 14.63","Two incompatible claims","Barrenness is the reason given for divorce. The later edict alleges an abortion. Tacitus points out the inconsistency as Octavia is sent to Pandataria."],
    ["head","poppaea","14.64","A proof of death","After the condemned Octavia appeals to her family connections and dies, her severed head is taken to Rome for Poppaea to see."],
    ["vows","nero","15.23","Vows fulfilled","Nero celebrates a birth at his own birthplace. Senators have already offered vows for Poppaea’s safety and now vote thanksgiving and games."],
    ["temple","infant","15.23","Less than four months","Before four months pass, the daughter given the title Augusta has died. The Senate turns from a temple for fertility to honours for the child."],
    ["tomb","poppaea","16.6","The Julian tomb","Tacitus rejects the poison story. The pregnant empress’s body is embalmed and taken to the Julian tomb. Nero speaks at her public funeral."],
  ]);
  function detail(x,y,name,key,note,words) {
    return {name,...cite(key,note),marks:[{at:[x,y],text:name,size:20,fill:"trim"},
      ...words.map((text,i)=>({at:[x,y+24+20*i],text,size:16,italic:true}))]};
  }
  const vignettes=[
    detail(147,104,"I.5 · Nola","nola","One announcement joins two pieces of news. The timing of Tiberius’s arrival remains uncertain.",["One report announces both","the death of Augustus and","the power of Tiberius."]),
    detail(1194,105,"VI.50 · Misenum","alarm","Caius receives congratulations before word comes that Tiberius is recovering.",["16 March · Congratulations","reach Caius too soon.","Tiberius stirs again."]),
    detail(260,447,"XII.25 · Pallas argues for a second son","preference","Pallas says Tiberius adopted Germanicus although he had children. He asks Claudius to do the same for the sake of the young Britannicus.",["Tiberius already had a son of his own.","He still adopted Germanicus."]),
    detail(165,786,"Books VII–X","end arrest retrospect","The narrative resumes under Claudius. No surviving passage here shows his accession.",["Four books are lost.","When the story resumes,","Claudius already rules."]),
    detail(426,786,"XII.69 · Noon","palace acclaim","Some reportedly ask after Britannicus as Nero comes out on 13 October. The soldiers hail Nero before the Senate follows.",["13 October · Nero comes out.","The soldiers acclaim him.","The Senate follows."]),
    detail(1190,815,"XV.23 · Antium","15.23","Nero bestows the name Augusta on his daughter as well as her mother.",["Two Augustae at once.","Within four months the Senate","mourns the child."]),
  ];
  vignettes[3].refs.push(ref(source.source.url));
  return {name:"A son by adoption",sources,note:"Trace the broken adoption lines from Augustus to Tiberius and Germanicus. Pallas recalls the precedent to secure a place for Domitius, the future Nero. The six children under Germanicus survived him. Siblings are grouped by branch, with room for two generations beside the long adoption line.",
    geography:{chart:"genealogy",cartouche:[700,45],subtitle:"Pallas cites a precedent · XII.25",nodes,edges,unions,vignettes,
      houses:[["rule","Adopters and Nero",red],["julian","Julia and her children",gold],["claus","Claudian households",blue],
        ["rhine","Germanicus and his children",teal],["domus","Nero’s family","#794260"]].map(([id,name,color])=>({id,name,color}))},
    books:books("Selected marriages and lines of descent in the Annals. Suetonius, Augustus 63–65, Claudius 1.6 and Caligula 7, checks the sibling groups. His Tiberius 76 names the young grandson in the will. No lost narrative of succession is supplied from these parallel lives. Books VII–X are lost. Tacitus resumes with Claudius in power.",routes)};
}

for (const [id, build] of [
  ["tacitus",hearing],
  ["tacitus-timeline",chronicle],
  ["tacitus-land",italy],
  ["tacitus-itinerary",rhine],
  ["tacitus-kin",family],
]) if (!process.argv[2] || path.basename(process.argv[2]) === id) write(id,build());
