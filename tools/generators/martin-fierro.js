// node tools/generators/martin-fierro.js [data/martin-fierro[-VIEW]]
// The same place has two tellings, and the same crossing has two narrators.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const { shape, box, group, ring, sun, line, times, smooth, ribbon, stroke, place, dice } = require("../kit/shapes");
const { rider, horse, person, crowd } = require("../kit/figures");
const { hut } = require("../kit/buildings");
const plates = require("../../data/plates/sacred.json");
const { anchors: passages, reckoning } = require("../../research/expansion-v7/martin-fierro.json");
const groupId = "martin-fierro";
const titles = ["El Gaucho Martín Fierro", "La Vuelta de Martín Fierro"];
const volumes = [plates["el-gaucho-martin-fierro"], plates["la-vuelta-de-martin-fierro"]];
const sources = volumes.map(p => p.sources[0][1]);
const common = { title:"Martín Fierro", category:"Classical & mythic", author:"José Hernández",
  companion:groupId, sources, preview:[0,0,1400,960] };
const red = "#9b3828", blue = "#275f71", gold = "#94602b", green = "#326247";
const books = (routes = [[],[]]) => titles.map((title, i) => ({
  title, sources:[sources[i]], limits:volumes[i].limit, routes:routes[i],
}));
const evidence = Object.fromEntries(passages.map(({id, source, locator, lines}) => {
  const index = source === "I" ? 0 : 1;
  const ref = "Canto " + locator + " · L" + lines.join("–");
  const event = volumes[index].events.find(e => e[0] === ref);
  assert.equal(volumes[index].sources[event[3] - 1][1], sources[index]);
  return [id, {index,locator:ref,note:event[2]}];
}));
Object.assign(evidence, {
  cat:{index:0,locator:"Canto VI · L1501–1507",note:"The cat has survived in a vizcacha burrow nearby. Fierro hears it calling."},
  creek:{index:1,locator:"Canto XXXI · L6455–6478",note:"The listeners intervene before a fight breaks out. Fierro and the young men ride to a stream, unsaddle their horses and sit in a circle."},
});
function source(id, note) {
  const p = evidence[id];
  return {locator:p.locator, refs:[p.index], books:[titles[p.index]], note:note || p.note};
}
const first = "In III, stanza 49, Fierro tells us what he found on his return. The judge has yet to speak. Stanza 50 takes us back inside the rancho with the children.";
const found = "Fierro deserts and comes home after three years. The ruin in VI, stanza 169, is the one he named in III.";
const charge = "Cruz dies asking Fierro to find the son he left behind and tell him how his father died. He gives no name.";
const sons = "Of all his children Fierro has found just two. They are tending racehorses when they hear his name. They come forward to identify themselves, though they fail to recognise his face.";
const father = "Picardía already knew how the sergeant had defended a man against a patrol. What his inquiries revealed was that Sergeant Cruz was his father.";
const apart = "Fierro recalls at least about two years apart from Cruz. These fall within the five beyond the frontier.";
const warning = "Fierro’s song includes racist abuse and violence against Black and Indigenous people.";

// A single ground line supports the remembered roof and its absence.
// The burrow under the second roof shelters the cat of stanza 171.
function rancho(x, y) {
  const roof = [[-126,-66],[-92,-120],[92,-120],[126,-66],[60,-69],[-37,-66],[-126,-66]];
  const wall = [[-110,0],[-110,-66],[110,-66],[110,0]];
  const solid = where => place(group(
    shape(wall,"masonry","#e3c890","diagonal"),shape(roof,"roof","#a85633"),
    times(24,i => line([[-89+i*7.7,-116],[-117+i*10.1,-71]],1.1)),
    shape(box(-30,-58,38,58),"metal","#3e3026"),shape(box(47,-47,33,26),"interior","#7c5c38"),
    line([[63,-47],[63,-20]],1.5),line([[47,-33],[80,-33]],1.5),
    person(-76,0,{scale:2.35,pose:"point",tint:blue}),person(-51,0,{scale:2,flip:true,tint:red})
  ),where,y);
  const ghost = place(group(
    [wall,roof].map(outline => outline.slice(1).map(([u,v],i) => {
      const [a,b]=outline[i], n=Math.ceil(Math.hypot(u-a,v-b)/13);
      const pt=t=>[a+(u-a)*t/n,b+(v-b)*t/n];
      return times(n,k => line([pt(k),pt(k+.55)],1,"guide"));
    })),
    shape([[-112,0],[-109,-17],[-82,-22],[-71,-14],[-55,-16],[-52,-4],[-35,-5],[-30,0]],"foundation","#a4825d"),
    shape([[48,0],[57,-8],[67,-5],[74,-10],[91,-9],[108,-19],[112,0]],"foundation","#a4825d"),
    shape(ring(20,-1,24,5),"metal","#4c352d"),
    shape([[13,-2],[8,-13],[11,-23],[8,-28],[9,-37],[15,-33],[22,-32],[27,-37],[27,-25],[24,-22],[30,-5],[35,-3]],
      "metal","#3a3028"),
    line([[29,-4],[37,-3],[43,-8],[45,-17],[43,-21]],3)
  ),x+156,y);
  return group(solid(x-156),ghost,line([[x,y-130],[x,y+9]],1.4),line([[x-271,y],[x+270,y]],2.2));
}

function grass(x,y,n) {
  const random=dice(x+y);
  return times(n,i => {
    const a=x+i*7, h=random(4,19);
    return shape([[a-3,y],[a-9,y-h*.7],[a,y-4],[a-3,y-h],[a+3,y-4],[a+6,y-h*.6],[a+3,y]],"interior","#ae9861");
  });
}
function pampa(y, gaps) {
  const random=dice(y);
  return group(gaps.map(([x,w]) => {
    const pts=times(8,i => [x+i*w/7,y+random(-5,5)]);
    return [shape(ribbon(pts,3,.6),"foundation","#9b7750"),
      times(3,i => stroke([[x+i*w*.36,y+8],[x+w*(i*.36+.2),y+9]])),
      grass(x+12,y,Math.max(2,Math.round(w/27)))];
  }));
}
function map() {
  const anchors={}, settlements={}, titles={}, scene=[];
  function stop(name,x,y,dy=32) {
    anchors[name]=[x,y];
    settlements[name]={at:anchors[name],kind:"illustrated",offset:[0,dy],major:true};
    return name;
  }
  function text(x,y,words,size=20,kind="chamber") { titles[words]=[x,y,0,size,kind]; }
  const home=stop("One homecoming",995,260), levy=stop("The roundup",152,260), post=stop("Frontier post",509,260);
  const horses=stop("An estancia",157,549), plain=stop("The last settlements",739,549), camp=stop("Indigenous camp",1199,549);
  const flight=stop("The offered horse",1196,820), farm=stop("A farewell",891,820),
    race=stop("At the races",580,820), party=stop("The gathering",336,820), bank=stop("Stream bank",123,820);
  const passages=[], roads=[];
  function leg(from,to,via) {
    const item={from,to,directed:true};
    if (typeof via === "string") item.break=via;
    else {
      item.via=via;
      roads.push([anchors[from],...via,anchors[to]]);
    }
    passages.push(item);
  }
  leg(home,levy,"III moves from the remembered rancho to the singing that the judge interrupts.");
  leg(levy,post,[[242,255],[344,272],[411,264]]);
  leg(post,home,[[647,250],[712,263],[891,270]]);
  leg(horses,plain,[[287,543],[425,556],[590,550]]);
  leg(plain,camp,[[881,558],[1024,541],[1112,546]]);
  leg(flight,farm,[[1098,832],[973,815]]);
  leg(farm,race,"Fierro rests at the close of X. In XI he explains how he found two of his sons.");
  leg(race,party,"The race is a memory in XI. The sons sing before a stranger joins the gathering in XX.");
  leg(party,bank,[[262,812],[206,825]]);
  const visit=(prefix,id,place,label,note,link=id,locator=evidence[id].locator)=>({
    id:prefix+"/"+id, place,label,locator,note,refs:[0],
    ...(link && {links:[{label:"Follow the telling",hash:"#martin-fierro-timeline?event="+link}]}),
  });
  const route=(name,time,note,tint,visits)=>({name,time,note,tint,major:true,refs:[0],stops:visits.map(v=>v.place),visits});
  const routes=[
    [route("Fierro under orders","III and VI","Read the rancho twice. The judge makes his promise between the two tellings of a single homecoming.",red,[
      visit("home","home",home,"The first mention",first),
      visit("home","roundup",levy,"A song interrupted","The justice of the peace rounds up men while Fierro is singing. Later the judge promises relief after six months.","term","Canto III · L540–554 and L604–610"),
      visit("home","post",post,"Fierro rides out","He takes his horse, ponchos, lasso and tack to the frontier. He sets out expecting relief in six months."),
      visit("home","ruin",home,"The cat calls",found+" "+evidence.cat.note,"ruin","Canto VI · L1456–1491 and L1501–1507"),
    ]),route("Fierro and Cruz","XIII","In XIII, lines 3202–3216, the broken guitar ends the song. A different voice takes the companions as far as the last settlements.",blue,[
      visit("cross","cross",horses,"A herd of horses","The two drive horses ahead of them from an estancia and cross the frontier unseen."),
      visit("cross","look",plain,"Tears at dawn","Cruz points out the last settlements behind them. Fierro weeps. The closing narrator cannot say whether either rider survived.","cross",evidence.cross.locator),
    ])],
    [route("Cruz and Fierro","II–VI","Fierro takes up the crossing again. He and Cruz reach the first tents they encounter and are made to live apart.",blue,[
      visit("away","resume",plain,"Fierro speaks again","Fierro asks his audience to remember that he and Cruz entered the pampa together."),
      visit("away","apart",camp,"Kept apart",apart+" "+charge,"apart","Cantos II · L561–567, III · L824–842 and VI · L1517–1547"),
    ]),route("Fierro comes back","X–XXXIII","The woman who has been held captive rides back with Fierro. After they part, two sons hear his name at the races. A young singer supplies the name missing from Cruz’s request.",red,[
      visit("back","flight",flight,"A change of mount","Fierro offers his own horse to the woman. He rides the horse of the man he has killed.",null,"Canto X · L2147–2170"),
      visit("back","part",farm,"A farewell","At an estancia Fierro bids his companion goodbye. The poem gives no reason to identify this place with the estancia in the first poem."),
      visit("names","sons",race,"A familiar name",sons),
      visit("names","name",party,"Picardía sings","In XX he gives only the name Picardía. In XXVI he tells the gathering how he learned his father’s name. "+father,"father","Cantos XX · L4182–4222 and XXVI · L5061–5083"),
      visit("names","creek",bank,"Three listeners",evidence.creek.note+" Fierro addresses the three sons before the four part. Their new names and destinations remain secret.","audience","Cantos XXXI · L6455–6478 and L6518–6529, XXXIII · L6783–6799"),
    ])],
  ];
  text(990,58,"The ruin comes before the promise",29,"polity");
  text(839,105,"III · He tells us",21); text(1151,105,"VI · He returns",21);
  text(520,86,"Six months promised",20);
  text(326,325,"Three years pass",22,"warning");
  scene.push(rancho(995,246),pampa(248,[[34,210],[259,137],[438,251],[1275,78]]),
    crowd(107,244,{scale:2.5,w:41,n:5}),person(185,246,{pose:"hold",hold:"lute",scale:3.3,hat:"brim",tint:red}),
    rider(328,244,{scale:2.2,hat:"brim",tint:red}),person(498,245,{scale:3.6,hat:"cap",tint:blue}),
    person(538,245,{scale:3.6,hat:"cap",flip:true,tint:blue}));
  // Six equal half-years, only the first covered by the judge’s word.
  scene.push(times(6,i => shape(box(431+30*i,106,29,15),i?"interior":"roof",i?"#ebd9b5":red,i?undefined:"diagonal")),
    line([[431,101],[431,96],[460,96],[460,101]],2));
  text(995,327,"Only the cat answers",18);
  text(700,387,"XIII · Who tells of the crossing?",26,"polity");
  text(220,436,"Cruz and Fierro ride out",19);
  text(1174,425,"II · Fierro resumes the story",18);
  scene.push(pampa(530,[[45,258],[328,225],[567,434],[1042,303]]),sun(872,471,34),
    hut(124,530,{scale:2.6,w:40}),hut(222,530,{scale:1.8}),
    rider(376,530,{scale:4.6,hat:"brim",tint:red}),rider(512,529,{scale:4.6,hat:"brim",tint:blue,horseTint:"#9a6235"}),
    [0,1,2].map(i=>horse(641+66*i,533-i*4,{scale:2.7,gait:"walk",tint:i===1?"#ae7342":"#69493b"})),
    [[1120,513],[1251,526]].map(([x,y])=>place(group(
      shape([[-44,0],[-38,-38],[2,-58],[42,-44],[49,0]],"masonry","#bb965e","diagonal"),
      shape([[-26,0],[-9,-42],[9,0]],"metal","#60412d"),line([[-9,-48],[-6,-66]],2)
    ),x,y)),crowd(1160,533,{w:50,n:6,scale:1.9}));
  text(385,611,"The closing voice leaves both fates open.",18);
  text(1094,611,"VI · Cruz asks for his unnamed son.",18);
  text(330,682,"Two fathers named",26,"polity");
  text(1062,682,"X · A different companion rides back",21,"polity");
  text(581,725,"XI · Fierro",22); text(324,725,"XXVI · Cruz",22);
  scene.push(pampa(805,[[52,144],[269,124],[449,265],[801,165],[1023,320]]),
    rider(1134,807,{scale:3.6,flip:true,hat:"long",tint:blue,horseTint:"#987349"}),
    rider(1246,805,{scale:3.6,flip:true,hat:"brim",tint:red}),
    hut(890,802,{scale:3.9,w:33}),horse(507,807,{scale:2.6,flip:true,gait:"stand"}),
    horse(651,806,{scale:2.6,gait:"stand",tint:"#ab7348"}),
    [565,594].map((x,i)=>person(x,803,{scale:3.3,hat:"brim",pose:"walk",tint:i?gold:green,flip:true})),
    person(336,805,{scale:3.7,hat:"brim",hold:"lute",pose:"hold",tint:blue}),
    times(4,i=>person(68+33*i,798+(i===1||i===2?7:0),{scale:2.5,hat:"brim",pose:"sit",flip:i>1,tint:[red,green,gold,blue][i]})),
    shape(ribbon(smooth([[30,794],[47,807],[117,817],[197,806]],14),8,3),"water","#779d9e"));
  text(326,888,"Four part without revealing their new names.",18);
  text(948,909,"Fierro’s song contains racist abuse and violence.",18,"warning");
  return {name:"One homecoming, told twice", layout:"dense",
    note:"The pampas in three scenes. Follow the first two from left to right, then ride back from the right. The positions, buildings and paths are schematic. Each box stands for six months. The judge promises relief after one. Fierro comes back after six. The dashed roof recalls the lost rancho. Fierro calls the inhabited country beyond the settlements a desert. "+warning,
    places:{settlements,titles,regions:{"The ruined home":[15,15,1370,336],"The crossing":[15,351,1370,285],"The return":[15,636,1370,310]}},
    geography:{chart:"land",cartouche:[213,52],allEstimated:true,climate:"none",panels:{y:[351,636]}},
    passages,anchors,scene:group(scene),land:{roads},books:books(routes)};
}

// Keep the ten years and the order of the continuation on separate scales.
// The two occurrences of the ruin have the same t and different readingOrder.
function timeline() {
  const {service,fugitive,total,separation}=reckoning;
  const promise=reckoning.reliefPromiseMonths/12, crossing=service+fugitive;
  const tracks=[
    ["word","The word","Promise or request",red],
    ["ride","The ride","Fierro’s account",blue],
    ["cruz","Cruz","The two riders",gold],
    ["sons","The sons","Names and faces",green],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const years=[
    ["home","word","Ruin foretold",service,"III",first],
    ["term","word","Relief due",promise,"III","The judge promises replacements in six months. The date marks the end of his promised term. Nobody comes to relieve Fierro then."],
    ["post","ride","To the post",0,"III"],
    ["ruin","ride","Ruin found",service,"VI",found],
    ["cross","cruz","Last settlements",crossing,"XIII","The closing voice sees the riders pass the line and leaves their fates open. The position follows Fierro’s later reckoning in La Vuelta XI."],
  ];
  const cantos=[
    ["resume","cruz","The crossing","II","Fierro himself picks up the story of the two riders. It is the same departure told in the third person at the end of the first poem."],
    ["apart","cruz","Kept apart","III",apart],
    ["charge","word","Find my son","VI",charge],
    ["part","ride","The farewell","X","Fierro reaches an estancia with the woman who had been held captive. They say goodbye."],
    ["reckon","ride","Ten years?","XI","Three years at the frontier, two on the run and five beyond the line. Fierro allows that he could be wrong."],
    ["sons","sons","Fierro named","XI",sons],
    ["name","sons","Picardía sings","XX","Picardía joins the gathering. His name alone gives the listeners no way of identifying his father."],
    ["father","cruz","Sergeant Cruz","XXVI","Picardía’s own inquiries revealed that Sergeant Cruz was his father."],
    ["audience","word","Three listeners","XXXI","Fierro’s two sons and the son of Cruz listen to his counsel."],
    ["disperse","ride","Four departures","XXXIII","They agree to change names. The narrator keeps a promise secret and gives neither the new names nor the destinations."],
  ];
  const events=[];
  function event(segment,id,track,name,t,date,note) {
    events.push({id,segment,era:segment,track,name,t,date,readingOrder:events.length+1,major:true,
      certainty:"canonical",kind:id==="father"?"revelation":id==="disperse"?"divergence":"milestone",...source(id,note)});
  }
  years.forEach(a=>event("years",...a));
  cantos.forEach(([id,track,name,date,note],i)=>event("song",id,track,name,total+i+1,date,note));
  const spans=[
    ["promised","word","6 months",0,promise,red,"term"],
    ["service","ride","3 years in service",0,service,blue,"ruin"],
    ["run","ride","2 on the run",service,crossing,red,"reckon"],
    ["beyond","ride","5 beyond the frontier",crossing,total,green,"reckon"],
    ["separation","cruz","About 2 or more",crossing,crossing+separation.estimate,gold,"apart"],
  ].map(([id,track,label,t0,t1,tint,key])=>({id,track,label,t0,t1,tint,segment:"years",kind:"era",
    books:source(key).books,certainty:id==="separation"?"inferred":"canonical",
    note:evidence[key].locator+". "+(id==="separation"?apart+" The bar compares lengths from a common origin. Its ends are approximate.":evidence[key].note)}));
  const links=[
    ["home","ruin","One return","foreshadow","The ruined home of III, stanza 49, reappears in VI, stanza 169. The song tells the ending before the levy."],
    ["cross","resume","Same crossing","convergence","Fierro resumes in the first person where the first poem left the pair’s fate open."],
    ["apart","reckon","Within the five","convergence","The separation belongs inside the last five years. Adding the two again would count them twice."],
    ["name","father","His father’s name","convergence","When Picardía arrives his name tells us nothing of his father. His story changes that."],
    ["charge","father","The missing name","convergence","Picardía tells how he learned his father’s name. His own investigation supplies the link back to Cruz’s request."],
    ["father","audience","Cruz’s son","convergence","The narrator now includes Cruz’s son among the three listeners."],
  ].map(([from,to,label,kind,note])=>{
    const ids=[from,to], refs=[...new Set(ids.map(id=>evidence[id].index))];
    return {from,to,label,shortLabel:label,note,kind,
      locator:ids.map(id=>evidence[id].locator).join(" and "),refs,books:refs.map(i=>titles[i])};
  });
  const segments=[
    {id:"years",mode:"linear",t0:0,t1:total,weight:46,breakAfter:true},
    {id:"song",mode:"linear",t0:total+.5,t1:total+cantos.length+.5,weight:54},
  ];
  const eras=segments.map(({id,t0,t1},i)=>({id,segment:id,t0,t1,label:i?"La Vuelta · canto order":"Fierro’s reckoning · years since the levy"}));
  const ticks=times(total+1,t=>({t,segment:"years",label:String(t),major:true}));
  for (const label of new Set(cantos.map(a=>a[3]))) {
    const matches=events.filter(e=>e.segment==="song" && e.date===label);
    ticks.push({segment:"song",t:(matches[0].t+matches.at(-1).t)/2,label,major:true});
  }
  const chronology={
    basis:"El Gaucho III promises relief in six months. Fierro reports three years in VI. In La Vuelta XI he counts three in service, two as a fugitive and five beyond the frontier.",
    uncertainty:"Fierro allows for error. His separation from Cruz lasts at least about two years inside those five. Its bar shares the crossing as a starting point for comparison. The exact dates remain open.",
    travel:"After the break, read by canto. II returns to the same crossing. XXVI supplies the name missing in VI. Four men part in XXXIII without disclosing their destinations.",refs:[0,1],
  };
  return {name:"The years Fierro counts",
    note:"Read the short promise above three years of service. Both tellings of the ruin fall at the same homecoming. After the break the scale changes to the order of scenes in La Vuelta. Trace Cruz’s request to Picardía’s revelation. "+warning,
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,42],calendar:"Years since the levy, then cantos of La Vuelta",
      annotations:[
        {at:[384,191],width:247,title:"The first mention",text:"Fierro names the ruin in III, stanza 49. The judge makes his promise eleven stanzas later."},
        {at:[384,409],width:247,title:"Three years away",text:"In VI, stanza 169, Fierro stands where his home once stood. Stanza 171 gives the surviving cat a voice."},
        {at:[192,621],width:194,title:"At the last settlements",text:"XIII leaves the riders’ fate open. The sequel lets Fierro tell the story again."},
        {at:[218,823],width:371,title:"The two absences",text:"Two years as a fugitive precede the crossing. At least about two apart from Cruz fall within the five beyond the frontier. Fierro qualifies his sum in La Vuelta XI."},
        {at:[964,187],width:216,title:"Who was the boy?",text:"Cruz dies without naming him. In XXVI a singer tells us how he found his father’s name."},
      ],
      scale:{xLeft:161,xRight:1340,breakGap:52,segments},eras,tracks,spans,axis:{ticks},events,links,chronology},
    places:{regions:{"Fierro’s count":[15,82,695,856],"The continuation":[701,82,680,856]}},
    books:books(titles.map((title,i)=>[{name:i?"Three sons":"The ruin twice",refs:[0],
      stops:events.filter(e=>e.books.includes(title)).map(e=>e.name),note:i?
      "Cruz asks for his son in VI. Picardía explains in XXVI how he learned who his father was.":
      "Follow the song from the first mention of the ruin through the judge’s promise to Fierro’s return."}]))};
}

// Only the first panel measures a stay. The next two reset at the first
// scene of each ride. Their rows keep a sighting apart from a visit.
function itinerary() {
  const travelers=[
    ["alone","Fierro",red],["outward","With Cruz",blue],
    ["inward","With the woman",gold],["family","With the sons",green],
  ].map(([id,name,color])=>({id,name,color}));
  const stations=[
    ["line","The frontier","Service","Fierro gives the judge’s promised term in III. In La Vuelta XI he counts three years of frontier service."],
    ["rancho","The rancho","One ruin",found],
    ["start","An estancia","Horses","The two friends drive off a herd. The return journey also ends at an estancia. They may be different places."],
    ["border","The crossing","Two voices","The first narrator leaves the riders’ fate open. Fierro resumes the story in La Vuelta."],
    ["sight","Last settlements","Seen behind them","Cruz asks Fierro to look back after they have crossed the frontier."],
    ["tents","First tents","The two separated",apart],
    ["escape","Open country","A horse offered","Fierro gives his mount to the woman and takes the dead man’s horse."],
    ["end","An estancia again","A farewell","In La Vuelta X the two part here. The ensuing search for the children belongs to XI."],
    ["race","The races","Two sons",sons],
    ["singers","The gathering","A singer appears",father],
    ["stream","The stream","Three listeners",evidence.creek.note],
  ].map(([id,name,sublabel,note],i)=>({id,name,sublabel,note,row:i+1}));
  const panels=[
    {id:"levy",label:"Frontier service",unit:"year",min:0,max:reckoning.service},
    {id:"out",label:"Beyond the line",unit:"step",min:1,max:6},
    {id:"back",label:"The return",unit:"step",min:1,max:7},
  ];
  const samples=[];
  function point(panel,travelerId,id,key,stationId,position,kind,label,note) {
    const {id:panelId,label:clock,unit}=panels[panel];
    samples.push({id,travelerId,stationId,panelId,clock,unit,position,kind,label,evidence:"primary",
      order:samples.length+1,...source(key,note)});
  }
  point(0,"alone","service","post","line",0,"dwell","Three years","The judge promises relief in six months. Fierro recalls three years at the frontier. His reckoning covers service throughout the region.");
  Object.assign(samples[0],{end:reckoning.service,locator:"El Gaucho III · L604–640, VI · L1456–1491 and La Vuelta XI · L2421–2436",refs:[0,1],books:titles});
  point(0,"alone","return","ruin","rancho",reckoning.service,"arrival","The ruin",found);
  point(1,"outward","horses","cross","start",1,"departure","The herd","The closing voice takes the story up in the third person. Fierro and Cruz drive horses ahead of them.");
  point(1,"outward","passed","cross","border",2,"elapsed","They cross","They have already passed the line when Cruz tells Fierro to look back.");
  point(1,"outward","behind","cross","sight",3,"sighting","A look back","At dawn Cruz points out the last settlements. Fierro weeps. The narrator leaves the men’s fate open.");
  point(1,"outward","retold","resume","border",4,"report","Fierro retells it","La Vuelta II resumes the same crossing from within the travelling party.");
  point(1,"outward","arrive","resume","tents",5,"arrival","The first tents","The first tents Fierro and Cruz reach belong to an Indigenous community. Fierro’s word for desert can obscure the people living there.");
  point(1,"outward","separate","apart","tents",6,"report","Two years apart?",apart);
  point(2,"inward","mount","flight","escape",1,"departure","An offer","Fierro offers his own horse to a woman who had been held captive. Their ride back begins without Cruz.");
  point(2,"inward","part","part","end",2,"arrival","They part","Fierro and his companion reach an estancia. He bids her farewell here.");
  point(2,"family","name-heard","sons","race",3,"report","They hear Fierro",sons);
  point(2,"family","stranger","name","singers",4,"report","Picardía","In XX, Picardía joins the gathering with Fierro and his sons. The singer has yet to disclose who his father was.");
  point(2,"family","answer","father","singers",5,"report","His father’s name",father);
  point(2,"family","bank","creek","stream",6,"arrival","Four dismount");
  point(2,"family","listeners","audience","stream",7,"stop","Fierro advises three","Fierro’s two sons listen with the son of Cruz. XXXIII gives no destinations when the four separate.");
  for (const s of samples.slice(1)) {
    s.locator=(s.refs[0]===0?"El Gaucho ":"La Vuelta ")+s.locator.replace("Canto ","");
  }
  const legs=samples.flatMap((s,i)=>{
    const prev=samples[i-1];
    if (prev?.travelerId!==s.travelerId) return [];
    return [{from:prev.id,to:s.id,locator:s.locator,refs:s.refs,note:s.note}];
  });
  return {name:"Companions at the crossing",
    note:"Fierro rides out with Cruz and back with a woman who has survived captivity. The first panel measures the service Fierro recalls. A step in the next two panels advances one scene or report. The two estancias may be different places. "+warning,
    geography:{chart:"diagram",archetype:"itinerary",kicker:"José Hernández · Martín Fierro",
      edition:"El Gaucho · 1872   /   La Vuelta · 1879",
      subtitle:"Cruz goes out. A woman returns.",
      spec:{title:"Who rides back with Fierro?",work:common.title,ordinate:"stop-sequence",
        colophon:"Only the first panel measures years. Read the other two by scene. The slopes give no speed.",
        notes:["El Gaucho III and VI · Six months promised, three years away.",
          "La Vuelta II and X · Cruz rides out with Fierro. A woman rides back with him."],
        stations,travelers,panels,samples,legs}},
    books:books()};
}

function write(id, {anchors,...sheet}) {
  const output=process.argv[2] || path.join("data",id);
  const {spec}=writeSheet(output,{id,...common,...sheet});
  if (anchors) {
    // The kit checks distances on literal points. Save the shared stop
    // names for both the road endpoints and the places in the final map.
    writeJSON(spec,{...JSON.parse(fs.readFileSync(spec)),anchors});
    const {settlements}=sheet.places;
    for (const key of Object.keys(settlements)) settlements[key].at=key;
    const names=new Map(Object.entries(anchors).map(([n,p])=>[p,n]));
    writeJSON(path.join(output,"places.json"),sheet.places);
    writeJSON(path.join(output,"land.json"),{roads:sheet.land.roads.map(r=>r.map(p=>names.get(p)||p))});
  }
  const {bytes}=weigh(spec);
  const limit=plateLimit({geography:{...sheet.geography,...sheet.scene}});
  assert.ok(bytes<limit,id+" exceeds the plate limit");
  console.log(id,bytes,"of",limit);
}
for (const [suffix,build] of [["",map],["-timeline",timeline],["-itinerary",itinerary]]) {
  const id=groupId+suffix;
  if (!process.argv[2] || path.basename(process.argv[2])===id) write(id,build());
}
