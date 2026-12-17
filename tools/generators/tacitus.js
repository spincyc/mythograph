// node tools/generators/tacitus.js [data/tacitus[-VIEW]]
// Keep the paper, the procedural order and the benefit on separate marks.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { plateLimit, renderThumbSVG } = require("../build");
const { compile } = require("../data");
const { tree } = require("../kit/tree");
const { fitProjection } = require("../fit-projection");
const M = require("../kit/map");
const { arc, box, group, line, ring, shape, times, column, stairs, turned } = require("../kit/shapes");
const { person, crowd, chair } = require("../kit/figures");
const source = require("../../research/expansion-v5/tacitus.json");
const title = "Tacitus, Annals";
const common = { companion: "tacitus", title, author: "Tacitus", category: "Literary & historical", preview: [0,0,1400,960] };
const red = "#963730", teal = "#176364", gold = "#885b14", blue = "#314d72";
const roman = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI"];

// Build a local source list for each view. An anchor points to the section
// itself, including when two passages bear on one reading.
function witness() {
  const sources = [];
  function ref(url) {
    if (!sources.includes(url)) sources.push(url);
    return sources.indexOf(url);
  }
  function cite(key, note) {
    const locators = [], refs = [];
    for (const k of key.split(" ")) {
      const anchor = source.anchors.find(a => a.id === k);
      assert.ok(anchor,k);
      const [book, section] = anchor.section.slice(1).split(".");
      locators.push(roman[book] + "." + section);
      refs.push(ref(anchor.url));
    }
    return { locator: locators.join(", "), refs, note };
  }
  const books = (limits, routes = []) => [{ title, sources, limits, routes }];
  return { sources, ref, cite, books };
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
  card("catus",a,305,188,78,"Firmius Catus","Encourages Libo","catus","Tacitus says Libo’s friend Catus encouraged him to consult astrologers and interpreters of dreams, then gathered people to testify.",{shape:"plain"});
  card("junius",b,305,188,78,"Junius","A second disclosure","inform","Libo has approached Junius about summoning the dead. Junius goes to Fulcinius Trio.",{shape:"plain"});
  card("flaccus",a,455,194,78,"Flaccus","An imperial confidant","inform","Flaccus Vescularius, closer to Tiberius than Catus is, carries the accusation to the emperor.",{tint:"teal"});
  card("trio",b,455,194,78,"Fulcinius Trio","Asks for an inquiry","inform charge","Trio takes Junius’s information to the consuls. Follow him down to the later prosecution of Piso and see where his part ends.",{tint:"blue"});
  card("emperor",a,615,194,86,"Tiberius","Declines an audience","inform hearing","Tiberius declines to meet Catus. In the Senate he reads out the charges and the accusers’ names.",{shape:"round",tint:"teal"});
  card("consuls",b,615,194,86,"The consuls","The Senate assembles","inform hearing","Trio asks the consuls for a Senate inquiry. Libo comes to the hearing without the advocate he has tried to secure.",{shape:"round",tint:"blue"});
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
  text(149,805,"III.13–14",18,"heading");
  text(149,843,"Piso’s trial",29);
  card("spain",440,829,276,98,"Trio on Spain","Intrigue and extortion","charge",spain,{size:25,tint:"blue"});
  link("trio","spain","Trio accuses again","inform charge","In the case against Piso, Trio speaks about Spain. The poisoning allegation has other speakers.",{onFocus:"trio",tint:"blue",line:"dashed",bend:"elbow",via:[[496,455],[496,756],[440,756]]});
  card("poison",809,829,344,98,"Poisoning alleged","Servaeus, Veranius and Vitellius","charge",poison,{size:25,line:"dashed"});
  card("doubt",1212,829,267,98,"Weak evidence","Tacitus on poisoning","defence",doubt,{size:25,shape:"plain"});
  link("poison","doubt","One weak charge","charge defence",doubt,{weight:2});
  return {name:"Libo’s accusers", sources, note:"Read the two disclosures downwards. Open Trio to follow him into Piso’s trial. The open rings on the paper keep attribution and denial together. The laurels frame the beneficiaries of a prosecution that continues after Libo’s death.",
    geography:{chart:"diagram",archetype:"board",cartouche:[250,108],subtitle:"A disputed hand and a divided estate",spec},
    books:books("Wikisource, based on Church and Brodribb. II.30–32 leaves authorship open. The paper and laurels are emblems. No sum or proportion appears in the account.")};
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
  const tracks = [
    ["report","Reports","Claims and doubts",teal],
    ["act","Power","Who can decide",red],
    ["end","Afterwards","What survives",blue],
  ].map(([id,label,sublabel,tint]) => ({id,label,sublabel,tint,kind:"thread"}));
  const eras=[], segments=[], events=[], ticks=[];
  function run(id,label,rows,last=false) {
    const t0=events.length+.5, t1=t0+rows.length;
    segments.push({id,t0,t1,mode:"linear",weight:rows.length,breakAfter:!last});
    eras.push({id,segment:id,label,t0,t1});
    for (const [key,track,name,note,kind="milestone",disputed=false] of rows) {
      const t=events.length+1, passage=cite(key,note);
      events.push({id:key,track,name,segment:id,era:id,t,readingOrder:t,date:passage.locator,
        ...passage,kind,certainty:disputed?"disputed":"canonical",major:true,books:[title]});
      if (t === t0+.5 || t===t1-.5 || (t-t0-.5)%2===0 && t<t1-1.5)
        ticks.push({segment:id,t,label:passage.locator,major:true});
    }
  }
  run("senate","I–V · From a paper to a book",[
    ["law","report","Words as treason","Tacitus traces the change that lets charges of treason reach writings as well as actions."],
    ["marcellus","act","A split decision","Marcellus is acquitted of treason. The question of extortion goes to a commission.","divergence"],
    ["inform","report","Two disclosures","Catus speaks through Flaccus to Tiberius. Junius speaks to Trio, who seeks an inquiry."],
    ["hearing","act","The names read","Tiberius reads out the charges and accusers in the Senate. Accounts differ on whether Libo is feigning illness."],
    ["paper","report","Libo denies it",denial+" Tiberius orders a sale so that people enslaved by Libo may be questioned under torture.","divergence",true],
    ["posthumous","act","Libo dies",death,"death"],
    ["rewards","end","Estate divided","Libo’s accusers share his property. A separate motion commemorates his death on 13 September.","revelation"],
    ["body","report","Poison at Antioch?","Onlookers disagree about the signs on Germanicus’s body before cremation.","divergence",true],
    ["charge","act","Piso accused","Trio raises older charges concerning Spain. "+poison],
    ["defence","report","A weak charge",doubt],
    ["piso","end","A sealed paper","Piso seals a paper at home. He is found dead.","death"],
    ["letter","report","A second letter?","Tacitus declines to confirm either the reported instructions from Tiberius or the story of an executioner. Keep the rumoured letter separate from the paper at III.15.","milestone",true],
    ["cordus","act","Cordus accused","Secundus and Natta accuse Cremutius Cordus over his history."],
    ["copies","end","Hidden copies","A decree orders the history burned. Readers conceal copies and the text later reaches publication.","discovery"],
    ["delay","act","Sentence deferred","The Senate stops short of a final sentence. The next surviving words belong to another moment."],
  ]);
  run("fragment","V–VI · A broken thread",[
    ["resume","report","A speech in progress","A fragment about Sejanus resumes after the loss. The English edition retains the older numbering here."],
    ["candidates","act","Three considered","Tiberius weighs the claims of two grandsons and of Claudius."],
    ["alarm","report","News from Misenum","On 16 March Caius receives congratulations before word comes that Tiberius has rallied."],
    ["end","end","Tiberius","Tacitus closes his account of Tiberius. Books VII–X are lost.","death"],
  ]);
  run("palace","XI–XVI · Doors and hearings",[
    ["chamber","act","A private hearing","Claudius hears Asiaticus in his chamber. Messalina is present. The Senate never hears the defence."],
    ["retrospect","report","A missing account","Tacitus refers back to the killing of Caius. His earlier narrative of it is lost."],
    ["rename","act","Nero adopted","Claudius adopts Domitius, who takes the name Nero. Britannicus loses supporters."],
    ["palace","report","Good news issued","Favourable bulletins come out while Agrippina detains Britannicus and his sisters."],
    ["acclaim","end","Nero acclaimed","The gates open at noon on 13 October. Some soldiers reportedly ask about Britannicus. Acclamation comes before the Senate’s decrees.","convergence"],
    ["fire","report","Who lit the fire?","Tacitus finds both accident and imperial design in his sources.","divergence",true],
    ["daughter","act","Servilia called","Servilia’s inquiry about her family’s safety enters the case against her father."],
    ["family","report","A father’s plea","Soranus asks that his daughter’s case be heard separately from his own. Egnatius testifies against Soranus."],
    ["sentence","act","The Senate rules","The Senate distinguishes banishment from a choice of death."],
    ["stop","end","Thrasea turns","Thrasea turns to Demetrius. The surviving passage breaks off before any reply.","milestone"],
  ],true);
  const links = [
    ["posthumous","rewards","After death","The Senate pursues the case even after Libo dies. The property goes to his accusers."],
    ["body","defence","Signs of poison","The disputed signs at Antioch and the weak evidence at trial are two different judgments."],
    ["cordus","copies","A decree evaded","The order to burn the book fails to extinguish it."],
    ["palace","acclaim","Doors open","Agrippina keeps Britannicus inside before Nero appears at noon."],
    ["family","sentence","Two cases?","Soranus asks for a separation before the Senate gives its decision."],
  ].map(([from,to,label,note])=>({from,to,label,shortLabel:label,kind:"convergence",books:[title],...cite(from+" "+to,note)}));
  const chronology = {
    basis:"The sequence follows selected sections in the Wikisource translation. Read II.30–32 across the three lines. Libo contests the handwriting, the Senate pursues the case after his death and the accusers receive his estate.",
    uncertainty:"Steps count passages. The breaks mark a loss after V.5 and the missing Books VII–X. V.6 opens mid-speech. At XVI.35 the text ends as Thrasea turns to Demetrius.",
    refs:[ref(source.source.url),...cite("paper posthumous rewards delay resume end chamber stop").refs],
  };
  return {name:"What outlives a hearing?",sources,note:"Read from left to right in Tacitus’s order. The lower line follows the fate of a defendant, a book or even a passage after the authorities have spoken. Double strokes mark losses in the text.",
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,42],calendar:"Selected sections in reading order",chronology,
      annotations:[
        {at:[182,171],width:297,title:"II.30 · A disputed hand",text:"Libo denies the handwriting. A change of owner makes it possible to question those enslaved by Libo under torture."},
        {at:[493,171],width:236,title:"III.15–16 · Two papers",text:"Piso seals one. Tacitus will not vouch for the letter of orders."},
        {at:[657,375],width:253,title:"V.5–6 · A gap in the debate",text:"The Senate postpones judgment. The next fragment opens mid-speech."},
        {at:[181,621],width:183,title:"II.31 · At home",text:"Libo dies. The Senate goes on."},
        {at:[172,758],width:198,title:"II.32 · Who gains?",text:"The accusers divide his property."},
        {at:[437,451],width:275,title:"III.13 · Two sets of speakers",text:"Trio raises Spanish charges. Servaeus, Veranius and Vitellius allege poisoning."},
        {at:[700,727],width:227,title:"After VI.51 · Four books lost",text:"When the account resumes, Claudius already holds power."},
        {at:[992,174],width:339,title:"XII.68–69 · At the palace",text:"Britannicus stays inside. At noon Nero comes out. The soldiers hail him before the Senate issues its decrees."},
        {at:[1146,736],width:197,title:"XVI.35 · The last turn",text:"Thrasea faces Demetrius. Here the account breaks off."},
      ],
      tracks,events,links,eras,axis:{ticks},scale:{segments,xLeft:163,xRight:1348,breakGap:38}},
    books:books("Sections follow the English transcription based on Church and Brodribb. Reports are placed where Tacitus tells them. Intervals between sections have no calendar scale.",
      [{name:"From Marcellus to Thrasea",stops:events.map(e=>e.name),refs:sources.map((_,i)=>i),note:"In II.31 Libo’s death fails to end the case. In IV.35 a book survives the decree to burn it. In XVI.35 it is Tacitus’s own account that breaks off."}])};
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
  // M.trace(file,[11.7,40,15,42.7],{reach:.004}) and names:["Tevere"] for rivers.
  const water=require("../../data/tacitus-land/waters.json");
  const land={coast:M.shores(projection,water.land),rivers:M.streams(projection,water.rivers)};
  const settlements={}, controls=[], credit={}, refsByName={};
  for (const [key,name,offset] of [
    ["rome","Rome",[19,-9]],["bovillae","Bovillae",[-14,14]],["misenum","Misenum",[21,26]],
    ["baiae","Baiae",[17,-8]],["nola","Nola",[-15,8]],
  ]) {
    const p=source.places.find(p=>p.id===key), [lon,lat]=p.lonLat, at=projection.at(lon,lat);
    settlements[name]={at,offset,kind:"city",major:key==="rome"||key==="baiae"};
    controls.push({id:name,at,lon,lat});
    refsByName[name]=ref(p.url);
    credit[name]=p.creators;
  }
  const fit=fitProjection({kind:"equirectangular",controls,barAtLatitude:41.335,scale:{distance:50,units:"km"}});
  assert.ok(fit.maxResidual<4&&!fit.inversions.length);
  const titles={
    "Tiber":[222,126,-66,18,"river"],"Tyrrhenian Sea":[279,583,30,27,"sea"],
    "Adriatic Sea":[825,51,33,16,"sea"],"Campania":[668,553,-8,26,"plain"],
    "XI.1 · Under guard":[418,371,39,20,"warning"],
    "I.5 · Augustus":[786,612,0,17,"chamber"],"VI.50 · Tiberius":[675,774,0,17,"chamber"],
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
    return line(link.map(([x,y])=>[x+485+dx,y+112+dy]),3.25);
  });
  titles["Asiaticus in chains"]=[485,202,0,25,"chamber"];
  titles["Baiae to Rome"]=[485,232,0,19,"chamber"];
  const scene=group(court,chain);
  land.roads=[{kind:"track",points:[anchors.Baiae,...via,anchors.Rome]}];
  const passages=[{from:"Baiae",to:"Rome",directed:true,via},
    {from:"Rome",to:"Imperial chamber",directed:true,break:"XI.2 takes us inside the hearing. The margin imagines the room."},
    {from:"Nola",to:"Senate House",directed:true,break:"II.29 takes up Libo’s prosecution in the illustrated margin, long after the news from Nola in I.5."},
    {from:"Senate House",to:"Bovillae",directed:true,break:"II.41 records a commemoration of Augustus after the prosecution of II.29–32."},
    {from:"Bovillae",to:"Misenum",directed:true,break:"VI.50 turns to news of another emperor’s death."}];
  const geographySources=[...sources,
    "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
    "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/",
    "https://creativecommons.org/licenses/by/3.0/"];
  return {name:"Two hearings in Rome",sources:geographySources,scene,land,passages,anchors,
    note:"Libo faces the Senate. Claudius grants Asiaticus a hearing only in his chamber. The chains are an emblem. The two scenes at right imagine the settings, dress and gestures. At left the bend between Baiae and Rome is schematic. The river and shores follow modern Natural Earth outlines. Pleiades supplies locality points under CC BY 3.0.",
    geography:{chart:"land",climate:"none",panels:{x:[880]},compass:[745,292],cartouche:[235,814],scale:{...fit.scale,label:"50 km in Italy"}},
    places:{settlements,titles,regions:{"Italy":area,"Hearings":[880,0,520,960]}},
    books:books("I.5, II.29–32, II.41, VI.50 and XI.1–2 follow Wikisource. The arrest gives no intermediate stops. The five Pleiades positions identify settlements only. Rome and Bovillae · L. Quilici and S. Quilici Gigli. Nola, Misenum and Baiae · N. Purcell. CC BY 3.0.",routes)};
}

// Three arrivals belong at one step in I.60. The later orders have
// different recipients and do not document three completed returns.
function rhine() {
  const {sources,cite,books}=witness();
  const travelers=[
    ["cohorts","Caecina",red],["fleet","Four legions",teal],["later","Germanicus",blue],["horse","Cavalry",gold],
  ].map(([id,name,color])=>({id,name,color}));
  const stations=[
    ["fosse","Drusus’s fosse","bank","Germanicus takes his ships into the channel named for his father."],
    ["bructeri","The Bructeri","join","Caecina takes forty cohorts through their country."],
    ["frisii","The Frisii","join","Pedo brings cavalry through Frisian territory."],
    ["lakes","The lakes","join bank","Both expeditions use the lakes."],
    ["amisia","Amisia","join split bank storm","A meeting and a parting in Book I. The fleet waits on the left bank in Book II."],
    ["luppia","Toward the Luppia","join","The army ravages the country between the two rivers."],
    ["visurgis","Visurgis","brothers","The river separates two brothers. Arminius and Flavus speak from opposite sides."],
    ["bridges","Long Bridges","split","Caecina is advised to hurry through this stretch."],
    ["rhine","Rhine","split bridge","Some cavalry receive orders to make for the Rhine by the coast. Agrippina saves a bridge from destruction."],
    ["ocean","Open sea","bank storm","Germanicus first sails through to the Amisia. On the return a storm breaks up the fleet."],
    ["chauci","Land of the Chauci","return","Germanicus’s own ship gets through."],
  ].map(([id,name,key,note],i)=>{
    const passage=cite(key,note);
    return {id,name,row:i+1,...passage,sublabel:passage.locator,note:passage.locator+" · "+note};
  });
  const panels=[
    {id:"meeting",label:"I · Three forces meet",unit:"step",min:1,max:11},
    {id:"storm",label:"II · The fleet scatters",unit:"step",min:1,max:8},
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
  mark("cohorts",4,"amisia","foot","arrival","Infantry","join","Tacitus expressly brings the infantry, cavalry and fleet to the Amisia at the same time.");
  mark("fleet",4,"amisia","meeting","arrival","Fleet","join","All three parties meet here. The place along the river remains open.");
  mark("horse",4,"amisia","mounts","arrival","Cavalry","join","The horsemen join the infantry and the ships in the same passage.");
  mark("fleet",5,"luppia","advance","stop","Between rivers","join","The soldiers march on. The area ravaged extends between the Amisia and the Luppia.");
  mark("fleet",6,"amisia","embark","departure","Back aboard","split","Germanicus brings the army back to the Amisia and takes his legions aboard.");
  mark("horse",7,"amisia","part","departure","Some only","split","The return instruction concerns only part of the cavalry. Tacitus does not name Pedo here.");
  mark("horse",8,"rhine","coast","uncertain","Coast order","split","Some cavalry are ordered to take the coast to the Rhine. Their arrival is left open.",true);
  mark("cohorts",9,"amisia","parting","departure","Caecina","split","At the return to the Amisia each division has its own instructions.");
  mark("cohorts",10,"bridges","hurry","uncertain","Advice","split","Caecina receives advice to move quickly past Long Bridges. No coordinates follow from it.",true);
  mark("cohorts",11,"rhine","rumour","report","Bridge saved","bridge","A rumour of disaster nearly costs the army the bridge. Agrippina keeps it open. Tacitus credits Pliny for the scene of her greeting returning legions.",true);
  mark("later",1,"fosse","channel","departure","New voyage","bank","In a later campaign Germanicus takes his fleet through Drusus’s fosse.");
  mark("later",2,"lakes","crossing","stop","Lakes","bank","The voyage takes Germanicus through the lakes to the ocean.");
  mark("later",3,"ocean","outward","stop","Outward","bank","The fleet crosses open water on its way to the Amisia.");
  mark("later",4,"amisia","delay","stop","Several days","bank","Germanicus leaves the ships on the left bank. The troops need the right bank. Building bridges costs several days, with no exact count.");
  mark("later",5,"visurgis","voices","stop","Two brothers","brothers","The narrative reaches the Visurgis. Arminius and Flavus call across it. The ships have been left on the Amisia.",true);
  mark("later",6,"amisia","return","departure","Most embark","storm","In high summer some legions set out by land. Germanicus embarks most of them and takes the fleet down the Amisia.",true);
  mark("later",7,"ocean","dispersal","stop","The storm","storm","Wind drives the ships apart and throws some onto islands. This is a later danger than the rumour at the Rhine bridge.");
  mark("later",8,"chauci","trireme","arrival","One trireme","return","Germanicus’s trireme alone gets through here. When battered ships return he has them repaired and sends them out to find survivors.");
  return {name:"Two returns from the Amisia",sources,
    note:"At I.60 all three parties meet at once. The dashed branches at I.63 show orders and advice. The last mark in Book I reports what Agrippina did at the bridge. In Book II follow Germanicus across changes of scene to the storm and the rescue.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Tacitus · Annals",edition:"I.60–69 · II.8–24",
      subtitle:"Which party comes back?",
      spec:{title:"Two returns from the Amisia",work:"Annals",ordinate:"stop-sequence",panels,travelers,samples,stations,legs,
        notes:["I.63 · The cavalry order names only some of the horsemen.","II.8 · The bridge delay lasts several days. No exact count survives."],
        colophon:"Steps follow the telling. A return to the same river gives no length of stay. Dashes mark orders or changes of scene."}},
    books:books("Church and Brodribb tradition. I.60 synchronizes the three arrivals. I.63 gives two directions for the return. II.8 records an unmeasured delay. No station stands for a surveyed crossing.")};
}

function family() {
  const {sources,ref,cite,books}=witness();
  const t=tree({rows:[155,313,467,631,822],left:70,right:991,gap:48,couple:65});
  const person=(id,row,name,epithet,key,note,more={})=>t.person(id,row,name,epithet,{
    size:18,w:184,h:75,...cite(key,note),...more,
  });
  const ruler={major:true,solid:true,house:"rule"};
  person("augustus",0,"Augustus","Adopts Tiberius","adopt nola","Augustus adopts Tiberius and requires him to adopt Germanicus. The announcement at Nola couples death with a transfer of authority.",ruler);
  person("tiberius",1,"Tiberius","Adopts Germanicus","adopt nola end preference","Augustus requires this adoption although Tiberius has a son. The time of Tiberius’s arrival at Nola is disputed.",ruler);
  person("drusus",1,"Drusus the elder","Father by birth","adopt","Germanicus is the son of Drusus. Tiberius becomes his adoptive father.");
  person("elder",2,"Agrippina the elder","Augustus’s grandchild","wife exit child","Germanicus persuades his pregnant wife to leave camp with their little son.");
  person("germanicus",2,"Germanicus","Son of Drusus","adopt wife exit younger preference","Pallas later cites Tiberius’s adoption of Germanicus as a precedent when he urges Claudius to adopt Domitius.");
  person("claudius",2,"Claudius","Adopts Domitius","arrest match preference rename acclaim","When the text resumes in Book XI, Claudius already rules. He favours his adopted son over Britannicus.",ruler);
  person("caius",3,"Caius","Called Caligula","child alarm retrospect","The soldiers’ name for Agrippina’s little boy links him to the Caius congratulated prematurely at Misenum. XI.29 recalls a lost account of his assassination.",{aliases:["Caligula"]});
  person("julia",3,"Julia Agrippina","Germanicus’s daughter","younger match palace","Daughter of Germanicus and niece of Claudius, she hopes to marry her son Domitius to Octavia. Later she detains Britannicus in the palace.");
  person("britannicus",3,"Britannicus","Kept inside","preference rename palace funeral","Claudius’s son loses supporters after the adoption. Agrippina detains him while favourable bulletins go out. His death and burial follow in Book XIII.");
  person("octavia",3,"Octavia","Claudius’s daughter","match","Julia Agrippina wants Octavia for her son Domitius. The proposal here in XII.3 precedes the adoption.");
  person("nero",4,"Nero","Born Domitius","match rename acclaim","Domitius takes the name Nero by adoption. At noon on 13 October he emerges from the palace. The soldiers acclaim him and the Senate follows.",{...ruler,aliases:["Domitius"]});
  const tie=(from,to,kind,label,note,extra={})=>t.link(from,to,kind,{label,note,pinLabel:true,...extra});
  tie("augustus","tiberius","adoptive","Adopts","I.3 · Augustus takes Tiberius as his son.");
  tie("tiberius","germanicus","adoptive","Adopts","I.3 · Augustus requires Tiberius to adopt Germanicus.");
  tie("drusus","germanicus","parent","Father","I.3 · Drusus is Germanicus’s father by birth.");
  tie("augustus","elder","ancestor","Grandfather","I.33 · Agrippina is a granddaughter of Augustus.",{via:[[105,208],[105,375]]});
  t.marry("elder","germanicus",["caius"],{note:"I.33 and I.40–41 · The camp scenes follow Germanicus, Agrippina and their son."});
  tie("germanicus","julia","parent","Father","XII.1 · Germanicus is Julia Agrippina’s father.");
  tie("claudius","julia","kin","Uncle","XII.3 · Agrippina visits her uncle Claudius.");
  tie("claudius","britannicus","parent","Father","XII.25 · Pallas urges the adoption despite Claudius’s own son.");
  tie("claudius","octavia","parent","Father","XII.3 · Octavia is Claudius’s daughter.");
  tie("julia","nero","parent","Mother","XII.3 · Domitius is Agrippina’s son.");
  tie("claudius","nero","adoptive","Adopts","XII.26 · Adoption gives Domitius the name Nero.",{via:[[546,556],[546,740]]});
  const {nodes,edges,unions,crossings}=t.layout();
  assert.deepEqual(crossings,[]);
  function detail(y,name,key,note,words) {
    const x=1192;
    return {name,...cite(key,note),marks:[{at:[x,y],text:name,size:25,fill:"trim"},
      ...words.map((text,i)=>({at:[x,y+36+26*i],text,size:19,italic:true}))]};
  }
  const vignettes=[
    { name:"The precedent",...cite("preference","Pallas says Tiberius adopted Germanicus although he had children. He asks Claudius to do the same for the sake of the young Britannicus."),
      marks:[
        {at:[714,144],text:"A precedent for Claudius",size:31,fill:"trim"},
        {at:[714,187],text:"Tiberius had a son of his own.",size:22,italic:true},
        {at:[714,220],text:"He still adopted Germanicus.",size:22,italic:true},
        {at:[814,301],text:"XII.25 · Pallas argues",size:20,fill:"trim"},
        {at:[814,331],text:"for a second son.",size:20,italic:true},
      ]},
    detail(161,"I.5 · Nola","nola","The news comes together. Tacitus is unsure whether Tiberius found Augustus alive.",["One announcement pairs","the death of Augustus with","the power of Tiberius."]),
    detail(350,"VI.50 · Misenum","alarm","Caius receives congratulations before word comes that Tiberius is recovering.",["16 March · Congratulations","reach Caius too soon.","Tiberius stirs again."]),
    detail(538,"Books VII–X","end arrest retrospect","The narrative resumes under Claudius. No surviving passage here shows his accession.",["Four books are lost.","When the story resumes,","Claudius already rules."]),
    detail(730,"XII.69 · Noon","palace acclaim","Some reportedly ask after Britannicus as Nero comes out on 13 October. The soldiers hail Nero before the Senate follows.",["13 October · Nero comes out.","The soldiers acclaim him.","The Senate follows."]),
  ];
  vignettes[3].refs.push(ref(source.source.url));
  return {name:"A son by adoption",sources,note:"Follow the broken adoption lines from Augustus to Tiberius and Germanicus. Pallas recalls this precedent when he presses the claim of Domitius. Keep Domitius and Nero together. The notices at right distinguish becoming a son from receiving power.",
    geography:{chart:"genealogy",cartouche:[700,45],subtitle:"Pallas cites a precedent · XII.25",nodes,edges,unions,vignettes,
      houses:[{id:"rule",name:"Adopters and Nero",color:red}]},
    books:books("Selected relationships in the Wikisource translation. Rows group generations, including a skipped generation between Augustus and his granddaughter. The surviving account never shows the transfer of power from Caius to Claudius.")};
}

for (const [id, build] of [
  ["tacitus",hearing],
  ["tacitus-timeline",chronicle],
  ["tacitus-land",italy],
  ["tacitus-itinerary",rhine],
  ["tacitus-kin",family],
]) if (!process.argv[2] || path.basename(process.argv[2]) === id) write(id,build());
