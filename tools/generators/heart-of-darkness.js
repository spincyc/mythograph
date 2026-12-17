// node tools/generators/heart-of-darkness.js [data/heart-of-darkness[-VIEW]]
// Count nonempty paragraphs within each HTML chapter of Gutenberg 219.
// The river, the order of telling and the stops have independent scales.
const assert = require("node:assert/strict");
const path = require("node:path");
const { readFileSync } = require("node:fs");
const { box, group, line, place, ring, shape, smooth, times } = require("../kit/shapes");
const { person, curtains, chair } = require("../kit/figures");
const { wood } = require("../kit/map");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { plateLimit, renderThumbSVG } = require("../build");

const companion = "heart-of-darkness", title = "Heart of Darkness";
const plate = require("../../data/plates/travel.json")[companion];
// Preserve the original three source indices. The collected edition is a
// second witness to the scenes, with different paragraph breaks.
const parts = [1,2,3];
const sources = [
  ...parts.map(n => plate.sources[0][1] + "#link2H_4_000" + n),
  ...parts.map(n => "https://en.wikisource.org/wiki/Youth:_a_Narrative,_and_Two_Other_Stories/Heart_of_Darkness/Section_" + n),
];
const common = { companion, title, author:"Joseph Conrad", category:"Literary & historical", sources };
const book = (limits, routes = []) => [{ title, sources, limits, routes }];
const refsFor = locator => [...new Set([...locator.matchAll(/(I+) ¶/g)].map(m => m[1].length - 1))];
const cite = (locator, note) => ({ locator, note, refs:refsFor(locator) });
const bothEditions = refs => [...refs,...refs.map(n=>n+3)];
const red = "#973b28", sea = "#295e73", green = "#336044", ink = "#302e2d", gold = "#bd8b3e", cream = "#ffefca";

function draw(suffix, make) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  const { anchors, ...sheet } = make();
  const { spec } = writeSheet(dir, { id, ...common, ...sheet });
  if (anchors) {
    // The kit measures numeric points. Share them by name on disk, including
    // the bank vertices where the steamer actually touches land.
    const names = new Map(Object.entries(anchors).map(([k,p]) => [p,k]));
    const ref = p => names.get(p) || p;
    const { land, places } = sheet;
    for (const p of Object.values(places.settlements)) p.at = ref(p.at);
    for (const r of land.roads) r.points = r.points.map(ref);
    for (const key of ["coast","rivers"]) land[key] = land[key].map(edge => edge.map(ref));
    writeJSON(spec, { ...JSON.parse(readFileSync(spec,"utf8")), anchors });
    writeJSON(path.join(dir,"places.json"), places);
    writeJSON(path.join(dir,"land.json"), land);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world)), limit = plateLimit(world);
  assert.ok(bytes < limit);
  console.log(id, bytes, limit);
}

const waves = (w, n) => times(n, i => line(smooth(times(17, j =>
  [(j-8)*(w-22*i)/16, 7*i + 2*Math.sin(2*j+i)]), 9), 1.3, "canal"));

// I ¶1–4. Five people at rest on a yawl. Marlow sits by the mizzen.
function nellie() {
  return group(
    shape([[-103,-50],[-97,-50],[-99,-158],[-103,-158]],"roof",ink),
    shape([[26,-49],[31,-49],[32,-231],[28,-231]],"roof",ink),
    shape([[33,-222],[33,-81],[156,-79]],"interior",cream,"diagonal"),
    shape([[22,-206],[-65,-174],[-81,-89],[22,-85]],"interior","#bb6944","diagonal"),
    shape([[-105,-146],[-151,-120],[-154,-77],[-105,-81]],"interior",cream),
    line([[-166,-52],[-102,-158],[-82,-124]],1.6),
    line([[-92,-53],[29,-230],[179,-58]],1.8),
    line([[-89,-84],[27,-81]],3), line([[-158,-74],[-103,-77]],2),
    line([[28,-210],[-67,-176]],2),
    [-86,-44,-10,55,94].map((x,i) => person(x,-39,{
      pose:i===1?"crouch":i===4?"stand":"sit", plain:true, scale:2.45, flip:i>1,
    })),
    shape(smooth([[-166,-53],[-81,-45],[32,-44],[161,-62],[132,-25],[92,-5],[-97,-5],[-139,-19]],12,true),"roof",sea),
    shape([[-151,-42],[-65,-35],[38,-35],[147,-51],[134,-39],[41,-25],[-65,-25],[-146,-34]],"interior",gold),
    line([[137,-40],[183,5]],1.4), waves(353,4));
}

// II ¶20. The two deckhouses, the roof on stanchions, then the wheelhouse.
// This profile belongs to the ascent as a whole, outside the river scale.
function scow() {
  return group(
    [-81,-22].map(x => group(shape(box(x,-46,48,31),"interior","#cc965d","horizontal"),
      shape(box(x+5,-38,11,23),"roof",ink),shape(box(x+25,-39,16,12),"glass",cream))),
    times(8, i => shape(box(-98+i*28,-52,2.2,36),"metal",ink)),
    shape(box(-104,-57,211,5),"roof",ink),
    shape(box(14,-98,12,41),"metal",red),shape(box(13,-98,14,8),"roof",ink),
    shape(box(48,-83,44,26),"interior","#ba8259"),shape(box(46,-86,48,3),"roof",ink),
    shape(box(58,-78,27,20),"glass",cream), person(67,-58,{scale:1.14,pose:"reach"}),
    person(103,-17,{scale:1.42,pose:"bow"}),line([[110,-33],[133,8]],1.6),
    shape([[-119,-20],[126,-20],[110,0],[-104,0]],"roof",sea),
    shape(ring(-119,-12,15,15,18),"metal",gold),
    times(8,i=>line([[-119,-12],[-119+15*Math.cos(i*Math.PI/4),-12+15*Math.sin(i*Math.PI/4)]],1.25)),
    line([[-108,-13],[114,-13]],1.3),waves(290,3));
}

// The two pieces have the same ragged edge. The lines stand for writing,
// without turning the pen strokes into a tally of pages or quoted words.
function report() {
  const tear = times(33, i => [-96+6*i, -54+4*Math.sin(i*3.85)+3*Math.sin(i*.65)]);
  const writing = (y, w) => line(times(54, j =>
    [-75+w*j/53, y+2.2*Math.sin(j*11.1+y)+1.3*Math.sin(j*2.1)]),1.7);
  return group(
    [14,7,0].map(d => shape([[-96+d,-210-d],[96+d,-210-d],...tear.slice().reverse().map(([x,y])=>[x+d,y-d])],"interior",cream)),
    line([[-50,-185],[46,-185]],4.5), line([[-33,-175],[32,-175]],2),
    [145,151,135,147,81,142,154,92].map((w,i) => writing(-157+i*12,w)),
    place(group(shape([...tear,[96,-19],[-96,-19]],"roof",red,"diagonal"),
      line([[-72,-38],[65,-38]],3)), -10,23,{turn:5}));
}

// III ¶52–53. The packet on the table is distinct from the torn report.
function room() {
  const scale = 8;
  return group(
    [-112,0,112].map(x => group(shape(box(x-41,-208,82,207),"glass",cream),
      curtains(x,-212,{w:90,h:211,tint:"#765044",swags:2}))),
    line([[-180,0],[180,0]],2.5),
    [-75,75].map((x,i) => group(chair(x,0,{flip:!!i,scale,tint:gold}),
      person(x,0,{scale,flip:!!i,pose:"sit",dress:i?"gown":"coat",hat:i?"bun":"hair",tint:i?ink:sea}))),
    [-43,43].map(x=>shape([[x-6,0],[x-4,-45],[x+4,-45],[x+6,0]],"roof",gold)),
    shape(box(-56,-44,112,8),"roof","#764b32"),
    shape([[1,-44],[4,-50],[53,-50],[50,-44]],"interior",cream),
    line([[6,-50],[26,-44]],1.2));
}

// I ¶50, 61, 69–70. Leave a gap in the rush fence above the creek.
function central() {
  return group(
    [[0,0],[32,3]].map(([x,y])=>place(group(
      shape(box(0,0,22,12),"interior","#d7af75"),
      shape(box(8,4,6,8),"roof",ink),
      shape([[-3,1],[4,-7],[18,-7],[25,1]],"roof","#a66538","diagonal")),x,y)),
    line([[-7,18],[-7,-11],[21,-11]],1.2),line([[33,-11],[60,-11],[60,18]],1.2),
    [0,40].map(x=>times(6,i=>line([[x-6+5*i,-15+(i%3)],[x-6+5*i,-8]],.95))));
}

// II ¶33 and III ¶4. Marlow's two views through the glasses supply the
// broken roof and the three differently sized openings in the mud wall.
function stationHouse() {
  return group(
    shape(box(-43,-16,86,16),"interior","#bf905c"),
    shape([[-50,-15],[-34,-29],[29,-29],[50,-15]],"roof","#965833","horizontal"),
    shape([[-31,-19],[-27,-26],[-18,-22],[-22,-18]],"roof",ink),
    shape([[8,-20],[11,-26],[26,-24],[22,-20]],"roof",ink),
    [6,9,5].map((d,i)=>shape(box(-29+i*26,-12,d,d),"roof",ink)));
}

// The steamer profile and the three scenes below it have their own scales.
// Give the engravings paper, independent of the shoreline and relief mask.
function mount() {
  return group(
    line([[0,365],[1400,365]],2),
    [549,1046].map(x=>line([[x,378],[x,525]],1)),
    shape(box(0,540,1400,115),"interior","#f1dfb7"),
    shape(box(0,655,1400,305),"interior","#faf0d7"),
    [478,922].map(x=>group(
      line([[x,671],[x,918]],1),
      [671,918].map(y=>shape([[x,y-8],[x+5,y],[x,y+8],[x-5,y]],"roof",gold)))),
    [245,700,1155].map(x=>group(
      [1,-1].map(dir=>line([[x+dir*66,681],[x+dir*164,681]],.9)),
      line([[x-80,927],[x+80,927]],.8),
      shape([[x-8,927],[x,923],[x+8,927],[x,931]],"roof",red))));
}

const jump = (event,label) => ({hash:"#heart-of-darkness-timeline?event="+event,label});
function river() {
  const anchors = {}, settlements = {}, passages = [], roads = [];
  function stop(id,place,at,offset,label,locator,note,links) {
    anchors[id.split("/")[1]] = at;
    settlements[place] = {at,offset,kind:"illustrated",major:true};
    return {id,place,label,...cite(locator,note),links};
  }
  const ascent = [
    stop("river/creek","Central Station",[149,238],[-4,60],"Out of the creek","I ¶50–53 · II ¶4",
      "The steamer is underwater when Marlow arrives. Months of work pass before it can leave the creek. He tells us how long the ascent takes before describing the first bend.",
      [{hash:"#heart-of-darkness-itinerary?item=repairs",label:"How long at Central?"}]),
    stop("river/hut","The reed hut",[459,134],[0,-46],"Notes in the margin","II ¶9 · II ¶36–37",
      "The woodpile carries a warning. In the hut Marlow finds a manual dotted with what looks like code. At the Inner Station the Russian recognises his book. He wrote the notes in Russian.",
      [jump("manual","The lost book")]),
    stop("river/fog","Night anchorage",[705,216],[0,-54],"The headman answers","II ¶13–14",
      "In the fog a crewman tells Marlow what he would do if they caught the people on shore. Marlow goes on to wonder how the hungry men restrain themselves. His guesses are his own.",
      [jump("headman","The headman’s words")]),
    stop("river/passage","Western passage",[974,201],[0,-66],"The helmsman dies","II ¶18–23 · III ¶22",
      "Marlow picks the channel on the side where he expects the station. One man sounds in the bows while another steers. The helmsman dies in the attack. Later the Russian says Kurtz ordered it.",
      [jump("order","The Russian’s account")]),
    stop("river/inner","Inner Station",[1248,125],[0,-43],"Voices on the bank","II ¶33 · III ¶15 · III ¶30–31",
      "A woman raises her arms as she faces the steamer. At departure she calls out and the people on shore answer. Marlow gives neither a translation nor a firm account of her ties to Kurtz.",
      [jump("gesture","She raises her arms"),jump("response","The crowd answers")]),
    stop("river/descent","Downstream",[1116,259],[0,33],"With the current","III ¶30–31 · III ¶36",
      "Marlow turns the steamer downstream. He puts their speed at twice that of the ascent. The next breakdown leaves the length of the return open."),
    stop("river/island","Island repairs",[830,289],[0,54],"Tied with a shoestring","III ¶39 · III ¶60",
      "At the head of an island Kurtz entrusts Marlow with papers and a photograph. Marlow later wonders whether Kurtz had meant to give him another bundle.",
      [jump("packet","Kurtz hands it over"),jump("doubt","The other bundle")]),
  ];
  const {creek,hut,fog,passage,inner,island} = anchors;
  const edges = [
    [[191,281],[262,264],[315,240],[375,193],[421,177]],
    [[498,176],[571,177],[649,214]],
    [[803,207],[881,188],[950,194]],
    [[1054,217],[1130,199],[1211,173]],
    [[1301,152],[1266,203],[1206,238]],
    [[1057,283],[992,267],[936,251],[887,261]],
  ];
  edges.forEach((via,i) => {
    const from = ascent[i].place, to = ascent[i+1].place;
    passages.push({from,to,via,directed:true,mode:"river"});
    roads.push({kind:"sealane",minZoom:1,points:[settlements[from].at,...via,settlements[to].at]});
  });
  const audiences = [
    stop("words/nellie","The Nellie",[245,755],[0,-69],"What the listeners hear","I ¶1–4 · III ¶42–45 · III ¶87",
      "Four companions share the anchored yawl with Marlow. He repeats the words he says he heard in the cabin. By the time the attendant announces Kurtz’s death at dinner Marlow has left the cabin.",
      [jump("whisper","In the cabin"),jump("death","News at dinner")]),
    stop("words/report","The journalist",[700,755],[0,-69],"The torn report","II ¶29 · III ¶49",
      "Marlow tears off the genocidal postscript. A Company official examines what remains and leaves dissatisfied. The journalist takes the shortened report away. Whether it ever appears in print is unknown.",
      [jump("postscript","The addition"),jump("offer","An inspection"),jump("handoff","The handoff")]),
    stop("words/name","The Intended",[1155,755],[0,-69],"The word he substitutes","III ¶52–53 · III ¶60 · III ¶80–85",
      "The Intended puts a hand over the packet on the table. When she asks for Kurtz’s last word, Marlow hears the cry again in the dusk. Aloud he tells her Kurtz said her name.",
      [jump("whisper","Compare the whisper"),jump("name","Marlow’s answer")]),
  ];
  passages.push(
    {from:"The Nellie",to:"The journalist",directed:true,break:"III ¶49. The visit takes place in Marlow’s story. The Nellie remains at anchor."},
    {from:"The journalist",to:"The Intended",directed:true,break:"III ¶49–53. The journalist departs with the report. Marlow brings the Intended a different packet."});
  // The footpaths occupy an independent strip. The caravan leaves from
  // the yard. The later fire at the wreck begins a separate path.
  const dot = (key,name,at,offset,zoom=1)=>{
    anchors[key]=at;
    settlements[name]={at,offset,kind:"illustrated",major:false,minZoom:zoom};
    return name;
  };
  const jetty = dot("jetty","Jetty",[54,484],[8,29]);
  const blast = dot("blast","Cliff blast",[139,436],[0,-16]);
  const chain = dot("chain","Chain gang",[209,464],[0,31]);
  const gully = dot("gully","Broken pipes",[282,428],[0,-15]);
  const grove = dot("grove","Grove",[360,489],[0,28]);
  const office = dot("office","Accounts",[449,435],[0,-19]);
  const yard = dot("yard","Yard",[512,484],[0,29]);
  const ruins = dot("ruins","Empty villages",[618,437],[0,-16]);
  const escort = dot("escort","Road camp",[730,486],[0,27]);
  const slope = dot("slope","Hot hills",[825,434],[0,-16]);
  const bush = dot("bush","Hammock",[893,482],[0,31]);
  const gate = dot("gate","Rush fence",[993,437],[0,-17]);
  const wreck = dot("wreck","Wreck",[1093,484],[0,28]);
  const store = dot("store","Store fire",[1156,434],[0,-17]);
  const roomKey = dot("room","Brickmaker’s room",[1275,434],[0,-17]);
  const bank = dot("bank","Creek bank",[1318,488],[0,28]);
  const deck = dot("deck","Iron deck",[1192,482],[0,30]);
  const wade = dot("wade","Shallows",[356,211],[-8,59]);
  const middle = dot("middle","Midstream",[1118,191],[1,35]);
  const house = dot("house","Hill house",[1248,53],[0,-31],1.7);
  const grass = dot("grass","Grass trail",[1300,85],[0,-19],1.7);
  const fire = dot("fire","Forest edge",[1357,48],[-13,-15],1.7);
  const scowDeck = dot("scow","Steamer deck",[708,612],[0,30]);
  const cabin = dot("cabin","The cabin",[283,595],[0,-24]);
  const mess = dot("mess","Mess room",[1118,595],[0,-24]);
  function leg(from,to,via,mode="land",road=true) {
    passages.push({from,to,via,directed:true,mode});
    if (road) roads.push({kind:"track",minZoom:1,points:[settlements[from].at,...via,settlements[to].at]});
  }
  function gap(from,to,reason) {
    passages.push({from,to,directed:true,break:reason});
  }
  leg(jetty,blast,[[78,469],[87,450],[117,445]]);
  leg(blast,chain,[[166,439],[179,453]]);
  leg(chain,gully,[[237,449],[251,431]]);
  leg(gully,grove,[[307,448],[320,477],[343,482]]);
  leg(grove,office,[[378,476],[402,470],[412,449]]);
  leg(office,yard,[[479,458],[479,472]]);
  leg(yard,ruins,[[552,479],[580,451]]);
  leg(ruins,escort,[[646,435],[670,467],[704,469]]);
  leg(escort,slope,[[767,487],[801,454]]);
  leg(slope,bush,[[849,441],[856,465]]);
  leg(bush,gate,[[920,468],[952,458],[965,439]]);
  leg(wreck,store,[[1107,461],[1139,451]]);
  leg(store,roomKey,[[1197,446],[1221,437],[1256,443]]);
  leg(roomKey,bank,[[1306,455],[1320,471]]);
  leg(bank,deck,[[1268,480],[1226,489]],"land",false);
  leg(wade,"The reed hut",[[375,193],[421,177]],"river",false);
  leg("Western passage",middle,[[1054,217]],"river",false);
  leg(middle,"Inner Station",[[1164,193],[1211,173]],"river",false);
  gap("The reed hut",house,"II ¶36 · III ¶4, 17. The Russian remembers his old house and visits to the station. Their dates and his way between them are unknown.");
  gap(house,"Inner Station","III ¶17 looks back to a dispute at the house before Marlow saw the trader on the bank in II ¶33–34.");
  gap("Inner Station",scowDeck,"II ¶35. The trader boards the steamer. Its profile has a separate scale.");
  gap(scowDeck,cabin,"III ¶23. From beside the rail Marlow looks into the cabin. Only the change of his attention is shown.");
  gap(cabin,"Inner Station","III ¶24–26. Marlow goes ashore. Return from the steamer detail to the riverbank.");
  leg("Inner Station",grass,[[1270,120],[1283,102]]);
  leg(grass,fire,[[1315,59],[1328,42],[1345,39]],"land",false);
  gap(fire,scowDeck,"III ¶29. Marlow helps Kurtz down the hill. He gives no exact return path to the couch aboard.");
  gap("Island repairs",cabin,"III ¶39–42. The position of the boat when Marlow enters with a candle is unknown.");
  gap(cabin,mess,"III ¶44. Marlow leaves Kurtz and joins the others at dinner. The rooms have no plan here.");
  gap(mess,"The Nellie","III ¶46–48, 87. Marlow tells the listeners what he makes of the cry. Only his voice connects the vessels.");

  const visit = (id,place,label,locator,note,event) => ({
    id,place,label,...cite(locator,note),...(event && {links:[jump(event,label)]}),
  });
  const below = [
    visit("rapids/jetty",jetty,"Three wooden buildings","I ¶32–34",
      "After the ocean passage Marlow rides with a Swedish captain. From the bridge he sees a jetty and houses scattered over a rocky slope. The captain singles out the Company buildings and offers to send up four boxes."),
    visit("rapids/blast",blast,"A railway in pieces","I ¶35",
      "A boiler lies in the grass beside the ascent. Marlow passes an overturned railway truck and rusting rails. A warning sounds, people run and the cliff explodes in smoke. He can see no change in its face.","rail"),
    visit("rapids/baskets",chain,"Six baskets of earth","I ¶36–37",
      "A chain linking six men by the neck sounds at every step. Their guard shoulders his rifle on seeing Marlow. The men pass close enough for Marlow to see their ribs. He turns downhill to avoid following them.","chains"),
    visit("rapids/ravine",gully,"On the way down","I ¶37–38",
      "Marlow skirts a pit whose purpose he cannot explain. He almost falls into a second cut in the hillside, a ravine full of smashed drainage pipes. The roar of the rapids follows him under the trees."),
    visit("rapids/shade",grove,"A biscuit changes hands","I ¶39–41",
      "The men lying here have come from the coast under contracts, according to Marlow. One closes his fingers slowly over a biscuit Marlow offers. A man crawls to the river to drink. No name connects either man with the chain gang.","shade"),
    visit("rapids/door",office,"Looking back downhill","I ¶42–48",
      "The accountant objects to a sick agent’s groans and the carriers’ voices because he wants accurate entries. From his doorway Marlow can still see the treetops below. This is where he first hears what Kurtz sends downriver.","clerk"),
  ];
  const march = [
    visit("caravan/message",office,"A message by word of mouth","I ¶47–49",
      "The accountant asks Marlow to give Kurtz an assurance that all is well. He fears a letter might be intercepted at Central Station. Marlow leaves the next day. He never tells us whether the message reached Kurtz."),
    visit("caravan/yard",yard,"Goods moving both ways","I ¶44–49",
      "Cotton, beads and brass wire go upcountry. Ivory comes back in much smaller volume. After ten days here Marlow leaves with sixty men. His two hundred miles refer to the walk still ahead."),
    visit("caravan/walls",ruins,"Where the walls remain","I ¶50",
      "The paths fan out through grass, scrub and ravines. Marlow sees the ruins of grass walls in several deserted villages. He asks the listeners to imagine armed men rounding up carriers along a road near Gravesend.","villages"),
    visit("caravan/escort",escort,"A claim to road work","I ¶50",
      "A man camping with an armed escort claims to maintain the road. Marlow can hardly see a road. Three miles farther on he stumbles over a man shot in the forehead. He gives no evidence identifying the killer."),
    visit("caravan/fever",slope,"A coat for shade","I ¶50",
      "On the exposed hills Marlow holds a coat above a companion prone to fainting. The man gives money as his reason for coming. When fever makes him unable to walk, the burden passes to the carriers."),
    visit("caravan/pole",bush,"The carriers leave","I ¶50",
      "After quarrels over carrying a heavy man, Marlow sends the hammock ahead one morning. Within an hour he finds it in a bush, the passenger hurt and the carriers gone. He recalls the doctor’s wish to observe changes in travellers."),
    visit("caravan/gate",gate,"A break in the fence","I ¶50–51",
      "The river comes back into sight on the fifteenth day. Through a gap in the rush fence Marlow reaches Central Station. His first news there concerns a steamer already sunk. The salvage work will take months.","manager"),
  ];
  const repairs = [
    visit("repairs/hull",wreck,"A fire seen from the hull","I ¶54–55",
      "Marlow has turned his back on the station to work on the boat. A grass store full of cloth and beads goes up in flames. An agent runs to the water with a leaking pail and then hurries back."),
    visit("repairs/embers",store,"An accusation and a beating","I ¶56",
      "By the time Marlow walks up, a man is being beaten near the embers. The accusation of starting the fire comes from others. Marlow sees him sick for days afterwards and then sees him leave.","fire"),
    visit("repairs/torch",roomKey,"A blindfold and a torch","I ¶56–59",
      "The brickmaker takes Marlow into the main building. In the candlelight Marlow notices a painting of a blindfolded woman bearing a torch. He learns that Kurtz painted it here while waiting to go inland.","portrait"),
    visit("repairs/creek",bank,"Who could send rivets?","I ¶60–61 · I ¶67–68",
      "The agent follows him down to the wreck. Marlow lets the man think he has powerful friends and tries to turn their presumed influence into rivets. The messenger goes out weekly and the caravans keep arriving without them."),
    visit("repairs/iron",deck,"Two men dancing","I ¶69–72",
      "Marlow tells the foreman to expect rivets within three weeks. The noise of their dance on the iron deck comes echoing back across the creek. In the next three weeks five parties arrive with supplies for a different enterprise.","expedition"),
  ];
  const crew = [
    visit("crew/push",wade,"Pushing the steamer","II ¶7–8",
      "Marlow remembers men wading out to push the boat free more than once. Some joined en route. This mark represents repeated groundings of unknown position. The fireman works on board and keeps an eye on the water gauge.","fireman"),
    visit("crew/fuel","The reed hut","Two kinds of reading","II ¶9–12",
      "While Marlow puzzles over a book, the pile of fuel disappears onto the steamer. The manager and his companions shout to fetch him back. With the current growing stronger he tries to gauge progress against a tree but loses sight of it."),
    visit("crew/pay","Night anchorage","What can wire buy?","II ¶13–15",
      "The headman speaks briefly in the fog. Marlow then describes a weekly payment of three lengths of brass wire. Trading requires a village, willing sellers and permission to stop. The men cannot count on any of the three.","hunger"),
    visit("crew/pole","Western passage","A hand on the pole","II ¶18–22",
      "The sounding pole shows deeper water along the steep bank. Its user drops flat but keeps hold of it as arrows fly. The fireman ducks by the furnace. In the pilot-house the helmsman reaches for a rifle and is struck by a spear.","loss"),
    visit("crew/wheel",middle,"Back at the wheel","II ¶30–32",
      "Marlow puts the helmsman’s body overboard. The men on the two decks murmur for reasons Marlow supplies. Taking the wheel again, he hears a passenger boast about the shooting. He credits the whistle with ending the attack.","burial"),
    visit("crew/warning","Inner Station","A snag by the landing","II ¶33–35",
      "The steamer passes the clearing, stops its engines and drifts back. A man ashore warns Marlow of a submerged snag. Once on board he urges Marlow to keep up enough steam to sound the whistle again.","landing"),
  ];
  const trader = [
    visit("trader/hut","The reed hut","His old home","II ¶36–37",
      "The Russian identifies the hut as his old house and says he arranged the stack of wood. He recalls setting out with goods from a Dutch firm on the coast. He cannot say if the ivory he sent back reached the firm."),
    visit("trader/wait",house,"What he tells of the house","III ¶4 · III ¶17",
      "He describes nursing Kurtz twice and waiting for days during his absences. He recalls a woman speaking to Kurtz and pointing at him inside the house. He guesses why she was angry but admits he could not follow her speech.","ivory"),
    visit("trader/shore","Inner Station","The man in patches","II ¶33–35",
      "Through his glasses Marlow sees a man waving from the water’s edge. His attention shifts from the man’s bright patches to his warnings about the landing. The manager and armed agents head uphill while the trader comes aboard."),
    visit("trader/deck",scowDeck,"A promise of discretion","II ¶37 · III ¶20–22",
      "Marlow returns the annotated manual. Later the Russian says Kurtz ordered the attack to frighten the steamer away and asks Marlow to keep quiet. He leaves with the book and cartridges. He speaks of a waiting canoe. Marlow does not describe its departure.","order"),
  ];
  const pursuit = [
    visit("night/rail",scowDeck,"Two sets of fires","III ¶23",
      "Marlow wakes after midnight. A fire on the hill lights up a corner of the house where the ivory is under guard. Through the trees he sees a separate glow from the camp and hears a drum."),
    visit("night/light",cabin,"The light is still on","III ¶23–24",
      "A sudden outcry breaks through the drumming and chant. A glance into the lighted cabin shows Kurtz missing. Marlow nearly calls for help, then decides to keep the disappearance to himself."),
    visit("night/landing","Inner Station","Past a sleeping agent","III ¶25–26",
      "An agent bundled in a coat sleeps on a chair close by. Marlow leaves him asleep and jumps ashore alone. He describes the decision as an act of loyalty but admits he still cannot explain it."),
    visit("night/dew",grass,"A semicircle in the dark","III ¶26–27",
      "A broad track in the dewy grass leads Marlow to infer that Kurtz crawled. He follows it at first, then runs in a wide arc to get ahead of a movement he is unsure he has even seen."),
    visit("night/meeting",fire,"Short of the nearest fire","III ¶28–29",
      "Kurtz gets to his feet as Marlow reaches him. The closest fire is within thirty yards. Fearing the sound of Kurtz’s voice, Marlow switches from threats to assurances about the reception he will get in Europe.","search"),
    visit("night/couch",scowDeck,"Back aboard","III ¶29–31",
      "Marlow has supported Kurtz down the hill with an arm around his neck. Once Kurtz lies on the couch, Marlow’s legs shake. By departure the men have moved Kurtz to the airier pilot-house."),
  ];
  const last = [
    visit("voice/shutter","Inner Station","An open shutter","III ¶30–35",
      "Kurtz looks out from the pilot-house. The people answer the woman’s call. Seeing rifles come out, Marlow repeatedly pulls the whistle. She holds her ground and reaches towards the boat. Smoke cuts off his view.","response"),
    visit("voice/bends","Downstream","Recognition in Europe","III ¶36–38",
      "As one bend gives way to another, Kurtz imagines kings meeting him at railway stations. His talk of motives and future recognition outlasts his physical strength. Marlow can still hear a powerful voice."),
    visit("voice/papers","Island repairs","A voice for print","III ¶39",
      "After asking Marlow to keep the packet, Kurtz murmurs a broken phrase. Marlow wonders whether it comes from a speech or a newspaper. He remembers that Kurtz wanted to write for the press again.","packet"),
    visit("voice/candle",cabin,"What the candle reveals","III ¶40–43",
      "Kurtz says he is waiting in darkness although a candle stands near his eyes. Marlow describes a sudden change of expression. His account gives the repeated cry but no reply from Kurtz explaining its object.","whisper"),
    visit("voice/dinner",mess,"An announcement","III ¶44–46",
      "Marlow extinguishes the candle before leaving. Across the table the manager watches him. When the attendant announces the death, the others rush out. Marlow stays by the lamp and never goes back to Kurtz.","death"),
    visit("voice/ebb","The Nellie","The listener takes over","III ¶47–48 · III ¶87",
      "Marlow compares Kurtz’s cry with his own silence when he nearly died. After the drawing-room story, the Director speaks of the tide. The last view down the Thames belongs to the unnamed listener.","ebb"),
  ];

  function route(name,note,visits) {
    const used = [...new Set(visits.flatMap(v=>v.refs))];
    return {name,note,visits,stops:visits.map(v=>v.place),major:true,refs:bothEditions(used)};
  }
  // The unnamed river reads from left to right on the ascent. The creek at
  // Central, the wooded islands and the slope at the Inner Station come from
  // I ¶50, 61 and II ¶3–5, 33. No coordinates or tributaries are identified.
  const rivers = [[[21,149],[26,184],[41,201],[68,200],[89,217],[119,210],[134,216],creek]];
  const hills = [
    // I ¶34–38, 48, 50. The blasted cliff, the cut beside the
    // descent, the office above the grove and the hills of the march.
    [[44,435],[66,420],[84,423],[106,406]],
    [[263,453],[278,467],[282,490],[277,502]],
    [[370,432],[390,419],[417,414]],
    [[630,489],[658,469],[692,449],[720,437]],
    [[786,440],[764,423],[746,427]],
    [[234,204],[255,201],[287,199],[315,193]],
    [[1156,88],[1184,63],[1235,53],[1281,54],[1324,72]],
  ];
  const coast = [
    [[0,0],[0,287],[50,262],[97,255],[126,262],[138,249],creek,[167,251],[203,231],[268,224],[321,207],[370,190],[407,143],hut,[498,124],[553,133],
      [640,168],[721,178],[797,153],[883,136],[958,154],[1032,169],[1111,154],[1171,128],inner,[1328,98],[1400,96],[1400,0]],
    // Clip the return edge at the panel rule, clear of the engraved bank.
    [[0,349],[84,328],[124,336],[196,319],[277,304],[337,284],[420,235],[492,216],[568,235],[639,302],[723,336],[786,328],
      [855,307],[939,304],[1025,329],[1095,319],[1175,288],[1261,266],[1331,238],[1400,226],[1400,560],[0,560]],
    [[712,286],[771,262],[809,267],island,[745,306],[685,303]],
    [[256,302],[320,251],[390,220],[359,252],[301,281]],
    [[989,226],[1001,222],[1019,228],[1034,239],[1015,243],[998,237]],
  ];
  const forests = [
    [[304,494],[328,462],[339,446],[371,445],[391,467],[371,490],[350,484]],
    [[933,493],[960,473],[1021,463],[1033,492],[1000,512]],
    [[260,299],[319,254],[376,227],[339,259],[298,279]],
    [[711,288],[770,267],[807,269],[823,286],[740,304],[691,302]],
    [[17,199],[62,209],[91,225],[119,222],[136,239],[121,251],[82,244],[16,270]],
    [[223,218],[268,211],[311,204],[360,175],[386,162],[344,197],[295,216],[257,222]],
    [[283,311],[239,342],[151,352],[73,350],[56,340],[164,329]],
    [[1100,355],[1214,296],[1311,254],[1382,237],[1386,333],[1300,317],[1225,365]],
    [[320,296],[425,245],[509,232],[572,253],[636,321],[520,295],[457,320],[357,311]],
    [[504,92],[598,121],[674,163],[574,137]],
    [[1011,55],[1050,20],[1168,17],[1157,66],[1132,119],[1098,149],[1046,146],[1063,116]],
    [[1326,20],[1385,43],[1383,83],[1344,89],[1328,63]],
  ].map(p=>wood(p));
  const scene = group(
    mount(), place(central(),166,204), place(stationHouse(),1248,54),
    place(nellie(),245,826,{scale:.56}), place(report(),700,819,{scale:.53}), place(room(),1155,825,{scale:.58}),
    place(scow(),708,612,{scale:.67}),
    // I ¶34–38. Jetty, upturned truck and lengths of broken pipe.
    times(4,i=>line([[26+i*6,479],[26+i*6,493]],1.1)),
    shape(box(24,481,32,6),"roof","#9a6942"),
    shape([[151,465],[169,465],[165,474],[154,474]],"roof",gold),
    [155,166].map(x=>shape(ring(x,462,3,3,10),"metal",ink)),
    [[275,457,33],[283,466,-21],[269,476,-36]].map(([x,y,turn])=>
      place(shape(box(-7,-2,14,4),"metal",cream),x,y,{turn})),
    // I ¶45, 50, 55–56. Plank office, broken walls, hammock and grass fire.
    shape(box(435,428,28,18),"interior","#c6834d","horizontal"),
    shape([[432,428],[438,421],[460,421],[466,428]],"roof",ink),
    line([[445,445],[445,434],[451,434],[451,445]],1.3),
    line([[601,460],[602,445],[613,446],[613,454],[630,454],[631,442]],2.1),
    line([[873,469],[914,463]],2.2),
    shape([[876,470],[892,476],[909,464],[904,476],[882,480]],"roof",red),
    place(central(),978,441,{scale:.63}),
    shape([[1144,449],[1140,434],[1147,438],[1153,419],[1161,437],[1170,428],[1167,450]],"roof",red),
    shape([[1148,450],[1154,436],[1162,450]],"interior",gold),
    // A broken trail towards the trees marks Marlow’s dash in III ¶27.
    line([[1300,85],[1314,61],[1326,46]],1.1),line([[1333,42],[1344,40],[1356,48]],1.1),
    [jetty,blast,chain,gully,grove,office,yard,ruins,escort,slope,bush,gate,wreck,store,roomKey,bank,deck,
      wade,middle,grass,fire].map(key=>{
      const [x,y]=settlements[key].at;
      return group(shape(ring(x,y,5.2,5.2,12),"interior",cream),shape(ring(x,y,2.7,2.7,10),"roof",red));
    }),
    // II ¶18. Only the grassy head of the shoal rises clear of the water.
    shape([[996,232],[1008,225],[1021,231],[1026,237],[1011,236]],"roof",green),
    [[974,227,22],[937,221,29],[898,217,18],[862,221,27],[830,226,14]].map(([x,y,w])=>
      shape([[x-w/2,y],[x-2,y-2],[x+w/2,y+2],[x+2,y+3]],"glass","#e1ca8a")),
    // Ring and anchor at the overnight halt. The arrowheads turn at the station.
    line([[705,209],[705,229]],2.6), line([[694,214],[716,214]],2.6),
    line([[692,221],[695,226],[705,230],[715,226],[718,221]],2.5),
    [[324,232,-37],[554,176,10],[871,190,-13],[1084,208,-20],[1202,239,161],[923,253,172]]
      .map(([x,y,turn])=>place(shape([[-10,-5],[10,0],[-10,5],[-5,0]],"roof",red),x,y,{turn})),
    // The inclined pole and tattered flag at the woodpile, II ¶9.
    line([[428,137],[421,95]],1.3),shape([[421,95],[406,92],[411,99],[402,102],[423,104]],"roof",red),
    times(3,i=>shape(box(433+i*2,131-i*4,18,4),"roof","#935736")),
    shape([[457,133],[457,119],[480,119],[480,133]],"interior",cream),
    shape([[450,119],[468,108],[488,119]],"roof","#9e6233"),
    [creek,hut,[705,205],passage,inner,anchors.descent,island].map(([x,y])=>group(
      shape(ring(x,y,7,7,16),"interior",cream),shape(ring(x,y,3.5,3.5,12),"roof",red))),
  );
  return {
    name:"What Marlow passes on",
    note:"On the Nellie Marlow repeats Kurtz’s whisper. At the drawing room table he supplies another last word. Between them lies the report he cuts. Read the footpaths across the middle first. Then follow the river above from the creek to Kurtz and back to a breakdown. The profile and three scenes below each have their own scale.",
    geography:{chart:"land",climate:"none",allEstimated:true,panels:{y:[540,655]},cartouche:[208,51],
      scale:{label:"River sequence · no distance scale"}},
    anchors,land:{coast,rivers,hills,forests,roads},scene,passages,
    places:{settlements,titles:{
      "Miles to the Inner Station":[788,52,0,24,"polity"],
      "Marlow’s estimates · II ¶9, 13, 18":[788,79,0,16,"chamber"],
      "About 50 miles":[456,59,0,19,"river"],
      "About 8 miles":[705,131,0,19,"river"],
      "About 1½ miles":[974,108,0,19,"river"],
      "Below the rapids · I ¶34–48":[271,391,0,19,"polity"],
      "The march · I ¶49–50":[795,391,0,19,"polity"],
      "At Central · I ¶55–70":[1210,391,0,19,"polity"],
      "He hears Kurtz whisper twice":[283,604,0,22,"warning"],
      "III ¶42–43 · Place unknown":[283,630,0,15,"chamber"],
      "An attendant announces his death":[1118,604,0,21,"warning"],
      "III ¶44–46 · Marlow stays at table":[1118,630,0,15,"chamber"],
      "“The horror! The horror!”":[245,866,0,32,"warning"],
      "Marlow tells the four listeners":[245,905,0,18,"chamber"],
      "The report, postscript torn off":[700,866,0,25,"warning"],
      "He takes what the official inspected":[700,905,0,18,"chamber"],
      "“your name”":[1155,866,0,36,"warning"],
      "Marlow answers her request":[1155,905,0,18,"chamber"],
    },regions:{"Steaming upriver":[0,0,1400,365],
      "Below the rapids":[0,365,549,175],"The march":[549,365,497,175],"Central Station":[1046,365,354,175],
      "On the steamer":[0,540,1400,115],"Three audiences":[0,655,1400,305]}},
    books:book("The river and city are unnamed. All positions, widths and bends are schematic. Read the footpaths below the river as three separate scenes in I ¶34–70. The hills belong to the station and the march. The forest trail and detour follow III ¶26–29. The Russian cannot give a bearing for the lake in his story. Paragraphs count from one in each part of Gutenberg 219. The collected edition divides them differently. The creek, wooded islands, shoals and hill at the Inner Station follow I ¶50, 61, II ¶3–5, 18, 33 and III ¶4. The three distances count back from one destination. Each illustration has its own scale. The yawl, steamer, report and drawing room follow I ¶1–4, II ¶12 and ¶20, III ¶44–46, III ¶49 and III ¶52–53 with imagined details. The listeners have only Marlow’s account.",[
      route("Marlow’s steamer","I ¶50–53 to III ¶39. The river runs across the page in order of approach. The repair island has no known position relative to the outward stops.",ascent),
      route("Three audiences","I ¶1–4, II ¶29 and III ¶42–85. Compare the words Marlow gives each audience. The three scenes take place at different times.",audiences),
      route("Below the rapids","I ¶34–48. Follow Marlow up the hill, down into the grove and back up to the accounts office. His detour keeps two groups of workers distinct.",below),
      route("The sixty carriers","I ¶44–51. The march starts after the ten-day wait. Only the arrival at the fence has a numbered day.",march),
      route("The brickmaker and the foreman","I ¶54–72. A fire draws Marlow to the brickmaker. Back at the wreck he shares his expectations with a mechanic.",repairs),
      route("Hands aboard","II ¶7–35. Men push, fire the boiler, sound and steer. Read what Marlow sees alongside what he assumes about the men’s hunger.",crew),
      route("The Russian trader","II ¶33–37 and III ¶4–22. A remembered house, a warning from the shore and an accusation made in confidence. His earlier visits have no continuous track.",trader),
      route("The midnight search","III ¶23–31. A lit cabin stands empty. A trail in the grass and a dash ahead of Kurtz take Marlow near the fires, then back aboard.",pursuit),
      route("The voice on the return","III ¶30–48, 87. From the open shutter to dinner by lamplight, then to a different vessel and the listener’s final view.",last),
    ]),
  };
}
draw("",river);

// These are the twenty reading windows in the paragraph index. A window
// takes one unit even if it contains a single paragraph. Within each, order
// the selected passages by their appearance, without implying simultaneity.
function timeline() {
  const index = require("../../research/expansion-v3/heart-of-darkness.json");
  const tracks = [
    ["deck","The Nellie","On the Thames",sea],
    ["teller","Marlow","In his story","#845018"],
    ["voices","Other voices","Through Marlow",red],
    ["paper","On paper","Who holds it",green],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const events = [];
  function moment(id,track,name,locator,note,kind="milestone") {
    const [part,para] = locator.split(" ¶");
    const window = index.reading.findIndex(w=>w.part===part.length && w.start<=parseInt(para) && w.end>=parseInt(para));
    assert.ok(window>=0);
    events.push({id,track,name,kind,major:true,books:[title],readingOrder:events.length+1,date:locator,
      segment:"telling",t:window,...cite(locator,note)});
  }
  moment("anchor","deck","At anchor","I ¶1–4",
    "The flood tide holds the Nellie in the Thames estuary. Marlow sits by the mizzen. The Director, Lawyer, Accountant and unnamed narrator make four other people aboard.");
  moment("opening","deck","Marlow begins","I ¶8",
    "Marlow’s first remark concerns the darkness of this very place. The unnamed listener gives us both the setting and Marlow’s words.");
  moment("roman","teller","Roman ships","I ¶10–12",
    "Marlow invites his audience to imagine a Roman officer coming north to this river. What looks like home from the yawl might have looked like the end of the world from another vessel.");
  moment("london","teller","Back in London","I ¶15–16",
    "Looking for a ship after his return to London, Marlow reaches back to the maps that fascinated him as a child.");
  moment("aunt","paper","An aunt writes","I ¶17–19",
    "The river on a shop-window map makes Marlow think of a trading company. After his male relatives do nothing, an aunt writes that she can approach the wife of an administrator.");
  moment("hens","voices","Two hens","I ¶20",
    "The death of Fresleven opens a post. Only months later does Marlow hear about the captain beating a village chief over two hens. A report identifies the man who struck back as the chief’s son.");
  moment("signature","paper","A signature","I ¶21–23",
    "Across the Channel, Marlow promises to keep Company business secret. Later a visitor will invoke the Company’s claim to Kurtz’s papers.");
  moment("doctor","voices","The calipers","I ¶25–26",
    "A doctor measures Marlow’s head and asks about madness in his family. When Marlow asks about the corresponding measurements on return, the doctor admits that he never sees the men again.");
  moment("guns","voices","A hidden camp?","I ¶30–31",
    "A warship fires into the bush. Marlow sees the guns and smoke. Someone aboard tells him that the target is a camp hidden from view. Marlow’s ship delivers letters to the warship and goes on.");
  moment("rail","teller","A blast","I ¶34–35",
    "A railway truck lies upside down on a path past rusting rails. People scatter at a warning. An explosion shakes the hillside, yet the cliff seems unchanged.");
  moment("chains","teller","Six men in chains","I ¶36",
    "Six men carry baskets of earth up the path together. Marlow hears the chain before he sees them.");
  moment("shade","teller","In the grove","I ¶39–41",
    "Under the trees Marlow finds sick and exhausted workers who have sought shade. He supplies no names connecting them to the six men on the path.");
  moment("clerk","voices","The accountant","I ¶45–46",
    "At the station below the rapids the chief accountant praises Kurtz as an agent. The Accountant on the Nellie is a different man.");
  moment("message","paper","No letter","I ¶47–48",
    "The accountant entrusts an assurance to Marlow by word of mouth. He fears that somebody at Central Station would read a letter to Kurtz. The message has a prospective bearer but no recorded delivery.");
  moment("villages","teller","The march","I ¶49–50",
    "Marlow sets out with sixty carriers. In place of inhabited villages he describes abandoned walls. A claim to road maintenance gives way to his account of finding a man shot dead on the route.");
  moment("manager","voices","Three months?","I ¶51–53",
    "Marlow recalls months of salvage and repairs. During the first interview the manager predicts three months before departure.");
  moment("fire","teller","A shed burns","I ¶55–56",
    "From the wreck Marlow sees a man run with a leaking pail. At the fire he sees the beating of a man accused of starting it. He cannot tell the listeners that the man did it.");
  moment("portrait","voices","Who painted it?","I ¶57–59",
    "The brickmaker credits Kurtz with a painting of a woman carrying a torch while blindfolded. He takes Marlow for a member of the same influential circle as the artist.");
  moment("dark","deck","Faces fade","I ¶66",
    "The listener can scarcely see the others now. Marlow’s voice continues in the dark.");
  moment("rivets","teller","No rivets","I ¶70–71",
    "Marlow predicts rivets in three weeks. He tells us next about the arrivals that took their place.");
  moment("expedition","teller","Five arrivals","I ¶71–74",
    "Five parties come to Central Station, each headed by a rider on a donkey. Marlow learns that the manager’s uncle leads the Eldorado Exploring Expedition. He watches uncle and nephew conferring.");
  moment("dugout","voices","A turn upriver","II ¶1–3",
    "Marlow overhears the manager describe a clerk taking ivory downriver. After three hundred miles Kurtz is said to have turned back with four paddlers. Marlow imagines this scene without knowing why Kurtz went back.");
  moment("ahead","teller","Two months up","II ¶4",
    "Marlow announces the interval from leaving the creek to reaching the bank below Kurtz’s station. The story now returns to the ascent itself.");
  moment("heckle","deck","An interruption","II ¶6",
    "A voice asks Marlow to be civil. The narrator can tell that somebody else is awake but leaves the speaker unnamed.");
  moment("fireman","teller","At the boiler","II ¶8",
    "The fireman feeds the boiler and watches the glass. Marlow claims to know what the man fears. We hear no account from the fireman himself.");
  moment("manual","paper","A lost book","II ¶9",
    "At the hut Marlow picks up a book on seamanship. He takes the writing in the margin for a cipher.","discovery");
  moment("warning","voices","Wait for light","II ¶11–13",
    "At dusk the manager invokes the woodpile warning to persuade Marlow to wait until daylight. The steamer anchors. Morning brings fog, and an outcry the people on board cannot place.");
  moment("headman","voices","The headman","II ¶14",
    "A crew leader asks for the people on shore to be caught. To Marlow’s question about what he would do with them he answers that he would eat them.");
  moment("hunger","teller","Whose restraint?","II ¶14",
    "Marlow wonders what keeps the crew from turning on their employers. He reports three pieces of wire a week and a six-month engagement. Neither the weeks paid nor purchases of food can be counted.");
  moment("loss","teller","The helmsman","II ¶18–23",
    "A crewman sounds the channel while the helmsman steers. The attack kills the helmsman. Marlow guesses that Kurtz is dead too.","death");
  moment("match","deck","A match flares","II ¶26",
    "The unnamed narrator sees Marlow’s face again as the flame lights his pipe.");
  moment("lie","teller","He admits a lie","II ¶29",
    "Before he has even told his companions about the landing, Marlow admits to a lie. He makes them wait to hear what he said.");
  moment("postscript","paper","A postscript","II ¶29",
    "Marlow describes seventeen pages of eloquence. The scrawled addition calls for extermination. Its appearance suggests to him that Kurtz wrote it later.");
  moment("burial","teller","Overboard","II ¶30",
    "After his long digression about Kurtz, Marlow describes pulling the spear out and putting the helmsman’s body into the river. The reactions he reports from the two decks differ.");
  moment("boast","voices","Smoke or hits?","II ¶31–32",
    "A passenger hopes the gunfire has killed many people on shore. Marlow points to the smoke and says most of the shots went high. A moment later the supposed destruction of the station proves a mistake.");
  moment("landing","teller","The bank at last","II ¶33",
    "The arrival announced at the start of Part II now comes into view through Marlow’s glasses. A man on the bank waves them in.");
  moment("return","paper","Russian notes","II ¶36–37",
    "Marlow returns the book. The Russian acknowledges his own notes in the margin. Marlow’s supposed cipher was another language.","revelation");
  moment("ivory","voices","A threat","III ¶4",
    "The Russian says Kurtz threatened him over ivory. He describes expeditions to villages by a lake but cannot give Marlow a bearing.");
  moment("stakes","teller","A second look","III ¶4–6",
    "Marlow trains his glasses on what he took for carvings. They are human heads. Most face the house. When the Russian begins describing how the chiefs approach Kurtz, Marlow cuts him off.","discovery");
  moment("litter","teller","The stretcher","III ¶8–10",
    "The bearers halt halfway to the steamer. Marlow sees Kurtz’s jaw moving before he can make out a voice. The people withdraw as the stretcher moves again. No words of command reach the listeners.");
  moment("mail","paper","Letters arrive","III ¶10–11",
    "The bed in the cabin is strewn with correspondence brought upriver. Kurtz rustles a letter and greets Marlow. Marlow takes this as evidence that somebody has written to Kurtz about him.");
  moment("gesture","voices","Raised arms","III ¶15",
    "A woman faces the steamer and lifts her arms. The emotion Marlow reads in her face comes to us in his words.");
  moment("profit","teller","No method","III ¶18–19",
    "Kurtz accuses the manager of wanting to save the ivory. The manager blames Kurtz’s methods for closing the district to trade. Marlow says he can see no method at all. The manager takes this as agreement.");
  moment("order","voices","An accusation","III ¶22",
    "The Russian tells Marlow that Kurtz ordered the attack. His account reaches the listener long after the helmsman’s death. Marlow never heard the order.","revelation");
  moment("search","teller","Ashore at night","III ¶23–29",
    "Marlow discovers Kurtz missing from the steamer and goes after him. By the end of the search Kurtz is back aboard.");
  moment("call","voices","She calls out","III ¶30–31",
    "The woman comes to the edge of the water and shouts as the steamer turns. Marlow gives no translation.");
  moment("response","voices","They answer","III ¶31",
    "The people on shore answer the woman together. We hear of a response through Marlow, without its words.");
  moment("smoke","teller","The whistle","III ¶32–35",
    "Marlow sees rifles coming out and pulls the whistle repeatedly. The woman keeps her arms stretched towards them. Then smoke obscures the shore. No tally of injuries follows.");
  moment("packet","paper","A tied packet","III ¶39",
    "While the steamer is under repair, Kurtz hands Marlow a photograph and papers tied with a shoestring. He fears the manager will search his boxes.");
  moment("whisper","voices","“The horror!”","III ¶42–43",
    "Kurtz whispers the words twice, Marlow says. This is the cry he repeats for his listeners on the Nellie. They have only his account.");
  moment("death","voices","At dinner","III ¶44–45",
    "After Marlow leaves the cabin the manager’s attendant announces Kurtz’s death in the mess room. He quotes no last words.","death");
  moment("recovery","teller","His own illness","III ¶46–49",
    "Marlow reports the burial the next day, then says he nearly died himself. He remembers having no words of his own at the brink. His story resumes in the continental city with the intervening journey lost.");
  moment("offer","paper","An inspection","III ¶49",
    "Back in the city, Marlow offers the Company representative the report with its genocidal postscript torn off. The man looks at it and leaves dissatisfied.");
  moment("family","paper","Family letters","III ¶49",
    "Two days later a man who calls himself Kurtz’s cousin leaves with family letters and memoranda.");
  moment("handoff","paper","The journalist","III ¶49",
    "The journalist takes the report that the official inspected. He can publish it if he wishes. We never learn whether he does.");
  moment("table","paper","Her hand","III ¶50–53",
    "Letters and a portrait remain. More than a year after Kurtz’s death the Intended covers the packet on the table with her hand.");
  moment("doubt","teller","Which bundle?","III ¶60",
    "Marlow wonders whether Kurtz meant to give him a different set of papers, the ones he saw the manager examining under a lamp.");
  moment("example","voices","His example","III ¶66–73",
    "Marlow promises the survival of Kurtz’s words. The Intended insists that his example will endure too. When she stretches out her arms, he recognises a gesture he saw on the riverbank.");
  moment("request","voices","She asks him","III ¶80–83",
    "The Intended wants him to repeat the last word so that she can live with it. Marlow hears the whisper again in the dusk.");
  moment("name","teller","“your name”","III ¶83–85",
    "Marlow tells the Intended that Kurtz spoke her name. Only he tells us about this exchange. His companions on deck hear a different story.","revelation");
  moment("sure","voices","She was sure","III ¶86",
    "Her cry of certainty gives way to weeping. Marlow waits for the house to fall about him. His last question concerns the justice he might have owed Kurtz.");
  moment("ebb","deck","The missed ebb","III ¶87",
    "The Director notices that they have missed the first of the ebb. The unnamed narrator looks down the Thames. The Nellie has yet to depart.");
  // Group first, then assign fractional positions so the next window never
  // absorbs an event from the preceding one.
  const windows = index.reading.map((_,i)=>events.filter(e=>e.t===i));
  // Give the admission and the burial separate labels. Likewise for the cry
  // and the announcement on the voices track.
  // Fractions are typographic, as are the equal widths of the windows.
  const offsets = {match:.08,lie:.24,postscript:.56,burial:.94,packet:.06,whisper:.19,death:.81,recovery:.94};
  windows.forEach((group,i)=>{
    assert.ok(group.length);
    group.forEach((e,j)=>e.t=+(i+(offsets[e.id] ?? (j+1)/(group.length+1))).toFixed(3));
  });
  const find = id=>events.find(e=>e.id===id);
  const links = [
    ["ahead","landing","The same arrival","foreshadow","The two months end at the bank that Marlow will later see through his glasses."],
    ["manual","return","The same book","causal","The reader learns who wrote the notes when Marlow returns the book."],
    ["loss","order","Who ordered it?","retrograde","The Russian looks back to the attack. His allegation reaches us through Marlow."],
    ["gesture","call","At the water’s edge","foreshadow","The woman who raised her arms earlier now calls out."],
    ["postscript","offer","Torn away","foreshadow","The addition described on deck is missing by the time the Company man inspects the report."],
    ["packet","doubt","Whose papers?","foreshadow","The later doubt changes how we hear Kurtz’s request for safekeeping."],
    ["whisper","name","A different word","divergence","Compare Marlow’s account of Kurtz’s whisper with the name he supplies when pressed."],
  ].map(([from,to,label,kind,note])=>({from,to,label,kind,books:[title],
    ...cite(find(from).locator+" · "+find(to).locator,note)}));
  const chronology = {
    basis:"Twenty groups of paragraphs follow the telling aboard the Nellie. Count nonempty paragraphs from one in each part of Gutenberg 219. Marlow admits a lie in II ¶29. Only in III ¶85 does he tell us what he said.",
    travel:"The two-month ascent ends in the summary at II ¶4 and again in the sighting at II ¶33. The steamer reaches the bank once. The Nellie remains at anchor.",
    uncertainty:"The intervals show reading order alone. The woman’s call and its answer go untranslated. The Russian supplies the accusation against Kurtz. Marlow alone reports the cabin whisper and his reply to the Intended.",
    refs:[0,1,2,3,4,5],
  };
  // A callout in the complete reading orients the reader in the surrounding
  // paragraph. The shorter readings return to it with a different question.
  const context = {
    anchor:"Gravesend is visible in the gloom. The listeners never give a fixed position for the anchored yawl.",
    opening:"In I ¶6 the listener recalled illustrious ships that sailed from here. Marlow begins with what the river looked like to strangers.",
    roman:"His example is an imagined voyage to Britain. It precedes the first mention of his own freshwater command.",
    london:"The search for a ship takes the telling from the Thames back to an earlier London and then still farther back to childhood.",
    aunt:"The boy’s map has filled up with names. Now the adult needs a name that will carry weight with the Company.",
    hens:"One paragraph covers the news of the vacancy, an account heard much later and the sight of the deserted village.",
    signature:"Marlow thinks he has promised to keep trade secrets. His comment on the promise comes from the deck years later.",
    doctor:"A visit the secretary passes off as routine turns into questions about the limits of observing a man before he travels.",
    guns:"The little flame visible offshore offers no measure of what a shell may do beyond Marlow’s line of sight.",
    rail:"The sudden smoke comes after a succession of short coastal calls and a change of steamer at the river mouth.",
    chains:"Another detonation makes Marlow recall the warship. He puzzles over what a designation like criminal can mean to the men passing him.",
    shade:"The men have reached a place to rest only when they can no longer work. Even the roar of the rapids seems part of the stillness here.",
    clerk:"Marlow moves from the shade to a man in immaculate white clothes. In I ¶43 he attributes the state of his linen to the work of a woman at the station.",
    message:"The noise of an arriving caravan interrupts the accountant. He returns to the prospect of an important future for Kurtz.",
    villages:"The two hundred miles fall inside a single long paragraph. Marlow singles out a camp, a fever and a damaged hammock on the way.",
    manager:"Marlow has already mentioned the actual work before he recreates the interview in which the manager estimates how long it will take.",
    fire:"The man accused of starting the fire remains in view for several days in the telling before Marlow returns to the night of the blaze.",
    portrait:"The attribution of the painting sends the story back more than a year to Kurtz’s own delay here.",
    dark:"Marlow has just said that the listeners can see him. The listener who answers in prose can barely make anyone out.",
    rivets:"The same fasteners that spilled out of cases downriver cannot be had where the mechanic needs them.",
    expedition:"Part I ends with Marlow still wondering what a conversation with Kurtz would be like.",
    dugout:"The two men below the steamer use substitutes for the names of Kurtz and his clerk. Marlow works out whom they mean.",
    ahead:"News about the expedition’s dead donkeys jumps farther forward still. Marlow says he never asked what became of the rest.",
    heckle:"The interruption comes just after Marlow compares his work to the listeners’ own balancing acts in II ¶5.",
    fireman:"The account singles out attention to the water level inside the boiler while the pilot must watch the water outside.",
    manual:"The signature on a board at the woodpile and the notes inside the book present two different problems of reading.",
    warning:"The instruction about caution reaches the men before they can see what might be waiting upriver.",
    headman:"The other passengers have armed themselves. Marlow turns from their fears to the expressions and voices of his crew.",
    hunger:"The length of a contract tells us little about how long this particular crew has gone short of food.",
    loss:"The account pauses over an exchange of looks. The dying helmsman makes no speech to accompany his gaze.",
    match:"The attack recedes from view. Back on deck the listener sees the movement of Marlow’s lips around his pipe.",
    lie:"The admission comes in response to the prospect that Kurtz’s voice has been lost. The story has yet to give him a speaking part in person.",
    postscript:"Marlow has read the document he describes. His account of when its author changed his mind depends on inference.",
    burial:"Marlow resumes the interrupted action with the helmsman still at his feet. This disposal precedes the landing.",
    boast:"Two men disagree over what drove off the attackers. Marlow remembers that the same man nearly fainted at the sight of the wounded helmsman.",
    landing:"The clearing moves into view just as the manager is considering how far downriver they should be before dark.",
    return:"The trader’s recognition solves the puzzle in the margins. The reason for the attack is a question Marlow puts to him next.",
    ivory:"The trader speaks of guns and a shortage of goods. It is Marlow who names the expeditions as raids, and the trader nods.",
    stakes:"The first head Marlow examines faces out towards him. He turns back to it after looking at the others.",
    litter:"First the clearing fills with people. Then the bearers stop and the patient lifts an arm. Marlow can only watch from a distance.",
    mail:"For the first time Marlow hears the voice at close quarters. Its power surprises him precisely because the speaker looks so weak.",
    gesture:"The woman walks along the shore in III ¶13–14 and stops opposite the boat. After raising her arms she passes into the bushes in III ¶16.",
    profit:"The curtain comes between Marlow and the discussion in the cabin. He hears Kurtz before the manager takes him aside.",
    order:"Marlow has warned the trader about the manager’s hostility. In return the trader asks him to protect Kurtz’s reputation.",
    search:"A gap in Marlow’s watch leaves the escape untold. He picks up the story again with an empty cabin and marks in wet grass.",
    call:"Departure at noon follows the night search. Kurtz can now watch the shore through the shutter of the pilot-house.",
    response:"What reaches the steamer is collective speech. The story records the speed and force of the reply.",
    smoke:"The whistle that Marlow credits with ending the earlier attack sounds again. This time Marlow describes people scattering at the sound.",
    packet:"The delay shakes Kurtz’s confidence. The request to keep his papers comes one morning during the stop.",
    whisper:"Marlow wonders what might be passing before Kurtz’s eyes. The interpretation that follows is his own.",
    death:"Between the cry and the announcement Marlow moves from a room where he puts out a candle to one with a burning lamp.",
    recovery:"The difference between two men facing death matters more to Marlow here than the stages of his journey back.",
    offer:"Marlow mentions earlier quarrels with the manager over these papers only when the new demand is made in Europe.",
    family:"The visitor’s interest in Kurtz’s final moments leads to speculation about a musical career and no firm conclusion about a profession.",
    handoff:"The journalist comes to ask about a colleague’s fate. He leaves with a document he has barely looked through.",
    table:"After the last visitor has gone, Marlow studies what remains and decides to pay a visit himself.",
    doubt:"The Intended takes the delivery as a sign of friendship. Her assurance about the errand prompts Marlow to question its very object.",
    example:"The exchange moves from words that may survive their speaker to the conduct that the Intended believes others will remember.",
    request:"Marlow has just claimed to have been with Kurtz to the end. His own description has him leave before the announcement.",
    name:"The listeners have heard the cry and now hear the substitute. We never learn the Intended’s name.",
    sure:"Her answer closes the dialogue. Marlow continues to question the answer he gave her.",
    ebb:"The unnamed listener resumes the account. What has changed in the view downstream since the anchored yawl first came into sight?",
  };
  function thread(key,name,note,observations) {
    const visits = Object.entries(observations).map(([id,comment])=>{
      const event = find(id);
      const refs = bothEditions(event.refs);
      return {id:key+"/"+id,place:event.name,label:event.name,locator:event.locator,note:comment,refs};
    });
    return {name,note,visits,stops:visits.map(v=>v.place),major:true,refs:[...new Set(visits.flatMap(v=>v.refs))]};
  }
  assert.deepEqual(Object.keys(context),events.map(e=>e.id));
  const readings = [
    thread("telling","The telling","I ¶1 to III ¶87. Twenty groups of paragraphs span one wait for the tide.",context),
    thread("listen","The other man aboard","I ¶1–13, 66, II ¶6, 26 and III ¶87. Follow the person who records Marlow’s story and the few signs he has of an audience.",{
      anchor:"The Director looks out to sea while four others watch his back. The plural voice includes the man who will describe Marlow speaking.",
      opening:"Marlow breaks into the listener’s recollection of ships, commanders and voyages. The listener records their silence in I ¶10.",
      dark:"The position of the speaker is still known from the opening tableau. The listener must now rely almost entirely on sound.",
      heckle:"One voice proves to the listener that he has company in staying awake. He gives no name to the person who intervenes.",
      match:"For a moment one face can be seen. The return of the darkness leaves the listener waiting through another pause.",
      ebb:"The Director breaks the silence. The final change of viewpoint comes when the listener lifts his head and looks away from Marlow.",
    }),
    thread("work","What keeps the steamer moving?","I ¶34–74 and II ¶7–30. Compare work, supplies and the costs the account books leave out.",{
      rail:"Imported machinery has reached the hillside. The truck with a missing wheel suggests how much of it can be put to use.",
      chains:"Baskets of earth move up the path in time with a chain. Marlow can describe the load more exactly than the offence.",
      shade:"Contracts have brought men here from different places. In the grove they have passed beyond the Company’s demand for their labour.",
      clerk:"The accountant’s achievement is keeping order on the page. A man in pain within earshot becomes a source of possible errors.",
      villages:"The caravan needs human carriers even for one of the men who joined it expecting to make money.",
      rivets:"A few carriers could bring all the rivets Marlow needs. Every week a messenger goes out and trade goods come back.",
      expedition:"The arriving cases and bales prove that goods can reach the station. The men on the wreck have no say in selecting the cargo.",
      fireman:"The man has acquired a skill on which the steamer depends. Marlow goes far beyond what he can see when he explains why the man works.",
      hunger:"The provision of wire assumes a market. The pilgrims throw away much of the spoiled meat and retain their own tinned food.",
      loss:"The crewman sounding the depth still holds his pole as he drops to the deck. His work just beforehand has guided the boat inshore.",
      burial:"Disposing of the body lets Marlow return to the wheel. The person who worked beside him has disappeared with the current.",
    }),
    thread("authority","Who speaks for Kurtz?","I ¶45–59, II ¶1–37 and III ¶4–49. Compare the jobs others imagine for Kurtz with the acts they report.",{
      clerk:"A claim about quantities of ivory supports the accountant’s confidence in a man he expects to rise in the administration.",
      portrait:"The brickmaker hears a threat to his own prospects in the speed of Kurtz’s rise. His questions suggest he fears Marlow’s connections too.",
      dugout:"The manager’s version gives the clerk responsibility for bringing the ivory downriver. Marlow admires the feat the speakers belittle.",
      boast:"The passenger has already imagined Kurtz dead and the attack avenged. A clearing and a building overturn that account.",
      return:"The trader attributes the attack to people who want to keep Kurtz there. He has more to say once he learns what the manager thinks of him.",
      ivory:"The trader says he surrendered his own ivory under a threat of death. He still refuses to judge Kurtz as he would anyone else.",
      profit:"The manager measures the damage in lost access to a trading district. He still wants to carry the ivory away.",
      order:"Only now does the trader name the person who, he says, told the people ashore to act. No second account of the instruction follows.",
      family:"For the visitor claiming kinship, Kurtz had the makings of a musician. Marlow remembers painting and journalism.",
      handoff:"The next visitor thinks Kurtz could have led a political party. Pressed to choose which, he will commit to none.",
    }),
    thread("keeping","The papers and their keepers","I ¶19–48, II ¶29 and III ¶10–60. Follow recommendations, trade secrets and the competing claims to Kurtz’s papers.",{
      aunt:"The letter names contacts through whom Marlow might obtain the command. He later suspects this support has gone ahead of him.",
      signature:"A signature binds the new captain to secrecy before he has seen a station or heard of Kurtz.",
      message:"The accountant’s refusal to write shows how little confidence he has in the Company’s own channels.",
      postscript:"A society wants advice for future work. Marlow reads an appeal for extermination appended to the document prepared for it.",
      mail:"Marlow thinks he has figured in the correspondence that arrives with the steamer. He does not quote the letter or identify its writer.",
      packet:"The request for safekeeping names the person Kurtz distrusts. It supplies no inventory that would settle the later disputes.",
      offer:"Commercial value comes first in the official’s argument for access. When that fails, he turns to the possible loss to science.",
      family:"Letters and minor memoranda pass out of Marlow’s hands. He gives no list of correspondents or contents.",
      handoff:"The invitation to publish is conditional. A brief inspection and a departure are the last things recorded about this copy.",
      table:"A hand covers the packet. The woman’s first concern is how well the bearer knew the man who gave it to him.",
      doubt:"The manager appears in a remembered scene with a lamp. Marlow has seen him inspecting other papers but cannot say which set Kurtz meant.",
    }),
    thread("answer","The answer delayed","II ¶23–29 and III ¶31–87. A lost voice leads to a premature admission. The question that prompts the lie comes much later.",{
      loss:"The fatal wound to the man beside him makes Marlow fear he has also lost the chance to hear the man upriver.",
      match:"The flare shifts attention from the missing voice to the face of the man who wants to hear it.",
      lie:"Marlow gives away the fact of deception while withholding the question, the listener and the words he used.",
      call:"Marlow can tell us who called from the shore. The meaning of what she said remains outside his account.",
      smoke:"The woman’s outstretched arms remain visible until the smoke intervenes. Marlow will recognise the posture in a room far away.",
      whisper:"Marlow supplies the exact repetition that matters so much to him, then goes on to treat it as a judgment.",
      death:"The attendant confirms a death in Marlow’s telling. He offers no confirmation of the words heard in the other room.",
      example:"In the fading light the Intended reaches out. The comparison with the woman on the river belongs to Marlow alone.",
      request:"For the Intended a last word would give her something to live with. The answer Marlow hears in the dusk is already familiar to his audience.",
      name:"The answer takes the form of direct address. Only the Intended can supply the name that the listener on deck never learns.",
      sure:"She treats this news as confirmation of what she knew. Marlow fears a collapse of the house and sees nothing happen.",
      ebb:"The shared silence ends with a practical observation about the boat. None of the four listeners gives a verdict on Marlow’s reply.",
    }),
  ];
  const ticks = ["anchor","chains","manager","ahead","headman","match","ivory","call","offer","ebb"]
    .map(id=>({t:find(id).t,label:find(id).date.split("–")[0],segment:"telling",major:true}));
  return {
    name:"A lie before the landing",
    note:"Marlow admits to a lie before he describes reaching the Inner Station. Follow the whisper through the last part of the story. Which word reaches the Intended? Follow the papers separately to find what reaches the journalist.",
    geography:{
      chart:"timeline",archetype:"chronicle",calendar:"In the telling",cartouche:[700,43],tracks,events,links,chronology,
      scale:{unit:"passage",xLeft:161,xRight:1362,segments:[{id:"telling",t0:0,t1:20,mode:"linear",weight:1}]},
      annotations:[
        {at:[264,163],width:187,title:"Four listeners",text:"I ¶3–4. The man who tells us where Marlow sits has a place on the yawl himself."},
        {at:[865,196],width:322,title:"Still at anchor",text:"The two months in II ¶4 belong to the steamer. The Nellie waits from the flood of I ¶1 to the missed ebb of III ¶87."},
        {at:[954,333],width:245,title:"He has told us already",text:"In II ¶29 Marlow admits a lie. In III ¶85 he repeats it for us.",kind:"warning"},
        {at:[516,680],width:242,title:"Who answers?",text:"II ¶14 gives the headman a brief reply. Marlow supplies the long account of the crew’s hunger."},
        {at:[350,768],width:208,title:"The margin",text:"In II ¶9 Marlow sees a code. In II ¶37 the Russian knows his own writing."},
        {at:[898,762],width:232,title:"A piece torn off",text:"III ¶49. The official sees the shortened report. The journalist takes it away.",kind:"warning"},
      ],
      axis:{ticks},dynamic:{defaultProjection:"reading",projections:["reading"],timeUnit:"Passage",bookOrder:[title],
        presets:[{id:"all",label:"The whole telling",projection:"reading"},
          {id:"heard",label:"Who speaks?",projection:"reading",trackIds:["deck","voices","teller"]},
          {id:"kept",label:"Who keeps it?",projection:"reading",trackIds:["teller","paper"]}]},
    },
    books:book("The upper track belongs to an unnamed listener. Marlow supplies every account below it. Paragraphs follow Gutenberg 219. Each group takes equal space however much time passes. The second set of references points to the same episodes in the collected edition, where paragraph breaks differ.",readings),
  };
}
draw("-timeline",timeline);

function itinerary() {
  const panels = [
    ["out","Outward","step"], ["wait","At the station","day"], ["up","To Kurtz","step"],
    ["back","The return","step"], ["city","In the city","step"],
  ].map(([id,label,unit])=>({id,label,unit}));
  const stations = [], samples = [];
  const setting = {
    london:"A shop window gives Marlow a view of a river from its sea mouth into the interior. He imagines steamers working on it.",
    company:"A woman still knitting leads the new applicant into a waiting room. This time it is the coloured map on the wall that draws his eye.",
    doctor:"The visit requires an escort out of the silent office. Too early for the appointment, Marlow and the clerk first stop for vermouth.",
    tea:"A fireside conversation in a drawing room precedes the sea crossing. Another drawing room awaits him after his return.",
    ports:"Marlow groups the calls by what happens there. He names Gran’ Bassam and Little Popo in passing without giving a sailing list.",
    warship:"The target is invisible from the passenger steamer. The sound of the guns will come back to him at the railway works.",
    mouth:"The anchorage off the government seat separates the French ship from the small steamer. The latter leaves from a wharf.",
    delay:"The grove is within sound of the rapids and visible below the accountant’s door. Marlow sleeps in a hut in the yard.",
    march:"The path runs through grass and scrub, down into chill ravines and back onto exposed stony hills. Camps recur along the way.",
    repairs:"The station lies on a backwater. A rush fence encloses three sides. The mud beside the wreck faces forest across the creek.",
    wood:"The pole leans, the flag is in tatters and the fuel is neatly stacked. A board carries a message whose signature Marlow cannot read.",
    fog:"The steamer lies in midstream between high banks. In the fog even the men who hear cries disagree over which side they come from.",
    attack:"A grassy islet marks a shoal dividing the reach. Marlow chooses the western channel because he expects to find the station on that side.",
    bank:"Marlow first sees a clearing and the outline of a building. The man in patches guides him towards a landing obstructed by a snag.",
    night:"The glow among the trees marks a camp separate from the fire by the house. The precise point at which Kurtz left the boat goes unseen.",
    turn:"The men carry Kurtz into the pilot-house for air. The crowd emerges from the trees into the clearing. Kurtz watches the riverbank through an open shutter.",
    breakdown:"The stop is at the head of an island. Nothing identifies it with any of the islands passed on the journey upriver.",
    cabin:"A candle stands near Kurtz’s eyes when he speaks of darkness. Neither the exact evening nor the boat’s progress since the breakdown is given.",
    dinner:"A lamp lights the table where Marlow sits facing the manager. The agents rush out to see what has happened.",
    visitors:"Marlow describes the streets of the city he left at the beginning. He is still feverish and his aunt is trying to restore his strength.",
    threshold:"The high door stands among tall houses in a quiet street. The riverbank returns to Marlow as a memory in front of that door.",
    drawing:"The room has three tall windows, a marble fireplace and a piano. Light drains from the windows while the Intended questions Marlow.",
  };
  function stop(panelId,id,place,sublabel,label,kind,locator,note) {
    const row = stations.length+1, panel = panels.find(p=>p.id===panelId);
    const stationId = "at-"+id;
    const position = kind==="dwell" ? 0 : samples.filter(s=>s.panelId===panelId).length+1;
    stations.push({id:stationId,name:place,row,sublabel,note:locator+" · "+setting[id]});
    const refs = refsFor(locator);
    samples.push({id,stationId,place,row,order:row,panelId,unit:panel.unit,clock:panel.label,
      travelerId:"marlow",label,kind,position,evidence:"primary",books:[title],locator,note,refs:bothEditions(refs)});
  }
  stop("out","london","London","About six years away","Looks for a ship","departure","I ¶15–19",
    "Back from the East after about six years, Marlow wants to go out again. His aunt helps him secure an appointment.");
  stop("out","company","Company offices","Across the Channel","Signs the promise","stop","I ¶21–23",
    "Marlow is crossing the Channel within forty-eight hours. He promises secrecy in a continental city he never names.");
  stop("out","doctor","The doctor","","Measures him","stop","I ¶24–26",
    "The clerk praises the Company until Marlow asks why he stays home. The doctor measures Marlow’s head. He cannot offer a comparison with men who have made the return trip because he never sees them again.");
  stop("out","tea","Tea with his aunt","","A farewell","stop","I ¶27–29",
    "His aunt has used her influence to commend him as an exceptional recruit. He compares her hopes for his mission with the small steamer he expects to command. The Company’s interest in profit enters the conversation.");
  stop("out","ports","Coastal ports","Several calls","Soldiers land","stop","I ¶30–31",
    "A French steamer drops off soldiers and officials at a succession of ports. These calls occupy one step because Marlow gives no full list.");
  stop("out","warship","Offshore warship","","Mail delivered","stop","I ¶30–31",
    "Marlow’s ship brings letters to a warship firing into the bush. Someone aboard claims there is a camp behind the trees. Marlow reports a death rate from fever that he has only heard about. More coastal calls follow.");
  stop("out","mouth","River mouth","Over thirty days out","Changes steamers","arrival","I ¶32–34",
    "More than thirty days pass before Marlow sees the mouth. A Swedish captain takes him on the next leg to the Company station below the rapids.");
  stop("wait","delay","Below the rapids","Company station","First news of Kurtz","dwell","I ¶34–46",
    "Marlow waits ten days. He sees six men carrying earth in chains and finds other workers in the grove. The accountant praises Kurtz during this stay. Marlow gives no day for the conversation.");
  samples.at(-1).end = 10;
  stop("up","march","Caravan path","Two hundred miles","Sixty men set out","departure","I ¶49–50",
    "Sixty men carry loads of sixty pounds each, according to Marlow. A companion falls ill and must be carried in a hammock. The fifteenth day counts from caravan departure and brings Central Station into view.");
  stop("up","repairs","Central Station","Day 15 of the march","Raises the boat","stop","I ¶50–53 · I ¶70–72",
    "Marlow spends months raising and repairing the boat. The manager’s three months are a forecast. Marlow’s own prediction about rivets fails. Five parties bringing supplies for the manager’s uncle arrive in the three weeks Marlow has allowed for the fasteners.");
  stop("up","wood","Reed hut","About 50 miles left","Finds a manual","stop","II ¶9–12",
    "Marlow reads the book as the crew loads firewood. The distance is his estimate of the run still ahead to the Inner Station. Once under way again he tries to measure progress against individual trees but loses sight of them before the boat draws level.");
  stop("up","fog","Anchorage","About 8 miles left","Fog at dawn","stop","II ¶13–15",
    "They stop for the night. Fog prolongs the halt. Marlow recalls how little food his crew have left. The spoiled hippo meat they brought aboard has no known link to the animals he saw on the sandbanks in II ¶5.");
  stop("up","attack","Western passage","About 1½ miles left","Helmsman killed","stop","II ¶18–23",
    "Marlow places the start of the attack roughly a mile and a half below the station. He reckons two hours have passed since the fog lifted. The pole shows deeper water near the bank, so the steamer passes close under the overhanging branches.");
  stop("up","bank","Inner Station","Two months upriver","Returns the book","arrival","II ¶4 · II ¶33–37",
    "Two months from leaving the creek to this bank. Marlow gives the manual back to the Russian. The early summary and the later sighting describe the same arrival.");
  stop("back","night","Forest edge","After midnight","Finds Kurtz","stop","III ¶23–29",
    "Marlow goes ashore alone. A trail in wet grass leads him within thirty yards of a fire. He threatens Kurtz and appeals to his hopes of success in Europe. Kurtz leans on Marlow on the way back.");
  stop("back","turn","The riverbank","At noon","A call and reply","departure","III ¶30–31",
    "The steamer turns downstream with Kurtz aboard. A woman calls out and the people on shore answer. Marlow gives no translation.");
  stop("back","breakdown","Head of an island","Repairs interrupt travel","The packet","stop","III ¶36–39",
    "Despite the faster current a breakdown interrupts the return. Kurtz hands Marlow the packet. The account gives no length for this delay.");
  stop("back","cabin","The cabin","Position unknown","The whisper","uncertain","III ¶42–45",
    "Marlow says he hears Kurtz whisper twice. The attendant’s announcement comes later at dinner. Marlow gives no precise position for the boat.");
  stop("back","dinner","Mess room","","News at dinner","uncertain","III ¶44–48",
    "The attendant speaks after Marlow has put out the candle and left the cabin. Marlow remains at dinner. He reports a burial the following day without giving a site. His own illness then breaks the account of travel.");
  stop("city","visitors","The city again","Return untold","Gives the report","stop","III ¶49",
    "Marlow’s illness obscures the return. Visitors call on him in the city. The official examines the shortened report and leaves. The journalist takes it away.");
  Object.assign(samples.at(-1),{breakBefore:true,breakLabel:"Return untold"});
  stop("city","threshold","At her door","","Sees the stretcher","stop","III ¶50–52",
    "With only letters and a portrait left to deliver, Marlow calls on the Intended. The sight of her door brings back Kurtz on the stretcher, the bearers and the sound of the drum. His memory follows him into the house.");
  stop("city","drawing","The drawing room","Over a year since death","Substitutes her name","stop","III ¶52–53 · III ¶80–87",
    "The Intended covers the packet with her hand and asks for a word to live with. Marlow says Kurtz spoke her name. Her cry of certainty and her tears close the visit. When Marlow stops talking, the Director on the Nellie notices the missed ebb.");
  const name = "Ten days below the rapids";
  return {
    name,note:"Marlow first hears of Kurtz while waiting below the rapids. His caravan reaches Central Station on the fifteenth day of the march. Only after months of repairs does the two-month ascent begin.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Joseph Conrad · Heart of Darkness",
      subtitle:"From a name to a voice",edition:"Gutenberg 219 · HTML paragraphs",
      spec:{title:name,work:title,edition:"Project Gutenberg 219",ordinate:"stop-sequence",panels,stations,samples,
        colophon:"Only the ten-day wait has a measured bar. The steps restart with each new passage.",
        notes:["In II ¶9, 13 and 18 the estimates all count down to one station.",
          "III ¶49 skips the journey home. The drawing room comes more than a year after the death."],
        travelers:[{id:"marlow",name:"Marlow",color:sea,note:"The remembered journey from London to the final visit. The Nellie stays on the Thames."}]}},
    books:book("The steps give the order of visits. Count the nonempty paragraphs separately in each part of Gutenberg 219. The references to the collected edition lead to the corresponding scenes under different paragraph breaks. The bar measures the stay below the rapids alone. There is no date for the conversation about Kurtz or length for the overland and sea journey home."),
  };
}
draw("-itinerary",itinerary);
