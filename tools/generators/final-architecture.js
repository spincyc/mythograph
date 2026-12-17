// node tools/generators/final-architecture.js [data/final-architecture-VIEW]
// Three ways of following a signal. A scene's locator follows it to the
// visit, the chronicle and the drawing, even when their source lists differ.
const path = require("node:path");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { ring, round } = require("../kit/shapes");
const plates = require("../../data/plates/tchaikovsky.json");

const group = "final-architecture";
const shared = {
  title: "The Final Architecture", companion: group, author: "Adrian Tchaikovsky",
  category: "Science fiction", preview: [0, 0, 1400, 960]
};
const unique = values => [...new Set(values)];
const novels = [
  ["shards-of-earth", "Shards of Earth", "The Gamin’s missing years",
    "The Heyne prologue names Solace as Trost. Its last page counts from the battle, then from the end of the war. The English excerpt counts the Gamin’s years from the loss of Earth. PT numbers locate indexed passages in Orbit’s ebook. The index leaves gaps, including the precise terms of Aklu’s offer and the method of forgery. Later recollections fill in the dig and the contract."],
  ["eyes-of-the-void", "Eyes of the Void", "The reach of the Machine",
    "Havaer’s chapter matches the Spanish account of Drill 17. The later scenes follow the Spanish translation. The Temple escapes into unspace. A picture proves its passengers land, but leaves the onward journey to the laboratory open."],
  ["lords-of-uncreation", "Lords of Uncreation", "Two possible listeners",
    "Compare the English openings at Assur and Estoc with the Hungarian account. Andecka cannot tell who should hear the first plea. In the last chapter she can hear her peers but still cannot explain exactly what Idris has become."]
].map(([id, title, route, limits]) => ({id, title, route, limits}));
const [shards, eyes, lords] = novels;
const urls = book => plates[book.id].sources.map(([label, url]) => url);
const [heyne, , preview, , , publisher] = urls(shards);
const [, havaer, eyesReview, eyesPublisher, author] = urls(eyes);
const [assur, , lordsReview] = urls(lords);
const estoc = "https://bingebooks.com/book/lords-of-uncreation";
const lordsPublisher = "https://www.panmacmillan.com/authors/adrian-tchaikovsky/lords-of-uncreation/9781529052008";

const warEssay = "https://www.panmacmillan.com/blogs/science-fiction-and-fantasy/adrian-tchaikovsky-shards-of-earth-universe";
const orbitText = "https://books.google.com/books?id=k7T7DwAAQBAJ";
const eyesText = "Adrian Tchaikovsky, Eyes of the Void, translated by Julián Díez as La mirada del vacío (Alamut, 2023); checked against an unofficial Spanish transcription.";
const lordsText = "Adrian Tchaikovsky, Lords of Uncreation, translated by Habony Gábor as A nemtér urai (Fumax, 2024); checked against an unofficial Hungarian transcription.";
const scenes = new Map();
function scene(book, id, name, locator, sources, note) {
  assert(!scenes.has(id));
  scenes.set(id, {id, book, name, locator, sources, note});
}

scene(shards,"defence","Berlenhof mobilises","Heyne · Prolog, pp. 7–8, war year 78",[heyne],
  "The world coordinating the evacuation of other colonies now needs defenders of its own. An Architect emerges at the edge of the system as the fleet prepares for deployment elsewhere.");
scene(shards,"vanguard","The advance falters","Heyne · Prolog, pp. 9–11, the Pythia and the vanguard",[heyne],
  "Small ships carrying Intermediaries rush the Architect. One light goes out, then another. For an instant the projected path on the screen and the actual course of the Architect diverge.");
scene(shards,"dock","The Pythia limps back","Heyne · Prolog, pp. 11–12, the damaged ship",[heyne],
  "The Pythia has lost its stern. As wounded survivors come through the hatch, Trost receives orders to escort a traumatised Colonial from the dock to the bridge of the Himmelsschwert.");
scene(shards,"lift","A name in the lift","Heyne · Prolog, pp. 12–13, Trost questions the survivor",[heyne],
  "The man in Trost’s charge wants her to wait. By then the lift is moving. Pressed for his name, he identifies himself as a first-class Intermediary, Idris Telemmier.");
scene(shards,"bridge","The advance slows","Heyne · Prolog, pp. 14–16, the display on the bridge",[heyne],
  "Trost holds Idris upright while the ships fire. At his cry the Architect’s movement falters. Before the Himmelsschwert breaks up the enemy has stopped advancing on Berlenhof.");
scene(shards,"pods","An order to escape","Heyne · Prolog, p. 16, the final order",[heyne],
  "Trost steers Idris through the wreckage to the escape pods, putting him ahead of her sisters. For the first time a battle has left an Architect destroyed.");
scene(shards,"hospital","Idris wakes","Heyne · Prolog, p. 17, the hospital on Berlenhof",[heyne],
  "Trost holds his hand when he wakes among other casualties from the Himmelsschwert. The embrace that follows reminds her of greeting a sister.");
scene(shards,"peace","The fighting ends","Heyne · Prolog, p. 17, six years after Berlenhof",[heyne],
  "Six more years pass before the Intermediaries end the war. The Architects disappear. No one knows where they went or when they might return.");
scene(shards,"recall","Back into service","Heyne · Prolog, p. 17, last paragraph and Tchaikovsky’s essay on the veterans",[heyne,warEssay],
  "Thirty-nine years later Trost wakes to a possible war between the Colonies and the Parthenon. Tchaikovsky’s essay puts Solace’s awakening fifty years after the war. Keep the prologue’s interval separate.");
scene(shards,"berth","Lune takes control","Chapter 1 · Solace, the handover to docking control",[preview],
  "The change from the carrier’s field to the station’s grip jolts the shuttle. Commissioner Poulos meets Tact and her escort at Lune.");
scene(shards,"quarters","A refusal from Hugh","Chapter 1 · Solace, Tact’s message at the temporary quarters",[preview],
  "The Liaison Board refuses to share its Intermediary data. Tact sends coordinates for a meeting inside the station and tells Solace to go unarmed.");
scene(shards,"unsunlit","On the underside","Chapter 1 · Solace, the six-footed lander",[preview],
  "Solace goes to the side facing away from the Sun. From a gantry she sees engineers finishing a lander for the ruined Earth below.");
scene(shards,"orders","A new assignment","Chapter 1 · Solace reports back on the way to the bay",[preview],
  "Before Solace rejoins the squad, Tact has arranged a new role for her. The soldier will have to act as a spy among the people the Partheni left behind.");
scene(shards,"escape","The evacuation begins","Chapter 2 · Idris, history of Amraji, emergency plans",[preview],
  "The colonists have prepared for this moment. As an Architect eclipses the sky, people board every ship available. The account follows the fleet before singling out the Gamin.");
scene(shards,"beds","Too few beds","Chapter 2 · Idris, hurried entry into unspace",[preview],
  "Some ships have too few suspension beds to put everyone under before crossing unspace. The flight itself places passengers in danger.");
scene(shards,"neighbours","Survivors arrive","Chapter 2 · Idris, arrivals at the nearest colonies",[preview],
  "Some vessels reach neighbouring colonies with passengers in shock. Others bear twisted hulls from passing too close to the Architect. These are collective destinations, never a landfall for the Gamin.");
scene(shards,"void","Awake in the void","Chapter 2 · Idris, deep-void navigation",[preview],
  "Idris alone stays awake to take the Vulture God across unspace. A regular ship depends on the known Throughways. This commission takes him far beyond them.");
scene(shards,"burn","A short burn","Chapter 2 · Idris, approach calculations and mass drives",[preview],
  "Idris uses fuel to impart momentum. The salvager still needs a sideways correction to close on the beacon.");
scene(shards,"shear","Thirty degrees","Chapter 2 · Idris, brachator drives and drift correction",[preview],
  "The brachators get a purchase on transient gravity nodes between real space and unspace. The ship shears sideways by thirty degrees. Idris rotates it and steadies the drift.");
scene(shards,"match","Matching the tumble","Chapter 2 · Idris, Rollo’s report in the command compartment",[preview],
  "Rollo reports that the Vulture God has matched the freighter’s tumble. He can only guess where the proposed access point leads because the evacuation refit never made it into the plans.");

scene(shards, "viewport", "Two views of Earth", "Chapter 1 · Solace at the viewport of the Grand Carrier", [preview],
  "Solace saw Earth at the celebrations after the war. Forty years separate that sight from this one. In and out of suspension, she has lived through only a little over ten.");
scene(shards, "shuttle", "The shuttle leaves", "Chapter 1 · Wu Zhao, clearance for docking", [preview],
  "From the Wu Zhao, Solace and her squad take a shuttle across to Lune. The station commemorates Earth’s lost moon.");
scene(shards, "ash", "Ash has a lead", "Chapter 1 · Lune Station, dry dock gantry", [preview, author],
  "Solace asks Ash whether the Architects have been gone for forty years. Ash sends her a ship’s name and position. Tchaikovsky’s introduction gives fifty years since the war ended.");
scene(shards, "earth", "Earth falls", "Chapter 2 · History of the Gamin, Colonial reckoning", [preview],
  "The account turns back to Earth. The colonists of Amraji know what happened there and keep ships ready for flight.");
scene(shards, "departure", "The Gamin leaves", "Chapter 2 · History of the Gamin, Evacuation of Amraji", [preview],
  "Fifty-one years after Earth fell, four crew and over seven hundred passengers leave Amraji aboard the Gamin. Their destination is Roshu. They never arrive.");
scene(shards, "beacon", "An unheard beacon", "Chapter 2 · History of the Gamin, The missed Throughways", [preview],
  "The freighter strays from the Throughways. When it emerges back into real space, its distress call is too weak for anyone to hear.");
scene(shards, "found", "The Corps finds it", "Chapter 2 · History of the Gamin, Cartography Corps expedition", [preview],
  "Over seventy years pass between the evacuation and the discovery. The Cartography Corps reports the wreck and continues its search for new routes.");
scene(shards, "approach", "The signal is clear", "Chapter 2 · Vulture God, return to real space", [preview],
  "Idris brings the Vulture God out of unspace close enough to hear the beacon. He steers sideways to line up the salvage vessel with the tumbling freighter.");
scene(shards, "salvage", "Over 122 years", "Chapter 2 · The Gamin’s history and Idris’s approach, compared with the author’s essay and publisher", [preview, publisher, warEssay],
  "Add 51 years, over 70, then one to salvage. Tchaikovsky’s essay allows over a century since Earth fell. The book description gives just eighty years.");
scene(shards,"seizure","Kris calls an arbiter","Orbit · PT51–56, the leash claim, the Roshu kybernet and the records on the wall",[orbitText],
  "Uskaro treats a missing contract as evidence that Idris is a fugitive. Kris asks the kybernet to rule. The clerk displays his birth and war records. His service predates the Liaison Board, and he walks out free.");
scene(shards,"huei","A job at Huei-Cavor","Orbit · PT75–76, the equatorial belt and the call to Lung-Crow",[orbitText],
  "Stations, yards and elevator hubs ring the equator. A call to Lung-Crow asks about work in deep space. The orbital is easy to see among the traffic. A distant lost freighter will be much harder to locate.");
scene(shards,"find","A ship in unspace","Orbit · PT81 and PT84, Idris searches and Rollo calls for volunteers",[orbitText],
  "With the name Oumaru in mind, Idris feels for a ship in unspace. The hull the crew finds has been opened up. Rollo wants people to suit up and investigate. Barney’s first reaction is to refuse.");
scene(shards,"coffin","A concealed tow","Orbit · PT88, entry into the Coffin and the tow inwards",[orbitText],
  "To bring an apparent victim of the Architects to Lung-Crow without causing panic, Idris guides the salvager and its tow inside the Coffin. Gravitics hold them in place on the way in.");
scene(shards,"orbital","A secret at the docks","Orbit · PT89–90, the ceremony and Factor Leng’s reception at Lung-Crow",[orbitText],
  "While Huei-Cavor watches the Hegemonic ceremony, Leng meets the salvagers at the gangplank with security. Kris challenges the idea that the find can stay secret. Leng wants to keep it quiet through the celebrations.");
scene(shards,"theft","A packet for Tarekuma","Orbit · PT112–118, images of the flight and the trail of the Sark",[orbitText],
  "The Vulture God leaves by force with the twisted wreck in tow. Kris and Olli question people at the docks. A quieter departure offers a clue. The Sark took on a packet for Tarekuma.");
scene(shards,"joan","A borrowed ship","Orbit · PT130–131 and PT137–138, Solace’s proposal and the Dark Joan’s departure",[orbitText],
  "Solace offers a way to reach Tarekuma ahead of the Vulture God. The Dark Joan slips out of Lung-Crow. For Idris, the tight pilot’s seat brings back his own escape in a crippled ship during the war.");
scene(shards,"tarekuma","An offer of service","Orbit · PT139–142 and PT149–155, safehouse and Aklu’s audience. Eyes · ch. 22, Havaer’s recollection",[orbitText,eyesText],
  "On Tarekuma, Kris chooses Rollo and Kit to accompany her. Aklu claims the cargo. Faced with his armed attendants, Kris promises to put the offer of service to the crew. Back aboard the Dark Joan, Rollo broods.");
scene(shards,"intercept","Closing on the Vulture","Orbit · PT166 and PT174–177, the Dark Joan approaches the stolen ship",[orbitText],
  "Idris sets the Dark Joan on a course perilously close to the Vulture God. A hundred kilometres is close in this fight. As the interceptor’s gravitic fields catch his ship, he tries matching the other vessel’s shielding.");
scene(shards,"hail","One Throughway","Orbit · PT212–213, the choice of Jericho and the frigate’s challenge",[orbitText],
  "Idris points out that Jericho has only one Throughway and that even a direct jump would be long. He triggers an emergency wake-up for Kris when a Hugh frigate hails them on arrival.");
scene(shards,"terminus","A crowded descent","Orbit · PT217–220, elevator terminus and the opening of chapter 17, Solace",[orbitText],
  "Beyond the docks the travellers squeeze through a warren of doors and compartments. Scientists share the car with rivals in the struggle over Jericho’s future. At the bottom, cargo crews begin unloading as soon as the car unfolds.");
scene(shards,"jericho","Walls within walls","Orbit · PT219–222, Anchortown and the call to the Delegate. Eyes · chs. 7–8, the dig",[orbitText,eyesText],
  "Trine makes contact near the elevator. At the dig on Jericho, vegetation stops at concentric walls. Here Idris first feels the interaction of Originator ruins with unspace. The crew leaves with Trine, who has spent years leading the excavations.");
scene(shards,"wreck","A false warning","Orbit · PT319–322, Trine displays the relics. Lords · ch. 28, Mundy challenges Sathiel",[orbitText,lordsText],
  "Trine produces the Originator relics. An Architect would have avoided them. The choice of the Oumaru betrays someone ignorant of its cargo. Sathiel faces an accusation of forgery that Havaer repeats to his face in the last novel.");
scene(shards,"second","The return is real","Orbit · PT395, PT419–421, Berlenhof and the debrief. Eyes · ch. 1, Havaer’s account",[orbitText,havaer],
  "The defenders drive a real Architect away from Berlenhof despite the failure of the relics. Idris tells Tact the Architects themselves are slaves sent back by their masters. He cannot say whether those masters also created them.");
scene(shards,"offer","Solace reports terms","Orbit · PT423–424, Solace and Tact. Eyes · ch. 2, the contract Kris drafted",[orbitText,eyesText],
  "Idris has conditions for joining the Intermediary programme. Solace explains that the crew want legal work with the Parthenon and some protection against Hugh interference. Tact agrees to a contract. Trine will remain independent.");

scene(eyes, "drill", "Havaer scans the docks", "Chapter 1 · Drill 17 on Hismin’s Moon", [havaer],
  "As the Griper comes in to land, Havaer recognises the Vulture God among the ships at Drill 17.");
scene(eyes, "lux", "Three Intermediaries", "Chapter 1 · Havaer remembers Far Lux", [havaer],
  "Far Lux was the site of the meeting that ended the first war. Havaer remembers three Intermediaries meeting the Architects there.");
scene(eyes, "return", "Far Lux again", "Chapter 1 · Havaer on the first renewed attack", [havaer, eyesPublisher, author],
  "Havaer puts about half a century between the encounters at Far Lux. Pan Macmillan gives forty years of absence. The author’s description gives eighty years of peace. None fixes a date.");
scene(eyes,"hugh","A reprieve for Berlenhof","Chapter 1 · Reams’s update, the failure of the relics",[havaer],
  "Berlenhof survives the renewed attack. Havaer has heard that the Partheni vessel carrying Telemmier lost the artefacts meant to shield it and the ship itself came under attack.");
scene(eyes,"ossa","Ossa falls","Chapter 1 · Reams’s update, losses since Berlenhof",[havaer],
  "Ossa heads the list of further losses. The order in which Havaer recounts the attacks cannot identify a single attacking vessel or its course.");
scene(eyes,"nillitik","A spiral on the border","Chapter 1 · The fate of Nillitik",[havaer],
  "An Architect twists the airless world into a spiral. Fewer than a hundred of the ten thousand present die. Almost everyone has transport. Loss of the market still scatters goods and secrets.");
scene(eyes,"joint","A world without a name","Chapter 1 · Reams’s update, the joint colony",[havaer],
  "An Architect turns up above a Colonial and Castigar settlement whose founders have yet to agree a name. The report leaves the fate of the colony open.");
scene(eyes,"cirixia","News from the Hegemony","Chapter 1 · Reams forwards a months-old report",[havaer],
  "At Drill 17 the party slows to read the news of Cirixia. Months have gone by since the loss of this Hegemonic world. Where the report comes in the account cannot date the attack.");
scene(eyes,"pad","A neighbouring pad","Chapter 1 · Kenyon negotiates a landing place",[havaer],
  "Kenyon gets the Griper a nearby pad. On disembarking Havaer walks over to inspect the salvage ship. Finding the Vulture God here raises hopes of finding its old navigator.");
scene(eyes,"camera","No trace of Idris","Chapter 1 · Paid access to Drill 17’s cameras",[havaer],
  "Havaer picks out Olli in her Scorpion frame, Kittering and Solace. The cameras give him no sign of Idris or Kris. The team waits for him by the airlock.");
scene(eyes,"market","The market above the mine","Chapter 1 · The team enters the public spaces",[havaer],
  "Kenyon shares plans of the rig, marking their factor’s location. Havaer sees a Castigar of the war caste making its way through a crowd negotiating in several languages.");
scene(eyes,"bar","Olli has a head start","Chapter 1 · The Skaggerak, closing paragraphs of the sample",[havaer],
  "Olli passes close enough to touch Havaer without noticing him. By the time Kenyon is negotiating for access to the seller, Olli, Kit and Solace are already on the move.");
scene(eyes,"clerk","The clerk’s debts","Chapter 1 · Laery’s briefing, access to transcripts",[havaer],
  "A clerk has access to confidential planning transcripts through a political office. Failed speculation sends the clerk down a chain of increasingly dubious lenders.");
scene(eyes,"creditor","Secrets as collateral","Chapter 1 · Laery names the recipient of the leak",[havaer],
  "Havaer suspects a rival government. Laery tells him it was a creditor who took the records as security for a debt.");
scene(eyes,"packet","Into the borderlands","Chapter 1 · Laery identifies a packet ship",[havaer],
  "The transcripts get aboard a packet ship bound for Nillitik in the shadow border. Havaer knows this world from earlier missions.");
scene(eyes,"sale","A forced sale","Chapters 1 and 3 · Laery’s order and the history of the cylinder",[havaer,eyesText],
  "Kenyon negotiates with a broker. We learn that the creditors kept the seal intact to protect the price. The cylinder changed hands several times before reaching Drayfus. The individual transfers remain obscure.");
scene(eyes,"cylinder","The seal holds","Chapters 5–6 · Kenyon aboard the Griper and Laery’s message",[eyesText],
  "Havaer finds the sealed cylinder when he searches Kenyon’s body. Laery’s message overturns the recovery order. Now he must open the records and find out what makes them valuable.");
scene(eyes,"grave","Gaps in a trace","Chapters 2, 4 and 7 · the trials from Ceres and Grave at the hangar",[eyesText],
  "In a test crossing, Grave’s readings show shorter versions of the gaps in Idris’s trace. Her old injury complicates any prediction about her sisters. She later comes to tell him she said yes to the programme.");
scene(eyes,"invitation","Trine’s invitation","Chapter 6 · Trine shows the Architect over Arc Pallator",[eyesText],
  "For twenty-three days the situation has barely changed. The Architect waits while its agents dismantle the ruins. Trine invites Idris to study the delay, drawing on what he first felt on Jericho.");
scene(eyes,"ruins","Arc Pallator","Chapters 8–10 · the city, Idris’s report to Trine and Olli’s view of the Athamir",[eyesText,eyesReview],
  "Close to the planet, where navigators avoid entering unspace, Idris feels the ruins exert pressure on it. Olli’s cameras give her a different problem. What can she learn about the Athamir from the things they make, if they make almost nothing?");
scene(eyes,"scheme","A fleet for a few","Chapters 11–12 · Havaer reads the subcommittee records",[eyesText],
  "The ark builders want a fleet for a fraction of humanity. In Havaer’s reading, their plan counts on two wars. The Architects have already returned. A conflict with the Parthenon would suit them too.");
scene(eyes,"temple","Carried into the Temple","Chapters 14–15 · the wounded Solace, the tothiat and the columns",[eyesText],
  "As Solace falls with a shattered shoulder, Emmaneth seizes Idris from the Magdans and carries him to the Temple. The Essiel turn its columns into a gravitational drive. The crowded enclosure drops into unspace as Arc Pallator breaks apart.");
scene(eyes,"image","Green beyond the pillars","Chapter 17 · Neuriano enlarges the picture for Kris",[eyesText],
  "The pillars in the picture are familiar, the lime-green plants quite foreign to Arc Pallator. Kris can see the worshippers walking out alive. A closer view shows Idris with Emmaneth.");
scene(eyes,"lab","Criccieth’s Hell","Chapter 19 · Idris wakes behind shuttered windows and learns where he is",[eyesText,eyesReview],
  "Light leaks past the metal shutters. The walls here are already sounding in unspace, unlike the ruins Idris had to probe on Jericho. His captors have brought him to a working Originator installation on Criccieth’s Hell.");
scene(eyes,"trail","Three transfer points","Chapters 20, 22 and 24 · Havaer’s leads, Heremon’s image and the academy",[eyesText],
  "Kodo, Matachin and Deathknell recur in the search for Emmaneth. Deathknell exports research and graduates. The academy there gives the searchers a name they can follow, Haleon Shinandri.");
scene(eyes,"machine","The Machine","Chapters 21, 23 and 26 · Ahab, Ash and the lenses in operation",[eyesText,eyesReview],
  "Emmaneth introduces Ahab. Ash is here too, as intent on fighting the Architects as ever. The lenses give access to the depths of unspace while the observer remains on Criccieth’s Hell.");
scene(eyes,"nursery","Where Architects form","Chapters 32–33 · Idris reports the dive and names Ahab to Ash",[eyesText],
  "Idris and Ahab have found where the Architects form. Idris calls it a nursery, then a field of possibilities. Ahab welcomes the prospect of striking here. Idris sees a threat to the young of an enslaved species.");
scene(eyes,"orbit","A room in orbit","Chapter 32 · the second and a half in unspace and the rush of escaping air",[eyesText],
  "Idris takes the Machine and a piece of the installation through unspace to escape the deadly light. The passage lasts a second and a half. They emerge in orbit, losing air, and Jaine cuts power.");
scene(eyes,"call","A private warning","Chapter 33 · Ash calls Idris before the doctors put him under",[eyesText],
  "Ash can use the fragment. Idris points out that the Architects know their young are at risk and have yet to attack. He thinks only their masters compel them to destroy worlds. Whether those masters even know of the discovery is uncertain.");

scene(lords, "warning", "Assur evacuates", "Chapter 1 · pp. 4–7, the Skipjack’s intercept", [assur],
  "Andecka arrived in time to warn Assur. Now Staven takes the Skipjack away from the planet to intercept the approaching Architect.");
scene(lords, "castigar", "A freighter calls", "Chapter 1 · pp. 5–6, Castigar transmission", [assur],
  "A Castigar transport offers room for two and a half million people. The limiting factor is time to get them aboard.");
scene(lords, "pair", "Two petitioners", "Chapter 1 · pp. 9–10 and 13–14, the joint appeal", [assur],
  "The Gran Brigitte catches up. Grave and Andecka agree on a strategy, then together try to make the Architect feel the life of Assur.");
scene(lords, "plea", "A plea in return", "Chapter 1 · p. 14, Andecka hears the Architect", [assur],
  "Andecka can understand the plea. She cannot tell whether the Architect is begging the two Intermediaries or its own masters.");
scene(lords, "evidence", "Grave tries again", "Chapter 1 · p. 14, the images from Assur", [assur],
  "Grave sends more of the planet’s life, including children’s drawings and plans for homes. The grief coming back overwhelms Andecka.");
scene(lords, "withdrawal", "The Architect goes", "Chapter 1 · p. 15, the break in contact", [assur],
  "The Architect withdraws into unspace. Grave helps Andecka find her way back. Neither the intended listener nor the masters’ motives become clear.");
scene(lords,"capacity","A grim estimate","Chapter 1 · pp. 3–4, Assur’s evacuation estimate",[assur],
  "Of seventy million inhabitants, sixty-seven million may still be on the ground when the Architect reaches Assur. Even that estimate assumes someone can slow it down.");
scene(lords,"helm","Andecka takes the helm","Chapter 1 · pp. 6–7, the distance to the Architect",[assur],
  "Andecka takes control as the Skipjack closes on a pinprick of reflected light. Why would an enemy able to appear in orbit give them so much time to evacuate?");
scene(lords,"loop","Staven buys time","Chapter 1 · pp. 8–10, arrival of the Gran Brigitte",[assur],
  "The warship comes out of unspace between the planet and the Architect. Staven loops the Skipjack without slowing, then matches its course and speed with the larger vessel.");
scene(lords,"choices","Three worlds need help","Chapter 1 · p. 16, Staven’s report after contact",[assur],
  "Staven reports three threatened worlds with no Intermediary assigned. Andecka leaves the choice to him. She will have to stay awake to pilot the next crossing. The chapter names no destination.");
scene(lords,"law","Kris negotiates supplies","Kris · Opening after Assur, negotiations on Berlenhof",[estoc],
  "Kris Almier and the legal team negotiate with Hugh and Hannilambra factors for supplies, shipping and resources for the Eye. Contract law is her original speciality.");
scene(lords,"arrival","The passengers wake","Kris · Return through unspace, Maxin Dreidel’s first trip",[estoc],
  "Kris wakes to find news of the team’s success already going ahead of the passengers. Maxin Dreidel is seeing Estoc for the first time. Only one Throughway into the system is known.");
scene(lords,"yards","The orbital yards","Kris · Approach to the yards, gravitational harvesters",[estoc],
  "A dying star shakes Estoc’s single dead planet with gravitational waves. The builders placed the yards in geostationary orbit and installed harvesters to capture that energy.");
scene(lords,"arks","A score of arks","Kris · The passenger shuttle passes the hulls",[estoc],
  "The shuttle passes a succession of five-hundred-kilometre hulls, some mere skeletons. The programme to move people permanently into space continues even as the Eye takes resources away.");
scene(lords,"host","Pieces of the Host","Kris · The salvagers’ story of the Cartography Corps find",[estoc],
  "The view of the arks prompts a story about a different system. The Corps found a cloud of components in a place without planets. Decades passed before scientists understood what they had found.");
scene(lords,"well","A shared descent","Chapters 2 and 7 · the Wellhead and Idris’s perception of the others",[lordsText],
  "A ladder takes Kris down to the Wellhead. Idris can sense the other minds linked to the equipment even while his own travels further into the deep. Their bodies stay within arm’s reach.");
scene(lords,"coup","Separate prisoners","Chapters 6–8, 13 and 14 · the seizure of Estoc and Ash’s plan",[lordsText],
  "Ravin and the Partheni commander agree on a takeover despite the hostility between their camps. Solace joins other Partheni prisoners. Ash identifies an unfinished ark, number nine, as the prison for the Intermediaries.");
scene(lords,"seat","An Essiel petition","Chapters 10, 12 and 14 · the Seat of Record and the audience above the shaft",[lordsText],
  "Olli sees Aklu crawl to the shaft and address the Essiel overhead. His attendant will translate only the gist. Aklu seeks the power to punish an affront.");
scene(lords,"tow","A ship in the claw","Chapter 14 · Olli names the disc and brings it out of unspace",[lordsText],
  "Olli calls the small nameless disc the Razor’s Edge. Aklu and his attendant fit inside. The Vulture God grips the disc with its salvage arm and carries it through unspace to Estoc.");
scene(lords,"release","The ark opens","Chapter 15 · Havaer calls to Colvari at the cells and boards the shuttle",[lordsText],
  "Havaer helps Idris off the table. At his order Colvari opens the cells. Andecka leads the prisoners out. By the time Havaer pushes to the front of the shuttle, Idris is already steering it out of the hangar.");
scene(lords,"estoc","Aklu’s bait","Chapter 17 · the Vulture God approaches the Eye and Idris explains the lure to Kris",[lordsText,estoc],
  "Idris recognises what Aklu has made in unspace, the impression of a vast concentration of minds. The Architects respond to it. Olli is racing the Vulture God back to the Eye as Idris prepares to flee.");
scene(lords,"crux","A break in memory","Chapters 19–20 · Trine and the Hiver assembly at Crux",[lordsText],
  "The injured Trine reads a warning about memory etched inside their frame. Later Idris meets a Hiver who has Trine’s knowledge, face and voice. He feels the break in continuity all the more keenly for the resemblance.");
scene(lords,"anchor","A moving anchor","Chapters 22–24 and 28 · the attack at Crux and the account of the lost anchor",[lordsText],
  "The ship meant to anchor the expedition in real space breaks apart at Crux. The Vulture God takes its place. With Junior at the controls the crew must keep moving as the Architects pursue them.");
scene(lords,"bargain","Kris hears an offer","Chapter 30 · a threat turns into a negotiation",[lordsText],
  "The masters offer terms. Kris starts to think like a lawyer. If they could do something worse, why have they held back? She suspects the two people who went deeper are still causing trouble.");
scene(lords,"hold","Solace holds on","Chapter 32 · the exchange of places in the ruins",[lordsText],
  "Solace holds the ground Idris has given her. He returns and sends her back to her body despite her protests. From the place she kept for him he calls on the Architects to resist.");
scene(lords,"presence","The Presence","Chapter 32 · Idris introduces himself, compared with the review and the publisher",[lordsText,lordsReview,lordsPublisher],
  "The review identifies the Presence with the power directing the Architects. Idris encounters two distinct forces. He draws the Presence towards him until it turns and sees the masters sheltering in its shadow.");
scene(lords,"bed","A bedside visit","Chapters 33–34 · Kris visits the Liaison Board and later sees the statues",[lordsText],
  "Nearly two months after the return, the doctors report no brain activity. Kris believes Idris’s mind is elsewhere. His body is still alive at the time of the reunion on Berlenhof. He has yet to wake.");
scene(lords,"salute","Andecka’s salute","Chapter 34 · the survey ship passes beyond Berlenhof’s mass shadow",[lordsText],
  "In unspace Andecka hears a warning where she used to feel only fear. Other Intermediaries can call to each other through the Presence. She salutes Idris, unsure whether he has mastered it or become part of it.");

// Assemble only the sources used in each view. Visits use the book’s own
// numbering, while timeline events and openable marks use the shared list.
function index(ids) {
  const sourcesFor = book => unique(ids.flatMap(id => {
    const row = scenes.get(id);
    return !book || row.book === book ? row.sources : [];
  }));
  const sources = sourcesFor();
  const books = novels.map(book => ({title:book.title, limits:book.limits, sources:sourcesFor(book), routes:[]}));
  const claim = id => {
    const {book, name, locator, note, sources:refs} = scenes.get(id);
    return {id, name, locator, note, books:[book.title], refs:refs.map(s => sources.indexOf(s))};
  };
  const combine = (from, to) => {
    const a = claim(from), b = claim(to);
    assert.deepEqual(a.books, b.books);
    return {books:a.books, locator:unique([a.locator, b.locator]).join(" · "), refs:unique([...a.refs, ...b.refs])};
  };
  return {sources, books, claim, combine};
}

// Each star map changes scale between scenes. Interrupted passages have no
// drawn lane. A cut in the comic and a missed Throughway leave different gaps.
function chart(pins, titles) {
  const anchors = {}, settlements = {}, passages = [], lanes = [];
  for (const [key, [name,x,y,dy=27]] of Object.entries(pins)) {
    anchors[key] = [x,y];
    settlements[name] = {at:anchors[key],offset:[0,dy],major:true};
  }
  const name = key => pins[key][0];
  function journey(book, title, note, visits) {
    book.routes.push({name:title, note, stops:visits.map(v => v.place), major:true, visits,
      refs:unique(visits.flatMap(v => v.refs))});
  }
  function leg(first, last, bend, mode="starship") {
    const ends = {from:name(first), to:name(last), directed:true};
    if (typeof bend === "string") {
      passages.push({...ends, break:bend});
      return;
    }
    const [x,y] = anchors[first], [u,v] = anchors[last];
    const via = Array.isArray(bend) ? bend : [[(x+u)/2, (y+v)/2+bend]];
    passages.push({...ends,via,mode});
    lanes.push({points:[anchors[first],...via,anchors[last]],minZoom:1,kind:"hyperlane"});
  }
  const body = (key,r,tint,kind="terrestrial") => ({name:name(key),at:anchors[key],r,kind,tint});
  return {map:{anchors,passages,places:{settlements,titles}}, anchors, lanes, name, journey, leg, body};
}

function sky() {
  const pins = {
    vanguard:["Vanguard",447,101],dock:["Pythia returns",597,80],lift:["Lift",737,101],
    bridge:["Bridge",853,84],pods:["Escape pods",984,97],hospital:["Berlenhof",1227,102,52],
    shuttle:["Wu Zhao",97,171],berth:["Shuttle berth",221,153],quarters:["Quarters",342,182],
    unsunlit:["Underside",462,165],ash:["Lune Station",592,157],orders:["Docking bay",718,182],
    departure:["Amraji",860,179,46],beds:["Unspace crossing",676,278],neighbours:["Other colonies",436,273],
    found:["The Gamin",1263,199,-25],void:["Deep void",834,304],approach:["Idris emerges",986,282],
    burn:["Mass drives",1101,298],shear:["Brachators",1248,282],
    huei:["Huei-Cavor",82,312,21],find:["Oumaru",182,297,21],coffin:["Coffin",282,314,21],
    orbital:["Lung-Crow",389,321,21],joan:["Dark Joan",516,316,21],tarekuma:["Tarekuma",603,320,21],
    intercept:["Intercept course",766,344,21],hail:["Jericho",915,347,21],
    terminus:["Anchortown",1074,338,21],jericho:["Trine’s dig",1240,343,21],
    ruins:["Arc Pallator",114,443,54],temple:["The Temple",303,439],
    lab:["Criccieth’s Hell",538,438,56],orbit:["In orbit",710,431],
    clerk:["Clerk",871,428],creditor:["Creditor",977,405],packet:["Packet ship",1091,423],sale:["Broker",1283,463],
    drill:["Hismin’s Moon",764,564,53],pad:["Griper",903,548],camera:["Airlock",1018,564],
    market:["Drill 17",1146,536],bar:["Skaggerak",1283,564],
    return:["Far Lux",97,574],hugh:["Berlenhof again",204,548],ossa:["Ossa",310,582],
    nillitik:["Nillitik",409,553],joint:["Joint colony",506,581],cirixia:["Cirixia",627,549],
    warning:["Assur",117,746,63],castigar:["Transport offer",293,724],
    helm:["Pinpoint of light",462,742],loop:["Holding loop",651,715],pair:["Intercept",799,757],
    seat:["Seat of Record",952,717],tow:["Razor’s Edge",1097,752],estoc:["Estoc",1259,762,55],
    law:["Legal team",199,880],arrival:["One Throughway",438,854],yards:["Ark yards",662,886],arks:["Half-built hulls",869,866]
  };
  const titles = {
    "Shards of Earth":[534,42,0,20,"polity"],
    "Trost brings Idris to safety":[1037,42,0,16,"region"],
    "Solace seeks Idris":[221,238,0,18,"polity"],
    "The Gamin goes missing":[1057,177,0,16,"region"],
    "Over 122 years since Earth":[1036,235,0,15,"region"],
    "Eyes of the Void":[206,369,0,20,"polity"],
    "Temple in transit":[371,397,0,13,"region"],
    "The laboratory":[551,378,0,16,"region"],
    "The broker":[1244,409,0,15,"region"],
    "Worlds in the dispatches":[324,522,0,15,"region"],
    "Havaer at the rig":[1063,498,0,16,"region"],
    "Lords of Uncreation":[249,653,0,20,"polity"],
    "Grave joins Andecka":[686,656,0,16,"region"],
    "Aklu’s diversion":[1149,665,0,18,"polity"],
    "Kris returns to the yards":[431,811,0,16,"region"],
    "A decoy in unspace":[1158,873,0,17,"region"],
    "The Architects arrive":[1158,905,0,15,"region"]
  };
  const {map,anchors,lanes,journey,leg,body,name} = chart(pins,titles);
  const {sources, books} = index([...Object.keys(pins),"theft","salvage","machine","plea","escape"]);
  const items = {departure:"departure",found:"found",salvage:"salvage",ruins:"ruins",lab:"machine",pair:"plea"};
  function visit(id) {
    const {book, name:label, locator, sources:refs, note} = scenes.get(id);
    const local = books[novels.indexOf(book)].sources, item = items[id];
    const target = item ? "#final-architecture-signals?item="+item : "#final-architecture-timeline?event="+id;
    const key = {salvage:"found",escape:"departure",theft:"orbital"}[id] || id;
    return {id:"signal/"+id, place:name(key), label, locator, refs:refs.map(s => local.indexOf(s)), note,
      links:[{label:item ? scenes.get(item).name : label, hash:target}]};
  }
  const route = (i,title,note,...ids) => journey(books[i],title,note,ids.map(visit));
  route(0,"Solace’s shuttle","The journey switches from a diplomatic shuttle to a private meeting on foot. Ash catches Solace on the dry-dock gantry.",
    "shuttle","berth","quarters","unsunlit","ash","orders");
  route(0,"The lost freighter","The Gamin misses Roshu. The course from departure to discovery remains unknown.",
    "departure","found");
  route(0,"The Vulture God","The pilot uses different drives for a long crossing, a burn and a sideways correction. A year after the Corps, Idris reaches the beacon.",
    "void","approach","burn","shear","salvage");
  route(0,"The survivor of the Pythia","The Pythia brings Idris back from the vanguard. Trost escorts him to the bridge and later puts him first in the evacuation.",
    "vanguard","dock","lift","bridge","pods","hospital");
  route(0,"Amraji’s other ships","Survivors reach unnamed colonies. Their hurried crossing explains how flight can hurt even the people who make it through.",
    "escape","beds","neighbours");
  route(0,"The Oumaru in tow","A commission at Huei-Cavor takes the salvager away from the crowded orbitals. To bring the wreck in quietly, Idris has to put one tow inside another.",
    "huei","find","coffin","orbital");
  route(0,"After the stolen ship","A packet carried by the Sark points to Tarekuma. The Dark Joan leaves Lung-Crow to get ahead of the Vulture God. The pursuit brings Idris into range of an interceptor.",
    "theft","joan","tarekuma","intercept");
  route(0,"Jericho from above","A frigate hails the arrivals. At the elevator the crew descends into the political struggle over the planet. The sequel recalls what Idris finds at the dig.",
    "hail","terminus","jericho");
  route(1,"Idris under guard","The Temple becomes a ship. The picture Kris sees shows an unfamiliar landing site. Only later can Idris name the world where he wakes. His own escape takes part of the building with him.",
    "ruins","temple","lab","orbit");
  route(1,"Havaer’s search","Havaer leaves the Griper, checks for familiar faces and finds that his rivals are a step ahead.",
    "drill","pad","camera","market","bar");
  route(1,"The leaked records","Follow the change of hands in Laery’s account. The seller’s route after the packet ship remains unknown.",
    "clerk","creditor","packet","sale");
  route(1,"The renewed attacks","Read the order of Havaer’s reports. The separate targets give no continuous flight path. News of Cirixia is already months old.",
    "return","hugh","ossa","nillitik","joint","cirixia");
  route(2,"The Skipjack","As Staven flies out, a freighter links into the evacuation. The looping approach gives Grave time to join Andecka.",
    "warning","castigar","helm","loop","pair");
  route(2,"Olli’s return","The salvager carries an Essiel weapon back through unspace. Aklu’s bait brings the Architects to Estoc while Olli races to rejoin the Eye.",
    "seat","tow","estoc");
  route(2,"Kris’s shuttle","The legal team comes back from negotiations. A first-time traveller sees what the programme to save a fraction of humanity costs.",
    "law","arrival","yards","arks");
  leg("vanguard","dock",-9);
  leg("dock","lift",8,"land");
  leg("lift","bridge",6,"land");
  leg("bridge","pods",-10,"land");
  leg("pods","hospital","The prologue cuts from the evacuation order to a hospital on Berlenhof. The descent is unseen.");
  leg("shuttle","berth",-8);
  leg("berth","quarters",-8,"land");
  leg("quarters","unsunlit",9,"land");
  leg("unsunlit","ash",-8,"land");
  leg("ash","orders",-8,"land");
  leg("departure","found","The Gamin strays from the Throughways. The history jumps to its discovery over seventy years later.");
  leg("departure","beds",[[816,233],[743,268]]);
  leg("beds","neighbours",-18);
  leg("void","approach",-11);
  leg("approach","burn",7);
  leg("burn","shear",11);
  leg("shear","found",[[1276,241]]);
  leg("huei","find","Idris searches in unspace. The indexed passages leave the distance and bearing of the wreck open.");
  leg("find","coffin",6);
  leg("coffin","orbital",-8);
  leg("orbital","joan","The crew lose the Vulture God and investigate at the docks before Solace brings them to the Dark Joan.");
  leg("joan","tarekuma",7);
  leg("tarekuma","intercept","The account follows Kris to the audience and Idris into battle. The readings leave their precise departure point open.");
  leg("hail","terminus","The challenge is in the Jericho system. The next mapped location is the elevator terminus.");
  leg("terminus","jericho","Trine contacts Solace near the elevator. The surviving passages give no detailed overland route to the dig.");
  leg("ruins","temple",-10,"land");
  leg("temple","lab","A picture shows green plants beyond the Temple. The account resumes with Idris waking in a different room. A direct flight to Criccieth’s Hell would skip the gap.");
  leg("lab","orbit",-14);
  leg("drill","pad",-9);
  leg("pad","camera",-8,"land");
  leg("camera","market",6,"land");
  leg("market","bar",-6,"land");
  leg("clerk","creditor","A change of hands as described by Laery. Her account gives no location for the creditor.");
  leg("creditor","packet","The packet ship is headed for Nillitik. How the records got aboard remains unclear.");
  leg("packet","sale","Laery suspects a sale after the fall of Nillitik. Kenyon contacts the broker two worlds along the chain.");
  leg("return","hugh","Far Lux falls. The next attack Havaer recalls is repelled at Berlenhof.");
  leg("hugh","ossa","Ossa appears among the later losses. There is no account of the transit.");
  leg("ossa","nillitik","These are two entries on the list of losses. Which Architect struck each one is unclear.");
  leg("nillitik","joint","The next target in the report still lacks a name. The report gives no itinerary.");
  leg("joint","cirixia","A delayed report reaches Havaer at the rig. Cirixia may have fallen earlier.");
  leg("warning","castigar",-9);
  leg("castigar","helm",-6);
  leg("helm","loop",[[551,728],[613,682],[661,682]]);
  leg("loop","pair",[[621,746],[694,769]]);
  leg("seat","tow","The audience ends and the narrative resumes with the disc already acquired. The handover is unseen.");
  leg("tow","estoc",-14);
  leg("law","arrival",-20);
  leg("arrival","yards",14);
  leg("yards","arks",6);
  return {...shared, id:group, name:"Signals across the void", sources, books, ...map,
    note:"Each book has its own band. Dashed curves follow ships or local movements. Separate pins mark reports, cuts and missing journeys. Positions and sizes are schematic. Rings mark the Gamin’s beacon. The last band separates the Assur mission from Kris’s route to Estoc.",
    geography:{
      chart:"stars", allEstimated:true, scale:{label:"Separate encounters · schematic distances"},
      core:anchors.found, lanes,
      arms:[[[25,566],[210,414],[345,398],[510,441],[678,654],[874,715],[1020,710],[1357,546]],
        [[1113,18],[1262,94],[1338,250],[1303,396]]],
      bodies:[body("hospital",30,"#79968b"), body("departure",27,"#c4864d"), body("ruins",37,"#76a7a5"),
        body("lab",40,"#c96649"),body("drill",33,"#9a9fba","moon"),body("warning",44,"#628dbe"),body("estoc",34,"#ae7642")],
      orbits:[...[33,52,72].map(r => ({center:anchors.found,r,kind:"zone"})),
        {center:anchors.lab,rx:172,ry:59},{center:anchors.estoc,rx:85,ry:62,angle:-20}]
    }};
}

// Each segment counts selected moments in the telling. A remembered war
// cannot set the scale of a later abduction or of a moment of contact.
function chronicle() {
  const moments = [
    ["defence","motion","War year 78","battle"],
    ["vanguard","signal","First assault"],
    ["dock","motion","Pythia"],
    ["lift","voice","In the lift"],
    ["bridge","signal","Under fire"],
    ["pods","motion","Evacuation"],
    ["hospital","voice","After the battle"],
    ["peace","signal","6 years later","milestone"],
    ["recall","motion","39 years later"],
    ["viewport","signal","40 years apart","revelation"],
    ["shuttle","motion","Transfer"],
    ["berth","motion","Docking"],
    ["quarters","signal","Refusal"],
    ["unsunlit","motion","Dry dock"],
    ["ash","voice","Gantry"],
    ["orders","motion","Report to Tact"],
    ["earth","voice","Retrospect","apocalypse"],
    ["escape","motion","51 After"],
    ["beds","signal","Evacuation"],
    ["neighbours","motion","Other colonies"],
    ["departure","motion","51 years later","milestone"],
    ["beacon","signal","Off course"],
    ["found","signal","Over 70 years later","discovery"],
    ["void","motion","Deep void"],
    ["approach","signal","A year later"],
    ["burn","motion","First manoeuvre"],
    ["shear","motion","Change of course"],
    ["salvage","voice","Since Earth","revelation","inferred"],
    ["match","signal","Rollo’s report"],
    ["seizure","voice","PT55–56"],
    ["huei","motion","PT75"],
    ["find","signal","PT81"],
    ["coffin","motion","PT88"],
    ["orbital","voice","PT90"],
    ["theft","signal","PT118"],
    ["joan","motion","PT137"],
    ["tarekuma","voice","PT155"],
    ["intercept","signal","PT166"],
    ["hail","signal","PT213"],
    ["terminus","motion","PT220"],
    ["jericho","signal","Eyes · ch. 8"],
    ["wreck","voice","PT321"],
    ["second","motion","PT419","battle"],
    ["offer","voice","PT424"],
    ["drill","signal","Chapter 1"],
    ["lux","voice","First war"],
    ["return","voice","About 50 years later","battle"],
    ["nillitik","motion","On the border"],
    ["pad","motion","Griper lands"],
    ["camera","signal","Search"],
    ["clerk","voice","Briefing"],
    ["creditor","voice","Leak"],
    ["packet","motion","Nillitik bound"],
    ["market","motion","Above the mine"],
    ["ossa","voice","Losses"],
    ["joint","signal","Joint colony"],
    ["cirixia","signal","News arrives","discovery"],
    ["hugh","voice","Recollection"],
    ["bar","motion","At the Skaggerak"],
    ["sale","signal","The broker"],
    ["cylinder","signal","Chs. 5–6"],
    ["grave","signal","Trials"],
    ["invitation","voice","Ch. 6"],
    ["ruins","motion","Survey"],
    ["scheme","voice","Ch. 12"],
    ["temple","motion","Ch. 15"],
    ["image","signal","Ch. 17"],
    ["lab","motion","Ch. 19","milestone"],
    ["trail","voice","Search"],
    ["machine","signal","Laboratory","discovery"],
    ["nursery","signal","Ch. 32"],
    ["orbit","motion","Escape"],
    ["call","voice","Ch. 33"],
    ["capacity","signal","Page 3"],
    ["warning","motion","Chapter 1"],
    ["castigar","signal","Pages 5–6"],
    ["helm","motion","Page 6"],
    ["loop","motion","Pages 9–10"],
    ["pair","voice","Pages 9–14","convergence"],
    ["plea","voice","Page 14","revelation"],
    ["evidence","signal","Page 14"],
    ["withdrawal","motion","Page 15","milestone"],
    ["choices","voice","Page 16"],
    ["law","voice","On Berlenhof"],
    ["arrival","motion","Approach","milestone"],
    ["yards","motion","Planetary orbit"],
    ["arks","signal","The hulls"],
    ["host","voice","Recollection"],
    ["well","signal","At the Eye"],
    ["coup","motion","Estoc"],
    ["seat","voice","Ch. 14"],
    ["tow","motion","Return"],
    ["release","motion","Ch. 15"],
    ["estoc","signal","Ch. 17"],
    ["crux","voice","Ch. 20"],
    ["anchor","motion","Flight"],
    ["bargain","voice","Ch. 30"],
    ["hold","motion","Ch. 32"],
    ["presence","signal","Ch. 32","revelation"],
    ["bed","voice","Ch. 33"],
    ["salute","signal","Ch. 34"]
  ];

  const {claim, combine, sources, books} = index(moments.map(([id]) => id));
  const events = moments.map(([id, track, date, kind, certainty = "canonical"], i) => {
    const segment = scenes.get(id).book.id;
    return {...claim(id), track, date, t:i+1, readingOrder:i+1, segment, era:segment, major:!!kind, kind:kind || "milestone", certainty};
  });
  const segments = [], eras = [];
  novels.forEach((book, i) => {
    const rows = events.filter(e => e.segment === book.id);
    const range = {id:book.id, t0:rows[0].t-.5, t1:rows.at(-1).t+.5};
    segments.push({...range, mode:"linear", weight:rows.length, breakAfter:i<2});
    eras.push({...range, segment:book.id, label:book.route});
    function follow(name,note,first,last) {
      const section = rows.slice(rows.findIndex(e => e.id===first), rows.findIndex(e => e.id===last)+1);
      const evidence = unique(section.flatMap(e => e.refs.map(j => sources[j])));
      books[i].routes.push({name,note,stops:section.map(e => e.name),refs:evidence.map(url => books[i].sources.indexOf(url))});
    }
    if (book === shards) {
      follow(book.route,"The flight of the other ships sets the Gamin’s disappearance in context. Count from Earth to its recovery.","earth","match");
      follow("Trost and the survivor","Watch a signal on the fleet’s display become a person in Trost’s hands.","defence","recall");
      follow("Solace on escort duty","The refusal at Lune forces a change of plan. Ash can offer a lead that official channels will never supply.","viewport","orders");
      follow("A claim and a theft","The crew fend off a claim to Idris himself. At the next commission they lose the salvager and its tow.","seizure","theft");
      follow("What Trine can prove","The pursuit leads to the people claiming the cargo. Trine’s evidence later changes what the Oumaru can tell them about a second war.","joan","offer");
    } else if (book === eyes) {
      follow(book.route,book.limits,"ruins","call");
      follow("Two readings of a record","A sealed cylinder and gaps in a candidate’s recordings give Havaer and Idris separate puzzles.","sale","scheme");
      follow("The visits to Far Lux","Havaer remembers two wars while the Griper comes in to land.","drill","camera");
      follow("Secrets come to market","The narrative returns to the briefing. News of another wrecked world interrupts the hunt for the seller.","clerk","sale");
    } else {
      follow(book.route,"The crews need time to load the ships. Grave joins Andecka, but who is the Architect addressing?","capacity","choices");
      follow("Lawyers and salvagers","The view of the arks sends Kris back to the history of the Cartography Corps discovery.","law","host");
      follow("Back to the Eye","An ark serves as a prison. While Olli brings an Essiel weapon back to Estoc, Havaer and Colvari try to bring back the people who can pilot the Eye.","well","estoc");
      follow("The last passage","The expedition at Crux separates the crew in real space from their friends in the depths. Compare the two accounts of Idris after they return.","crux","salute");
    }

  });
  const tracks = [
    {id:"motion", label:"Passage", sublabel:"Who moves", kind:"thread", tint:"#206271"},
    {id:"signal", label:"Signals", sublabel:"What gets through", kind:"thread", tint:"#95602a"},
    {id:"voice", label:"Accounts", sublabel:"Who can tell", kind:"thread", tint:"#8b3245"}
  ];
  const link = (from, to, kind, label, note, certainty = "canonical") =>
    ({from, to, kind, label, shortLabel:label, note, certainty, ...combine(from, to)});
  const links = [
    link("lift","bridge","causal","To the bridge","The order to escort Idris brings him to the display just as the ship goes on the attack."),
    link("orders","earth","retrograde","Back to Earth","After Ash’s message, the story looks back to the loss of Earth and the flight from Amraji."),
    link("departure","found","time-jump","Over 70 years","The freighter’s history passes over an interval longer than seventy years."),
    link("found","salvage","time-jump","One more year","The Cartography Corps found the Gamin a year before the salvage ship reached it."),
    link("drill","lux","retrograde","The first war","The ships at Drill 17 prompt a look back at the fate of Far Lux."),
    link("camera","clerk","retrograde","The briefing","The search at the dock gives way to Laery’s account of the leak."),
    link("lab","machine","causal","From the lab","The Machine extends Idris’s sight while he remains on the planet."),
    link("machine","nursery","causal","A shared view","The Machine reveals the birthplace of the Architects to Idris and Ahab. They disagree on what to do about it."),
    link("pair","plea","convergence","An answer","Both petitioners appeal. Andecka hears a plea in return."),
    link("arks","host","retrograde","A past find","The scale of the arks reminds Kris of a discovery in a system without planets."),
    link("seat","estoc","causal","A false signal","The device obtained by Aklu simulates a population in unspace. Architects come to Estoc in force.")
  ];
  const note = "Read the novels from left to right. Solace’s forty years measure two views of Earth. The Gamin’s history then takes us back to Earth’s destruction. At Drill 17 Havaer remembers two encounters at Far Lux. At Assur Andecka has only moments to interpret an answer.";
  const ticks = [["defence","Berlenhof"],["viewport","Lune"],["departure","Amraji"],["salvage","Salvage"],
    ["camera","Drill 17"],["cirixia","Cirixia"],["machine","Machine"],["plea","Assur"],["arrival","Estoc"],["presence","Ending"]]
    .map(([id,label]) => {
      const {segment, t} = events.find(e => e.id === id);
      return {segment, t, label, major:true};
    });
  return {...shared, id:group+"-timeline", name:"How long was the silence?", sources, books, note,
    geography:{chart:"timeline", archetype:"chronicle", cartouche:[700,40], calendar:"Order of the telling",
      chronology:{basis:note, refs:sources.map((_, i) => i),
        uncertainty:"Steps count episodes and recollections. PT numbers mark ebook locations in Shards. Memories in the sequels supplement those passages. The Gamin’s missing years give only a lower bound. Andecka leaves Idris’s exact relation to the Presence open."},
      scale:{unit:"passage", xLeft:168, xRight:1340, breakGap:27, segments}, tracks, events, eras, axis:{ticks}, links,
      annotations:[
        {at:[204,169],width:277,title:"A lower bound",text:"Earth fell 51 years before the flight. Add over 70 years to discovery and one more to salvage. The publisher allows only eighty in all."},
        {at:[686,169],width:204,title:"Three ways of counting",text:"Havaer recalls about fifty years between encounters. The publisher gives forty years of absence. The author gives eighty of peace."},
        {at:[1110,169],width:210,title:"The unanswered question",text:"Andecka understands the Architect. She still cannot tell who should have heard it."}
      ]}};
}

// The ruler is interrupted, the lens widens and the reply divides. These
// are three different kinds of reach, with no common scale or flight path.
function signals() {
  const {sources, books, claim, combine} = index(["earth","departure","found","salvage","ruins","lab","machine","nursery",
    "pair","plea","withdrawal","presence"]);
  const spec = [];
  let current = shards;
  const add = m => spec.push({books:[current.title], ...m});
  const text = (x,y,text,size,style="label",tint="ink") => add({mark:"text", at:[x,y], text, size, style, tint});
  const points = pts => pts.map(p => p.map(round));
  const rule = (pts,tint="ink",weight=1.5,line="solid") => add({mark:"rule", points:points(pts), tint, weight, line});
  const wash = (pts,tint,weight=1.5) => add({mark:"shape", points:points([...pts,pts[0]]), fill:tint, tint, weight});
  function card(id, x,y,w, title, text, tint, size=24, src=id, shape="plain", h=66) {
    add({mark:"card", ...claim(src), id, name:id===src ? scenes.get(src).name : title,
      box:[x-w/2,y-h/2,w,h], title, text, tint, size, shape});
  }
  function edge(from,to,src,dst,name,note,line="solid",tint="teal",arrow="end") {
    add({mark:"link", id:from+"-"+to, from, to, ...combine(src,dst), name, note, tint, line, weight:3, arrow});
  }

  text(210,78,shards.title,17,"heading");
  text(210,118,"How long since Earth?",31,"title","blue");
  text(1139,80,"Pan Macmillan gives eighty years",19,"caption");
  text(1139,114,"The wreck rules that out",25,"title","red");
  // Intervals are named brackets. The gap belongs inside the middle bracket.
  const bracket = (x1,x2) => rule([[x1,232],[x1,214],[x2,214],[x2,232]],"blue",2.5);
  bracket(108,348);
  rule([[348,232],[348,214],[622,214]],"blue",2.5);
  rule([[652,214],[718,214],[718,232]],"blue",2.5);
  for (const x of [626,640]) rule([[x,222],[x+9,206]],"red",3.5);
  bracket(718,913);
  text(228,199,"51 years",24,"title","blue");
  text(532,199,"Over 70 years",28,"title","red");
  text(815,199,"One year",22,"title","blue");
  for (const [x,shape] of [[108,"cross"],[348,"square"],[718,"ring"],[913,"diamond"]])
    add({mark:"dot",shape,tint:"blue",at:[x,241],r:6});
  card("earth",108,286,150,"Earth falls","The starting point","blue");
  card("departure",348,286,240,"Amraji","The Gamin leaves","blue");
  card("found",718,286,195,"The Corps","Finds the wreck","blue");
  card("arrival",913,286,178,"Vulture God","Idris arrives","blue",24,"salvage");
  card("salvage",1185,244,347,"Over 122 years","From Earth’s fall to salvage","red",43,"salvage","round",95);

  current = eyes;
  text(209,387,eyes.title,17,"heading");
  text(209,425,"How far can Idris see?",31,"title","teal");
  card("ruins",172,520,226,"Arc Pallator","Ruins press on unspace","teal",28);
  for (const x of [320,339]) rule([[x,548],[x+20,490]],"ink",2.5);
  text(340,586,"Temple escapes",19,"caption");
  card("lab",492,519,237,"Criccieth’s Hell","His captors bring him here","teal",29);
  card("machine",735,518,195,"The Machine","Idris looks out","teal",27,"machine","round",83);
  // A biconvex lens with a fan opening onto the nursery, all in section.
  const arc = Array.from({length:21},(_,i) => [895 + 27*Math.sin(Math.PI*i/20),406+i*11.2]);
  wash([...arc,...arc.slice(1,-1).reverse().map(([x,y]) => [1790-x,y])],"teal",2);
  for (const s of [-1,1]) {
    rule([[832,518+s*17],[873,518+s*49],[919,518+s*49],[1320,518+s*113]],"teal",2);
    rule([[838,518+s*9],[871,518+s*36],[921,518+s*36],[1306,518+s*89]],"teal",1);
  }
  text(1139,401,"Unspace",20,"heading","teal");
  for (const [w,h] of [[134,57],[147,66]]) rule([...ring(1154,518,w,h,72),[1154+w,518]],"violet",1.5);
  card("nursery",1154,518,210,"A nursery","Idris and Ahab see it","violet",29);
  text(698,608,"The observer stays in the laboratory",21,"caption","teal");

  current = lords;
  text(222,681,lords.title,17,"heading");
  text(222,721,"Who is the plea for?",31,"title","violet");
  card("andecka",157,787,180,"Andecka","Aboard the Skipjack","teal",25,"pair");
  card("grave",157,883,180,"Grave","Aboard the Gran Brigitte","teal",25,"pair");
  // Facets surround the answering mind. Both dotted alternatives are
  // addressed from that same mind. Neither continues into the ending.
  const crystal = [[351,837],[392,759],[501,738],[610,759],[651,837],[594,909],[409,909]];
  wash(crystal,"violet",2);
  rule([[351,837],[397,790],[501,738],[606,790],[651,837],[575,880],[409,909],[397,880],[351,837]],"violet",1);
  rule([[392,759],[397,790],[606,790],[610,759]],"violet",1);
  rule([[409,909],[429,879],[575,880],[594,909]],"violet",1);
  card("plea",501,834,236,"The Architect","Andecka hears it plead","violet",32);
  card("listeners",830,786,250,"Intermediaries?","Andecka and Grave","violet",26,"plea");
  card("masters",830,883,250,"Its masters?","Their motives remain hidden","violet",26,"plea");
  edge("andecka","plea","pair","plea","Andecka appeals","Andecka tries to make the Architect aware of the people below.");
  edge("grave","plea","pair","plea","Grave joins her","Grave and Andecka make a joint appeal.");
  edge("plea","listeners","plea","plea","The two petitioners?","Hearing a reply need not mean it was intended for them.","dotted","violet","none");
  edge("plea","masters","plea","plea","The masters?","Andecka considers another audience. She cannot decide between them.","dotted","violet","none");
  rule([[980,704],[980,912]],"ink",1);
  card("withdrawal",1171,751,326,"Contact breaks","The Architect withdraws","violet",29);
  card("presence",1171,862,326,"The Presence","Turns on the masters","ink",27,"presence","page",83);
  return {...shared, id:group+"-signals", name:"At the limit of sight", sources, books,
    note:"The broken bracket leaves room for the unknown years. The lens marks a view into unspace. Ahab and Idris see a nursery. At Assur two voices meet a single mind. Either dotted line might carry its reply. The Presence later turns on the masters.",
    geography:{chart:"diagram", archetype:"board", preferDark:true, cartouche:[700,97],
      subtitle:"A wreck, a lens and a plea", spec}};
}

// The graphic novel has a different author credit and three short, separated
// previews. Keep its claims apart from the trilogy even where the aliens recur.
const child = group + "-child";
const comic = {...shared, title:"Salvation’s Child", author:"Adrian Tchaikovsky and Mike Collins"};
const [comicPublisher, opening, breach, designs, interview, castigar] = urls({id:"salvations-child"});
const ayou = "https://www.polygon.com/salvations-child-preview-final-architecture-prequel/";
const warSources = [interview, eyesText, lordsText, preview, orbitText, assur, heyne];
const panels = {
  siren: ["The siren", "Page 7 · panels 1–2",
    "One long sound runs over the gutters. It has already begun in the first panel, while the woman’s eyes are still shut.", opening],
  waking: ["Eyes open", "Page 7 · panels 2–3",
    "The woman’s eyes snap open. As she sits up we can see a pack beside the bed and an evacuation poster on the wall.", opening],
  pack: ["A pack by the bed", "Page 7 · panels 4–6",
    "She gets her shoes on, shoulders the pack and reaches for the door. The siren runs on above her.", opening],
  crowd: ["The corridor", "Page 7 · panel 7",
    "The narrow frames open into a single wide panel. She comes out of her room into a stream of running people.", opening],
  loss: ["Earth falls", "Pages 8–9 · upper caption",
    "Ships lift off in the picture. The caption looks back fifty years to the Architect that reshaped Earth. Tchaikovsky places the comic during the first war.", opening, author],
  refuge: ["A first refuge", "Pages 8–9 · lower caption",
    "The survivors scatter among colonies in the Solar System. The caption gives no individual ship’s course.", opening],
  street: ["Ships take off", "Pages 8–9 · spread, launch towers",
    "Look past the woman’s raised hand. A child sits in the road and adults run towards the launch towers. Ships are already leaving above their heads.", opening],
  worlds: ["Mars and Titan", "Page 10 · panel 1",
    "The Architects reach the colonies on Mars and Titan thirty-five years before the opening evacuation. The caption names both worlds together.", opening],
  outward: ["The nearer stars", "Page 10 · panels 2–5",
    "People flee to colonies around nearby stars. The picture follows a woman towards a ship. The captions leave the destinations unnamed and the pursuit unexplained.", opening],
  pad: ["A ship on the pad", "Page 10 · panel 3",
    "As another craft ascends beside it, a ship still sits on a numbered pad. The caption carries the pursuit beyond the Solar System.", opening],
  ladder: ["A backward look", "Page 10 · panels 4–5",
    "People climb a ladder into the square hatch. The woman looks back over her shoulder at the crowd and the bright shape in the sky.", opening],
  michael: ["Where is Michael?", "Page 11 · panels 1–2",
    "Inside the crowded vessel the woman asks about Michael. The answer is another question about whether she has heard from him.", ayou],
  hold: ["No pilot", "Page 11 · panels 3–5",
    "Rows of berths flank the hold. A voice tells port control that the ship is full and still has no pilot. The speaker asks for the instruction again.", ayou],
  control: ["Clear the pad", "Page 11 · last two panels",
    "Control addresses the ship as the Ayou and insists it must leave now because the pad is needed. An immense crystalline shape hangs over the tower. This excerpt ends before launch.", ayou],
  berths: ["Two berths?", "Page 35 · opening panel in the bar",
    "The woman asks about more work in space and the possibility of two berths this time. A second passenger matters before we know what the work involves.", castigar],
  offer: ["A long contract", "Page 35 · panels 2–5",
    "Her contact has a longer posting in mind. Nonhumans are offering help, but he needs a human who can work with aliens. He asks about the Partheni.", castigar],
  sisters: ["Buying time", "Page 36 · upper panels",
    "The captions recall the Parthenon protecting ships as people scrambled to escape. The artist puts the identical faces of the sisters above a scene of battle.", castigar, designs],
  doubt: ["A debt and a fear", "Page 36 · crowd and lower left panel",
    "The narrator imagines a day when the Partheni might decide the people they defend are no longer worth the trouble.", castigar],
  charity: ["Charity’s interview", "Page 36 · last panel",
    "Myrmidon Executor Charity introduces herself and asks about the post of liaison between humans and aliens. The contact in the bar had stopped short of naming the crew.", castigar],
  school: ["An empty place", "Page 37 · first panel",
    "Children sit around a projected teacher. The woman asks why Xavi is missing from class. The teacher echoes her question.", castigar],
  invitation: ["An invitation", "Page 37 · panels 2–3",
    "She spots Xavi outside, calls her name and asks how she would like to live on a spaceship. The publisher identifies the pair as Marta and her daughter.", castigar, comicPublisher],
  escort: ["An uneasy welcome", "Page 38 · panels 1–2",
    "The Partheni escort leads Marta and Xavi past an evacuation poster. She says some humans feel unsafe dealing with a Hiver. Marta has been expecting Hanni.", castigar],
  hosts: ["Unexpected hosts", "Page 38 · lower panel",
    "The pair meet a tentacled creature and a human figure projected from a walking shell. The creators’ sketches identify the latter as Hermes, a Hiver.", castigar, designs],
  hermes: ["Hermes names the ship", "Page 39 · panel 1",
    "Hermes speaks for Captain Voss. He introduces himself as the quartermaster and logistician of a Castigar vessel, the Samark.", castigar],
  contract: ["A liaison", "Page 39 · panel 2",
    "The Parthenon has hired the Samark to take refugees to safety. Marta will be their contact aboard ship. Hermes also knows she can pilot and work on engines.", castigar],
  welcome: ["A doubtful yes", "Page 39 · panels 3–5",
    "The captain’s greeting sounds strange. Marta ventures an answer, and the projected figure of Hermes throws up his arms.", castigar],
  translation: ["A voice for humans", "Page 40 · upper left panel",
    "As the party walks on, Hermes explains how Captain Voss’s translator turns Castigar visual signals into sounds a human can pronounce.", castigar],
  craft: ["A waiting craft", "Page 40 · middle left panel",
    "The party stands below a small craft. The caption recalls how the Castigar helped humans travel between stars. The panel gives no destination for this particular flight.", castigar],
  ready: ["Ready to go", "Page 40 · lower left panel",
    "Inside, Marta checks that her daughter has said her goodbyes. Xavi smiles and tells her she is ready.", castigar],
  years: ["Three years", "Page 40 · right panel",
    "A ship rises. The caption looks ahead to three years with the Castigar. It leaves the interval to the next preview open.", castigar],

  window: ["At the window", "Page 59 · panel 1",
    "The girl calls to her mother with her hand against the window. Beyond the glass the reader can see stars. In Collins’s unlettered drawing a second hand reaches for her from behind. Only the balloon tells us whom she calls.", breach, interview],
  warning: ["The child warns", "Page 59 · panel 2",
    "The view closes in on the girl’s eyes. She warns that others are coming without naming them. We still cannot see what she fears.", breach],
  report: ["A breach in unspace", "Page 59 · panel 3",
    "A crew member wearing a headset reports a major breach in unspace. Behind her, the girl falls backwards. The report names the disturbance alone.", breach],
  reveal: ["An Architect", "Page 60 · full page",
    "Four ships look tiny against the jagged form below them. A single shout identifies an Architect. One panel and a page turn separate the warning from this view.", breach],
  order: ["Xavi’s name", "Page 61 · panel 1",
    "The crew readies the mass loom. Clarion receives an order to get the civilians off the ship. A woman runs, calling Xavi’s name. The panel gives no destination.", breach],
  brace: ["Brace for the loom", "Page 61 · panel 2",
    "The woman holds the child as a crew member warns them to brace for the mass loom. The firing is still to come in this panel.", breach],
  question: ["An unfinished question", "Page 61 · panel 3",
    "A crew member tells the mother that her daughter knew of the approach. The question about how she knew breaks off.", breach],
  sound: ["A burst of sound", "Page 61 · panel 4",
    "A sound stretches across the orange panel. Three faces contort beneath the lettering. For a moment no one speaks.", breach],
  again: ["The question returns", "Page 61 · panel 5",
    "The mother carries her daughter away. The crew member asks again how the girl knew. The preview ends before anyone answers.", breach],
  // Tchaikovsky describes Xavi's earlier appearances in the novels as
  // starting points for the comic. Their chronology has a different clock.
  probe: ["A probe", "Eyes and Lords · chronologies, 107 Before, probes",
    "A survey from Earth draws an alien ship’s attention to humanity. The machines have already reached neighbouring systems. The people who sent them will need help to make the crossing that the caption on page 40 remembers.", eyesText, lordsText, castigar],
  compact: ["Passage for settlers", "Eyes and Lords · chronologies, 107 Before, first contact",
    "The Castigar have planted little trading posts on world after world. They can offer passage to habitable planets they know. Humans have to learn what unspace is and how the Throughways cross it. Long before the Samark takes refugees, Castigar ships carry settlers.", eyesText, lordsText],
  dawn: ["First colony", "Eyes and Lords · chronologies, 91 Before, Second Dawn",
    "Second Dawn proves a hard place for human settlers. Where the Castigar see a pleasant environment, the new arrivals face a dense web of fungus-like life. Sixteen years separate this first interstellar colony from the encounter with the probes.", eyesText, lordsText],
  ocean: ["Ocean world", "Eyes and Lords · chronologies, 90 Before, Berlenhof",
    "Humans establish another offworld settlement on warm Berlenhof. Ocean covers nine tenths of it. Here the new arrivals prosper, with wealth gathering in the hands of a few families and firms. Years later this world will have two reasons to remember Xavi.", eyesText, lordsText],
  drive: ["A human drive", "Eyes and Lords · chronologies, 75 and 72 Before, industrial colonies and the first ship",
    "The Castigar ferry people to smaller colonies, many of them industrial. Demand for transport outstrips what that arrangement can sustain. Scientists from both species help to put a gravitational drive on a human ship. The first sails in 72 Before.", eyesText, lordsText],
  messenger: ["An earlier warning", "Eyes and Lords · chronologies, 5 Before, Ash arrives",
    "A Castigar ship brings Ash to Earth. Even the crew’s own species has never encountered an Architect. The warning finds few listeners willing to prepare. Xavi will face a similar problem at a window, with much less time to explain herself.", eyesText, lordsText, breach],
  exodus: ["Ships lost", "Eyes and Lords · chronologies, year 0, escape from Earth",
    "Every available ship loads people as the Architect changes Earth. Billions stay behind. Some of the vessels sent towards the colonies can carry their passengers all the way. Others founder on a voyage they never had time to prepare for.", eyesText, lordsText],
  titan: ["Two dates for Titan", "Shards · PT432, Eyes and Lords · chronologies, 15 After, and comic pp. 8–10",
    "Both chronologies put this account under 15 After, but date Titan’s loss in or around year 7. The comic counts back fifty years to Earth and thirty-five to Mars and Titan. Those captions imply a gap of fifteen.", orbitText, eyesText, lordsText, opening],
  standby: ["Bags at the ready", "Eyes and Lords · chronologies, 15 After and the undated paragraph after 51 After",
    "As colonies beyond the Solar System fall, people live on permanent alert. The wartime account describes the bag everyone keeps ready and the instructions everyone has learnt. On page 7 Collins can show both the pack and the poster before the woman reaches the door.", eyesText, lordsText, opening],
  hiver: ["The first Hiver", "Eyes and Lords · chronologies, 28 After, and the creators’ sketch of Hermes",
    "The war turns work on distributed intelligence for resource extraction towards weapons. The first Hiver joins the arsenal. The Hiver Marta encounters has another job. A projector on the six-legged shell lets a quartermaster show his passengers a human face.", eyesText, lordsText, designs, castigar],
  scouts: ["A hostile reception", "Eyes and Lords · chronologies, 43 After, approach to Clerk’s World",
    "The Hanni almost lose their first visitors to a hostile response near a human colony. The ship that survives that encounter gives Marta’s expectation on page 38 a history. She knows the Hanni as people who might come to the aid of a colony.", eyesText, lordsText, castigar],
  supply: ["Paid convoys", "Eyes and Lords · chronologies, 43 After, subsequent supply traffic",
    "After contact at Clerk’s World, Hanni ships begin to bring stores to human colonies. The service is intermittent and the carriers expect payment. Years into a war of sudden flight the colonies need supply ships even between alarms.", eyesText, lordsText],
  ferries: ["Passengers on the way out", "Eyes and Lords · chronologies, 43 After, evacuation traffic",
    "The Hanni also take people off threatened worlds. The record leaves the passengers’ destinations open. The arrangement helps explain why Marta thinks she knows who her new employers are before she gets to see a Castigar captain.", eyesText, lordsText, castigar],
  ark: ["An ark arrives", "Eyes and Lords · chronologies, 51 After, the forces already present",
    "The human and Castigar colony is full of displaced people. A Naeromathi ark has drawn a great force of human ships to Amraji. The two sides have been fighting for years over the stripping of worlds for materials. Another enemy is about to arrive.", eyesText, lordsText],
  defence: ["Time bought in battle", "Eyes and Lords · chronologies, 51 After, attack and joint defence",
    "An Architect appears. Partheni, Hivers and colonial ships attack together to give the refugees time to launch. The Naeromathi join the defenders. This battle offers an example of the work remembered on page 36. The panel itself leaves its battlefield unnamed.", eyesText, lordsText, castigar],
  half: ["Half get away", "Eyes and Lords · chronologies, 51 After, losses and the peace of Amraji",
    "The effort gets half the population off the planet. The ark is among the many ships lost in the defence. Nobody signs a treaty, yet encounters between Naeromathi and humans turn violent far less often after this battle.", eyesText, lordsText],
  gamin: ["The ship missing at Roshu", "Shards of Earth · chapter 2, Idris on the Gamin’s passengers",
    "One flight out of Amraji carries over seven hundred people. They never reach Roshu. Idris knows the Gamin as a wreck the Cartography Corps will take more than seventy years to find. Counting departures alone would make the evacuation look too successful.", preview],
  transport: ["Which refugee ship?", "Shards · PT53 and PT434, Eyes and Lords · chronologies, 68 After, comic p. 39",
    "The English Shards and Hungarian Lords call the transport Samark, as Hermes does on page 39. The Spanish Eyes reads Monumento. No version names the landing site of the little craft that rises on page 40.", orbitText, eyesText, lordsText, castigar],
  port: ["A double arrival", "Shards · PT53 and PT434, Eyes and Lords · chronologies, 68 After",
    "The Samark emerges from unspace on its way to Forthbridge Port. An Architect bears down on the ship, packed with displaced people. The later chronologies put both arrivals at the same moment.", orbitText, eyesText, lordsText],
  boats: ["Too few escape pods", "Shards · PT53, the Samark’s shuttles and the damage to the hull",
    "The crew start loading refugees into shuttles and escape pods. There are far too few places. The Architect has already begun to warp the hull when the process stops. Something aboard has interrupted the attack.", orbitText],
  heard: ["What Xavi hears", "Shards · PT53, the bridge, and PT434, Xavienne’s testimony. Eyes and Lords · 68 After",
    "On the bridge a girl holds her head, bleeding from the nose. Fifteen-year-old Xavienne says she can hear the Architect’s thoughts. On page 61 of the comic the crew have a question about her warning, and no explanation.", orbitText, eyesText, lordsText, breach],
  turn: ["An answer in motion", "Shards · PT53 and PT434, Eyes and Lords · chronologies, 68 After, the withdrawal",
    "Xavienne asks the Architect to go. It leaves the system, and an endangered port survives. The departure is the only answer recorded. The track out of the system belongs to the Architect. The refugee ship’s next port remains unknown.", orbitText, eyesText, lordsText],
  doctors: ["Working with Xavienne", "Eyes · ch. 23, Idris recognises Ash on Criccieth’s Hell, and both chronologies, 76 After",
    "Scientists work with Xavi to isolate the traits that let her make contact through unspace. Idris remembers Ash around the medical team. The traveller who once brought a warning to Earth has taken a close interest in the girl able to speak back.", eyesText, lordsText],
  cost: ["The first volunteers", "Eyes · ch. 2, the original programme, and both chronologies, 76 After",
    "Fewer than one in ten suitable volunteers survive the attempt to reproduce Xavienne’s ability with their minds intact. Idris is twenty when he comes through it. The new Intermediaries will try to repeat the feat that saved a port.", eyesText, lordsText],
  last: ["A death beside Andecka", "Lords · ch. 1, Andecka feels her scars, and both chronologies, 78 After",
    "At Assur, Andecka remembers that Xavienne died beside her on a Partheni battlecruiser defending Berlenhof. The wartime record counts three dead and two driven mad among eight Intermediaries. This time the world survives at the cost of the girl who saved Forthbridge.", assur, eyesText, lordsText],
  muster: ["First response", "Eyes and Lords · chronologies, 80 After, deployment of thirty Intermediaries",
    "The experience at Berlenhof changes the training. Thirty combat Intermediaries are now available. Wherever a new Architect appears, people go out to meet it in an effort to win the brief attention Xavi won at Forthbridge.", eyesText, lordsText],
  quiet: ["Contact at Far Lux", "Eyes and Lords · chronologies, 84 After, and Shards, prologue, the end of the war",
    "Idris and two other Intermediaries report a moment of recognition from an Architect at Far Lux. No further sightings follow in the first war. The silence gives survivors the slow work of discovering that they can put their bags down.", eyesText, lordsText, heyne],
  spindle: ["The museum in orbit", "Lords · ch. 34, Kris recalls the visit before the reunion",
    "Before meeting the others on Berlenhof, Kris visits the space museum on the Brandt Spindle. Olli has given the Vulture God to the Hugh. Among far grander exhibits the old salvager has a place where visitors can learn what its crew did.", lordsText],
  plaza: ["A late reunion", "Lords · ch. 34, Kris in Metro Gotumandi and the drinks before the walk",
    "Only Kris and Kittering made it to the dedication. A year later more friends can join them on the square in Metro Gotumandi. They have drinks within walking distance of the doorway where the Hugh now commemorates two Intermediaries.", lordsText],
  bronze: ["The newer statue", "Lords · ch. 34, Kris and Andecka cross to the council building",
    "Kris recognises the ears and scarcely anything else in the hero’s pose given to Idris. Toys and portraits lie among the flowers at his feet. Andecka goes forward, kneels and touches the metal. The older figure across the doorway is next.", lordsText],
  hand: ["Xavienne’s outstretched hand", "Lords · ch. 34, the move from the centre and Andecka’s second gesture",
    "Xavi reaches out to save Forthbridge Port, forever a girl. Her statue has moved from the central plinth to one side of the door. Andecka kneels here too. She says it brings luck. Kris suspects there is more to it.", lordsText],
  table: ["Dinner after the statues", "Lords · ch. 34, Kris listens to the stories at dinner",
    "At a restaurant Kris has wanted to try, the conversation turns to old stories. She thought the crew would stay together. Idris is missing and Olli has new work. The people who have just visited the statues will scatter again.", lordsText],
  survey: ["Aboard again", "Lords · ch. 34, Andecka returns to her Cartography Corps ship",
    "Andecka goes straight back aboard after the reunion. The small crew includes a geologist and a xenobiologist. Until she has taken them out to their field of work, even the captain is cargo from the Intermediary’s point of view.", lordsText],
  shadow: ["Beyond the mass shadow", "Lords · ch. 34, departure from Berlenhof, after the checks",
    "Andecka could take to a suspension bed for the easy stretches along the Throughways. Instead she stays awake. Once outside Berlenhof’s mass shadow, with the others asleep, she takes the ship down without the slightest ripple of gravity.", lordsText],
  answering: ["Voices in the deep", "Lords · ch. 34, Andecka’s final passage and salute",
    "The warning she feels in unspace now comes with an assurance of kinship. Through the Presence she can hear other Intermediaries and make herself heard in turn. After kneeling before two statues she salutes Idris here, in the medium Xavi first learnt to cross.", lordsText],
};
function excerpt(id, name, sources, limits) {
  const book = {title:comic.title, limits, sources, routes:[]};
  const claim = key => {
    const [name, locator, note, ...evidence] = panels[key];
    assert(evidence.every(url => sources.includes(url)));
    return {id:key, name, locator, note, refs:evidence.map(url => sources.indexOf(url)), books:[book.title]};
  };
  return {base:{...comic, id, name, books:[book], sources, note:limits}, book, claim};
}

function warningBoard() {
  const {base, claim} = excerpt(child, "One page turn", [breach, designs, opening, castigar, interview],
    "Read down page 59, across the single picture on page 60, then down page 61. The balloons paraphrase the speakers. The lower strip follows what we see. Open the last picture for the family names. Compare the flights on pages 8–9 and 36. Open each page number to see what changes between Mike Collins’s drawing, Pippa Bowland’s colours and Simon Bowland’s lettering in the author interview. Its three steps match the preview panels by their art.");
  const spec = [];
  const add = mark => spec.push({books:[comic.title], ...mark});
  const text = (x,y,text,size,tint,style="label") => add({mark:"text", at:[x,y], text, size, tint, style});
  const rule = (points,tint="ink",weight=1.5) => add({mark:"rule", points, tint, weight});
  const closed = (pts,tint,weight=1.5) => add({mark:"shape", points:[...pts,pts[0]], tint, fill:tint, weight});
  const words = (row,x,y,w,title,size,tint) => add({mark:"card", ...row, shape:"plain", title,
    box:[x-w/2,y-(size<25?18:54),w,size<25?36:108], size, tint});
  const balloon = (id,x,y,title,caption,tint,flip=false) => {
    // A tail on the lower left or right distinguishes successive speakers.
    add({mark:"shape", at:[x,y], flip, tint, fill:tint, weight:2.5,
      path:"M -27 61 Q -78 62 -115 93 L -95 52 C -186 20 -167 -67 0 -67 C 208 -67 206 65 -27 61 Z"});
    words(claim(id),x,y-10,276,title,29,tint);
    text(x,y+29,caption,20,tint,"caption");
  };
  const stage = (id,page,x,y,tint,subject,note) => {
    words({id,name:subject,note,refs:[0,4],locator:"Preview p. "+page+" · "+subject+" · interview, pencils to final page, sequence "+(page-58)},
      x,y,218,"Page "+page,24,tint);
  };
  stage("closeup",59,222,83,"blue","A change of focus",
    "A second face peers over Xavi’s shoulder. Colour floods both faces with blue. The small balloon sits to one side, leaving Xavi’s eyes to carry the warning. The lettering names no enemy.");
  text(222,135,"First the child",41,"blue");
  stage("impact",61,1178,83,"violet","The panel without a room",
    "The room disappears. Three faces hang in a dark cloud in the pencils, then stand out blue against orange. In the lettered version a long sound sweeps above them. One of the three is kneeling when the deck reappears.");
  text(1178,135,"Back to the child",41,"violet");
  for (const x of [419,981]) {
    rule([[x,55],[x,718]],"ink",1.1);
    rule([[x+6,55],[x+6,718]],"ink",1.1);
  }
  balloon("window",215,243,"She calls out","To her mother","blue");
  balloon("warning",232,428,"They are coming","The girl gives a warning","blue");
  balloon("report",215,613,"A breach","In unspace, says the crew","teal",true);

  // Like a single splash page between two sequences of panels. Each pair of
  // facets shares a point and an inner edge. No outlines come from the art.
  stage("scale",60,700,207,"red","Where to look on a full page",
    "Dark hulls nearly vanish in the lines radiating up from the spines. In colour the same ships catch white light against deep blue. The final balloon points at the cluster, locating a human voice in a vast picture.");
  const facet = (k,rx,ry) => {
    const angle = Math.PI*k/9;
    return [round(700+rx*Math.cos(angle)),round(466+ry*Math.sin(angle))];
  };
  for (let i=0; i<18; i++) {
    const root = k => facet(k,163,94);
    const point = facet(i+0.37, i%2 ? 252 : 211, i%2 ? 208 : 161);
    closed([root(i),point,root(i+1)],i%3 ? "blue" : "teal",2.2);
    rule([root(i+.5),point],"blue",1.5);
  }
  const rim = Array.from({length:36},(_,i) => facet(i/2,163,94));
  closed(rim,"red",3);
  words(claim("reveal"),700,488,250,"An Architect",43,"red");
  text(700,450,"A shout gives it a name",22,"red","caption");
  text(700,713,"One panel fills the page",25,"ink","caption");

  balloon("order",1182,243,"Xavi’s name","Her mother calls","violet",true);
  balloon("question",1165,428,"How did she…","A crew member breaks off","teal");
  balloon("again",1182,613,"How did she know?","The question returns","teal");
  words({id:"reach",name:"A hand reaches back",refs:[0,4],locator:"Page 59 · panel 1, pencils and colour",
    note:"Xavi faces the glass while a seated figure reaches out behind her. The colours pick out a white wristband at the window and a matching band on the other outstretched arm. The girl keeps her eyes on the stars."},
    232,329,232,"Two reaching hands",18,"blue");
  words({id:"distance",name:"A change of distance",refs:[0,4],locator:"Page 59 · panels 2–3, final lettering",
    note:"From a close view of the girl we move to the console. The report gains a prominent balloon beside the headset. A smaller one high in the frame marks the alarm of the woman now holding Xavi."},
    232,514,232,"Back to the console",18,"teal");
  words(claim("brace"),1171,329,292,"Brace for the loom",18,"violet");
  words(claim("sound"),1171,514,292,"Three faces in orange",18,"red");
  rule([[52,752],[1348,752]],"ink",2);
  const strip = (x,id,title,caption,note,locator,refs=[0]) => {
    words({id,name:title,note,locator,refs},x,828,328,title,30,"ink");
    text(x,875,caption,23,"ink","caption");
  };
  strip(221,"stars","Stars through glass","The danger stays out of sight",
    "The first and last panels show the window. The reader can see no approaching figure. Compare the launch towers on pages 8–9, where the crowd runs under a visible threat.", "Page 59 · panels 1 and 3 and the spread on pages 8–9",[0,2]);
  strip(700,"ships","Four small ships","Spines fill the space below",
    "Tchaikovsky compares the spines to crystal peaks. Four small ships show their scale here. Page 36 also puts craft against a bright crystalline form, in the narrator’s memory of the Partheni buying time.", "Page 60 · full page, page 36 · battle and the creators’ notes on the Architect",[0,1,3]);
  strip(1179,"family","Mother and child","She lifts the girl away",
    "The woman carries the girl away in the last panel. The character notes identify Marta Torino and her daughter Xavienne. Xavi is the name called at the top of the page.", "Page 61 · panels 1 and 5 and the Torino character sketches",[0,1]);
  return {...base, geography:{chart:"diagram", archetype:"board", preferDark:true,
    cartouche:[700,95], subtitle:"Comixology preview · pages 59–61", spec}};
}

// The captions tell a collective history. Both attacks on colonies occupy
// one caption. The two places belong in the same zone, never on a route
// from Mars to Titan, or on a personal itinerary assigned to the child.
function flights() {
  const {base, book, claim} = excerpt(child+"-flight", "Two flights from home",
    [opening, ayou, castigar, breach, designs, comicPublisher, author, interview, eyesText, lordsText, preview, orbitText],
    "The two curves at the top trace whole populations during the first war. The oval holds Mars and Titan together. Below, read three excerpts at separate scales. Follow the woman to the Ayou, the family to work with the Castigar, then the rescue at the window. The excerpts omit the Ayou’s launch, the landing after page 40 and the aftermath of the blast. The two lower rows compare named voyages in the novels, which Tchaikovsky identifies as the starting point for Xavi’s story. They use a separate clock and leave those gaps open.");
  const pins = {
    loss:["Earth",182,163,55], refuge:["Solar colonies",657,132,26], outward:["Nearer stars",1178,139,32],
    waking:["Quarters",100,312], crowd:["Corridor",280,289], street:["Street",474,301],
    pad:["Launch pad",657,319], ladder:["Ladder",858,300], hold:["Ayou hold",1065,285],
    control:["Port control",1268,317],
    berths:["Bar",96,450], charity:["Interview",249,417], school:["Classroom",422,422],
    invitation:["Rail",554,451], escort:["Concourse",740,443], hosts:["Hermes",881,420],
    craft:["Boarding",1030,428], ready:["Cabin",1162,451], years:["Ascent",1301,421],
    window:["Window",450,542], report:["Deck",683,564], brace:["In Marta’s arms",885,533], again:["Away from the glass",1157,560],

    probe:["Probes",66,705], compact:["Castigar",179,679], dawn:["Second Dawn",303,698], ocean:["Berlenhof",431,683], drive:["Outposts",545,705],
    scouts:["Clerk’s World",686,680], supply:["Convoys",824,697], ferries:["Evacuees",929,678],
    ark:["Amraji",1057,709], defence:["Ark",1140,677], half:["Liftoff",1223,696], gamin:["Gamin",1318,674],

    transport:["Samark",69,848], port:["Forthbridge",174,818], boats:["Pods",274,847], heard:["Bridge",357,818], turn:["System exit",471,848],
    spindle:["Museum",595,850], plaza:["Square",698,818], bronze:["Idris",785,843], hand:["Xavi",868,816], table:["Dinner",957,843],
    survey:["Survey ship",1079,820], shadow:["Mass shadow",1205,848], answering:["Unspace",1325,816]
  };
  const titles = {
    "50 years before the siren":[404,169,0,15,"polity"], "Earth’s survivors scatter":[409,200,0,15,"region"],
    "35 years before":[676,40,0,16,"polity"], "Mars":[521,72,0,18,"polity"], "Titan":[780,199,0,18,"polity"],
    "Beyond the Sun":[1174,55,0,20,"polity"], "The pursuit continues":[996,203,0,16,"region"],
    "The Ayou awaits a pilot":[308,247,0,19,"polity"], "Pages 7–11":[1147,241,0,16,"region"],
    "Two berths":[309,377,0,20,"polity"], "The Samark hires a liaison":[885,377,0,19,"polity"],
    "Pages 35–40":[1238,377,0,16,"region"],
    "The breach in unspace":[209,534,0,19,"polity"], "Pages 59–61":[209,565,0,16,"region"],
    "The novels    ·    Castigar crossings":[298,633,0,18,"polity"],
    "Hanni relief":[818,633,0,18,"polity"], "The siege of Amraji":[1184,633,0,18,"polity"],
    "Xavienne    ·    68 years after Earth":[270,774,0,18,"polity"],
    "The statues on Berlenhof":[781,774,0,18,"polity"],
    "Andecka sails":[1192,774,0,18,"polity"],
    "Shards and the war chronologies":[354,917,0,17,"region"],
    "Lords of Uncreation    ·    Chapter 34":[964,917,0,17,"region"]
  };
  const {map,anchors,lanes,journey,leg,body,name} = chart(pins,titles);
  const route = (title,note,...keys) => journey(book,title,note,keys.map(key => {
    const {name:label, locator, note, refs} = claim(key);
    return {id:"flight/"+key, place:name(key==="worlds"?"refuge":key), label, locator, note, refs,
      links:[{label, hash:"#"+child+"-timeline?event="+key}]};
  }));
  route("Across the Solar System","The survivors flee Earth for colonies in the same system. The caption names no landing site.",
    "loss","refuge");
  route("Beyond the Solar System","After an attack on two colonies the survivors flee again. No particular star gets a name.",
    "worlds","outward");
  route("A race to the hold","Follow the woman in yellow through the evacuation. The Ayou is still on the pad when the radio exchange ends. Port control is a voice from the tower.",
    "waking","crowd","street","pad","ladder","hold","control");
  route("Two berths","An inquiry in the bar becomes a job interview. The second berth is for the girl missing from class. The panels cut between locations.",
    "berths","charity","school","invitation");
  route("Joining the Castigar","The escort introduces a surprising crew. Keep the small craft on page 40 distinct from the vessel named in the job offer.",
    "escort","hosts","craft","ready","years");
  route("Away from the window","The crew is ordered to get civilians off the ship. The last panel still shows mother and child inside it.",
    "window","report","brace","again");
  route("Castigar crossings","Page 40 looks back to the first journeys between stars. The novels tell how a survey from Earth leads to a passenger trade. Breaks mark successive settlements, each with its own voyage.",
    "probe","compact","dawn","ocean","drive");
  route("Why Marta expects Hanni","A near disaster at first contact precedes a trade in supplies and passage off threatened colonies. These are services of the same people, with no itinerary for a particular ship.",
    "scouts","supply","ferries");
  route("The evacuation of Amraji","A joint human and Castigar colony becomes the scene of a costly rescue. The fleet engages an Architect while passenger ships scatter. One freighter can be followed only as far as its departure.",
    "ark","defence","half","gamin");
  route("Xavienne at Forthbridge","The ship arrives and a child hears a thought. The view moves aboard to follow her, then outside to follow the Architect away. This is the encounter dated in the novels. The comic’s page 59 gives no port.",
    "transport","port","boats","heard","turn");
  route("Kris remembers two Intermediaries","The last chapter of Lords brings the crew back together. Kris visits her old ship in orbit before she crosses the square with her friends to see what Berlenhof has made of Idris and Xavienne.",
    "spindle","plaza","bronze","hand","table");
  route("After the two statues","Andecka leaves dinner, boards a survey ship and finds that contact in the deep has changed again. The reunion links the history of Xavi to what another Intermediary can hear on a journey between stars.",
    "survey","shadow","answering");
  leg("probe","compact",-5);
  leg("compact","dawn","The probe encounter opens the way to paid transport. The account skips sixteen years to the founding of the first colony.");
  leg("dawn","ocean","These are successive settlements. No ship is said to leave Second Dawn for Berlenhof.");
  leg("ocean","drive","Further industrial colonies appear over the following years, with no common point of departure.");
  leg("scouts","supply","The Hanni narrowly escape. The chronology leaves an interval before the first supply voyages.");
  leg("supply","ferries","The same traders carry stores in and people out. The two services need not use the same port.");
  leg("ark","defence",-6);
  leg("defence","half","The view passes from the defenders in action to the ships getting clear of Amraji.");
  leg("half","gamin","The Gamin is one of the departing vessels. Its own crossing fails.");
  leg("transport","port",-8);
  leg("port","boats","The account moves from the arrival at Forthbridge to the loading of escape craft aboard the Samark. No landing appears.");
  leg("boats","heard","The crew try to empty the ship. The view changes to the bridge. No movement of Xavi from a pod is implied.");
  leg("heard","turn","After Xavi speaks, the Architect moves away. No other ship is reported to follow.");
  leg("spindle","plaza","Kris recalls a visit to the museum in orbit before the meeting on the surface. She skips the descent.");
  leg("plaza","bronze",6,"land");
  leg("bronze","hand",-6,"land");
  leg("hand","table",6,"land");
  leg("survey","shadow",6);
  leg("shadow","answering",-8);
  leg("loss","refuge",[[330,126],[495,114]]);
  leg("refuge","outward",[[843,165],[1020,154]]);
  leg("waking","crowd",-8,"land");
  leg("crowd","street",-9,"land");
  leg("street","pad",12,"land");
  leg("pad","ladder",7,"land");
  leg("ladder","hold",-9,"land");
  leg("hold","control","The view switches from the hold to the tower as control gives its order. The Ayou has yet to leave.");
  leg("berths","charity","The bar conversation gives way to a recollection of the Parthenon, then an interview. No intervening journey appears.");
  leg("charity","school","The page turns from Charity to the classroom, without showing how Marta gets there.");
  leg("school","invitation",10,"land");
  leg("escort","hosts",-11,"land");
  leg("hosts","craft",-7,"land");
  leg("craft","ready",8,"land");
  leg("ready","years",14,"air");
  leg("window","report",8,"land");
  leg("report","brace",-7,"land");
  leg("brace","again",-9,"land");
  return {...base,...map,
    geography:{chart:"stars",allEstimated:true,scale:{label:"Population movements and local scenes · schematic"},
      core:anchors.outward,lanes,
      arms:[[[16,306],[238,270],[381,348],[695,470],[1017,455],[1361,297]],
        [[55,782],[365,724],[819,879],[1091,859],[1330,651]]],
      orbits:[{center:anchors.refuge,rx:151,ry:88,angle:18,kind:"zone"},
        {center:anchors.loss,r:49,kind:"zone"},{center:anchors.outward,r:85,kind:"zone"}],
      bodies:[body("loss",37,"#5884ac"),
        {name:"Mars",at:[595,82],r:32,kind:"terrestrial",tint:"#cf7353"},
        {name:"Titan",at:[710,194],r:24,kind:"moon",tint:"#cf954b"}]}};
}

function alarms() {
  const {base, book, claim} = excerpt(child+"-timeline", "Who sounds the alarm?", [opening,castigar,breach,designs,comicPublisher,ayou,author,...warSources],
    "The opening siren sounds before a woman opens her eyes. In the later emergency a child speaks before the crew. Follow selected moments in reading order. The first three stretches cover the comic excerpts. The last two compare the record in the novels, where Tchaikovsky first wrote about Xavi. Neither the transport’s disputed name nor the dates in that record can fill a gap between panels.");
  const readings = [
    ["alarm","The evacuation · pp. 7–11",[
      ["siren","sound","Page 7","milestone"],
      ["waking","family","Page 7"],
      ["pack","family","Page 7"],
      ["crowd","family","Page 7"],
      ["loss","caption","50 years earlier","apocalypse"],
      ["refuge","caption","Pages 8–9"],
      ["street","family","Pages 8–9"],
      ["worlds","caption","35 years earlier","battle"],
      ["outward","caption","Page 10"],
      ["pad","family","Page 10"],
      ["ladder","family","Page 10"],
      ["michael","family","Page 11"],
      ["hold","speech","Page 11","discovery"],
      ["control","speech","Page 11"]
    ]],
    ["ship","The offer · pp. 35–40",[
      ["berths","family","Page 35","milestone"],
      ["offer","speech","Page 35"],
      ["sisters","caption","Page 36"],
      ["doubt","caption","Page 36"],
      ["charity","speech","Page 36"],
      ["school","family","Page 37"],
      ["invitation","family","Page 37","milestone"],
      ["escort","speech","Page 38"],
      ["hosts","family","Page 38"],
      ["hermes","speech","Page 39"],
      ["contract","speech","Page 39"],
      ["welcome","sound","Page 39"],
      ["translation","sound","Page 40"],
      ["craft","caption","Page 40"],
      ["ready","family","Page 40"],
      ["years","caption","Page 40","milestone"]
    ]],
    ["warning","Warning · pp. 59–61",[
      ["window","family","Page 59 · 1"],
      ["warning","family","Page 59 · 2","milestone"],
      ["report","speech","Page 59 · 3","discovery"],
      ["reveal","sound","Page 60","revelation"],
      ["order","family","Page 61 · 1"],
      ["brace","speech","Page 61 · 2"],
      ["question","speech","Page 61 · 3"],
      ["sound","sound","Page 61 · 4"],
      ["again","speech","Page 61 · 5","milestone"]
    ]],
    ["record","The novels · before and after Earth",[
      ["probe","caption","107 Before"], ["compact","speech","107 Before"],
      ["dawn","caption","91 Before"], ["ocean","caption","90 Before"], ["drive","caption","75–72 Before"],
      ["messenger","speech","5 Before","milestone"], ["exodus","caption","Year 0","apocalypse"],
      ["titan","caption","7 or 15 After","battle"], ["standby","family","From 15 After"],
      ["hiver","caption","28 After"], ["scouts","speech","43 After"], ["supply","caption","After contact"],
      ["ferries","family","After contact"], ["ark","caption","51 After"],
      ["defence","caption","51 After","battle"], ["half","family","51 After"], ["gamin","family","51 After"]
    ]],
    ["legacy","Xavi in the novels",[
      ["transport","family","68 After","milestone"], ["port","caption","68 After"], ["boats","family","68 After"],
      ["heard","sound","68 After","discovery"], ["turn","speech","68 After","milestone"],
      ["doctors","caption","By 76 After"], ["cost","family","76 After"],
      ["last","family","78 After","battle"], ["muster","speech","80 After"],
      ["quiet","sound","84 After","milestone"], ["spindle","caption","Before the reunion"],
      ["plaza","family","A year after the dedication"], ["bronze","family","After drinks"],
      ["hand","speech","At the council building","milestone"], ["table","family","After the walk"],
      ["survey","caption","After the reunion"], ["shadow","caption","After departure"],
      ["answering","sound","In unspace","revelation"]
    ]]
  ];
  const events = [], segments = [], eras = [], ticks = [];
  const tick = {siren:"Siren", worlds:"Colonies", hold:"Ayou", charity:"Charity", contract:"Samark",
    warning:"Warning",again:"Again",probe:"Probes",exodus:"Earth",ark:"Amraji",port:"Port",quiet:"Far Lux",hand:"Statues"};
  for (const [segment,label,rows] of readings) {
    const t0 = events.length+.5;
    for (const [key,track,date,kind] of rows) {
      const t = events.length+1;
      events.push({...claim(key), t, readingOrder:t, segment, era:segment, track, date,
        major:!!kind, kind:kind || "milestone", certainty:["titan","transport"].includes(key)?"disputed":"canonical"});
      if (tick[key]) ticks.push({segment,t,label:tick[key],major:true});
    }
    const range = {id:segment,t0,t1:events.length+.5};
    segments.push({...range,mode:"linear",weight:rows.length,breakAfter:segment!=="legacy"});
    eras.push({...range,segment,label});
  }
  const trace = (name,note,keys) => {
    const moments = keys.map(key => events.find(event => event.id===key));
    book.routes.push({name,note,stops:moments.map(e=>e.name),refs:unique(moments.flatMap(e=>e.refs))});
  };
  trace("Three glimpses","Each preview changes the reason to leave. There is no time to wait for a pilot, then a chance to work, then an order to get civilians away.",
    ["siren","crowd","hold","control","berths","charity","contract","ready","years","window","warning","order","again"]);
  trace("A history in captions","The captions count backwards from a siren, move through the history of the alliances and finally look ahead from a launch.",
    ["loss","refuge","worlds","outward","sisters","doubt","craft","years"]);
  trace("Running for the Ayou","The woman threads through a moving crowd, but the packed ship cannot leave yet.",
    ["waking","pack","crowd","street","pad","ladder","michael","hold","control"]);
  trace("Who needs a liaison?","The bar, the interview and the captain’s greeting offer different clues to the new job.",
    ["berths","offer","charity","escort","hosts","hermes","contract","welcome","translation"]);
  trace("Xavi’s choices and warnings","A child missing from class chooses to go. In the last preview she is the first to warn the adults.",
    ["school","invitation","ready","window","warning","report","reveal","order","brace","question","sound","again"]);

  trace("Before the bar","The offer on page 35 depends on generations of contact. Follow the Castigar passenger trade and the Hanni relief ships to the moment Marta learns who her employers are.",
    ["probe","compact","dawn","ocean","drive","messenger","hiver","scouts","supply","ferries","offer","escort","hosts","hermes"]);
  trace("Counting survivors","The accounts in the novels give the flight on pages 7–11 a wider history. Read Amraji beside the image of the Partheni shielding refugees, then follow the Gamin out of sight.",
    ["exodus","titan","standby","pack","sisters","ark","defence","half","gamin"]);
  trace("What the girl can hear","The previews leave the warning unanswered. The wartime chronologies take the question up at Forthbridge and trace how the scientists try to repeat Xavienne’s feat.",
    ["warning","question","again","transport","port","boats","heard","turn","doctors","cost","last","muster","quiet"]);
  trace("Andecka remembers","The woman who saw Xavienne die visits the two statues with Kris. After the reunion Andecka finds a way to hear other voices far beyond Berlenhof.",
    ["last","spindle","plaza","bronze","hand","table","survey","shadow","answering"]);

  const tracks = [
    ["caption","Record","Captions and dates","#944027"],
    ["family","People","Family and crew","#78345f"],
    ["sound","Sound","What they hear","#255383"],
    ["speech","Speakers","Orders and reports","#246055"]
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const link = (from,to,label,note,kind="foreshadow") => {
    const a = claim(from), b = claim(to);
    return {from,to,label,shortLabel:label,note,kind,books:a.books,locator:a.locator+" · "+b.locator,
      refs:unique([...a.refs,...b.refs]),certainty:kind==="retrograde" ? "canonical" : "inferred"};
  };
  const links = [
    link("siren","loss","A look back","The same alarm carries over the page turn. The caption takes us back to the loss of Earth.","retrograde"),
    link("hold","control","No more time","The Ayou reports that it has no pilot. Control insists the pad is needed immediately.","causal"),
    link("offer","sisters","The sisters","The question about the Partheni brings their wartime service to mind.","retrograde"),
    link("welcome","translation","Strange sounds","The captain’s words puzzle Marta. Hermes explains what the translator has to do.","causal"),
    link("warning","reveal","One turn","A breach report comes between the girl’s warning and the picture that names the danger."),
    link("probe","compact","A reply","The probes reach neighbouring systems and draw Castigar attention. That encounter opens a passenger trade.","causal"),
    link("dawn","drive","Dependence","More settlements demand more crossings than the Castigar arrangement can support. Scientists work together on a human drive.","causal"),
    link("messenger","exodus","Five years","Ash gives an advance warning. Only a few groups prepare before the first Architect reaches Earth."),
    link("ark","defence","Enemies unite","The ark has already drawn a fleet to Amraji. With an Architect in the system, ships on opposing sides now fight together.","causal"),
    link("defence","half","A narrow escape","Attacking buys time for the people below to leave. Half get away before the defenders are overwhelmed.","causal"),
    link("heard","turn","A request","Once Xavi can hear a mind she can try to address it. The response is visible in the Architect’s course.","causal"),
    link("turn","doctors","An experiment","The encounter at Forthbridge draws scientists to Xavienne. The programme to reproduce her gift takes eight years to yield its first generation.","causal"),
    link("last","muster","Battle lessons","Training for the next encounters draws on the experience at Berlenhof, where Xavienne died beside Andecka.","causal"),
    link("hand","port","Across a doorway","After kneeling at the newer statue, Andecka visits Xavienne’s. Its pose takes the account back to a refugee ship at Forthbridge.","retrograde"),
    link("shadow","answering","A wider hearing","When Andecka slips the ship into unspace she can listen for other Intermediaries, even with the rest of the crew asleep.","causal")
  ];
  return {...base,geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,40],calendar:"Panels, then the novels",
    chronology:{basis:"Pages 8–10 count backwards from the alarm. Page 40 looks ahead three years. Pages 59–61 span a warning and its aftermath. The novels date their war from Earth’s destruction. The last walk comes from the closing chapter of Lords.",
      uncertainty:"Spacing counts selected moments in the reading order. The excerpts leave two gaps and give no date for Xavi’s warning. The comic’s interval to Titan differs from the novels. The Spanish and Hungarian texts disagree over the ship at Forthbridge.",refs:base.sources.map((_,i)=>i)},
    scale:{unit:"moment",xLeft:161,xRight:1330,breakGap:22,segments},eras,axis:{ticks},tracks,events,links,
    annotations:[
      {at:[182,170],width:203,title:"Two past attacks",text:"The captions look back fifty years to Earth and thirty-five to Mars and Titan."},
      {at:[412,170],width:191,title:"Three years ahead",text:"The stay with the Castigar has a length. The warning has no date."},
      {at:[635,170],width:185,title:"Two calls",text:"Xavi calls to her mother. After the page turn her mother calls for her."},
      {at:[863,170],width:191,title:"A different clock",text:"The novels count from Earth’s fall. They put Titan near year seven."},
      {at:[1100,170],width:200,title:"The hand",text:"Raised to the glass here, it reaches out to save a port in a later statue."}
    ]}};
}

for (const make of [sky,chronicle,signals,warningBoard,flights,alarms]) {
  const sheet = make();
  if (process.argv[2] && path.basename(process.argv[2]) !== sheet.id) continue;
  const out = process.argv[2] || path.join(__dirname,"../../data",sheet.id);
  // The kit checks web citations. Supply the complete ordered list,
  // including unlinked print witnesses, to the geography it compiles.
  const {spec} = writeSheet(out, {...sheet, sources:sheet.sources.filter(s=>/^https:/.test(s)),
    geography:{...sheet.geography, sources:sheet.sources}});
  if (sheet.anchors) {
    // The kit validates resolved points. Keep their keys in the source
    // files so that moving a pin moves its beacon, body and lanes with it.
    const keys = new Map(Object.entries(sheet.anchors).map(([key,value]) => [value,key]));
    const asAnchors = value => JSON.parse(JSON.stringify(value, (k,v) => keys.get(v) ?? v));
    writeJSON(spec, {...JSON.parse(fs.readFileSync(spec,"utf8")), anchors:sheet.anchors});
    writeJSON(path.join(out,"places.json"),asAnchors(sheet.places));
    const {geography, sources, note} = sheet;
    writeJSON(path.join(out,"geography.json"),asAnchors({sources, note, ...geography}));
  }
  const {bytes,limit} = weigh(spec);
  assert(bytes < limit);
  console.log(sheet.id, bytes);
}
