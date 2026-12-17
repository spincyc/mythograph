// node tools/generators/home-world.js [data/home-world[-timeline]]
// Locations refer to the numbered Stories and to inclusive lines of PG 7166,
// counting front matter and blank lines. Use the plain text as the line key.
const assert = require("node:assert/strict");
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const { arc, box, ring, round, turned } = require("../kit/shapes");
const { readingIndex } = require("../../research/expansion-v6/home-world.json");
const plate = require("../../data/plates/stories.json")["home-and-the-world"];
const sources = plate.sources.map(([, url]) => url);
const title = "The Home and the World", companion = "home-world";
const common = { title, companion, author:"Rabindranath Tagore", category:"Literary & historical",
  preview:[0,0,1400,960], sources };
const book = (limits, routes = []) => [{
  title, sources, routes,
  limits:"Surendranath Tagore’s translation, Project Gutenberg 7166. Lines include the header and blank lines of the plain text. " + limits,
}];

// Keep the moment of telling separate from the event reported. Amulya’s
// attempt to trade the notes for gold reaches Bimala after she sees them.
const passages = {
  refusal: [4111, "The market refusal", "Nikhil gives himself and Bimala six turns each. Bimala appeals to his ownership of the market. He says the traders have a better claim and refuses to ban their goods."],
  release: [4142, "A sudden joy", "Nikhil recalls a rush of joy after he refused to force traders to clear out their stock. His account gives no access to Bimala’s feelings."],
  distress: [4212, "Sandip reads her face", "Bimala can hardly speak. Sandip takes her distress as proof that Nikhil refused her. He has no speaking part in the couple’s argument."],
  demand: [4378, "Sandip asks for 50,000", "Sandip asks Bimala for 50,000 rupees. He wants her to draw on her husband’s treasury and hold her jewels in reserve."],
  urgent: [4550, "Money today", "Sandip worries that getting 5,000 now might cost him the chance of getting 50,000 later."],
  promise: [4842, "A promise of 5,000", "Sandip now thinks 5,000 or even 3,000 would do for the moment. In his telling Bimala promises to fetch 5,000."],
  recall: ["5318–5351", "Bimala looks back", "Bimala remembers how sure she was that her husband would ban foreign goods at her request. What she saw in his eyes was distance."],
  tomorrow: [5547, "Tomorrow’s gift", "In her own Story Bimala rehearses a promise of 5,000 for the next day."],
  offering: [5593, "For the Bara Rani", "Nikhil’s annual Durga Puja offering of 6,000 rupees to the Bara Rani still lies in the dressing-room safe. Usually he deposits it in her account in Calcutta."],
  rolls: [5617, "Twenty rolls", "At night Bimala takes the key from her husband’s clothes. The drawer holds gold wrapped in paper. Too pressed for time to count out 5,000, she ties all twenty rolls in her sari."],
  table: [5747, "Before Amulya", "The rolls drop onto the table in front of Sandip and Amulya. Bimala thinks of the younger man as her brother."],
  count: ["5804–5812", "Sandip counts 6,000", "Bimala sees Sandip gathering the sovereigns into his handkerchief. He puts their value at 6,000 rupees."],
  refund: ["5814–5827", "Bimala refuses 2,500", "Amulya says their work needs only 3,500. He asks Sandip to give back the extra 2,500. Bimala refuses to touch it. No money changes hands here."],
  jewels: [6031, "A box of jewels", "Bimala asks Amulya to raise 6,000 by selling or pawning her jewels in Calcutta. He says he can find the money another way. No sale follows on the page."],
  gang: [6495, "A gang at Chakua?", "Nikhil’s first news blames an armed band. Of the 7,500 rupees due from the Chakua sub-treasury, the raiders are said to have taken only 6,000 in notes."],
  door: ["6531–6546", "A closed door", "The Bara Rani asks Nikhil to move the money in his room to safety. At the closed dressing-room door he hears Bimala’s voice and puts the task off."],
  guard: ["6548–6562", "Suspicion falls on Kasim", "The inspector suspects the guard and suggests he wounded himself. Nikhil trusts Kasim and resists the suggestion."],
  kasim: ["6594–6604", "Hundreds of men?", "Kasim claims there were four or five hundred men. Nikhil hears exaggeration in the guard’s account and will not let him implicate Harish Kundu."],
  trip: [6770, "No Calcutta trip?", "Sandip tells Bimala that Amulya never went to Calcutta. Her expectation of his return cannot establish a journey."],
  gift: [6843, "Whose gift?", "Sandip presents the jewels to Bimala as a gift of his own. Amulya will challenge his right to make that claim."],
  bundle: [6871, "Amulya shows the notes", "Amulya shows Bimala 6,000 rupees in notes. He says he could not get gold. When she presses him to say where he got the money, he refuses."],
  unspent: ["6906–6916, 6934–6936", "The unspent gold", "Amulya tells Bimala that Sandip kept the gold and spent none of it. In his account, Sandip pours out the sovereigns just to look at them."],
  swap: [6946, "An exchange that fails", "Amulya says he offered Sandip the 6,000 in notes for the sovereigns. Instead, he says, Sandip broke into his trunk and took the jewel case. The two sums never trade places."],
  restore: [6958, "Put it back", "Bimala tells Amulya to replace the money where he took it. His answer sets an errand for the evening, with no assurance that he can finish it."],
  regret: ["7003–7012", "A call too late", "Bimala calls Amulya back. Her voice is too faint to reach him."],
  letter: [7313, "A written promise", "In a note to Bimala, Amulya puts off his visit until he has carried out her request. She still wonders to whom he will return the money."],
  cakes: ["7795–7804", "A surprise guest", "Nikhil finds Amulya with the police inspector. The young man has been eating cakes and ties up the rest to take away."],
  inspector: ["7808–7812", "The inspector’s bundle", "The inspector unties a rag and shows Nikhil a bundle of notes. He identifies the 6,000 rupees as Nikhil’s, while the question of the thief is still open."],
  chakna: ["7814–7825", "News from Chakna", "The inspector says Amulya went to the Chakna manager the previous evening to report that the money had been found. The earlier report says Chakua."],
  theory: ["7838–7853", "A police theory", "The inspector thinks Amulya is protecting someone. He suspects the manager of acting with Kasim, the guard. He leaves without hearing Amulya’s account to Nikhil."],
  alone: [7855, "Amulya’s confession", "Only after the inspector leaves does Amulya tell Nikhil he took the money by himself. Nikhil brings up the armed gang from the first report."],
  command: ["7882–7903", "The sister’s command", "Pressed by Nikhil, Amulya names Bimala as the person who asked him to return the money. When she comes in he tells her he has done it."],
  spent: [7979, "Bimala admits spending", "The Bara Rani asks for the safe key. Bimala admits she took the money out and spent it. She leaves the question of what she spent it on unanswered."],
  suspicion: [8033, "Nikhil stops here", "Nikhil suspects that the loss from his safe and the robbery are connected. He decides never to ask how. Bimala’s account has already given readers the failed exchange."],
  return: [8179, "Gold and jewels return", "In Bimala’s last Story Sandip unties his handkerchief on the table. She recognises the sovereigns. He puts down the jewel case too. The inspector has already produced the notes."],
  wound: [8322, "The doctor’s answer", "The doctor says Amulya is beyond saving. He reserves judgement on a serious head wound. He does not name that patient here or settle Nikhil’s fate."],
};

function cite(key) {
  const [lines, name, note] = passages[key];
  const row = typeof lines === "number" && plate.events.find(([where]) => where.includes("ll. " + lines + "–"));
  const section = readingIndex.find(({lines:[a,b]}) => a <= parseInt(lines,10) && b >= parseInt(lines,10));
  assert.ok(section && (typeof lines === "string" || row),key);
  const locator = row ? row[0] :
    section.voice + " " + section.id.split("-")[1] + " · ll. " + lines;
  const refs = [row ? row[3]-1 : 0];
  if (["inspector","chakna","alone","swap","bundle","refund","unspent","gang"].includes(key)) refs.push(1);
  return { name, note, locator, books:[title], refs };
}

// The strip above the accounts gives each numbered section equal width.
// The three diamonds pick out a single argument, not three encounters.
function stories(spec) {
  const rows = { Bimala:[82,"rose"], Nikhil:[128,"teal"], Sandip:[174,"violet"] };
  const market = { "N-IX":"refusal", "S-VII":"distress", "B-XIV":"recall" };
  const passagesBySection = {
    "S-VIII":"urgent", "S-X":"promise", "B-XV":"offering", "B-XVII":"jewels",
    "N-XIII":"gang", "B-XIX":"bundle", "B-XXI":"letter", ...market,
  };
  const glosses = {
    "B-I":"Bimala begins by remembering her mother’s eyes, the red border of her sari and the vermilion in her hair.",
    "B-II":"When Bimala asks what she could want with the world outside, her husband wonders whether it might want her.",
    "B-III":"For Bimala the arrival of Swadeshi in Bengal was like a flood. She remembers no gradual change.",
    "B-IV":"Behind a screen in the temple pavilion, Bimala watches young men carry Sandip in on a chair.",
    "B-V":"Sandip wonders aloud whether he has spoilt Bimala’s appetite. She is ashamed that he noticed how little time she spent over dinner.",
    "N-I":"Nikhil remembers testing his courage by imagining disasters, even Bimala’s death.",
    "N-II":"At tea Nikhil mentions a letter from Rangpur complaining of Sandip’s absence. Sandip proposes working from one place, with Bimala as his inspiration.",
    "S-I":"Sandip claims a right to whatever he can take by force. He extends the argument to possession of his country.",
    "B-VI":"Bimala’s sister-in-law tells Nikhil that the women of the house have had their turn at weeping. Now the men can take theirs.",
    "S-II":"Sandip can approach Nikhil’s sitting room from outside, Bimala from the zenana. He listens for the sound of her bangles.",
    "N-III":"Nikhil imagines how solemn he must appear to Bimala.",
    "B-VII":"Bimala recalls her joy in serving her country, then the growing intimacy of Sandip’s voice.",
    "B-VIII":"Conversations about the country give way to talk about sex and poetry.",
    "B-IX":"At the sitting-room door, Bimala sees Sandip absorbed in an art catalogue, his back turned to her.",
    "B-X":"Bimala suspects that her sister-in-law put her maid up to quarrelling with Khema.",
    "S-V":"Reading his old diary, Sandip remembers a young man determined to live without illusions.",
    "B-XII":"Bimala recalls her husband’s objection to forcing the villagers to make sacrifices for their country.",
    "B-XIII":"At Suksar the daily bazaar faces the weekly market across water. During the rains boats can reach them from the river. Sandip wants all foreign goods excluded.",
    "N-VI":"After his wife dies, Panchu learns that his community expects him to pay 123 rupees for a purification ceremony.",
    "N-VII":"Students home on vacation demand a ban on foreign goods at Suksar. Nikhil refuses.",
    "N-VIII":"Nikhil hears that Harish Kundu has fined Panchu 100 rupees for selling foreign cloth.",
    "S-IX":"Sandip argues for the suppression of Muslims whom he cannot persuade to join his side.",
    "N-X":"Nikhil disputes accusations in the local papers that he intimidates supporters of Swadeshi.",
    "N-XI":"Nikhil doubts that the woman who could upset the sale of Panchu’s holding is really his aunt.",
    "N-XII":"Nikhil’s teacher tells him that Sandip and Harish Kundu have joined forces.",
    "N-XIV":"Nikhil’s teacher advises him to take Bimala to Calcutta to see more of the world.",
    "B-XVIII":"Bimala expects Amulya back from Calcutta that morning. She has yet to hear his account.",
    "B-XX":"After sending Amulya away, Bimala regrets involving him and calls him back.",
    "B-XXII":"The milk-woman brings a box containing a Benares sari and other belongings to Bimala for safekeeping.",
  };
  const labels = {
    "N-IV":["3069–3076", "Nikhil sees young rice in the light of an August morning. Floodwater has reached the garden."],
    "B-XI":["3444–3448", "At night Bimala steps onto the terrace. The rice beyond the garden wall is ripening. We cannot tell whether Nikhil saw this field or how much time has passed."],
    "B-XVI":["5804–5827", passages.refund[2]],
    "N-XV":["7808–7822, 7855–7865", "The inspector produces the notes in front of Nikhil. Only after he leaves does Amulya claim that he acted alone."],
    "N-XVI":["8033–8035", passages.suspicion[2]],
    "B-XXIII":["8179–8204, 8322–8332", "Sandip speaks again, but Bimala tells the story. She sees him return the gold and jewel case. The doctor’s last words leave the outcome of a head wound open."],
  };
  for (const [voice,[y,tint]] of Object.entries(rows)) {
    spec.push({mark:"text",at:[529,y+5],text:voice,anchor:"end",size:21,tint},
      {mark:"rule",points:[[548,y],[1350,y]],line:"dotted",tint,weight:0.5});
  }
  const dots = readingIndex.map(({id,voice,chapter},i) => {
    const [y,tint] = rows[voice], where = voice+" "+id.split("-")[1];
    const row = plate.events.find(([locator]) => locator.startsWith(where+" ·"));
    assert.ok(row,where);
    const [locator,,note,source] = row;
    const override = labels[id], highlighted = market[id], entry = passagesBySection[id] && cite(passagesBySection[id]);
    return {mark:"dot",id:"story-"+id.toLowerCase(),at:[565+16*i,y],tint,
      r:highlighted?8:5.6,shape:highlighted?"diamond":"circle",
      name:where+" · Chapter "+chapter,
      locator:override ? where+" · ll. "+override[0] : entry?.locator ?? locator,
      note:override?.[1] ?? entry?.note ?? glosses[id] ?? note,refs:entry?.refs ?? [source-1],books:[title]};
  });
  spec.push({mark:"rule",points:dots.map(d=>d.at),weight:1.6}, ...dots);
  for (const [to,via] of [["story-n-ix",[[976,165]]],["story-b-xiv",[[1070,196],[1116,159],[1117,110]]]]) {
    const from = "story-s-vii", byId = id => dots.find(d=>d.id===id);
    spec.push({mark:"link",id:"market-"+to,from,to,via,bend:"arc",line:"dashed",tint:"red",weight:2,
      onFocus:from, name:to==="story-n-ix"?"Hearing about the refusal":"Remembering the refusal",note:"Sandip reads the outcome in Bimala’s face. Nikhil records the argument and Bimala remembers her lost confidence.",
      locator:byId(from).locator+" · "+byId(to).locator,refs:[0],books:[title]});
  }
}

// The gold rolls are individually countable. The paper bundle is a symbol,
// without a denomination, number of notes, or claim about period engraving.
function money(spec) {
  function draw(points,tint,fill,weight=1.2) {
    const path = fill ? [...points,points[0]] : points;
    spec.push({mark:"shape",points:path.map(p=>p.map(round)),tint,fill,weight});
  }
  for (let row=0;row<4;row++) for (let col=4;col>=0;col--) {
    const x=65+col*30+(row%2)*6, y=383+row*19;
    draw([...arc(x+22,y-13,10,9,-90,90), ...arc(x,y,10,9,90,270)],"gold","paper");
    draw([[x+12,y-5],[x+27,y-14]],"gold",undefined,0.8);
    draw(ring(x,y,10,9,16),"gold","gold");
    draw(ring(x,y,6.5,5.5,14),"gold","paper",0.8);
  }
  const tilt = p => turned(p,-7,139,746).map(([x,y])=>[x,y+18]);
  for (let n=5;n>=0;n--) draw(tilt(box(65,708+2.5*n,148,65)),"blue","paper",0.9);
  draw(tilt(box(71,714,136,53)),"blue","blue");
  for (const x of [90,188]) {
    draw(tilt(ring(x,740,12,17,20)),"blue","paper");
    draw(tilt(ring(x,740,8,13,20)),"blue","blue",0.7);
  }
  draw(tilt(box(127,708,24,77)),"blue","paper");
  draw(tilt(box(65,736,148,9)),"blue","paper");
}

function board() {
  const spec = [];
  const text = (x,y,text,size,style="label",tint="ink") =>
    spec.push({mark:"text",at:[x,y],text,size,style,tint});
  const rule = (y,line="solid") => spec.push({mark:"rule",points:[[48,y],[1352,y]],line});
  for (const [y,tint] of [[248,"gold"],[610,"blue"]])
    spec.push({mark:"band",box:[40,y,1320,216],tint});
  text(940,48,"Forty-nine sections · seventeen changes of voice",17,"heading");
  stories(spec);
  text(935,215,"Three diamonds · Nikhil refuses a ban, Sandip guesses, Bimala remembers",19,"caption");
  rule(236,"double");
  money(spec);
  for (const [y,label,tint] of [[280,"Rupees in gold","gold"],[642,"Rupees in notes","blue"]]) {
    text(138,y,label,17,"heading",tint);
    text(138,y+56,"6,000",57,"title",tint);
  }
  const card = (key,x,y,w,h,heading,body,size,style={}) => {
    spec.push({mark:"card",id:key,box:[x-w/2,y-h/2,w,h],title:heading,text:body,size,...style,...cite(key)});
  };
  const edge = (id,from,to,name,note,style,passages=[from,to]) => {
    spec.push({mark:"link",id,from,to,name,note,locator:passages.map(key=>cite(key).locator).join(" · "),
      refs:[0],books:[title],...style});
  };
  // The upper and lower accounts share columns at two points. Neither
  // the failed trade nor Nikhil’s suspicion moves money between them.
  const ledger = [
    ["rolls",341,350,"From the safe","Bimala takes all twenty rolls","The Bara Rani’s offering"],
    ["count",553,350,"At the table","Sandip counts the sovereigns","He gathers them in a handkerchief"],
    ["unspent",774,350,"Unspent gold","Amulya says Sandip kept it"],
    ["spent",1000,350,"The key","Bimala admits she spent it"],
    ["return",1230,350,"Gold returned","Sandip unties the knot","He sets down the jewel case too"],
    ["jewels",341,713,"The jewel case","Bimala asks for 6,000","A sale or a pledge proposed"],
    ["gang",553,713,"Chakua","A gang blamed for the raid","6,000 missing from 7,500 due"],
    ["bundle",774,713,"Amulya’s bundle","He shows Bimala 6,000"],
    ["inspector",1000,713,"The inspector","He shows Nikhil the notes"],
    ["alone",1230,713,"After he leaves","Amulya claims he acted alone","His story contradicts the first"],
  ];
  for (const [key,x,y,heading,body,caption] of ledger) {
    const tint = y===350 ? "gold":"blue";
    const reported = ["unspent","gang","alone"].includes(key);
    card(key,x,y,184,76,heading,body,23,{
      shape:key==="jewels"?"plain":y===350?"round":"page",
      ...(reported?{line:"dashed"}:{tint}),weight:reported?1.6:1.8});
    const above = caption || y===350;
    text(x,y+(above?-62:73),cite(key).locator.split(" ·")[0],18,"heading",tint);
    if (caption) text(x,y+77,caption,17,"caption",tint);
  }
  const solid = {tint:"gold",weight:2.6,arrow:"end"};
  edge("handed-over","rolls","count","From sari to table","In Bimala XVI she loosens the knot and the paper rolls fall on the table.",solid,["rolls","table","count"]);
  edge("kept","count","unspent","Where did the gold go?","Amulya’s account fills in what Bimala could no longer see.",{line:"dashed",tint:"gold",weight:2});
  edge("notes-appear","gang","bundle","A matching amount","The sum recalls the loss at Chakua. Amulya will not tell Bimala where he got the notes.",{line:"dashed",tint:"blue",weight:2});
  edge("recovered","bundle","inspector","A second sighting","The inspector says Amulya reported a find to the manager at Chakna. Nikhil sees the notes after that visit.",{line:"dashed",tint:"blue",weight:2},["bundle","inspector","chakna"]);
  edge("private","inspector","alone","A different audience","The inspector has gone when Nikhil questions Amulya privately.",{tint:"blue",weight:1.7,arrow:"end"});

  for (const [key,x,amount,who] of [["demand",138,"50,000","Sandip asks"],["promise",341,"5,000","Bimala promises"],["refund",553,"2,500","Bimala refuses"]]) {
    spec.push({mark:"dot",id:key,at:[x,519],shape:"ring",r:43,tint:"gold",...cite(key)});
    text(x,526,amount,28,"title","gold");
    text(x,586,who,20);
  }
  card("swap",774,531,225,92,"No exchange","Amulya offers notes for gold",29,{line:"dashed",weight:2});
  card("suspicion",1080,531,310,92,"“I shall never ask.”","Nikhil XVI · He suspects a connection",33,{shape:"plain"});
  for (const [from,to] of [["unspent","swap"],["swap","bundle"],["spent","suspicion"],["suspicion","inspector"]]) {
    const key = [from,to].includes("swap")?"swap":"suspicion";
    const label = {unspent:"The sovereigns he wanted",swap:"The notes he offered",spent:"Missing from his safe",suspicion:"Missing from the office"}[from];
    edge(from+"-"+to,from,to,label,passages[key][2],{tint:"red",line:key==="swap"?"dashed":"dotted",weight:2.1});
  }
  rule(840,"double");
  card("restore",198,886,275,58,"Bimala XIX","She asks him to put it back.",22,{shape:"plain"});
  card("chakna",557,886,360,58,"Nikhil XV · Chakna","The inspector says Amulya reported a find.",22,{shape:"plain"});
  spec.push({mark:"key",at:[808,864],size:16,columns:2,width:269,items:[
    {shape:"ring",tint:"gold",text:"A sum proposed"},
    {line:"dashed",text:"A report or proposal"},
    {line:"solid",arrow:true,text:"The next scene"},
    {line:"dotted",tint:"red",text:"Nikhil’s suspicion"},
  ]});
  return {id:companion,name:"Two sums of six thousand",
    note:"Start with the twenty rolls, then look for the same sum in notes. In Bimala XIX Amulya describes an exchange he tried to make. In Nikhil XV the inspector produces the notes before Amulya speaks privately. Read each row from left to right. The dots above follow the three Stories in print.",
    geography:{chart:"diagram",archetype:"board",cartouche:[224,120],
      subtitle:"Why does the same sum appear twice?",spec},
    books:book("The rolls and bundle are schematic. The book gives the number of rolls only. Reports use both Chakua and Chakna. An attempt to exchange notes for sovereigns leaves both sums intact.")};
}

function publish(view) {
  const output = process.argv[2];
  if (output && path.basename(output)!==view.id) return;
  const dir = output || path.resolve(__dirname,"../../data",view.id);
  const {bytes,limit} = writeSheet(dir,{...common,...view});
  assert.ok(bytes<limit,view.id);
  console.log(view.id,bytes,"of",limit);
}
publish(board());

function timeline() {
  const tracks = [
    ["sandip","Sandip","His Story","#744386"],
    ["nikhil","Nikhil","His Story","#1b6c65"],
    ["bimala","Bimala","Her Story","#9a3451"],
    ["gold","Sovereigns","The offering","#905d0e"],
    ["notes","Notes","The remittance","#285a90"],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const chapters = [
    ["VI","Whose market?","refusal release distress demand"],
    ["VII","How much?","urgent promise"],
    ["VIII","Tomorrow","recall tomorrow"],
    ["IX","The safe","offering rolls table count refund jewels"],
    ["X","Two sums of 6,000","gang door guard kasim trip gift bundle unspent swap restore"],
    ["XI","An errand","regret letter"],
    ["XII","What the inspector never hears","cakes inspector chakna theory alone command spent suspicion return wound"],
  ];
  // Below the three voices, isolate passages about the actual sums. Naming
  // the narrator in the date keeps even a police theory inside a Story.
  const money = {
    gold:["offering","rolls","count","unspent","spent","return"],
    notes:["gang","bundle","inspector","chakna","alone"],
  };
  const disputed = new Set(["gang","guard","kasim","theory","alone","gift","swap"]);
  const major = new Set(["refusal","promise","rolls","refund","gang","bundle","swap","inspector","alone","suspicion","return"]);
  const segments=[], eras=[], ticks=[], events=[];
  for (const [label,heading,keys] of chapters) {
    const id="ch-"+label.toLowerCase(), seq=keys.split(" "), t0=events.length+0.5,t1=t0+seq.length;
    segments.push({id,t0,t1,mode:"linear",weight:seq.length});
    eras.push({id,segment:id,t0,t1,label:heading});
    ticks.push({label,segment:id,t:(t0+t1)/2,major:true});
    for (const key of seq) {
      const entry=cite(key), date=entry.locator.split(" ·")[0], t=events.length+1;
      const track=Object.keys(money).find(id=>money[id].includes(key)) ?? date.split(" ")[0].toLowerCase();
      const certainty=disputed.has(key) ? "disputed" : ["distress","suspicion"].includes(key) ? "inferred" : "canonical";
      events.push({id:key,track,t,segment:id,era:id,readingOrder:t,date,
        kind:["bundle","inspector","alone","return"].includes(key)?"revelation":"milestone",major:major.has(key),certainty,...entry});
    }
  }
  const links = [
    ["refusal","distress","A guess","divergence","Sandip interprets Bimala’s silence after her argument with Nikhil.","inferred"],
    ["promise","tomorrow","5,000 twice","convergence","Sandip hears the promise that Bimala repeats to herself."],
    ["rolls","table","The knot","causal","The rolls Bimala tied in her sari fall on the table."],
    ["count","refund","2,500 refused","divergence","The count prompts a proposal. The gold stays with Sandip."],
    ["gang","door","The other safe","causal","The news prompts a visit to the very room from which Bimala has already removed the gold."],
    ["gang","bundle","The same amount","foreshadow","The reader can now compare the reported loss with the notes in Amulya’s hands. Their source remains undisclosed.","inferred"],
    ["unspent","swap","No trade","divergence","Amulya’s account of trying to recover the sovereigns challenges Sandip’s story about the jewels.","disputed"],
    ["restore","letter","An errand first","causal","Bimala’s instruction takes precedence over her invitation."],
    ["theory","alone","In private","divergence","The inspector blames the manager and guard. Amulya’s account reaches Nikhil only after the inspector leaves.","disputed"],
    ["spent","suspicion","A question left open","convergence","Bimala’s admission prompts Nikhil to connect the losses, but he resolves never to ask how.","inferred"],
  ].map(([from,to,label,kind,note,certainty="canonical"])=>({from,to,kind,label,certainty,note,books:[title],
    locator: cite(from).locator+" · "+cite(to).locator, refs:[0]}));
  const chronology = {
    basis:"Read chapters VI to XII in Surendranath Tagore’s translation. Each step advances one passage. The lower two rows follow the sums. The narrator’s name stays with each passage.",
    travel:"In Bimala XIX, lines 6871–6885 and 6946–6956, Amulya shows her the notes and describes the exchange he tried to make. In Nikhil XV, lines 7808–7822, the inspector shows Nikhil the notes.",
    uncertainty:"The inspector leaves before Amulya claims he acted alone at lines 7855–7865. That claim conflicts with the first report. The steps give the order in which readers learn things. Time between events remains open.",
    refs:[0,1],
  };
  const route = (name,keys,note) => ({name,stops:keys.map(id=>cite(id).name),note,refs:[0,1]});
  const sums = events.slice(events.findIndex(e=>e.id==="offering"),events.findIndex(e=>e.id==="wound"));
  const routes=[
    route("Two sums of 6,000",sums.map(e=>e.id),
      "Follow the offering in Bimala XV through the inspector’s visit in Nikhil XV. The gold comes back only in Bimala XXIII."),
    route("A refusal in three voices",["refusal","release","distress","recall"],
      "Nikhil IX tells the argument. Sandip VII reads its aftermath in Bimala’s face. Bimala XIV remembers how she felt."),
  ];
  return {id:companion+"-timeline",name:"When the inspector leaves",
    note:"Who hears Amulya admit the robbery? Start with the inspector’s bundle in Nikhil XV. The manager’s visit to the police, a theory about the guard and a private claim of responsibility reach Nikhil in that order.",
    geography:{chart:"timeline",archetype:"chronicle",calendar:"Chapter · order of disclosure",cartouche:[700,45],
      dynamic:{defaultProjection:"story",projections:["story"],timeUnit:"Passage",playheadLabel:"Passage",
        presets:[{id:"all",label:"All passages"},{id:"voices",label:"Three voices",trackIds:["sandip","nikhil","bimala"]},
          {id:"sums",label:"The two sums",trackIds:["gold","notes"]}]},
      chronology,tracks,eras,events,links,scale:{unit:"passage",segments,xLeft:152,xRight:1352},axis:{ticks},
      annotations:[
        {at:[536,170],width:245,title:"Sandip’s last Story",text:"Sandip X ends chapter VII. When he unties the gold at the end, Bimala tells us what he does. Lines 8179–8204."},
        {at:[998,170],width:252,title:"Who hears the confession?",text:"The inspector shows Nikhil the notes and leaves. Only then does Amulya challenge the story of a gang. Nikhil XV, lines 7808–7865."},
        {at:[362,304],width:243,title:"One refusal",text:"Count the twelve turns in Nikhil IX, lines 4113–4140. Sandip has none. His judgement comes later, at lines 4212–4216."},
        {at:[200,820],width:275,title:"What becomes of the 2,500?",text:"In Bimala XVI, lines 5814–5827, Amulya proposes returning the difference between 6,000 and 3,500. Bimala refuses. A second 6,000 appears in notes."},
      ]},
    places:{regions:{"The request and the offering":[140,94,544,798],"The raid and the two returns":[640,94,726,798]}},
    books:book("These passages follow the telling. The unspent gold and the failed trade come from Amulya’s account. His errand to Calcutta remains in doubt. Chakua and Chakna follow the two reports.",routes)};
}
publish(timeline());
