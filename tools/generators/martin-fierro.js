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
const library="https://www.cervantesvirtual.com/obra-visor/";
const gaucho=library+"el-gaucho-martin-fierro--1/html/ff29ee5a-82b1-11df-acc7-002185ce6064_";
const vuelta=library+"la-vuelta-de-martin-fierro--0/html/ff29e6a8-82b1-11df-acc7-002185ce6064_";
sources.push(gaucho+"2.html",gaucho+"3.html",vuelta+"3.html",vuelta+"6.html");
const common = { title:"Martín Fierro", category:"Classical & mythic", author:"José Hernández",
  companion:groupId, sources, preview:[0,0,1400,960] };
const red = "#9b3828", blue = "#275f71", gold = "#94602b", green = "#326247";
const books = (routes = [[],[]]) => titles.map((title, i) => ({
  title, sources:[sources[i],...sources.slice(2+2*i,4+2*i)], limits:volumes[i].limit, routes:routes[i],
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
// Line ranges count the heading and blank lines in the Gutenberg plain texts.
// Four passages can also be found by verse number in the Cervantes edition.
const parallels = {
  roundup:[2,"III",307,318],
  ally:[3,"IX",1633,1644],
  rescue:[4,"IX",1273,1284],
  creek:[5,"XXXI",4560,4575],
};
const refsFor = id => [evidence[id].index,...(parallels[id] ? [parallels[id][0]] : [])];
function locatorFor(id) {
  const p=parallels[id];
  return evidence[id].locator+(p ? " · Cervantes "+p[1]+" vv. "+p[2]+"–"+p[3] : "");
}
const bookRefs = id => refsFor(id).map(i=>i<2 ? 0 : i%2+1);
function record(volume,rows) {
  for (const [id,canto,from,to,note] of rows) {
    assert.ok(!evidence[id],id);
    evidence[id]={index:volume,locator:"Canto "+canto+" · L"+from+"–"+to,note};
  }
}
record(0,[
  ["song","I",126,140,"Fierro starts with a man kept awake by grief. Singing brings him comfort. Before he even names his troubles, he asks the saints to help him remember them."],
  ["dawn","II",305,359,"In Fierro’s picture of the old working day, the morning star sends the gaucho to the kitchen fire for mate. The horses call from the hitching rail. A breaker heads to the corral."],
  ["branding","II",393,423,"Supper and sleep give way to the same tasks all over again. Fierro breaks that rhythm with a lament for the horsemen he remembers gathering to brand cattle."],
  ["voters","III",588,602,"Fierro says he kept away on polling day. The judge took his absence for loyalty to the opposition. This is the singer’s explanation for the punishment that follows."],
  ["field","III",660,698,"The colonel keeps back the weapons, then puts the men to work on his farms. Fierro sows wheat, builds a corral and cuts adobe and thatch. He counts no wages for any of it."],
  ["ambush","III",820,850,"Exhausted pursuit usually brings the men back to the post after two or three days. On one outing the sound of a bell brings riders out of hiding behind a hill."],
  ["escape","III",884,954,"As his company scatters over the rises, Fierro brings down a pursuer with his bolas, kills him and escapes on his horse. He says he later learned the rider was a chief’s son."],
  ["stripped","IV",983,1021,"The list of things Fierro brought to the frontier runs backwards. Clothes and tack go, then the commander takes his horse, ostensibly to teach it to eat grain. Fierro is left on foot."],
  ["pay","IV",1087,1149,"Fierro leans on a post at the store while other men use their advances to pay debts or reclaim goods. By dusk the major tells him his name is missing. Fierro counts two years already served."],
  ["stakes","V",1250,1320,"At night a sentry challenges Fierro. They trade insults over the sentry’s call and the sentry fires. Officers tie Fierro to stakes. The major brings up his demand for wages."],
  ["leave","VI",1453,1475,"The commander and the justice of the peace are drinking together. Fierro takes his chance and slips away on a poor mount. Freedom means being able to choose his own direction again."],
  ["rent","VI",1509,1547,"A neighbour tells Fierro the land was reclaimed and the animals sold to cover rent. The boys hired themselves out as hands. The news about his wife comes to him secondhand too."],
  ["dance","VII",1658,1704,"While looking for his children, Fierro goes to a dance, gets drunk and picks a fight. A Black woman immediately turns his racist pun back on him. He carries on insulting her."],
  ["death","VII",1766,1824,"Fierro describes the knife cut to his cheek, his own fatal thrust and the man dying by the fence. He remembers the woman’s grief and admits he thought of beating her too."],
  ["low","VII",1826,1848,"Fierro wipes his blade on the grass and rides slowly towards the low ground. He hears later that there was no wake. He thinks of taking the bones to a cemetery. He never says he did."],
  ["store","VIII",1853,1921,"A man said to enjoy the commander’s protection offers Fierro a drink at the counter. The exchange turns into a second knife fight. Fierro wounds him fatally and rides towards another district."],
  ["reed","IX",2038,2076,"Fierro heads for tall grass as night falls to avoid being surrounded at a house. A deserted hut or a vizcacha burrow will do for shelter. The second refuge recalls the cat at his ruined home."],
  ["alarm","IX",2094,2172,"While Fierro watches the stars, a chajá cries out. He presses himself to the ground and hears many horses and a metallic rattle. He removes his spurs and tries his knife on a tuft of grass."],
  ["draught","IX",2360,2398,"Fierro prays over the dead and makes a cross out of a stick. He and Cruz go to a rancho, share a jug and move on. Fierro has no destination to give his new companion."],
  ["errands","X",2538,2584,"Cruz tells how the militia commander kept him away on errands to a ranch, town or the frontier. Returning to his own hearth he caught the commander embracing his partner."],
  ["flight-cruz","X",2594,2672,"Cruz strikes the commander, then kills the man who fires at him. He takes his ponchos and leaves the rancho for good. The commander survives the encounter."],
  ["strings","XI",2717,2802,"Cruz leaves the thistles for a crowded dance at a country store. The guitarist mocks him. He puts a knife to the strings and cuts them all."],
  ["lamp","XI",2804,2850,"When a man appears with a gun, Cruz throws his wrap over the lamp and reaches the door. The singer follows him out. Women tend the wounded singer as Cruz rides off."],
  ["sergeant","XII",2887,2933,"A friend smooths things over with the judge, who makes Cruz a police sergeant. Only now does Cruz explain what he was doing in the patrol sent after Fierro the previous night."],
  ["west","XIII",3106,3152,"Fierro proposes following the setting sun. He trusts bent grass for direction and white duraznillo for a place to dig for water. He admits he has no idea where they will arrive."],
]);
record(1,[
  ["again","I",294,308,"The first poem ended with a shattered guitar. Now Fierro asks for silence so that memory and the sound of a guitar can bring back what he left out of his story."],
  ["water","II",537,559,"Fierro remembers weeping in the weeds and imagining his wife calling beside a stream. His horse drinks in little gulps while he forgets to eat. He gives no name to this watercourse."],
  ["hostages","II",569,639,"The companions arrive during deliberations over a raid. An interpreter says a chief has saved their lives. The two can be held for an exchange if the raiders themselves lose men as prisoners."],
  ["shelter","III",836,850,"Once the chief allows them to live together, Cruz and Fierro make a shelter out of two horse hides at the edge of tall grass. They have recovered one another but are still far from home."],
  ["hunt","III",884,914,"Fierro lists what can go on the spit. At daybreak the search for food covers high and low ground, nests and burrows. He borrows the language of the levy to describe this hunt."],
  ["mounts","IV",952,973,"Fierro describes the care of a mount prepared for a raid. A fine horse can go out with another rider for hire. His generalizations about Indigenous people belong to his own account."],
  ["herds","V",1114,1136,"Fierro pictures the return of a raid through the cattle and horses coming in together and the loads borne back by women. His emphasis falls on the losses of the settlements."],
  ["care","VI",1461,1499,"Fever and smallpox strike the chief who had intervened for them. Cruz urges Fierro to go back with him. They stay beside the sick man and try to protect him, but he dies after a few days."],
  ["grave","VII",1560,1590,"Fierro buries Cruz himself and sets a cross over the grave. He wanders from tent to tent, imagining Cruz calling him. Lying on the earth beside the grave gives him some relief."],
  ["cry","VII",1640,1662,"After describing the violence he attributes to the camp, Fierro turns to the sound of weeping. He goes to see where it comes from. The next canto interrupts the scene with the woman’s own history."],
  ["abduct","VIII",1667,1689,"Fierro says he learned later from the woman that raiders had killed her husband and taken her away. She had spent two years in captivity with her child and wanted to escape."],
  ["child","VIII",1747,1801,"The woman tells of an accusation of witchcraft after a death. A man takes her out into the open, beats her and kills her son. Fierro reports her account of how he bound her hands."],
  ["rescue","IX",1976,2006,"Pinned beneath his opponent, Fierro cannot turn over. The woman pulls the man off him. Fierro says her intervention saved his life and gave him the courage to take up the fight again."],
  ["prayer","IX",2115,2144,"After Fierro kills the man, both survivors kneel. The woman prays for protection for them both. Together they gather her child’s remains and she wraps them in scraps of cloth."],
  ["night","X",2269,2299,"Fierro remembers the first night on the move. He had covered the dead man with grass to delay discovery. A fire could betray a fugitive and hunger becomes a danger in its own right."],
  ["hide","X",2317,2355,"Fierro advises a traveller to mark a course by day and to sleep with head pointing that way. The two hide in sheltered places until dark. Sometimes there is only raw meat or roots to eat."],
  ["range","X",2357,2371,"A range of hills comes into view. The riders reach country where the ombú grows. Fierro kisses the ground and grieves afresh for the companion who cannot return."],
  ["reports","XI",2437,2465,"A friend assures Fierro that the authorities have lost interest in him. In recalling the two deaths, Fierro minimizes his responsibility. The first killing will surface again in a singing contest."],
  ["hospital","XI",2521,2536,"The boys report that their mother went into town in search of one of her children. She died soon after reaching a hospital. Fierro can only imagine what she went through there."],
  ["orphan","XII",2568,2622,"The elder son begins with the loss of shelter. Even people who take in a child without a father, he says, treat him harshly and count a scrap of clothing as a generous gift."],
  ["teamster","XII",2640,2678,"While the elder son is a hired hand on an estancia, a neighbour’s ox driver is killed. The son is accused. Two others give evidence, and the judge sends all three on together."],
  ["prison","XII",2680,2718,"The three men and the papers in the case reach the penitentiary. The elder son plays on the name of the prison and the daily penance it exacts. He loses track of how long the case takes."],
  ["silence","XII",2977,3041,"The elder son names speech and friendship as gifts lost in solitary confinement. He can praise the man in charge while still condemning the silence and isolation imposed on the prisoners."],
  ["aunt","XIII",3097,3119,"An aunt takes in the second son and treats him like her own. For a while he has no need to work. He remembers her care before he mentions that she made him her heir."],
  ["estate","XIII",3121,3167,"At the aunt’s death a judge assumes control of the cattle and two flocks, citing the boy’s age. The judge inventories everything and leaves a manager in place. The heir’s clothes wear through."],
  ["dogs","XIV",3172,3210,"The boy’s new guardian is Vizcacha. The dogs around him eat beef from other people’s cattle. The second son includes himself in the account of the nightly slaughter."],
  ["mares","XIV",3260,3282,"The boy sees the owner coming while Vizcacha is cutting hair from his mares. This time he keeps quiet. The owner catches the old man with his lash before Vizcacha can get away."],
  ["maxim","XV",3367,3397,"The boy can still picture the old man drinking before he dispenses advice. Vizcacha tells him to look out for himself and to make a friend of the judge."],
  ["bell","XVI",3634,3656,"Afraid to get close, the second son passes things to the sick man on the end of a cane. When Vizcacha can no longer speak the boy ties a bell to his hand. Vizcacha dies among his dogs."],
  ["ink","XVII",3773,3819,"In a heap of tack, odd boots and old cloth, the local official discovers a missing inkwell from the court. The second son listens as the official announces he will report to the judge."],
  ["heir","XVII",3829,3859,"The second son is named heir again, this time to the guardian’s clutter. The official promises to appoint an executor. The boy thinks of his rags and the other estate still out of his reach."],
  ["howl","XVIII",3888,3934,"Left with the body, the boy calls out to his mother. Vizcacha’s dogs begin to howl. He gathers his own belongings and leaves. A labourer’s burial of the old man comes to him as news."],
  ["widow","XIX",4131,4171,"A priest tells the second son to stop courting a widow. A friend later reports that the priest advised expelling him from the district. The son can only guess whether that sent him to the frontier."],
  ["sheep","XXI",4231,4276,"Picardía knew his mother’s name, Inocencia, but lost her too early to mourn her. He tended sheep from dawn until dark. When caracaras ate a dead lamb the boy paid for the loss."],
  ["rope","XXI",4278,4308,"Picardía sets out towards Santa Fe with acrobats. He is learning to dance on a rope when the spectators notice his torn trousers. Their uproar costs him his footing."],
  ["aunts","XXI",4302,4420,"Aunts he had never met take him in. When he trips over words in the prayers he gets a kick or an elbow. At last he walks away from the nightly rosaries."],
  ["cards","XXII",4425,4447,"Back home, Picardía is enrolled in the National Guard. He has made a career of cards and goes into partnership with the owner of an inn to cheat the other players."],
  ["fine","XXIII",4620,4658,"An officer threatens to take Picardía to the barracks for gambling. The winnings from a peddler are split between them. Picardía admits to cheating, then points to the officer’s advantage over him."],
  ["ballot","XXIV",4783,4829,"The officer tries to take Picardía’s voting list and insists he use the committee’s choice. Picardía compares his right to choose a ballot to his right to play a card. He ends up in the stocks."],
  ["muster","XXV",4851,4880,"Within days a new levy is called. The officer brings in the men and the commander puts them on the list one at a time, with a separate accusation for each."],
  ["pleas","XXV",5002,5032,"Women appeal to the judge for the recruits. He points to the commander. Picardía watches a mother leave with children on either side of her and empty bags."],
  ["alias","XXVI",5085,5123,"Picardía says discovering his father’s identity made him give up his old ways. One thing resisted every effort at reform. The name Picardía stuck to him."],
  ["unpaid","XXVII",5129,5180,"Picardía blames the junior officer for his militia service. What follows sounds familiar from Fierro’s first song. The men go without pay and uniforms and face punishment on the stakes."],
  ["orderly","XXVIII",5359,5375,"Picardía improves his lot by making himself useful to the adjutant. As an orderly he can get near an officer’s fire. The job gives him a view of how the supplies move."],
  ["rations","XXVIII",5425,5497,"Picardía calls the alleged deal with the supplier camp gossip. He then traces the dwindling rations from delivery through the commander, duty officer, sergeant and corporal to the hungry soldier."],
  ["challenge","XXIX",5580,5609,"As Picardía falls silent, a Black singer takes up an instrument and sounds the strings. The audience understands whom he means to challenge. Fierro picks up his own guitar."],
  ["law","XXX",6025,6075,"Asked what the law means, the challenger answers with a spider’s web that lets large creatures break through and catches small ones. His next image is a knife that spares the hand holding it."],
  ["wheel","XXX",6208,6234,"The challenger asks when God made time and why he divided it. Fierro answers that time turns like a wheel. People divide it to reckon how much life has passed or remains."],
  ["brother","XXX",6325,6371,"The singer reveals another reason for coming. The eldest of ten brothers died by violence and the nine remember. His suggestion of a future duel in verse over unjust deaths leaves a threat hanging."],
  ["unite","XXXII",6654,6668,"Fierro tells the young men that brothers should stand by one another lest outsiders destroy them. The advice comes just after the four have resolved that poverty forces them to separate."],
  ["blade","XXXII",6718,6740,"Fierro urges the three listeners to avoid killing or fighting for sport. Bloodshed stays with the person who spills it. He would double the penalty for an offence committed drunk."],
  ["rights","XXXIII",6833,6847,"After the four departures the voice turns from one family to the wandering gaucho. Wild creatures have places of their own. The singer asks for a home, a school, a church and rights."],
  ["close","XXXIII",6913,6935,"The closing singer trusts the people of his own country to remember his account. He calls forgetting wrongs a form of memory and insists that the song should benefit everyone."],
]);

function source(id, note) {
  const p = evidence[id];
  return {locator:locatorFor(id), refs:refsFor(id), books:[titles[p.index]], note:note || p.note};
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
      return times(n,k => line([pt(k),pt(k+.68)],1.5,"wall"));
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
  function stop(name,x,y,dy=21) {
    anchors[name]=[x,y];
    settlements[name]={at:anchors[name],kind:"illustrated",offset:[0,dy],major:true};
    return name;
  }
  function text(x,y,words,size=18,kind="chamber") { titles[words]=[x,y,0,size,kind]; }
  const home=stop("One homecoming",1005,194), levy=stop("The roundup",439,194), post=stop("Frontier post",637,194);
  const wheat=stop("Wheat & adobe",114,278), hill=stop("Ambush hill",266,278), rises=stop("The rises",408,278),
    pay=stop("Pay counter",559,278), gate=stop("The sentry",704,278), stakes=stop("The stakes",842,278),
    dance=stop("The dance",980,278), low=stop("Low ground",1120,278), store=stop("The tavern",1261,278);
  const ranch=stop("Cruz’s hearth",108,365), thistles=stop("Thistles",251,365), music=stop("A second dance",407,365),
    judge=stop("The judge",564,365), reed=stop("Tall grass",743,365), patrol=stop("The patrol",934,365),
    jug=stop("A shared jug",1123,365), open=stop("Open pampa",1279,365);
  const horses=stop("An estancia",115,502), plain=stop("The last settlements",711,502),
    stream=stop("A stream",931,502), camp=stop("Indigenous camp",1196,502);
  const hutsite=stop("Hide shelter",114,603), hunting=stop("Hunting ground",288,603), chief=stop("Sickbed",472,603),
    grave=stop("Cruz’s grave",639,603), field=stop("A woman’s cry",809,603), bout=stop("The struggle",973,603),
    prayer=stop("Two kneel",1135,603), grasses=stop("Covered body",1292,603);
  const flight=stop("The offered horse",1279,723), hide=stop("Day shelter",1113,723), range=stop("Distant hills",970,723),
    farm=stop("A farewell",823,723), race=stop("At the races",636,723), party=stop("The gathering",453,723),
    duel=stop("Two guitars",286,723), bank=stop("Stream bank",103,723);
  const work=stop("Hired hand",114,809), court=stop("Three accused",258,809), cell=stop("Prison cell",419,809),
    aunt=stop("An aunt’s herd",655,809), guardian=stop("Vizcacha’s hut",822,809), mares=stop("The mares",978,809),
    widow=stop("The widow",1132,809), draft=stop("A new levy",1294,809);
  const sheep=stop("Sheep run",111,895), rope=stop("To Santa Fe",273,895), aunts=stop("The aunts",449,895),
    cards=stop("The inn",612,895), vote=stop("The election",787,895), muster=stop("Muster",956,895),
    mess=stop("Officer’s fire",1127,895), rations=stop("The ration line",1290,895);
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
  // Paths do not imply a shared date or location between adjacent vignettes.
  function trail(...names) {
    names.slice(1).forEach((name,i)=>{
      const [x,y]=anchors[names[i]], [u,v]=anchors[name];
      const at=f=>Math.round(x+(u-x)*f);
      leg(names[i],name,[[at(.3),y+4],[at(.62),v-2],[at(.84),v+2]]);
    });
  }
  leg(home,levy,"III moves from the remembered rancho to the singing that the judge interrupts.");
  trail(levy,post,home);
  leg(post,wheat,"III turns from the roll call to work on the colonel’s farms.");
  leg(wheat,hill,"Fierro picks one ambush out of many fruitless pursuits.");
  trail(hill,rises);
  leg(rises,pay,"IV returns to the men waiting for an advance at the store.");
  leg(pay,gate,"The inquiry over back pay gives way to the night of the sentry’s challenge in V.");
  trail(gate,stakes);
  leg(home,dance,"Fierro wanders in search of his children before going to a dance in VII.");
  trail(dance,low);
  leg(low,store,"VIII moves to another encounter on another day.");
  leg(store,reed,"Fierro rides out of the district. IX describes his habits in hiding.");
  trail(reed,patrol,jug,open);
  trail(ranch,thistles,music);
  leg(music,judge,"After months on the run, Cruz says, a friend interceded with a judge.");
  leg(judge,patrol,"Cruz looks back from his appointment as sergeant to the night of the arrest.");
  leg(open,horses,"A change of voice in XIII takes the two men from their plans to a herd of horses.");
  trail(horses,plain);
  leg(plain,stream,"La Vuelta II evokes a stream while remembering the crossing. It gives no fixed campsite.");
  leg(stream,camp,"Fierro resumes the outward ride at the first tents he recalls reaching.");
  leg(camp,hutsite,"The men live apart under guard before the chief lets them share a shelter.");
  trail(hutsite,hunting);
  leg(hunting,chief,"VI moves from the life of the camp to the smallpox outbreak.");
  leg(chief,grave,"The chief dies and Cruz falls ill in turn. Fierro marks his friend’s grave in VII.");
  trail(grave,field);
  leg(field,bout,"VIII goes back to the woman’s captivity before IX resumes what Fierro saw.");
  leg(bout,prayer,"After the struggle both survivors kneel to give thanks.");
  leg(prayer,grasses,"In X Fierro recalls concealing the body to delay pursuit.");
  leg(grasses,flight,"Fierro recalls hiding the body only after describing the change of horses.");
  trail(flight,hide);
  leg(hide,range,"After nights of travel the two can see a range. They need never have ridden up to it.");
  leg(range,farm,"The sight of the hills precedes arrival in ombú country and the farewell at an estancia.");
  leg(farm,race,"Fierro rests at the close of X. In XI he explains how he found two of his sons.");
  leg(race,party,"The race is a memory in XI. The sons sing before a stranger joins the gathering in XX.");
  leg(party,duel,"A Black singer takes up his instrument after Picardía falls silent in XXIX.");
  trail(duel,bank);
  leg(work,court,"The elder son recalls a murder charge and the two men who gave evidence.");
  trail(court,cell);
  leg(cell,party,"XII leaves the length of the imprisonment open. The speaker is now singing to his family.");
  leg(aunt,guardian,"The judge takes control of the bequest before placing the boy with Vizcacha.");
  trail(guardian,mares);
  leg(mares,guardian,"The boy resumes his portrait of the guardian at home and recalls his advice.");
  leg(guardian,widow,"The boy leaves the hut and later recounts an unhappy courtship.");
  leg(widow,draft,"He only suspects that a complaint about the courtship got him sent to the frontier.");
  leg(draft,party,"The second son’s song ends with an unresolved question about his inheritance.");
  trail(sheep,rope);
  leg(rope,aunts,"After his fall Picardía finds relatives willing to take him in.");
  leg(aunts,cards,"Picardía goes home after years away. He recalls his partnership with an innkeeper.");
  leg(cards,vote,"The officer who takes a cut of the winnings confronts Picardía again at the election.");
  leg(vote,muster,"The levy comes days after the election.");
  leg(muster,mess,"XXVI explains his father’s identity before the story returns to military service.");
  leg(mess,rations,"The orderly follows the path of the rations down the chain of command.");
  leg(rations,party,"Picardía finishes his account and hands the floor to another singer.");

  function visit(prefix,id,place,label,note,link=id,locator=locatorFor(id)) {
    return {id:prefix+"/"+id,place,label,locator,note:note || evidence[id].note,
      refs:evidence[id] ? bookRefs(id) : [0],
      ...(link && {links:[{label:"Follow the telling",hash:"#martin-fierro-timeline?event="+link}]})};
  }
  const route=(name,time,note,tint,visits)=>({name,time,note,tint,major:true,
    refs:[...new Set(visits.flatMap(v=>v.refs))],stops:visits.map(v=>v.place),visits});
  const routes=[
    [route("Fierro under orders","III and VI","Read the rancho twice. The judge makes his promise between the two tellings of a single homecoming.",red,[
      visit("home","home",home,"The first mention",first),
      visit("home","roundup",levy,"A song interrupted","The justice of the peace rounds up men while Fierro is singing. Later the judge promises relief after six months.","term","Canto III · L540–554 and L604–610 · Cervantes III vv. 307–318"),
      visit("home","post",post,"Fierro rides out","He takes his horse, ponchos, lasso and tack to the frontier. He sets out expecting relief in six months."),
      visit("home","ruin",home,"The cat calls",found+" "+evidence.cat.note,"ruin","Canto VI · L1456–1491 and L1501–1507"),
    ]),route("A soldier off the books","III–V","The colonel’s work takes precedence over defence. Follow the conscript from the wheat field to punishment for asking about his wages.",gold,[
      visit("service","post",post,"The roll call","A warning against desertion comes before the colonel’s explanation for withholding weapons.","post","Canto III · L645–666"),
      visit("service","field",wheat,"The colonel’s farms"),
      visit("service","ambush",hill,"A bell sounds"),
      visit("service","escape",rises,"Bolas and a stolen mount"),
      visit("service","pay",pay,"Missing from the list"),
      visit("service","stakes",gate,"A challenge misheard","Fierro says that the sentry fails to recognise him as he approaches the fort. He mocks the sentry’s speech. A shot brings out the officers.","stakes","Canto V · L1258–1304"),
      visit("service","punishment",stakes,"A reminder of the missing pay","The sentry stays at his post. Four straps hold Fierro down while the major taunts him about demanding his pay.","stakes","Canto V · L1298–1320"),
    ]),route("From the dance to the patrol","VI–IX","Two fatal encounters precede the night when a bird’s cry warns Fierro that riders are near. The first death haunts the later singing contest.",red,[
      visit("outlaw","rent",home,"The neighbour’s news"),
      visit("outlaw","dance",dance,"Fierro provokes a fight","At a dance, Fierro drinks heavily and insults a Black couple. The woman throws his racist pun back at him. He goes on to kill her companion and leaves her grieving by the fence.","death","Canto VII · L1658–1704 and L1766–1824"),
      visit("outlaw","low",low,"A ride away from the body"),
      visit("outlaw","store",store,"Another killing"),
      visit("outlaw","reed",reed,"A fugitive’s refuge"),
      visit("outlaw","alarm",patrol,"Hooves in the dark",evidence.alarm.note+" "+evidence.ally.note,"ally","Canto IX · L2126–2172 and L2329–2342"),
      visit("outlaw","draught",jug,"A prayer and a drink"),
    ]),route("Cruz before the patrol","X–XII","Cruz retraces his own flight. The story catches up with Fierro’s when the fugitive becomes a sergeant and turns on his own patrol.",blue,[
      visit("cruz","errands",ranch,"A commander at the hearth","Cruz finds the commander with his partner at their hearth. He strikes the commander, kills a man who fires at him and abandons his home.","errands","Canto X · L2538–2672"),
      visit("cruz","thistles",thistles,"Out among thistles","After walking out on his home Cruz takes shelter in tall grass and wanders among thistles. News of a dance draws him to a store.","strings","Canto XI · L2717–2739"),
      visit("cruz","lamp",music,"The strings cut","At a second dance the singer makes fun of Cruz. He cuts the guitar strings, throws his wrap over a lamp and makes for the door. The singer follows him and is wounded.","strings","Canto XI · L2741–2850"),
      visit("cruz","sergeant",judge,"A sergeant’s commission"),
      visit("cruz","ally",patrol,"A sergeant changes sides","Cruz tells Fierro about last night’s opportunity to put down his sword. Compare the moment in IX when Fierro hears a voice speak up for him.","ally","Canto XII · L2919–2933 and "+locatorFor("ally")),
    ]),route("Fierro and Cruz","IX and XIII","In XIII, lines 3202–3216, the broken guitar ends the song. A different voice takes the companions as far as the last settlements.",blue,[
      visit("cross","draught",jug,"Sharing the jug"),
      visit("cross","west",open,"Towards sunset"),
      visit("cross","cross",horses,"A herd of horses","The two drive horses ahead of them from an estancia and cross the frontier unseen."),
      visit("cross","look",plain,"Tears at dawn","Cruz points out the last settlements behind them. Fierro weeps. The closing narrator cannot say whether either rider survived.","cross",evidence.cross.locator),
    ])],
    [route("Cruz and Fierro","II–VII","Fierro takes up the crossing again. The chief who intervenes at the first tents later receives the companions’ care.",blue,[
      visit("away","resume",plain,"Fierro speaks again","Fierro asks his audience to remember that he and Cruz entered the pampa together."),
      visit("away","water",stream,"An imagined voice"),
      visit("away","apart",camp,"Kept apart","A chief saves the two men’s lives. The interpreter says they can serve as hostages. "+apart,"apart","Cantos II · L561–639 and III · L824–842"),
      visit("away","shelter",hutsite,"Under two hides"),
      visit("away","hunt",hunting,"In search of food"),
      visit("away","care",chief,"The chief falls ill"),
      visit("away","grave",grave,"An unnamed son",charge+" Fierro buries him and marks the spot with a cross.","charge","Cantos VI · L1517–1547 and VII · L1560–1590"),
    ]),route("Fierro comes back","X–XXXIII","The woman who has been held captive rides back with Fierro. After they part, two sons hear his name at the races. A young singer supplies the name missing from Cruz’s request.",red,[
      visit("back","flight",flight,"A change of mount","Fierro offers his own horse to the woman. He rides the horse of the man he has killed.","flight","Canto X · L2147–2171"),
      visit("back","hide",hide,"Out of sight"),
      visit("back","range",range,"The ombú country"),
      visit("back","part",farm,"A farewell","At an estancia Fierro bids his companion goodbye. The poem gives no reason to identify this place with the estancia in the first poem."),
      visit("names","sons",race,"A familiar name",sons),
      visit("names","name",party,"Picardía sings","In XX he gives only the name Picardía. In XXVI he tells the gathering how he learned his father’s name. "+father,"father","Cantos XX · L4182–4222 and XXVI · L5061–5083"),
      visit("names","brother",duel,"A brother remembered","A Black singer challenges Fierro with his guitar. Towards the end of their contest he reveals that his eldest brother was killed. Nine surviving brothers remember the death.","brother","Cantos XXIX · L5580–5609 and XXX · L6325–6371"),
      visit("names","creek",bank,"Three listeners","The crowd averts a fight. By a stream Fierro addresses his two sons and Cruz’s son. The four part under undisclosed names. The closing singer asks for a home, school, church and rights for the gaucho.","audience","Cantos XXXI · L6455–6478 and L6518–6529, XXXIII · L6783–6799 and L6833–6847 · Cervantes XXXI vv. 4560–4575"),
    ]),route("The woman’s intervention","VII–X","Fierro goes to investigate a cry. The woman he finds saves him during the fight and the two help one another leave.",gold,[
      visit("survivors","grave",grave,"Where Fierro listens"),
      visit("survivors","cry",field,"A cry from the open","Following the sound of weeping, Fierro finds a woman in distress. She tells him how an accusation of witchcraft led to the killing of her child.","child","Cantos VII · L1640–1662 and VIII · L1747–1801"),
      visit("survivors","rescue",bout,"She pulls his attacker away"),
      visit("survivors","prayer",prayer,"The child’s remains"),
      visit("survivors","night",grasses,"Grass conceals the body"),
      visit("survivors","flight",flight,"A horse that comes to a whistle","Fierro offers the woman a familiar horse that comes at his whistle and takes the other man’s dark mount himself.","flight","Canto X · L2157–2171"),
    ]),route("The elder son","XII","A charge over an ox driver’s death takes three men to prison. The son’s song restores the voice he missed there.",green,[
      visit("elder","work",work,"An estancia job","The eldest describes growing up hungry and taking work on an estancia. He does not name the owner.","orphan","Canto XII · L2624–2646"),
      visit("elder","teamster",court,"The judge sends all three"),
      visit("elder","prison",cell,"Daily penance"),
      visit("elder","silence",party,"Speaking against silence"),
    ]),route("The second son","XIII–XIX","Two inventories frame the boy’s service to Vizcacha. He can claim the guardian’s odds and ends but still lacks his aunt’s cattle.",gold,[
      visit("younger","estate",aunt,"An inheritance in trust","An aunt takes in the second son and makes him her heir. At her death the judge takes charge of her cattle and sheep, citing the boy’s age.","estate","Canto XIII · L3097–3167"),
      visit("younger","dogs",guardian,"Guardian and dogs"),
      visit("younger","mares",mares,"The owner catches up","As Vizcacha cuts hair from a group of mares the boy sees the owner approaching and chooses to stay silent. A lash catches Vizcacha before he can ride away.","mares","Canto XIV · L3260–3282"),
      visit("younger","ink",guardian,"The second inventory","Among Vizcacha’s belongings an official finds a missing inkwell from the court. The boy has a second inheritance before he can lay hands on the first.","ink","Canto XVII · L3773–3859"),
      visit("younger","widow",widow,"A priest intervenes"),
      visit("younger","draft",draft,"Sent to the frontier","A friend tells the boy that the priest complained to the judge. He is taken for the first contingent, still waiting for his cattle.","widow","Canto XIX · L4157–4179"),
      visit("younger","question",party,"Where are the cattle?","His song ends with the thought of going back to ask the judge. He gives no account of recovering his aunt’s property.","heir","Canto XIX · L4173–4179"),
    ]),route("Picardía","XX–XXVIII","A shepherd, acrobat and cardsharp meets an officer at the polls. His story ties the politics of the levy to his discovery of his father.",blue,[
      visit("picardia","sheep",sheep,"Responsible for every lamb"),
      visit("picardia","rope",rope,"A fall from the rope"),
      visit("picardia","aunts",aunts,"Prayers every night"),
      visit("picardia","cards",cards,"A crooked partnership"),
      visit("picardia","ballot",vote,"Who holds the ballot?"),
      visit("picardia","muster",muster,"Another list"),
      visit("picardia","orderly",mess,"The adjutant’s orderly"),
      visit("picardia","rations",rations,"What reaches the soldier"),
      visit("picardia","alias",party,"A name that stuck","Learning who his father was, Picardía says, helped him reform. But he could never shed the name by which he first introduced himself to the family.","alias","Canto XXVI · L5061–5123"),
    ])],
  ];
  const figure=(x,y,tint,pose="stand",flip=false,hat="brim",hold)=>person(x,y,{scale:2,pose,tint,flip,hat,hold});
  const singer=(x,y,tint,flip)=>figure(x,y,tint,"hold",flip,"brim","lute");
  const desk=(x,y)=>[shape(box(x-24,y-16,48,16),"masonry","#bb8150","diagonal"),shape(box(x-27,y-18,54,4),"roof","#79492e")];
  const fence=(x,y)=>[times(5,i=>line([[x+i*14,y],[x+i*14,y-23]],2)),[6,15].map(d=>line([[x-3,y-d],[x+60,y-d]],2))];
  const flock=(x,y,tint)=>times(3,i=>place(group(
    shape(ring(0,-11,10,7,10),"interior",tint),shape(ring(9,-14,4,4,6),"roof","#694534"),
    [-6,6].map(dx=>line([[dx,-6],[dx,0]],1.5))),x+i*23,y-i%2*5));
  const fire=(x,y)=>[shape([[x-11,y],[x-6,y-10],[x-3,y-6],[x+1,y-19],[x+9,y-6],[x+8,y]],"roof","#b4512d"),
    line([[x-14,y-3],[x+14,y]],2),line([[x-14,y],[x+14,y-3]],2)];
  const tent=(x,y,scale)=>place(group(
    shape([[-44,0],[-38,-38],[2,-58],[42,-44],[49,0]],"masonry","#bb965e","diagonal"),
    shape([[-26,0],[-9,-42],[9,0]],"metal","#60412d"),line([[-9,-48],[-6,-66]],2)
  ),x,y,{scale});
  // Distinct hill profiles and watercourses as remembered in each scene.
  // III: bell and ambush, then flight over rises. La Vuelta III: hunting.
  // La Vuelta X: the sierra seen from a distance, before the ombú.
  const hills=[
    [[194,266],[224,258],[258,242],[277,240],[293,249],[337,266]],
    [[351,269],[369,259],[388,263],[410,256],[439,262],[458,255],[485,268]],
    [[206,595],[226,590],[242,577],[265,571],[287,578],[305,592],[351,588]],
    [[900,714],[922,699],[937,700],[953,691],[962,693],[983,683],[1006,696],[1034,714]],
  ];
  // II: the horse drinks. XXXI: four travellers dismount by another stream.
  const rivers=[
    [[825,462],[841,470],[884,473],[906,486],[950,490],[979,485],[1015,498]],
    [[34,699],[54,708],[79,711],[110,716],[153,712],[177,701],[201,699]],
  ];
  scene.push(hills.map(points=>shape([...points,[points.at(-1)[0],points[0][1]+1]],"foundation","#bba974","diagonal")),
    rivers.map(points=>shape(ribbon(smooth(points,12),6,2),"water","#739a9f")));
  text(975,52,"The ruin comes before the promise",25,"polity");
  text(888,82,"III · He tells us",18); text(1122,82,"VI · He returns",18);
  text(552,69,"Six months promised",17); text(551,127,"Three years pass",17,"warning");
  text(1286,142,"The cat calls",15);
  scene.push(place(rancho(0,0),1005,184,{scale:.73}),pampa(184,[[395,104],[501,88],[591,158],[1223,121]]),
    crowd(421,183,{scale:1.7,w:31,n:4}),singer(460,184,red),rider(537,183,{scale:1.85,hat:"brim",tint:red}),
    figure(630,183,blue,"stand",false,"cap"),figure(658,183,blue,"stand",true,"cap"),
    times(6,i=>shape(box(461+30*i,86,29,15),i?"interior":"roof",i?"#ebd9b5":red,i?undefined:"diagonal")),
    line([[461,81],[461,76],[490,76],[490,81]],2));
  // The first row beneath the house follows service and the two killings.
  // Below, Cruz's earlier route approaches the patrol from the left.
  scene.push(pampa(272,[[48,127],[187,310],[504,118],[646,247],[917,124],[1057,138],[1208,137]]),
    fence(72,270),figure(152,269,red,"bow",true),rider(296,268,{scale:1.55,tint:blue}),
    horse(409,267,{scale:1.7,gait:"walk"}),figure(541,269,blue,"reach"),desk(557,270),figure(601,269,red,"stand",true),
    figure(686,268,blue,"point",false,"cap"),figure(730,268,red,"walk",true),
    [-31,31].map(x=>line([[842+x,269],[842+x,250]],3)),line([[811,254],[827,263],[856,263],[873,254]],1.6),
    figure(953,268,green,"dance",false,"long"),figure(980,268,gold,"twirl",true),figure(1013,268,red,"point",true),
    rider(1122,269,{tint:red,scale:1.6,hat:"brim"}),hut(1260,268,{scale:1.75}),figure(1303,270,red,"walk"),
    pampa(357,[[41,131],[193,131],[338,139],[502,141],[665,156],[841,194],[1064,143],[1229,123]]),
    hut(89,355,{scale:1.7}),fire(130,357),figure(150,355,blue,"walk"),grass(220,357,11),figure(264,355,blue,"crouch"),
    figure(378,355,blue,"reach"),singer(412,355,gold,true),figure(443,355,green,"dance"),
    figure(537,355,blue),figure(585,355,red,"point",true,"top"),desk(581,355),
    grass(699,355,13),figure(758,355,red,"crouch"),
    rider(901,356,{scale:1.7,hat:"cap",tint:blue}),figure(942,355,red,"stand",true),rider(993,356,{scale:1.6,hat:"cap",flip:true,tint:gold}),
    figure(1100,354,red,"sit"),figure(1145,354,blue,"sit",true),shape([[1116,354],[1114,342],[1119,337],[1119,332],[1126,332],[1126,337],[1131,342],[1128,354]],"interior","#ad7447"),
    rider(1258,356,{scale:1.55,hat:"brim",tint:red}),rider(1303,356,{scale:1.55,hat:"brim",tint:blue}));
  text(337,429,"XIII · Two riders disappear",18,"polity");
  text(1057,429,"II · Fierro takes up the crossing again",18,"polity");
  scene.push(pampa(493,[[43,171],[235,234],[485,311],[1053,292]]),sun(747,465,21),
    hut(93,492,{scale:2.2,w:40}),hut(176,492,{scale:1.4}),
    rider(293,493,{scale:2.4,hat:"brim",tint:red}),rider(393,492,{scale:2.4,hat:"brim",tint:blue,horseTint:"#9a6235"}),
    times(3,i=>horse(513+60*i,491-i*3,{scale:2,gait:"walk",tint:i===1?"#ae7342":"#69493b"})),
    horse(924,483,{scale:1.9,gait:"stand"}),tent(1126,486,.72),tent(1268,491,.8),crowd(1190,493,{w:51,n:6,scale:1.8}));
  text(286,552,"III · Two hides for a roof",16); text(644,552,"VI · Find my son",16);
  text(1060,552,"IX · The captive saves Fierro",16);
  scene.push(pampa(595,[[52,126],[205,166],[399,142],[568,142],[752,123],[902,145],[1072,122],[1225,117]]),
    shape([[68,593],[94,567],[135,567],[152,593]],"masonry","#b48652","diagonal"),
    line([[94,567],[106,594]],1.5),line([[135,567],[116,594]],1.5),
    figure(323,593,red,"bow"),figure(441,595,red,"kneel"),figure(506,595,blue,"kneel",true),tent(474,592,.52),
    line([[618,593],[618,561]],3),line([[608,570],[628,570]],3),figure(655,595,red,"kneel",true),
    figure(802,594,gold,"kneel",false,"long"),figure(838,594,red,"walk",true),
    figure(953,594,gold,"reach",false,"long"),figure(971,594,green,"bow"),figure(996,594,red,"crouch",true),
    figure(1119,594,gold,"kneel",false,"long"),figure(1150,594,red,"kneel",true),grass(1252,594,10));
  text(351,662,"XXXI · Four ride to the stream",20,"polity");
  text(1067,662,"X · A different companion rides back",20,"polity");
  scene.push(pampa(715,[[46,118],[235,98],[390,119],[557,148],[767,126],[914,131],[1057,132],[1209,140]]),
    rider(1240,715,{scale:1.85,flip:true,hat:"long",tint:gold,horseTint:"#987349"}),
    rider(1303,715,{scale:1.85,flip:true,hat:"brim",tint:red}),
    grass(1081,713,10),figure(1098,712,gold,"crouch",true,"long"),figure(1127,712,red,"crouch",true),
    hut(825,713,{scale:1.85,w:33}),horse(577,714,{scale:1.65,flip:true,gait:"stand"}),
    horse(686,713,{scale:1.65,gait:"stand",tint:"#ab7348"}),
    [620,645].map((x,i)=>figure(x,713,i?gold:green,"walk",true)),
    singer(453,713,blue),singer(256,713,green),singer(307,713,red,true),
    times(4,i=>person(61+27*i,707+(i===1||i===2?4:0),{scale:2,hat:"brim",pose:"sit",flip:i>1,tint:[red,green,gold,blue][i]})));
  scene.push(pampa(801,[[38,140],[197,134],[353,139],[562,167],[761,133],[901,154],[1074,116],[1230,115]]),
    fence(69,799),figure(144,798,green,"reach",true),crowd(240,799,{scale:1.75,n:3,w:32}),figure(289,799,red,"point",true,"top"),
    shape(box(387,763,64,37),"masonry","#906e57"),shape(box(396,769,46,31),"metal","#46392d"),figure(416,798,green,"sit"),
    times(6,i=>line([[400+i*8,769],[400+i*8,799]],1.4)),
    flock(604,799,"#f1dbad"),figure(690,798,gold,"stand",true),hut(803,798,{scale:1.9}),fire(853,798),figure(867,798,gold,"sit",true),
    horse(950,797,{scale:1.7,gait:"stand"}),horse(996,798,{scale:1.7,gait:"walk",flip:true}),
    figure(1116,800,gold,"point"),figure(1150,800,green,"stand",true,"bun"),figure(1274,797,blue,"point",false,"cap"),figure(1311,797,gold,"walk",true),
    pampa(887,[[44,134],[209,134],[390,121],[559,111],[716,146],[889,135],[1067,129],[1227,120]]),
    flock(95,885,"#f1dbad"),figure(68,886,blue,"walk"),line([[222,886],[222,861],[222,877],[278,881],[325,875],[325,860],[325,886]],2),
    figure(274,881,blue,"spread"),figure(414,884,gold,"stand",false,"bun"),figure(441,884,blue,"kneel"),figure(471,884,green,"stand",true,"bun"),
    figure(586,884,blue,"sit"),figure(634,884,gold,"sit",true),desk(614,884),
    figure(759,884,blue,"point"),figure(811,884,red,"reach",true,"cap"),shape(box(777,854,11,16),"interior","#f6eacb"),
    crowd(935,884,{scale:1.65,n:4,w:37}),figure(997,884,red,"point",true,"cap"),
    fire(1126,886),figure(1100,886,blue,"sit"),figure(1151,886,gold,"sit",true,"cap"),
    times(4,i=>shape(box(1247+i*22,884-(4-i)*8,16,(4-i)*8),"masonry","#ac6c39","diagonal")));
  text(350,938,"XXXIII · The four leave under new names.",16);
  text(996,938,"Fierro’s song contains racist abuse and violence.",16,"warning");
  return {name:"One homecoming, told twice",layout:"dense",
    note:"Read the panels down the page. The first follows Fierro’s levy, two killings and Cruz’s earlier flight. Each box above the post stands for six months. The judge promises one and Fierro serves six. The dashed roof marks the same rancho. In the middle, two friends cross a frontier into inhabited country that Fierro calls a desert. The return runs right to left. Under it, the two sons and Picardía tell their stories from left to right. Hills, streams and trails illustrate scenes. They give no survey positions or distances. "+warning,
    places:{settlements,titles,regions:{"The ruined home":[15,15,1370,387],"The crossing":[15,402,1370,236],"The return":[15,638,1370,307]}},
    geography:{chart:"land",cartouche:[204,52],allEstimated:true,climate:"none",panels:{y:[402,638]},
      boundaries:[[[680,448],[689,465],[681,490],[686,503]]]},
    passages,anchors,scene:group(scene),land:{roads,hills,rivers},books:books(routes)};
}

// The two tellings of the ruin have one t and two readingOrder values.
// Keep all other undated episodes on a second scale, in performance order.
function timeline() {
  const {service,fugitive,total,separation}=reckoning;
  const promise=reckoning.reliefPromiseMonths/12, crossing=service+fugitive;
  const tracks=[
    ["word","The word","News and signals",red],
    ["ride","The ride","Crossings and returns",blue],
    ["cruz","Cruz","Cruz and Picardía",gold],
    ["ground","The land","Home and exile",green],
    ["flight","Danger","Escape and pursuit","#a75242"],
    ["song","The guitar","Who speaks","#73476c"],
    ["sons","The family","Loss and kinship",green],
    ["work","Work","Labour and pay",blue],
    ["law","Authority","Judges and officers",gold],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));

  // Each array traces one line of testimony. The place in the account
  // determines reading order even when the singer is recalling earlier events.
  const threads=[
    ["The ruin twice",red,"Fierro opens with a memory of the working day. Listen for the ruin before the judge has even made his promise.",[
      ["song","song","A sleepless singer"],["dawn","ground","At the fire"],["branding","work","Branding day"],
      ["home","word","Ruin foretold",first],["roundup","song","Song cut short"],["voters","word","Absent voter"],
      ["term","word","Relief due","The judge promises replacements in six months. The mark falls at the end of that term. Fierro will wait much longer."],
      ["post","ride","To the post"],["ruin","ride","Ruin found",found],["cat","ground","A cat calls"],["rent","sons","Children hired out"],
    ]],
    ["The colonel’s men",blue,"Work and danger count towards the years of service. Neither puts Fierro’s name on the pay list.",[
      ["field","work","Unpaid wheat"],["ambush","flight","A bell rings"],["escape","ride","A horse taken"],
      ["stripped","ride","On foot"],["pay","work","No advance"],["stakes","law","Four straps"],["leave","ride","Desertion"],
    ]],
    ["Fierro in hiding",red,"The singer tells of two killings and a night on the open pampa. He acquires a companion in the middle of the fight with the patrol.",[
      ["dance","word","A racist taunt"],["death","flight","By the fence"],["low","ground","No wake"],
      ["store","law","A second death"],["reed","ride","Into the grass"],["alarm","word","Hoofbeats"],
      ["ally","cruz","Cruz intervenes"],["draught","ground","A shared jug"],
    ]],
    ["Cruz tells his story",gold,"Cruz moves backwards from the night of the patrol to a lost home of his own. He explains his commission only at the end.",[
      ["errands","work","Sent away"],["flight-cruz","law","A gunman dies"],["strings","song","Cut strings"],
      ["lamp","flight","Lamp covered"],["sergeant","law","A commission"],["west","ride","Follow sunset"],
      ["break","song","Guitar smashed","Fierro breaks the instrument on the ground, declaring that nobody else will play it. The closing account of the two riders comes in another voice."],
      ["cross","cruz","Last settlements","The closing voice sees the riders pass the line and leaves their fates open. The position follows Fierro’s later reckoning in La Vuelta XI."],
    ]],
    ["The two across the line",blue,"Fierro takes us back to the crossing. Two years apart end at a shelter made from two hides. The men go back to help the chief when he falls ill.",[
      ["again","song","Fierro resumes"],["water","ground","A voice imagined"],
      ["resume","cruz","The crossing","Fierro himself picks up the story of the two riders. It is the same departure told in the third person at the end of the first poem."],
      ["hostages","law","An interpreter"],["apart","cruz","Kept apart",apart],["shelter","ground","Two hides"],
      ["hunt","work","Foraging"],["mounts","ride","Hired mounts"],["herds","work","Herds return"],
      ["care","cruz","A duty repaid"],["charge","word","Find my son",charge],["grave","ground","A cross","Fierro digs the grave and marks it with a cross. He wanders among the tents thinking he hears Cruz call, just as he thought he heard his wife beside the stream."],
    ]],
    ["Two survivors",gold,"The woman’s history comes to Fierro later. Her account of the child’s death interrupts his first description of the scene.",[
      ["cry","flight","A cry"],["abduct","sons","Two years captive"],["child","flight","A child killed"],
      ["rescue","flight","She saves him"],["prayer","ground","Both kneel"],
      ["flight","ride","A dark horse","Fierro offers his own horse to the woman who has been held captive. He takes his opponent’s dark horse. They must leave before they are discovered."],
      ["night","ride","Night riding"],["hide","ground","Day cover"],["range","ground","Grief at the hills"],
      ["part","ride","The farewell","Fierro reaches an estancia with the woman who had been held captive. They say goodbye."],
    ]],
    ["Three sons",green,"Fierro explains how two young men found him. The third introduces himself much later. His story supplies an answer to Cruz’s dying request.",[
      ["reckon","cruz","Ten years?","Three years at the frontier, two on the run and five beyond the line. Fierro allows that he could be wrong."],
      ["reports","law","Cases forgotten?"],["sons","sons","Fierro named",sons],["hospital","word","Their mother"],
      ["name","ride","Picardía sings","Picardía joins the gathering. His name alone gives the listeners no way of identifying his father."],
      ["father","word","Sergeant Cruz",father],["audience","word","Three listeners","Poverty forces the four to seek separate shelter. Before they part, Fierro’s two sons and the son of Cruz listen to his counsel."],
    ]],
    ["The elder son in prison",green,"The first son loses his freedom over an unresolved case. His account distinguishes the people who run the prison from the punishment itself.",[
      ["orphan","sons","No shelter"],["teamster","work","Ox driver slain"],["prison","law","Three confined"],["silence","word","Speech denied"],
    ]],
    ["The second son’s legacies",gold,"Two inheritances bring the second son little comfort. He can name what was in the hut but can only wonder where his cattle went.",[
      ["aunt","ground","An aunt’s care"],["estate","law","A minor’s estate"],["dogs","sons","Vizcacha"],
      ["mares","work","The owner’s lash"],["maxim","song","Vizcacha advises"],["bell","ground","A final bell"],
      ["ink","law","The inkwell"],["heir","sons","Heir again"],["howl","flight","Howling dogs"],["widow","ride","Another levy"],
    ]],
    ["Picardía under orders",blue,"The boy moves from sheep to a tightrope and then the card table. The officer who demands half the winnings turns up again when Picardía goes to vote.",[
      ["sheep","work","Lost lambs"],["rope","flight","A fall"],["aunts","cruz","Nightly prayers"],
      ["cards","work","Card tricks"],["fine","law","The officer’s cut"],["ballot","flight","In the stocks"],
      ["muster","work","The new list"],["pleas","sons","Empty bags"],["alias","cruz","A stubborn name"],
      ["unpaid","cruz","No wages"],["orderly","ground","A better fire"],["rations","law","Only crumbs"],
    ]],
    ["The last challenge","#73476c","A duel of questions in verse turns to an unresolved death. The people who heard the challenge stand between the singers.",[
      ["challenge","song","A chord"],["law","law","A spider’s web"],["wheel","song","Time turns"],
      ["brother","flight","Nine remember"],["creek","ground","At the stream"],
      ["unite","sons","Stay united"],["blade","flight","Spare a life"],
      ["disperse","ride","Four departures","They agree to change names. The narrator keeps a promise secret and gives neither the new names nor the destinations."],
      ["rights","law","A claim for rights"],["close","song","For everyone"],
    ]],
  ];
  const dates={home:service,term:promise,post:0,ruin:service,cross:crossing};
  const marks={father:"revelation",disperse:"divergence",death:"death",child:"death",bell:"death",
    ally:"convergence",rescue:"battle",sons:"discovery",brother:"revelation",charge:"death"};
  const line=id=>Number(evidence[id].locator.match(/L(\d+)/)[1]);
  const rows=threads.flatMap(t=>t[3]).sort(([a],[b])=>evidence[a].index-evidence[b].index || line(a)-line(b));
  const positions={gaucho:total,song:total+rows.filter(([id])=>!evidence[id].index && !(id in dates)).length};
  const start=positions.song;
  const events=rows.map(([id,track,name,note],i)=>{
    const p=evidence[id],segment=id in dates ? "years" : p.index ? "song" : "gaucho";
    const date=p.locator.split(" ")[1], t=dates[id] ?? ++positions[segment];
    const kind=marks[id] || "milestone";
    return {id,segment,era:segment,track,name,t,date,readingOrder:i+1,major:kind!=="milestone" || id in dates || !!note,
      certainty:"canonical",kind,...source(id,note),...(id==="flight" && {locator:"Canto X · L2147–2171"})};
  });
  const at=id=>events.find(e=>e.id===id);
  const spans=[
    ["promised","word","6 months",0,promise,red,"term"],
    ["service","ride","3 years",0,service,blue,"ruin"],
    ["run","ride","2 on the run",service,crossing,red,"reckon"],
    ["beyond","ride","5 beyond",crossing,total,green,"reckon"],
    ["separation","cruz","At least 2?",crossing,crossing+separation.estimate,gold,"apart"],
  ].map(([id,track,label,t0,t1,tint,key])=>({id,track,label,t0,t1,tint,segment:"years",kind:"era",
    books:source(key).books,certainty:id==="separation"?"inferred":"canonical",
    note:evidence[key].locator+". "+(id==="separation"?apart+" The bar compares lengths from a common origin. Its ends are approximate.":evidence[key].note)}));
  const links=[
    ["home","ruin","One return","foreshadow","The ruined home of III, stanza 49, reappears in VI, stanza 169. The song tells the ending before the levy."],
    ["cross","resume","Same crossing","convergence","Fierro resumes in the first person where the first poem left the pair’s fate open."],
    ["apart","shelter","A shared roof","causal","Once the chief permits them to live together, the two men put up a shelter made out of horse hides."],
    ["apart","reckon","Within the five","convergence","The separation belongs inside the last five years. Adding the two again would count them twice."],
    ["name","father","His father’s name","convergence","When Picardía arrives his name tells us nothing of his father. His story changes that."],
    ["charge","father","The missing name","convergence","Picardía tells how he learned his father’s name. His own investigation supplies the link back to Cruz’s request."],
    ["father","audience","Cruz’s son","convergence","The narrator now includes Cruz’s son among the three listeners."],
    ["pay","stakes","The major remembers","causal","Fierro’s name is missing from the pay list. When he is tied down later the major explicitly reminds him of his complaint."],
    ["strings","lamp","In the dark","causal","Cruz cuts the strings. When a gun appears he plunges the room into darkness and heads for the door."],
    ["teamster","prison","Three sent on","causal","The elder son and the two who testify are all dispatched to the ordinary courts. The son describes arriving at the penitentiary with the case unresolved."],
    ["fine","muster","The officer again","convergence","The officer who shares Picardía’s winnings is also the one who rounds up men for the next levy."],
    ["brother","creek","A fight averted","causal","The singer’s account of a brother’s death gives a second meaning to the challenge. The crowd intervenes before Fierro and the young men ride off."],
  ].map(([from,to,label,kind,note])=>{
    const ids=[from,to],refs=[...new Set(ids.flatMap(refsFor))];
    return {from,to,label,shortLabel:label,note,kind,locator:ids.map(locatorFor).join(" and "),refs,
      books:[...new Set(ids.map(id=>titles[evidence[id].index]))]};
  });
  const segments=[
    {id:"years",mode:"linear",t0:0,t1:total,weight:19,breakAfter:true},
    {id:"gaucho",mode:"linear",t0:total+.5,t1:start+.5,weight:27,breakAfter:true},
    {id:"song",mode:"linear",t0:start+.5,t1:positions.song+.5,weight:54},
  ];
  const eras=segments.map(({id,t0,t1},i)=>({id,segment:id,t0,t1,label:["Years since the levy","El Gaucho · episodes in order","La Vuelta · episodes in order"][i]}));
  const ticks=times(total+1,t=>({t,segment:"years",label:String(t),major:true}));
  for (const segment of ["gaucho","song"]) {
    const contents=events.filter(e=>e.segment===segment);
    for (const label of new Set(contents.map(e=>e.date))) {
      const matches=contents.filter(e=>e.date===label);
      ticks.push({segment,t:(matches[0].t+matches.at(-1).t)/2,label,major:true});
    }
  }
  // The canto axis carries ordinals throughout both songs. Repeat the
  // number beside key events and all points on the separate year scale.
  for(const event of events) if (!event.major) delete event.date;
  const chronology={
    basis:"El Gaucho III promises relief in six months. Fierro reports three years in VI. In La Vuelta XI he counts three in service, two as a fugitive and five beyond the frontier.",
    uncertainty:"Fierro allows for error. His separation from Cruz lasts at least about two years inside those five. Its bar shares the crossing as a starting point for comparison. The exact dates remain open.",
    travel:"The left scale measures years. After each break, a step advances one episode in the order of the telling. The cantos above them refer to the poem in that section. Distances between events there carry no measure of time.",refs:[0,1],
  };
  const routes=titles.map((title,i)=>threads.filter(t=>at(t[3][0][0]).books[0]===title).map(([name,tint,note,rows])=>{
    const ids=rows.map(r=>r[0]);
    assert.ok(ids.every(id=>evidence[id].index===i));
    return {name,tint,note,refs:[...new Set(ids.flatMap(bookRefs))],stops:ids.map(id=>at(id).name)};
  }));
  return {name:"The years Fierro counts",
    note:"Both tellings of the ruin fall at the same homecoming. To the right of the year scale, the two songs unfold by episode. Cruz and the three younger singers each go back to events already past. Follow the request in VI of La Vuelta to Picardía’s discovery in XXVI. "+warning,
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,42],calendar:"Years since the levy, then the two songs",
      annotations:[
        {at:[173,456],width:185,title:"One ruin",text:"In III, stanza 49, Fierro anticipates what he finds in VI, stanza 169. Two stanzas later only the cat answers."},
        {at:[173,618],width:185,title:"Two absences",text:"Two years on the run precede the crossing. About two apart from Cruz fall within the five years beyond the line."},
        {at:[173,850],width:185,title:"The canto scale",text:"Beyond the breaks, each step follows the singer’s voice. Read the Roman numerals as cantos."},
      ],
      scale:{xLeft:161,xRight:1340,breakGap:28,segments},eras,tracks,spans,axis:{ticks},events,links,chronology},
    places:{regions:{"Fierro’s count":[15,82,373,856],"The first song":[388,82,334,856],"The continuation":[722,82,660,856]}},
    books:books(routes)};
}

// Only the first panel measures a stay. A sighting and a report of a
// crossing must never count as time spent at either place.
function itinerary() {
  const travelers=[
    ["alone","Fierro",red],["outward","With Cruz",blue],
    ["inward","With the woman",gold],["family","With the sons",green],
  ].map(([id,name,color])=>({id,name,color}));
  const stations=[
    ["levy","The roundup","A song interrupted","A justice of the peace interrupts a gathering. The singer will later distinguish the duration of military service from that of his flight."],
    ["line","The frontier","Service","Fierro gives the judge’s promised term in III. In La Vuelta XI he counts three years of frontier service."],
    ["rancho","The rancho","One ruin",found],
    ["patrol","The patrol","A change of side","The patrol has come to arrest Fierro at night. A man from its ranks takes his part and their journey together begins."],
    ["start","An estancia","Horses","The two friends drive off a herd. The return journey also ends at an estancia. They may be different places."],
    ["border","The crossing","Two voices","The first narrator leaves the riders’ fate open. Fierro resumes the story in La Vuelta."],
    ["sight","Last settlements","Seen behind them","Cruz asks Fierro to look back after they have crossed the frontier."],
    ["tents","First tents","The two separated",apart],
    ["grass","The tall grass","Shelter for two","They make themselves a shelter with two horse hides. This is the first place Fierro describes living together again."],
    ["chief","The chief’s side","A bedside vigil","Their plan to return home gives way to a visit to the sick chief. He dies in the epidemic and Cruz falls ill too."],
    ["grave","Cruz’s grave","A cross","Fierro marks the grave himself. He keeps returning to lie beside it until another person’s distress draws him away."],
    ["fight","A cry in the field","Mutual aid","Fierro follows a cry. The woman he finds there pulls his opponent off him. He helps her gather her child’s remains."],
    ["escape","Open country","A horse offered","Fierro offers his mount to the woman and takes the dead man’s horse."],
    ["cover","Day cover","Night travel","The fugitives hide where they can find shelter. A pause until dark does not establish how many nights the whole journey took."],
    ["hills","The sierra","On the horizon","Fierro reports seeing the hills before reaching ombú country. The song gives no mountain name or pass."],
    ["end","An estancia again","A farewell","In La Vuelta X the two part here. The ensuing search for the children belongs to XI."],
    ["race","The races","Two sons",sons],
    ["singers","The gathering","A singer appears",father],
    ["stream","The stream","Three listeners",evidence.creek.note],
  ].map(([id,name,sublabel,note],i)=>({id,name,sublabel,note,row:i+1}));
  const panels=[
    {id:"levy",label:"Frontier service",unit:"year",min:0,max:reckoning.service},
    {id:"out",label:"Beyond the line",unit:"step",min:1,max:10},
    {id:"back",label:"The return",unit:"step",min:1,max:12},
  ];
  const samples=[];
  function point(panel,travelerId,id,key,stationId,position,kind,label,note) {
    const {id:panelId,label:clock,unit}=panels[panel];
    samples.push({id,travelerId,stationId,panelId,clock,unit,position,kind,label,evidence:"primary",
      order:samples.length+1,...source(key,note)});
  }
  point(0,"alone","rounded","roundup","levy",0,"departure","Taken","Fierro could have fled when the judge arrived. He says that he stood still, believing that he had no reason to run. The year count begins with the levy.");
  point(0,"alone","service","post","line",0,"dwell","Three years","The judge promises relief in six months. Fierro recalls three years at the frontier. His reckoning covers service throughout the region.");
  Object.assign(samples.at(-1),{end:reckoning.service,locator:"El Gaucho III · L604–640, VI · L1456–1491 and La Vuelta XI · L2421–2436",refs:[0,1],books:titles});
  point(0,"alone","return","ruin","rancho",reckoning.service,"arrival","The ruin",found);
  point(1,"outward","ally","ally","patrol",1,"stop","Cruz turns","Against the other riders Cruz objects to killing a brave man. He joins Fierro in the fight. Later, in XII, he explains how he came to be the sergeant in the patrol.");
  point(1,"outward","horses","cross","start",2,"departure","The herd","The closing voice takes the story up in the third person. Fierro and Cruz drive horses ahead of them.");
  point(1,"outward","passed","cross","border",3,"elapsed","They cross","They have already passed the line when Cruz tells Fierro to look back.");
  point(1,"outward","behind","cross","sight",4,"sighting","A look back","At dawn Cruz points out the last settlements. Fierro weeps. The narrator leaves the men’s fate open.");
  point(1,"outward","retold","resume","border",5,"report","Retold","La Vuelta II resumes the same crossing from within the travelling party.");
  point(1,"outward","arrive","resume","tents",6,"arrival","First tents","The first tents Fierro and Cruz reach belong to an Indigenous community. Fierro’s word for desert can obscure the people living there.");
  point(1,"outward","separate","apart","tents",7,"report","Two years?",apart);
  point(1,"outward","reunite","shelter","grass",8,"arrival","Together");
  point(1,"outward","nurse","care","chief",9,"stop","Sickbed");
  point(1,"outward","marker","grave","grave",10,"stop","A grave","Cruz dies after asking Fierro to find his son. His companion buries him, sets up a cross and repeatedly returns to the graveside.");
  point(2,"inward","captive","child","fight",1,"report","Her story");
  point(2,"inward","rescue","rescue","fight",2,"stop","Her aid");
  point(2,"inward","mount","flight","escape",3,"departure","An offer","Fierro offers his own horse to a woman who had been held captive. Their ride back begins without Cruz.");
  point(2,"inward","sheltered","hide","cover",4,"stop","In hiding");
  point(2,"inward","view","range","hills",5,"sighting","Hills seen","The first sight of a range gives the two a landmark. The song places them next on ground where the ombú grows. No ascent is recorded.");
  point(2,"inward","part","part","end",6,"arrival","They part","Fierro and his companion reach an estancia. He bids her farewell here.");
  point(2,"family","name-heard","sons","race",7,"report","Fierro",sons);
  point(2,"family","stranger","name","singers",8,"report","Picardía","In XX, Picardía joins the gathering with Fierro and his sons. The singer has yet to disclose who his father was.");
  point(2,"family","answer","father","singers",9,"report","Cruz",father);
  point(2,"family","bank","creek","stream",10,"arrival","Dismount");
  point(2,"family","listeners","audience","stream",11,"stop","Advice","Fierro’s two sons listen with the son of Cruz. Lack of means prevents the four from staying together.");
  point(2,"family","divide","disperse","stream",12,"departure","Four ways","The last shared location is the stream. The narrator lets the four go in different directions and tells us they agreed to change names. No new name or destination is supplied.");
  for (const s of samples) {
    if (s.id==="service") continue;
    s.locator=(s.refs[0]===0?"El Gaucho ":"La Vuelta ")+s.locator.replace("Canto ","");
    if (s.id==="marker") s.locator="La Vuelta VI · L1517–1547 and VII · L1560–1590";
    if (s.id==="ally") s.locator+=" and XII · L2903–2925";
    if (s.id==="divide") s.locator="La Vuelta XXXI · L6463–6478 and XXXIII · L6783–6799";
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
    writeJSON(path.join(output,"land.json"),{...sheet.land,roads:sheet.land.roads.map(r=>r.map(p=>names.get(p)||p))});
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
