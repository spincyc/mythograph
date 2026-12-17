// node tools/generators/hindoo-tales.js [data/hindoo-tales[-testimony]]
// Locators count lines in the plain PG 11738 text (28 October 2024).
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { writeSheet } = require("../kit/write");
const { shape, box, ring, ribbon, smooth, group, place, times, line, arc } = K;
const id = "hindoo-tales";
const testimony = id + "-testimony";
const title = "Hindoo Tales, or The Adventures of Ten Princes";
const sources = ["https://www.gutenberg.org/cache/epub/11738/pg11738.txt"];
const common = { title, author: "Daṇḍin", category: "Classical & mythic", companion: id, sources, preview: [0, 0, 1400, 960] };
const limits = "P. W. Jacob’s free translation of 1873 abridges the tales (preface, L59–75). Line numbers count the plain text of Project Gutenberg 11738. Mânasâra consents to a show. The narrator never gives him knowledge of the marriage.";
const book = routes => ({ title, sources, limits, routes });
const cite = span => ({
  refs: [0],
  locator: (parseInt(span, 10) < 1404 ? "Marriage of Avantisundari" : "Further Adventures of Râjavâhana") + " · L" + span,
});

// A theatre of three scenes. A new painted frame signals a change of time.
// The plume eyes repeat the shape around the bride. The other two scenes
// reuse her dress and his for the reader who can recognise both at once.
const ink = "#273b49", jade = "#327469", gold = "#e0a849", rose = "#b53748";
const blue = "#355884", cream = "#f8eac9", ochre = "#ab6445";
const panel = (x, y, w, h, tint, kind = "interior") => shape(box(x, y, w, h), kind, tint);
const disc = (x, y, rx, ry, tint, kind = "interior") => shape(ring(x, y, rx, ry, 18), kind, tint);
const band = (pts, a, b, tint, kind = "interior") => shape(ribbon(smooth(pts), a, b), kind, tint);
function actor(x, floor, scale, tint, pose, hat, flip = false, dress = "robe") {
  const figure = F.person(x, floor, { scale, tint, pose, hat, flip, dress, skin: "#bc7853", hair: "#342735" });
  // Keep the direction of the glance legible even on the small plate.
  const [hx, hy] = F.POSES[pose].head || [0.5,-92];
  const trim = [disc(hx+3.4, hy-1, 1, 1, ink, "roof")];
  if (scale > 10) {
    trim.push(disc(hx-3,hy+4,1.3,1.8,gold,"metal"));
    const width = dress === "gown" ? 22 : 12;
    trim.push(panel(-width,-6,width*2,2,gold,"metal"),
      panel(-7,-60,14,2,gold,"metal"),
      shape([[0,-60],[-2,-56],[0,-52],[2,-56]],"metal",gold),
      band([[-8,-78],[-1,-74],[6,-78]],1.5,1.5,gold,"metal"));
  }
  return [figure, place(group(trim), x, floor, { scale:scale*0.16, flip })];
}
const princess = (x, floor, scale, pose, flip = false) => actor(x, floor, scale, rose, pose, "bun", flip, "gown");
const prince = (x, floor, scale, pose, flip = true) => actor(x, floor, scale, blue, pose, "turban", flip);
function surround(x, y, w, h, tint) {
  return [panel(x, y, w, h, ink, "roof"), panel(x+4, y+4, w-8, h-8, gold, "metal"),
    panel(x+9, y+9, w-18, h-18, tint, "cutaway")];
}
function eye(x, y, scale, turn) {
  const petal = [[0, 0], [-28, -69], [-33, -123], [0, -162], [33, -123], [28, -69]];
  return place(group(shape(smooth(petal, 14, true), "roof", jade),
    disc(0, -106, 23, 34, gold, "metal"), disc(0, -106, 18, 25, "#81beb0", "glass"),
    disc(0, -100, 12, 17, ink, "roof"), disc(-4, -107, 4, 5, cream),
    shape([[0, -7], [-2, -67], [0, -88], [2, -67]], "metal", gold)), x, y, { scale, turn });
}
const floor = 506, king = 308, bride = 694, priest = 821, groom = 948;
const scale = 12, gaze = floor - scale * 0.16 * 92;
function court() {
  const bays = [[54, 150], [204, 208], [412, 682], [1094, 252]];
  return [
    surround(32, 107, 1336, 487, ochre),
    bays.map(([x,w], i) => [K.arch(x, 125, w, floor-125, { style:"vault", tint:gold, kind:"metal" }),
      K.arch(x+7, 134, w-14, floor-134, { style:"vault", tint:[ink, "#eacb8f", cream, "#eacb8f"][i] })]),
    [54, 204, 412, 1094, 1346].map(x => [
      K.column(x, 166, 22, floor-166, "#f0ce90"),
      panel(x-3, 190, 6, floor-210, ochre, "metal"),
      [182, 474].map(y => panel(x-17, y, 34, 8, gold, "metal")),
    ]),
    // L1361–66 gives the peacock tails to the earlier diversion. Here
    // they make a border around the later ceremony, outside its action.
    times(9, i => eye(priest, 423, 1.7, (i-4)*17)),
    [205,197].map((w,i) => shape([[priest-w,floor], ...arc(priest, 426, w, 162-8*i, 180,360,25),
      [priest+w,floor]], i ? "interior" : "metal", i ? cream : gold)),
    panel(41, floor, 1318, 79, cream),
    panel(41, floor, 1318, 11, ink, "roof"),
    // Only the sight of the princess is certain. The cone is a reading aid.
    shape([[king+13,gaze], [bride,gaze-55], [bride,gaze+55]], "glass", "#ffe18a"),
    disc(bride, gaze, 54, 55, gold, "metal"), disc(bride, gaze, 46, 47, "#fff2c5"),
    line([[king+18,gaze],[bride-18,gaze]], 1.8, "wall"),
    actor(125, floor, scale, "#9d8b74", "stand", "turban"),
    actor(king, floor, scale, "#722f4c", "hold", "crown"),
    princess(bride, floor, scale, "reach"),
    actor(priest, floor, scale, "#cb743a", "spread", "bun"),
    prince(groom, floor, scale, "reach"),
    actor(1282, floor, scale, "#82707e", "stand", "turban", true),
    actor(1175, floor, scale, jade, "hold", "long", true, "gown"),

  ];
}

const lowerY = 653, lowerFloor = 858;
function lotus(x, y, size) {
  const petal = shape([[0,0],[-5,-10],[0,-19],[5,-10]], "interior", "#e78b83");
  return place(group(disc(0, 0, 22, 4, jade), [-60,-30,0,30,60].map(turn => place(petal,0,0,{turn}))), x, y, {scale:size});
}
function waterBird(x, y, flip) {
  return place(group(disc(0,0,23,8,cream),
    band([[10,0],[18,-10],[15,-22],[20,-29],[26,-27]],6,4,cream),
    shape([[23,-31],[35,-27],[23,-26]],"metal",gold)), x, y, {flip});
}
function blossom(x,y) {
  return [times(5, i => place(disc(0,-5,3,5,"#ef9791"),x,y,{turn:i*72})), disc(x,y,3,3,gold,"metal")];
}
function garden() {
  const s = 5.9;
  return [
    surround(32, lowerY, 650, 275, "#f6e8c0"),
    // South wind from Malaya. The flowering tree in Avanti is unnamed.
    shape(K.arrow([[636,748],[546,722],[491,688],[441,689]], {tail:1, neck:5, head:12, length:16}), "glass", "#83b0a7"),
    K.water(46, 828, 274, 29, {tint:"#74a69b"}),
    [[75,849,1.2],[116,837,0.8],[212,850,1],[290,847,1.1]].map(p=>lotus(...p)),
    waterBird(158,838,false), waterBird(253,837,true),
    band([[333,858],[306,793],[313,741],[279,711],[188,687]],28,3,ochre),
    band([[306,789],[276,759],[215,747],[150,719],[82,732]],16,1,ochre),
    band([[311,746],[335,720],[392,713],[455,690]],14,2,ochre),
    [[85,731],[122,715],[174,731],[206,743],[230,691],[270,700],[290,723],[340,717],[382,715],[432,699]].map(([x,y],i) => [
      place(disc(0,0,16,6,jade),x+12,y-8,{turn:i%2?35:-35}), blossom(x,y)]),
    [132,208,377].map((x,i)=>[disc(x,686+i*5,4,2,gold),disc(x,682+i*5,3,2,cream)]),
    [90,163,239].map((x,i)=>F.bird(x,762+i*6,{scale:2.4,flip:i===1})),
    actor(367, lowerFloor, s, jade, "stand", "long", false, "gown"),
    princess(431, lowerFloor, s, "kneel"), prince(561, lowerFloor, s, "stand"),
    actor(621, lowerFloor, s, "#9d7958", "stand", "bun", true),
    panel(41, lowerFloor, 632, 7, gold, "metal"),
  ];
}
function chamber() {
  const s = 6.6;
  return [
    surround(718, lowerY, 650, 275, "#e9d3bd"),
    K.arch(752, 677, 187, lowerFloor-677, {tint:ink,kind:"roof",style:"vault"}),
    [752,939].map((x,i) => place(group(
      shape([[0,0],[0,-120],[35,-100],[35,-14]],"masonry",ochre),
      disc(25,-58,3,3,gold,"metal")), x,lowerFloor,{flip:i===1})),
    actor(802,lowerFloor,s,"#6a7e80","walk","turban"),
    actor(878,lowerFloor,s,"#488376","point","turban"),
    actor(1011,lowerFloor,s,"#ac8652","run","long",false,"gown"),
    princess(1095,lowerFloor,s,"spread"),
    F.bed(1230,lowerFloor,{scale:s, blanket:blue, sleeper:true,flip:true}),
    times(7, i=>disc(1150+i*4,800+Math.sin(i/6*Math.PI)*12,3,4,"#e7f1f4","metal")),
    // The dream and the chain are different things.
    disc(1243,705,66,34,cream,"glass"), waterBird(1240,721,true),
    [6,3].map((r,i)=>disc(1288+11*i,740+10*i,r,r,cream,"glass")),
    [12,21,30].map(r=>line(arc(1095,759,r,r,198,248,6),1.5)),
    panel(727, lowerFloor, 632, 7, gold, "metal"),
  ];
}

const spots = {
  "Palace door": [125,523], "Mânasâra": [king,523], "Avantisundari": [bride,523],
  "Vidyeswara": [priest,523], "Râjavâhana": [groom,523], "The players": [1223,523],
  "The great tree": [432,873], "The prince in Avanti": [594,873],
  "Open doors": [842,873], "Her apartments": [1060,873], "The prince’s bed": [1230,873],
};
const caption = (x,y,size,kind = "chamber") => ({at:[x,y],size,kind});
const places = {
  settlements: Object.fromEntries(Object.entries(spots)
    .map(([name,at]) => [name,{ at, offset:[0,24], major:true }])),
  titles: {
    "The king watches his daughter marry": caption(700,54,27,"polity"),
    "He has agreed to a play": caption(700,87,21),
    "In plain sight": caption(500,281,17),
    "A supposed actress": caption(500,389,16,"warning"),
    "A show for the king": caption(302,572,15),
    "Vidyeswara performs the marriage rites": caption(819,572,15),
    "The princess joins them": caption(1224,572,15),
    "At court  ·  L1354–1387": caption(464,552,15),
    "Before  ·  Glances in the garden": caption(354,631,20,"polity"),
    "After  ·  Cries behind open doors": caption(1045,631,20,"polity"),
    "Lotus pools": caption(164,899,16),
  },
  details: {
    "Peacock eyes": { at:[821,185], offset:[0,-29], minZoom:1.75 },
    "Sandal scent from Malaya": { at:[482,703], offset:[0,25], minZoom:1.7 },
    "A swan in his dream": { at:[1243,713], offset:[0,-25], minZoom:2 },
    "The silver chain": { at:[1164,812], offset:[0,27], minZoom:2 },
  },
};

function route(name, key, note, entries) {
  const visits = entries.map(([part, place, label, span, note, item]) => ({
    id: key + "/" + part, place, label, ...cite(span), note,
    links: [{label:"Who knows what?",hash:"#"+testimony+"?item="+item}],
  }));
  return { name, major:true, refs:[0], note, stops:visits.map(v=>v.place), visits };
}
const routes = [
  route("Avantisundari", "bride", "At the spring festival the princess sees a stranger. Before the court, she becomes the stranger in her own father’s eyes.", [
    ["garden","The great tree","A concealed name","1133–1184","The princess sits under a tree with her women. She keeps stealing looks at the young man. Bâlachandrika introduces him without his name or rank.","glance"],
    ["entrance","The players","An unnoticed entrance","1378–1379","Avantisundari slips out and takes her place among Vidyeswara’s people.","entrance"],
    ["wedding","Avantisundari","The supposed actress","1378–1387","Her father watches her marry Râjavâhana. The other spectators admire how closely the supposed actress resembles the princess.","sight"],
    ["retreat","Her apartments","The secret kept","1389–1396","The pair slip away together. Her attendants keep the secret while the prince tells his bride about his adventures.","silence"],
  ]),
  route("Vidyeswara", "conjurer", "The conjurer tells the prince to expect a wedding and the king to expect actors. As a brahman, he can conduct the rites himself.", [
    ["arrival","Palace door","The announcement","1354–1359","Vidyeswara arrives with his followers and asks the doorkeeper to announce him. Mânasâra orders his admission.","admission"],
    ["proposal","Mânasâra","The king agrees","1361–1376","A band plays and peacock tails wave. After two spectacles, Vidyeswara proposes a play and offers to sharpen the king’s vision with ointment.","assent"],
    ["rites","Vidyeswara","A real wedding","1378–1387","Under cover of the performance, the brahman completes the marriage rites. Mânasâra rewards him for the show.","rites"],
  ]),
  route("Râjavâhana", "prince", "In the garden he approaches at a sign from Bâlachandrika. He later stands ready to play the very part he wants in life.", [
    ["festival","The prince in Avanti","A gesture","1152–1165","Pushpodbhava accompanies him. Bâlachandrika beckons him close to the princess.","glance"],
    ["wedding","Râjavâhana","The bridegroom","1378–1385","The king has been told a player will take the part of a prince. Râjavâhana himself stands ready.","rites"],
    ["retreat","Her apartments","The hidden husband","1389–1396","The commotion after the performance lets husband and wife leave unseen.","silence"],
    ["chain","The prince’s bed","The silver chain","1413–1423","One night he dreams of a swan bound with lotus fibre. He wakes with his own feet bound in silver.","alarm"],
  ]),
  route("Palace guards", "guards", "The women who guarded the couple’s secret leave the doors open in their fright. Now the guards can see the prince.", [
    ["door","Open doors","The alarm","1417–1423","The princess screams. Her attendants rush in and add their own cries. The guards outside hear the noise.","alarm"],
    ["discovery","The prince’s bed","The discovery","1422–1427","The guards enter, see the prince and report him to Chandavarma. His bearing checks their impulse to seize him.","discovery"],
  ]),
];
const passages = routes.flatMap(({stops}) => stops.slice(1).map((to,i) => {
  const from = stops[i], [x,y] = spots[from], [end,dy] = spots[to];
  const leg = {from,to,directed:true};
  if (y !== dy) return { ...leg, break: y > dy
    ? "Marriage of Avantisundari, L1341–1380. The story moves from the garden to court without tracing the way."
    : "Marriage of Avantisundari, L1389–1392. The couple slip away unseen. The way to her rooms is left undescribed." };
  return { ...leg, via:[[x,y-14], [end,y-14]], mode:"land" };
}));
const stage = {
  ...common, id, name:"The supposed actress", geography:{ chart:"elevation", horizon:958, allEstimated:true },
  note:"The king looks along the gold wedge at his daughter. Peacock tails from the opening act fan out behind the later wedding (L1361–1387). Below, the garden comes earlier and the alarm later. The frames are scenes at different scales. The architecture, costumes, colours, positions and sight line are imagined. The south wind brings sandal scent from Malaya to Avanti (L1133–1141).",
  scene:group(court(), garden(), chamber()), places, passages, books:[book(routes)],
};

// The public promise and the private directions never share a channel.
// In particular the text does not narrate delivery to the princess.
const channels = [
  ["introduction","Rank withheld","glances","The young brahman","garden talk","1171–1184","Avantisundari wonders who he is. Her friend avoids naming him in public."],
  ["directions","A wedding promised","message","Private directions","spoken instructions","1341–1352","Vidyeswara promises marriage before the king and asks that a trusted woman tell the princess her part."],
  ["proposal","A play proposed","offer","Actors and ointment","speech at court","1354–1376","Mânasâra admits the conjurer. The proposed finale is a mock wedding, with ointment to sharpen his sight."],
  ["bride","A daughter seen","performance","The wedding","sight of the bride","1378–1387","The wedding takes place in full view. The spectators take the real bride for an actress."],
  ["secret","A husband hidden","rooms","The couple’s retreat","secrecy","1389–1396","The attendants protect the prince from discovery in the princess’s rooms."],
  ["clamour","A husband found","cries","The open doors","sound and sight","1413–1427","The scream brings the women. Their cries bring the guards, who enter and see the prince."],
];
const propositions = channels.map(([key,label,,,,span,summary])=>({
  id:"about-"+key, key, label, ...cite(span), summary:summary+" "+cite(span).locator, evidence:"primary",
}));
const carriers = channels.map(([contentKey,,id,label,medium,span,note])=>({ id,contentKey,label,medium,...cite(span),note,evidence:"primary" }));
const witnesses = [
  ["princess","Avantisundari","1171–1184","She sees the young man but still wonders who he is."],
  ["friend","Bâlachandrika","1178–1184","She sees the attraction and keeps his rank secret."],
  ["groom","Râjavâhana","1341–1352","The prince passes on the directions he has received."],
  ["conjurer","Vidyeswara","1341–1346","He first promises the prince a marriage in the king’s presence."],
  ["father","Mânasâra","1368–1387","He hears the proposal and sees his daughter without suspecting her identity."],
  ["audience","Spectators","1382–1385","They take the likeness as a measure of the conjurer’s skill."],
  ["women","Attendants","1389–1392","They help the princess keep her husband hidden."],
  ["guards","Guards","1420–1427","Hearing a clamour, the guards enter, see the prince and inform the regent."],
].map(([id,name,span,note])=>({ id,name,...cite(span),note:note+" "+cite(span).locator }));
const actions = [
  ["glance","glances","princess","receive","1171–1176","Avantisundari catches sight of the young man and wonders who he is."],
  ["rank","glances","friend","report","1178–1184","Bâlachandrika introduces a learned brahman without naming the prince."],
  ["promise","message","conjurer","compose","1341–1346","Vidyeswara promises a wedding before the king and explains how to brief the princess."],
  ["confided","message","groom","receive","1348–1352","Râjavâhana receives the conjurer’s directions."],
  ["instruction","message","groom","dispatch","1348–1352","The prince gives Bâlachandrika the directions and a message for Avantisundari."],
  ["messenger","message","friend","receive","1348–1352","Bâlachandrika receives the instructions when she comes back that evening."],
  ["delivery","message","princess","receive","1348–1352, 1378–1379","The princess later joins the players. We can only suppose the message reached her.","inferred"],
  ["admission","offer","father","act","1354–1359","Mânasâra admits the conjurer for a performance."],
  ["assent","offer","father","hear","1368–1376","He agrees to a theatrical wedding and the offer of ointment for his eyes."],
  ["entrance","performance","princess","act","1378–1379","Avantisundari slips unnoticed among the players."],
  ["rites","performance","conjurer","act","1379–1383","Vidyeswara conducts the marriage rites for Avantisundari and Râjavâhana."],
  ["sight","performance","father","act","1381–1384","Mânasâra sees his own daughter without recognising her."],
  ["likeness","performance","audience","receive","1383–1385","The spectators admire the resemblance between the supposed actress and the princess."],
  ["silence","rooms","women","act","1389–1392","The attendants keep the marriage secret while the couple stay in her rooms."],
  ["alarm","cries","women","hear","1417–1422","Her attendants hear her scream at the sight of the chain and leave the doors open."],
  ["discovery","cries","guards","hear","1422–1423","The guards hear the commotion, enter and see the prince."],
  ["report","cries","guards","report","1425–1427","The guards inform the regent, who comes at once."],
].map(([id,carrier,who,kind,span,claim,evidence="primary"],i)=>({
  id, order:i+1, actor:witnesses.find(w=>w.id===who).name, carrier, kind, claim, evidence, ...cite(span),
}));
const attributions = [
  ["received","Did she get word?","message","inferred","1348–1352","The messenger gets the directions. Her delivery to the princess goes untold."],
  ["permission","What the king allows","offer","attested","1368–1376","He expects two actors. He consents to a performance."],
  ["recognition","A father’s mistake","performance","attested","1381–1385","He sees his daughter and fails to recognise her."],
  ["consent","Leave to marry","performance","excluded","1378–1387","His assent gives no leave for a real marriage."],
].map(([id,label,carrier,status,span,note])=>({id,label,carrier,status,note,refs:[0],locator:"L"+span}));
const dynamic = {
  defaultMode:"all",
  modes:[{id:"all",label:"All accounts"},{id:"firsthand-only",label:"Acts and reports"},{id:"disputed-highlight",label:"Gaps"}],
  scrubber:{
    kind:"stage",label:"Revelations",min:0,max:actions.length-1,step:1,playable:true,nullable:true,nullLabel:"All scenes",
    stops:actions.map(({id,actor,locator,claim},value)=>({id,value,label:actor+" · "+locator.split(" · ")[1],detail:claim})),
  },
};
const evidence = {
  ...common,id:testimony,name:"What the king agreed to",
  note:"Follow the private directions to Bâlachandrika, then compare the proposal Mânasâra hears with the ceremony he sees. The broken line to the princess marks a possible delivery. The other guests admire the likeness of the supposed actress to the princess. Select a name to follow one person.",
  geography:{
    chart:"diagram",archetype:"testimony",dynamic,
    kicker:"Daṇḍin  ·  Hindoo Tales", edition:"P. W. Jacob  ·  1873",
    subtitle:"One wedding, two promises",
    spec:{ work:"Hindoo Tales",title:"What the king agreed to",propositions,carriers,witnesses,actions,attributions,
      colophon:"At court the king sees his daughter without recognising her. In her rooms a cry gives the prince away." },
  },
  places:{},books:[book([])],
};

if (require.main === module) {
  const target = process.argv[2];
  for (const sheet of [stage,evidence]) {
    if (target && path.basename(target) !== sheet.id) continue;
    const dir = target || path.resolve(__dirname, "../../data", sheet.id);
    const { bytes,limit } = writeSheet(dir,sheet);
    console.log(sheet.id, bytes, "/", limit);
  }
}
