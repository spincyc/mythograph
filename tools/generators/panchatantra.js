// node tools/generators/panchatantra.js [data/panchatantra[-flight]]
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const { ring, round, turned } = require("../kit/shapes");
const { sources: passages } = require("../../data/plates/sacred.json").panchatantra;

const title = "Panchatantra", companion = "panchatantra";
const common = { title, companion, author: "Sanskrit fable tradition", category: "Classical & mythic", preview: [0,0,1400,960] };
// The first three headings share their boundary pages. Cite the passage
// containing each exchange, even when it has outlived the tale in its title.
const headings = {
  weaver: [4, "62–74"], crows: [5, "74–76"], heron: [6, "76–81"],
  carpenter: [7, "141–145"], plovers: [8, "145–147"], turtle: [9, "147–149"],
  fish: [10, "149–153"], sparrow: [11, "153–157"],
};

function board(keys) {
  const sources = keys.map(key => passages[headings[key][0] - 1][1]);
  const spec = [];
  function claim(id, name, key, where, note) {
    const refs = key.split(" ").map(k => keys.indexOf(k));
    const pages = headings[key.split(" ").at(-1)][1];
    return { id, name, locator: "Book I · pp. " + pages + " · " + where, refs, note };
  }
  function text(x, y, text, size, style = "label", tint = "ink") {
    spec.push({ mark: "text", at: [x,y], text, size, style, tint });
  }
  function shape(at, path, tint, weight, more = {}) {
    spec.push({ mark: "shape", at, path, tint, weight, ...more });
  }
  function rule(points, tint = "ink", weight = 1, line = "solid") {
    spec.push({ mark: "rule", points, tint, weight, line });
  }
  function card(box, title, text, source, style = {}) {
    spec.push({ mark: "card", box, title, text, size: 23, weight: 1.7, ...source, ...style });
  }
  function link(from, to, source, style = {}) {
    spec.push({ mark: "link", from, to, arrow: "end", weight: 3, ...source, ...style });
  }
  function finish(id, name, cartouche, subtitle, note, limits) {
    const dir = process.argv[2] || path.join(__dirname, "../../data", id);
    if (process.argv[2] && path.basename(dir) !== id) return;
    const result = writeSheet(dir, {
      ...common, id, name, note, sources, books: [{ title, sources, limits, routes: [] }],
      geography: { chart: "diagram", archetype: "board", cartouche, subtitle, spec },
    });
    console.log(id, result.bytes, "of", result.limit, "bytes");
  }
  return { spec, claim, text, shape, rule, card, link, finish };
}

// Draw each side from the same set of joints. The open pincers flank the eyes.
function crab({shape}, at, scale, source) {
  function draw(path, weight, more) { shape(at, path, "red", weight, { scale, ...more }); }
  for (const flip of [false,true]) {
    for (let i=0; i<4; i++) {
      const x = 82 - i*6, y = -7 + i*11;
      draw(`M30 ${i*7} L${x} ${y} Q${x+9} ${y+4} ${x+13} ${y+23} L${x-2} ${y+6} L30 ${i*7+7} Z`, 1.6, { flip, fill: "red" });
    }
    draw("M28 0 Q62 0 68 -20 C91 -20 99 -46 72 -63 Q80 -49 66 -40 Q49 -46 53 -61 C36 -43 40 -31 56 -22 Q49 -15 24 -14Z", 2.6, { flip, fill: "red" });
    draw("M52 -32 Q58 -24 68 -26 M37 -7 Q53 -7 61 -18 M19 -14 L23 -31", 3.5, { flip });
    draw("M18 -31 C17 -39 29 -39 28 -31 C27 -24 19 -24 18 -31 Z", 2.5, { flip, fill: "gold" });
  }
  draw("M-46 0 Q-34 -27 0 -21 Q34 -27 46 0 L39 18 Q26 37 0 39 Q-26 37 -39 18 Z", 3, { fill:"red", ...source });
  draw("M-36 4 Q-19 -19 0 -13 Q19 -19 36 4 M-30 15 Q0 42 30 15 M-20 0 Q0 11 20 0 M-8 13 H8", 2.2);
}

function chain({spec, shape}, x, y) {
  for (let i=-5;i<=5;i++) {
    const loop = turned(ring(0,0,13,i%2 ? 4 : 8,24),-i*8).map(([u,v]) => [round(u),round(v)]);
    spec.push({ mark:"shape", points:[...loop,loop[0]], at:[x+i*18,y-i*i*1.4], tint:"gold", weight:3.3 });
  }
  shape([x,y], "M0 8 C0 20 22 31 0 42 C-22 31 0 20 0 8Z M0 18 L-5 31 L0 36 L5 31Z", "gold", 2.5, {fill:"gold"});
}

function listeners() {
  const b = board(Object.keys(headings));
  const {spec, claim, text, rule, card, link, finish} = b;
  const blue = { tint: "teal" }, gold = { tint: "gold" };
  const enter = { bend: "elbow", tint: "teal", weight: 3 };
  const rise = { bend: "elbow", tint: "red", weight: 5 };
  for (const [box,tint] of [
    [[55,250,1290,90],"ink"], [[230,357,979,90],"gold"], [[407,464,491,90],"teal"],
    [[202,682,1136,85],"gold"], [[334,786,1004,85],"teal"],
  ]) spec.push({mark:"band",box,tint});

  crab(b,[535,119],0.96);
  chain(b,1224,116);
  text(874,102,"The crab never meets the crow.",36,"title","red");
  text(874,142,"The jackal tells the tale. The crow-hen lays the trap.",22,"caption");

  for (const [x,end,label,tint] of [
    [55,278,"The weaver’s wife · 62–74","ink"], [292,503,"The crow-hen · 74–76","ink"],
    [517,1345,"The heron that liked crab-meat · 76–81","red"],
  ]) {
    text((x+end)/2,222,label,20,"label",tint);
    rule([[x,245],[x,235],[end,235],[end,245]],tint,tint==="red" ? 3 : 1.2);
  }

  card([67,263,213,64],"Cheek doubts Victor","Can he part two friends?",
    claim("cheek","Cheek doubts Victor","weaver","Cheek’s objection",
      "Victor proposes to separate the bull Lively from the lion Rusty. Cheek doubts that Victor has the power. Victor answers in verse about a crow-hen, a chain and a snake."));
  text(700,293,"Victor tells Cheek about the crows",28);
  text(700,321,"Cheek asks, “How was that?”",20,"caption");
  card([243,370,212,64],"The crow asks how","A snake eats the chicks",
    claim("crow","The crow consults a friend","crows","At the second tree",
      "The crow-hen wants to leave the tree. Her husband wants to stay and goes to a jackal for help. When his friend recites a verse about a heron killed by a crab, the crow asks to hear more."),gold);
  text(632,396,"A jackal tells the crow",25);
  text(632,425,"The crow asks, “How was that?”",19,"caption");
  card([421,477,179,64],"A false rescue","The heron offers a pond",
    claim("offer","The heron offers a refuge","heron","The water’s edge",
      "The bird claims to have overheard fishermen. Day after day he flies off with fish that think he will carry them to safety."),blue);
  card([658,477,226,64],"The crab gets home","He brings the heron’s head",
    claim("crab","The crab brings back proof","heron","The rock and the pond",
      "The crab sees heaps of bones below him. He severs the heron’s neck before the bird can drop him. Back at the pond he shows the fish the head of their supposed rescuer."),{tint:"red",weight:3,size:24});
  card([808,370,175,64],"And the snake?","The crow asks again",
    claim("advice","The crow still needs a plan","heron","The crow’s second question",
      "The crab has shown how a predator can come to grief. The crow still wants to know how to kill the snake. His friend suggests leaving a valuable ornament where its owners will find the enemy."),{...gold,weight:2.6});
  card([1025,370,171,64],"A golden chain","The king’s men kill the snake",
    claim("chain","The crow-hen’s bait","heron","The bathing party",
      "The crow-hen sees women bathing, takes a chain from the bank and drops it into the snake’s hole. The king’s men follow her, kill the snake with clubs and recover the gold."),gold);
  card([1123,263,210,64],"Cheek asks again","Victor turns to a rabbit",
    claim("rabbit","Cheek asks for another tale","heron","After the crows find peace",
      "Victor repeats the opening of his verse about brute force, then offers the case of a rabbit and a lion. The question now comes from Cheek, still under the heron heading."));

  link("cheek","crow",claim("crows","Victor’s example","weaver crows","The crows’ tree",
    "Cheek’s question opens the tale. Victor’s crow also has a stronger enemy and asks for help."),enter);
  link("crow","offer",claim("heron","A second jackal speaks","crows heron","Opening of the heron tale",
    "The crow’s friend now tells a story inside Victor’s story. Ryder gives no reason to identify these two jackals."),enter);
  link("offer","crab",claim("bones","What the crab sees","heron","Above the rock",
    "The heron avoids the water. The bones of the missing fish tell the crab what awaits him."),blue);
  link("crab","advice",claim("first-return","Back to the crow","heron","The jackal repeats his verse",
    "The jackal repeats the opening of his verse about the heron. The crow’s next question takes the talk straight back to the snake."),rise);
  link("advice","chain",claim("decoy","From counsel to theft","heron","From the jackal to the pond",
    "The jackal suggests a chain or a necklace. The crow-hen chooses a gold chain."),{...gold,weight:3.4});
  link("chain","rabbit",claim("second-return","Back to Cheek","heron","Victor repeats his verse",
    "After the king’s men kill the snake, Victor returns to his own verse. Cheek is listening again."),rise);

  text(219,501,"A question opens a tale",24,"label","teal");
  text(219,531,"Follow the steps down",19,"caption");
  text(1116,501,"A listener speaks again",24,"label","red");
  text(1116,531,"Follow the steps up",19,"caption");
  rule([[55,588],[1345,588]],"gold",1.4);

  // The second passage cuts away as the sparrow recruits allies. Leave
  // Sprawl’s objection and the loss of the eggs above the embedded tales.
  text(699,631,"Sprawl objects to the comparison",32,"title","red");
  text(699,661,"Constance tells her husband three tales",21,"caption");
  text(175,631,"The plovers",17,"heading");
  text(175,659,"Book I · pp. 141–157",19,"caption");
  text(1207,631,"At the cut",17,"heading");
  text(1207,659,"Two tales remain open",19,"caption");
  card([49,696,123,57],"Lively asks","Victor replies",
    claim("lively","Lively asks Victor","carpenter","The plover verse",
      "Now Victor’s listener is Lively. The bull hears that a little bird took on the ocean and asks how."),{shape:"plain",size:22});
  card([215,693,166,63],"A risky nest","Constance warns Sprawl",
    claim("nest","The plovers disagree","plovers","The nesting place",
      "Constance fears the tide will reach their eggs. Sprawl trusts their old home on the shore. She offers the example of a turtle who disregards a warning."),gold);
  card([346,797,175,63],"The turtle falls","Speech costs his grip",
    claim("turtle","Shell-Neck lets go","turtle","The flight over the city",
      "Two ganders carry Shell-Neck on a stick he holds in his teeth. When he opens his mouth to ask about the commotion below, he falls."),blue);
  card([490,693,176,63],"Sprawl asks","Constance has more",
    claim("again","Sprawl asks about the fish","turtle","After the fall",
      "Constance finishes the turtle’s story and offers another verse. Sprawl’s question sends her into a fresh example."),gold);
  card([613,797,184,63],"Three fish","Only two survive",
    claim("fish","Three answers to danger","fish","The fishermen’s net",
      "Forethought gets away early. Readywit plays dead in the net and escapes from the bank. Fatalist dies."),blue);
  card([761,693,184,63],"Sprawl objects","Why liken him to Fatalist?",
    claim("objection","Sprawl rejects the likeness","fish","The plover’s reply",
      "Sprawl objects to the comparison with Fatalist. His objection belongs to the dispute at the shore, even though it appears under the heading of the fish tale."),{...gold,weight:2.6});
  card([993,693,205,63],"The eggs are gone","The ocean has taken them",
    claim("eggs","The ocean takes the eggs","fish","While the plovers forage",
      "The ocean has heard them talking. A wave takes the eggs while the plovers are away. Sprawl boasts that he will empty the ocean with his bill. Constance urges him to seek allies."),gold);
  card([1081,797,205,63],"The sparrow","She gathers allies",
    claim("sparrow","The sparrow finds help","sparrow","The woodpecker and the gnat",
      "An elephant has smashed the sparrow’s eggs. A woodpecker enlists a gnat. This reading stops as the friends gather, before Constance finishes her third example."),blue);
  function step(style, x, end) {
    return { ...style, via: [[x,777],[end,777]] };
  }
  link("lively","nest",claim("shore","Victor takes Lively to the shore","carpenter plovers","Opening of the plover tale",
    "Within the tale Victor tells Lively, Constance becomes a storyteller in turn."),gold);
  link("nest","turtle",claim("warning","A warning about speech","plovers turtle","The turtle’s plan",
    "Constance gives Sprawl the case of the turtle carried through the air."),step(enter,298,394));
  link("turtle","again",claim("back-to-shore","Back to the plovers","turtle","Constance continues",
    "The tale of the turtle ends. The same listener is ready for a second story."),step(rise,474,542));
  link("again","fish",claim("second-story","A second example","turtle fish","The three fish",
    "Constance’s second warning concerns the cost of doing nothing."),step(enter,616,669));
  link("fish","objection",claim("comparison","Back to Sprawl","fish","After the three fates",
    "Sprawl hears a judgement on himself in the fate of the third fish."),step(rise,743,853));
  link("objection","eggs",claim("tide","The risk at the shore","fish","The next day",
    "Constance lays her eggs and the ocean reaches for them."),gold);
  link("eggs","sparrow",claim("third-story","A third example","fish sparrow","The sparrow’s loss",
    "The sparrow too has lost eggs to a mighty enemy. Constance now wants Sprawl to gather help."),enter);
  for (const y of [724,828]) rule([[y===724 ? 1214 : 1296,y],[1349,y]],"ink",2.2,"dotted");
  text(707,909,"The sparrow is still gathering help when we leave the plovers.",22,"caption");

  finish(companion,"Two listeners return",[230,114],"Book I · Arthur W. Ryder, 1925",
    "Read left to right. Each step down opens a tale. Each heavy step up brings back a listener. Follow the heron heading across the first passage. It stays in place as we return to the crow and then to Cheek. Below, Sprawl talks back after the fish tale. Dots mark the two stories still open when we stop.",
    "These are two passages from Arthur W. Ryder’s 1925 translation of the Purnabhadra recension. The bands follow voices. Their lengths give no measure of time. Headings are shortened and page spans follow the linked sections. The second passage stops during the sparrow’s search for allies. Ryder continues beyond that point.");
}
listeners();

// A flying heron with folded neck, trailing legs and two fans of primaries.
function heron({shape}, at, source) {
  function draw(path, weight, more) { shape(at,path,"teal",weight,more); }
  draw("M-8 -40 C-95 -114 -66 -184 -239 -228 Q-218 -205 -204 -197 L-218 -194 Q-198 -161 -179 -158 L-191 -155 Q-184 -128 -133 -104 L-142 -98 Q-137 -49 -90 -33 Z",2,{fill:"teal"});
  draw("M-70 -48 Q-161 -134 -204 -197 M-100 -54 Q-156 -126 -179 -158 M-123 -70 L-133 -104",1.5);
  for (const dy of [0,21]) {
    shape([at[0],at[1]+dy],"M-78 -9 L-275 18 M-262 16 L-292 12 M-262 16 L-302 27 M-262 16 L-284 36","gold",3);
  }
  draw("M-209 -16 Q-165 -34 -106 -48 C-34 -72 39 -32 75 -39 C103 -43 88 -59 95 -90 Q99 -139 149 -144 Q189 -151 212 -120 L215 -102 Q198 -92 169 -104 Q149 -113 152 -87 C184 12 122 53 30 35 Q-35 40 -107 -5 L-157 6 L-147 -12 L-178 -5 L-169 -20 Z",3.5,{fill:"paper", ...source});
  draw("M-112 -10 Q-21 -1 7 22 Q49 28 94 18 C181 -2 85 -120 153 -119 M93 -9 Q112 -5 130 -18 M78 3 Q116 9 135 -11",2.1);
  draw("M134 -131 Q109 -168 54 -153 Q77 -154 104 -143 L64 -141 L107 -130 L72 -123 L134 -117",2.4,{fill:"teal"});
  shape(at,"M208 -122 L318 -102 L211 -100 L196 -112 Z M199 -112 L303 -104","gold",2.6,{fill:"gold"});
  draw("M130 -125 Q159 -151 207 -118 Q167 -124 145 -115 Z",2.8,{fill:"teal"});
  shape(at,"M168 -122 C168 -139 190 -139 190 -122 C190 -109 168 -109 168 -122 Z","ink",2,{fill:"gold"});
  shape(at,"M179 -128 V-117","ink",7);
  // Each feather starts on the leading edge and bends back towards the tail.
  draw("M62 -35 C14 -44 -6 -182 -110 -194 Q-221 -204 -299 -156 Q-270 -151 -198 -168 Q-278 -146 -291 -125 Q-269 -119 -193 -142 Q-270 -106 -270 -96 Q-236 -93 -175 -119 Q-236 -92 -240 -78 Q-222 -69 -158 -92 Q-213 -71 -208 -56 Q-186 -54 -126 -72 Q-165 -48 -153 -41 Q-130 -40 -98 -54 Q-115 -25 -82 -32 Q-74 -12 -49 -21 Q-37 -6 -12 -15 Q4 1 30 -13 Q53 -5 62 -35Z",3,{fill:"teal"});
  draw("M-205 -167 Q-81 -177 -13 -75 M-195 -143 Q-81 -138 -15 -61 M-174 -119 Q-79 -110 -20 -47 M-155 -92 Q-85 -90 -32 -38 M-131 -74 Q-68 -69 -48 -44",1.9);
  for (let i=0;i<6;i++) {
    shape([at[0]-90+i*18,at[1]-152+i*20],"M-19 -9 Q-4 -8 5 4 Q-9 6 -19 -9 Z","teal",1.5,{fill:"paper"});
  }
}

function fish({shape}, at, scale, skeleton, flip=false) {
  const ink = skeleton ? "ink" : "teal";
  const draw = (path, weight, more) => shape(at,path,ink,weight,{scale,flip,...more});
  if (skeleton) {
    draw("M-43 0 L18 0 M-37 0 L-52 -13 L-52 13 Z M19 -13 Q37 -12 44 0 Q33 16 18 14 Q6 0 19 -13Z",2.5,{fill:"paper"});
    draw("M-28 0 L-32 -9 M-28 0 L-32 9 M-19 0 L-24 -13 M-19 0 L-24 12 M-10 0 L-15 -15 M-10 0 L-15 14 M0 0 L-6 -15 M0 0 L-6 15 M10 0 L4 -13 M10 0 L4 13",2.2);
  } else {
    draw("M-31 0 Q-2 -30 44 0 Q12 28 -31 0 L-51 15 L-45 0 L-51 -16 Z",2.3,{fill:"paper"});
    draw("M18 -11 Q9 0 18 12 M-15 -9 Q-4 -7 -16 -2 M-4 -12 Q6 -5 -4 -1 M-8 0 Q2 7 -8 12 M-19 0 Q-12 5 -20 7",1.6);
  }
  draw("M28 -5 V0",4);
}
function flight() {
  const b = board(["heron"]);
  const {shape, text, card, link, claim, finish} = b;
  const scene = (id,name,where,note) => claim(id,name,"heron",where,note);
  heron(b,[717,302],scene("bird","The hungry heron","The hungry bird",
    "Age has made the heron look for an easier way to catch his dinner. By ignoring fish within reach he prompts the crab to ask what is wrong."));
  shape([211,325],"M-159 0 C-159 -94 74 -90 132 -45 L182 -69 L149 -18 C180 83 -154 110 -159 0Z","teal",2,{fill:"paper",line:"dashed"});
  card([75,284,256,78],"A bottomless pond","The heron promises safe passage",
    scene("promise","A refuge in the heron’s telling","The offer of rescue",
      "The heron says he has heard fishermen planning to cast their net. He offers to take the frightened creatures to a second pond. Nobody reaches it."),{shape:"plain",size:28});
  text(209,432,"What the fish hear",19,"caption","teal");

  text(1172,85,"The last passenger",25,"label","red");
  text(1172,119,"The crab asks for a lift",20,"caption");
  crab(b,[1170,214],1.26,scene("passenger","The crab takes his turn","The last flight",
    "The heron is tired of fish. He takes the crab up into the air, but flies past the water and heads for a sun-baked slab."));
  text(1195,374,"From the air",19,"heading");
  text(1195,409,"He spots fish bones",25);

  const pond = [220,642], rock = [1164,640];
  shape(pond,"M-153 0 C-153 -96 143 -109 146 -8 C166 85 -153 92 -153 0 Z","teal",2.4,{
    fill:"teal", ...scene("pond","The original pond","The pond’s edge",
      "The fish and the crab live together here. The bird’s warning makes the fish beg to be the first to leave.")});
  shape(pond,"M-144 -63 Q-96 -97 -32 -92 M-131 55 Q-42 93 66 73 M86 67 Q136 61 169 20 M-161 16 Q-170 -10 -149 -36","teal",1.5);
  for (const [dx,dy,k,flip] of [[-54,-20,1,true],[56,-33,0.72,false],[53,12,0.92,true],[-52,25,0.74,false]]) {
    fish(b,[pond[0]+dx,pond[1]+dy],k,false,flip);
  }
  text(218,526,"The old pond",27,"label","teal");

  shape(rock,"M-133 13 L-96 -38 L-66 -72 L80 -78 L121 -33 L150 26 L102 50 L-54 54 L-123 33 Z M-133 13 L-34 33 L150 26 M-34 33 L-54 54","gold",2.7,{
    fill:"gold", ...scene("rock","The rock where the fish die","The slab of stone",
      "Instead of carrying the fish to water the heron drops them on a nearby rock and eats them. The heaps of skeletons are visible from above.")});
  for (const [dx,dy,k,flip] of [[26,-73,0.85,false],[-30,-49,1.1,true],[59,-32,0.87,false],[-61,-10,0.88,false],[15,7,0.82,true]]) {
    fish(b,[rock[0]+dx,rock[1]+dy],k,true,flip);
  }
  text(1190,529,"A sun-baked rock",27,"label","gold");
  link("pond","rock",scene("flights","The heron’s repeated trips","Day after day",
    "The heron keeps the fish at the pond in good faith with fresh inventions. The double stroke stands for the trips he makes day after day. Ryder gives no total."),{
    bend:"arc",via:[[690,546]],line:"double",weight:2.6,tint:"teal",label:"He carries fish here day after day",size:25});
  link("pond","passenger",scene("lift","The crab’s flight","Above the water",
    "The crab faces death too. He begs for the same help the fish received and the bird picks him up."),{
    bend:"arc",via:[[390,463],[730,413],[977,368]],tint:"red",weight:3,label:"One more flight",size:23});
  link("passenger","rock",scene("sight","The view from above","Before the descent",
    "When the crab asks where the pond is, the heron points out the rock. Looking down, the crab understands why the fish have vanished. This line follows his gaze."),{
    bend:"elbow",via:[[1170,335],[1045,335],[1045,554],[1112,554]],tint:"ink",line:"dotted",weight:2});
  card([1022,758,285,80],"The crab strikes","His claws sever the heron’s neck",
    scene("strike","The crab acts before the drop","The heron’s neck",
      "The crab decides he must act before he hits the rock. He grips the bird’s neck with his claws and cuts off the head."),{size:27,tint:"red",weight:3});
  link("passenger","strike",scene("grip","Still in the air","The crab’s decision",
    "The bird has revealed its plan. The crab takes hold before the heron can release him."),{
    bend:"elbow",via:[[1350,217],[1350,798]],tint:"red",weight:4.3});
  link("strike","pond",scene("return","Back to the same pond","The fish ask why he has returned",
    "The crab drags the neck back to the original pond. The fish see the head of the supposed rescuer and learn what he did. The crab has had to make his own way home."),{
    bend:"arc",via:[[700,869]],tint:"red",weight:5,label:"He drags the head home",size:27});
  text(699,661,"No fish come back.",39,"title","teal");
  text(699,703,"The crab brings proof of what happened.",24,"caption");
  text(222,847,"At the same pond",17,"heading");
  text(222,881,"The fish ask why he came back",19,"caption");
  finish(companion+"-flight","The heron’s passengers",[224,120],"Book I · pp. 76–81 · Ryder, 1925",
    "Read the promise in the bubble, then follow the double line to the rock. The dotted arrow follows the crab’s gaze. He sees the bones while still aloft and acts before the heron can drop him. A single heavy line brings him back to his own pond.",
    "A schematic reading of the heron tale in Ryder’s translation of the Purnabhadra recension. The curves show where the bird takes his passengers and what the crab sees. The text gives neither bearings nor a count of flights. The second pond exists only in the offer.");
}
flight();
