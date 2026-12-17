// node tools/generators/robinson-crusoe.js [data/robinson-crusoe[-timeline|-itinerary]]
// Lines count from the header of the 7 September 2025 text of Gutenberg 521.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { group, line, shape, place, times, box, ring, smooth } = require("../kit/shapes");
const { boat, ship, tree, cave, person, chest } = require("../kit/figures");
const { tent } = require("../kit/buildings");
const { wood, panel } = require("../kit/map");
const { writeSheet, writeJSON } = require("../kit/write");
const { renderThumbSVG, plateLimit } = require("../build");
const { compile } = require("../data");

const companion = "robinson-crusoe", title = "Robinson Crusoe";
const plate = require("../../data/plates/travel.json")[companion];
const sources = [plate.sources[0][1]];
const { index: chapters } = require("../../research/expansion-v4/robinson-crusoe.json");
const bibliography = (...readings) => [...sources, ...readings.map(episode =>
  "Daniel Defoe, Robinson Crusoe (1719), Gutenberg 521 · " + episode)];
const byLine = new Map(plate.events.map(([loc, , , n]) => [loc.split("lines ")[1], n - 1]));
const book = (limits, routes = []) => [{ title, sources, limits, routes }];
// The three views use the same line numbers, including heading and front matter.
// Where the journal tells a scene again, name both chapter locations in the callout.
function cite(lines, note) {
  const parts = lines.split(", ");
  const numbers = parts.flatMap(range => {
    const [a,b] = range.split("–").map(Number);
    assert.ok(a <= b && chapters.some(c => c.start <= a && a <= c.end)
      && chapters.some(c => c.start <= b && b <= c.end), range);
    return chapters.filter(c => c.start <= b && c.end >= a).map(c => c.heading.split(" ")[1].slice(0,-1));
  });
  const listed = [...new Set(numbers)];
  return {
    locator:"Lines " + lines + " · Chapter" + (listed.length > 1 ? "s " : " ") + listed.join(", "),
    note, refs:[...new Set(parts.map(l => byLine.get(l) ?? 0))],
  };
}
const red = "#9c3925", blue = "#245979", green = "#336142", ochre = "#845020";
const naming = "Crusoe calls the man Friday in memory of the day he saved him. He teaches Friday to call him Master. Only Crusoe supplies the weekday.";
const count = "Crusoe adds up 365 notches. From 30 September 1659 to the next 30 September, 366 days elapse, including 29 February 1660. His first day ashore is day zero in this comparison.";
const departure = "Crusoe credits the ship with the date 19 December 1686. He claims 28 years, 2 months and 19 days on the island. From 30 September 1659 the dates give 27 years, 2 months and 19 days.";
const relief = "Friday takes water to the Spaniard in the shade. The man eats and drinks but still cannot stand. Friday rubs his ankles.";
const rule = "Crusoe counts three subjects. He claims all three owe him their lives, just after describing how Friday cared for the other two.";

// A comparison of two possible positions of a seventh day. Neither series
// purports to transcribe the post. If cuts coincide, draw only the longer.
function post() {
  const edge = 114, step = 22;
  const column = (side, seventh) => times(15, i => {
    const y = 241 + step * i, unit = 20;
    const width = unit * Math.max(1, i % 7 === seventh ? 2 : 1, i === 7 ? 4 : 1);
    const start = side * (edge - 7), end = start - side * width;
    return line([[start,y-3],[end,y-2],[end,y+2],[start,y+3],[start,y-3]], 1.7);
  });
  return group(
    shape([[-edge,45],[edge,45],[edge,590],[82,585],[35,595],[-22,585],[-60,590],[-edge,584]], "interior", "#e2c28a"),
    shape([[edge,45],[edge+15,55],[edge+15,581],[edge,590]], "roof", "#9a6744", "diagonal"),
    shape(box(-185,87,370,66), "interior", "#deb072"),
    shape([[-185,153],[185,153],[194,161],[-175,161]], "roof", "#9c6039"),
    line([[-185,87],[185,87],[185,153],[-185,153],[-185,87]], 2.5),
    line([[0,228],[0,568]], 1.1, "guide"),
    [-1,1].map(s => times(3, i => line([[s*(13+i*7),45],[s*(17+i*8),72-i*4]], 0.7))),
    column(-1, 3), column(1, 4),
    times(3,i=>line([[-164,739+i*4],[164,739+i*4]], i===1 ? 1.7 : 0.6,"guide"))
  );
}

// The hollow behind the tent faces a little green (1970–83). A flat ledge
// breaks the climb to the lookout into two stages (5503–08, 6778–83).
function lookout() {
  const ladder = (x,y) => place(group(
    [-6,6].map(dx => line([[dx,0],[dx+12,-43]],2.2)),
    times(6,i => line([[2*i-5,-7*i-3],[2*i+7,-7*i-3]],1.6)),
  ),x,y);
  return group(
    shape([[-101,-32],[-85,-48],[-77,-75],[-52,-77],[-39,-113],[-9,-110],[7,-116],
      [33,-107],[52,-89],[59,-68],[78,-58],[88,-36],[54,-17],[-63,-16]],"foundation","#b7986d","diagonal"),
    shape([[-39,-113],[-9,-110],[-16,-81],[-34,-60],[-48,-61],[-37,-89]],"interior","#d4b588"),
    shape([[7,-116],[33,-107],[52,-89],[59,-68],[78,-58],[88,-36],[54,-17],[40,-58],[23,-73]],"interior","#906d4a"),
    line([[-77,-75],[-52,-77],[-42,-73]],1.8),
    line([[26,-91],[31,-79],[44,-70],[49,-49]],1),
    ladder(-86,-37),ladder(-55,-76),
  );
}

function turtle() {
  return group(
    [-1,1].flatMap(side => [-1,1].map(dx =>
      shape([[7*dx,side*4],[15*dx,side*11],[9*dx,side*11],[3*dx,side*6]],"foundation","#70603c"))),
    shape(ring(12,0,4,3),"interior","#897848"),
    shape(ring(0,0,10,7),"interior","#57744b","diagonal"),
    line([[-6,1],[-4,-3],[3,-3],[6,0],[3,3],[-4,3],[-6,1]],1.1),
  );
}

function bower() {
  const hurdle = n => times(19,i => {
    const x = 5*i-45, y = 8 - x*x/130;
    return line([[x,y+3*n],[x-1,y-15+3*n]],1.2);
  });
  return group(
    tent(0,-3,{scale:1.55}),
    [-1,1].map(side => tree(side*34,-8,{kind:"bush",scale:1.4})),
    hurdle(-1), hurdle(1),
    [0,1,2].map(i=>line([[-46,-15+4*i],[-26,-6+4*i],[0,-3+4*i],[26,-6+4*i],[46,-15+4*i]],1.3)),
    [-4,4].map(x => line([[x-15,-20],[x,15]],2)),
    times(5,i=>line([[-17+3*i,-16+6*i],[-10+3*i,-16+6*i]],1.5))
  );
}

// A composite shore. The later canoes lie nearer the creek (7780–83).
// The crossing, inland detour and landfalls share no geographic scale.
function shore() {
  const margin = 448;
  const anchors = {
    sands:[540,601], swim:[908,560], meeting:[1135,552], cave:[566,262],
    canoe:[789,616], shade:[671,460], wall:[1197,266], creek:[994,425],
    sail:[1310,388], post:[1285,647], wreck:[1214,829], cove:[1046,483],
    green:[1156,379], summit:[1197,155], peak:[1066,344], bank:[916,277], meadow:[964,217], vines:[866,123], bower:[742,224],
    turtles:[520,98], pole:[647,105], hollow:[656,156], print:[764,82], rise:[768,143],
    beach:[1178,654], oak:[1241,514], scouts:[765,390], ship:[965,739],
  };
  const pins = {
    sands:["The escape", [0,56]], swim:["The crossing",[0,-26]], meeting:["The rescue",[0,32]],
    cave:["The far cave",[0,32]], canoe:["His father’s canoe",[0,42]], shade:["The Spaniard",[0,22]],
    wall:["Crusoe’s wall",[0,40]], creek:["The creek",[-26,-12]], sail:["Sailcloth tent",[0,30]],
    green:["The green",[0,23]], summit:["The crest",[-93,-36]], peak:["First survey",[0,23]], bank:["Head of tide",[-97,8]], meadow:["Meadows",[39,1]],
    vines:["Grape wood",[0,23]], bower:["The bower",[0,28]], turtles:["Turtle shore",[0,-26]],
    pole:["The pole",[0,-49]], hollow:["Lost valley",[0,24]], print:["Footprint",[0,-39]],
    rise:["Lookout",[0,21]], beach:["Longboat",[0,32]], oak:["The captain",[0,27]],
    scouts:["The decoy",[0,25]], ship:["English ship",[0,27]],
    post:["First landfall",[-5,30]], wreck:["The wreck",[0,55]], cove:["Raft cove",[42,2]],
  };
  const settlements = Object.fromEntries(Object.entries(pins).map(([id,[name,offset]]) =>
    [name, { at:anchors[id], kind:"illustrated", offset, major:true }]));
  const { sands, swim, post:foot, cove, canoe } = anchors;
  // The fresh brook ends where the tide reaches on 15 July (3375–85).
  // Its high banks and the hill behind the wall are rolling uplands.
  const tide = anchors.bank;
  const brook = [[935,145],[924,163],[928,183],[907,200],[898,217],[908,233],[901,251],tide];
  const hills = [
    // Two wooded flanks conceal the route from the pole (3780–91).
    [[565,151],[589,138],[617,132],[646,133],[677,145]],
    [[619,198],[654,186],[674,168],[687,146],[696,116]],
    [[707,149],[739,144],[757,132],[775,132],[798,139]],
    [[783,211],[804,202],[826,178],[844,170]],
    // Draw the first climb separately from the house rock (1763–72).
    [[1036,347],[1053,334],[1066,319],[1052,290],[1053,268]],
    [[980,211],[995,227],[1020,231],[1038,254]],
    [[1085,182],[1124,156],[1166,140],[1217,145],[1268,161],[1308,195],[1319,240]],
  ];
  const coast = [[margin,75],[475,81],[497,99],anchors.turtles,[548,114],[579,112],
    [616,90],anchors.pole,[684,98],[697,76],[718,68],anchors.print,[806,69],[838,31],[842,0],[1400,0],[1400,596],[1360,609],[1329,636],foot,[1233,668],[1201,665],anchors.beach,
    [1135,642],[1093,638],[1070,618],[1045,573],[1041,531],[1020,512],cove,[1021,452],
    [1008,404],[973,375],[965,341],[930,308],tide,[918,316],[948,350],[943,386],
    [966,414],[951,435],[938,479],[909,521],swim,[906,596],[880,626],[829,640],canoe,
    [737,614],[683,639],[642,640],[612,620],sands,[486,626],[margin,624]];
  const forest = [
    [[478,306],[534,337],[590,349],[654,343],[705,318],[777,328],[836,351],[897,452],[822,489],
     [807,530],[746,519],[754,466],[726,411],[654,392],[597,424],[574,503],[520,523],[489,508]],
    [[1080,110],[1160,91],[1304,124],[1380,207],[1336,301],[1284,309],[1278,267],[1347,218],[1297,147],[1176,122]],
    [[505,146],[527,126],[561,130],[615,118],[632,139],[598,153],[534,165]],
    [[807,99],[841,61],[905,66],[942,107],[911,132],[878,96],[820,114]],
  ];
  const forests = forest.map((f,i) => wood(f, i === 0 ? [[777,382,54,34]] : []));
  const montage = group(
    place(post(), 220, 0),
    // The two shore marks do different work. The pole is for orientation,
    // the print has no identified maker. Neither fixes an exact position.
    place(turtle(), ...anchors.turtles), place(turtle(),485,97,{scale:0.73}),
    place(group(
      line([[-2,0],[1,-36]],4), line([[-9,1],[4,0],[10,2]],1.5),
    ), ...anchors.pole),
    place(group(
      shape([[-5,-8],[-1,-11],[5,-9],[6,-5],[3,4],[4,12],[1,15],[-4,13],[-3,6],[-7,-5]],"roof","#7c5035"),
      times(5,i=>shape(ring(-7+3.6*i,-12-Math.sin(i/2)*3,1.3+i*0.12),"roof","#774d32"))
    ), ...anchors.print),
    place(group(
      tree(-5,-1,{scale:2,h:29}),
      times(3,i => group(
        line([[-20+17*i,-30],[-17+17*i,-22]],1),
        [[0,0],[-2,4],[2,4],[0,8]].map(([dx,dy]) => shape(ring(-17+i*17+dx,-21+dy,2.4),"roof","#6c3f41"))
      )),
    ), ...anchors.vines),
    place(bower(), ...anchors.bower),
    place(group(
      times(5,i => line([[5*i-26,3],[5*i-29,-7],[5*i-34,-8],[5*i-28,-5],[5*i-24,-11]],1.4)),
    ), ...anchors.meadow),
    person(...anchors.summit,{pose:"point",plain:true,scale:1.55}),
    person(...anchors.green,{pose:"stand",plain:true,scale:1.4}),
    person(...anchors.peak,{pose:"point",plain:true,scale:1.6}),
    person(...anchors.rise,{pose:"stand",plain:true,scale:1.3}),
    person(...anchors.hollow,{pose:"stand",plain:true,scale:1.25}),
    place(group(tree(0,0,{h:40,scale:2.2}),
      times(3,i => person(i*17-24,7,{pose:"sit",scale:1.55,plain:true}))), ...anchors.oak),
    place(group(
      person(-9,0,{pose:"run",plain:true,scale:2}), person(11,0,{pose:"point",plain:true,scale:1.95}),
      times(3,i=>line([[28,-24+i*4],[41,-30+i*10]],1.7))
    ), ...anchors.scouts),
    boat(...anchors.beach,{crew:0,scale:2.55,oars:false}),
    ship(...anchors.ship,{sails:true,scale:0.73,flag:red}),
    line([[1088,119],[1149,119],[1188,131]],1.3),
    line([[843,281],[908,281]],1,"canal"),
    line([[901,277],[908,281],[901,285]],1.5,"canal"),
    place(group(
      cave(0,0,{ w:146,h:76,tint:"#937254",rim:"#72543a" }),
      shape([[-31,0],[-28,-24],[-18,-43],[-2,-50],[14,-42],[30,-26],[39,0]],"metal","#392d26"),
      person(76,0,{pose:"point",flip:true,scale:2.7,plain:true}),
      person(46,0,{pose:"stand",scale:2.7,plain:true})
    ), ...anchors.cave),
    place(group(
      lookout(),
      tent(0,-4,{scale:2.4}),
      times(18,i => {
        const x = i*9-81, y = 13-Math.pow(x/18,2);
        return shape([[x,y],[x,y-26],[x+4,y-33],[x+8,y-27],[x+8,y]],"roof",i%2?"#956441":"#b6864e");
      }),
      line([[-81,-10],[-42,4],[0,8],[42,4],[81,-10]],2.2)
    ), ...anchors.wall),
    tent(...anchors.sail, {scale:2.4}), tree(1280,394,{kind:"bush",scale:1.9}),
    place(group(
      tree(-22,-1,{h:53,scale:2.1}), person(2,0,{pose:"sit",plain:true,scale:2.55}),
      person(41,0,{pose:"reach",plain:true,flip:true,scale:2.55}),
      shape(ring(26,-22,5,7),"roof","#9d562f"),
    ), ...anchors.shade),
    place(group(
      times(5,i => boat(-49+i*24,8+i%2*13,{w:26,crew:0,turn:19,scale:1.35})),
      person(68,-2,{pose:"run",scale:2.6,plain:true})
    ), ...sands),
    boat(...canoe,{crew:1,scale:3.1,oars:false}),
    boat(...anchors.creek,{crew:3,scale:1.45}),
    place(group(
      person(0,0,{pose:"point",scale:2.2,plain:true,flip:true}),
      person(-37,0,{pose:"stand",scale:2.2,plain:true}),
    ), ...anchors.meeting),
    place(group(
      shape(box(-5,-66,10,68),"roof",ochre), shape(box(-26,-50,52,10),"roof",ochre),
    ), ...foot),
    place(group(
      times(4,i=>shape(box(-27,-1+i*4,56,4),"interior","#b48350")),
      chest(3,0,{scale:1.6}),
    ),...cove),
    ship(...anchors.wreck,{sails:false,scale:1.6,flag:false}),
    place(group(
      shape(ring(6,-4,5),"roof",ochre),
      times(3,i=>line(smooth([[-15,5*i],[-9,5*i-1],[7,5*i+1],[16,5*i]],6),1.4,"canal")),
    ),...swim),
  );
  function visit(key, at, label, lines, note, event, journey) {
    const links = [{label:"Compare the telling",hash:"#robinson-crusoe-timeline?event=" + event}];
    if (journey) links.push({label:"Read the itinerary",hash:"#robinson-crusoe-itinerary?item=" + journey});
    return {id:key, place:pins[at][0], label, ...cite(lines,note), links};
  }
  const castaway = [
    visit("castaway/landing","post","30 September 1659","1350–1355, 1373–1380, 1398–1422, 1554–1559, 2150–2167, 2387–2399",
      "After two storms on the voyage from Brazil, Crusoe walks this shore alone. He raises the cross here about ten or twelve days later. Its inscription and the journal date the same landing.", "landing", "venture"),
    visit("castaway/wreck","wreck","A swim at low tide","1603–1611, 1622–1631",
      "The tide brings the ship closer during the night. Crusoe swims the last part of the way at the ebb.", "salvage"),
    visit("castaway/raft","cove","A raft on the flood","1719–1757, 2416–2424, 6812–6818",
      "The rising tide carries the raft into a cove. The creek reappears when Friday swims it. A later raft overturns within the journal’s range for these trips.", "raft"),
    visit("castaway/watch","wall","A watch from the hill","1970–1983, 5503–5508, 6766–6787",
      "Years later Crusoe sees five canoes. Two ladders take him up the rock behind his dwelling. He keeps his head below the crest and watches through his glass.", "escape"),
    visit("castaway/intercept","meeting","Downhill with guns","6824–6849",
      "Crusoe sees a chance to get a servant. He runs down and puts himself between Friday and two pursuers.", "escape"),
    visit("castaway/master","cave","What to call him","6900–6909, 6927–6945",naming,"name"),
  ];
  const friday = [
    visit("friday/flight","sands","Running free","6766–6770, 6789–6810",
      "One of two captives breaks away and runs along the sands towards Crusoe’s dwelling. Three men give chase.", "escape"),
    visit("friday/swim","swim","About thirty strokes","6812–6823",
      "At high tide he swims the creek where Crusoe landed his cargo. Two pursuers follow him into the water. One stays behind.", "escape"),
    visit("friday/rescue","meeting","He comes closer","6824–6858",
      "Crusoe intervenes. Frightened by the gun, the man stops and starts several times as Crusoe beckons him nearer.", "escape"),
    visit("friday/name","cave","Friday and Master","6900–6909, 6927–6945",
      "They go to the distant cave. After a short sleep he comes out to Crusoe. " + naming,"name"),
    visit("friday/father","canoe","A familiar voice","7780–7783, 7971–8006",
      "At a later landing nearer the creek, Friday recognises his father in a canoe. He holds him and rubs his numb limbs.", "father"),
    visit("friday/water","wall","A jug and two cakes","8024–8038",
      "Leaving his father with raisins, Friday runs home for fresh water and two more loaves. The load slows him on the way back.", "water"),
    visit("friday/drink","canoe","Water for his father","8030–8038",
      "Friday gives Crusoe the bread and his father the water. His father revives.", "water"),
    visit("friday/shade","shade","Water for the other man","8040–8055",relief,"shade"),
    visit("friday/check","canoe","Out of sight","8057–8064",
      "Friday keeps turning to look for his father. Suddenly he cannot see him. He runs back to find him lying down to rest.", "check"),
    visit("friday/lift","shade","On Friday’s back","8064–8069",
      "Friday returns. Asked to help the Spaniard walk, he lifts him onto his back.", "lift"),
    visit("friday/aboard","canoe","Side by side","8067–8072",
      "Friday eases the Spaniard onto the gunwale and then seats him beside his father.", "lift"),
    visit("friday/paddle","creek","Two boats in turn","8070–8085",
      "Friday paddles both men along the coast into the creek, goes back for the other canoe and ferries Crusoe over. The drawing follows the first canoe.", "paddle"),
    visit("friday/tent","sail","Outside the wall","8082–8107",
      "The two carry the men on a handbarrow. They cannot get them over the wall, so they make a tent outside. " + rule,"rule"),
  ];
  const paths = [
    ["survey","The first survey","#755033","Crusoe moves his stores only after several journeys. Chapter IV describes the work. In Chapter V he goes back to date it.",[
      ["raft","cove","Wait for the ebb","1742–1757","The cove is too steep for a loaded raft. Crusoe waits for high water over a flat shelf and pins the raft with two broken oars. The falling tide does the unloading for him.","salvage"],
      ["ridge","peak","Sea on every side","1759–1772","Armed for an unknown country, he climbs a steep hill within a mile of the landing. A chain of hills runs north. Rocks and two small islands interrupt the view of water.","survey"],
      ["hut","cove","A night behind chests","1774–1799","After shooting an unfamiliar bird on his descent, he gets his cargo ashore. He sleeps among the boards and a chest for fear of animals he has yet to see.","survey"],
      ["tools","wreck","What can he lift?","1801–1825","Taking the raft back seems impossible. He swims out again at low water. This time he selects a grindstone and tools but cannot get the heavy roll of sheet lead over the side.","salvage"],
      ["canvas","cove","A tent for goods","1827–1850, 1956–1960","A sail and poles give him a store for the second load. He finds the damp ground by the sea unpromising and has no fresh water close at hand.","salvage"],
      ["shelter","green","A view of ships","1962–1983, 2433–2439","The journal dates his search along the coast to 26 October. He needs water, shade and shelter without giving up his view of possible rescuers. He settles on an open green below the cliff.","camp"],
      ["move","wall","Under the rock","1970–1979, 2011–2032, 2441–2456","He moves his goods from 26 to 30 October and dates his first night in the new tent to 1 November. He has to dig the cellar himself. At first the cliff offers only a shallow hollow.","camp"],
    ]],
    ["fruit","Fruit before the rains",green,"The highest tide, the end of the brook and the evening in a tree mark different stages of the July excursions. The order of the landmarks comes from Chapter VII.",[
      ["inlet","creek","15 July","3375–3380","Crusoe starts with the inlet he knows from salvaging the wreck. He follows the water inland. This day and the next fall in the prose account after his illness.","brook"],
      ["tide","bank","Water turns fresh","3377–3385","About two miles from the start of his walk the tide loses its reach. Upstream in the dry season the flow is so slight that in places he can barely see it.","brook"],
      ["plants","meadow","What grows here?","3382–3393","He finds tobacco on the rising banks above the grass and looks in vain for cassava. Wild sugar cane and aloes grow here too. He cannot tell how to use much of what he sees.","brook"],
      ["brazil","wall","A gap in his knowledge","3392–3398","On the return he regrets how little he observed in the fields in Brazil. The plantation years give him no ready answer about the plants on this island.","brook"],
      ["again","meadow","16 July","3400–3404","Returning on the same track he walks past the previous day’s limit. The meadow and the brook give out together. The next stretch is wooded.","brook"],
      ["tree","vines","Above the melons","3403–3419","He sees melons on the ground and ripe grapes up in the trees. He expects to preserve the fruit by drying it. He spends the night in a tree instead of walking home.","fruit"],
      ["spring","bower","A claim to the valley","3419–3437","Next morning a walk of almost four miles brings him to a slope of fruit trees and a spring running east. Looking down the valley where he will build, he imagines passing it on as an English estate.","fruit"],
      ["load","wall","The grapes split","3438–3450","He leaves heaps of fruit behind and takes a few samples home. By the time he reaches his tent the grapes have crushed one another. The limes survive.","fruit"],
      ["dry","vines","19 July","3452–3464","Back with two bags he finds the stored grapes scattered and partly eaten. He cannot tell what ate them. He hangs a fresh gathering on branches to dry above the ground.","fruit"],
      ["fence","bower","A second house","3475–3500","Moving to the interior might cost him his one chance of seeing a ship. Instead he weaves a double hedge round a second shelter and climbs over it by ladder.","fruit"],
      ["raisins","wall","14 August","3502–3512","The grapes he finds dry on 3 August number more than two hundred bunches. Most are in the cave behind the tent when a run of rain begins on the 14th.","fruit"],
    ]],
    ["crossing","The dog, the kid and Poll","#665582","The walker returns to his marker after a failed shortcut. The dog and two other animals make the journey home at different times in Chapter VIII.",[
      ["start","bower","Sight of distant land","3693–3704","With his dog and provisions he passes the bower and sees distant land to the west. The clear weather lets him see its height but leaves him unsure whether it is mainland or island.","traverse"],
      ["turtles","turtles","The other coast","3723–3733, 3747–3761","After catching a young parrot he takes a meandering way to the shore. He reports barely two miles a day in a straight line. Here he sees turtles in striking numbers compared with his own shore.","traverse"],
      ["pole","pole","A second marker","3770–3778","About twelve miles east along the beach he sets up a pole for a future attempt to circle the island. This shore marker serves a different purpose from the calendar by his first landing.","traverse"],
      ["lost","hollow","No sun to steer by","3780–3790","He tries to take a new route home. Wooded hills block his view in a valley just two or three miles inland. Haze robs him of even the sun as a guide for several days.","traverse"],
      ["recover","pole","Retrace the shore","3789–3793","To recover his bearings he has to find the sea and look for the very pole he expected to approach from the other direction on a future walk.","traverse"],
      ["back","turtles","Back along the known way","3790–3803","His gun and hatchet weigh on him in the heat as he retraces the outward path. Somewhere on this journey his dog catches a kid. Crusoe saves it. The precise stretch goes unnamed.","traverse"],
      ["pen","bower","A rope collar","3795–3805","He hopes to raise goats against the day his powder runs out. After a difficult walk leading the kid on rope yarn he shuts it in the bower and hurries home.","kid"],
      ["poll","wall","Poll gets a cage","3807–3819","He has been away for more than a month. Glad to be back in his hammock, he spends much of his first week at home making a cage for the parrot.","kid"],
      ["feed","bower","An overdue meal","3819–3828","He returns to find that the kid really cannot get out. It is close to starvation. He cuts leafy boughs and after feeding it finds he need hardly lead it on a string.","kid"],
    ]],
    ["print","Whose footprint?","#87404e","Two different tests of the print in Chapter XI. First Crusoe searches for a second mark. Later he brings his own foot as a measure.",[
      ["sand","print","A single mark","5240–5244, 5283–5288","On the way towards his boat at about noon he sees a bare footprint. It is across the island from his dwelling. The shape here is an emblem, with no reliable size or orientation.","print"],
      ["listen","rise","A wider view","5243–5246","He listens, climbs to higher ground and searches up and down the beach. No voice, visible person or second print explains the first.","print"],
      ["toes","print","Toes and heel","5246–5251","Back at the mark he checks whether his eyes misled him. Each part of the foot seems distinct. He can tell almost nothing about the person who made it.","print"],
      ["door","wall","Which way in?","5251–5266","He takes trees for men as he hurries home. The next morning he cannot even remember if he climbed the ladder or went in by the hole in the rock.","print"],
      ["flock","bower","The goats must be milked","5387–5404","After three days and nights indoors he needs food and the neglected goats need milking. The possibility that the print is his own gives him courage to take a basket to the country house.","measure"],
      ["foot","print","A different size","5402–5411","After several uneasy trips to the flock he goes back to the shore. He now thinks the spot too far from where he put his boat. His own foot proves much smaller than the mark.","measure"],
      ["plans","wall","Destroy the signs?","5411–5427","He returns convinced that someone else has been ashore. He considers releasing the goats and digging up his grain to hide his presence. Here he is considering these steps, not carrying them out.","measure"],
    ]],
    ["captain","The captain’s bargain","#2e6874","A boat misses the inlet and three captives go ashore. A proposed passage to England changes what the captain and Crusoe stand to gain from each other in Chapter XVII.",[
      ["strand","beach","The inlet overlooked","8407–8423, 8469–8486","The longboat misses the creek and puts three prisoners on the beach. By the time the men left in charge wake up, the tide has stranded their heavy craft on soft sand.","beach"],
      ["shelter","oak","Three sleepless men","8497–8507, 8532–8545","While others scatter into the woods to sleep, the three sit under a tree. One identifies himself to Crusoe as captain of the ship and points out where the mutineers lie.","bargain"],
      ["guest","wall","The captain enters","8550–8567, 8616–8643","Under cover of the woods the captain pledges obedience ashore and free passage for Crusoe and Friday if he gets his ship back. Once the men yield, Crusoe brings his guests in through the top of the house.","bargain"],
      ["hole","beach","Make the boat useless","8661–8683","Expecting another boat, the allies remove stores and knock a hole in the longboat. Crusoe thinks even now of repairing it for an escape to the Leeward Islands if the ship leaves them behind.","beach"],
    ]],
    ["search","The second landing","#354f7d","Follow the search party. Friday and the mate draw the men west across the same creek Friday swam, while the captain strikes at the guards in Chapter XVIII.",[
      ["search","beach","The damaged boat","8692–8716, 8758–8778","The ship sends a second crew to investigate the unanswered signals. They find the longboat damaged, call in vain for its men and take to their boat again.","second"],
      ["hill","summit","A view over the woods","8786–8809","On second thoughts the party sends men inland. They climb to the brow above Crusoe’s dwelling and shout towards the valleys. They do not see the people watching them.","second"],
      ["call","beach","An answer at last","8831–8852","The searchers are about to get back into their boat when they hear voices. Friday and the mate have orders to keep answering without letting the men see them.","decoy"],
      ["ferry","creek","High water","8851–8859","The voices lead them west until the full creek stops them. They call for a ferry across. Two men stay by the boat, now tied to a stump well inside the inlet.","decoy"],
      ["woods","scouts","Out of sight","8839–8848, 8871–8877","Friday and the mate lead their pursuers from hill to hill and wood to wood. The point here marks a succession of calls. No one path through the trees is specified.","decoy"],
      ["ebb","creek","Aground by dark","8860–8871, 8879–8889","Hours after Friday returns, the exhausted party reaches the creek. The tide has ebbed and the boat is stuck. The captain and his allies have already taken the two guards.","decoy"],
    ]],
    ["prisoners","The five prisoners","#815c26","The hidden refuge becomes a prison and the bower a place of judgment. Chapters XVIII and XIX separate five men who first agree to stay from three who actually do.",[
      ["surrender","creek","Lay down your arms","8912–8956","After the shooting a former guard addresses his shipmates by name. Atkins asks for mercy. The captain requires him to surrender before making terms.","surrender"],
      ["dark","cave","Three join two","8736–8748, 8990–8998","Friday and the captain’s two companions take Atkins and two others to the cave in bonds. Two men are already held there. The remainder go to the fenced bower.","surrender"],
      ["sentence","bower","A choice under threat","9164–9177, 9185–9198","Once the ship is safe, Friday and two released hostages move the five to the bower. Crusoe offers them life on the island as the alternative to a trial for mutiny and probable hanging.","choice"],
      ["lesson","wall","Seeds and a letter","9217–9235, 9240–9246, 10151–10173","At his quarters Crusoe explains farming and leaves a letter for the Spaniards. On a later visit he learns of the settlers’ quarrels and divides the island. The text supplies no boundaries for those plots.","choice","revisit"],
    ]],
  ];
  const passages = [], roads = [];
  function leg(a,b,via,mode="land") {
    const from = pins[a][0], to = pins[b][0];
    if (typeof via === "string") return passages.push({from,to,directed:true,break:via});
    passages.push({from,to,via,mode});
    roads.push({points:[anchors[a], ...via, anchors[b]],kind:mode==="land"?"track":"sealane"});
  }
  leg("post","wreck",[[1316,703],[1298,790]],"sea");
  leg("wreck","cove",[[1149,771],[1036,708],[986,623],[977,551],[995,506]],"sea");
  leg("cove","wall","Chapters IV and XIV · Lines 1742–1757 and 6766–6787. Years separate the first raft and the watch above the wall.");
  leg("wall","meeting",[[1167,335],[1148,410],[1157,503]]);
  // Take both inland paths around the end of the brook (3400–03).
  leg("meeting","cave",[[1078,487],[1092,381],[965,252],[961,132],[904,108],[829,159],[744,215],[658,248]]);
  leg("sands","swim",[[633,580],[715,593],[813,576]]);
  leg("swim","meeting",[[959,558],[1001,560],[1050,547]],"river");
  leg("cave","canoe","Chapters XIV and XVI · Lines 6936–6945 and 7780–7783. A different party lands nearer the creek some years later.");
  leg("canoe","wall",[[829,500],[875,395],[862,292],[851,161],[889,69],[972,62],[1066,150],[1086,239],[1141,272]]);
  leg("canoe","shade",[[711,566],[688,532]]);
  leg("canoe","creek",[[832,681],[930,664],[965,589],[968,512]],"sea");
  leg("creek","sail",[[1086,402],[1196,376],[1242,353]]);
  leg("cove","peak",[[1044,414],[1073,376]]);
  leg("cove","green",[[1092,446],[1109,399]]);
  leg("green","wall",[[1168,335],[1196,298]]);
  leg("beach","summit",[[1216,566],[1183,414],[1170,326],[1116,261],[1119,202]]);
  leg("cove","summit",[[1041,393],[1093,298],[1082,201],[1140,184]]);
  leg("summit","wall",[[1154,177],[1123,201],[1117,233],[1156,254]]);
  leg("creek","bank",[[981,367],[973,330],[946,302]]);
  leg("bank","meadow",[[937,267],[951,237]]);
  leg("meadow","wall",[[1028,251],[1110,276]]);
  leg("meadow","vines",[[960,174],[956,126],[911,100]]);
  leg("vines","bower",[[835,133],[810,165],[791,195]]);
  leg("vines","wall",[[906,94],[978,120],[1053,160],[1089,255]]);
  leg("bower","wall",[[798,186],[842,143],[911,100],[982,93],[1039,122],[1080,242],[1145,285]]);
  leg("bower","turtles",[[688,247],[657,241],[638,202],[574,175],[527,131]]);
  leg("turtles","pole",[[549,127],[579,126],[618,110]]);
  leg("pole","hollow",[[661,125],[642,139]]);
  leg("print","rise",[[752,95],[748,108],[765,119]]);
  leg("print","wall",[[804,99],[857,75],[939,80],[1029,129],[1074,236],[1145,285]]);
  leg("bower","print",[[713,194],[707,125],[728,94]]);
  leg("wall","cave",[[1112,275],[1067,228],[1031,171],[987,117],[950,100],[883,91],[827,142],[772,200],[673,231]]);
  leg("beach","oak",[[1216,607],[1215,562],[1239,537]]);
  leg("oak","wall",[[1221,443],[1203,395],[1221,333]]);
  leg("wall","beach",[[1164,345],[1185,478],[1162,549],[1188,607]]);
  leg("beach","creek",[[1112,665],[1031,621],[989,564],[985,511],[1018,472]],"sea");
  leg("creek","scouts",[[964,426],[943,409],[901,416],[844,377],[804,397]]);
  leg("creek","cave",[[957,422],[872,375],[810,347],[728,363],[654,318]]);
  leg("cave","bower",[[607,237],[678,240]]);
  leg("beach","ship",[[1164,687],[1111,707],[1045,735]],"sea");
  leg("ship","cove",[[962,653],[986,583],[990,526],[1012,496]],"sea");
  const titles = {
    "30 September 1659":[220,120,0,21,"chamber"],
    "Two possible counts":[220,192,0,20,"warning"],
    "A":[166,223,0,16,"chamber"], "B":[274,223,0,16,"chamber"],
    "Day":[59,248,0,17,"chamber"], "Seventh":[59,314,0,16,"chamber"],
    "Month":[59,400,0,16,"chamber"], "Seventh day":[391,334,0,15,"chamber"],
    "B shifts the week by one day":[220,614,0,16,"chamber"],
    "365":[117,688,0,42,"warning"], "366":[320,688,0,42,"chamber"],
    "At the first anniversary":[220,644,0,19,"chamber"],
    "Days he counts":[117,717,0,17,"chamber"],"Days by the dates":[318,717,0,17,"chamber"],
    "He skips the Sunday cuts":[220,789,0,20,"chamber"],
    "Friday":[220,856,0,57,"warning"],
    "The name outlasts the count":[220,900,0,21,"chamber"],
    "IV · V · VII · XIV":[220,929,0,14,"chamber"],
    "Friday and Master":[567,318,0,20,"warning"],
    "Fresh brook":[993,181,0,18,"river"],
    "Three subjects, says Crusoe":[1184,54,0,21,"warning"],
    "Friday tends the other two":[1184,84,0,18,"chamber"],
    "Bread and water":[623,718,0,22,"warning"],
    "First to his father":[624,747,0,18,"chamber"],
    "Then to the Spaniard":[624,774,0,18,"chamber"],
    "One creek":[952,802,0,22,"chamber"],
    "A raft on the flood":[952,833,0,17,"chamber"],
    "A swimmer at high tide":[952,860,0,17,"chamber"],
    "A canoe with both men":[952,887,0,17,"chamber"],
    "A captain’s return":[952,914,0,17,"chamber"],
  };
  const route = (name,tint,visits,note) => ({name,tint,visits,note,refs:[0],major:true,stops:visits.map(v=>v.place)});
  return {
    name:"Was it Friday?", anchors, land:{coast:[coast],rivers:[brook],hills,forests,roads}, scene:montage, passages,
    geography:{chart:"land",sources:bibliography(
      "III–IV, lines 1554–1559, 1719–1819 and 1956–2032 · First landfall, raft and ridge above the cove.",
      "IV–V, lines 2150–2167, 2387–2399 and 2485–2492 · The cross, the journal and the missed weekly marks.",
      "VII–VIII, lines 3375–3512 and 3693–3828 · The brook, two houses and the failed shortcut from the pole.",
      "XI–XII, lines 5240–5266, 5387–5416 and 5964–6071 · Two visits to the print and a hidden store of powder.",
      "XIV–XV, lines 6766–6945 and 7249–7257 · Friday’s crossing and Crusoe’s later geography.",
      "XVI, lines 7971–8107 · Father, Spaniard, two canoes and a tent.",
      "XVII–XIX, lines 8407–8423, 8497–8567, 8797–8889 and 9057–9269 · The captain’s landing, the decoy and the prisoners’ choice.",
      "XX, lines 10151–10173 · The settlers’ account and the division of land on the later visit."
    ),allEstimated:true,climate:"none",panels:{x:[margin]},cartouche:[635,817]},
    places:{settlements,titles,regions:{"The post":panel(0,0,margin,960),"The creek":panel(margin,0,1400,960)}},
    note:"The post has two possible sets of cuts. The daily, seventh-day and month marks follow Crusoe’s proportions (2157–2167). The weekly marks shift while the first of the month stays fixed. He leaves Sundays unmarked (2485–2492). " + count + " " + naming + " Follow Friday across the creek, then back to his father and the Spaniard (8016–8107). On 15 July Crusoe follows the creek about two miles to the limit of the tide. Beyond it a freshwater brook barely flows in the dry season (3375–3385, 3400–3403).",
    books:book("Crusoe estimates 9°22′ north and later identifies Trinidad and the Orinoco (2150–2155, 7249–7257). Longitude is unknown. Two shores are drawn close together. The pole and print stand on the far coast, but their order on it is unknown. The dotted tracks join scenes from different years. Exact paths, landing sites and the relative positions of the two caves are conjectural. The post enlarges two hypothetical runs of cuts. The first seventh day is unknown.",[
      route("Crusoe",blue,castaway,"Crusoe’s first raft and Friday’s escape share a creek. Chapters III–V and XIV tell the scenes years apart."),
      route("Friday",red,friday,"Friday swims the creek in Chapter XIV. In Chapter XVI he brings two men into it by canoe. Step through the journeys between the tree and the boat."),
      ...paths.map(([prefix,name,tint,note,steps]) => route(name,tint,
        steps.map(([key,...fields]) => visit(prefix+"/"+key,...fields)),note)),
      route("From charcoal to candles","#574537",[
        visit("powder/smoke","wall","The danger of smoke","5964–5978","Fear of being seen or heard changes even the way Crusoe cooks. He moves work requiring fire into the woods, hoping to hide the smoke from anyone at sea.","grotto"),
        visit("powder/eyes","cave","Two shining eyes","5980–6007, 6015–6034","Cutting branches for charcoal he finds an opening behind brushwood. A pair of eyes drives him out. He returns with a burning stick and finds a dying goat, then stops at a passage too low to walk through.","grotto"),
        visit("powder/tallow","wall","The next day","6032–6041","He supplies himself with six homemade candles and a tinderbox. The route back to his stores is inferred. He describes the preparations but gives no directions for this walk.","candles"),
        visit("powder/vault","cave","A crawl of almost ten yards","6040–6059, 6062–6071","Two candles light up the inner vault. He cannot tell what shines in the walls. The difficult entrance makes a good defence. Most of his powder and all the lead left for bullets come here.","candles"),
      ],"Chapter XII distinguishes a natural cave reached through brush from the cellar dug behind the tent. The chart places both chambers of the retreat at one opening."),
      route("Two boats at midnight", "#673d69",[
        visit("recover/boats","beach","Twelve in two boats","9031–9044, 9057–9064","The captain repairs the damage and divides the boarding party. His passenger commands one boat and he commands the other. Crusoe and Friday stay ashore. The precise embarkation point is unstated.","guns"),
        visit("recover/ship","ship","Seven guns","9061–9089","A false report from the boats gets the men alongside. They board in two places. The mate kills the rebel captain, and seven guns tell Crusoe the ship is secure. The drawing shows the next anchorage.","guns"),
        visit("recover/raft","cove","The familiar landing","9094–9104","The crew bring the ship to anchor off the mouth of the creek. On the flood the captain takes his pinnace almost to the very spot where Crusoe once brought his rafts ashore.","pinnace"),
        visit("recover/crest","summit","The call of Governor","9089–9099","On hearing the captain’s voice Crusoe climbs the hill and embraces him. The scene reverses his earlier watch from concealment. Now the captain publicly calls him Governor.","pinnace"),
        visit("recover/house","wall","Stores from the ship","9130–9165","The captain calls for provisions to be brought ashore, then discusses the danger of taking certain prisoners aboard. The supplies come to the dwelling area. Their unloading point is unrecorded.","choice"),
      ],"The captain brings the good news back through the inlet. Chapter XVIII puts the new anchorage beside a memory of the rafts in Chapter IV."),
    ]),
  };
}

function draw(suffix, build) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  const { anchors, ...sheet } = build();
  const { spec } = writeSheet(dir, {
    id, title, author:"Daniel Defoe", category:"Literary & historical", companion, sources,
    preview:[0,0,1400,960], ...sheet,
  });
  if (anchors) {
    // Keep numerical points for the kit’s checks. Then bind a single name
    // to the shore, tracks and place for every shared landing.
    const keys = new Map(Object.entries(anchors).map(([key,pt]) => [pt,key]));
    const ref = pt => keys.get(pt) ?? pt;
    const { places, land } = sheet;
    for (const pin of Object.values(places.settlements)) pin.at = ref(pin.at);
    for (const road of land.roads) road.points = road.points.map(ref);
    land.coast = land.coast.map(edge => edge.map(ref));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec,"utf8")), anchors });
    writeJSON(path.join(dir,"places.json"),places);
    writeJSON(path.join(dir,"land.json"),land);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world)), limit = plateLimit(world);
  console.log(id, bytes, "of", limit);
  assert.ok(bytes < limit);
}
draw("",shore);

// Spread the passages in reading order. The journal turns back to the same
// shore. The later birthdays and years are Crusoe’s comparisons.
function timeline() {
  const tracks = [
    ["days","The dates","And intervals",blue],
    ["cuts","The tally","Crusoe’s count",ochre],
    ["power","Authority","Crusoe’s words",red],
    ["friday","Friday","What he does",green],
    ["work","Work","Tools and stores","#665582"],
    ["travel","Passages","People and goods","#346979"],
  ].map(([id,label,sublabel,tint]) => ({id,label,sublabel,tint,kind:"thread"}));
  const readings = [
    ["birth","days","York · 1632","77–90","Crusoe gives his birth year in the first sentence. Much later he supplies the day and month.","birth"],
    ["advice","power","His father’s plan","96–121","His father favours the law and the comfortable middle station in which he believes his son can live at home. Crusoe remembers both parents opposing his wish to sail."],
    ["hull","days","Hull · 1651","225–237","Crusoe sails without telling his parents. He will remember this departure on a second 1 September."],
    ["yarmouth","travel","To Yarmouth","430–443, 487–491","The survivors of the first shipwreck reach Yarmouth on foot. A gift gives Crusoe a choice between returning to Hull and continuing to London. He chooses London."],
    ["guinea","work","Gold dust","541–577","He learns navigation on the Guinea voyage, trades for gold dust and comes home with capital. He calls this his one successful voyage."],
    ["deposit","travel","The widow’s trust","567–587","Crusoe puts £200 in the hands of the captain’s widow before trying the trade a second time. His money in London escapes what follows."],
    ["sallee","power","A captive","586–615, 631–640","After a running fight his ship surrenders. In Sallee the rover’s captain keeps him as a slave. About two years elapse before a way out presents itself."],
    ["fishing","travel","A fishing trick","733–763, 775–781","Crusoe conceals his catch to get the boat farther out. He throws one companion overboard and threatens to do the same to Xury unless the boy swears loyalty. At dusk he turns south."],
    ["jars","work","Xury finds water","835–865","Xury offers to risk the shore for water. They wade ashore together and he finds a supply inland. Afterwards they discover that fresh water also runs in the creek at low tide."],
    ["sail","travel","A sail","1057–1067, 1081–1086","Xury sights the Portuguese ship and takes it for a pursuer. Crusoe first thinks it is headed for Guinea. A Scottish sailor makes conversation possible."],
    ["xury","power","Xury sold","1115–1123, 1160–1163, 4260–4263","Crusoe reports Xury’s assent to the transfer. The captain promises freedom after ten years if the boy converts. Crusoe later wishes for Xury’s help in Brazil and on the island. Neither memory tells us what became of him."],
    ["sugar","work","Sugar and land","1125–1152","After roughly twenty-two days at sea Crusoe reaches All Saints’ Bay. He learns sugar making at another man’s plantation before he buys land."],
    ["remit","travel","Goods via Lisbon","1198–1207, 1214–1230","The captain recommends risking half the London deposit. A merchant buys goods and sends them to Lisbon. They reach Crusoe in Brazil along with tools he never ordered."],
    ["labour","power","A purchase","1242–1255","Crusoe describes selling his cargo for several times its first value. He buys an enslaved person and a European servant, then reports his growing stores of tobacco."],
    ["brazil","days","Brazil · 1659","1303–1314, 1350–1355","He embarks on a slaving voyage on 1 September, eight years to the day after Hull."],
    ["sand","travel","On a sandbank","1386–1422","Another storm spoils the attempt to reach Barbados. Someone cries out at the sight of land. Before the crew can see where they are the ship runs aground."],
    ["landing","days","30 September 1659","1554–1559, 2150–2167, 2387–2399","Crusoe walks the shore alone. The inscription and the opening of the journal date this one landing."],
    ["salvage","cuts","His first load","1603–1611, 1719–1757","The wreck shifts in the night. Crusoe gets his first load into a cove as the tide rises. These trips will appear again in the journal."],
    ["survey","travel","Two islets","1759–1772, 1788–1799","A hilltop view answers the question of whether he is on a continent. He sees sea all round and two smaller islands to the west. He sleeps by the raft behind a chest and boards."],
    ["cellar","work","A hollow enlarged","1970–1983, 2011–2032","The apparent cave by the green is only a recess. He digs into the rock behind the tent, using the spoil to raise the floor inside the fence."],
    ["post","cuts","Three lengths","2150–2167","About ten or twelve days pass before he raises a cross where he landed. Seventh cuts are twice the length of daily cuts. Month starts are twice as long again."],
    ["journal","days","Back to the landing","2387–2399","The journal opens on 30 September 1659. The island and the wreck are the ones already described."],
    ["raft","days","1–24 October","2416–2424","Crusoe sets the overturned raft under 20 October. That day already lies inside his account of the salvage voyages."],
    ["camp","work","A night under rock","2433–2456","In the journal he marks the ground on 26 October, moves the stores and spends the night of 1 November under the rock. The tent takes shape a second time on the page."],
    ["sunday","cuts","Which Sunday?","2485–2492","Under 7 November he calls the 11th Sunday. His next note says he soon forgot which days were Sundays after leaving off their marks.","revelation"],
    ["quake","work","Three shocks","2741–2767","The journal closes the wall on 14 April and finishes the ladder on the 16th. The passage about falling earth then counts from the completion of the wall. The shocks come about eight minutes apart."],
    ["sleep","cuts","Day lost?","3253–3266","Did he wake the next afternoon, or a day later still? He thinks he has lost a day and never finds out how."],
    ["prayer","days","4 July","3299–3317, 3330–3348","The journal sets a morning and evening rhythm for Bible reading. Crusoe pauses to distinguish relief from sin from relief from distress before returning to his account of daily walks."],
    ["brook","travel","15 July","3375–3404","He walks upstream to find fresh water where the tide stops. He retraces the route on the 16th and continues past the meadows into thicker woods."],
    ["fruit","work","The bower","3416–3437, 3452–3464, 3485–3512","The valley that invites a claim of ownership becomes a second home. He hangs grapes to dry and gets most of the raisins back to the seaside dwelling before the August rains."],
    ["fast","cuts","365 days","3547–3566","Crusoe counts his notches on the first anniversary. He restarts the weekly observance and admits losing a day or two. As his ink fails the daily account ends."],
    ["leap","days","366 days","2387–2399, 3547–3566",count,"divergence"],
    ["seeds","days","Two sowings","3573–3598, 3623–3639","The first seed waits for rain. His February reserve thrives near the bower. He changes both season and soil, so timing alone cannot explain the harvest."],
    ["traverse","travel","The pole","3693–3704, 3755–3793","A marker on the turtle shore helps him find his way back after a shortcut fails. For several hazy days he cannot see enough sky to steer by the sun."],
    ["kid","work","Goat pen","3795–3828","His dog catches a kid, which Crusoe shuts in the bower. At home he spends a week resting and making a cage for Poll. The kid is nearly starved when he remembers it."],
    ["cedar","days","Fourth anniversary","4350–4378","The anniversary falls during a failed effort to launch a large canoe. He reckons a canal to it would take him ten or twelve years working alone."],
    ["birthday","cuts","26 or 27 years?","77–90, 2150–2167, 4539–4547","Crusoe makes landing and birthday coincide. He says 26 years lie between them. His dates give 1659 minus 1632, or 27.","divergence"],
    ["canal","work","The smaller canoe","4635–4654","A second vessel reaches the creek through a canal six feet wide and four feet deep. The first boat stays where he built it. He puts the work on this attempt at nearly two years."],
    ["eddy","travel","6 November","4691–4698, 4730–4742, 4777–4800","He dates a coastal voyage to his sixth year. A current off the eastern rocks sweeps him to sea. Clearer water shows him where the flow weakens and an eddy carries him back."],
    ["poll","work","A voice at home","4833–4856, 4868–4881","Leaving the canoe on the far side he walks to the bower and falls asleep. The voice that wakes him by calling his name belongs to the bird he taught to speak."],
    ["print","travel","A bare foot","5240–5266","A walk towards the boat ends in flight after he sees a single footprint. He checks the sand twice but cannot remember which way he got back inside his own house."],
    ["measure","cuts","Three days inside","5387–5416","Hunger and the goats finally bring him out. After a few trips to milk them he tries his own foot against the print. It is smaller. The maker remains unknown."],
    ["grotto","work","Eyes in the dark","5964–5999, 6005–6023","Hiding his fires in the woods, Crusoe discovers a natural retreat behind brushwood. The gleam that startles him comes from the eyes of a dying goat."],
    ["candles","travel","Two lights","6025–6055, 6062–6071","On the second day he brings six candles, crawls through the low passage and sees two lights multiplied by the walls of a tall vault. He takes most of his powder there."],
    ["may","days","Perhaps 16 May","6250–6255","He still marks the post. He hesitates over the date of a storm."],
    ["signal","work","An answering fire","6264–6279, 6288–6295","Guns at sea prompt him to build a fire on the hill. Later he sees another ship wrecked on the hidden rocks he knows from his canoe voyage."],
    ["dog","travel","A dog comes off","6428–6450, 6494–6509","Crusoe approaches the wreck by canoe. He takes in a dog that swims out to him and finds two drowned men aboard. The silver in a salvaged chest is of little immediate use."],
    ["march","cuts","Year 24","6598–6604","He places a sleepless March night in his twenty-fourth year. His subsequent watch makes a precise date for Friday’s arrival hard to recover."],
    ["dream","travel","A dream","6695–6725","In a dream a captive runs into the grove. Crusoe takes him up the ladder and sees a future guide to the mainland. He wakes to the loss of that imagined passage."],
    ["watch","power","The long watch","6750–6764","Crusoe describes more than a year and a half of waiting for canoes. He hopes to enslave one or more of the people who come."],
    ["escape","friday","Across the creek","6789–6818, 6824–6858","A captive runs free and swims across the creek where Crusoe unloaded his rafts. Crusoe attacks the pursuers."],
    ["name","power","Friday and Master","6927–6945",naming,"revelation"],
    ["stones","friday","Stone tally","7240–7257","Unable to say twenty in English, Friday lays out stones and asks Crusoe to count. He also describes winds and currents. The later identification of Trinidad and the Orinoco is Crusoe’s."],
    ["question","power","Who teaches?","7365–7374, 7387–7390, 7404–7414","Friday asks why God spares the devil and pursues the implications of an answer about repentance. Crusoe breaks off the conversation. Trying to teach has made him his own pupil."],
    ["country","friday","His own country","7524–7536, 7623–7637","Friday rejoices at the sight of home. Crusoe reads a danger to himself in that joy. When offered the chance to leave alone, Friday protests at being sent away."],
    ["timber","work","Friday picks a tree","7640–7657","The next large canoe must start near water. Friday chooses the wood. Crusoe shows him how to cut the hollow with tools. They work on it for about a month."],
    ["company","cuts","Year 27","7713–7723","Crusoe puts Friday’s company at three years as he enters year twenty-seven. He would leave those years out of his captivity."],
    ["father","friday","His father","7971–8006","Hearing a voice and seeing a face in the canoe, Friday recognises his father. He holds him and rubs his stiff limbs."],
    ["water","friday","A jug","8016–8038","Friday takes his father food, runs home and fetches him a jug of fresh water."],
    ["shade","friday","In shade","8040–8055",relief],
    ["check","friday","Back again","8057–8064","He looks round again and again. Losing sight of his father, he runs to him and finds him lying down."],
    ["lift","friday","The lift","8064–8070","Friday returns to the Spaniard, carries him on his back and seats him beside his father."],
    ["paddle","friday","Safe","8070–8095","Friday paddles them into the creek and goes back for the other canoe. He and Crusoe carry them up together and make a tent."],
    ["rule","power","Three subjects","8097–8107",rule],
    ["harvest","work","A six-month delay","8241–8262, 8268–8278","The Spaniard asks for another harvest before inviting sixteen companions over. All four dig. Crusoe measures the delay from putting seed aside, including time before it goes in the ground."],
    ["moon","cuts","Days lost for good","8332–8335, 8340–8352","As the Spaniard and Friday’s father leave, Crusoe offers October and a full moon. He says he never recovered his day count, but after checking he trusts his years.","revelation"],
    ["beach","travel","The wrong boat","8354–8378, 8407–8423, 8467–8478","After at least eight days Friday thinks the party has returned. The sail belongs to an English longboat. Three prisoners come ashore and the tide strands the boat."],
    ["bargain","power","Passage for two","8532–8548, 8550–8567","The captain is a prisoner of his crew. In exchange for help he must accept Crusoe’s authority here and carry both Crusoe and Friday to England free if they recover the ship."],
    ["second","work","A hole in the hull","8676–8683, 8758–8773","Crusoe’s party disables the longboat after removing its equipment. The second search party finds the damage. Its volley makes the woods echo but brings no answer."],
    ["decoy","friday","Voices in the woods","8839–8859, 8871–8889","Friday and the mate call to the sailors, lead them over the creek and tire them out among the trees. By the time they get back their boat is aground and its guards have gone."],
    ["surrender","power","Fifty men?","8920–8938, 8962–8976","Only eight of Crusoe’s party approach the sailors in the dark. A familiar voice warns them of fifty men. The captain adds a story about a governor ready to hang Atkins."],
    ["guns","travel","Seven guns","9057–9091","The captain takes two boats alongside around midnight. The boarding succeeds. Seven guns give the agreed signal, which Crusoe hears after waiting until nearly two in the morning."],
    ["pinnace","work","The raft cove again","9092–9104, 9130–9154, 9243–9246","With the ship now off the creek, the captain’s boat lands close to the old raft landing. The supplies he brings include clothes for Crusoe and peas that will stay on the island."],
    ["choice","power","Three stay","9164–9171, 9185–9198, 9228–9246, 9254–9264","Five prisoners agree to stay in preference to trial for mutiny. Before the ship sails two swim out, fearing the other three. The captain takes them aboard."],
    ["release","days","19 December 1686","2150–2167, 9279–9285",departure,"divergence"],
    ["england","travel","11 June 1687","9284–9303","Crusoe arrives in England after what he calls thirty-five years away. The widow needs help. In Yorkshire he finds two sisters and two nephews but no provision for himself."],
    ["register","work","A public register","9318–9328, 9435–9447","In Lisbon the retired captain helps him prove by affidavit that he is alive and is the original planter. The attested papers and a letter travel to Brazil."],
    ["packet","cuts","Under seven months","9449–9466, 9552–9560","The plantation accounts arrive within seven months. Now able to help the widow substantially, he orders a London correspondent to deliver £100 in person."],
    ["snow","travel","Pamplona","9657–9664, 9675–9689, 9709–9722","News of blocked passes follows the Madrid departure. After at least twenty days at Pamplona, the guide doubles back towards Madrid and turns off to cross the mountains."],
    ["wolf","friday","The guide saved","9730–9748, 9756–9768","Friday rides close enough to shoot the wolf attacking the guide. Crusoe thinks another marksman would have risked hitting the man."],
    ["bear","friday","A bear in a tree","9818–9836, 9853–9868, 9883–9894","The bear had been leaving them alone. Friday draws it after him for the party’s amusement, shakes a branch under it and shoots it as it climbs down."],
    ["wolves","work","Behind the timber","9993–10005, 10024–10042","At a forest entrance felled timber offers cover against wolves. Friday reloads two guns while the other servant lays powder on the log. The party fights its way through."],
    ["france","travel","A new guide","10049–10064, 10089–10093","The wounded guide stops at an unnamed town. Another takes the party to Toulouse. They go on by Paris and Calais, crossing to Dover on 14 January without a year specified."],
    ["sale","power","The estate sold","10106–10118","He sells the Brazilian plantation by correspondence. The instrument reserves annual payments for the captain of the Portuguese ship and afterwards for his son."],
    ["nephew","days","1694","10134–10149","After his wife dies, his seafaring nephew persuades him to embark for the East Indies as a private trader. The year belongs to that enterprise."],
    ["raid","travel","Captives taken","10151–10163","The Spaniards tell Crusoe of fighting between settlers and repeated Caribbean landings. A party of five brings eleven men and five women captive from the mainland. He finds about twenty young children on his visit."],
    ["revisit","power","Title to the land","10143–10149, 10151–10173","On a voyage begun in 1694 Crusoe hears the Spaniards’ account of his absence. He allots land and claims to keep ownership of it all."],
    ["supply","travel","A bark from Brazil","10175–10185","Crusoe sends people and livestock from Brazil to the island. His further promise of a shipment from England goes unfulfilled."],
    ["later","cuts","Another return?","10183–10197","He says the livestock had multiplied when he came again. No date or duration follows. A brief report of attack, storm and renewed possession gives way to a promise of a second part."],
  ];
  // Key comparisons to the later passage that prompts them, even when
  // the locator also includes a much earlier date as a point of reference.
  const comparisonLine = {leap:3547,birthday:4539,release:9279,revisit:10165};
  // Enlarge the steps at the disputed day and the six movements in the
  // rescue. The horizontal dimension follows the telling, not elapsed time.
  const detail = new Set(["father","water","shade","check","lift","paddle"]);
  let position = 0;
  const events = readings.map(([id,track,name,loc,note,kind="milestone"],i) => {
    position += detail.has(id) ? 4 : id === "sleep" || id === "fast" ? 2.5 : 1;
    return {
      id, name, track, kind, major:true, books:[title], readingOrder:i+1, t:position, segment:"account",
      date:"Line " + (comparisonLine[id] ?? loc.split("–")[0]), ...cite(loc,note),
    };
  });
  function link(from,to,kind,label,note) {
    const lines = [from,to].map(id=>readings.find(r=>r[0]===id)[3]);
    return {from,to,kind,label,books:[title],...cite([...new Set(lines.join(", ").split(", "))].join(", "),note)};
  }
  const links = [
    link("hull","brazil","convergence","1 September","The second sailing deliberately recalls the first."),
    link("journal","landing","retrograde","One landing","The journal goes back to the wreck already narrated in Chapter III."),
    link("fast","leap","divergence","Leap day","The year contains a 29 February. We cannot tell which day he missed."),
    link("sunday","name","divergence","Whose Friday?","Crusoe’s admission about Sundays leaves us unable to check the weekday behind Friday’s name."),
    link("escape","name","convergence","A day as a name","Crusoe names the man after his escape, then supplies the title by which Friday must address him."),
    link("paddle","rule","divergence","Who saved whom?","Crusoe takes the credit for all three lives immediately after Friday brings two men to safety."),
    link("moon","release","divergence","The ship’s date","Crusoe trusts his years, yet his total exceeds the interval between his dates by a year."),
  ];
  // Each reading asks its own question of the relevant stops. Keep the
  // event as a permanent destination even when another reading uses it.
  const byId = new Map(events.map(e=>[e.id,e]));
  function trail(prefix,name,tint,note,steps) {
    const visits = steps.map(([key,reading,item]) => {
      const event = byId.get(key);
      return {
        id:prefix + "/" + key, place:event.name, label:event.date,
        locator:event.locator,note:reading,refs:[0],
        links:item ? [{label:"Locate the journey",hash:"#robinson-crusoe-itinerary?item=" + item}] : [],
      };
    });
    return {name,tint,note,visits,refs:[0],stops:visits.map(v=>v.place)};
  }
  const routes = [
    trail("account","Crusoe’s account",blue,"Read his dates through three changes of register. The narrator remembers the wreck, the journal begins it again and the ship supplies a departure date.",[
      ["birth","The year comes first. The exact birthday will have to wait until the canoe project has failed.","birth"],
      ["hull","A precise first of September begins a voyage made without notice to his family.","hull"],
      ["brazil","The repeated day and month make the earlier breach with his family present again on the slaving voyage.","venture"],
      ["sand","The master reckons a position about eleven degrees north and twenty-two degrees west of Cape St Augustino. That observation belongs to the lull between storms. It cannot locate the later wreck."],
      ["landing","Compare the walk after the wreck with the date cut in the post and then written above the first entry.","landing"],
      ["post","A rule for the lengths of cuts cannot by itself tell us which cut he made first."],
      ["journal","The first explicit year in the journal belongs to the arrival we have just read about."],
      ["raft","The entry under 20 October singles out a mishap already covered by the range that precedes it."],
      ["camp","Notice what the calendar separates. Choosing a site, moving the goods and sleeping there take different dates."],
      ["sunday","The date over the paragraph reads 7 November. The day called Sunday inside that paragraph is the 11th."],
      ["sleep","His conjecture about an extra night leaves the date of his next waking open."],
      ["prayer","A twice-daily practice can be observed even when the weekly count has failed."],
      ["brook","His new inland survey supplies dates in the running prose. The creek links this expedition to the cargo landings."],
      ["fast","He counts a year and resumes setting aside every seventh day. The resumed rule cannot repair a missing earlier mark."],
      ["leap","Use the actual printed interval to check his sum. A leap day explains the arithmetic difference without settling which day he lost."],
      ["birthday","He celebrates a coincidence of day and month while misstating the difference between the two years."],
      ["may","A continued practice of marking the post coexists with doubt about this particular storm date."],
      ["march","Counting the numbered year of his stay still gives no date for the rescue."],
      ["name","A claim about the calendar becomes the way one person addresses another."],
      ["company","Friday’s company even changes which years Crusoe wants to include when he speaks of captivity."],
      ["moon","A full moon and an approximate month take the place of a recovered daily calendar."],
      ["release","The fraction of a year in his total agrees with the dates. The count of whole years does not.","years"],
      ["england","He dates the arrival precisely. His summary of the absence gives only whole years.","return"],
      ["nephew","The narrative has passed through family life, marriage and bereavement before it gives another year."],
      ["revisit","The twenty days are approximate. The narrator supplies no new exact day of landing.","revisit"],
      ["later","The phrase about seeing more animals hints at another journey without giving us enough to plot a sailing."],
    ]),
    trail("liberty","The price of passage",red,"Track changes in who can command a boat, get passage free, or trade another person’s freedom.",[
      ["advice","His father makes the possibility of a decent living at home an argument against the hazards of the sea."],
      ["yarmouth","The survivors receive enough assistance to choose between going back and going on.","walk"],
      ["guinea","Commercial success makes another Guinea voyage look possible.","trade"],
      ["sallee","Defeat turns a merchant into the private property of the opposing captain.","captivity"],
      ["fishing","The man seeking freedom for himself uses threats to secure the boy’s obedience."],
      ["jars","The boy volunteers to go ashore for water even if that leaves only his companion able to escape."],
      ["sail","The first person to see a means of rescue fears it will mean recapture."],
      ["xury","The agreement about Xury’s freedom is conditional. His subsequent fate is never confirmed.","xury"],
      ["labour","The plantation grows through the labour of others bought with the returns on English goods."],
      ["brazil","Crusoe takes part in a scheme to transport enslaved people across the Atlantic.","venture"],
      ["dream","Crusoe imagines a new companion primarily as someone who can direct his escape to the mainland."],
      ["watch","Long before the runner appears, Crusoe has imagined seizing a person from a visiting party."],
      ["escape","The captive has already outrun some pursuers before Crusoe intervenes."],
      ["name","The two words taught together assign the survivor a name and the rescuer a rank."],
      ["bargain","Crusoe makes a free return for two a condition of his aid to the captain."],
      ["choice","The prisoners weigh a trial at home against remaining here. Two revise that choice overnight."],
      ["raid","Crusoe learns of a voyage that brought sixteen people to the island as prisoners while he was away. He gives them no names."],
    ]),
    trail("house","From wreck to two houses","#665582","Follow materials carried from one shelter to the next. The two caves have separate histories.",[
      ["salvage","The current carries cargo into the inlet but the slope prevents simply pushing the raft ashore."],
      ["survey","Sheltering on the beach behind salvaged boards is a first response to fear of animals."],
      ["cellar","The excavated stone provides a raised floor inside the semicircle in front of the cliff."],
      ["quake","The shelter itself threatens to bury him. In this scene the ladder is his way out."],
      ["fruit","A sail and hedge provide a place to sleep inland. The bower cannot offer the protection of the seaside cliff in a storm."],
      ["seeds","A second site gives the reserved handful of grain another chance, at a different time of year."],
      ["traverse","When the hills take away his bearings he needs his marker on the other shore."],
      ["kid","The closed hedge protects a domestic animal but also keeps it from reaching food."],
      ["cedar","He only calculates the labour of digging a canal after making a canoe he cannot move."],
      ["canal","A longer distance proves manageable when the terrain lets him dig a shallower channel."],
      ["eddy","A boat that can reach the water is still at the mercy of currents he has yet to understand."],
      ["poll","Walking back by the familiar bower lets him recover the route without risking the canoe again."],
      ["print","The approach to one of his most valued possessions becomes a place of terror."],
      ["measure","He has to leave the walls to care for the animals that feed him."],
      ["grotto","Hiding ordinary cooking smoke leads to a new hiding place for himself."],
      ["candles","The low entrance that bars further exploration the first day becomes the best argument for storing ammunition here."],
      ["signal","He reverses his practice of concealment to answer a ship in distress."],
      ["dog","This time he shares what he has with a living passenger rescued from a wreck."],
    ]),
    trail("care","Friday’s decisions",green,"Listen to Friday’s questions, then follow the order in which he helps two men and, later, a wounded guide.",[
      ["stones","The stones let him convey a number for which he lacks the English word."],
      ["question","Friday extends the argument about forgiveness to a case his teacher has trouble answering."],
      ["country","His delight at seeing home need not imply willingness to leave alone."],
      ["timber","Crusoe can demonstrate the tools but defers to Friday on the choice of timber."],
      ["father","The voice and face of the man in the boat change the rescue into a family reunion."],
      ["water","He runs for provisions and has to slow down to bring the water back."],
      ["shade","The same jar serves the second survivor. A drink and food cannot yet put this man on his feet."],
      ["check","A break in the line of sight sends Friday running back to the canoe."],
      ["lift","The request is for help walking. Friday chooses to carry the Spaniard instead."],
      ["paddle","One man pilots both survivors to safety before returning to ferry Crusoe."],
      ["rule","Crusoe counts three religions as well as three subjects. He presents liberty of conscience as a privilege he can grant them."],
      ["decoy","A swimmer once pursued across this water now helps decide who crosses and when."],
      ["wolf","On the mountain road Friday closes the distance to keep the guide out of his line of fire."],
      ["bear","A second close shot is staged deliberately for spectators. The bear had not attacked."],
      ["wolves","In the later stand against a pack, reloading keeps Friday busy while another servant handles the powder."],
    ]),
    trail("command","Who holds the island?","#795229","The Spaniard first changes the timetable. The English captain later lends force to a supposed governor’s orders.",[
      ["fruit","A view from a hill is enough for Crusoe to imagine inheritable land."],
      ["rule","Three companions become three subjects in his account of his own authority."],
      ["harvest","His proposed mission must wait because one of those subjects points out how little grain there is."],
      ["moon","The Spaniard and Friday’s father leave with provisions, muskets and a signal agreed for their return."],
      ["beach","The appearance of a different vessel displaces the expected return from the mainland."],
      ["bargain","On land the captain promises to be governed. At sea he is to provide passage."],
      ["second","The damage to the first boat keeps its owners from simply rowing back to the ship."],
      ["decoy","While the searchers are drawn away, the two men left to secure the boat are exposed."],
      ["surrender","The stories of a large force and a governor depend on the sailors being unable to see the whole party."],
      ["guns","Crusoe can hear the agreed signal but learns the details of the boarding from others."],
      ["pinnace","Once the ship is secure the captain still uses the title of Governor."],
      ["choice","The men once threatened with execution receive food, seed and advice for life ashore."],
      ["revisit","The Spaniards report a struggle for control during his absence. Crusoe still reserves ownership of the whole."],
      ["supply","The movement of people from Brazil extends his claim to manage the island at a distance.","supply"],
      ["later","The last report of a devastated and recovered plantation belongs to the précis just before the promised continuation."],
    ]),
    trail("trust","The plantation at a distance","#29616e","Trace the two-way traffic in papers, money and goods, then follow the restored planter home and out to sea again.",[
      ["deposit","Leaving money with the widow separates the fate of the trading profits from that of the traveller.","widow"],
      ["sugar","His first Brazilian property depends in part on funds still in England.","bay"],
      ["remit","Goods bought in London make the journey to Lisbon long before Crusoe goes there with Friday.","consignment"],
      ["england","The widow who once looked after his funds now needs money herself.","return"],
      ["register","The captain who once brought him to Brazil can swear that this man is the original planter.","friday"],
      ["packet","The £100 now sent back to the widow matches the amount risked on the earlier shipment."],
      ["snow","A guide returns partway along the Madrid road to find a different approach to the heights.","guide"],
      ["france","A change of guide gets the party to Toulouse. The crossing from Calais remains unavoidable on the chosen route.","change"],
      ["sale","The deed travels through Lisbon. The arrangement preserves payments to two generations of the captain’s family."],
      ["nephew","The nephew whom Crusoe placed with a captain now provides his uncle with a new shipboard opportunity."],
      ["revisit","There is a carpenter and a smith among the resources that come from England.","revisit"],
      ["supply","His own next stated port is in Brazil. The bark he buys goes back to the island.","supply"],
    ]),
  ];
  const limits = "The first journal heading gives its year. The next 30 September falls in 1660 by sequence. Count elapsed days without including the starting day or changing calendar styles. The ship’s date reaches us through Crusoe.";
  return {
    name:"Which day was Friday?",
    note:"Crusoe says he forgets which days are Sundays. He can still give a man a weekday for a name. Read his figures beside the intervals between his dates, then follow Friday’s work for two other people.",
    geography:{
      chart:"timeline",archetype:"chronicle",calendar:"Order of telling",cartouche:[700,43],
      tracks, events, links,
      sources:bibliography(
        "I–II, lines 96–121, 225–237, 430–443, 541–615, 733–763 and 835–865 · Hull, Guinea and the escape from Sallee.",
        "III–IV, lines 1057–1128, 1160–1163, 1198–1255, 1350–1355, 1554–1559 and 2150–2167 · Xury, the plantation, the wreck and the post.",
        "V–VI, lines 2387–2456, 2485–2492, 2741–2767 and 3253–3348 · Dated entries, missed Sundays and the uncertain sleep.",
        "VII–IX, lines 3375–3512, 3547–3598, 3755–3828, 4260–4263, 4350–4378 and 4539–4547 · Harvest, survey, anniversaries and birthday.",
        "X–XIII, lines 4691–4800, 5240–5266, 5387–5416, 5964–6071 and 6250–6509 · The coastal voyage, footprint, vault and second wreck.",
        "XIV–XVI, lines 6695–6725, 6750–6858, 6927–6945, 7240–7257, 7365–7414, 7623–7657 and 7971–8107 · Friday’s name, questions and care.",
        "XVII–XVIII, lines 8241–8278, 8332–8378, 8550–8567, 8839–8890 and 9057–9246 · Delayed voyage, decoy, ship and prisoners.",
        "XIX, lines 9254–9303, 9435–9466 and 9657–9768 · The disputed total, Lisbon papers and Navarre.",
        "XX, lines 9818–9894, 9993–10093 and 10106–10197 · Forest crossing, sale, family and later island reports."
      ),
      annotations:[
        {at:[404,422],width:164,title:"Terms of the sale",text:"At 1118 the boy who helped Crusoe escape is for sale."},
        {at:[327,546],width:264,title:"A day he cannot recover",text:"Line 3256 allows an extra night. At 3563 he still doubts how many days he lost.",kind:"warning"},
        {at:[893,309],width:144,title:"What about the years?",text:"At 9281 he counts 28 years and a fraction. His dates give a year less."},
        {at:[793,194],width:243,title:"A name he can give",text:"At line 6939 Crusoe calls the man Friday. At 8349 he says he never recovered his count of days.",kind:"warning"},
      ],
      chronology:{
        basis:"The spacing follows the telling, enlarging the uncertain sleep and Friday’s rescue work. The journal opens by repeating the landing in Chapter III. The two anniversary totals compare his count with arithmetic on the same dates.",
        travel:"The September departures are eight years apart (225–237, 1350–1355). The bower connects two journeys (3795–3805, 4840–4856). After Friday’s rescue work, the ship’s recovery and the road via Pamplona, a voyage begun in 1694 brings Crusoe back (10143–10173).",
        uncertainty:"Crusoe neglects Sunday marks and offers two lengths of sleep. He dates Friday’s rescue by weekday alone. Neither his later trust in his years nor the date he attributes to the ship can restore that weekday.",
        refs:[0,1,2,3,4,5,6,7,8,9],
      },
      scale:{unit:"passage",xLeft:160,xRight:1363,segments:[{id:"account",t0:0,t1:position+1,mode:"linear",weight:1}]},
      axis:{ticks:events.filter((_,i)=>i%5===0).map(e=>({t:e.t,label:e.date,major:true,segment:"account"}))},
      dynamic:{
        defaultProjection:"reading",projections:["reading"],timeUnit:"Passage",bookOrder:[title],
        presets:[
          {id:"all",label:"Whole account",projection:"reading"},
          {id:"post",label:"Check the count",projection:"reading",trackIds:["days","cuts"]},
          {id:"voyages",label:"Work and travel",projection:"reading",trackIds:["work","travel"]},
          {id:"care",label:"Who owes whom?",projection:"reading",trackIds:["power","friday"]},
        ],
      },
    },
    books:book(limits,routes),
  };
}
draw("-timeline",timeline);

function itinerary() {
  const name = "Two visits to the island";
  const panels = [
    {id:"away",refs:[1,2,3],label:"Outward",unit:"step"},
    {id:"island",refs:[3,4],label:"First visit",unit:"step"},
    {id:"road",refs:[5],label:"To Navarre",unit:"step"},
    {id:"snow",refs:[6],label:"Snowbound",unit:"day"},
    {id:"home",refs:[6,7],label:"Homeward",unit:"step"},
    {id:"again",refs:[8],label:"Revisit",unit:"step"},
    {id:"reports",refs:[8],label:"Coda",unit:"step"},
  ];
  const stations = [
    ["york","York"],["hull","Hull"],["yarmouth","Yarmouth"],
    ["london","London"],["guinea","Guinea coast"],
    ["sale","Sallee"],["water","African creek"],
    ["lisbon","Lisbon","Goods, then people"],["cape","Cape Verde?"],["captain","Portuguese ship"],
    ["brazil","Brazil"],["isle","The island","Landing and return"],
    ["ledge","Eastern rocks"],["bay","Northern shore"],
    ["england","England"],["yorkshire","Yorkshire"],
    ["madrid","Madrid"],["pamplona","Pamplona","Snow in the passes"],
    ["pass","The mountains"],["forest","Forest edge"],
    ["toulouse","Toulouse"],["paris","Paris"],
    ["calais","Calais"],["dover","Dover"],
  ].map(([key,name,sublabel],i)=>({id:"at-"+key,name,sublabel,row:i+1}));
  const samples = [], legs = [];
  const travelers = [
    {id:"crusoe",name:"Crusoe",color:blue,note:"The outward journey begins in Chapter I. Friday travels with Crusoe on the way home via Lisbon (9318–9328, 9642–9649)."},
    {id:"goods",name:"English goods",color:red,note:"The widow releases money and a merchant buys goods. Only the goods go from London through Lisbon to Brazil (1214–1228)."},
  ];
  function mark(panelIndex,place,id,label,kind,loc,note,extra={}) {
    const panel = panels[panelIndex], station = stations.find(s=>s.id==="at-"+place);
    // Repeated positions on a row need room for the report or ship marker.
    // Spacing is ordinal. Only the Pamplona panel measures elapsed days.
    const prior = samples.findLast(s=>s.panelId===panel.id);
    const position = prior ? prior.position + (prior.stationId===station.id ? 3 : 1) : 1;
    const sample = {
      id,stationId:station.id,place:station.name,row:station.row,label,kind,
      panelId:panel.id,unit:panel.unit,clock:panel.label,travelerId:"crusoe",
      order:samples.length+1,position,evidence:"primary",books:[title],...cite(loc,note),...extra,
    };
    station.note ||= sample.locator + " · " + note;
    const prev = samples.findLast(s=>s.travelerId===sample.travelerId);
    if (prev) legs.push({
      from:prev.id,to:id,refs:[0],locator:prev.locator+" · "+sample.locator,note,
      ...(sample.travelerId==="goods" && {dashed:true}),
      ...(sample.breakBefore && {uncertain:true}),
    });
    samples.push(sample);
  }
  mark(0,"york","birth","1632","stop","77–90","Crusoe begins in York with his birth and the history of his name.");
  mark(0,"hull","hull","1 Sep 1651","departure","225–237","A chance visit to Hull ends with Crusoe boarding a ship for London without sending word home.");
  mark(0,"yarmouth","walk","On foot","arrival","430–443","After the wreck the survivors walk to Yarmouth. There they receive enough money to travel on to London or return to Hull.");
  mark(0,"london","road","Road","arrival","487–491, 537–548","In London he finds a captain offering to take him on a trading voyage.",{visit:1});
  mark(0,"guinea","trade","Gold","stop","541–553, 560–577","Crusoe learns navigation on a trading voyage along the coast. He gives no single port for the trade.");
  mark(0,"london","widow","£200","departure","567–587","He returns with gold dust and leaves £200 with his late friend’s widow before sailing again.",{visit:2});
  mark(0,"sale","captivity","Enslaved","stop","603–612, 631–640","Captured on the second voyage, Crusoe is enslaved in Sallee. He says about two years pass before he sees a chance of escape.");
  mark(0,"water","water","Water","stop","733–763, 775–793, 835–865","After taking the fishing boat Crusoe steers south with Xury. With less than a pint left they go ashore together. Xury finds water inland, then they find fresh water at low tide in the unnamed creek.");
  mark(0,"cape","cape","Cape?","sighting","1044–1055","After rounding a headland Crusoe thinks the point is Cape Verde and the distant land offshore the Cape Verde Islands. He reports a sighting and no landing.",{evidence:"inferred"});
  mark(0,"captain","xury","Xury sold","stop","755–763, 1057–1067, 1081–1086, 1115–1123","Xury spots the Portuguese sail. Crusoe sells him to the captain who rescues them. Freedom after ten years depends on conversion. The story gives no later news of Xury.");
  mark(0,"brazil","bay","Salvador","arrival","1125–1128, 1280–1285","The voyage to All Saints’ Bay takes about twenty-two days. Crusoe names St Salvador as his port. He puts his time in Brazil at almost four years.");
  mark(0,"london","remit","£100","departure","1214–1228","A merchant invests £100 in English goods. Crusoe has sent instructions by letter.",{travelerId:"goods"});
  mark(0,"lisbon","consignment","Cargo","stop","1225–1228","The English goods reach the Portuguese captain here. Crusoe is in Brazil.",{travelerId:"goods"});
  mark(0,"brazil","delivered","Tools","arrival","1225–1230","The captain brings the goods to Crusoe, including tools he had not thought to order.",{travelerId:"goods"});
  mark(0,"brazil","venture","1659","departure","1303–1314, 1350–1355, 1373–1380, 1386–1413","Crusoe boards a ship on 1 September 1659 to buy enslaved Africans. Two storms intervene. His second storm latitude cannot fix the track of the wreck.");
  mark(1,"isle","landing","30 Sep 1659","arrival","1554–1559, 2150–2167, 2387–2399","Crusoe dates the landing on his post and again at the head of the journal. It is one event. He estimates a latitude but gives no longitude.",{visit:1,breakBefore:true,breakLabel:"Wreck"});
  mark(1,"ledge","current","Year 6","stop","4691–4698, 4730–4741, 4777–4796","Crusoe sets off on 6 November of his sixth year to sail around the island. A ledge forces him out from shore. The current nearly sweeps him away before he finds an eddy that runs back towards land.");
  mark(1,"bay","dock","Inlet","arrival","4795–4809, 4812–4841","After crossing a second eddy he sleeps in a cove. Next morning he coasts about three miles west to an inlet and leaves his canoe there.");
  mark(1,"isle","bower","Bower","stop","4843–4856, 4868–4881","He recognises country near his earlier walk, takes his gun and umbrella and reaches the bower by evening. Poll wakes him there. He has abandoned the attempt to sail the circuit.",{visit:1});
  mark(1,"isle","years","28 years?","report","2150–2167, 9279–9285",departure,{evidence:"disputed"});
  mark(1,"isle","ship","19 Dec 1686","departure","9279–9285","Crusoe says he found the date in the ship’s account. He gives the date and his conflicting total together.");
  mark(2,"england","return","11 Jun 1687","arrival","9279–9285","After the long voyage he reaches England on 11 June and says he has been absent thirty-five years.");
  mark(2,"yorkshire","family","Two sisters","stop","9287–9303","After seeing the widow he goes to Yorkshire. His parents have died. He finds two sisters and two of his brother’s children. The text leaves the location within the county open.");
  mark(2,"lisbon","friday","April · Friday","arrival","9318–9328, 9628–9649","Crusoe himself now reaches Lisbon the following April. Friday is with him. The captain who carried his goods has retired.");
  mark(2,"madrid","court","Mid October","departure","9610–9616, 9630–9636, 9657–9664","After considering a sea passage and a route over the Bay of Biscay, Crusoe chooses the road via Madrid. The party leaves Madrid around mid-October. Reports of snow trouble them as they approach Navarre.");
  mark(3,"pamplona","snow","At least 20 days","dwell","9675–9689","The snow closes the passes. Crusoe says they stay no less than twenty days. The bar measures only that minimum.",{position:0,end:20});
  mark(4,"pamplona","guide","15 November","departure","9709–9718","The guide takes them back about twenty miles along the Madrid road, then turns left to approach the mountains another way.");
  mark(4,"pass","guide-wounded","Wolves","stop","9710–9722, 9730–9748, 9756–9768","The guide crosses two rivers and finds a winding route high enough for a distant view into France. Friday rides up to shoot a wolf attacking him. No individual pass is named.");
  mark(4,"forest","timber","Cover","stop","9818–9829, 9883–9894, 9993–10005, 10024–10054","After Friday’s pursuit of a bear, wolves mass at the entrance to a wood. The travellers take cover behind timber. Later that night they reach an unnamed town where people stand guard.");
  mark(4,"toulouse","change","A new guide","arrival","10056–10062","When the injured guide can go no farther, another leads the party to Toulouse.");
  mark(4,"paris","paris","Paris","stop","10089–10093","Crusoe passes quickly from Toulouse to Paris and on to Calais.");
  mark(4,"calais","calais","To sea again","departure","9631–9635, 10090–10093","Crusoe has chosen the overland route except for this crossing to Dover.");
  mark(4,"dover","dover","14 January","arrival","10090–10093","The day and month of his landing appear without a year.");
  mark(5,"isle","revisit","About 20 days","stop","10134–10149, 10151–10173","On a new voyage begun in 1694 Crusoe revisits the island. He hears the Spaniards’ account and stays about twenty days, dividing land while claiming to own it all.",{visit:2,breakBefore:true,breakLabel:"New voyage"});
  mark(5,"brazil","supply","Supplies sent","stop","10175–10185","From Brazil he sends a ship back to the island with people and supplies. He does not describe sailing back on it.");
  mark(6,"isle","increased","Undated","report","10183–10197","Crusoe says the animals had multiplied by the time he came again. This hints at a further visit, without a date, length of stay or route. He defers the fuller story.",{breakBefore:true,breakLabel:"Report"});
  const limits = "The bar shows the minimum wait at Pamplona (9683–9684). On the island the first stay has conflicting totals and the second is approximate (10165). The last report hints at a further return (10183–10185).";
  return {
    name,note:"English goods reach Lisbon long before Crusoe and Friday. Steps follow the telling, with more room between marks on the same row. " + limits,
    geography:{
      chart:"diagram",archetype:"itinerary",kicker:"Daniel Defoe · Robinson Crusoe",
      sources:bibliography(
        "I–II, lines 77–90, 225–237, 430–443, 541–587 and 603–640 · York to Hull, Yarmouth relief, Guinea trade and captivity in Sallee.",
        "II–III, lines 733–793, 835–865, 1044–1128 and 1214–1230 · Xury’s water search, the headland, the Portuguese captain and the later cargo.",
        "III–V, lines 1350–1355, 1373–1422, 1554–1559, 2150–2167 and 2387–2399 · The 1659 voyage and the repeated landing.",
        "X and XIX, lines 4691–4698, 4730–4741, 4777–4881 and 9279–9285 · Interrupted coastal circuit and ship’s reckoning.",
        "XIX, lines 9284–9303, 9318–9328, 9610–9636 and 9657–9664 · England, Lisbon and the choice of Madrid.",
        "XIX, lines 9675–9689 and 9709–9768 · Minimum wait at Pamplona, retracing the Madrid road and the guide’s wounds.",
        "XX, lines 9818–9894, 9993–10062 and 10089–10093 · Forest, new guide at the unnamed town, Calais and Dover.",
        "XX, lines 10134–10197 · The nephew’s voyage, island allotments, Brazilian supplies and an undated report."
      ),
      subtitle:"His reckoning and the ship’s date",edition:"Gutenberg 521 · Chapters I–XX",
      spec:{
        title:name,work:title,ordinate:"stop-sequence",stations,panels,samples,legs,travelers,
        colophon:"The first stay exceeds 27 years by the dates. Crusoe says 28 years and more.",
        notes:["Lines 9683–9684 · Snow stops them for at least twenty days.","Lines 10165–10185 · About twenty days on the return. A further visit is undated."],
      },
    },
    books:book(limits),
  };
}
draw("-itinerary",itinerary);
