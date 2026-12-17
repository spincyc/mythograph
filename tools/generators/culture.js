// node tools/generators/culture.js [data/culture-VIEW]
// Each comparison begins a new reading sequence. A single
// passage can be read as a point in that sequence or as part of a drawing.
const path = require("node:path");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const K = require("../kit/shapes");
const plates = require("../../data/plates/speculative.json");
const catalogue = require("../../data/works/speculative.json");
const { board } = require("../../engine/board");
const { about } = require("../../atlas/render/diagram-15-board");

function novel(id, route, limits, extra = []) {
  const title = catalogue.find(w => w.id === id).title;
  const sources = plates[id].sources.map(s => s[1]).concat(extra);
  return { title, route, limits, sources, scenes: [] };
}
const ph = novel("consider-phlebas", "The price of retrieval",
  "The prologue gives the fourth planet and the escape. Guides follow Horza from Sorpen to the station. Evacuation leaves open how long each survivor lives.");
const pg = novel("the-player-of-games", "Gurgeh’s terms",
  "The opening announces a game. SuperSummary supplies the bargain and the final identification. Readers debate the drone’s motive.",
  ["https://www.reddit.com/r/TheCulture/comments/imat1m", "https://www.reddit.com/r/TheCulture/comments/1funlem"]);
const uw = novel("use-of-weapons", "The operative’s name",
  "The prologue withholds the name only briefly. Criticism identifies the operative at the late meeting. The two childhood companions remain distinct.");
const iv = novel("inversions", "Oelph’s reach",
  "The candle and the locked journal belong to chapter one. A review describes the second court. The proposed matches with the cousins come from readers.",
  ["https://www.reddit.com/r/TheCulture/comments/1nxe8bn", "https://www.reddit.com/r/TheCulture/comments/1wogane/inversions_was_fine_spoilers/"]);
const ex = novel("excession", "Five signals in a file",
  "The x and o lines preserve the order of names. The replies suggest a direction for the exchange. No header proves the condition of the Mind.");
const hs = novel("the-hydrogen-sonata", "A guest under cover",
  "The envoy interprets a scan at Ablate. The guest never speaks independently. The later search follows Kirkus.");
const lw = novel("look-to-windward", "At the canal",
  "Kabe imagines the answer beside the tracks. Banks recalls a separate conversation. Kirkus places the concert when the nova light arrives.",
  ["https://inge.org.uk/banks/cnotes.htm"]);
const ma = novel("culture-matter", "The watchers",
  "The ridge gives two successive lines of sight. Reviews supply separate journeys. Oramen has a destination here and no recorded arrival.");
const sd = novel("surface-detail", "The two voices",
  "Lededje identifies the voices in the opening. Abigail Nussbaum’s review describes the transfer at death and the choice made in a new body.");

const scenes = new Map();
function event(novel, id, track, name, date, locator, refs, note, kind = "milestone", certainty = "canonical") {
  const e = { id, track, name, date, locator, refs, note, kind, certainty };
  assert(!scenes.has(id));
  novel.scenes.push(e);
  scenes.set(id, { novel, e });
}

// References here index each novel’s own list of URLs, starting at zero.
event(ph,"build","carrier","One new Mind","Prologue","Prologue · Factory craft",[0],
  "A factory craft makes a ship around a single Mind. The maker and its unnamed creation are two vessels.");
event(ph,"burst","mission","The hull breaks","Prologue","Prologue · Interception at the edge of the strand",[0],
  "The warship sets off its warheads at the edge of the galactic strand. The pattern of light gives away the Mind’s escape.");
event(ph,"escape","carrier","Fourth planet","Prologue","Prologue · Final transmission and Sullen Gulf",[0],
  "One Mind threads the expanding shells of energy and heads for Schar’s World. It escapes its own hull.", "discovery");
event(ph,"orders","mission","Horza’s orders","Chapter 2","Chapter 2 · After the attack on Sorpen",[1],
  "In the chapter guide the Idirans tell Horza where to look. He is to bring back the Mind.");
event(ph,"recruit","escort","A new recruit","Vavatch","Evanauth · Return to the Clear Air Turbulence",[2],
  "The synopsis puts a disguised Balveda aboard the ship as Horza takes command.");
event(ph,"station","mission","At the station","Schar’s World","Command System · The search and the collision",[2,3],
  "The search catches up with the Mind in the underground railway. In the account of the evacuation, Horza too needs help.");
event(ph,"rescue","escort","Balveda takes both","Evacuation","Chapter 12 · Evacuation from the station",[3],
  "The chapter guide credits Balveda with getting two evacuees out, the damaged Mind and an unconscious Horza.", "convergence");

event(pg,"forecast","mission","A long trip","Opening","Opening paragraph · The narrator’s promise",[0],
  "The voice promises a journey for a game before the reader knows the terms of travel.");
event(pg,"play","escort","Yay and Gurgeh","Desert","Opening · Desert encounter and recovery drones",[0],
  "The narrator has already announced play when Yay and Gurgeh meet in the desert.");
event(pg,"bargain","mission","Reinstatement","Chiark","Terms of travel · Mawhrin-Skel",[1],
  "In the guide Gurgeh makes restoring Mawhrin-Skel to Special Circumstances a condition of his journey.");
event(pg,"flere","escort","Flere-Imsaho","Outward","Departure for Azad · The assigned escort",[1],
  "A drone goes with Gurgeh under the name Flere-Imsaho. The guide identifies it as his companion abroad.");
event(pg,"court","mission","On Eä","Tournament","Arrival on Eä · The Emperor’s court",[1],
  "The guide places Gurgeh on the imperial home world before his meeting with the Emperor across the final board.");
event(pg,"final","mission","Castle Klaff","Final round","Echronedal · Incandescence",[1,2],
  "Gurgeh plays the Emperor as fire approaches the castle. Knowing who arranged the trip leaves the player’s moves his own.");
event(pg,"ash","carrier","Ash in a pocket","Return","Chiark · The balcony after the return journey",[1],
  "In the guide, a little ash from Echronedal comes home with Gurgeh. He finds it in his jacket.");
event(pg,"teller","escort","One narrator","Closing voice","Closing disclosure · The narrator’s two names",[1,3,4],
  "The guide identifies the narrator as both Flere-Imsaho and Mawhrin-Skel. Readers dispute whether the offer to cheat served as blackmail or a test.", "revelation");

event(uw,"balcony","witness","An unnamed man","Prologue","Prologue · Balcony and glass",[0],
  "A young man leaves the balcony. The scene introduces him before giving the reader a name.");
event(uw,"chairs","past","A hall of chairs","Prologue","Prologue · Mosaic floor",[0],
  "He returns to the mosaic hall. There are many chairs in this room, long before the story of one particular chair.");
event(uw,"cullis","name","Zakalwe","Prologue","Prologue · Cullis addresses the young man",[0],
  "Cullis calls the man Zakalwe before the prologue ends. The address tells us which name he answers to.");
event(uw,"wage","witness","Finding Livueta","Mission","Forward chapters · Price of the Beychae mission",[2],
  "In the synopsis the operative wants Livueta’s whereabouts in return for bringing a politician back into public life.");
event(uw,"children","past","Two boys","Reverse chapters","Childhood · Cheradenine, his sisters and Elethiomel",[2],
  "The backward thread reaches the household shared by Cheradenine Zakalwe, his sisters and Elethiomel. Either boy might own a particular memory.");
event(uw,"chair","past","The chair","Civil war","Darckense · The chair sent to her brother",[2,3],
  "The accounts distinguish the man who sends the chair made from Darckense’s remains, Elethiomel, from the brother who receives it, Cheradenine.");
event(uw,"refusal","name","Elethiomel","Refusal","Livueta’s refusal · Schmitt on the two identities",[3,2],
  "Livueta’s refusal exposes Elethiomel. He has taken Cheradenine’s name. The balcony scene still begins anonymously.", "revelation");

event(iv,"call","witness","From the workshop","Chapter 1","Chapter 1 · Third day of planting season",[0],
  "Vosill summons Oelph from the workshop. His report is addressed to his master.");
event(iv,"candle","witness","In the dark","Chapter 1","Chapter 1 · Furniture and candle in the study",[0],
  "Oelph knows the arrangement of the study, yet displaced furniture forces him to feel his way towards the candle.");
event(iv,"lock","past","The moving chain","Chapter 1","Chapter 1 · Vosill’s locked journal",[0],
  "The chain on the journal is still swinging. The pages are out of sight. Drezen is only Oelph’s guess about where the writing goes.");
event(iv,"transcript","name","A transcript?","Journal","The journal · Purported agreement against Vosill",[1],
  "A synopsis describes what Oelph attributes to the journal. It leaves the origin of the supposed transcript uncertain.", "milestone", "disputed");
event(iv,"dewar","witness","DeWar","Tassasen","Alternating account · UrLeyn’s household",[2],
  "The review follows DeWar in another court. The political parallel invites comparison with Vosill.");
event(iv,"cousin","past","One child?","Lavishia","Lavishia tales · Readers on DeWar",[2,3,4],
  "One reading accepts DeWar as a child in the tales while leaving the other child unidentified.", "milestone", "disputed");
event(iv,"vosill","name","Both cousins?","Lavishia","Lavishia tales · Readers on Vosill and DeWar",[0,2,3,4],
  "Another reading matches both cousins to the two adults. Oelph’s view of the journal gives no proof of shared childhood or kinship.", "revelation", "disputed");

event(ex,"file","voice","File 119","Opening","Grey Area file n428857/119 · Opening pair of addresses",[0],
  "Honest Mistake forwards a sequence to Grey Area. We read the covering message before the five signals it encloses.");
event(ex,"broadcast","access","Broadcast","1446 · 1","n428855/1446 · Signal 1, skein broadcast",[0],
  "The first signal is a short broadcast. Its place inside the file comes before the appearance of the two full ship names.");
event(ex,"short","access","Shorthand","1446 · 2","n428855/1446 · Signal 2, swept beam",[0],
  "An abbreviated signal follows. The tag xFATC precedes the full address pair.");
event(ex,"anomaly","voice","Anomaly","1446 · 3","n428855/1446 · Signal 3, relay",[0],
  "The third signal identifies an anomaly. Fate Amenable To Change follows x and Ethics Gradient follows o.");
event(ex,"peril","claim","Danger?","1446 · 4","n428855/1446 · Signal 4, tight beam",[0],
  "Under the same two names, the fourth signal provisionally rates the danger and describes precautions.");
event(ex,"clear","voice","All clear","1446 · 5","n428855/1446 · Signal 5, public retraction",[0],
  "Fate Amenable To Change appears to withdraw the alarm, blaming a Scapsile Vault Craft. The address pair stays the same.", "revelation");
event(ex,"subverted","access","Subversion?","119 · Reply","File 119 · Grey Area after the relay",[0],
  "Grey Area suspects the ship has fallen under another intelligence’s control.", "divergence","disputed");
event(ex,"lie","claim","A lie?","119 · Answer","File 119 · Honest Mistake’s answer",[0],
  "Honest Mistake reports the competing belief that the Mind is intact and lied. Neither ship can inspect the sender’s Mind.", "divergence","disputed");
event(ex,"seized","access","A ship taken","Elench","Elench ship · Companionway after the file",[0],
  "Sisela Ytheleus experiences the takeover of its vessel. This scene begins on its own clock.");
event(ex,"twin","claim","A twin ejected","Interrogation","Displacer · The captor’s account of the twin",[0],
  "The captor says a copy of the drone’s mind-state left in its twin. The fate of the copy remains open.", "milestone", "inferred");

event(hs,"meeting","voice","Two ships","Ablate","Opening · Ships in the blast shadow",[0],
  "The ships meet in the shelter of a planetary fragment. Only then does the narrative turn to the planet’s loss.");
event(hs,"planet","access","A world cut up","Two millennia back","Opening · The surviving fragment",[0],
  "The planet was deliberately destroyed shortly before the supernova. Two millennia later the ships meet above a dome on the surviving fragment.", "jump");
event(hs,"hail","voice","A guest aboard","First hail","Ablate · Hail to 8*Churkun and exchange with the captain",[0],
  "Exaltation-Parsimony III describes the concealed passenger as an invited guest. The Gzilt ship and its virtual captain have different roles.");
event(hs,"shield","claim","What message?","Challenge","Exchange · Shielding and the carrier’s challenge",[0],
  "The visitor disclaims knowledge of the message. Its account of the invitation offers no evidence of the contents.");
event(hs,"scan","access","The scan","Inspection","Exchange · Inspection of the passenger",[0],
  "Once it has read the results, the visitor can offer an interpretation.");
event(hs,"confession","claim","A confession?","After the scan","Exchange · The visitor’s reading of the scan",[0],
  "The visiting vessel now thinks the message may be a confession. That interpretation belongs to the ship. The passenger supplies no independent account.", "revelation","inferred");
event(hs,"loss","voice","Envoy destroyed","Attack","Ablate · Attack over the crater facility",[0],
  "The attack destroys the visiting ship over the surviving fragment. This is the second destruction in the opening.", "milestone");
event(hs,"search","access","A search for QiRia","Afterwards","After the attack · Kirkus on Vyr Cossont’s search",[2],
  "Kirkus connects the aftermath to Vyr Cossont’s search for Ngaroe QiRia and evidence about the Book of Truth.");

event(lw,"snow","eye","Far rim","Canal","Chapter 1 · Aquime City on Xaravve",[0,5],
  "From the snowy canal path Kabe sees light from the far side of Masaq’. Banks places a typical Orbital’s Hub in the space inside its rim.");
event(lw,"morning","ear","The interview","Recollection","Chapter 1 · The morning interview recalled at the canal",[0],
  "Kabe remembers what Ziller said in an interview that morning about the coming night.");
event(lw,"prints","eye","Three trails","Snow","Chapter 1 · Footprints on the canal path",[0],
  "Kabe sees three lines of prints. They are a visible trace of the walker.");
event(lw,"imagined","ear","Hub’s imagined reply","Thought","Chapter 1 · The identification Kabe imagines",[0],
  "Kabe supplies the identification he thinks Hub could make. No answer from Hub reaches the canal.", "milestone","inferred");
event(lw,"ring","witness","Hub speaks","Soliton","Chapter 1 · Upper ballroom aboard Soliton",[0],
  "Aboard Soliton, Hub speaks through Kabe’s nose ring about Mr. Olsule, who has mistaken a brooch for his terminal.");
event(lw,"war","ear","Hub tells Ziller","Recollection","Banks on Hub’s account to Ziller",[3],
  "Banks recalls Hub speaking to Ziller about its own experience in the war.");
event(lw,"concert","after","Nova light","Concert","Concert on Masaq’ · Kirkus on the nova",[4],
  "Kirkus places the performance centuries after the nova, at the moment its light reaches Masaq’.", "convergence");

event(ma,"display","eye","The display closes","Prologue","Prologue · Djan dismisses the drone display",[0],
  "Djan turns away from the image offered by the drone.");
event(ma,"road","eye","West by binoculars","Prologue","Prologue · The road seen from the ridge",[0],
  "Djan Seriy Anaplian looks through her father’s binoculars again. She can make out dust on the road to the west.");
event(ma,"sleep","witness","Xuss watches Djan","Prologue","Prologue · Breathing on the ridge",[0],
  "Djan lays the binoculars on the table and pulls her hat down. Turminder Xuss watches her breathing slow as she falls asleep.", "revelation");
event(ma,"murder","witness","Ferbin sees","Sursamen","Death of King Hausk · Ferbin in hiding",[1],
  "In the synopsis Ferbin sees tyl Loesp kill King Hausk. Oramen lacks the knowledge his brother has.");
event(ma,"flee","after","Off the Shellworld","Ferbin","Allbery on Ferbin and Holse leaving Sursamen",[2],
  "Ferbin and Holse leave Sursamen in search of help. Allbery follows their flight beyond the Shellworld.");
event(ma,"towards","after","Towards the city","Oramen","Sales on the Ninth Level · Falls of Hyeng-zhar",[3],
  "Oramen follows the army towards the exposed Nameless City. The review gives a direction here. His arrival remains unmarked.");

event(sd,"first","ear","Jasken","First voice","Opening · Pursuit beside the painted canvas",[0],
  "Lededje can already tell who is speaking from beside the canvas. She recognizes Jasken first.");
event(sd,"second","ear","Veppers","Second voice","Opening · Second voice in the fly tower",[0],
  "She recognizes Veppers too. Both names are available to her before the two figures come into view.");
event(sd,"gantry","eye","The gantry","North wall","Opening · Line of sight from the canvas",[0],
  "Lededje sees the figures below and to her left on the north wall gantry.", "discovery");
event(sd,"lace","after","Neural lace","At death","Nussbaum on the transfer to a Culture ship",[1],
  "At death the lace sends her memories and personality to a Culture ship. Her first body stays behind.");
event(sd,"home","witness","A new body","Recovery","Nussbaum on Lededje’s choice after recovery",[1],
  "Lededje decides to return home in her new body. The decision alone tells us nothing about her route.");

const unique = values => [...new Set(values)];
function set(id, suffix, volumes) {
  // Keep the checked URLs that support this selection. Preserve the
  // relative order of the source list when omitting unused reviews.
  for (const v of volumes) {
    const used = unique(v.scenes.flatMap(e=>e.refs)).sort((a,b)=>a-b);
    v.sources = used.map(i=>v.sources[i]);
    for (const e of v.scenes) e.refs = e.refs.map(i=>used.indexOf(i));
  }
  const sources = unique(volumes.flatMap(v => v.sources));
  function claim(key) {
    const { novel, e } = scenes.get(key);
    assert(volumes.includes(novel));
    return { id:key, name:e.name, books:[novel.title], locator:e.locator,
      refs:e.refs.map(n => sources.indexOf(novel.sources[n])), note:e.note };
  }
  const shared = { title:"The Culture · " + suffix, companion:"culture", category:"Science fiction",
    author:"Iain M. Banks", preview:[0,0,1400,960], sources };
  const books = fn => volumes.map(v => ({
    title:v.title, sources:v.sources, limits:v.limits, routes:fn ? fn(v) : []
  }));
  return { id, volumes, claim, shared, books };
}
const journeys = set("culture", "Fellow travellers", [ph,pg]);
const names = set("culture-names", "Borrowed names", [uw,iv]);
const signals = set("culture-signals", "Ships in conversation", [ex,hs]);
const senses = set("culture-senses", "Watching and listening", [lw,ma,sd]);

// Each scale segment counts selected moments, including changes of
// speaker. Only the reading sequence carries across the double slashes.
function timeline({id, volumes, shared, books, claim}, name, trackRows, labels, edges, note, uncertainty) {
  const tracks = trackRows.map(([id,label,sublabel],i) => ({
    id,label,sublabel,kind:"thread",tint:["#23596d","#8b3326","#4e6736","#755683"][i]
  }));
  const segments = [], eras = [], ticks = [], events = [];
  volumes.forEach((v,i) => {
    const key = "part" + (i+1), t0 = events.length + .5, weight = v.scenes.length, t1 = t0 + weight;
    segments.push({id:key, mode:"linear", t0, t1, weight, breakAfter: i+1 < volumes.length});
    eras.push({id:key, segment:key, t0,t1, label:v.title});
    for (const e of v.scenes) {
      const t = events.length + 1;
      events.push({...e, ...claim(e.id), t, readingOrder:t, major:e.kind!=="milestone",
        segment:key, era:key });
      if (labels[e.id]) ticks.push({segment:key,t,label:labels[e.id],major:true});
    }
  });
  const links = edges.map(([from,to,kind,label,note,certainty="canonical"]) => {
    const a = claim(from), b = claim(to);
    assert.deepEqual(a.books,b.books);
    return {from,to,kind,label,shortLabel:label,note,certainty,books:a.books,
      ...(to==="lie" && {curve:-148}),
      refs:unique([...a.refs,...b.refs]),locator:a.locator + " · " + b.locator};
  });
  return {...shared, id:id+"-timeline", name, note, books:books(v => [{
    name:v.route, stops:v.scenes.map(e=>e.name), refs:unique(v.scenes.flatMap(e=>e.refs)),
    note:v.limits
  }]), geography:{
    chart:"timeline", archetype:"chronicle", cartouche:[700,40], calendar:"Passages in reading order",
    chronology:{ basis:note, uncertainty, refs:unique(events.flatMap(e=>e.refs)) },
    scale:{unit:"passage",xLeft:168,xRight:1340,breakGap:28,segments},
    tracks,events,eras,axis:{ticks},links,
    annotations:notes[id].map(([x,y,width,title,text])=>({at:[x,y],width,title,text}))
  }};
}

const notes = {
  culture: [
    [216,737,222,"A prisoner comes back","Balveda joins the search under a disguise. By the evacuation at Schar’s World she is the one who can help Horza."],
    [778,238,323,"Ash on Chiark","The fire reaches the last game. A little of Echronedal makes the journey home in Gurgeh’s pocket."],
    [759,696,209,"The price of play","Gurgeh wants a favour for Mawhrin-Skel. The drone beside him abroad already knows the terms."]
  ],
  "culture-names": [
    [229,666,304,"Two boys in one household","The boy who grows up to send the chair is different from the boy whose name the operative uses."],
    [809,703,171,"In the dark","Knowing the way around the study gives Oelph no way to read the book on this visit."],
    [1168,190,169,"The second child","The two readings of Lavishia differ over Vosill. Neither proves kinship."]
  ],
  "culture-signals":[
    [570,229,193,"An address survives","Signals three to five keep the same names even as the danger turns into an all-clear."],
    [215,681,203,"Who can tell?","The correspondents can read what was sent. Neither can inspect the other Mind."],
    [1029,297,178,"The second loss","The planet is already gone. The visitor can still answer a challenge at its remnant."]
  ],
  "culture-senses":[
    [193,758,212,"A voice on the barge","Hub speaks to Kabe on Soliton. At the canal the answer comes from Kabe alone."],
    [780,415,174,"A change of view","The binoculars come to rest on the table. Xuss watches Djan’s breathing slow."],
    [1080,646,184,"Out of sight","Lededje has named both men before she can see down to the gantry."]
  ]
};
const series = [
  timeline(journeys,"Who arranges the trip?",[
    ["carrier","What survives","A Mind and a trace"],
    ["mission","The task","Orders and play"],
    ["escort","Companions","Who brings whom"]
  ],{build:"Prologue",orders:"Sorpen",station:"Station",forecast:"Opening",bargain:"Terms",final:"Fire",teller:"Home"},[
    ["build","escape","causal","One Mind","The Mind built into this short-lived ship survives its destruction."],
    ["escape","rescue","convergence","The fugitive","The damaged Mind in Balveda’s care is the one that fled the unnamed hull."],
    ["station","rescue","convergence","Two evacuees","By the time Balveda gets them out, the searcher needs help too."],
    ["forecast","final","foreshadow","The distant game","The last board makes good the narrator’s opening promise."],
    ["bargain","teller","convergence","Mawhrin-Skel","The guide identifies the drone named in Gurgeh’s terms with his narrator."],
    ["flere","teller","convergence","Flere-Imsaho","Gurgeh’s escort also tells his story."]
  ],"Follow the Mind out of the prologue to Balveda’s rescue, then begin again with Gurgeh’s game. The voice at the end of his journey changes the meaning of his terms at home.",
  "The two novels have separate clocks. Spaces count selected passages. The orders, rescue and final identification follow plot guides."),
  timeline(names,"How late is a name?",[
    ["witness","Observers","Who is present"],
    ["name","Names","What they claim"],
    ["past","The past","What remains hidden"]
  ],{balcony:"Prologue",wage:"Mission",children:"Childhood",refusal:"Refusal",candle:"Chapter 1",dewar:"Tassasen",vosill:"Lavishia"},[
    ["cullis","refusal","convergence","A name borrowed","Cullis uses the name that Livueta’s refusal calls into question."],
    ["children","chair","causal","Two commands","Two boys grow into enemies. The sender and recipient of the chair are different men."],
    ["lock","transcript","divergence","The unseen pages","Oelph reports a transcript without seeing those pages on his visit.","disputed"],
    ["dewar","cousin","divergence","A proposed match","One reading accepts only DeWar as a child in the tale.","disputed"],
    ["dewar","vosill","divergence","A second match","Another reaches across the courts to identify Vosill as well.","disputed"]
  ],"Read the name Cullis uses before the older story about the two boys. In the next novel compare what Oelph sees with what readers find in the Lavishia tales.",
  "The childhood scenes belong to the receding thread. The synopsis groups those memories here. The last two readings of Lavishia are alternatives with no chronological priority."),
  timeline(signals,"Before the answer",[
    ["voice","Speakers","Hails and replies"],
    ["access","Access","Who sees what"],
    ["claim","Claims","What it may mean"]
  ],{file:"119",short:"1446",clear:"All clear",lie:"119",seized:"Elench",planet:"Ablate",shield:"Challenge",confession:"Reading",search:"Search"},[
    ["file","broadcast","retrograde","Earlier signals","The covering file takes the reader back to the first of five earlier signals."],
    ["anomaly","clear","divergence","Retracted","The address pair remains in place when the alarm is withdrawn."],
    ["clear","subverted","divergence","Taken over?","Grey Area suspects a changed allegiance.","disputed"],
    ["clear","lie","divergence","Intact?","Honest Mistake relays a rival explanation.","disputed"],
    ["meeting","planet","retrograde","Two millennia","The description returns to the loss of the planet before resuming the meeting."],
    ["scan","confession","causal","A possible reading","The envoy draws a conclusion only after the scan.","inferred"],
    ["loss","search","causal","The inquiry","Kirkus describes the inquiry after the attack."]
  ],"Begin with file 119. The five earlier signals appear inside it. At Ablate the ships meet before the narrator looks back two millennia to the planet’s destruction.",
  "Read the jumps as turns in the telling. The Elench scene has its own clock. The order of the two novels gives no interval between their events."),
  timeline(senses,"When the watcher changes",[
    ["eye","Sight","What comes into view"],
    ["ear","Voices","Heard or imagined"],
    ["witness","Observers","Who knows"],
    ["after","Afterwards","Later accounts"]
  ],{snow:"Canal",prints:"Tracks",concert:"Concert",road:"Ridge",murder:"Sursamen",first:"Fly tower",gantry:"Gantry",home:"Ship"},[
    ["snow","morning","retrograde","That morning","At the canal Kabe remembers the earlier interview."],
    ["prints","imagined","causal","In Kabe’s mind","The visible tracks inspire an imaginary answer.","inferred"],
    ["road","sleep","divergence","Eyes on Djan","The view along the road gives way to the drone’s watch over Djan."],
    ["murder","flee","causal","Ferbin flees","What Ferbin sees drives him from Sursamen."],
    ["first","gantry","convergence","Two voices first","Lededje knows the voices before she can see their owners."],
    ["lace","home","causal","Memories sent","The ship receives Lededje’s memories and personality. In a new body she chooses to return."]
  ],"Kabe’s recollection interrupts the canal walk. Read the two watches on the ridge in succession, then listen with Lededje before the gantry comes into view.",
  "Each novel begins again. The concert coincides with arriving light. Ferbin’s flight and Oramen’s march follow separate reviews, with no shared timetable.")
];

function draw(sheet) {
  const output = process.argv[2];
  if (output && path.basename(output)!==sheet.id) return;
  const {dir, spec} = writeSheet(output || path.join(__dirname,"../../data",sheet.id),sheet);
  if (sheet.anchors) {
    // The kit checks explicit coordinates. Store anchor names in the
    // finished map so moving a world also moves its point and orbit.
    const key = at => Object.keys(sheet.anchors).find(k=>at===sheet.anchors[k]) ?? at;
    const map = JSON.parse(fs.readFileSync(spec,"utf8"));
    writeJSON(spec,{...map,anchors:sheet.anchors});
    const geo = JSON.parse(fs.readFileSync(path.join(dir,"geography.json"),"utf8"));
    geo.core = key(sheet.geography.core);
    geo.lanes = sheet.geography.lanes.map(l=>({...l,points:l.points.map(key)}));
    geo.bodies = sheet.geography.bodies.map(b=>({...b, at:key(b.at)}));
    geo.orbits = sheet.geography.orbits.map(o=>({...o,center:key(o.center)}));
    writeJSON(path.join(dir,"geography.json"),geo);
    const places = sheet.places;
    const settlements = Object.fromEntries(Object.entries(places.settlements).map(([k,p])=>[k,{...p,at:key(p.at)}]));
    writeJSON(path.join(dir,"places.json"),{...places,settlements});
  }
  const {bytes,limit}=weigh(spec);
  assert(bytes<limit,sheet.id+" is too large");
  console.log(sheet.id,bytes);
}
series.forEach(draw);

// The upper journey ends at the fourth orbit. The lower one folds back
// on itself. Their positions relative to one another carry no information.
function stars() {
  const { shared, books } = journeys;
  const anchors = {
    maker:[155,243], burst:[502,165], sun:[940,286], schar:[1190,286],
    sorpen:[102,512], hand:[288,412], cat:[454,467], vavatch:[696,499],
    chiark:[179,757], ea:[750,676], fire:[1180,752]
  };
  const places = {
    maker:["Factory craft",0,32], burst:["The exploding ship",0,-28],
    schar:["Schar’s World",0,-89], sorpen:["Sorpen",0,53],
    hand:["Hand of God 137",0,-22], cat:["Clear Air Turbulence",0,28],
    vavatch:["Vavatch",0,50],chiark:["Chiark",0,58],
    ea:["Eä",0,-62],fire:["Echronedal",0,-80]
  };
  const town = k => places[k][0];
  const sky = (k,name,r,tint,kind="terrestrial")=>({at:anchors[k],name,r,kind,tint});
  const geography = {
    chart:"stars", allEstimated:true, scale:{label:"Two journeys · separate schematic scales"},
    core:anchors.sun, lanes:[],
    arms:[[[10,284],[171,193],[311,175],[495,102],[572,10]],
      [[1230,20],[1317,175],[1322,322],[1221,444],[1096,524]]],
    bodies:[
      sky("sun","Yellow dwarf",49,"#f8bf35","star"),
      sky("schar","Schar’s World",70,"#618eae"),
      sky("sorpen","Sorpen",31,"#a37153"),
      sky("ea","Eä",43,"#56a7a6"),
      sky("fire","Echronedal",61,"#dd643a")
    ],
    orbits:[...[75,132,195,250].map((rx,i)=>({center:anchors.sun,rx,ry:rx*.66,name:"Orbit "+(i+1)})),
      ...["chiark","vavatch"].flatMap(k=>[0,6].map(d=>({center:anchors[k],rx:80+d,ry:26+d,angle:-16,kind:"zone"})))]
  };
  const settlements = Object.fromEntries(Object.entries(places).map(([k,[name,dx,dy]])=>
    [name,{at:anchors[k],offset:[dx,dy],major:true}]));
  const titles = {
    "Consider Phlebas":[641,67,0,21,"polity"],
    "Sullen Gulf":[631,247,-35,18,"nebula"],
    "Fourth from a yellow sun":[989,77,0,16,"region"],
    "Horza’s commission":[318,326,0,18,"region"],
    "Balveda takes both out":[1181,473,0,16,"region"],
    "The Player of Games":[422,618,0,21,"polity"],
    "Small Magellanic Cloud":[997,592,0,18,"nebula"],
    "Home with the ash":[661,858,0,19,"region"]
  };
  const passages = [];
  function leg(a,b,via) {
    const info = typeof via==="string" ? {break:via} : {via,mode:"starship"};
    passages.push({from:town(a),to:town(b),directed:true,...info});
    if (info.via) geography.lanes.push({
      kind:["sorpen","hand","vavatch"].includes(a) ? "corridor":"hyperlane",
      name:a==="hand"?"The pirate rescue":town(a)+" to "+town(b),points:[anchors[a],...info.via,anchors[b]]
    });
  }
  leg("maker","burst",[[255,208],[314,234],[402,174]]);
  leg("burst","schar",[[620,133],[823,159],[1064,207]]);
  leg("sorpen","hand",[[184,424]]);
  leg("hand","cat",[[367,419]]);
  leg("cat","vavatch","The summary skips from the pirate raids to Horza’s captivity on an island.");
  leg("vavatch","schar",[[841,464],[1069,428],[1157,360]]);
  leg("chiark","ea",[[358,691],[589,654]]);
  leg("ea","fire",[[905,666],[1025,680]]);
  leg("fire","chiark",[[1040,862],[738,897],[382,878]]);
  const visit = (id,k,label,locator,refs,note,target) => ({
    id, place:town(k),label,locator,refs,note,
    ...(target && {links:[{label:journeys.claim(target).name,hash:"#culture-companions?item="+target}]})
  });
  const route = (name,note,visits) => ({name,note,visits,major:true,
    stops:visits.map(v=>v.place),refs:unique(visits.flatMap(v=>v.refs))});
  const mind = route("The Mind","Prologue. One Mind escapes as the ship that carries it destroys itself.",[
    visit("mind/maker","maker","One Mind","Prologue · Factory craft",[0],"A factory craft makes a vessel around the new intelligence.","build"),
    visit("mind/burst","burst","The ambush","Prologue · Edge of the galactic strand",[0],"The ship’s own warheads destroy it. They leave the Mind a narrow path of escape."),
    visit("mind/schar","schar","A cold refuge","Prologue · Fourth planet",[0],"The Mind makes for the fourth planet near the Sullen Gulf. Only the order of the orbit is known.","escape")
  ]);
  const horza = route("Horza","From the Sorpen rescue to the station. Balveda, once a prisoner, brings out the man sent for the Mind.",[
    visit("horza/sorpen","sorpen","Two agents","Chapters 1–2 · The Idiran attack",[0,1,2],"The Idirans recover Horza and take Balveda prisoner."),
    visit("horza/orders","hand","The assignment","Chapter 2 · Xoralundra’s cabin",[0,1],"Horza learns of the Mind’s hiding place. The assignment follows the attack on Sorpen.","orders"),
    visit("horza/cat","cat","A pirate crew","Attack on the Idiran vessel · The pirate rescue",[2],"In the synopsis, Horza is picked up by the pirate crew after an attack on his ship."),
    visit("horza/vavatch","vavatch","A disguised recruit","Evanauth · Return to the ship",[2],"Horza reaches Evanauth after escaping the island. Back aboard the ship he recognizes Balveda in disguise."),
    visit("horza/schar","schar","Two evacuees","Chapter 12 · Schar’s World station",[2,3],"The guide credits Balveda with getting the damaged Mind and the unconscious Horza out of the station.","rescue")
  ]);
  const gurgeh = route("Gurgeh","From the bargain on Chiark to the final game and home. SuperSummary traces the ash in his pocket to Echronedal.",[
    visit("gurgeh/terms","chiark","The price of travel","Opening · Terms of travel in the guide",[0,1,3,4],"The narrator promises a journey. In the guide Gurgeh sets his condition here. Readers debate whether the drone’s invitation to cheat was blackmail or a test.","bargain"),
    visit("gurgeh/ea","ea","At court","Arrival in Azad · Eä",[1,2],"The guide brings Gurgeh to Eä in the Empire of Azad. The synopsis places the empire in the Small Magellanic Cloud.","flere"),
    visit("gurgeh/klaff","fire","The final game","Castle Klaff · Incandescence",[1,2],"Gurgeh faces the Emperor as the fire approaches the castle."),
    visit("gurgeh/return","chiark","After the journey","The return home · Ash and closing voice",[1],"Gurgeh finds ash from the Fire Planet. The closing narrator claims both names, the drone at home and the one abroad.","teller")
  ]);
  return {...shared,id:"culture",name:"Two voyages under orders",anchors, geography, places:{settlements,titles},passages,
    note:"Read across the upper sky to the fourth planet. The Mind and Horza converge there. Balveda must bring both out. Below, follow Gurgeh back to Chiark and open his return to find the drone’s two names. Each half has its own scale. Dashes follow each journey across the sky. Positions, colours and curves are schematic. The rings at Chiark and Vavatch stand for Orbitals.",
    books:books(v=>v===ph?[mind,horza]:[gurgeh])};
}
draw(stars());

// Kit geometry on a board uses its named inks, so hatching survives the
// switch to monochrome. All four drawings cite the same passages as their
// chronologies. Selecting a link opens the evidence at its two ends.
const tidy = pts => pts.map(p=>p.map(K.round));
const oval = (x,y,w,h) => K.ring(x,y,w,h,48);
function drawing(set, name, subtitle, note, at=[700,111], suffix="") {
  const { shared, claim, books } = set;
  const spec = [];
  let volume;
  function put(m) { spec.push({...m, ...(volume && {books:[volume.title]})}); }
  function book(v) {volume=v;}
  function label(x,y,text,size=20,style="label",tint="ink") {
    put({mark:"text",at:[x,y],text,size,style,tint});
  }
  function title(x,y,text) {label(x,y,text,17,"heading");}
  function rule(points,tint="ink",weight=1.5,line="solid") {put({mark:"rule",points:tidy(points),tint,weight,line});}
  function shape(points,fill,tint="ink",weight=1.5,line="solid",id) {
    put({mark:"shape",...(id && claim(id)),points:tidy([...points,points[0]]),...(fill && {fill}),tint,weight,line});
  }
  function card(id,x,y,w,title,text,tint="ink",size=24,shape="plain",h=69) {
    put({mark:"card",...claim(id),box:[x-w/2,y-h/2,w,h],title,...(text && {text}),size,tint,shape});
  }
  function link(from,to,name,note,tint="red",line="solid",weight=3,via,arrow="end") {
    const a=claim(from), b=claim(to);
    assert.deepEqual(a.books,b.books);
    put({mark:"link",id:from+"-"+to,from,to,name,note,tint,line,weight,arrow,
      ...(via && {via}),locator:a.locator+" · "+b.locator,refs:unique([...a.refs,...b.refs])});
  }
  function finish(preferDark=false) {
    const geography = {chart:"diagram",archetype:"board",cartouche:at,subtitle,spec,...(preferDark && {preferDark})};
    const used = unique(spec.flatMap(m=>m.refs || [])).sort((a,b)=>a-b);
    const sources = used.map(i=>shared.sources[i]);
    for (const m of spec) if (m.refs) m.refs = m.refs.map(i=>used.indexOf(i));
    const sheet = {...shared,sources,id:set.id+suffix, name, note, geography,
      books:books().map(b=>({...b,sources:b.sources.filter(url=>sources.includes(url))}))};
    board(JSON.parse(JSON.stringify(spec)),sheet.id,sheet.sources.length,about(geography,sheet));
    draw(sheet);
  }
  return {label,title,book,rule,shape,card,link,finish};
}

function companions() {
  const {label,title,book,rule,shape,card,link,finish} = drawing(journeys,
    "Who takes whom?", "Follow the Mind, then the drone.",
    "A broken hull opens onto the single Mind that gets away. Two paths meet at Balveda’s rescue. Below, read the drone’s two names back from the closing voice. The board stands for play. Its pattern records no moves.",
    [700,110],"-companions");
  book(ph);
  title(254,88,ph.title);
  label(254,128,"One hull lost",31,"title","blue");
  // Two jagged halves of an improvised hull leave room for one thread.
  const hull = [[60,310],[118,221],[314,221],[376,266],[339,264],[356,285],[289,251],[137,251],[85,310]];
  for (const sign of [1,-1]) {
    shape(hull.map(([x,y])=>[x,311+(y-311)*sign]),"blue","blue",2);
    rule([[94,311-18*sign],[136,311-72*sign],[301,311-72*sign]],"blue",1);
    for (let j=0;j<7;j++) {
      const x=146+j*21;
      rule([[x,311-89*sign],[x+16,311-61*sign]],"blue",1);
    }
  }
  card("build",206,311,173,"A new Mind","In the unnamed ship","blue",26);
  card("escape",598,311,206,"One escapes","The fourth planet","red",30);
  link("build","escape","One path through","The hull destroys itself. Its Mind threads a way out through the expanding blasts.","red","solid",6);
  for (const r of [35,55,75]) {
    rule(K.arc(392,311,r*.62,r,205,337,30),"orange",2);
    rule(K.arc(392,311,r*.62,r,23,155,30),"orange",2);
  }
  card("orders",595,447,201,"Horza","Sent to retrieve it","blue",27,"round");
  link("orders","escape","The assignment","The guide gives Horza a target, the Mind already in hiding.","blue","dotted",2.8);
  title(1124,88,"Schar’s World");
  label(1124,128,"Two to bring out",31,"title","red");
  card("rescue",1196,376,248,"Balveda","Gets both out of the station","red",40,"box",110);
  link("escape","rescue","The damaged Mind","The guide follows the same Mind out of the station in Balveda’s care.","red","solid",6,[[925,311],[1014,376]]);
  link("orders","rescue","The unconscious man","The intended rescuer is the other evacuee.","blue","solid",5,[[925,447],[1014,376]]);
  label(831,287,"Damaged",24,"caption","red");
  label(831,482,"Unconscious",24,"caption","blue");
  book();
  rule([[54,530],[1346,530]],"ink",1);
  book(pg);
  title(246,590,pg.title);
  label(250,638,"Two names",33,"title","teal");
  label(1114,605,"One drone",33,"title","red");
  // A small lozenge of alternating fields, independent of the drone’s
  // converging roles. There is deliberately no line to Gurgeh’s moves.
  const tile=(i,j)=>[650+(i-j)*41,601+(i+j)*21];
  for(let i=0;i<6;i++) for(let j=0;j<6;j++)
    shape([tile(i,j),tile(i+1,j),tile(i+1,j+1),tile(i,j+1)], (i+j)%2?"teal":"gold","ink",.8);
  card("final",650,733,241,"Gurgeh plays","Against the Emperor","gold",25,"box",64);
  card("bargain",240,728,225,"Mawhrin-Skel","A condition of travel","teal",26,"round");
  card("flere",240,854,225,"Flere-Imsaho","Companion abroad","teal",26,"round");
  card("teller",1165,757,291,"The narrator","Claims both names","red",35,"box",100);
  link("bargain","teller","The price of play","The escort helped shape the terms of travel. Blackmail or a test? Readers disagree.","red","solid",4,[[420,576],[887,576]]);
  link("flere","teller","The voice abroad","The drone at Gurgeh’s side also tells the story.","red","solid",4,[[435,897],[884,897]]);
  label(1182,884,"The moves remain Gurgeh’s.",21,"caption");
  finish();
}
companions();

function behindNames() {
  const {label,title,book,rule,shape,card,link,finish} = drawing(names,
    "Who answers?", "One name taken, one childhood in doubt.",
    "Read across the chairs to the name the operative answers to. Follow the line down to Livueta’s refusal. The study door below opens only as far as the locked journal. Each dotted line proposes a match with a child in Lavishia. Neither supplies proof of kinship.",
    [238,114]);
  book(uw);
  title(730,71,uw.title);
  label(769,121,"What Cullis calls him",30,"title");
  label(1176,84,"What Livueta knows",26,"caption","red");
  // A run of chair backs across a mosaic. Their number and form are
  // illustrative. The late chair is a separate item in the lower register.
  for (let i=0;i<6;i++) {
    const x=89+67*i, y=407;
    shape([[x-25,y-10],[x+9,y-26],[x+43,y-10],[x+9,y+6]],i%2?"gold":"teal","ink",1);
    shape([[x-17,y-54],[x-23,y-121],[x-15,y-133],[x+20,y-133],[x+25,y-122],[x+18,y-54]],"gold","ink",1.8);
    shape([[x-16,y-55],[x+18,y-55],[x+34,y-39],[x-3,y-39]],"gold","ink",1.5);
    for(const a of [-10,0,10]) rule([[x+a,y-124],[x+a,y-65]],"ink",1);
    for(const a of [-17,18]) rule([[x+a,y-54],[x+a-3,y-14]],"ink",3);
    for(const a of [-3,34]) rule([[x+a,y-39],[x+a,y-4]],"ink",3);
  }
  card("chairs",258,451,245,"The mosaic hall","Prologue","gold",26);
  card("balcony",532,208,194,"Unnamed","At the balcony","ink",27);
  card("cullis",867,208,220,"Zakalwe","Before the prologue ends","teal",34,"round",83);
  link("balcony","cullis","At last, a name","The first speaker to name the young man here is Cullis.","teal","solid",4);
  card("chair",851,410,242,"The chair","Sent to Cheradenine","gold",26,"page");
  card("refusal",1192,344,277,"Elethiomel","The sender uses the brother’s name","red",39,"box",113);
  link("cullis","refusal","A borrowed name","The apparent Zakalwe turns out to be the other boy in the household.","red","solid",5,[[1192,208]]);
  link("chair","refusal","Who sent it","Elethiomel sends the chair made from Darckense’s remains to her brother.","red","solid",3);
  label(586,335,"Two boys",27,"title","gold");
  label(586,370,"grew up together.",22,"caption");
  book();
  rule([[53,520],[1347,520]],"ink",1.4);
  book(iv);
  title(266,580,iv.title);
  label(256,625,"How far Oelph gets",29,"title");
  card("call",160,735,196,"The workshop","Vosill calls","teal",24);
  card("candle",160,862,196,"The study","Oelph feels his way","teal",24);
  link("call","candle","The summons","Chapter one takes Oelph through the workshop to the candle.","teal","solid",3);
  // Covers, blocked fore-edge and loose chain of the closed journal.
  for (const d of [17,8,0]) shape(K.box(366-d,637+d,227,233),"paper","ink",1.8);
  shape(K.box(366,637,227,233),"gold","ink",2);
  rule([[385,637],[385,870]],"ink",2);
  shape(K.box(401,669,175,140),"paper","ink",1.2);
  card("lock",488,739,171,"Pages unseen","The chain still swings","ink",24);
  for (let j=0;j<11;j++) {
    const p=oval(568+j*6,835+j*7-0.6*j*j,8,4.5);
    shape(K.turned(p,50-j*7,568+j*6,835+j*7-0.6*j*j),"paper","ink",1.6);
  }
  rule([[258,860],[306,860],[306,753],[343,753]],"teal",3);
  title(1029,581,"The Lavishia tales");
  label(1028,624,"Which children?",29,"title","violet");
  card("dewar",776,747,208,"DeWar","At UrLeyn’s court","teal",29,"round");
  card("cousin",1211,697,231,"One match?","DeWar as one child","violet",26,"plain",75);
  card("vosill",1211,843,253,"Two matches?","Vosill as the other child","violet",27,"plain",75);
  link("dewar","cousin","Only DeWar?","One reading accepts a match for DeWar and stops there.","violet","dotted",3,[[976,697]],"none");
  link("dewar","vosill","Vosill too?","A second reading finds a common childhood. Nothing Oelph sees in the study confirms it.","violet","dotted",3,[[976,843]],"none");
  label(883,903,"Dotted lines show readers’ proposals.",19,"caption","violet");
  finish();
}
behindNames();

function exchange() {
  const {label,title,book,rule,shape,card,link,finish} = drawing(signals,
    "Who sent the all-clear?", "A repeated address and a concealed message.",
    "Inside Grey Area’s file, follow the x and o names down through the retraction. The replies suggest who sent what. Neither reply establishes the Mind’s condition. Below, the meeting takes place over what survives of Ablate’s lost world. The visitor reads its passenger’s message only after the scan.",
    [1156,119]);
  book(ex);
  title(163,70,ex.title);
  card("file",481,75,337,"Honest Mistake","Forwards five signals to Grey Area","teal",27,"round",79);
  label(795,83,"File 119",33,"title","teal");
  // One enclosing line for 119. The inner bracket runs only across
  // sequence 1446. The fork begins at the retraction.
  rule([[275,76],[52,76],[52,580],[916,580],[916,76],[888,76]],"teal",2.4);
  rule([[115,181],[89,181],[89,538],[115,538]],"gold",3);
  title(215,167,"Sequence 1446");
  label(484,168,"x",27,"title","teal");
  label(763,168,"o",27,"title","teal");
  card("broadcast",224,214,162,"1 · Broadcast",null,"ink",23);
  card("short",224,282,162,"2 · Short form",null,"ink",23);
  label(480,288,"xFATC",22,"label","gold");
  const rows = ["anomaly","peril","clear"];
  for(const [i,k] of rows.entries()) {
    const y=352+80*i;
    const tone=i===2?"red":"teal";
    rule([[116,y-39],[887,y-39]],tone,i===2?2:.8);
    card(k,224,y,195,["3 · Anomaly","4 · Danger?","5 · All clear"][i],i===2?"Scapsile Vault Craft":null,
      tone,i===2?31:24,i===2?"box":"plain");
    label(501,y+7,"Fate Amenable To Change",21,"label",tone);
    label(772,y+7,"Ethics Gradient",21,"label",tone);
  }
  // Draw both explanations back to the same signal, routing the upper
  // arm through the gap under the repeated addresses.
  title(1157,270,"The replies in 119");
  card("subverted",1191,349,281,"Subversion?","Grey Area’s suspicion","violet",32,"round",87);
  card("lie",1191,510,281,"A lie?","Honest Mistake reports a rival view","violet",32,"round",87);
  link("clear","subverted","A compromised Mind?","Grey Area suggests that the apparent sender has been subverted.","violet","dashed",2.5,[[350,488],[900,488],[996,349]]);
  link("clear","lie","A deliberate lie?","The alternative holds that the Mind could lie with its integrity intact.","violet","dashed",2.5,[[345,546],[915,546]]);
  book();
  rule([[54,615],[1346,615]],"ink",1);
  book(hs);
  title(242,667,hs.title);
  card("planet",647,656,173,"Ablate",null,"teal",29,"plain",40);
  label(1123,665,"8*Churkun",25,"title","teal");
  label(1123,706,"A virtual captain",22,"caption");
  card("hail",231,753,352,"Exaltation-Parsimony III","Claims an invited guest","teal",28,"round",84);
  card("shield",231,873,303,"Message unknown","Before the scan","teal",25);
  link("hail","shield","The visitor’s answer","The visitor can describe the guest’s role while disclaiming knowledge of the message.","teal","solid",3);
  // A curved cap and torn fragment sheltering the crater facility.
  const rim = K.arc(647,796,159,22,180,360,42);
  shape([...rim,[775,815],[739,847],[675,861],[588,879],[549,899],[498,909],[566,870],[620,846],[544,830]],"gold","gold",1.8);
  for(const d of [0,11,23]) rule([[506+d,801],[684+d,808],[726+d,826],[627+d,838],[610+d,852],[563+d,873]],"gold",1);
  shape(K.arc(647,779,90,49,180,360,48),"teal","teal",2.3);
  rule(K.arc(647,779,60,49,180,360,35),"teal",1.5);
  rule(K.arc(647,779,28,49,180,360,35),"teal",1);
  for (let j=0;j<5;j++) shape(oval(619+13*j,703-Math.sin(j)*6,12,7),"blue","blue",1.2);
  card("scan",925,810,129,"Scan",null,"teal",25,"box",66);
  card("confession",1196,810,290,"A confession?","The visitor’s reading","red",33,"round",90);
  link("scan","confession","The visitor interprets","The envoy offers a possible meaning only after inspection. The guest never confirms it.","red","dashed",3);
  label(1102,906,"The passenger gives no reply.",22,"caption");
  finish(true);
}
exchange();

function watching() {
  const {label,title,book,rule,shape,card,link,finish} = drawing(senses,
    "Second thoughts","Sight, sound and an imagined reply.",
    "At the canal a thought stands in for Hub’s answer. On the ridge two successive views turn Djan from observer to subject. At the fly tower follow the names in the order Lededje hears the voices. Only then look down and left. The three sketches use independent scales.",
    [700,106]);
  book(lw);
  title(258,75,lw.title);
  label(256,118,"Who left the tracks?",31,"title","blue");
  // A sight line misses the central Hub. A second enlargement lays out
  // the three trails across the canal path. Stride and spacing are free.
  shape(oval(236,320,179,135),"blue","blue",2.4);
  shape(oval(236,320,163,117),"paper","blue",1.2);
  rule([[84,357],[315,211]],"blue",2.6);
  shape(oval(236,320,12,12),"gold","gold",2.5);
  label(292,331,"Hub",20);
  card("snow",189,251,85,"Far side",null,"blue",19,"plain",28);
  label(158,375,"Aquime",20);
  label(250,420,"Masaq’",26,"title","blue");
  shape(oval(84,357,5,5),"blue","blue",2);
  shape(oval(315,211,5,5),"blue","blue",2);
  for(const y of [271,293,315]) {
    for(let j=0;j<7;j++) shape(oval(472+j*32+(y===293?14:0),y,10,5),"blue","blue",1.2);
  }
  card("prints",575,219,251,"Three trails","Visible in the snow","blue",25);
  card("imagined",579,398,256,"Kabe’s answer","He imagines Hub speaking","violet",26,"round");
  rule([[671,319],[682,329],[682,355]],"violet",2.3,"dotted");
  card("ring",248,523,377,"A call aboard Soliton","Hub speaks through the nose ring","teal",24);
  label(587,512,"The tracks get",23,"caption","violet");
  label(587,542,"no spoken reply.",23,"caption","violet");
  book();
  rule([[755,201],[755,568]],"ink",1);
  book(ma);
  title(1138,75,ma.title);
  label(1138,118,"Who is watching?",31,"title","red");
  function ridge(y,asleep) {
    const crest=K.smooth([[808,y+31],[899,y+28],[978,y+7],[1026,y+9],[1108,y-3],[1251,y-3],[1339,y-15]]);
    shape(crest.concat([[1339,y+48],[808,y+48]]),"gold","gold",1.6);
    rule(K.offset(crest,9),"gold",1);
    rule([[820,y+17],[851,y+27],[941,y+44]],"ink",2);
    rule([[820,y+17],[851,y+30],[898,y+48]],"ink",1.2);
    // The tilted hat and crossed feet distinguish the second pose.
    rule([[1142,y-51],[1148,y-28],[1124,y-28],[1150,y-6]],"ink",2.4);
    rule([[1148,y-28],[1129,y-6]],"ink",2.4);
    const x=asleep?1142:1128;
    shape(oval(x,y-67,8,10),"ink","ink");
    rule([[x-17,y-70],[x-3,y-74],[x+17,y-74]],"ink",5);
    shape([[x-5,y-57],[x+5,y-57],[1140,y-33],[1117,y-33],[1115,y-22],[asleep?1074:1111,y-11],[1107,y-39],[1121,y-40]],"teal","ink");
    if(!asleep) {
      rule([[1127,y-48],[1102,y-51],[1108,y-63]],"ink",3.6);
      rule([[1101,y-65],[1119,y-65]],"ink",7.5);
      rule([[1093,y-65],[822,y+14]],"red",3.2);
    }
    if(asleep) {
      rule([[1139,y-49],[1123,y-44],[1134,y-41]],"ink",3);
      rule([[1104,y-25],[1077,y-14],[1069,y-19]],"ink",3);
    }
    shape(oval(1240,y-90,27,13),"blue","blue",2);
    rule([[1217,y-90],[1263,y-90]],"blue",1.5);
    if(asleep) rule([[1212,y-90],[1156,y-57]],"red",3.2);
  }
  ridge(298,false);
  ridge(518,true);
  card("road",1034,199,240,"Djan looks west","Her father’s binoculars","teal",25);
  card("sleep",939,414,273,"Turminder Xuss","Watches Djan fall asleep","red",27,"round",66);
  label(1223,327,"The ridge",18,"caption");
  label(1230,546,"The same ridge",18,"caption");
  book();
  rule([[53,601],[1347,601]],"ink",1.3);
  book(sd);
  title(254,656,sd.title);
  label(256,704,"Before she sees them",31,"title","red");
  card("first",150,787,181,"1 · Jasken","First voice","blue",25,"round");
  card("second",408,787,191,"2 · Veppers","Second voice","blue",25,"round");
  link("first","second","The second voice","Lededje identifies Jasken and then Veppers by sound.","blue","solid",3);
  label(276,888,"Both men are still out of sight.",22,"caption");
  // Tower section. The observer’s line runs down and left, across the
  // empty space between a hanging flat and a cantilevered gantry.
  shape(K.box(582,649,14,262),"ink","ink");
  shape(K.box(596,866,163,9),"ink","ink");
  rule([[600,906],[729,875]],"ink",3);
  for(let j=0;j<6;j++) rule([[601+j*30,843],[601+j*30,865]],"ink",1.5);
  rule([[596,843],[754,843]],"ink",2.1);
  for(const [x,y] of [[693,866],[729,866],[989,741]]) {
    shape(oval(x,y-45,5.5,6.5),"ink","ink");
    rule([[x-6,y-34],[x-10,y-22],[x-10,y-15]],"ink",2.8);
    rule([[x+6,y-34],[x+9,y-26],[x+10,y-15]],"ink",2.8);
    shape([[x-7,y-36],[x+7,y-36],[x+5,y-19],[x+7,y],[x+3,y],[x,y-14],[x-4,y],[x-8,y],[x-6,y-21]],"ink","ink");
  }
  for(let j=0;j<3;j++) {
    const x=1016+23*j;
    shape([[x,641],[x+19,641],[x+5,828],[x-14,832]],j===1?"gold":"teal","ink");
  }
  rule([[946,741],[1088,741]],"ink",3);
  rule([[979,698],[739,818]],"red",3.3);
  label(895,667,"Lededje",23,"label","red");
  label(862,709,"Canvas",18,"caption");
  card("gantry",741,756,231,"3 · The gantry","Below and to her left","red",24);
  label(725,915,"North wall",16,"heading");
  card("lace",1222,716,214,"A neural lace","Memories and personality","teal",24,"page");
  card("home",1222,858,226,"A new body","She decides to return","teal",26);
  link("lace","home","What goes aboard","Nussbaum describes the transfer at death. The ship receives memories and personality. The first body remains behind.","teal","solid",3);
  finish();
}
watching();

// The title novella. Page numbers belong to quotations printed by Norman,
// Roberts and Raymer. The last two claims belong to the picture alone.
// Neither a later critic nor Banks reminiscing is a fourth speaker on Earth.
function earthVisit() {
  const work = "the-state-of-the-art";
  const thesis = "https://bura.brunel.ac.uk/bitstream/2438/14388/1/FulltextThesis.pdf#page=";
  const v = {
    title:catalogue.find(w=>w.id===work).title, route:"Three voices on Earth", scenes:[],
    limits:"Selected quotations from the title novella in Joseph Norman, Jude Roberts and Miles Raymer. The pages follow their citations. Sma misses Linter’s words as he raises a hand.",
    sources:[
      "https://www.academia.edu/4271206/Culture_al_Subjectivities_the_constitution_of_the_self_in_Iain_M_Bankss_Culture_texts",
      thesis+141, plates[work].sources[2][1], thesis+165, thesis+254, thesis+142
    ]
  };
  const visit = () => set("culture-earth", "Linter’s choice", [v]);
  function passage(id,voice,name,page,host,refs,note,kind) {
    event(v,id,voice,name,page,"Title novella · "+page+" · "+host,refs,note,kind);
  }
  passage("memorial","sma","The memorial","p. 124","Roberts, p. 205, n. 308",[0],
    "Sma remembers her anger at a memorial that Roberts places in Paris. What catches her off guard is that humans could make so eloquent a memorial to their own cruelty.");
  passage("stay","linter","Staying on Earth","p. 129","Norman, p. 141",[1],
    "Linter tells Sma he intends to stay. When she asks why, he says that even dying tomorrow would leave him glad of these months. The risk draws him.");
  passage("warning","sma","A warning","p. 133","Raymer, Sma’s warning",[2],
    "Sma asks Linter to imagine how different Earth could be in 2077. She doubts that a visitor used to stability could keep up with the pace of change.");
  passage("intervene","sma","A wish to intervene","pp. 136–137","Raymer, Sma’s reflection",[2],
    "Sma wants the Culture to intervene as fully as possible on Earth. She doubts that either she or Linter will get their wish.");
  passage("change","linter","A change admitted","p. 153","Norman, p. 165",[3],
    "Linter smiles uncertainly as he acknowledges that he has changed. Norman gives several possible meanings to his remark about the man he used to be.");
  passage("necessity","linter","Life by necessity","p. 156","Raymer, Linter’s defence",[2],
    "Linter values a life shaped by necessity. He tells Sma that the Culture’s power to live as it pleases makes its people seem less real to him.");
  passage("freedom","ship","Freedom to choose","pp. 161–162","Norman, p. 254 and Raymer, the Mind’s reply",[4,2],
    "The Mind puts freedom first. It admits helping Linter change and suggests that asking the ship to do it may show how much of the Culture he carries with him.");
  passage("hope","linter","Room for failure","pp. 195–196","Roberts, pp. 203–204, n. 305",[0],
    "Linter says that hope depends on the possibility of failure. He contrasts hope on Earth with the Culture’s confidence in statistics.");
  passage("hand","sma","A hand goes up","p. 196","Norman, p. 142, Sma’s account",[5],
    "Sma sees Linter raise one hand. He speaks without shouting. She cannot make out his words.","revelation");
  passage("grip","sma","The grip loosens","p. 198","Roberts, pp. 205–206, n. 310",[0],
    "Sma describes Linter closing his eyes and his grip slackening. She notices people at the restaurant door and records a voice without naming its owner.");
  passage("suffering","sma","The value of pain","p. 201","Norman, p. 142 and Raymer, Sma’s reflection",[5,2],
    "Sma thinks her people invent reasons to worry when they fret over having too little suffering. She would rather be grateful for their life.");

  notes["culture-earth"] = [
    [420,312,259,"A century from now","Linter welcomes the danger. Sma asks if he can bear the speed at which Earth changes."],
    [1037,309,272,"The chance to fail","What looks like a danger to Sma makes hope possible for Linter."],
    [570,624,213,"Two wishes","Sma wants action on behalf of a planet. Linter asks to change his own life."],
    [353,783,330,"What the ship grants","For the Mind, even the decision to give up the Culture’s advantages is an exercise of the freedom the Culture prizes."],
    [987,782,331,"A voice Sma hears","Sma can tell that Linter speaks. The words themselves escape her. His grip slackens two pages later."]
  ];
  const sequence = timeline(visit(),"Who speaks for Linter?",[
    ["linter","Linter","What he wants"],["sma","Diziet Sma","What she recalls"],["ship","The Mind","How it answers"]
  ],{memorial:"124",stay:"129",warning:"133",intervene:"136–137",change:"153",necessity:"156",freedom:"161–162",hope:"195–196",hand:"196",grip:"198",suffering:"201"},[
    ["stay","warning","divergence","A changing Earth","Sma questions how long Linter could live on the Earth he loves today."],
    ["necessity","freedom","divergence","Two freedoms","Linter wants to live under constraints. The Mind defends his freedom to choose those very constraints."],
    ["hope","hand","divergence","What he says","Linter explains the value of risk. When he raises a hand, Sma can no longer give his words."]
  ],"The numbers mark pages of the title novella quoted by Roberts, Norman and Raymer. Follow Linter’s reasons for staying, Sma’s objections and the Mind’s defence of his freedom.",
    "Each step counts one quoted passage. Gaps between quotations have no measured duration. The hand belongs to Sma’s account. Its possible meaning as a refusal belongs to Norman.");
  sequence.geography.eras[0].label = "Title novella";
  draw(sequence);

  // The existing plate keeps its archive, journal and review first. The
  // remaining sources are explicit so a fresh checkout can build either view.
  const author = v.sources.push(plates[work].sources[0][1])-1;
  event(v,"earth","context","Earth as a control","1977","Banks on the title novella · Discovery and the ending",[author],
    "Banks dates the discovery of Earth to 1977. In his account the Culture keeps Earth under observation as a control planet. Linter’s personal choice leaves that policy intact.");
  event(v,"turn","sma","Sma turns","p. 196","Title novella · p. 196 · Norman, p. 142, Sma’s account",[5],
    "Sma describes Linter turning and releasing her elbow. She turns quickly in response.");
  event(v,"unheard","sma","Words Sma misses","p. 196","Title novella · p. 196 · Norman, p. 142, Sma’s account",[5],
    "Sma can distinguish speech from a shout. She gives no words for Linter’s gesture. His earlier resolve to stay on Earth cannot supply the missing sentence.");
  event(v,"reading","context","A refusal of aid?","p. 196","Norman, p. 142 · Reading of the gesture on p. 196",[5],
    "Joseph Norman suggests that Linter raises his hand to stop Sma or the drones from helping him. The gesture alone leaves its audience and meaning open.","milestone","inferred");

  const {label,title,book,rule,shape,card,link,finish} = drawing(visit(),
    "The words Sma misses","The State of the Art · Title novella",
    "Read Linter’s reasons down the left and Sma’s account down the right. The hand is an emblem. Its pose is imagined. Only the dotted line leads to Norman’s interpretation. Below, compare the ship’s help for one visitor with the Culture’s policy for Earth.",
    [700,112]);
  book(v);
  title(235,94,"Dervley Linter");
  label(235,145,"What he chooses",33,"title","blue");
  title(1165,94,"Diziet Sma");
  label(1165,145,"What she sees",33,"title","teal");
  card("stay",235,238,293,"To stay on Earth","He welcomes the risk · p. 129","blue",29,"round",83);
  card("change",235,371,266,"A changed man","He smiles uncertainly · p. 153","blue",26);
  card("necessity",235,491,273,"Necessity","He wants limits · p. 156","blue",28);
  card("hope",235,619,293,"A chance to fail","His reason for hope · pp. 195–196","blue",29,"round",83);
  link("stay","change","His own account","Linter declares he will stay. He later speaks of how he has changed.","blue","solid",2);
  link("change","necessity","What he values","His words about change lead into a defence of living within limits.","blue","solid",2);
  link("necessity","hope","The risk he wants","When things can go wrong, Linter thinks, hope becomes possible.","blue","solid",2);

  // A raised hand, deliberately outside a reconstructed scene. Broken
  // arcs suggest the voice that reaches Sma without the words.
  for(const r of [195,209]) {
    rule(K.arc(710,440,r,r,115,295,57),"gold",r===195?2.3:1.1);
    rule(K.arc(710,440,r,r,-16,65,35),"gold",r===195?2.3:1.1);
  }
  const palm = [
    [656,599],[641,561],[603,525],[571,471],[556,454],[536,436],[535,426],[545,420],
    [563,423],[583,434],[607,459],[624,463],[627,445],[619,409],[597,328],[600,313],
    [614,308],[625,319],[642,361],[660,409],[666,399],[658,341],[654,285],[659,271],
    [674,268],[685,278],[697,338],[707,400],[712,393],[719,306],[726,290],[740,287],
    [751,302],[750,356],[747,407],[751,417],[763,397],[791,341],[804,333],[817,341],
    [814,361],[782,454],[776,523],[760,573],[758,599]
  ];
  shape(K.smooth(palm,6),"gold","ink",3.3,"solid","hand");
  // Fine hatching along the palm and finger joints.
  for(const [x,y,n,step] of [[550,429,8,5],[610,489,11,3],[669,575,16,5]]) {
    for(let i=0;i<n;i++) {
      const h=Math.sin(Math.PI*(i+1)/(n+1));
      const a=x+step*i,b=y+(y===575 ? 0 : step*i);
      rule([[a,b],[a-8*h,b+13*h]],"gold",1.3);
    }
  }
  const crease = pts=>rule(K.smooth(pts,6),"ink",1.7);
  crease([[623,471],[653,486],[672,513],[674,542]]);
  crease([[640,447],[664,458],[717,461],[758,477]]);
  crease([[690,443],[722,431],[750,432],[775,447]]);
  crease([[660,564],[692,569],[725,568],[752,563]]);
  for(const [x,y,d] of [[627,382,-6],[620,356,-5],[673,360,-2],[670,323,-3],[720,358,2],[723,330,1],[770,407,7],[783,381,7]])
    crease([[x,y],[x+9,y+d*.5+2],[x+18,y+d]]);
  for(const [x,y] of [[852,338],[866,330],[880,322]])
    rule(K.arc(x,y,24,34,-59,55,18),"red",2.6);
  card("unheard",710,650,367,"A hand goes up","Sma misses his words · p. 196","red",41,"box",91);

  card("turn",1165,242,303,"Sma turns","Linter releases her elbow · p. 196","teal",29,"box",85);
  card("grip",1165,377,287,"A loosened grip","His eyes close · p. 198","teal",27);
  link("turn","grip","Two movements","Linter lets go of Sma’s elbow as he turns. She later describes his grip loosening. These are distinct moments.","teal","solid",2.5);
  rule([[992,457],[1338,457]],"ink",1.1);
  title(1165,512,"Joseph Norman");
  label(1165,554,"One possible reading",25,"caption","red");
  card("reading",1165,650,286,"Refusing help?","The critic reads a signal to stop","red",31,"round",86);
  link("unheard","reading","A possible refusal","Norman supplies a possible meaning for the gesture where Sma leaves the words open.","red","dotted",3.6,undefined,"none");

  rule([[53,743],[1347,743]],"ink",1.4);
  card("intervene",241,840,327,"Sma’s appeal","She wants intervention · pp. 136–137","teal",29,"page",82);
  card("freedom",704,840,336,"The ship helps Linter","He asks to change · pp. 161–162","blue",29,"page",82);
  card("earth",1162,840,338,"Earth stays a control","Banks on the visit in 1977","gold",29,"page",82);
  finish();
}
earthVisit();
