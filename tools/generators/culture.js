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

// Preserve the first appearance of a title even if the companion plate
// later gains a different edition. A citation has one home per book.
function printed(title, year, locus) {
  return `Iain M. Banks, ${title} (${year}), ${locus}; checked against an unofficial English transcription`;
}
function novel(id, year, route, limits, ...sources) {
  const title = catalogue.find(w => w.id === id).title;
  return { title, route, limits, scenes:[],
    sources:sources.map(s => Number.isInteger(s) ? plates[id].sources[s][1] :
      s.startsWith("https:") ? s : printed(title,year,s)) };
}
const ph = novel("consider-phlebas",1987,"The price of retrieval",
  "The numbered chapters identify stations and transfers. The last chapter leaves the Mind outside the ship. The appendix confirms the rescue and puts a limit on what the Mind can remember.",
  0,"Chapters 1–3, Sorpen, Xoralundra’s cabin and the pirate pickup",
  "Chapters 4–8, Marjoin, Vavatch and the escape from the GSV",
  "Chapters 9–14, Schar’s World, the Command System and the stretcher",
  "Dramatis personae and Epilogue, the refit and Foug’s question");
const pg = novel("the-player-of-games",1988,"Gurgeh’s terms",
  "The signatures identify a drone. Its admission about inventing what it could not see matters especially for accounts of tactics and private motives.",
  0,"1, Culture Plate, Stricken and the terms put to Worthil",
  "2, Imperium, passage on Little Rascal and games on Eä",
  "3, Machina Ex Machina, the fleet, Castle Klaff and the rescue",
  "4, The Passed Pawn, return across the Lesser Cloud and the narrator’s signatures");
const uw = novel("use-of-weapons",1990,"The operative’s name",
  "The numbered strands run in opposite directions. A memory told from inside the operative’s head need not be a record of what happened to the child whose name he uses.",
  0,1,"The forward and reverse chapters, Beychae’s recall and the siege of Staberinde",3,
  "Final meeting with Livueta, the chair and the Epilogue");
const iv = novel("inversions",1998,"Oelph’s reach",
  "Oelph marks some of his information as second-hand. DeWar’s tales give a model of disagreement. How closely the two children in his tales resemble the adults remains a question for the reader.",
  0,"The Doctor chapters, the journal, Nolieti’s body and the last summons",2,
  "The Bodyguard chapters, UrLeyn’s household and the Lavishia tales",
  "The closing accounts of Perrund, Vosill’s departure and Oelph’s Epilogue");
const ex = novel("excession",1996,"Five signals in a file",
  "The x and o lines preserve the order of names. The replies suggest a direction for the exchange. No header proves the condition of the Mind. Ulver obtains additional records under a special clearance.",
  0,1,"Chapter 1, Outside Context Problem, file 119 and the Elench drone",
  "Chapters 2–10, Phage Rock, the drone, Dajeil, Genar-Hofoen and the reserve fleet",
  "Chapters 11–12, the encounter at the Excession, and the closing first-person report");
const hs = novel("the-hydrogen-sonata",2012,"A guest under cover",
  "The first interpretation at Ablate belongs to the envoy. Later testimony concerning the Book of Truth has to survive a chain of copies, intermediaries and omissions.",
  0,"Opening, Ablate and the score on Xown",2,
  "Cossont’s search, the stored mind-state and QiRia’s testimony",
  "The Subliming and the last performance on Xown");
const lw = novel("look-to-windward",2000,"At the canal",
  "One imagined exchange on Masaq’ gives way to testimony from the Mind itself. Past and present alternate for Quilan and for Hub. The concert supplies a meeting point for two very different clocks.",
  0,1,"Prologue through Some Ways of Dying, Yoleus, Quilan’s training, Ziller’s exile and Hub’s war",3,4,
  "https://inge.org.uk/banks/cnotes.htm","Expiring Light, Space, Time, Closure and Epilogue, the concert and its aftermath");
const ma = novel("culture-matter",2008,"The watchers",
  "The ridge belongs to Djan and Xuss. The two brothers act on different evidence. Ferbin has seen the murder. Oramen can only piece together what the regency means for him.",
  0,"Hausk’s death, the regency and the descent to the Falls",2,3,
  "The reunion, the excavation, the pursuit through Sursamen and the Epilogue");
const sd = novel("surface-detail",2010,"The two voices",
  "Lededje sees the pursuers after hearing them. The lace gives a second body a history. On her return to Sichult the tattoo itself can act on her behalf.",
  0,1,"Lededje’s recovery, Chayeleze’s manuscript, Quietus, the Disk and Veppers’s contracts",
  "The assault on Espersium, the rescue from Hell, Dramatis Personae and Epilogue");

const scenes = new Map();
function event(novel, id, track, name, date, locator, refs, note, kind = "milestone", certainty = "canonical") {
  const e = { id, track, name, date, locator, refs, note, kind, certainty };
  assert(!scenes.has(id));
  novel.scenes.push(e);
  scenes.set(id, { novel, e });
}

// Each episode pairs a timeline account with a separate note for the route visit.
function episodes(v, date, refs, rows, prefix=date) {
  for (const [key,track,name,locus,note,aside,kind,certainty] of rows) {
    event(v,key,track,name,date,prefix+" · "+locus,refs,note,kind,certainty);
    scenes.get(key).aside=aside;
  }
}

function readings(pairs) {
  for (const [key,aside] of Object.entries(pairs)) scenes.get(key).aside=aside;
}
episodes(ph,"Prologue",[0],[
  ["build","carrier","One new Mind","Factory craft and its improvised product",
    "A factory craft builds an escape ship around one Mind. Its inventory of spare parts determines the shape of the vessel.",
    "Start with two hulls and one new intelligence. The ship that can assemble other ships has a different job from the small craft that must now run."],
  ["burst","mission","The hull breaks","Warheads at the edge of the strand",
    "Interception ends the flight. The ship sets off its own warheads in a calculated pattern. Light carries a record of those detonations to the watching fleet.",
    "There is a price for carving a way through the blast. The enemy can reconstruct a route from the very pattern which made escape possible."],
  ["escape","carrier","Fourth planet","Flight across the shells of energy",
    "The Mind threads the blasts and heads for Schar’s World, fourth planet of a yellow dwarf near the Sullen Gulf.",
    "The planet offers an unusual kind of shelter. Access to a Dra’Azon Planet of the Dead is a political problem even for the side that built this Mind.","discovery"]
]);
episodes(ph,"Ch. 1",[1],[
  ["cell","escort","A visitor to the cell","Sorpen · The Minister and his guest",
    "Balveda comes to the cell where Horza is being drowned in waste. Long before either has seen the fugitive, the Culture agent has seen the Changer under sentence of death.",
    "Being recognized can be fatal in Horza’s trade. Remember the face that the woman from Special Circumstances sees here when the two next travel under false names."]
]);
episodes(ph,"Ch. 2",[0,1],[
  ["orders","mission","Horza’s orders","Hand of God 137 · Xoralundra’s cabin",
    "The Idirans extract Horza and take Balveda prisoner. Horza guesses Schar’s World before Xoralundra tells him the Mind intends to shelter in the Command System.",
    "The assignment depends on a previous stay. The former member of the Changer base knows how to approach a world which the belligerents cannot simply occupy."],
  ["jettison","carrier","A suit in space","The attack on the light cruiser",
    "A Culture attack separates Horza from the ship. The Idirans put him out in a suit with a prospect of later collection.",
    "The Hand can launch him in time. It cannot decide who will find him first. A delay between ejection and retrieval puts the proposed mission at the mercy of a new captain."]
]);
episodes(ph,"Ch. 3",[1],[
  ["pickup","escort","Kraiklyn’s terms","The pickup and the fight aboard Clear Air Turbulence",
    "An effector silences the suit. Horza wakes among mercenaries and fights to earn the space he occupies aboard their ship.",
    "The mission survives outside the command of the people who ordered it. To get anywhere near the fourth planet Horza will have to learn what this crew needs and how it flies."]
]);
episodes(ph,"Ch. 4",[2],[
  ["temple","mission","The temple raid","Temple of Light · Marjoin · Flight through the jungle to the shuttle",
    "The raid on the temple goes wrong. Survivors reach their ship with the shrine still painfully present to them. Radio reports from below help explain the disaster.",
    "The mercenaries work from incomplete information about their target. Afterwards they can listen from orbit to a much better account than the one on which they risked their lives."]
]);
episodes(ph,"Ch. 5",[2],[
  ["alert","carrier","Evacuation signal","Megaship · The warning at Vavatch",
    "The Culture announces the destruction of the Orbital. A deadline for civilians to get out presents Kraiklyn with an opportunity to get in.",
    "Horza has used the journey from Marjoin to learn about the ship’s controls. Now a salvage venture takes him out of the vessel whose controls he needs."],
  ["ramp","escort","Mipp’s shuttle","Olmedreca · The rising ramp",
    "A collision threatens the salvage party. Horza clings to the ramp of the ascending shuttle while Lamm calls for it to come back.",
    "Watch the angle of the door. Stopping its motion gives one man a chance to pull himself inside. Turning the craft back for the man below is a different decision."]
]);
episodes(ph,"Ch. 6",[2],[
  ["island","mission","The Eaters","The beach · Fwi-Song and the captured shuttle",
    "Stranded on an island after the crash, Horza falls among the Eaters. He escapes Fwi-Song, shoots out the brain of another shuttle and gets the craft airborne himself.",
    "The flight off the beach looks clumsy for good reason. The Changer has just disabled the very machine that knows how to fly the craft he needs."]
]);
episodes(ph,"Interlude",[2],[
  ["hide","carrier","In darkness","The Mind surveys the Command System",
    "A shift underground interrupts the island escape. The Mind has surveyed the tunnels and calculated how much memory it can afford to use. It decides to hide and arm itself.",
    "This account of the fugitive’s thoughts is especially precious in light of the appendix. A later interview with the repaired Mind could never retrieve this period."]
]);
episodes(ph,"Ch. 7",[2],[
  ["damage","mission","A game of Damage","Evanauth · The broadcast and the auditorium",
    "News of the game turns Horza towards Evanauth. In a city on the point of evacuation he can finally locate Kraiklyn, committed to a game played for lives.",
    "The announcement does the work of a beacon. It tells a fugitive pilot where the captain is likely to spend his last hours on an intact Vavatch."],
  ["double","carrier","Smallbay 27492","The port · The walk to Yalson’s cabin",
    "Horza takes the captain’s place. He reaches the ship in its bay with Kraiklyn’s appearance and voice. Yalson nearly recognizes him by the sound of his walk.",
    "The corridor provides a test he has forgotten to rehearse. A lover does not have to see the face approaching her door to have an idea of who is coming."],
  ["recruit","escort","A new recruit","The mess · Gravant, continued in chapter 8",
    "The new woman aboard is Balveda in disguise. Horza recognizes her even as the crew accepts his own claim to be their captain.",
    "At the end of the game he had been looking for one man. The person waiting aboard the prize ship changes the meaning of that victory."]
]);
episodes(ph,"Ch. 8",[2],[
  ["grid","mission","The ring breaks","The Ends of Invention · Flight from the bay",
    "Horza flies the ship out through the immense GSV. The crew see Vavatch coming apart as gridfire cuts the spinning band.",
    "Look back from outside and the island, the wreck and the gambling city all belong to a single doomed structure. No change of name can take the crew back there."],
  ["exposed","escort","Gravant speaks","The mess after the destruction of Vavatch",
    "Balveda addresses the captain as Horza. Yalson still thinks she sees Kraiklyn. The supposed recruit can even supply the destination of their flight.",
    "The wrong name in the mess completes the recognition begun by a familiar step. Horza now needs consent from people who know how he acquired the ship.","revelation"]
]);
episodes(ph,"Ch. 9",[3],[
  ["base","carrier","Back at the base","Schar’s World · Crossing the Quiet Barrier and landing",
    "The ship reaches the forbidden world. At the surface base Horza finds the other Changers dead. The refuge he once knew can supply neither guides nor protection.",
    "The principal advantage he brings to the mission has shrunk to knowledge of the place. His former companions will not be there to explain who else has gone below."]
]);
episodes(ph,"Ch. 10",[3],[
  ["four","mission","Station four","Batholith · Briefing and descent to the repair station",
    "Horza describes nine stations and eight trains. The entrance above station four gives access to a maintenance point. Dust offers evidence of earlier movement.",
    "An underground defence designed to keep a government mobile has become a search problem. Even a complete inventory of trains would leave one station without one."]
]);
episodes(ph,"Ch. 11",[3],[
  ["five","escort","Four medjel","Stations · The scars on the wall at five",
    "Horza smells traces of burning. The party finds four bodies laid out against the wall and the damage left by a firefight.",
    "Their arrangement recalls the bodies above. Someone has had time to tend the dead. What the searchers need to know is where the survivors went."],
  ["six","carrier","An occupied train","Stations · The light at six and the ambush",
    "A train fills much of station six. Neisin and Dorolow die in the encounter with the Idirans. The party goes on with Xoxarle a captive and Quayanorl left for dead.",
    "An Idiran aboard the train can still reach the controls. The decision to leave that body behind will bring the wreckage of this encounter after the search party."]
]);
episodes(ph,"Ch. 12",[3],[
  ["station","mission","At the station","Engines · Restoring power at seven",
    "Power comes back before the searchers can find the Mind. In hiding, it tries to distinguish its pursuers by the rhythms of their steps.",
    "Alongside the people working cameras and instruments, listen to the fugitive feeling vibrations. It has lost the use of the very senses its pursuers might most fear."],
  ["engine","carrier","Quayanorl drives","Engines · The train leaves station six",
    "The wounded Quayanorl works out enough of the controls to start his train down the line towards seven. The camera at six has gone out.",
    "Two trains are about to occupy the same stretch of track. The people at the powered controls have lost the view which could have given them time to act."]
]);
episodes(ph,"Ch. 13",[3],[
  ["crash","mission","A hatch blows","Terminus · The straight into station seven",
    "The Mind breaks out of the train and hits the wall under fire. Wubslin cannot get the train moving fast enough. The one from six ploughs into it.",
    "Separate the escape from the impact. The Mind is already outside when the trains collide. Unaha-Closp sees the wreck from cover near the ceiling.","convergence"],
  ["drone","escort","Fresh air","Terminus · Unaha-Closp and the control room",
    "Unaha-Closp helps Balveda out of the fumes. The air is better by the control room, where Xoxarle is still at large. Horza follows him there.",
    "A change of rescuer begins well before the party reaches the surface. Balveda has to be kept alive herself before she can move the others."],
  ["name","mission","His own name","Terminus · Balveda’s answer after the fight",
    "After the fight with Xoxarle the wounded Changer wants to know his name. Balveda can tell him. The injured drone tries to speak too.",
    "Once the unwelcome visitor who could spoil a disguise, the woman from the cell is now the one who can tell Horza who he is."]
]);
episodes(ph,"Ch. 14",[3,4],[
  ["rescue","escort","Balveda takes both","Consider Phlebas · Freight capsule and snowfield",
    "Balveda gets the damaged Mind and an unconscious Horza out of the tunnels. The drone supports a makeshift stretcher. She leaves the Mind at the entrance while she crosses the snow.","The rescue takes more than one trip. The Mind remains in the cold when the ring from Horza’s hand opens the lift. The appendix confirms that Balveda recovered it.","convergence"],
  ["kit","mission","The medical kit","The hold of Clear Air Turbulence",
    "Horza is so still that Balveda goes for the medical kit before returning for the Mind. By the time she gets back to the stretcher he is dead.",
    "What matters here is a break in the intended sequence of tasks. The body on the stretcher claims attention first. An open lift has bought too little time."]
]);
episodes(ph,"Appendix",[4],[
  ["repair","carrier","A gap in memory","Dramatis personae · No More Mr Nice Guy",
    "The Mind remembers nothing from its entry into the tunnels until its refit aboard the GSV. It carries a chosen name through later changes of ship.",
    "The rescue is certified by the history at the back of the book. The rescued intelligence cannot supply the missing memories or describe Balveda on the snow."]
]);
episodes(ph,"Epilogue",[4],[
  ["foug","escort","Foug asks","A poet and the baggage drone in the Smallbay",
    "A relative of Balveda asks the ship its name. The answer, Bora Horza Gobuchul, makes her want to hear the story. The ship speaks through a luggage drone.",
    "A family connection, an unusual name and a willingness to listen close the circuit. The narrator stops before giving the poet the account she asks for.","revelation"]
]);
episodes(pg,"Opening",[0],[
  ["forecast","mission","A long trip","The first paragraph",
    "A still anonymous speaker promises a long journey to play a game. The reader gets the destination in outline before Gurgeh has even received an invitation.",
    "Take the voice seriously when it offers a game. It has a stake in how long it will take us to guess who is speaking."],
  ["play","escort","Yay and Gurgeh","Desert encounter and recovery drones",
    "The recovery drones put the apparently deadly encounter in perspective. Yay and Gurgeh have been playing at combat in the desert.",
    "There are machines present whose job is to pick the players up. The temptation to assume that someone will always do this haunts the last game."],
]);
episodes(pg,"Part 1",[1],[
  ["web","mission","The Full Web","Culture Plate · Olz Hap’s challenge at the stone table",
    "Olz Hap brings a rare victory within Gurgeh’s reach. He accepts information from Mawhrin-Skel. He wins the game of Stricken and misses the Full Web on the last move.",
    "The concession is precise. Gurgeh asks only for certain points and verticals. He has risked his reputation for an achievement which still escapes him."],
  ["record","escort","A record kept","Culture Plate · Mawhrin-Skel in the rain",
    "The drone can substantiate the cheating. It demonstrates its power over Gurgeh’s body too, then asks for help getting back into service.",
    "The walk outside turns a private shame into a bargaining instrument. Gurgeh will later check whether the evidence against him could really be authenticated."],
  ["clouds","carrier","The Lesser Cloud","Culture Plate · Worthil’s display at Ikroh",
    "Worthil singles out the home of a startling empire. The same game that distributes office there might offer Gurgeh a reason to leave Chiark.",
    "The distance in the display has a human measure. The trip takes years out of a friendship even for people who can expect to live for centuries."],
  ["letter","mission","A sealed letter","Culture Plate · The university and the underground car",
    "Gurgeh leaves a handwritten letter with Professor Boruelal before calling Worthil. He has already taken a precaution of his own by the time he agrees to travel.",
    "Read the meeting on the train as the second half of a decision. What Contact hears is an acceptance. A private provision has already been made."],
  ["bargain","escort","Reinstatement","Culture Plate · Conditions in the car to Ikroh",
    "Gurgeh asks for an unarmed escort and makes Mawhrin-Skel’s reinstatement a condition. He expressly disclaims any wish to take that drone with him.",
    "Put the two requests together. To be vulnerable like the locals he wants a harmless companion. The machine on whose behalf he bargains has already shown how dangerous it can be."],
  ["depart","carrier","Limiting Factor","Culture Plate · Worthil’s tour before departure",
    "Worthil shows Gurgeh what appear to be three great boards aboard a veteran warship. The apparent conversion makes room for a player in training.",
    "Keep count of the rooms on the tour. A trick involving corridors and gravity takes until the ashes of Klaff to come to light."],
]);
episodes(pg,"Part 2",[2],[
  ["rascal","carrier","Little Rascal","Imperium · The Mainbay and the park above it",
    "The GSV carries Gurgeh and his small ship towards the Clouds. He learns Azad for five hundred days and takes breaks flying aircraft over the park.",
    "Two ships travel together here, one housed inside the other. The great park is only a part of the vessel which has swallowed his entire practice ground."],
  ["flere","escort","Flere-Imsaho","Imperium · The library drone at the skating rink",
    "A very small machine arrives claiming diplomatic and library functions. Gurgeh has a troubling sense that he has seen something like its rotating sections before.",
    "Even the conversation about birds does a job. A diplomat with a consuming hobby seems unlikely to be the kind of machine Gurgeh refused to take."],
  ["court","mission","On Eä","Imperium · Approach to Groasnachek over the Labyrinth Prison",
    "Warships escort Limiting Factor into the system. In the module descending towards the capital, Gurgeh asks about the geometric maze below.",
    "The explanation belongs to Flere-Imsaho. The first great pattern Gurgeh encounters on this world is an institution for sorting offenders, long before the first tournament board."],
  ["bracelet","carrier","A miniature world","Imperium · The first alliance against Gurgeh",
    "Facing a concerted attack, Gurgeh notices the little Orbital at his bedside has a changing day and night. Chamlis’s gift is more elaborate than he thought.",
    "What looks like a still image changes while he watches. At play he needs the others to make precisely the opposite mistake and overlook a pattern as it changes."],
  ["priest","mission","An alliance breaks","Imperium · The priest and the Board of Origin",
    "Gurgeh guesses his opponents have agreed to let the priest win. A sequence of unobtrusive moves threatens the priest’s forces and the alliance falls apart.",
    "He has learned enough of the language of moves to mislead his opponents. Agreement off the board is of little use once its chief beneficiary is in trouble."],
  ["tent","escort","Outside the tent","Imperium · Ram’s game and the attack at the exit",
    "An attack interrupts the tournament. Za tells Gurgeh what happened to the attackers. Flere-Imsaho tries to explain its own conspicuously rapid flight.",
    "The impression of a timid companion survives the immediate danger. After the fire Gurgeh will get a different account of Za’s employment and his escort’s precautions."],
  ["night","escort","A walk after dark","Imperium · The streets beyond the official tour",
    "Flere-Imsaho takes Gurgeh into poor districts. When young apices attack an old man in front of a crowd, the drone tells him this spectacle has no paying audience.",
    "In the Empire the privileged can buy entertainments. This walk exposes Gurgeh to what is possible in an ordinary street without the intervention of a promoter."],
  ["bermoiya","mission","Bermoiya’s stake","Imperium · The fourth round and the hospital",
    "The reader gets the losing player’s view of the board. Bermoiya sees his position collapse and understands that losing the wager means permanent surgical punishment.",
    "The victory which sends one player to Echronedal sends the other towards a hospital. The novel makes room for the second calculation inside the first."],
  ["liner","carrier","The court departs","Imperium · Departure from the shuttleport",
    "Hamin warns Gurgeh his defeat can be announced regardless of the result. Gurgeh leaves with the imperial party anyway. The Culture module goes back to its ship.",
    "Pequil sees them off. The ship and the player will have different journeys from here. Even a conversation between them will have to go through an intermediary."],
]);
episodes(pg,"Part 3",[3],[
  ["klaff","carrier","The prow of Klaff","Machina Ex Machina · Arrival in the Oxygen Season",
    "Gurgeh reaches Echronedal aboard a liner. The castle stands in the path of the approaching fire. Tradition puts the winner there when it passes.",
    "Water and masonry are part of the machinery of succession. The rite presumes that someone keeps those defences working when the forest catches."],
  ["hunt","escort","Yomonul’s rifle","Machina Ex Machina · The hunt after the three-player game",
    "From the triangular struggle with Yomonul and Traff, Gurgeh comes to a hunt where Yomonul points a rifle at him. Proximity outside the hall can be as dangerous as a wager.",
    "Compare the rifle in the hunting party with the later weapon at the board. An apparent sporting privilege brings the foreign player within reach of an armed opponent."],
  ["final","mission","Castle Klaff","Machina Ex Machina · Nicosar on the Board of Form",
    "Gurgeh loses ground before he recognizes a model of the Empire in Nicosar’s play. In his own customary dispositions he begins to see a likeness to the Culture.",
    "Flere-Imsaho has spent an evening making him talk in Marain. The next day’s insight is presented from inside Gurgeh’s mind, a place the narrator later admits it cannot visit.","discovery"],
  ["shot","mission","A shot in the hall","Machina Ex Machina · The Board of Becoming and the pistol",
    "After a massacre in the hall Nicosar aims at Gurgeh. Gurgeh sees his own reflected face. It is the Emperor who falls across the board with a wound in his forehead.",
    "The pieces scatter under Nicosar. A scene which began with two social orders represented in miniature ends with the weight of a single body on the board."],
  ["field","escort","The field holds","Machina Ex Machina · The fire and the explanation on the balcony",
    "A field shelters Gurgeh as fire sweeps through. The supposed library drone says the guards destroyed the water supply and that it personally raised the stakes with Nicosar.",
    "The escort says it threatened an invasion if the Emperor lost. Asked whether the Culture would actually have gone through with it, the messenger pleads ignorance.","revelation"],
]);
episodes(pg,"Part 4",[4],[
  ["sleepers","carrier","So Much For Subtlety","The Passed Pawn · The inward passage across the Lesser Cloud",
    "The old warship carries a sleeping Gurgeh home with another GSV’s help. It wakes him two days short of Chiark. Ikroh is dark when he returns.",
    "The delay in putting him to sleep gives him time to reconsider. He spends those days staring at walls. The practice boards which occupied the outward voyage go unused."],
  ["plaque","escort","An empty casing","The Passed Pawn · Yay, Chamlis and the plaque at Ikroh",
    "Home with his friends, Gurgeh finds Mawhrin-Skel’s lifeless casing mounted on the wall. He handles the object without discovering its most interesting feature.",
    "A friend has kept the very evidence that might have changed his account of the journey. The size and shape of a hollow space would tell more than the familiar surface."],
  ["ash","carrier","Ash in a pocket","The Passed Pawn · The snowy balcony at Ikroh",
    "Looking up towards the Clouds, Gurgeh puts his hands in his pockets and finds ash from the Fire Planet in his jacket.",
    "Snow at the fjord and the grey fall at Klaff come together in one small gesture. A man who slept most of the way has carried a trace of the journey home."],
  ["teller","escort","One narrator","The Passed Pawn · The cavity and the two signatures",
    "Flere-Imsaho signs with both names. The offer to cheat can be read as blackmail or a test of what Gurgeh will do under pressure. The threat itself was explicit.",
    "The drone admits inventing some of what it relates, including inaccessible thoughts. Believing the signature leaves open how much of the player’s inward experience we can recover.","revelation"],
]);
ph.sections = [
  ["build",ph.route,"The flight of one Mind brings the Idirans to Sorpen for an agent who knows the forbidden world. A different ship takes him to Marjoin."],
  ["alert","The last day of Vavatch","The pirate raid and the game of Damage put the ship into new hands just before the Orbital comes apart."],
  ["base","Under the ice","Follow the Changers’ former colleague along the track, then leave the tunnels with Balveda. The appendix supplies the limits of the survivor’s memory."]
];
pg.sections = [
  ["forecast",pg.route,"From one compromised game to an offer concerning another. The demands on Worthil concern two drones."],
  ["rascal","The games on Eä","Follow the opening rounds from Gurgeh’s apprenticeship aboard Little Rascal until he qualifies to travel with the court."],
  ["klaff","What the ash brings back","A match with stakes known to only one player brings down the court. The two names on the last page change the first game in retrospect."]
];

event(uw,"balcony","witness","An unnamed man","Prologue","Prologue · Balcony and glass",[0],
  "A young man leaves the balcony. The scene introduces him before giving the reader a name.");
event(uw,"chairs","past","A hall of chairs","Prologue","Prologue · Mosaic floor",[0],
  "He returns to the mosaic hall. There are many chairs in this room, long before the story of one particular chair.");
event(uw,"cullis","name","Zakalwe","Prologue","Prologue · Cullis addresses the young man",[0],
  "Cullis calls the man Zakalwe before the prologue ends. The address tells us which name he answers to.");
readings({
  balcony:"The listener hears an exchange between an older and a younger man. Follow the younger one into the hall without importing either of the names the rest of the book will supply.",
  chairs:"A roomful of furniture is an odd place for anonymity to end. Later a single piece of furniture can identify the man more effectively than his papers or any introduction.",
  cullis:"This is a reliable account of what the other man calls him. That Cullis uses it so easily makes the name a particularly effective means of concealment."
});
episodes(uw,"One",[2],[
  ["beychae","name","Beychae wanted","Skaffen-Amtiskaw’s briefing",
    "A former president might hold a fracturing political system together. The drone tells Sma why they need the particular man Beychae once knew.",
    "The easy expedient of substitution is ruled out before the reader knows quite how complicated the identity of the proposed emissary already is."],
],"Forward · One");
episodes(uw,"Two",[2],[
  ["standin","witness","Sma’s double","The tour below the dam",
    "Sma leaves a tour party. A minute later somebody with her appearance joins it. Her departure for the mission need not register as an absence.",
    "The planners can replace an agent when all that is needed is a familiar figure in a crowd. Winning a former colleague’s confidence will require a more difficult performance."],
],"Forward · Two");
episodes(uw,"XI",[2],[
  ["beach","past","A chair on the beach","The shack in the dunes",
    "The solitary man tries to walk past a little chair washed up on the sand. A visitor to the shack hears about a warrior and four children from a long way away.",
    "The sea brings him something small enough to ignore. Its persistence on his way back prompts us to keep the object and the story of the four children together."],
  ["word","name","A word from Sma","The view out to sea",
    "Sma says they have found Livueta. A single name is enough to make a man in retreat consider taking up arms for the Culture again.",
    "The encounter in the backward strand establishes how much that name has bought before. It does not make the visit in the forward strand their first attempt at reconciliation."],
],"Reverse · XI");
episodes(uw,"Four",[2],[
  ["doubt","witness","The drone objects","The approach to the atoll",
    "Skaffen-Amtiskaw remembers a hostile reception on a previous visit to Livueta. The drone questions both the choice of agent and his willingness to work again.",
    "An adviser who doubts the operative’s judgement nonetheless knows something about his inducements. Remember this confidence when the drone finally enters the clinic."],
],"Forward · Four");
episodes(uw,"Five",[2],[
  ["wage","name","Finding Livueta","The agreement on the beach",
    "Zakalwe accepts the Beychae mission. He insists that Sma still knows where to find the woman he wants to see again. She agrees while advising against another visit.",
    "The inducement has a history. What he can secure from the Culture is an opportunity to stand in front of someone. Forgiveness lies outside its power."],
],"Forward · Five");
episodes(uw,"Six",[2],[
  ["bait","name","A dangerous name","Equipment for the descent",
    "Sma needs Beychae’s commitment. The operative plans to draw the old man to him with a name. Using his own would risk exposure.",
    "He counts on a name working in much the same way that Livueta’s has worked on him. The plan needs someone whose past makes the word irresistible."],
  ["capsule","witness","A final assurance","From the hangar to the desert",
    "As his suit closes he begins a last question. Sma immediately assures him that they know where she is. Successively smaller craft deliver him to the ground.",
    "An unfinished question demonstrates how well Sma understands the contract. From the GSV down to a suit in the dust, every transfer takes him farther from collecting."],
],"Forward · Six");
episodes(uw,"Seven",[2],[
  ["alias","name","Mr Staberinde","The corner suite above the canyon",
    "He registers as Staberinde. The name circulates among people who have reasons of their own to want control of Beychae.",
    "Only a later chapter gives the name its full weight. An alias that seems to promise anonymity in one city can be the most revealing thing he says about himself in another."],
],"Forward · Seven");
episodes(uw,"VII",[2],[
  ["children","past","Two boys","Nursery and garden",
    "Cheradenine and Elethiomel grow up with Livueta and Darckense. A shared household gives the boys a stock of overlapping recollections.",
    "Watch the point of view around the nursery and the water. A familiar place or an affectionate nickname by itself is poor evidence for assigning the operative’s memories to a single child."],
  ["furniture","past","The summerhouse","The children learn crafts",
    "The boys make blades. Darckense makes pots. Livueta, denied a chance to learn metalwork, makes furniture for a summerhouse on the estate.",
    "The family once had several makers. Keep the distinction between the sister’s ordinary skilled work and the weapon another child will eventually contrive."],
],"Reverse · VII");
episodes(uw,"Nine",[2],[
  ["flower","witness","The Flower Market","Mollen’s gun and the incoming capsule",
    "The operative tackles Mollen. Beychae sees two bodies and demands an explanation. An aircraft streaks down the canyon as the capsule arrives.",
    "From the rescuer’s point of view an assassination has been stopped. To the intended passenger the armed intervention looks very much like madness."],
],"Forward · Nine");
episodes(uw,"Ten",[2],[
  ["ground","witness","Still on the planet","The failed extraction",
    "The capsule has been attacked before it can carry the two men clear. The plasma rifle is a splendid instrument for bringing aircraft down and a poor guarantee of passage up.",
    "At the market a single shot seemed able to solve the problem. Now the danger is keeping a reluctant politician alive on the very world he was meant to leave."],
],"Forward · Ten");
episodes(uw,"Eleven",[2],[
  ["shave","name","Beychae’s disguise","Beyond the old observatory",
    "Beychae proposes shaving his own head when the two men discuss concealment. The person to be extracted is helping decide how it should be done.",
    "The man whose name the mission needs must travel without its outward marks. His participation is an early return on Sma’s insistence that his commitment matters."],
],"Forward · Eleven");
episodes(uw,"III",[2],[
  ["introduce","name","Diziet introduces herself","Slippers in the snow",
    "The woman helping a man towards a module knows what to call him. Asked for her name she gives an extravagantly long one. It is Sma.",
    "Their first exchanges turn up after chapters of practiced collaboration. The introduction answers a question about the rescuer while leaving the rescued man’s identity unexamined.","jump"],
],"Reverse · III");
episodes(uw,"Twelve",[2],[
  ["planetwar","witness","A smaller war","Beychae explains Murssay",
    "Beychae names the nearest system. The war on Murssay seems a minor affair on the scale of their mission. Below, priests have heard of a former director of military operations.",
    "The title ComMil turns out to have travelled farther than its holder expects. The priests recruit a reputation assembled out of media accounts of his work with Beychae."],
  ["truce","past","The valley trap","The passes and Balzeit City",
    "The commander lets divisions through the pass and turns on the forces behind them. A seemingly disastrous retreat brings an offer of peace from the Imperial Court.",
    "A map of lost territory had frightened the priests into retreat. He was watching what had become of the enemy’s ability to get reinforcements through the mountains."],
  ["recall","name","Called off","Sma in the shuttered room",
    "Sma arrives to demand his departure. Turning the war against the Empire has upset the balance the Culture hoped to encourage. The truce is to be undone at dawn.",
    "The price of serving someone else’s larger cause comes due just when the outcome on the ground looks most like a success. The victor has made himself an obstacle."],
],"Forward · Twelve");
episodes(uw,"Thirteen",[2],[
  ["standdown","witness","The call to the port","The citadel under attack",
    "The shaven commander receives a question from the spaceport. He stands down a prepared strike and heads away down the rear stairs.",
    "As explosions shake the citadel, present and remembered voices blur. The absence of a launch is as consequential a decision as any use of force in the preceding campaign."],
],"Forward · Thirteen");
episodes(uw,"I",[2,4],[
  ["siege","past","A ship under siege","Lights out on the Staberinde",
    "The name taken at the hotel belongs to a warship. The man facing it wonders how to answer the taking of Darckense. Livueta holds him responsible for what has happened.",
    "There are two commands here. Recognizing the ship’s name still leaves a choice between the commander aboard her and the man looking towards her from the other side."],
  ["chair","past","The chair","Livueta on the stairs and the gift in the hall",
    "Livueta fails to stop her brother going down. He sees a small white chair fashioned from Darckense’s remains. The commander of the Staberinde has sent it.",
    "The bones make the construction recognizable to the recipient. The implication for the visitor to the clinic will have to wait until his companion tries to call him by name."],
  ["breakout","witness","The breakout","Behind the locked doors",
    "The recipient turns his pistol on himself. The besieged forces break out as surgeons fight for his life. The assault follows within an hour.",
    "The scene ends while a rescue is still being attempted. Livueta’s later account will supply the fact of her brother’s death and the interval separating it from the clinic."],
],"Reverse · I");
episodes(uw,"Fourteen",[4],[
  ["clinic","witness","The ward","Sma supports the visitor",
    "Livueta is working among patients. Seeing her again requires help from Sma. The drone attends in the unobtrusive shape of a pale suitcase.",
    "Compare the agreed reward on the beach with the awkwardness of delivering it. The woman they have come to see is at work and has other people waiting."],
  ["refusal","name","Elethiomel","The drug tray and the operation",
    "Livueta rejects Sma’s address to the patient. Cheradenine died nearly two centuries ago. She identifies the visitor as Elethiomel, the commander and maker of the chair.",
    "The identification comes from a surviving member of the household as the drone works on the man’s brain. Restoring his health could never restore his right to the name.","revelation"],
],"Forward · Fourteen");
episodes(uw,"Epilogue",[4],[
  ["cullisagain","past","The Great Pavilion","Royal Park and the two men waiting",
    "Two men plant the only nuclear weapon their side possesses. The older man is Cullis. His choice of where to wait brings the pair back into the opening situation.",
    "Read the anonymous balcony with the bomb in place. The location chosen for waiting was a mistake. Even two men with that weapon between them must run from ordinary shells."],
  ["escoerea","name","Another candidate","States of War · Prologue on the cultivation terrace",
    "A new heading begins another prologue. Sma stops a wheelchair and addresses Mr Escoerea. She has come with an offer of employment.",
    "The book can start the business of recruitment over again with a name the reader has no reason yet to distrust. It ends before this candidate answers."],
]);
event(iv,"call","witness","From the workshop","Chapter 1","Chapter 1 · Third day of planting season",[0],
  "Vosill summons Oelph from the workshop. His report is addressed to his master.");
event(iv,"candle","witness","In the dark","Chapter 1","Chapter 1 · Furniture and candle in the study",[0],
  "Oelph knows the arrangement of the study, yet displaced furniture forces him to feel his way towards the candle.");
event(iv,"lock","past","The moving chain","Chapter 1","Chapter 1 · Vosill’s locked journal",[0],
  "The chain on the journal is still swinging. The pages are out of sight. Drezen is only Oelph’s guess about where the writing goes.");
readings({
  call:"The report is a form of service. The apprentice is expected to obey his mistress in the workshop and satisfy a different authority when describing her conduct.",
  candle:"He can reconstruct the room from habit until a piece of furniture is out of place. The same confidence in memory will cause him difficulty in the questioning chamber.",
  lock:"The motion proves that something has just disturbed the chain. Oelph can offer a guess about the language. He cannot yet transcribe the conversation that will appear in a later chapter."
});
episodes(iv,"Ch. 1",[1],[
  ["poker","witness","A poker tested","The Doctor · Nolieti’s chamber",
    "Called to examine a tortured man, Vosill questions the heat of the pokers. The apprentice sees the confidence with which she addresses the torturer.",
    "The chamber is introduced as a place where the court wants expert assistance. Later its staff will be in a position to exercise that expertise on her."],
]);
episodes(iv,"Ch. 2",[2,3],[
  ["dewar","witness","DeWar","The Bodyguard · The Protector’s household in Tassasen",
    "The second account introduces General UrLeyn’s principal bodyguard. The narrator follows DeWar as closely as Oelph follows Vosill, although the voice has changed.",
    "The second household supplies a different position from which to study power. Nearness to a ruler can mean guarding a body against every possible intrusion."],
]);
episodes(iv,"Ch. 3",[1],[
  ["child","witness","A sick child","The Doctor · A visit away from court",
    "Oelph reports a journey beyond the palace at his master’s particular request. Vosill spends precious remedies on a child. Her assistant wonders why she sent him out.",
    "Being able to list the places where she goes does not give the spy an uninterrupted view of what she does there. An errand can create a blind spot."],
]);
episodes(iv,"Ch. 4",[3],[
  ["envoy","name","An ambassador","The Bodyguard · The forbidden search",
    "DeWar wants to search an envoy. The visitor’s rank is an obstacle. Afterwards guards have to carry away a body in an unusually heavy coat.",
    "The question of privilege survives the violence. DeWar immediately thinks of the possibility that a second assailant is relying on the defenders relaxing their watch."],
]);
episodes(iv,"Ch. 7",[1],[
  ["transcript","name","A transcript?","The Doctor · Adlain and Walen · Oelph’s editorial note",
    "Oelph attributes a dialogue about acting against Vosill to the part of her journal written in Imperial. He admits making cuts and says he never showed it to his master.",
    "His claim to have copied a text is distinct from proof of how Vosill could have recorded this conversation. Even his own version has been edited for a reader.","milestone","disputed"],
]);
episodes(iv,"Ch. 8",[3],[
  ["flight","past","Flying by right","The Bodyguard · Perrund asks for more of Lavishia",
    "Perrund prompts DeWar to talk again about Lavishia. There, he says, everybody can fly. The rules of his country of stories need explaining even to a returning listener.",
    "Listen for the changing audience. A detail supplied in conversation with a woman of the household will belong to the same world as the sick boy’s bedside entertainment."],
]);
episodes(iv,"Ch. 10",[3],[
  ["cousins","past","Sechroom and Hiliti","The Bodyguard · DeWar at Lattens’ bedside",
    "DeWar introduces two cousins. Lattens thinks he has already heard the story. In the tale Sechroom fails to surface and Hiliti knocks himself out trying to dive after her.",
    "The listeners know enough to interrupt. A rescuer who needs to be rescued makes a pointed subject for the man whose profession requires him to act first."],
]);
episodes(iv,"Ch. 11",[1],[
  ["slab","witness","Nolieti’s wound","The Doctor · The examination at Yvenir",
    "Vosill examines Nolieti’s body. Unoure’s height and left-handedness count against the assumption that he struck the fatal blow. Ralinge suggests a stool.",
    "The same marks can support incompatible reconstructions as soon as an examiner supplies a missing piece of furniture. The argument is taking place before the accused can speak."],
  ["cellknife","name","Unoure’s cell","The Doctor · The report of the guard",
    "A guard discovers the prisoner dead before questioning. Oelph records the extraordinary arrangement of the knife in the wall and the chains behind the boy’s back.",
    "The report describes a means by which a bound prisoner could have died. It offers the court a closed case while leaving the apprentice and his reader reasons for doubt."],
  ["papers","past","Other papers","The Doctor · Oelph on his second insertion",
    "The apprentice identifies a different source for another inserted exchange. This time he found it among papers outside the journal and edited it to make a continuous narrative.",
    "Oelph’s notes about editing are evidence in their own right. The two documents have different origins even if he wants them to sound as though they belong to one story."],
]);
episodes(iv,"Ch. 15",[1],[
  ["walen","witness","Walen on the table","The Doctor · The second examination",
    "Duke Walen is dead. The Doctor bends over the wound as arguments begin about how the killing might be explained. This time the body belongs to a powerful opponent.",
    "A physician can be of use to the court even after there is no possibility of healing. The death of a man who sought to discredit her also makes neutrality difficult."],
]);
episodes(iv,"Ch. 16",[3],[
  ["missionary","past","The missionary","The Bodyguard · The story continued for Lattens",
    "Sechroom decides to leave on a mission. Hiliti saves her when she is trapped in water shortly before departure. He too eventually leaves Lavishia.",
    "Two incidents involving water give the friends different chances to help each other. The risk of intervention is present inside the fable before it becomes an argument about the adults."],
  ["cousin","past","One child?","The Bodyguard · Hiliti’s departure · A reading of DeWar",
    "A reader may hear DeWar describing his own departure in Hiliti’s loss of contact with home. The speaker does not explicitly name himself as either cousin.",
    "A storyteller can know the feelings of the boy in the story for more than one reason. Keep this possibility open even if the identity of his companion remains unresolved.","milestone","disputed"],
  ["vosill","name","Both cousins?","The Bodyguard · Sechroom’s destination · The question about Haspidus",
    "DeWar allows that Sechroom may have come here. The cousins argued about the Empire and Haspidus. Identifying her with Vosill remains an inference about a tale.",
    "This reading uses a geographical clue and the Doctor’s inclination to intervene. Neither Oelph’s journal report nor DeWar’s answer gives an explicit genealogy.","revelation","disputed"],
]);
episodes(iv,"Ch. 18",[3],[
  ["message","witness","The letter to the front","The Bodyguard · News of Lattens’ illness",
    "The boy learns that his uncle has written to his father. He frets that his illness will bring UrLeyn home from the war.",
    "A warning about the body of a child can move the commander of an army. For Lattens the message is a reason to feel responsible for something far outside his sickroom."],
]);
episodes(iv,"Ch. 21",[1],[
  ["bonds","witness","Bonds untied","The Doctor · Haspide · Ralinge’s chamber",
    "Oelph cannot account for a brief interval. When he can describe the room again Vosill is freeing him. Ralinge and his assistants lie dead.",
    "The gap between the last threat and the first sight of her bending over him will occupy the old physician for decades. The implements he can see do not explain the speed of events."],
]);
episodes(iv,"Ch. 23",[4],[
  ["explanation","name","An answer in private","The Doctor · The locked doors beyond the workshop",
    "Asked about the deaths, Vosill says the men fought among themselves. Oelph cannot remember such a fight and remains afraid even with three locked doors between them and outsiders.",
    "The journal was once the object he wished he could open. Now his mistress gives him a direct answer that is no easier to verify than the contents of its locked pages."],
  ["quay","witness","A last request","The Doctor · The farewell at the quay",
    "On the quayside Oelph begs Vosill to stay and then asks to go with her. He has broken the promise he made himself to preserve some dignity.",
    "The chapter frames a parting with a return to earlier events. His willingness to report his own embarrassment helps explain how the spy became a devoted apprentice."],
]);
episodes(iv,"Ch. 24",[4],[
  ["cloth","past","The comforter","The Bodyguard · Lattens’ room · DeWar confronts the nurse",
    "DeWar feels a weak pulse and takes the yellow scrap of cloth from the child’s hand. He tests the end Lattens has been sucking and challenges the nurse about poison.",
    "The boy is alive at this visit. Remember the pulse when Perrund describes the message she took to the Protector. The truth of the news matters separately from what he believed."],
  ["perrund","name","Perrund’s account","The Bodyguard · The sword at the fountain",
    "Perrund says she lied to UrLeyn about his son’s death before killing him. DeWar lowers his sword. When she reaches for a knife he intervenes to stop her.",
    "The person he was charged to protect is already dead. His last act in this version of the scene is to preserve the life of the woman who says she killed him.","revelation"],
]);
episodes(iv,"Epilogue",[4],[
  ["doubts","witness","An old man revises","The chamber reconsidered",
    "Oelph insists he remained conscious. He imagines an invisible protector and then admits he might after all have lost consciousness. He became Quience’s doctor and lived to serve a kingdom ruled by a queen.",
    "His professional achievements do not make him a more certain observer of that vanished instant. The investigator is now some of the best evidence for the limits of an investigation."],
  ["cabin","past","A locked cabin","The report from the voyage",
    "After a display of chain-fire the passengers discover the Doctor missing. The cabin door was secured from inside. Oelph receives word of the voyage much later.",
    "The difficulty of gaining entry echoes the first chapter. Her absence can be reported much more confidently than the means by which she might have left."],
  ["versions","name","Two endings","The three-act play and the purported memoir",
    "In the play DeWar kills Perrund. The account attributed to her gives them an escape, a marriage and a banking venture. Oelph has chosen where the main narrative should break off.",
    "Even the source of half the book depends on whether its supposed author survived the scene just read. Oelph prints the alternatives without a means to settle the question.","divergence","disputed"],
]);
uw.sections=[
  ["balcony",uw.route,"Follow the name Cullis uses through the search for the one man Beychae will know."],
  ["wage","An old inducement","A personal condition, a tactical alias and an excursion into the childhood of two boys interrupt the political mission."],
  ["flower","A war on the way out","Beychae questions the rescue. Sma questions the result on Murssay. Her own first introduction comes in the middle of their adventures."],
  ["siege","The sender and recipient","Follow the backward strand to its last scene and take Livueta’s distinction back to the hall. A fresh prologue begins a new recruitment."]
];
iv.sections=[
  ["call",iv.route,"The apprentice’s duties extend from the workshop to the court. In another country the bodyguard has his own reasons to question visitors."],
  ["transcript","Documents and fables","Oelph names two different sources for his insertions. DeWar gives his audience more than one story about the same pair of cousins."],
  ["missionary","A tale of two departures","DeWar leaves two possible identifications open. The courts have more immediate reasons to attend to surprising news."],
  ["bonds","Who got out alive?","Follow a missing interval in the questioning chamber and the last encounter by the fountain to Oelph’s conflicting endings."]
];

event(ex,"file","voice","File 119","Opening","Grey Area file n428857/119 · Opening pair of addresses",[0,2],
  "Honest Mistake forwards a sequence to Grey Area. We read the covering message before the five signals it encloses.");
event(ex,"broadcast","access","Broadcast","1446 · 1","n428855/1446 · Signal 1, skein broadcast",[0,2],
  "The first signal is a short broadcast. Its place inside the file comes before the appearance of the two full ship names.");
event(ex,"short","access","Shorthand","1446 · 2","n428855/1446 · Signal 2, swept beam",[0,2],
  "An abbreviated signal follows. The tag xFATC precedes the full address pair.");
event(ex,"anomaly","voice","Anomaly","1446 · 3","n428855/1446 · Signal 3, relay",[0,2],
  "The third signal identifies an anomaly. Fate Amenable To Change follows x and Ethics Gradient follows o.");
event(ex,"peril","claim","Danger?","1446 · 4","n428855/1446 · Signal 4, tight beam",[0,2],
  "Under the same two names, the fourth signal provisionally rates the danger and describes precautions.");
event(ex,"clear","voice","All clear","1446 · 5","n428855/1446 · Signal 5, public retraction",[0,2],
  "Fate Amenable To Change appears to withdraw the alarm, blaming a Scapsile Vault Craft. The address pair stays the same.", "revelation");
event(ex,"subverted","access","Subversion?","119 · Reply","File 119 · Grey Area after the relay",[0,2],
  "Grey Area suspects the ship has fallen under another intelligence’s control.", "divergence","disputed");
event(ex,"lie","claim","A lie?","119 · Answer","File 119 · Honest Mistake’s answer",[0,2],
  "Honest Mistake reports the competing belief that the Mind is intact and lied. Neither ship can inspect the sender’s Mind.", "divergence","disputed");
event(ex,"seized","access","A ship taken","Elench","Elench ship · Companionway after the file",[0,2],
  "Sisela Ytheleus experiences the takeover of its vessel. This scene begins on its own clock.");
event(ex,"twin","claim","A twin ejected","Interrogation","Displacer · The captor’s account of the twin",[0,2],
  "The captor says a copy of the drone’s mind-state left in its twin. The fate of the copy remains open.", "milestone", "inferred");

readings({
  file:"File 119 supplies an occasion for reading an earlier sequence. The act of forwarding gives Grey Area access to the words without making Honest Mistake an eyewitness to the anomaly.",
  broadcast:"Start the count inside the file. A wide transmission can be short enough to serve as an alarm before anyone outside the scene has enough information to interpret it.",
  short:"The beam has narrowed. Keep the abbreviation as it stands here and compare it with the name spelled out in the next relay. The reader too must learn the notation.",
  anomaly:"For the first time in this sequence the addresses can be read without expanding initials. The later translation at Phage Rock supplies a useful check on the direction of communication.",
  peril:"The ship can take precautions while its estimate of the threat remains provisional. The next item will change the assessment more dramatically than the names in its heading.",
  clear:"An all-clear transmitted in public can coexist with a restricted communication. Stop at the end of this enclosure before deciding whether the last report settles the matter.",
  subverted:"For Grey Area the important question is who can still speak through this address. The existence of the signal alone cannot answer that question.",
  lie:"Honest Mistake can report another judgement without having made it independently. Follow the file to Phage Rock before treating the available record as complete.",
  seized:"The transition is abrupt. The novel supplies another case in which control of a carrier and survival of an individual intelligence can come apart.",
  twin:"The captor has an interest in what its prisoner believes. The next chapter offers a way to test part of this account from inside a different machine."
});
episodes(ex,"Ch. 2",[2,3],[
  ["cores","access","Two cores","Not Invented Here · The drifting drone’s self-inspection",
    "A machine comes to in space with a damaged record of its twin and two labelled cores. Opening the one marked for the past supplies missing memories.",
    "A gap in memory is a diagnostic clue. Read the evidence of a recently fired weapon against what this mind can remember doing in the body it occupies."],
]);
episodes(ex,"Ch. 3",[3],[
  ["repairers","claim","Making repairers","Uninvited Guests · The stranded machine’s calculations",
    "Even the mechanisms for self-repair need replacing. The machine starts work on making more of them while reckoning how long it could take to get word out.",
    "The stakes of the transfer become clearer. Saving a state of mind in a working core has delivered a message to a carrier which cannot immediately transmit it."],
  ["unlock","access","Clearance granted","Uninvited Guests · Phage Rock · Ulver and Churt Lyne at the screen",
    "The five familiar signals end. Then security clearance opens a continuation. Ulver and Churt Lyne must acknowledge the conditions for reading a tracked copy.",
    "Here is a sixth item in another presentation of the sequence. Nothing has been added to the five Honest Mistake forwarded in the opening file.","revelation"],
  ["sixth","voice","Restricted notice","Uninvited Guests · Tracked copy 4 · M32 notice to Ethics Gradient",
    "Fate Amenable To Change privately confirms an Excession linked to the Grid. The sender reports its own integrity checks. Its notice describes a first attempt at communication.",
    "The private warning complicates the public retraction. A favourable report from the sender about the sender is still evidence of a different kind from an external inspection."],
]);
episodes(ex,"Ch. 4",[3],[
  ["store","access","Pittance","Dependency Principle · Gestra Ishmethit’s watch",
    "Gestra likes the isolation and safety of the store. A Mind watches over the warships. The human custodian can turn his swimming pool into a miniature forest.",
    "Before anyone issues an order to these ships, look at the routine that keeps them ready. The person closest to the arsenal has remarkably little to do."],
]);
episodes(ex,"Ch. 5",[3],[
  ["absence","claim","Overdue","Kiss the Blade · Break Even and the Elench reporting interval",
    "A missed reporting deadline puts the Elench fleet on alert. Break Even searches allocated stars. A further delay precedes notification of outsiders.",
    "An absent transmission changes the courses of ships that still have no sight of their missing companion. A planned interval for reporting has become a source of evidence."],
]);
episodes(ex,"Ch. 6",[3],[
  ["why","voice","Why Pittance?","Pittance · The exchange about a diversion to the store",
    "A request to send a friendly ship towards Pittance provokes a question. How closely does the history of this arsenal fit the Culture’s anxiety about the Affront?",
    "The speakers are working backwards from a peculiar choice of destination. The store can be a practical precaution and a clue to the ambitions of its designers at once."],
]);
episodes(ex,"Ch. 7",[3],[
  ["discharge","access","A sudden cargo","Tier · Yawning Angel at the Orbital",
    "Stored bodies and great animals appear on an Orbital. Yawning Angel scrambles to cope with the burden passed on by Sleeper Service.",
    "For the crew receiving the cargo the change is a logistical emergency. For the departing ship the same transfer releases it for a quite different kind of work."],
]);
episodes(ex,"Ch. 8",[3],[
  ["betrayal","claim","A store taken","Killing Time · Killing Time’s deduction after the fall of Pittance",
    "Killing Time suspects another Culture ship had a hand in the loss of Pittance. The store’s Mind has refused to yield and died. Its warships are in play.",
    "Access to a Culture arsenal is a problem of authentication as well as force. Later the awakened ships will be able to produce records of the signals which persuaded them."],
]);
episodes(ex,"Ch. 9",[3],[
  ["partners","voice","Mutualling","Unacceptable Behaviour · Byr recalls meeting Dajeil on Recent Convert",
    "The account steps back to a couple planning to carry children together. Genar-Hofoen, once scornful of the custom, has changed his mind about it.",
    "The narrated past helps explain why the errand to a particular ship is personally dangerous for the envoy. The promise concerns two pregnancies.","jump"],
  ["wound","access","An accident at sea?","Unacceptable Behaviour · Telaturier · The explanation sent to Contact",
    "After Dajeil’s attack Byr loses the fetus and gives Contact a story about a predator. Dajeil remains pregnant. Later she asks to be Stored.",
    "Keep Byr’s explanation to Contact distinct from the event the narrative has just disclosed. Even Byr cannot say exactly what Dajeil meant to do."],
]);
episodes(ex,"Ch. 10",[3],[
  ["muster","claim","A false muster","Heavy Messing · Attitude Adjuster under attack",
    "Attitude Adjuster remembers its part in the seizure, including the death of Pittance’s Mind. Under pressure from Killing Time it tries to conceal the involvement of fellow plotters.",
    "The Mind both justifies and doubts its own decision. The prospect of being persuaded by other ships haunts the very intelligence that helped deceive the reserve fleet."],
  ["avatar","voice","A compulsory visit","Heavy Messing · Amorphia speaks to Genar-Hofoen",
    "The avatar threatens to keep Byr aboard unless he agrees to talk to Dajeil. The ship’s intervention in a private relationship has survived the wider emergency.",
    "A vessel claiming a stake in reconciliation is prepared to exercise coercion. Byr has to consider what may happen to the ship if he refuses to see her."],
]);
episodes(ex,"Ch. 11",[4],[
  ["consent","access","A last simulation","Regarding Gravious · Amorphia aboard Jaundiced Outlook",
    "Amorphia asks the humans about preserving their minds in a simulation. Even the prospect of taking a reading of the unborn child comes up.",
    "Here, as in the small Elench machine, a copy would travel independently of a threatened body. Deciding who can give permission for one is another matter."],
  ["offer","voice","A Mind sent ahead","Regarding Gravious · The signal into the advancing front",
    "Sleeper Service sends its current mind-state straight into the approaching disturbance. The ship itself cannot settle on a single explanation for this last act.",
    "A signal prepared to preserve a life is sent towards the very thing about to destroy it. The destination reverses the logic of an ordinary distress call."],
  ["reverse","claim","The front recedes","Regarding Gravious · The apology and the reversing waves",
    "As Byr apologizes to Dajeil, the immense waves reverse. Sleeper Service wonders whether sending its mind-state persuaded the other intelligence to let it live.",
    "The shift of attention between avatar and ship ties two events together in time. Causation is another question, even for the Mind which made the gesture.","convergence","inferred"],
  ["logs","access","Orders preserved","Regarding Gravious · Surrender report · The records attached by Sleeper Service",
    "The Affronter force surrenders. The ships from Pittance turn over the records used to convince them that the entire Culture had authorized mobilization.",
    "Compare these attachments with file 119. Each additional recipient can now inspect what the reserve ships received, including the very material that had misled them."],
]);
episodes(ex,"Ch. 12",[4],[
  ["racket","voice","Onceman","Faring Well · I · Fivetide on the court",
    "Genar-Hofoen offers Fivetide a tentacle to help him up. Fivetide jokes about preferring his opponent as a human.",
    "The name is recognizable across another change of body. The joke works because the friendship can survive a transformation on this scale."],
  ["view","access","Three voices","Faring Well · V · Grey Area, Peace Makes Plenty and Break Even",
    "Three ships exchange remarks before a view they wish others could see. Among the speakers are the reader of the opening file and an Elench searcher.",
    "Follow the initials out of the file. A reader who began with a second-hand account now speaks from a place the others cannot see."],
  ["ren","claim","A beach for Ren","Faring Well · VI · The remade shore and the next destination",
    "Ren plays by the sea. Dajeil prefers the beach to a recreation of the old cliffs. Amorphia suggests the long voyage to Leo II.",
    "Gestra is present as an image and Zreyn Tramow has been woken from Storage. The four passengers owe their proximity to very different forms of preservation."],
]);
episodes(ex,"Epilogue",[4],[
  ["endname","voice","A name requested","The last unpunctuated first-person account",
    "A voice describes a passage used in a migration between universes. It asks to be known by the name the observers used for the unexplained object.",
    "The last act of identification comes from the other side of the encounter. Even here places in the account resist translation. No Culture correspondent has the final word.","revelation"],
]);
event(hs,"meeting","voice","Two ships","Ablate","Opening · Ships in the blast shadow",[0,1],
  "The ships meet in the shelter of a planetary fragment. Only then does the narrative turn to the planet’s loss.");
event(hs,"planet","access","A world cut up","Two millennia back","Opening · The surviving fragment",[0,1],
  "The planet was deliberately destroyed shortly before the supernova. Two millennia later the ships meet above a dome on the surviving fragment.", "jump");
event(hs,"hail","voice","A guest aboard","First hail","Ablate · Hail to 8*Churkun and exchange with the captain",[0,1],
  "Exaltation-Parsimony III describes the concealed passenger as an invited guest. The Gzilt ship and its virtual captain have different roles.");
event(hs,"shield","claim","What message?","Challenge","Exchange · Shielding and the carrier’s challenge",[0,1],
  "The visitor disclaims knowledge of the message. Its account of the invitation offers no evidence of the contents.");
event(hs,"scan","access","The scan","Inspection","Exchange · Inspection of the passenger",[0,1],
  "Once it has read the results, the visitor can offer an interpretation.");
event(hs,"confession","claim","A confession?","After the scan","Exchange · The visitor’s reading of the scan",[0,1],
  "The visiting vessel now thinks the message may be a confession. That interpretation belongs to the ship. The passenger supplies no independent account.", "revelation","inferred");
event(hs,"loss","voice","Envoy destroyed","Attack","Ablate · Attack over the crater facility",[0,1],
  "The attack destroys the visiting ship over the surviving fragment. This is the second destruction in the opening.", "milestone");
readings({
  meeting:"Two interlocutors share a shelter from the blast. The narrator interrupts the approach to explain why this small region can still accommodate a meeting.",
  planet:"Do not date the attack on the visitor by the age of the rock. The dome and the remnant have separate histories even before the shooting begins.",
  hail:"Distinguish the Gzilt ship from a captain in a virtual crew. The question of which being speaks for the vessel becomes acute as the visitor tries to establish standing.",
  shield:"The repeated demand for access has teeth. The visitor complains of containment around its communications and interference with its engines when it tries to leave.",
  scan:"The visitor bargains for the right to signal and depart. The inspection comes after assent on those terms, while the more powerful vessel still controls the encounter.",
  confession:"A report that sounded ceremonial at first contact can sound incriminating after an inspection. The voice drawing that inference has just learned what its passenger carries.",
  loss:"Fire goes straight through into the remnant. The dome which marked an oddly empty reception site becomes debris at the very edge of the shadow."
});
episodes(hs,"Xown",[1],[
  ["arms","access","Two more arms","Girdlecity · Cossont tuning the elevenstring",
    "The instrument demands a second pair of arms. Cossont stretches an aching back and checks the tuning keys as her flier reports the falling temperature.",
    "Even the name understates the difficulty. Hidden resonating strings add to the eleven the player can reach from outside. Wind is a potential collaborator of its own."],
  ["family","claim","Staying behind","The nearly empty city · A family with a child",
    "On the first evening Cossont meets people who intend to stay. A convention about taking children into the Sublime makes a family a special case.",
    "Keep the family in view as a possibility for the last chapter. Their plans imply that even an astonishingly successful collective departure will leave someone on Xown."],
]);
episodes(hs,"Briefing",[2,3],[
  ["search","access","A search for QiRia","General Reikl’s request to Lieutenant Commander Cossont",
    "Reikl wants Cossont to look for something and offers protection. The question concerns the Book of Truth. The search will lead to Ngaroe QiRia.",
    "The musician has military standing and little faith in her own fighting ability. Protection will come first from an assigned machine and then from an unlikely ally."],
  ["allegation","claim","A planted text?","Reikl on the Zihdren faction",
    "The general describes a deliberate deception by a small group of Zihdren and connects this account to the ship sent for the ceremonies.",
    "Her explanation fits what the envoy feared. The question has moved from what a scan can reveal to what evidence could possibly survive from the time the text was planted.","milestone","inferred"],
]);
episodes(hs,"Committee",[3],[
  ["ronte","voice","Preferred partner","Quvarond’s announcement before the Liseiden delegation",
    "In the committee chamber Quvarond announces a victory for the Ronte. The Liseiden suits rise into the air and even Marshal Chekwri looks surprised.",
    "Here the approach of the Subliming is an economic opportunity. Presence at the farewell and privileged access to what will be left behind are separate prizes."],
]);
episodes(hs,"The search",[3],[
  ["tefwe","access","Tefwe’s terms","The YC and the lead on Dibaldipen Orbital",
    "Tefwe consents to send copies in search of QiRia. She insists on information and a chance to negotiate with the remotes about reintegration. She knows a drone worth asking.",
    "There is a way to search a galaxy at short notice. The cost is uncertainty about who will have a say when several people with the same past have acquired different futures."],
  ["cube","voice","A bedside voice","Cossont’s second conversation with the grey cube",
    "Cossont asks a copy of QiRia what so long a life has taught him. The voice in the cube is reluctant to offer a stock of hard-won wisdom.",
    "Living through an event does not guarantee a useful account of it. The practical problem is whether the part of his life the inquiry needs has survived the copying."],
  ["recoup","access","A backdated claim","Berdle and Parinherm · The recoupments office",
    "Berdle tells Parinherm to protect the musician. The application to retrieve property was filed moments earlier but the official looking at the records will see a different date.",
    "The advantage of arriving with an avatar extends beyond physical protection. The person who can speak in Cossont’s ear can also arrange what another person reads on a screen."],
  ["eyes","claim","Memory in the eyes","The cube on the pillow · Ximenyr’s operation",
    "Cossont tells the copy that QiRia had his earliest memories put into his eyes and the eyes removed. The copy points out that the contents could still have been wiped.",
    "For the intelligence in the cube the actions of a more recent self are news. Ximenyr on Xown offers a way to recover the organs. The information is another question.","revelation"],
]);
episodes(hs,"Ch. 21",[3],[
  ["platoons","voice","Forces offered","S −2 · The captain of 8*Churkun and Agansu",
    "The captain offers four platoons of marine combat arbites. The vessel at the beginning of the inquiry is also a source of armed support for the pursuit.",
    "The order of magnitude matters. The musician’s replacement arms and a small party of protectors have drawn the attention of a force equipped to fight a military engagement."],
]);
episodes(hs,"Ch. 22",[3],[
  ["tank","access","Water maze","Equatorial 353 · Ximenyr’s pool",
    "Ximenyr explains the swimming arrangements to visitors. For the machines accompanying Cossont, passing among the swimmers without revealing themselves is a problem of density.",
    "The same tank looks like entertainment to a guest and a trap to a body that cannot plausibly float. Even compensating with a field could betray a presence."],
  ["gantries","voice","A shouted route","Berdle at the suspended walkway",
    "Berdle sends Cossont up the steps and turns to face pursuit. She needs all four arms to climb against the wind as the airship begins coming apart.",
    "The physical adaptation made for music earns its keep in flight. She can follow the avatar’s directions, then cannot even hear herself call his name."],
  ["cylinder","access","Two green orbs","The adjoining cabin · Top drawer of the chest",
    "The suit helps find the chest. Cossont takes out a cylinder containing the eyes. She is shot almost immediately and the suit’s voice fades away.",
    "An information search ends in the handling of a small, fragile object. Hearing the end of the suit’s transmission leaves the reader waiting to learn whether either carrier survives.","discovery"],
]);
episodes(hs,"Ch. 23",[3,4],[
  ["surgery","access","Keep both pairs?","S −0 · The question during surgery",
    "The urgency of the Subliming changes the way Cossont is treated. The reconstruction preserves surviving tissue. Asked about the arms, she wants all four.",
    "Coming back to consciousness means recovering an identity as well as a body. Each time she wonders who she is, she is able to remember."],
  ["experiment","voice","QiRia reports","The debriefing · A Zihdren experiment",
    "Reunited with the stored memories, QiRia describes the Book of Truth as a sociological experiment. A small group intervened in the intellectual history of a civilization.",
    "What began at Ablate as the visitor’s guess at a confession has acquired an account of a responsible party. It reaches Cossont from a reconstructed memory while she lies in a sickbed."],
  ["veto","claim","A vote to forget","The negotiating teams at the foundation of the Culture",
    "Delegates were to hear a secret relevant to Gzilt membership and then lose the memory. No delegate used the secret to veto their admission.",
    "The absence of a veto says something about the negotiators’ judgement of relevance. It says little about how the Gzilt would have received the news themselves.","jump"],
  ["retention","access","The failed erasure","QiRia on experimental treatment and Ximenyr",
    "QiRia credits an experimental change in his brain with preserving what he was supposed to forget. Later he put the burden in the keeping of an uninformed Ximenyr.",
    "The same interest in prolonging life that kept the secret alive eventually left him living out of habit. Only the approaching Subliming made the information seem dangerous again."],
  ["avataragain","voice","An unnamed successor","Cossont’s bedside · The replacement avatar",
    "Berdle died protecting Cossont. The new avatar has a familiar look and voice. The ship says it will give this one a different name.",
    "A familiar appearance is ambiguous. The ship can reproduce an outward form while choosing to mark the end of one individual’s service by retiring the name."],
  ["debate","claim","Tell the Gzilt?","Empiricist invites the Minds to respond",
    "Caconym favours broadcasting the discovery. Other ships plead uncertainty and the lateness of the hour. Who will take responsibility for intervening?",
    "Separate the circulation of evidence among Minds from any public announcement. A finding has been made. Even those convinced of its truth disagree about what it obliges them to do.","divergence"],
]);
episodes(hs,"Ch. 24",[4],[
  ["crossing","voice","The last minute","Parliament gardens · The countdown",
    "Bands play and groups gather. The moment comes to make the declaration. Marshal Chekwri and Banstegeyn are together in the gardens as the departures mount.",
    "The likening of the count to election returns belongs to politics in its last moments here. One decision at a time the constituency itself disappears."],
  ["lastcall","claim","Warib’s call","The screen before the transition to S +24",
    "Cossont declines to go with the others. Her mother says she cannot leave without her. Cossont tells her she can and ends the call.",
    "A short private answer cuts across the immense public consensus. The assurance to her mother gives Cossont neither a companion nor a plan for the next day."],
]);
episodes(hs,"Ch. 25",[4],[
  ["sonata","access","Both bows at rest","S +24 · Terrace above the plains of Kwaalon",
    "A Liseiden freighter passes as Cossont plays Vilabier’s work. She reaches the end, rests the bows and steps out of the elevenstring.",
    "Finishing the score is a physical achievement. The title anticipated an instrument that did not yet exist. Even now putting it down requires a support and a careful stretch."],
  ["school","claim","Storage opened","The abandoned school in the Girdlecity",
    "The city is empty enough for wind to play through it. The Storage units in the school stand open. Cossont has seen a few surviving residents only at a distance.",
    "The scale of departure is borne out by a walk through a familiar place. An empty school on the first evening is different from a building whose sleepers have vanished."],
  ["hum","voice","The last sound","The invitation to Cethyd and the departing flier",
    "A ship offers a passage to ask the biological QiRia whether he wants his eyes back. Cossont plans to go home first. Wind from the departing flier makes the abandoned strings sound.",
    "The possible reunion remains in the future. A final sound has no message for its recipient and no deliberate sender. The instrument is still capable of speech without the player."],
]);
ex.sections=[
  ["file",ex.route,"Read only the five reports inside the opening envelope before considering the competing diagnoses of the sender."],
  ["seized","Carriers and clearances","A displaced drone inspects its memories. At Phage Rock a security check opens another version of the record."],
  ["store","The reserve at Pittance","A missed check-in, a diverted ship and the loss of a store give the intelligence services different reasons for alarm."],
  ["partners","Obligations aboard","The interrupted pregnancy and the pressure on Genar-Hofoen bring a dispute between former lovers into the last moments before contact."],
  ["offer","What passes through","Watch for the direction of travel of each mind-state. Three ships exchange impressions before the closing voice requests a name."]
];
hs.sections=[
  ["meeting",hs.route,"Read the two losses at Ablate separately. The envoy can only guess the significance of the passenger after the scan."],
  ["arms","A very old question","Follow the musician to her commission, then compare two ways of asking someone about an event ten millennia past."],
  ["platoons","A pair of eyes","A military pursuit through an airborne pleasure palace ends with a fragile container in the hands of a musician."],
  ["surgery","What should be told?","A patient listens to a debriefing. The Minds must choose what may be passed on before the Gzilt depart."],
  ["crossing","After the countdown","Look past the moment of collective departure to a deserted terrace where one player can finish a piece of music."]
];

episodes(lw,"Prologue",[2],[
  ["storm","ear","Thunder or guns?","The wreck · Worosei beside Quilan",
    "Worosei tries to make the flashes and reports into a storm. Under the weight of a land destroyer Quilan knows the difference. He wants her to leave.",
    "The reader hears this argument through the one who can still get away. In the opening darkness even a comforting lie requires its teller to guess what made the light."],
]);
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
readings({
  snow:"The light reaching Aquime comes from inhabited land. Seeing across the ring helps to establish where the observers of the forthcoming display will stand.",
  morning:"Take one step back with Kabe. His walk takes him away from the interview, yet the prospect of the night to come can put the musician’s words back in his head.",
  prints:"Kabe the Homomdan walks on three feet. A visible difference between him and most of the local population gives him an idea about what Hub could deduce.",
  imagined:"For the moment one speaker supplies both sides of the conversation. Kabe imagines how much Hub could tell about a visitor just from the stride.",
  ring:"Kabe has a working terminal on his person. The other guest’s problem puts the difference between jewellery and a means of communication quite literally under his nose."
});
episodes(lw,"Quilan",[2],[
  ["huyler","witness","A revived admiral","Winter Storm · The briefing in the Soulkeeper",
    "Quilan has to explain the mission to Huyler although he remembers only the cover story. The admiral is to know the full plan while the major recovers it by degrees.",
    "Who briefs whom? The man who can walk about and answer questions must be able to pass an examination without giving away what his companion knows."],
]);
episodes(lw,"Yoleus",[2],[
  ["glyphs","eye","A hanging scholar","Airsphere · Uagen’s tablet and Interpreter 974 Praf",
    "Hanging from foliage on the vast body of Yoleus, Uagen works on a glyph and shows his tablet to 974 Praf, a member of the host creature’s gleaning troupe.",
    "The scholar has a live interpreter and a place to work within his subject. Make a note of his companion’s number. Another Praf will greet him in very different circumstances."],
]);
episodes(lw,"Chel",[2],[
  ["gifted","after","A prize speech","A Very Attractive System · Ziller’s early career and the embassy",
    "Ziller voluntarily drops two steps in caste, survives attempts on his life and turns a great musical honour into a public break with Chel. He spends the night at a Culture embassy.",
    "An audience gathered for an acceptance speech hears the composer repudiate its assumptions. The visit of an emissary to the exile carries the risk of another public scene."],
]);
episodes(lw,"Hospital",[2],[
  ["bereaved","ear","News of Worosei","Resistance Is Character-Forming · The loss of Winter Storm",
    "After his rescue Quilan looks forward to surprising his wife. Her twin brings the news of the loss of her ship. The attack has also destroyed the possibility of recovering her from storage.",
    "Hearing the news so late has given Quilan time to imagine himself through his wife’s eyes. In the memory that follows the man who brings it is the one in tears."],
]);
episodes(lw,"Youmier",[2],[
  ["oneway","witness","The return journey","The Seastacks of Youmier · Quilan stops in mid-stride",
    "A detail of the briefing returns to Quilan as he walks. There is to be no return. Huyler has known it all along and reminds him that they both agreed to the arrangement.",
    "The moment comes and goes too quickly for a companion on the walk to understand why he stopped. The conversation about dying takes place where nobody else can hear."],
]);
episodes(lw,"Soulhaven",[2],[
  ["puen","ear","Terms of service","A Defeat of Echoes · Before the Chelgrian-Puen",
    "Quilan tries to think his replies to the overwhelming voice in the recess. It wants to establish his willingness to die even though he still knows little of the mission.",
    "Here the apparent inequality between questioner and respondent is quite explicit. Even without the details of his assignment Quilan has to decide whether he accepts its cost."],
]);
episodes(lw,"The war",[2,3],[
  ["war","ear","Hub tells Ziller","Some Ways of Dying · The two warships at the Twin Novae",
    "The ships exchanged mind-states before the battle. One survived and incorporated the other. When Ziller asks which, Hub admits to having kept the answer secret for years.",
    "The intelligence telling the story possesses first-person memories on both sides of the loss. Even a direct question about its identity now requires some care."],
]);
episodes(lw,"The Bowl",[6],[
  ["seat","eye","A reserved seat","Expiring Light · Remotes follow Quilan to his curl-pad",
    "Ziller watches Quilan take his specially prepared seat. Looking around him on the same display, Kabe can pick out his own. The composer contemplates missing his own concert.",
    "The audience has begun to assemble. Knowing exactly where Quilan sits leaves the musician searching for a way to be present without meeting his visitor."],
]);
episodes(lw,"Concert",[4,6],[
  ["concert","after","Nova light","Expiring Light · The two musical lines and the light from Portisia",
    "Quilan hears the history of the war in the alternation of musical themes. Above the Bowl the light of Portisia reaches an audience assembled centuries after the explosion.",
    "Listen for the way the pieces add up. Quilan has time to notice the changing size of the orchestra and the sequence of antagonists before the light of the second nova arrives.","convergence"],
]);
episodes(lw,"Junce",[6],[
  ["safe","ear","A reply from Hub","Expiring Light · The exchange about the Displacements",
    "As Quilan tries to explain what he Displaced, the avatar tells him it has already been dealt with. He apologizes. Their exchange continues while the audience hears the music.",
    "The cover story involves the composer, who can see whether the visitor takes his seat. Only when the real assignment has failed do we hear from the intended target."],
  ["mate","witness","Two hands","Expiring Light · Quilan’s last question and Kabe’s view",
    "Quilan takes the avatar’s hands and wonders what became of Huyler. Kabe sees Junce blaze beside the fading light of Portisia. Beside him Quilan slumps to the floor.",
    "Both accounts turn on the light of one star. Read the part about the joined hands from inside Quilan and the account of his fall from the next seat.","convergence"],
]);
episodes(lw,"Yoleusenive",[6],[
  ["praf","after","Another Praf","Space, Time · The necklace and the Grand Cycle",
    "Uagen wakes on Yoleusenive. The interpreter, 8827 Praf, explains his reconstruction from information stored in a necklace. Nearly a revolution of the galaxy has passed.",
    "Uagen has to ask twice about time. What feels to him like a narrow escape has separated him even from the immense creature he once thought of as his home.","jump"],
]);
episodes(lw,"Youmier",[6],[
  ["swarm","eye","The flock divides","Closure · The balcony and the two fugitives",
    "A defensive drone receives an order to attack birds. What looks like a flock can turn into insects and then take a single Chelgrian shape. Visquile and Eweirl are both hunted down.",
    "Track a moving target by its behaviour as it crosses the seastacks. The assassin can change scale, divide and put itself together again. The weapons inside the victims remain."],
]);
episodes(lw,"Epilogue",[6],[
  ["pensions","witness","Two pensions","Huyler at the café",
    "Huyler, in a body again, admits the Culture persuaded him to change sides in storage. He has been told that Hub and Quilan went to their deaths without backups.",
    "The admiral can answer the question Quilan forgot to ask. He can give the history of his own allegiance at first hand. For the fate of his companions he must rely on others.","revelation"],
]);
event(ma,"display","eye","The display closes","Prologue","Prologue · Djan dismisses the drone display",[0],
  "Djan turns away from the image offered by the drone.");
event(ma,"road","eye","West by binoculars","Prologue","Prologue · The road seen from the ridge",[0],
  "Djan Seriy Anaplian looks through her father’s binoculars again. She can make out dust on the road to the west.");
event(ma,"sleep","witness","Xuss watches Djan","Prologue","Prologue · Breathing on the ridge",[0],
  "Djan lays the binoculars on the table and pulls her hat down. Turminder Xuss watches her breathing slow as she falls asleep.", "revelation");
readings({
  display:"The drone offers a picture on a scale appropriate to its own powers of observation. Djan can get rid of it simply by transferring her attention elsewhere.",
  road:"The instrument was her father’s. In the scene that follows King Hausk’s fate will become a question of who could see down into a room without being seen from below.",
  sleep:"At the moment when she shuts out the light, we can still keep watch. The movements of her body are sufficient for the drone to tell when she is asleep."
});
episodes(ma,"Ch. 1",[1],[
  ["reported","ear","A dead prince?","Above the wounded king · News from Cherien ridge",
    "From concealment Ferbin hears his father ask for news of him. Mertis tyl Loesp tells the king that his son has been blown to pieces. The supposed casualty dares make no sound.",
    "The prince nearly reveals himself when he hears of the victory. A story about his own death is already in circulation before he has a reason to let people believe in it."],
  ["murder","witness","Ferbin sees","Hausk on the broken door · The doctor steps back",
    "Ferbin sees tyl Loesp finish off the wounded Hausk and shoot the priest who tried to intervene. The conspirators leave the prince out of their reckoning.",
    "The king appeals to the men around him in vain. Ferbin could contradict the official story. At the very moment he might speak up, he finds he cannot move.","revelation"],
]);
episodes(ma,"Ch. 2",[1],[
  ["regency","ear","Until his birthday","Palace · Droffo’s news for Oramen",
    "Droffo brings dispatches to the younger prince. Oramen has to ask what they make him. Until his next birthday the government will be in the hands of tyl Loesp.",
    "Start the regency clock here. It tells Oramen when he can expect to rule and tells anyone who knows how his father died how long the killer has to consolidate his position."],
  ["carriage","eye","At the cortège","Palace · Oramen’s reply near Evingreath",
    "Oramen thanks tyl Loesp in public. At the close of his speech he thinks he sees a hint of alarm on the older man’s face. The light of the travel lanterns is uncertain.",
    "A reader who has watched the king die has every reason to believe the younger son’s fleeting impression. Oramen himself must allow for the lighting.","milestone","inferred"],
]);
episodes(ma,"Seltis",[1],[
  ["deserter","witness","The rumour","The scholar puts aside his glasses",
    "Seltis has heard that the supposedly dead Ferbin deserted his post. He points out how useful the allegation would be to an enemy who suspected the prince was still alive.",
    "A report of death and a rumour of cowardice can do different jobs. Having seen too much, Ferbin must now persuade other people to hear him out."],
]);
episodes(ma,"The Falls",[1],[
  ["cataract","eye","A child looks down","Djan’s first sight of the Falls of Hyeng-zhar",
    "Djan remembers picking out buildings in the water below the Falls. As a child she feared for their inhabitants. She had to be prised away from the view.",
    "The waterfall is itself an instrument of discovery. As the lip wears away, successive generations can see more of a city whose inhabitants are long gone.","jump"],
]);
episodes(ma,"Ferbin",[2],[
  ["flee","after","Off the Shellworld","Flight with Holse · Allbery on the appeal for help",
    "Ferbin and Holse seek help beyond Sursamen. Once they are out among the more powerful societies, a claim to the throne of one kingdom has very little force.",
    "Follow a prince and his servant across a boundary their titles do little to explain. On the return the servant will be the one with news to take into politics."],
]);
episodes(ma,"Oramen",[3],[
  ["towards","after","Towards the city","Sales on the Ninth Level · The army at Hyeng-zhar",
    "Oramen follows the army towards the exposed Nameless City. His arrival remains unmarked in this account of the march. The rail journey gives him a closer view.",
    "The road brings the regent’s ward within reach of the excavations. Save the question of what the engineers have actually found for the prince’s inspection."],
]);
episodes(ma,"Ninth",[1],[
  ["railcar","eye","The platform","Oramen and Poatas under the Falls",
    "From the rail car Oramen examines a platform that seems on the brink of being washed away. When he proposes going outside, Droffo has misgivings.",
    "A childhood memory of people in danger at the Falls has given way to a much more immediate problem. The young prince takes an active interest in seeing things for himself."],
]);
episodes(ma,"Reunion",[4],[
  ["sister","witness","The blue shift","Ferbin recognizes Djan Seriy",
    "He knows his sister at once after fifteen local years apart. The few steps between them bring his journey in search of someone who can act on his knowledge to an end.",
    "A family likeness can be more useful to a man appealing for help than a formal introduction. It remains to be seen how far his sister’s authority extends on their own world."],
  ["descent","ear","Four together","Djan’s plan over the central display",
    "Djan lays out a joint descent to the Surface. While the four try to get down through the levels, the ship can pursue a separate inquiry into the conduct of the Oct.",
    "Listen for the division of labour. Reaching home will demand local knowledge and personnel on the ground. A better instrument in orbit can search for missing ships."],
]);
episodes(ma,"The dig",[4],[
  ["stone","witness","Loss and longing","Leratiy and Poatas at the Sarcophagus",
    "The technicians bring Oramen evidence stranger than a scratch on stone. Several people near the object report the same feelings. Leratiy suggests an attempt to communicate.",
    "A shared sensation counts as a possible signal at the excavation. The people equipped to dig out the chamber still have no way of telling who might be addressing them.","milestone","inferred"],
  ["involucra","ear","An ancient voice","The voice asks permission to show Oramen more",
    "The speaker claims to belong to the Involucra and to be the last. Oramen has the presence of mind to ask what happens if the speaker is mistaken about its own identity.",
    "Take the introduction as a claim. The uncertainty extends to the intelligence making it, which would like to know why it was kept inside the object.","milestone","disputed"],
  ["garbled","ear","A broken warning","Oramen tries to reach Droffo",
    "Badly injured, Oramen tries to give instructions to destroy the chamber. A few sounds escape. To his attendant he seems to be asking for Droffo. Tyl Loesp is within hearing.",
    "The words survive for the reader inside the prince’s head. At the bedside the difference between calling for a friend and ordering a demolition has become almost impossible to hear."],
  ["silver","eye","From the wreckage","The hole through the plaza",
    "A silvery sphere rises intact through a great hole in the ruined city and drops its shields. The debris around it gives a measure of what it can survive.",
    "Once it clears the plaza, the scale of the threat changes. A contest over the succession on a single level has given way to a pursuit on which the entire structure depends."],
]);
episodes(ma,"The Core",[4],[
  ["surrender","ear","Someone must yield","Anaplian’s calculation behind the vane",
    "Anaplian proposes that two of them surrender in succession. The Iln machine might be sufficiently curious about the second to inspect the captive at close quarters.",
    "Djan counts on an enemy capable of looking closely. If the machine destroys every approaching target at a distance, there is no opportunity for the second half of the plan."],
  ["unarmed","eye","Ferbin rises","Above the protective vane",
    "Before Holse and Djan have finished speaking, Ferbin rises into view and throws away his weapon. The prince once rumoured to have deserted goes first.",
    "At the beginning he lived because nobody looked up. Here the success of his sister’s idea depends on the machine seeing the figure that has stood up in front of it."],
  ["reactor","witness","Near enough","Djan’s last view of the Iln machine",
    "In the machine’s grip Djan can barely see. She lets the containment of the antimatter reactor in her head fail. She knows she will never see the result.",
    "Stop where Djan’s view stops. The next evidence of what survives comes from quite another setting, a family reunion in the city.","milestone"],
]);
episodes(ma,"Epilogue",[4],[
  ["lease","after","A letter for Senble","Holse and Quike in the kitchen",
    "Quike produces a new lease. Holse, back with his family, announces a career in politics and explains that his companion is to keep him from becoming a demagogue.",
    "Life in the city has continued. An improbable politician has come home with expensive gifts and somebody to watch him."],
]);
event(sd,"first","ear","Jasken","First voice","Opening · Pursuit beside the painted canvas",[0],
  "Lededje can already tell who is speaking from beside the canvas. She recognizes Jasken first.");
event(sd,"second","ear","Veppers","Second voice","Opening · Second voice in the fly tower",[0],
  "She recognizes Veppers too. Both names are available to her before the two figures come into view.");
event(sd,"gantry","eye","The gantry","North wall","Opening · Line of sight from the canvas",[0],
  "Lededje sees the figures below and to her left on the north wall gantry.", "discovery");
event(sd,"lace","after","Neural lace","At death","Nussbaum on the transfer to a Culture ship",[1],
  "At death the lace sends her memories and personality to a Culture ship. Her first body stays behind.");
readings({
  first:"The man Lededje hears first will one day put a weapon in her hand. At this point what she needs from him is for him to look in the wrong place.",
  second:"Two men are looking for her. Recognizing the second voice gives Lededje a measure of how little safety a precarious hiding place can offer.",
  gantry:"Reconstruct the theatre from where she stands. The scenery affords a little cover, and at this height a glimpse of the gantry has to be taken looking down.",
  lace:"Follow the memories away from the theatre. A recipient able to give them a new setting will still have to ask for the name of the person to whom they belonged."
});
episodes(sd,"Recovery",[2],[
  ["sensia","ear","Asked her name","Sensia’s questions to a new arrival",
    "Lededje wants to know where her physical body is. Sensia admits she has never before had to ask for someone’s name in such circumstances. The arrival came with very little context.",
    "In the theatre Lededje could identify people on the strength of a few words. Her host has access to an entire personality and must still ask the most basic question."],
  ["skin","eye","A finer pattern","Lededje’s memory of her mother’s skin",
    "In her account of being born an Intagliate, Lededje recalls comparing the markings on her own skin with her mother’s. The greater area of the adult’s design disguises a difference of detail.",
    "The patterns that proclaim an inherited obligation in public can bear examination at a much finer scale. It will matter what a restored body does and does not carry on its surface.","jump"],
]);
episodes(sd,"Revention",[1,2],[
  ["home","witness","A new body","The decision to return · Nussbaum on Lededje’s recovery",
    "Given a body again, Lededje wants to go home. She has her own reasons for wanting to see Veppers. Her return is also of interest to people with a stake in the conflict over the Hells.",
    "The ship can supply the means of living safely far from the man who killed her. The danger of a second meeting will follow the woman’s choice of destination."],
]);
episodes(sd,"Quietus",[2],[
  ["yime","ear","Whose business?","Yime questions the ship about Special Circumstances",
    "Why should a death and a revention involve Quietus in a conflict with rivals of comparable power? Yime suspects an interest on the part of Special Circumstances and asks directly.",
    "A visitor’s reasons for going to Sichult may be perfectly plain. The reasons another organization might want to send somebody after her are much harder for its own agent to discern."],
]);
episodes(sd,"Hell",[2],[
  ["charred","eye","A partly burnt page","The Superior’s book of her life",
    "Chayeleze has kept writing after exhausting what she can remember of life outside. Now Superior, she can barely believe there was a time before this. Even the script grows larger as her eyes fail.",
    "The record began with the possibility of preserving a self through punishment. It outlasts her ability to recognize in its pages the person she was when she first entered the Hell."],
]);
episodes(sd,"Wreck",[2],[
  ["doll","witness","A child’s toy","Yime trapped against a wall",
    "A doll clambers over Yime’s face and tells her she is trapped. The other remotes are too large, damaged or busy. A toy retained from a visit by children can still reach her.",
    "Even a ship that knows exactly where to look may need small hands to reach its passenger. Here an old decision against recycling a plaything gives a damaged intelligence a voice."],
]);
episodes(sd,"The Disk",[2],[
  ["fleetnews","ear","A smiling avatar","Demeisen and Lededje at the module screen",
    "Demeisen is delighted by news that a fleet is being built in the Tsungarial Disk. Lededje wants to know why he should be smiling at the prospect of disaster.",
    "The avatar can share information without communicating quite why it excites him. The passenger who hoped to settle a private score finds her transport has an appetite for battle."],
  ["quar","witness","A hidden fleet","Quar receives orders near the contact facility",
    "Quar learns that a second fleet has been kept from him. The plan is to attack the Culture ship in a way that will make another party appear responsible.",
    "One scheme to conceal responsibility concerns the attack on a ship. Keep it separate from the question of who wants the installations on Sichult destroyed."],
]);
episodes(sd,"Espersium",[2],[
  ["substrate","ear","A list of targets","Veppers describes the trackways to Bettlescroy",
    "Veppers says the growths underneath his trackways are processors. What looks like giant fungus runs a large share of the known Hells. He wants Bettlescroy to attack his own estate.",
    "Follow the direction of the order. The property owner can identify the biological computing material for the admiral precisely because he has been making money from it.","revelation"],
  ["costs","after","Who gets out?","Bettlescroy asks about people on the estate",
    "Veppers calculates how many people he can move to safety. An extensive evacuation might give away his foreknowledge. Damage to house and grounds will help him pass for a victim.",
    "The economic calculation includes a replacement cost for the house and a supply of people to hire. His apparent weakness as a target is part of what makes the bargain attractive."],
]);
episodes(sd,"Hell",[3],[
  ["pod","eye","Transparent walls","Chayeleze reaches out in the pod",
    "Chayeleze can see across a surface she cannot touch. For someone who has spent so long inflicting and suffering punishment, this feels like a chance to die peacefully.",
    "The change of surroundings supplies very little information about what has happened to the equipment running her world. Only a later account can establish what became of her."],
]);
episodes(sd,"Sichult",[3],[
  ["weapon","witness","From Jasken","The handover aboard the flier",
    "Jasken warns Lededje how hard Veppers will be to kill. He offers her a gun, holding it by the barrel. Their hands miss each other as she takes it.",
    "The first voice in the fly tower has become the source of an unexpected gift. Her first question about the gun concerns whether it will work at all."],
  ["maze","eye","Through the water","The crashed flier and the burning tree",
    "Veppers heads for the battleships in the water maze in search of a weapon. A falling tree drives him across the islands. Lededje sees the fall and follows him into the water.",
    "The estate owner knows the channels. For a while Lededje needs only to watch the light from the burning grounds to pick him out against it."],
  ["frozen","witness","A stuck trigger","The knife and the gun at the reeds",
    "Veppers gets possession of the gun but cannot pull the trigger. In trying to draw another knife he finds the rest of his body has ceased to obey him too.",
    "Return to the question Lededje asked when she took the weapon. What appears to be a fault in the gun will need explaining in terms of something much closer to the man holding it."],
  ["wires","eye","A spiral of wire","Death of Veppers · The tattoo comes away",
    "The wires tighten around Veppers and kill him. At a gesture from Demeisen the pattern rises free of the body and winds itself around the avatar.",
    "The design that once made Lededje’s inherited status visible has acquired a counterpart capable of making decisions. Watch it return to the custody of a ship.","revelation"],
  ["transfer","ear","In Huen’s office","Demeisen explains the earlier transfer",
    "Demeisen tells Lededje that the device crossed to Veppers when she tried to strangle him in the ambassador’s office. It had travelled with him ever since.",
    "The explanation sends us back to a moment of contact. The separation of pursuer and pursued on the estate was never quite what it seemed.","jump"],
]);
episodes(sd,"Afterwards",[3],[
  ["residue","after","Under the trackways","Dramatis personae · Chayeleze Hifornsdaughter and Prin",
    "Chayeleze is recovered from dormant remains under the trackways. Prin visits during her convalescence and again much later. She elects to stay in the Virtual.",
    "The performer of apparently endless duties in Hell has survived the campaign against the machinery. After gaining the possibility of leaving, she finds a role for herself within the Virtual."],
  ["full","after","A Culture name","Dramatis personae · Lededje’s entry",
    "Lededje takes a full Culture name. She never goes back to Sichult again, and even an attempt by Jasken to get in touch fails to bring about another meeting.",
    "A report on the rest of her life supplies a limit to the story of her return. The name she gives herself now retains the name of the estate she has left behind."],
]);
episodes(sd,"Epilogue",[3],[
  ["table","ear","A table is ready","Vatueil watches the sun go down",
    "Vatueil remembers taking the anti-Hell side as a planted agent and then changing his mind. A member of the restaurant staff addresses the revented soldier as Mr Zakalwe.",
    "One last identification comes by ear. The narrator has already warned that even the name the man prefers to think of as his original was borrowed.","revelation"],
]);
lw.sections=[
  ["storm",lw.route,"Follow the distinction between what the characters hear and what they want someone else to believe about the sound."],
  ["huyler","Selective recall","The revived admiral has been promised the full story. A succession of returns to Quilan’s past lets us see what the arrangement costs him."],
  ["war","Music for two","Pair two warships, two themes in a score and the two people who join hands while the audience waits for a star."],
  ["praf","Who can be brought back?","A necklace, weapons in a body and a conversation over coffee give three answers to the question of survival."]
];
ma.sections=[
  ["display",ma.route,"Move from the sightline of a daughter to the hiding place of a son. Only one child of the king has seen his murder."],
  ["regency","The heirs of Hausk","The surviving princes have different versions of the death. A childhood view of the waterfall anticipates the path of the younger brother."],
  ["towards","A divided household","A railway carries one brother close to the discoveries beneath the Falls. Another brother finds a sister who will accompany him home."],
  ["stone","What is inside?","Follow the change in the object at the excavation from a source of common feeling to a presence capable of speech."],
  ["surrender","What the machine sees","A plan to make an enemy look more closely leaves Holse with a possible future in government."]
];
sd.sections=[
  ["first",sd.route,"Start at the height of the scenery, then follow the escape of a woman who cannot leave the theatre alive."],
  ["home","A matter for Quietus","One reconstructed life attracts the attention of an agent responsible for the dead. Another life in a Hell becomes harder to reconstruct with every passing year."],
  ["fleetnews","Who gives the orders?","Read two conversations about attacks alongside a moment in the life of someone whose world depends on the outcome."],
  ["weapon","At the water maze","The gun changes hands twice. A much less conspicuous weapon has already changed bodies before the chase even begins."],
  ["residue","Names to keep","Compare what the closing register says about Chayeleze and Lededje with the name spoken on the terrace in the Epilogue."]
];

const unique = values => [...new Set(values)];
function set(id, suffix, volumes) {
  // Limit references to the selection and preserve their relative order.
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
      ...(to==="lie" && {curve:-116}),
      ...(to==="veto" && {curve:-4}),
      ...(to==="sunlight" && {curve:14}),
      refs:unique([...a.refs,...b.refs]),locator:a.locator + " · " + b.locator};
  });
  // A route spans consecutive passages within a volume. Visits use the
  // book-local references, whereas events index the combined source list.
  function itineraries(v) {
    assert.equal(v.sections[0][0],v.scenes[0].id);
    return v.sections.map(([first,name,note],i)=>{
      const start=v.scenes.findIndex(e=>e.id===first);
      const next=v.sections[i+1];
      const end=next?v.scenes.findIndex(e=>e.id===next[0]):v.scenes.length;
      assert(start>=0 && end-start>=3,first);
      const visits=v.scenes.slice(start,end).map(e=>{
        const {aside}=scenes.get(e.id);
        assert(aside,e.id);
        return {id:first+"/"+e.id,place:e.name,label:e.name,locator:e.locator,note:aside,refs:e.refs};
      });
      return {name,stops:visits.map(t=>t.place),note,refs:unique(visits.flatMap(t=>t.refs)),visits};
    });
  }
  return {...shared, id:id+"-timeline", name, note, books:books(itineraries), geography:{

    chart:"timeline", archetype:"chronicle", cartouche:[700,40], calendar:"Passages in reading order",
    chronology:{ basis:note, uncertainty, refs:unique(events.flatMap(e=>e.refs)) },
    scale:{unit:"passage",xLeft:168,xRight:1340,breakGap:28,segments},
    tracks,events,eras,axis:{ticks},links,
    annotations:notes[id].map(([x,y,width,title,text])=>({at:[x,y],width,title,text}))
  }};
}

const notes = {
  culture: [
    [165,683,175,"A prisoner comes back","Balveda joins the search under a disguise. By the evacuation at Schar’s World she is the one who can help Horza."],
    [855,175,323,"Ash on Chiark","The fire reaches the last game. A little of Echronedal makes the journey home in Gurgeh’s pocket."],
    [926,687,209,"The price of play","Gurgeh wants a favour for Mawhrin-Skel. The drone beside him abroad already knows the terms."]
  ],
  "culture-names": [
    [229,666,304,"Two boys in one household","The boy who grows up to send the chair is different from the boy whose name the operative uses."],
    [810,172,171,"In the dark","Knowing the way around the study gives Oelph no way to read the book on this visit."],
    [1168,190,169,"The second child","The two readings of Lavishia differ over Vosill. Neither proves kinship."]
  ],
  "culture-signals":[
    [476,176,163,"An address survives","Signals three to five keep the same names even as the danger turns into an all-clear."],
    [391,681,203,"Who can tell?","The correspondents can read what was sent. Neither can inspect the other Mind."],
    [793,165,178,"The second loss","The planet is already gone. The visitor can still answer a challenge at its remnant."]
  ],
  "culture-senses":[
    [181,164,187,"A voice on the barge","Hub speaks to Kabe on Soliton. At the canal the answer comes from Kabe alone."],
    [623,165,174,"A change of view","The binoculars come to rest on the table. Xuss watches Djan’s breathing slow."],
    [1015,165,184,"Out of sight","Lededje has named both men before she can see down to the gantry."]
  ]
};
const series = [
  timeline(journeys,"Who arranges the trip?",[
    ["carrier","What survives","A Mind and a trace"],
    ["mission","The task","Orders and play"],
    ["escort","Companions","Who brings whom"]
  ],{build:"Prologue",orders:"Sorpen",alert:"Vavatch",four:"Stations",rescue:"Snow",forecast:"Opening",bargain:"Terms",court:"Eä",final:"Fire",teller:"Home"},[
    ["build","escape","causal","One Mind","The Mind built into this short-lived ship survives its destruction."],
    ["ramp","island","causal","Cast ashore","Mipp gets clear of the wreck but the fall of the shuttle leaves Horza on the island."],
    ["double","exposed","divergence","A name betrayed","Balveda tells the crew whose body lies behind Kraiklyn’s face."],
    ["engine","crash","causal","A train from six","Quayanorl starts the train that will smash into the one Wubslin is trying to move."],
    ["station","rescue","convergence","Two evacuees","By the time Balveda gets them out, the searcher needs help too."],
    ["forecast","final","foreshadow","The distant game","The last board makes good the narrator’s opening promise."],
    ["web","record","causal","The threat","Once Gurgeh accepts the whispered information, the drone has proof of his conduct."],
    ["bermoiya","liner","causal","The fourth round","The victory sends Gurgeh on to the Fire Planet."],
    ["shot","field","convergence","A survivor","The supposedly harmless escort keeps Gurgeh alive through the fire."],
    ["plaque","teller","convergence","Two names","The casing on the wall could have told Gurgeh what his escort at last tells the reader."]
  ],"Follow the Mind out of the prologue to Balveda’s rescue, then begin again with Gurgeh’s game. The voice at the end of his journey changes the meaning of his terms at home.",
  "The two novels have separate clocks. Spaces count selected passages. The appendix looks back on the rescue. The drone admits reconstructing private thoughts."),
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
  "The childhood scenes belong to the receding thread. Keep the two lives distinct even when the owner of a memory is uncertain. The last two readings of Lavishia are alternatives with no chronological priority."),
  timeline(signals,"Before the answer",[
    ["voice","Speakers","Hails and replies"],
    ["access","Access","Who sees what"],
    ["claim","Claims","What it may mean"]
  ],{file:"119",clear:"All clear",seized:"Elench",store:"Pittance",partners:"Lovers",offer:"Contact",endname:"Report",planet:"Ablate",search:"Search",cube:"Cube",cylinder:"Eyes",debate:"Vote",sonata:"Xown"},[
    ["file","broadcast","retrograde","Earlier signals","The covering file takes the reader back to the first of five earlier signals."],
    ["anomaly","clear","divergence","Retracted","The address pair remains in place when the alarm is withdrawn."],
    ["clear","subverted","divergence","Taken over?","Grey Area suspects a changed allegiance.","disputed"],
    ["clear","lie","divergence","Intact?","Honest Mistake relays a rival explanation.","disputed"],
    ["unlock","sixth","causal","Access","The clearance opens an additional record for Ulver."],
    ["partners","wound","retrograde","Byr’s explanation","The older history of the relationship includes an account invented for Contact."],
    ["offer","reverse","convergence","A retreat","The rush of the front slackens as a copy of the Mind goes forward."],
    ["meeting","planet","retrograde","Two millennia","The description returns to the loss of the planet before resuming the meeting."],
    ["scan","confession","causal","A possible reading","The envoy draws a conclusion only after the scan.","inferred"],
    ["loss","search","causal","The inquiry","News that the envoy’s mission has failed gives the general a reason to question QiRia."],
    ["cube","eyes","convergence","A different store","Cossont tells the voice in the cube where its original may have stored the memories they need."],
    ["gantries","cylinder","causal","Directions","Berdle directs Cossont up the steps towards the container."],
    ["experiment","veto","retrograde","At the debriefing","The account goes back to negotiations over the founding of the Culture."]
  ],"Begin with file 119. The five earlier signals appear inside it. At Ablate the ships meet before the narrator looks back two millennia to the planet’s destruction.",
  "Read the jumps as turns in the telling. The Elench scene has its own clock. The order of the two novels gives no interval between their events."),
  timeline(senses,"When the watcher changes",[
    ["eye","Sight","What comes into view"],
    ["ear","Voices","Heard or imagined"],
    ["witness","Observers","Who knows"],
    ["after","Afterwards","Later accounts"]
  ],{snow:"Canal",huyler:"Huyler",concert:"Concert",display:"Ridge",regency:"Regency",stone:"The dig",surrender:"Core",first:"Fly tower",yime:"Quietus",substrate:"Estate",transfer:"Tattoo"},[
    ["snow","morning","retrograde","That morning","At the canal Kabe remembers the earlier interview."],
    ["prints","imagined","causal","In Kabe’s mind","The visible tracks inspire an imaginary answer.","inferred"],
    ["safe","mate","convergence","One last duet","The avatar can join Quilan after neutralizing the threat to the Orbital."],
    ["road","sleep","divergence","Eyes on Djan","The view along the road gives way to the drone’s watch over Djan."],
    ["murder","deserter","divergence","A smear against Ferbin","Seltis explains the danger of a new story about the prince who saw Hausk die.","inferred"],
    ["stone","involucra","convergence","A reply","The feelings the technicians report give way to a voice offering an account of itself."],
    ["surrender","unarmed","causal","The first volunteer","Ferbin acts on his sister’s proposal before they can decide who will go first."],
    ["first","gantry","convergence","Two voices first","Lededje knows the voices before she can see their owners."],
    ["lace","sensia","causal","No introduction","The lace delivers the memories. Sensia still needs a name."],
    ["substrate","costs","causal","The price","Bettlescroy’s question about the targets makes Veppers explain why the attack must seem to come as a surprise."],
    ["wires","transfer","retrograde","The transfer","Demeisen goes back to the meeting in Huen’s office to explain the death at the water maze."]
  ],"Listen with Kabe for the difference between an imagined and a spoken answer. Change observers with the children of Hausk. Follow the changes of body behind each new identification on Sichult.",
  "Each novel begins again. The concert coincides with arriving light. Ferbin and Oramen follow separate paths through the Shellworld. Their passages do not establish a shared timetable.")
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
  // Worlds sit on the broad arcs. The smaller points pull apart scenes
  // on one ship, Orbital or planet so that a visit can name its witness.
  const points = {
    maker:["Factory craft",114,157,0,29], burst:["The exploding ship",418,104,0,-27],
    sun:["Yellow dwarf",1056,192], schar:["Schar’s World",1240,192,0,-65],
    sorpen:["Sorpen",95,355,0,47], hand:["Hand of God 137",224,291,0,-26],
    cat:["Clear Air Turbulence",361,344,0,29], marjoin:["Marjoin",495,247,0,-40],
    vavatch:["Vavatch",687,278,0,-42], mega:["Olmedreca",530,390,0,25],
    beach:["Eaters’ island",598,476,0,26], port:["Evanauth",762,448,0,26],
    bay:["Smallbay 27492",862,343,0,26],
    four:["Station 4",1303,358,-26,-27], five:["Station 5",1319,450,-33,25],
    six:["Station 6",1190,503,0,23], seven:["Station 7",1064,468,0,25],
    room:["Control room",1008,391,0,-23], snow:["Snowfield",1143,338,0,-22],
    hold:["The hold",1156,413,0,24], refit:["No More Mr Nice Guy",741,121,0,25],
    chiark:["Chiark",120,717,0,-44], ikroh:["Ikroh",184,842,0,25],
    warship:["Limiting Factor",332,645,0,-28], park:["Little Rascal",481,730,0,27],
    ea:["Eä",651,666,0,-53], city:["Groasnachek",742,773,0,28],
    hall:["Games hall",900,772,0,28], liner:["Imperial liner",914,638,0,-28],
    fire:["Echronedal",1159,677,0,-65], castle:["Castle Klaff",1273,753,0,25],
    balcony:["The balcony",1155,826,0,25], return:["So Much For Subtlety",516,871,0,25]
  };
  const anchors = Object.fromEntries(Object.entries(points).map(([id,[,x,y]])=>[id,[x,y]]));
  const town = k=>points[k][0];
  const settlements = Object.fromEntries(Object.entries(points).filter(([id])=>id!=="sun")
    .map(([id,[name,,,dx,dy]])=>[name,{at:anchors[id],offset:[dx,dy],
      major:["schar","sorpen","ea","marjoin","chiark","fire","vavatch","maker","burst"].includes(id)}]));
  const sky = (k,r,tint,kind="terrestrial")=>({at:anchors[k],name:town(k),r,kind,tint});
  const geography = {
    chart:"stars",allEstimated:true,scale:{label:"Separate voyages · enlarged local paths"},core:anchors.sun,lanes:[],
    arms:[[[10,284],[171,193],[311,175],[495,102],[572,10]],
      [[1230,20],[1317,175],[1322,322],[1221,444],[1096,524]]],
    bodies:[sky("sun",33,"#f8bf35","star"),sky("schar",48,"#618eae"),
      sky("sorpen",28,"#a37153"),sky("marjoin",21,"#7f9855"),sky("ea",34,"#56a7a6"),sky("fire",46,"#dd643a")],
    orbits:[...[57,102,141,184].map((rx,i)=>({center:anchors.sun,rx,ry:Math.round(rx*.6),name:"Orbit "+(i+1)})),
      ...["chiark","vavatch"].flatMap(k=>[0,5].map(d=>({center:anchors[k],rx:62+d,ry:20+d,angle:-16,kind:"zone"})))]
  };
  const titles = {
    "Consider Phlebas":[532,41,0,21,"polity"],
    "Sullen Gulf":[785,65,0,17,"nebula"],
    "Fourth from a yellow sun":[1074,49,0,16,"region"],
    "Kraiklyn’s raids":[329,214,0,16,"region"],
    "Command System":[1090,555,0,16,"region"],
    "The Player of Games":[199,560,0,21,"polity"],
    "Small Magellanic Cloud":[783,555,0,17,"nebula"],
    "Home with the ash":[831,857,0,18,"region"]
  };
  const passages=[];
  function leg(a,b,via,mode="starship") {
    const path={from:town(a),to:town(b),directed:true};
    if (typeof via==="string") passages.push({...path,break:via});
    else {
      passages.push({...path,via,mode});
      if (!["chiark-ea","ea-fire","vavatch-schar","fire-chiark"].includes(a+"-"+b)) geography.lanes.push({kind:mode==="starship"?"hyperlane":"corridor",
        name:a==="hand"?"The pirate rescue":town(a)+" to "+town(b),points:[anchors[a],...via,anchors[b]]});
    }
  }
  leg("maker","burst",[[216,122],[328,132]]);
  leg("burst","schar",[[543,133],[744,182],[931,172],[1130,134]]);
  leg("sorpen","hand",[[149,301]]);
  leg("hand","cat",[[306,302]]);
  leg("cat","vavatch","Horza’s itinerary compresses the raid on Marjoin. Open Kraiklyn’s company for both targets.");
  leg("vavatch","schar",[[779,230],[922,266],[1115,267]]);
  leg("cat","marjoin",[[413,279]]);
  leg("marjoin","vavatch",[[609,222]]);
  leg("vavatch","mega",[[593,341]],"air");
  leg("mega","beach",[[543,437]],"air");
  leg("beach","port",[[689,485]],"air");
  leg("port","bay",[[833,414]],"land");
  leg("bay","schar",[[960,308],[1124,295]]);
  leg("schar","four",[[1309,275]],"land");
  leg("four","five",[[1324,406]],"land");
  leg("five","six",[[1253,493]],"land");
  leg("six","seven",[[1116,507]],"land");
  leg("seven","room",[[1019,437]],"land");
  leg("room","snow",[[1064,355]],"land");
  leg("snow","hold",[[1137,380]],"land");
  leg("schar","refit","The history reports the rendezvous and the later refit without a flight plan.");
  leg("schar","seven","The fugitive enters the tunnels by warp. Its path to the hiding place is unspecified.");
  leg("seven","snow",[[1096,390]],"land");
  leg("snow","schar","Balveda first takes the stretcher to the ship. Her next trip for the Mind is confirmed only in retrospect.");
  leg("chiark","ea",[[263,679],[405,698],[561,631]]);
  leg("ea","fire",[[808,691],[992,662]]);
  leg("fire","chiark",[[1051,818],[740,902],[388,910]]);
  leg("chiark","warship",[[206,666]]);
  leg("warship","park",[[417,659]]);
  leg("park","ea",[[578,728]]);
  leg("ea","city",[[673,732]],"air");
  leg("city","hall",[[808,751]],"land");
  leg("hall","city",[[813,815]],"land");
  leg("city","liner",[[844,715]]);
  leg("liner","fire",[[1033,624]]);
  leg("fire","castle",[[1235,686]],"air");
  leg("castle","balcony",[[1222,815]],"land");
  leg("balcony","fire",[[1113,752]],"air");
  leg("fire","warship",[[1024,719],[909,701],[749,614],[528,579]]);
  leg("warship","return",[[331,769],[407,834]]);
  leg("return","chiark",[[304,865],[224,804]]);
  leg("chiark","ikroh",[[131,784]],"air");

  function voyage(id,name,note,rows) {
    const visits=rows.map(([place,key,label,text,saved,board])=>{
      const {e}=scenes.get(key);
      const links=[{label:e.name,hash:"#culture-timeline?event="+key}];
      if (board) links.unshift({label:e.name,hash:"#culture-companions?item="+key});
      return {id:id+"/"+(saved||key),place:town(place),label:label||e.name,
        locator:key==="bargain"?"Opening paragraph and "+e.locator:e.locator,refs:key==="bargain"?[0,...e.refs]:e.refs,note:text||e.note,links};
    });
    return {name,note,major:true,stops:visits.map(t=>t.place),refs:unique(visits.flatMap(t=>t.refs)),visits};
  }
  const mind = voyage("mind","The Mind","A flight so short that its final transmission doubles as a signal of where to look for the survivor.",[
    ["maker","build","One Mind",null,"maker",true],
    ["burst","burst","The ambush"],
    ["schar","escape","A cold refuge",null,"schar",true]
  ]);
  const horza = voyage("horza","Horza","Two rescues interrupt the mission. Balveda, once a prisoner on the Idiran light cruiser, brings out the man sent for the Mind.",[
    ["sorpen","cell","Two agents",null,"sorpen"],
    ["hand","orders","The assignment",null,"orders",true],
    ["cat","pickup","A pirate crew",null,"cat"],
    ["vavatch","recruit","A disguised recruit",null,"vavatch"],
    ["schar","rescue","Two evacuees",null,"schar",true]
  ]);
  const company = voyage("company","Kraiklyn’s company","Follow Horza from the cruiser through the two raids. The company can replace an individual lost in action much more easily than a shuttle.",[
    ["hand","jettison","A suit for a lifeboat"],
    ["cat","pickup","A berth at a price","Kraiklyn decides who gets to stay in his ship. Winning a fight gives Horza a berth. The cost to the existing crew introduces him to its rules of survival."],
    ["marjoin","temple","The temple raid"],["vavatch","alert"],["mega","ramp"]
  ]);
  const changeling = voyage("changer","The captain’s ring","A damaged shuttle, a stolen one and a descent through the port permit the Changer to replace the captain. A crew member hears a discrepancy.",[
    ["mega","ramp","On the lip of the ramp","Mipp can get the shuttle above the wreck. He can even give Horza time to climb in. Neither success guarantees they can stay airborne long enough to reach the city."],
    ["beach","island"],["port","damage"],["bay","double"],["schar","base"]
  ]);
  const descent = voyage("descent","The company underground","Nine stations were built to keep the ruling party moving in wartime. The search takes in four of them, linked here in encounter order.",[
    ["schar","base","Former quarters","The mountain base marks a change of vehicle and a change of atmosphere. The mercenaries will have to carry their own air down into the inert gas of the tunnels."],
    ["four","four"],["five","five"],["six","six"],["seven","station"],["room","name"]
  ]);
  const balveda = voyage("balveda","Balveda’s stretcher","Track a rescue underground, the passage up through the service tubes and the first crossing of the snow. The second evacuation is still pending when the chapter closes.",[
    ["six","engine","The other train"],["seven","crash"],["room","drone"],
    ["snow","rescue","A stretcher of plastic","Using material salvaged from the wreck, Balveda makes a stretcher that the floating drone can support. The freight capsule saves time on the long underground stage."],
    ["hold","kit"]
  ]);
  const fugitive = voyage("memory","What the Mind forgets","The history at the back of the novel corrects any expectation that the survivor can describe the journey. Memory resumes on a different ship.",[
    ["schar","hide"],["seven","crash","Out of its hiding place","The drone can watch the collision from the ceiling. The Mind, struck on its way out, lies at the edge of the platform. Two machines have very different views of the wreck."],
    ["snow","rescue","At the tunnel mouth","Balveda has to trust a ring, a suit and the drone’s electronics to get past the ship’s automatic defences. She cannot take everything across at once."],
    ["schar","repair","A departure reconstructed","She goes for medical supplies before fetching the Mind. The chapter ends with the Changer dead. The later history puts Balveda in charge of the departing ship and credits her with the rescue.","departure"],
    ["refit","repair"]
  ]);
  const gurgeh = voyage("gurgeh","Gurgeh","Three principal destinations. Open the shorter journeys to separate the GSVs on the two crossings and the liner that belongs to the Emperor’s party.",[
    ["chiark","bargain","The price of travel","The opening promises a journey worth the telling. On Chiark Gurgeh asks for Mawhrin-Skel’s return to service before he will undertake it.","terms",true],
    ["ea","court","At court","The name Azad belongs to an empire and to the game by which it awards positions. On Eä even the descent to the capital comes with a lesson from Flere-Imsaho.","ea"],
    ["fire","final","The final game",null,"klaff",true],
    ["chiark","teller","After the journey","Gurgeh finds ash in his pocket at home. Only after that scene does the narrator disclose the connection between the companion in the Empire and the drone whose fate concerned him on Chiark.","return",true]
  ]);
  const outbound = voyage("outbound","An apprenticeship in transit","Limiting Factor can fit in a Mainbay. The drone that takes up its duties there could fit in Gurgeh’s hands.",[
    ["chiark","clouds"],["warship","depart"],["park","rascal"],["ea","court"],["city","night"]
  ]);
  const contestant = voyage("contest","Admission to the final","A shuttleport frames the stay in Groasnachek. Between visits to it, the player discovers the range of penalties attached to games and wagers.",[
    ["ea","court","An imperial escort","Officers from the two escort vessels ride aboard Limiting Factor on the slow approach. The Culture ship has to offer a plausible performance of technological inferiority."],
    ["city","bracelet"],["hall","bermoiya"],["city","liner",null,null,"shuttleport"],["liner","klaff","A fleet on the move","The imperial court travels in company. The appointed season matters enough that the surviving players must cross space to be at one particular fortress on time."],
    ["fire","hunt"]
  ]);
  const escort = voyage("escort","Flere-Imsaho on duty","Gurgeh thinks he has secured an inoffensive escort. Look again at the library drone’s conduct after the fire.",[
    ["park","flere"],["ea","court","The library in use","Whatever else the drone can do, it can answer questions. It identifies the prison beneath the module and explains how the place where a prisoner enters reflects the offence."],
    ["city","tent"],["liner","liner","Two passengers","Both passengers must leave their familiar module behind. The little drone anticipates surveillance during the voyage and at the castle."],
    ["fire","klaff"],["castle","shot"],["balcony","field"]
  ]);
  const home = voyage("home","The passage back","The Emperor’s survivors stay on the Fire Planet. A module lifts two visitors out of Klaff, then comes back for other machines and equipment.",[
    ["castle","shot","End of play","The position on the Board of Becoming has ceased to matter. Through the wreck of a room full of people the fire itself is now coming towards the player."],
    ["balcony","field","A shield against the fire","Gurgeh wakes among the ashes with his little Orbital bracelet still keeping time. Flere-Imsaho has kept him alive and unconscious until a module can come for them."],
    ["fire","field","The pickup","The ship passes overhead while braking and turning. The drone prefers a later flight from the balcony to the hazards of immediate displacement.","module"],
    ["warship","sleepers","Ten days to reconsider","Gurgeh wants to sleep on the way home. The ship gives him time to think. He plays no games and has almost nothing to say.","wait"],
    ["return","sleepers"],["chiark","plaque"],["ikroh","ash"]
  ]);
  return {...shared,id:"culture",name:"Two voyages under orders",anchors,geography,places:{settlements,titles},passages,
    note:"Above, follow a Mind to the fourth orbit and the company to the rail line below the ice. Below, compare the ships on Gurgeh’s outward and homeward journeys. Open a visit to read its place in the story. Small points enlarge local episodes, including two views of Klaff. Planets, colours, bearings and travel curves are schematic. The tilted rings stand for Orbitals. Gaps leave unreported transfers open.",
    books:books(v=>v===ph?[mind,horza,company,changeling,descent,balveda,fugitive]:[gurgeh,outbound,contestant,escort,home])};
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
  link("orders","escape","The assignment","Xoralundra gives Horza a target, the Mind already in hiding.","blue","dotted",2.8);
  title(1124,88,"Schar’s World");
  label(1124,128,"Two to bring out",31,"title","red");
  card("rescue",1196,376,248,"Balveda","Gets both out of the station","red",40,"box",110);
  link("escape","rescue","The damaged Mind","The appendix confirms Balveda’s rescue of the Mind left at the entrance.","red","solid",6,[[925,311],[1014,376]]);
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
  link("bargain","teller","The price of play","The escort helped shape the terms of travel. The drone can document the cheating. How much of the temptation was arranged in advance?","red","solid",4,[[420,576],[887,576]]);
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
  label(883,903,"Dotted lines show possible matches.",19,"caption","violet");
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

  // Keep the page references of the eleven independently quoted passages.
  // The intervening scenes use the translator’s section headings instead.
  const quotations=v.scenes, quotationLimit=v.limits;
  v.scenes=[];
  const section=(number,title,rows)=>{
    const ref=v.sources.push(printed(v.title,1989,"title novella, "+number+", "+title))-1;
    for (const [id,track,name,locus,note,aside,kind,certainty] of rows) {
      if (id.startsWith("@")) {
        const item=scenes.get(id.slice(1));
        v.scenes.push(item.e);
        item.aside=track;
      } else episodes(v,number,[ref],[[id,track,name,locus,note,aside,kind,certainty]],locus.startsWith("§") ? "Title novella" : "Title novella · "+number);
    }
  };
  section("§1","Excuses and Accusations",[
    ["petrain","sma","A late reply","Letter to Mr Petrain",
      "A scholar has waited a long time for this account. Sma explains how she consulted her notes, her memory and her bank before answering him.",
      "The letter comes from an older Sma living far from Earth. Her occasional work and a recent absence help explain the delay. Her distance from the events is greater still."],
    ["reconstruct","ship","Conversation rebuilt","The convention against full recording",
      "Sma says she did not keep a full record of her companions. In general she has had to reconstruct conversations. A drone translates what follows.",
      "Take that admission into the alley. The fact that Sma can reproduce extensive arguments elsewhere makes her decision to leave one sentence inaudible all the more striking."],
  ]);
  section("§2.1","Well I Was in the Neighbourhood",[
    ["arrival","ship","Radio in reverse","Arbitrary on the approach to Earth",
      "The ship turns and slows, travelling through radio transmissions towards their source. By spring 1977 it has spent much of the preceding half year above Earth.",
      "The exchange opens on a peculiar piece of fieldwork. The ship can start studying its subjects before reaching them, by listening in on the history they are broadcasting into space."],
    ["archive","ship","A planet copied","The first months in orbit",
      "Arbitrary gathers information from local records on a scale no visitor can match. Only a minute selection reaches the minds of the people going down.",
      "An archive does little to settle which incident deserves attention. Sma will find herself unexpectedly detained by one monument in a city full of buildings the ship can reproduce."],
    ["museums","sma","Winter in London","January and February · The museum stores",
      "Sma walks through exhibits the ship already knows in exquisite detail. Things packed away and inaccessible to visitors make the difference between her collection and the ship’s.",
      "The mission still needs someone to walk in from the street. The limitations of being a visitor include having to accept somebody else’s selection of what deserves public display."],
    ["west","sma","Time off","Atlantic coast and Scottish islands",
      "Pressed to see and do more, Sma takes holidays in Ireland and Scotland. In March her instructions for Germany include time just to wander.",
      "The pace of observation has become a burden even to a traveller impatient for contact. The ship has to allow room for the sort of encounter it cannot programme."],
  ]);
  section("§2.2–2.3","A Ship with a View and Unwitting Accomplice",[
    ["contact","sma","The case for haste","§2.2 · After dinner in the recreation area",
      "Asked whether Earth should be contacted, Sma answers in favour of prompt action. Her interlocutor presses her on what the news would do to the people below.",
      "A dinner conversation establishes two standards for acting. The urgency Sma feels counts in favour of an early approach. The upset it might cause gives the Mind grounds to hesitate."],
    ["pause","ship","A considered pause","§2.2 · The remote drone by the couch",
      "Sma interprets a hesitation as an act. Arbitrary has no need to make a human wait while it thinks. She wonders in retrospect what it had already decided.",
      "Read the answer at two speeds. The noise a person makes when needing time may serve a machine as a way to manage the expectations of a listener.","milestone","inferred"],
    ["detour","ship","A favour in Paris","§2.3 · Lear on Sma’s lap",
      "Arbitrary asks Sma to call on Dervley Linter before continuing to Berlin. It presents the visit as a chance to compare impressions of Earth.",
      "What brings two dissenters together is a request small enough to grant without knowing its object. Sma puts down her reading to question the messenger."],
    ["match","sma","A wrong guess","§2.3 · The ship’s reputation",
      "Sma remembers the ship arranging crew assignments with romance in mind. She flags her own suspicion about this errand as mistaken.",
      "The older letter writer lets us into a mistake the younger traveller is still making. Even a long acquaintance with a Mind can lead her to misread a familiar tactic.","milestone","inferred"],
  ]);
  section("§3.1–3.2","Helpless in the Face of Your Beauty",[
    ["volvo","ship","A falling Volvo","§3.1 · Coal workings near Béthune",
      "The headlights briefly pick out the hull. Shielded on the way down, the car lands in northern France. Sma drives to Paris from there.",
      "The landing is hidden in an ordinary journey by road. What the ship can do for a single car is an index of what tempts Sma to ask for more on behalf of the whole planet."],
    ["river","sma","On the Seine","§3.1 · St Germain to St Michel",
      "The length of Linter’s stay troubles Sma. Walking by the river, she compares commerce, architecture and national pride with other places she has visited.",
      "She is still considering what could have detained one visitor when she is brought up short by a memorial. The interruption gives her an unexpected reason of her own to care."],
    ["@memorial", "The tunnel of lights and the recreated cell make an impression that a subsequent meal cannot erase. Sma’s anger includes anger at being moved by people she thought she understood."],
    ["grille","sma","A second grille","§3.2 · Lunch after the Deportation memorial",
      "Over lunch the metal above the charcoal keeps reminding Sma of the gratings she has just seen. She wonders whether love has kept Linter in Paris.",
      "A visual echo belongs to the walk between the two encounters. The meal is over before Sma can test her explanation for the persistent absence of a colleague."],
    ["television","linter","The changing picture","§3.2 · Linter’s flat and the television",
      "Linter is surprised to learn how little Sma has been told. The television switches among countries and formats as the two negotiate what each knows.",
      "A technology capable of bringing many channels together in one room cannot prevent a misunderstanding between two people who have both been in touch with the same ship."],
    ["@stay", "Linter has told the ship he will stay regardless of the decision on contact. The visitor who came to compare observations finds herself arguing over how a friend might die."],
    ["risk","linter","Who else could suffer?","§3.2 · Sma’s challenge by the bookshelves",
      "Sma argues that discovery might frighten Earth into hostility towards future visitors. Linter is prepared to take responsibility on different terms.",
      "The cost of his experiment may be distributed among people who have never agreed to it. That is a different argument from asking whether he himself is prepared to die."],
    ["@warning", "Her imagined century makes a problem of the stability he takes for granted back home. To choose Earth now is to choose a place whose institutions may change beyond recognition."],
    ["india","linter","An undeclared trip","§3.2 · Linter and the glass paperweight",
      "Linter tells Sma about visiting India without advance notice to Arbitrary. He knows the ship found out. The memory helps him explain why he wants to stay.",
      "An unannounced journey is a small trial of independence. For now, being outside the ship and being outside its knowledge are very different conditions.","jump"],
    ["@intervene", "Sma wonders whether Arbitrary expects their contrary desires to cancel each other out. However fond she is of Linter, she wants to change the world that has bewitched him."],
  ]);
  section("§3.3–4.2","Arrested Development through Happy Idiot Talk",[
    ["wall","sma","Two crossings","§3.3 · Friedrichstrasse and Checkpoint Charlie",
      "In Berlin Sma visits the East twice. She notices old bullet scars and the ways the divided city makes itself felt even when she cannot see the boundary.",
      "A woman who has crossed an atmosphere in a family car now has to go through the ordinary procedures for moving between two parts of a city."],
    ["elbe","ship","The car stays","§3.3 · Hamburg corridor and the Elbe",
      "Arbitrary suggests an exit road. Sma leaves the car on a track beside the river and a module comes out of the dark to collect her.",
      "The journey that began in orbit in the Volvo does not require the same vehicle at both ends. Sma can still summon transport out of a place at will."],
    ["pool","sma","Li’s interpretation","§4.1 · The memorial in weightlessness",
      "Talking in the ship’s free-fall space, Li turns Sma’s description of the Paris monument into a joke about her feelings towards the planet.",
      "The listener makes the memory his own. The argument that follows is as much about the crew’s appetites as about the place they have been sent to study."],
    ["rumour","linter","A conspicuous absence","§4.2 · Questions by the pool",
      "Djibard has come back from Tokyo. People want to know what Sma learned in Paris and why Linter has stayed away. She keeps his confidence.",
      "Sma’s silence does not prevent the circulation of a story. Her friends can infer she knows something from her reluctance to answer them."],
  ]);
  section("§4.3–4.5","Ablation through Credibility Problem",[
    ["oslo","ship","An invitation","§4.3 · June, woods near Sandvika",
      "This time Linter asks for the meeting. The ship puts Sma down outside Oslo. She takes a bus into town and almost fails to recognize him in the park.",
      "In Paris she wondered what had detained a colleague. In Oslo the problem is physical. Even his walk has changed since she saw him in the flat."],
    ["pen","linter","The pen","§4.3 · Crossing the bridge",
      "Linter hands over the terminal disguised as a pen. He says the ship’s drones would not accept it. Sma wants him to keep it for an emergency but finally takes it.",
      "He appeals to her as a friend. The transfer leaves her carrying the means of calling in help that he has just insisted on giving away."],
    ["@change", "On the steps she can see a stoop and pale skin. Some of what he means by having changed will be invisible until he lists the procedures."],
    ["glands","linter","Susceptible to colds","§4.3 · Drug glands and immunity",
      "Linter says he asked the ship for a more ordinary digestive system. He has lost his drug glands and even his immunity to colds.",
      "His account gives substance to the word necessity. What has to be endured is no longer an intellectual speculation when even minor infections can reach him."],
    ["clock","ship","The clock left alone","§4.3 · The exception to the alterations",
      "Linter says the ship would not change the rate at which he ages. He still expects a longer life than the locals and hopes to persuade the Mind to reconsider.",
      "Distinguish a requested vulnerability from a complete transformation. Some changes would take intensive care. Another is explicitly beyond what the ship is willing to do."],
    ["@necessity", "Sma disputes the very idea of an appeal to nature. For Linter the ability to arrange a life exactly as one pleases is part of what makes it seem unreal."],
    ["hangar","sma","A confrontation","§4.4 · The upper hangar deck",
      "Back on the ship Sma confronts a remote drone. Was the operation supposed to shock Linter into changing his mind about Earth?",
      "Sma sees a possible method of persuasion in what the Mind describes as a service to a competent adult. The setting is home territory for the accused."],
    ["@freedom", "The operation he requested depends on a productive surplus of precisely the kind he wants to escape. The Mind can grant self-denial as one more service."],
    ["captain","ship","A captain wanted","§4.5 · Li in uniform",
      "Li dresses for a command borrowed from Earth television. His principal qualification for the position is that he wants it.",
      "The joke has teeth aboard a ship that can think for itself. Who exactly would have to consent to the appointment of a human captain?"],
  ]);
  section("§5","You Would If You Really Loved Me",[
    ["combat","ship","Ten days away","§5.1 · Sacrificial Victim · Lanyares in Ethiopia",
      "Lanyares asks for real combat. The ship sends him to Ethiopia and keeps track of him. After about ten days he asks to return because so little is happening.",
      "The experiment has an exit. For another visitor an emergency connection is exactly what must be surrendered before the experience can feel genuine."],
    ["frankfurt","sma","Frankfurt bridge","§5.1 · Sacrificial Victim · The suspension footbridge",
      "Speaking through her terminal in Frankfurt, Sma challenges Arbitrary over the beauty it finds in a world she finds so difficult to leave alone.",
      "A woman on a bridge appears to be in conversation with herself. Before this exchange ends another observer will supply an entirely local explanation of the danger."],
    ["control","ship","A control group","§5.1 · Sacrificial Victim · The long view",
      "Arbitrary says observation is the probable policy. It argues that watching counts as doing something. Sma supplies an exception to the idea that no trace will remain, Linter.",
      "Measure the scheme on two scales. The Mind is considering many millennia of development. The outstanding question for Sma is whether one man will go home with the ship."],
    ["police","sma","A passer-by acts","§5.1 · Sacrificial Victim · A policeman on his way",
      "Someone reports a woman talking to herself and looking at the river. The Mind warns Sma to move on before a police officer arrives.",
      "A stranger intervenes on scant evidence just as Sma is debating whether a much better informed observer has any duty to interfere."],
    ["sample","ship","A dinner of rulers","§5.2 · Li explains the menu",
      "Li says the ship collected cells from powerful people without asking them. Dishes grown from those samples turn the diners’ encounter with Earth into a grotesque banquet.",
      "What had seemed familiar ethnic cooking becomes a joke at the guests’ expense. The crew are implicated in a kind of contact no government has been told about."],
    ["destroy","ship","Li’s platform","§5.2 · The proposal from the tabletop",
      "Li offers a spectacularly final solution to the problem of contact if elected captain. A tiny black hole would dispose of Earth altogether.",
      "Set the performance beside the ship’s patient calculation on the bridge. The right to decide a planet’s fate is being offered as an inducement in a shipboard election."],
    ["adjective","sma","One word each","§5.2 · The generalization game",
      "Asked to characterize humanity in a single word, Arbitrary supplies two descriptions and claims a starship’s privilege to cheat. Sma remembers being amused.",
      "A survey which began by scraping huge amounts of information from the surface ends the evening with a contest to compress it into almost nothing."],
  ]);
  section("§6.1–6.2","Undesirable Alien through The Precise Nature of the Catastrophe",[
    ["finalcall","ship","A last request","§6.1 · December · New York City proposed",
      "The crew are finishing their tours and the initial excitement has worn off. The ship asks Sma to meet Linter once more. She agrees before she knows the city.",
      "The pattern of the Paris errand returns with an important change. This time Sma knows the person who wants to see her and has reason to be reluctant."],
    ["standby","linter","Fifth Avenue","§6.2 · The terminal brooch",
      "Linter asks whether she has a terminal and wants the conversation private. Sma puts her brooch on standby. She doubts the switch can guarantee privacy.",
      "The pen in Oslo belonged to him. This device belongs to her. Remember where it is fastened when she reaches for it at the restaurant door."],
    ["church","linter","A conversion","§6.2 · Confession on the sidewalk",
      "Linter tells Sma he is studying to enter the Roman Catholic Church. He has even considered bringing the news back up to the ship.",
      "What first sounds like a farewell becomes an opportunity to persuade. The missionary impulse can travel in either direction across the distance to orbit."],
    ["@hope", "His example of a good the Culture lacks requires the possibility of a bad outcome. She is still walking with him towards a meal while he argues for the value of failure."],
    ["corner","sma","Off 48th Street","§6.2 · The red and white sign",
      "Linter steers her by the elbow into an alley. She remembers the smell of food and a sign at the far end. Afterwards she reproaches herself for having missed the danger.",
      "An address and the colour of a sign survive the century between the walk and the letter. A much shorter interval will leave the words of a speaker out of reach."],
    ["@hand", "In the alley he lets go of her elbow. A raised hand and the fact of speech are the extent of her report. No later exchange can supply the sentence she missed."],
    ["knife","sma","The knife falls","§6.2 · The attack in the alley",
      "Sma trips the boy who comes at her and makes him drop his knife. Two others are attacking Linter. She questions her recollection of the near silence.",
      "She can describe the pressure she applied to a wrist more confidently than she can describe the sounds of a struggle. Her body has resources Linter has given up."],
    ["brooch","linter","At the doorstep","§6.2 · Linter’s grasp on the coat",
      "By the restaurant Sma realizes that Linter is gripping her coat over the brooch. She asks him to let her call the ship. Here she records words of objection.",
      "There is audible resistance at the door. Distinguish this later exchange from the unknown words uttered when the assailants first came up behind them."],
    ["@grip", "People at the door are beginning to offer help. Someone asks about the police. The crowd, the alien with a terminal and the dying man have different means of summoning aid."],
    ["summon","ship","Two missiles","§6.2 · The far end of the alley",
      "Sma runs, activates the brooch and shouts. A black drone appears with two knife missiles. She describes the emergency with extraordinary understatement.",
      "The service is within reach once she uses the device. The arrival of a machine equipped to fight raises the painful question of what it could still have done to save a life."],
  ]);
  section("§6.3–7","Halation Effect, Dramatic Exit and Perfidy",[
    ["tagm","sma","Minutes to spare","§6.3 · The holo in the cabin",
      "Sma thinks there was time to save Linter after he lost consciousness. Tagm argues that the ship must have been watching too and had superior control.",
      "Tagm offers a way to distribute responsibility. Sma’s failure to find it consoling matters more than whether the friend can prove the Mind was observing in real time."],
    ["leave","ship","Eight satellites","§6.4 · Departure on 2 January 1978",
      "Arbitrary breaks orbit and leaves eight main observation satellites, smaller devices and young oak trees in California. Watching will continue after the visitors leave.",
      "The goodbye has a precise clock time. It is much harder to say when the experiment on Earth could count as complete or what marks would give the visit away."],
    ["sunlight","linter","The old instructions","§6.4 · From the freezer to the Sun",
      "The ship recovers Linter’s body from a New York morgue. Sma wants a burial on Earth. Instructions issued fifteen years earlier send his remains into the nearest star.",
      "A man who wanted to stay has left one decision in the hands of his earlier self. The record of that choice survives the whole series of changes he made on Earth."],
    ["@suffering", "Months of trying to understand what could attract a person to suffering end with a challenge to her own society’s appetite for stories of privation."],
    ["flake","sma","A recurrent dream","§6.4 · Recalling the ascent over New York",
      "The ride away from the city returns as a dream of a drone lifting a single snowflake. Arbitrary has been looking for two identical ice crystals.",
      "In place of the mass collection described at the beginning she imagines extraordinary care in removing one tiny specimen. She cannot say what success would mean for the collector.","jump"],
    ["translator","ship","Signed by the drone","§7 · Skaffen-Amtiskaw’s postscript",
      "The translator claims responsibility for the chapter headings and subdivisions. Sma supplied a continuous narrative. The drone finally gives the reader its name.",
      "The labels used to locate these scenes are part of the work of a second speaker. Even the heading attached to the covering letter is a translator’s intervention.","revelation"],
  ]);
  v.limits="Page citations identify the quotations in Roberts, Norman and Raymer. Other scenes follow the translator’s sections of the title novella. Sma distinguishes a gesture in the alley from the later exchange by the door.";
  v.sections=[
    ["petrain",v.route,"Start with a letter and its translator. The Mind can record a planet but still wants a human impression of a colleague."],
    ["volvo","A detour before Berlin","One set of instructions takes Sma from orbit to a Paris flat and on through a divided city."],
    ["pool","What Linter gives up","Answers that the crew cannot get at the pool emerge on a walk through Oslo. The ship has agreed to some alterations and refused others."],
    ["combat","A planet to observe","Compare Lanyares’s short experiment, the case for watching and Li’s election dinner. Everybody on board has a different use for Earth."],
    ["finalcall","A hand and a brooch","Hear the words before and after the gap in Sma’s account of the attack. The response to the terminal comes after Linter’s grip has loosened."],
    ["tagm","What stays behind","A friend weighs Sma’s responsibility. The last instructions for a body, a dream and the translator’s postscript outlast the visit."]
  ];
  notes["culture-earth"]=[
    [263,176,284,"One pen, one brooch","In Oslo Linter gives Sma his terminal. In New York he asks her to turn off her own."],
    [883,176,336,"A second exchange","Sma hears an objection at the door. His earlier words in the alley still elude her."],
    [390,685,260,"A voluntary change","The Mind gives Linter the means to face ordinary illness. It leaves him his slower rate of ageing."]
  ];
  const sequence=timeline(visit(),"Who speaks for Linter?",[
    ["linter","Linter","What he wants"],["sma","Diziet Sma","What she recalls"],["ship","Ship and crew","Replies and records"]
  ],{petrain:"Letter",museums:"London",detour:"Paris",wall:"Berlin",oslo:"Oslo",frankfurt:"Main",sample:"Dinner",finalcall:"New York",hand:"Alley",leave:"Departure",translator:"Drone"},[
    ["petrain","reconstruct","causal","A delayed reply","To answer Petrain’s inquiry Sma has to reconstruct exchanges she chose not to record."],
    ["detour","match","divergence","An old habit","The ship’s history of matchmaking gives Sma a misleading explanation for the request.","inferred"],
    ["stay","warning","divergence","A changing Earth","Sma questions how long Linter could live on the Earth he loves today."],
    ["oslo","pen","causal","Returning a terminal","The meeting Linter requests in Oslo gives him a chance to relinquish his pen."],
    ["necessity","freedom","divergence","Two freedoms","Linter wants to live under constraints. The Mind defends his freedom to choose those very constraints."],
    ["control","police","convergence","A local intervention","While the two debate intervention on Earth a passer-by has already decided to seek help for the stranger on the bridge."],
    ["hope","hand","divergence","What he says","Linter explains the value of risk. When he raises a hand, Sma can no longer give his words."],
    ["grip","summon","causal","The brooch is free","Linter’s hand has fallen away from the terminal by the time Sma calls."],
    ["leave","sunlight","retrograde","Last instructions","Departure prompts an account of the earlier arrangements for Linter’s body."]
  ],"Follow Sma’s reconstruction of the visit to Earth. At the restaurant door listen for a second exchange after the words she misses. The section headings belong to the translator.",
    "Intervals have no measured duration. Page numbers follow the cited quotations. Sections follow the title novella. The reading of the raised hand as a refusal remains Norman’s conjecture.");
  sequence.geography.eras[0].label="Title novella";
  draw(sequence);
  v.scenes=quotations;
  v.limits=quotationLimit;
  v.sources=v.sources.slice(0,6);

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
