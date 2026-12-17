// node tools/generators/written-on-the-dark.js [data/written-on-the-dark[-score|-kin|-timeline]]
// Chapter I uses the publisher’s 65 units, counting its heading and divider.
// See research/kay/written-on-the-dark.json for the normalization and digests.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { writeSheet, writeJSON } = require("../kit/write");
const group = "written-on-the-dark", title = "Written on the Dark";
const plate = require("../../data/plates/kay.json")[group];
// The short excerpt supplies the numbered units. The Ace preview continues
// past the admission and includes the dramatis personae. Other locators are
// pages in the indexed editions of Kay’s text.
const refs = {
  chapter:plate.sources[0][1],
  continuation:"https://reactormag.com/excerpts-written-on-the-dark-by-guy-gavriel-kay/",
  cast:"https://www.everand.com/book/861423409/Written-on-the-Dark",
  advice:plate.sources[5][1],
  review:plate.sources[4][1],
};
for (const [key,page,query] of [
  ["room",12,"Silvy"],["regent",18,"Montereau"],
  ["family",38,"Adelie"],["parents",230,"father"],["uncle",80,"Gauvard"],
  ["hearing",114,"Barratin"],["plans",114,"leave"],["carriage",131,"Marina"],
  ["message",170,"queen"],["heir",170,"Girald"],["return",175,"Roch"],
  ["invasion",170,"Hardan"],["battle",192,"Ferrieres"],["ransom",194,"ransom"],
  ["estate",224,"Eudes"],["house",224,"Anni"],["widow",232,"widow"],
  ["throne",248,"Ferrieres"],["sons",262,"Guiart"],["govern",262,"Arnoul"],
  ["office",268,"Ambroise"],["duke",289,"Laurent"],["rescue",290,"Medor Colle"],
  ["poem",288,"bridge"],["letters",289,"Roch"],["voyage",297,"Sarantium"],
  ["loss",297,"leave"],["sight",277,"Gauvard"],["meeting",284,"Roch"],
  ["sea",296,"sea"],["memory",296,"emperor"],
  ["ride",15,"the horse"],["crossing",18,"Linenmakers"],["flight",19,"Claquin"],
  ["watch",20,"river"],["gate",19,"house"],["soldier",14,"walls"],["quarters",15,"guards"],
  ["lectern",104,"lectern"],["flood",113,"spring"],["knife",116,"a week"],
  ["protection",115,"guard"],["side",117,"doorway"],["late",117,"belated"],
  ["whiteHart",117,"the White Hart"],["sprint",117,"fled"],["guards",118,"went away"],
  ["patron",125,"de Thunier"],["flattery",126,"week"],["cleric",127,"days ago"],["aurage",127,"Aurage"],
  ["arrow",150,"arrow"],["road",145,"Jacquards"],["riverbank",289,"riverbank"],
  ["carrying",127,"his letter"],["canopy",281,"tent"],["aven",282,"Aven"],["theatre",296,"Hippodrome"],["cousin",285,"king"],["authority",128,"Aurage"],
  ["livraise",135,"carriage"],["cell",136,"the next day"],
  ["peire",169,"Peire"],["inherit",197,"Peire"],["mill",197,"miller"],
  ["deception",197,"deception"],["lysbet",197,"Cassaude"],["queen",194,"retreat"],
  ["task",17,"body"],["counsel",96,"queen"],["court",104,"advocate"],
]) refs[key]="https://books.google.com/books?id=ShKyEQAAQBAJ&pg=PA"+page+"&vq="+query.replaceAll(" ","+");

// This passage gives the decision Thierry reports to the provost after
// forming his original plan to leave. Both parts of p. 114 matter.
refs.stayed="https://books.google.com/books?id=ULZDEQAAQBAJ&pg=PA114&vq=left+Orane";

// Another indexed edition continues beyond p. 297. It also dates
// Medor’s last battle relative to Thierry’s departure from Sarantium.
for (const [key,page,query] of [
  ["gates",283,"bridge"],["escape",195,"sister"],["pyre",197,"Jeanette"],["retreat",195,"retreat"],
  ["toy",299,"toy"],["tale",299,"birds"],["child",298,"had a child"],["craft",298,"tesserae"],["graves",298,"love"],
  ["mourn",298,"riverbank"],["apprentice",299,"artisans"],["homeward",299,"years before"],
  ["walls",299,"Colle remained"],["farewell",300,"I did"],["poems",300,"friend"],
]) refs[key]="https://books.google.com/books?id=eSIdEQAAQBAJ&pg=PA"+page+"&vq="+query.replaceAll(" ","+");

const sources = [refs.chapter];
const cite = (units, note) => ({
  locator: "Chapter I · " + (Number.isInteger(units) ? "unit " : "units ") + units, refs: [0], note,
});
// Index evidence in order of first use on this sheet.
function evidence() {
  const urls=[...sources];
  function indices(keys) {
    return keys.split(" ").map(key=>{
      if(!refs[key]) throw Error("Unknown source "+key);
      if(!urls.includes(refs[key])) urls.push(refs[key]);
      return urls.indexOf(refs[key]);
    });
  }
  const read=(keys,locator,note)=>({refs:indices(keys),locator,note});
  return {urls,indices,read};
}
function journey(name,note,visits,major=false) {
  return {name,major,note,stops:visits.map(v=>v.place),refs:[...new Set(visits.flatMap(v=>v.refs))],visits};
}
function view(suffix, name, note, geography, limits, routes = [], urls = sources) {
  // Routes use a subset of the sheet’s sources. Reindex the book and its visits together.
  const refs=[...new Set(routes.flatMap(r=>r.refs))].sort((a,b)=>a-b);
  if(!refs.length) refs.push(0);
  for(const r of routes) for(const item of [r,...(r.visits||[])]) item.refs=item.refs.map(n=>refs.indexOf(n));
  return {
    id: group + suffix, companion: group, name, title, author: "Guy Gavriel Kay", category: "Fantasy",
    preview: [0, 0, 1400, 960], geography, note, sources: urls,
    books: [{ title, limits, routes, sources:refs.map(i=>urls[i]) }],
  };
}

// A diptych. The left edge of the street is a second picture, deliberately
// detached from the end of the flight. The ice at the foot is a detail study.
function street() {
  const floor = 658, upper = 445, stairLeft = 254, stairRight = 468, cut = 513;
  const wall = 737, poet = 772, provost = 959, scale = 6.8;
  const anchors = {
    room: [212, upper - 12], landing: [stairLeft, upper - 12], stairs: [stairRight, floor - 12],
    door: [wall - 20, floor - 12], dice: [138, 800],
  };
  const fill = (x, y, w, h, tint, kind = "interior", hatch) => K.shape(K.box(x, y, w, h), kind, tint, hatch);
  const beam = (a, b, w = 8) => K.shape(K.ribbon([a,b], w), "roof", "#604739");
  const sky = "#516580", ice = "#c7d6d9", flame = "#f8c766", stone = "#b9abad";
  const rnd = K.dice(65);
  const stars = K.times(92, () => {
    const x = rnd(25,1373), y = rnd(28,347), r = rnd(1.2,4.5);
    if ((x>540&&x<870)||(x < 773 && y > 146) || (x < 450 && y < 180) || (x > 810 && x < 1130 && y < 200)) return;
    return K.shape([[x,y-r],[x+r*.6,y],[x,y+r],[x-r*.6,y]], "glass", "#fff1bf");
  });
  const chamber = [
    K.wall(36, 276, 451, floor-276, { tint: "#92796d" }),
    K.roof(36, 276, 451, 81, { style: "hip", tint: "#5b4140" }),
    fill(50,292,422,floor-292,"#c1aea0","cutaway"),
    fill(50,upper,stairLeft-50,floor-upper,"#77645d","foundation","diagonal"),
    beam([49,upper],[stairLeft,upper],10), beam([49,289],[470,289],11),
    beam([50,290],[105,345]), beam([472,290],[417,345]),
    K.door(stairLeft-35,upper-111,57,111,{open:true}),
    F.bed(127,upper-4,{scale:5.2,w:23,blanket:"#915344"}),
    K.stairs(stairLeft,floor,stairRight-stairLeft,floor-upper,16,{flip:true,solid:false,tint:"#654334"}),
    // A single dark stair string with a handrail.
    beam([stairLeft,upper-52],[stairRight,floor-52],4),
    K.times(5,i=> {
      const x=stairLeft+i*(stairRight-stairLeft)/4, y=upper+i*(floor-upper)/4;
      return beam([x,y-54],[x,y],4);
    }),
  ];
  const doorway = [
    K.wall(544,277,wall-544,floor-277,{tint:stone}),
    [569,655].map(x=>K.window(x,312,52,78,{tint:"#5e5d72"})),
    K.arch(wall-76,floor-144,76,144,{tint:"#806458"}),
    K.door(wall-66,floor-132,56,132,{open:true}),
    K.shape([[wall-65,floor],[wall-65,floor-110],[wall-47,floor-102],[wall-47,floor-12]],"roof","#855542"),
  ];
  const mounted = [
    // Six riders are the lower bound Villar can make out (unit 54).
    [5,3,1,4,2,0].map(i=>{
      const x=1040+i*54, y=floor-11-(i%2)*47;
      return F.rider(x,y,{scale,flip:true,gait:"stand",hat:"hood",tint:i%2?"#53535b":"#523f44",horseTint:i%2?"#66524c":"#453d44"});
    }),
    [1094,1202,1310].map((rider,i)=>{
      const y=331+(i%2)*24, hand=rider-(1+20*.16)*scale, x=hand-11;
      return [beam([x+2,y+24],[hand,floor-58-(14.6+16*.16)*scale],6), F.fire(x,y+28,{scale:4.8}),
        K.times(5,j=> {
          const a=(204+32*j)*Math.PI/180;
          return K.shape(K.ribbon([40,58].map(r=>[x+Math.cos(a)*r,y+Math.sin(a)*r]),5,1),"glass",flame);
        })];
    }),
    F.rider(provost,floor,{scale,flip:true,gait:"stand",hat:"hood",dress:"cloak",tint:"#9a3734",horseTint:"#ae8359"}),
    F.person(poet,floor,{scale,hat:"cap",dress:"coat",tint:"#3f645f",pose:"stand"}),
  ];
  const frost = K.times(26, i=>{
    const x=rnd(760,1360), y=rnd(floor+9,704);
    return K.line([[x-12,y+1],[x,y],[x+5,y-4],[x+17,y-6]], i%2 ? 1 : .6,"deck");
  });
  const signs = [45,112].map((d,i) => {
    const x=164+d, y=792+(i?11:0);
    return K.place(K.group(fill(-23,-23,46,46,"#f4dfb1","cutaway"),
      [[-12,-12],[12,12],...(i ? [[0,0],[12,-12],[-12,12]]:[])].map(([a,b])=>
        K.shape(K.ring(a,b,4,4,9),"metal","#5b3428"))),x,y,{turn:i?11:-12});
  });
  const paws = K.times(6,i=>{
    const x = 432+i*39, y=855-i*11+(i%2)*19;
    return K.group(K.shape(K.ring(x,y,6,5,8),"metal","#52616a"),
      K.times(4,j=>K.shape(K.ring(x+1+j*5,y-12+2*j,2.2,2.2,6),"metal","#52616a")));
  });
  const hooves = K.times(2,i=>{
    const x=742+i*92, y=818+(i%2)*22;
    return [K.line(K.arc(x,y,17,20,125,415,15),5,"deck"),
      K.times(6,j=>{
        const t=j*Math.PI/3, u=[Math.cos(t),Math.sin(t)];
        return K.line([[x+21*u[0],y+21*u[1]],[x+29*u[0]+3,y+29*u[1]],[x+39*u[0],y+39*u[1]+4]],1.3,"deck");
      })];
  });
  const {urls,read}=evidence();
  // The third floor from which Silvy watches belongs in the right-hand
  // picture. Keep her own borrowed room in the separate study at left.
  const loft=[
    K.wall(544,130,320,151,{tint:"#9e8270"}),K.roof(544,130,320,94,{style:"hip",tint:"#694543"}),
    fill(555,141,296,128,"#a39890","cutaway"),
    beam([544,275],[864,275],12),beam([554,141],[853,141],7),
    beam([554,141],[581,173],4),beam([851,141],[824,173],4),
    F.bed(634,267,{w:30,scale:4.6,sleeper:true,blanket:"#744542"}),
    K.window(741,163,74,104,{style:"flat",bars:false,tint:sky}),
    [710,815].map(x=>[
      fill(x,164,31,99,"#734d41","roof"),
      [0,1,2].map(i=>fill(x+1+10*i,165,8,96,i===1?"#906450":"#855743","roof")),
      [178,246].map(y=>[fill(x,y,31,6,"#493e38","metal"),K.shape(K.ring(x+16,y+3,2,2,8),"metal",flame)]),
    ]),
    F.person(781,268,{scale:5.6,dress:"dress",tint:"#235c57",hat:"hair"}),
    K.times(3,i=>beam([751+46*i,281],[737,342+40*i],8)),
  ];
  const front=[
    K.door(552,481,99,177,{style:"vault",tint:"#67413b"}),
    K.times(9,i=>K.line([[558+11*i,536],[558+11*i,656]],1.2,"deck")),
    [548,615].map(y=>fill(553,y,97,6,"#493735","metal")),
    beam([576,459],[576,406],4),beam([622,459],[622,406],4),
    fill(569,422,59,38,"#ddc39a","cutaway"),
    K.shape(K.ring(596,438,14,8,12),"glass","#fcf2da"),
    K.shape(K.ring(611,435,5,6,9),"metal","#684a3e"),
    [587,603].map(x=>beam([x,442],[x,451],3)),
  ];
  // An inset reads uphill from the bridge. The stable gate and shop face
  // one another across the street. The row of shops below is dark.
  const inset=[
    fill(900,722,500,238,sky),fill(900,891,500,69,"#9fbcc5","water"),
    K.shape([[1082,882],[1386,781],[1386,954],[1082,954]],"masonry","#948373"),
    K.arcade(917,871,170,57,3,{tint:"#b8a397",open:"#98afc4"}),
    K.times(4,i=>{
      const x=922+40*i;
      return [K.wall(x,823,37,48,{tint:"#96796a"}),K.roof(x,823,37,15,{tint:"#653e35"}),
        K.door(x+4,844,16,27,{tint:"#433933"}),K.window(x+23,831,9,14,{tint:"#393646"})];
    }),
    [0,1,2].map(i=>{
      const x=1090+i*84,y=869-i*28;
      return [K.wall(x,y-54,73,54,{tint:i===1?"#be9981":"#ccbaac"}),
        K.roof(x,y-54,73,24,{tint:"#694748"}),
        i===1?K.door(x+13,y-47,47,47,{open:true}):K.door(x+34,y-33,18,33),
        [10,54].map(dx=>K.window(x+dx,y-49,9,15,{tint:"#504a54"}))];
    }),
    beam([1082,900],[1290,831],2),
    K.wall(1219,861,78,49,{tint:"#b0957f"}),K.roof(1219,861,78,20,{tint:"#6d4a42"}),
    K.window(1225,870,40,29,{style:"flat",tint:"#464048"}),K.door(1272,878,19,32),
  ];
  // Claquin’s separate introduction to Orane is a flashback.
  const gates=[
    fill(58,462,188,185,"#998378","cutaway"),
    K.wall(66,526,74,109,{tint:"#c3b5a2"}),K.battlement(66,526,74,{n:5,h:10}),
    K.door(82,560,43,75,{open:true}),
    K.wall(140,556,99,79,{tint:"#c2a48d"}),K.roof(140,556,99,30,{tint:"#704e45"}),
    K.door(198,586,25,49),K.window(151,568,34,40,{tint:"#ecca86"}),
    F.person(126,634,{scale:3.7,dress:"coat",tint:"#773a35",hat:"cap"}),
    beam([68,636],[240,636],3),
  ];
  const scene = K.group(
    fill(0,0,1400,floor,sky), stars, K.skyline(710,603,680,{low:85,high:185,depth:80,step:[37,73],tint:"#8794a8"}),
    // The rear rank stands farther back on the same stretch of ice.
    fill(wall,floor-74,1400-wall,74,ice,"water"),
    K.times(6,i=>K.shape(K.ring(1040+i*54,floor-10-(i%2)*47,63,4,12),"interior","#9badb2")),
    fill(0,floor,1400,960-floor,ice,"water"), fill(0,floor,cut,63,"#84766a","foundation","diagonal"),
    fill(0,721,392,239,"#d5baa1","cutaway"), fill(392,721,509,239,"#b4ced8","water"),
    K.line([[0,721],[1400,721]],3), K.line([[901,721],[901,960]],2),
    chamber, doorway, front, loft, gates, mounted, frost, signs, paws, hooves, inset,
    K.line([[cut-4,155],[cut-4,699]],1.5), K.line([[cut+4,155],[cut+4,699]],1.5));
  const heading = (x,y,size=16,kind="chamber")=>({at:[x,y],size,kind});
  const places = {
    settlements: {
      "Silvy’s room": {at:anchors.room,major:true,offset:[-25,-90]},
      Stairs: {at:anchors.stairs,offset:[-16,35]},
      "The Lamb": {at:anchors.door,offset:[-19,43],major:true},
      "The Mule": {at:anchors.dice,offset:[-12,4],major:true},
    },
    titles: {
      "Orane · south bank": heading(1110,81,29),
      "Only the provost laughs": heading(1110,141,23),
      "His answer gives Thierry hope": heading(1110,185,18),
      "A room without an address": heading(264,238,14),
      "Earlier that evening": heading(191,894,16),
      "Frozen river": heading(536,760,20),
      "Wolves cross in the telling": heading(536,912,14),
      "Street ice": heading(790,760,20),
      "The horses stamp": heading(790,912,14),
      "The third floor": heading(698,104,17),
      "Silvy watches": heading(631,184,14),
      "Claquin arrives": heading(148,492,14),
      "Across the Old Bridge": heading(1062,760,17),
      "Street of the Linenmakers": heading(1166,935,17),
    },
    details: {
      "The candle has gone upstairs": {at:[129,370],offset:[0,-8],minZoom:2.4},
      "Thierry Villar": {at:[poet,532],offset:[0,-8],minZoom:1.6},
      "Robbin de Vaux": {at:[provost,431],offset:[0,-20],minZoom:1.6},
      "The signboard": {at:[596,408],offset:[0,-8],minZoom:2},
    },
    regions: { "The descent":[23,158,478,551], "The side door":[529,93,851,618], "Two kinds of ice":[390,718,510,231], "Across the river":[896,718,495,231], "The shutters":[525,27,365,309] },
  };
  const visits = [
    {id:"villar/room",place:"Silvy’s room",label:"A borrowed bed",...cite("6–8","Silvy takes the candle upstairs. Thierry lies awake in the dark and counts the bells. The two tavern names leave the address of this room open.")},
    {id:"villar/stairs",place:"Stairs",label:"A quiet descent",...cite("27–30","Thierry closes the door softly behind him and descends. At the divider the narration passes to the waiting provost.")},
    {id:"villar/door",place:"The Lamb",label:"A voice in the cold",...cite("32–35, 44–65","The small door opens. Three torches flare. The horsemen keep quiet while de Vaux laughs, then admits he is uneasy. Only now can Thierry imagine escaping the gallows."),
      links:[{label:"Hear the laugh",hash:"#"+group+"-score?item=laugh"},{label:"Follow the reply",hash:"#"+group+"-timeline?event=admission"}]},
  ];
  const other={
    "Anni and Eudes’s bed":[690,257],"Hinged shutters":[820,217],"Front door":[576,644],
    "Riders on the ice":[956,652],"Three torches":[1159,363],"Mounting place":[855,647],
    "Towards the river":[1336,642],"Old Bridge":[998,875],"Foot of the street":[1092,873],
    "Street of the Linenmakers":[1165,851],"Stable gate":[1202,830],"Uphill":[1272,815],
    "Queen’s house":[1323,799],"Opposite shop":[1258,890],"Southern gates":[101,625],"Guards’ quarters":[199,627],
  };
  for(const [name,at] of Object.entries(other)) places.settlements[name]={at,minZoom:2.6,offset:[0,17]};
  const stop=(id,place,label,keys,locator,note)=>({id,place,label,...read(keys,locator,note)});
  const ride=stop("villar/horse","Mounting place","A choice under threat","continuation ride","Chapter I · the ultimatum and the view from above, p. 11",
    "De Vaux offers a horse or arrest. Silvy sees someone help Thierry mount. She has never seen him ride before.");
  const routes=[
    journey("Thierry Villar","The poet goes downstairs, faces the mounted men and rides into the inquiry. The double rule marks the cut from his room to the street.",[
      ...visits,ride,
      stop("villar/ride","Towards the river","On horseback","cast ride","Chapter I · Silvy at the window · Chapter II · p. 15",
        "The party passes out of Silvy’s view. From the saddle, Thierry finds that he can stay on his gentle horse at this pace."),
      stop("villar/bridge","Old Bridge","A name at last","ride crossing","Chapter II · pp. 17–18",
        "Thierry presses the provost to name the victim and clutches the reins when he hears the answer. The route to the scene goes past the dark shops on the bridge."),
      stop("villar/scene","Street of the Linenmakers","The king’s brother","crossing gate","Chapter II · pp. 18–19",
        "The street climbs from the river. Here, on the way towards the bridge, the king’s brother and two of his guards have been killed."),
    ],true),
    journey("The evening recalled","Compare the names of the taverns with what the cast and Silvy’s own view add. These are changes of evidence, with no journey between inns.",[
      stop("signs/mule","The Mule","Dice and wine","chapter","Chapter I · units 11–12",
        "Thierry recalls The Mule, two cups and low-stakes dice. He imagines Eudes vouching for him. The memory gives no certain address for Silvy’s bed."),
      stop("signs/lamb","The Lamb","A door at the side","chapter","Chapter I · units 32–35, 44–49",
        "After the break, the provost waits for the smaller door of The Lamb. Here Thierry stands in torchlight."),
      stop("signs/upstairs","Anni and Eudes’s bed","The companions upstairs","cast","Chapter I · Silvy’s vigil and Characters · The Lamb",
        "The character list associates Silvy, Anni and Eudes with The Lamb. After the horsemen leave, Silvy thinks of Eudes opening it soon."),
      stop("signs/room","Silvy’s room","Two different beds","chapter cast","Chapter I · unit 6 and the return to bed",
        "Thierry uses Silvy’s bed. The wide bed upstairs belongs to a different scene. Nothing here traces a walk from The Mule to this room."),
    ]),
    journey("Silvy Gautier","From the third floor she watches what Thierry cannot see from the street. Breaks mark shifts in her gaze. She stays by the shutters until he disappears.",[
      stop("silvy/candle","Silvy’s room","The candle","chapter","Chapter I · unit 6","Silvy leaves her room to Thierry. She takes its only light with her."),
      stop("silvy/jingle","Anni and Eudes’s bed","A jingle twice","cast","Chapter I · Silvy’s waking","An unfamiliar sound comes before the bells and again after the third. Anni and Eudes sleep on."),
      stop("silvy/shutter","Hinged shutters","A third-floor view","cast","Chapter I · the folding shutters","Eudes has made shutters that fold back on either side. Silvy can watch without showing herself in a lighted window."),
      stop("silvy/light","Three torches","The men below","cast chapter","Chapter I · units 44–45 and Silvy’s vigil","The flames reveal the waiting company. She takes Thierry’s posture for fear, but cannot tell what the men want."),
      stop("silvy/horse","Mounting place","An unexpected rider","ride","Chapter I · p. 11","The exchange ends with someone helping her friend onto a horse. She recalls her own dreams of riding."),
      stop("silvy/away","Towards the river","Vanishing light","cast","Chapter I · the empty street","She watches the torches go towards the river until the street goes dark again. She does not know where they will take him."),
      stop("silvy/back","Hinged shutters","Nothing left to see","cast","Chapter I · before she turns away","With the street empty she could almost believe she imagined it. Fear and anger offer no protection from the cold."),
      stop("silvy/bed","Anni and Eudes’s bed","Questions until dawn","room cast","Chapter I · p. 12 and the approach of dawn","The warmth of the bed and Anni’s company cannot still her questions. She thinks of her mother’s sight before she finally sleeps."),
    ],true),
    journey("Robbin de Vaux","Compare the earlier summons with the return to the crime scene. At The Lamb, the provost chooses the side door and waits.",[
      stop("vaux/summons","Street of the Linenmakers","Across the water","chapter crossing","Chapter I · units 37–40 · Chapter II · p. 18","The provost remembers a summons concerning a body across the river. Chapter II supplies the street name."),
      stop("vaux/ice","Riders on the ice","The last bell","chapter","Chapter I · units 33–35","His horses have already cracked the ice by the time he hears the bells fade."),
      stop("vaux/front","Front door","The signboard","chapter","Chapter I · units 32–34","The large entrance with the sign above it will be shut for hours. The provost is listening for another sound."),
      stop("vaux/side","The Lamb","The small door","chapter","Chapter I · units 34, 44","The recessed door leads to stairs and rooms for hire. The shadow emerges on cue."),
      stop("vaux/torches","Three torches","An order for light","chapter","Chapter I · units 44–45","At his word men behind him light three torches from a single flame."),
      stop("vaux/mount","Mounting place","Ten men","continuation","Chapter I · the offer of a horse","The provost counts ten men with him. He needs the poet’s knowledge of taverns before sunrise."),
      stop("vaux/street","Street of the Linenmakers","Three bodies","task gate","Chapter II · pp. 17–19","On the ride he distinguishes one death from two others, then questions a surviving guard beside the open stable gate."),
    ]),
    journey("Claquin Guiene","The guard’s earlier arrival in Orane gives way to his testimony. The last direction is the one he indicates to the provost.",[
      stop("guiene/entry","Southern gates","Entering Orane","soldier","Chapter II · p. 14","Claquin comes through the southern gates and asks his way in a city whose size overwhelms him."),
      stop("guiene/letter","Guards’ quarters","A letter and questions","quarters","Chapter II · p. 15","A letter gets him an audience with the captain. He can fight with a stave but has no training with a sword."),
      stop("guiene/street","Street of the Linenmakers","One of four","flight","Chapter II · p. 19","Claquin gives his name and tells the provost four of the guards survived the quick attack."),
      stop("guiene/gate","Stable gate","The open gate","gate","Chapter II · pp. 18–19","De Vaux draws attention to a house and its open stable entrance. A surviving guard confirms the place."),
      stop("guiene/gesture","Uphill","Away from the river","flight","Chapter II · p. 19","Asked which way the killers fled, Claquin points up the street. His gesture does not establish where they went next."),
    ]),
    journey("The cordon","De Vaux’s orders define the extent of the investigation. The stops give the limits of the cordon and the places under discussion.",[
      stop("orders/scene","Street of the Linenmakers","Medor’s task","watch","Chapter II · p. 20","The provost directs Medor to close off this street in both directions."),
      stop("orders/river","Foot of the street","The lower limit","watch","Chapter II · p. 20","The order extends down towards the river. The question about men on horseback remains open."),
      stop("orders/high","Queen’s house","The upper limit","watch crossing","Chapter II · pp. 18, 20","The queen’s own house stands at the upper end. The order runs the length of the street."),
      stop("orders/gate","Stable gate","Leave the house alone","gate","Chapter II · pp. 19–20","De Vaux reserves a closer search of this house for daylight. For now no one is to enter."),
      stop("orders/shop","Opposite shop","A different door","gate","Chapter II · p. 20","Someone offers to have a shopfront on the other side opened. The provost agrees."),
    ]),
  ];
  const draw=(from,to,...via)=>({from,to,via,mode:"land",directed:true});
  const gap=(from,to,why)=>({from,to,directed:true,break:why});
  const passages=[
    draw("Silvy’s room","Stairs",anchors.landing),
    gap("Stairs","The Lamb","Chapter I · Units 30–35, 44–49. The scene changes at the divider. The sample leaves Silvy’s room unassigned."),
    gap("The Mule","The Lamb","Chapter I · Units 11–12, 32–35. The names belong to different passages. The text gives no route between them."),
    gap("The Lamb","Anni and Eudes’s bed","Chapter I · A change of witness from the street to the third floor."),
    gap("Anni and Eudes’s bed","Silvy’s room","Chapter I · Comparing the two sleeping arrangements."),
    gap("Silvy’s room","Anni and Eudes’s bed","Chapter I · Unit 6. Silvy takes the candle upstairs. The connecting flight is unseen."),
    draw("Anni and Eudes’s bed","Hinged shutters",[722,257],[761,255],[787,241]),
    draw("Hinged shutters","Anni and Eudes’s bed",[787,241],[761,255],[722,257]),
    gap("Hinged shutters","Three torches","Chapter I · A view from above."),
    gap("Towards the river","Hinged shutters","Chapter I · The torches vanish and attention returns to the watcher."),
    draw("The Lamb","Mounting place",[754,646],[805,646]),
    draw("Mounting place","Towards the river",[990,663],[1228,661]),
    gap("Towards the river","Old Bridge","Chapters I–II · The account leaves the window and picks up the riders beyond its view."),
    draw("Old Bridge","Street of the Linenmakers",[1081,875],[1121,863]),
    gap("Street of the Linenmakers","Riders on the ice","Chapter I · Units 33–40. The route from the earlier summons to the tavern is unknown."),
    gap("Riders on the ice","Front door","Chapter I · Units 32–35. The provost considers the entrances while he waits."),
    gap("Front door","The Lamb","Chapter I · The provost expects the side entrance to open. He stays mounted."),
    gap("The Lamb","Three torches","Chapter I · Units 44–45. Attention shifts from the door to the flame."),
    gap("Three torches","Mounting place","Chapter I · The order for light precedes the order to mount."),
    gap("Mounting place","Street of the Linenmakers","Chapter II · Pages 15–19. The ride crosses into a separate picture of the opposite bank."),
    gap("Southern gates","Guards’ quarters","Chapter II · Pages 14–15. Claquin asks directions. The city route is unspecified."),
    gap("Guards’ quarters","Street of the Linenmakers","Chapter II · Pages 15–19. A later encounter with the guard."),
    gap("Street of the Linenmakers","Stable gate","Chapter II · Pages 18–19. De Vaux gestures towards the gate."),
    gap("Stable gate","Uphill","Chapter II · Page 19. Claquin points out the direction of flight."),
    gap("Street of the Linenmakers","Foot of the street","Chapter II · Page 20. An instruction to close the street below."),
    gap("Foot of the street","Queen’s house","Chapter II · Page 20. The order extends uphill as well."),
    gap("Queen’s house","Stable gate","Chapter II · Page 20. Attention returns to the house near the bodies."),
    gap("Stable gate","Opposite shop","Chapter II · Page 20. A proposed alternative to entering the house."),
  ];
  // Leave the original Orane studies together. A shared point can be both
  // the stop and a named anchor. Scale each such pair only once.
  const reduction=.77, divider=1078, foot=K.round(960*reduction);
  const positions=new Set([...Object.values(anchors),...passages.flatMap(p=>p.via||[])]);
  for(const field of [places.settlements,places.titles,places.details]) for(const p of Object.values(field)) {
    positions.add(p.at);
    if(p.offset) positions.add(p.offset);
    if(p.size) p.size=Math.max(13,Math.round(p.size*.85));
  }
  for(const point of [...positions,...Object.values(places.regions)]) {
    point.forEach((n,i)=>point[i]=K.round(n*reduction));
  }
  const poetCoat="#286366", uniform="#40546b", gold="#e1ac53", leaf="#81966b", plaster="#debf96";
  const man=(x,y,scale,tint,opts={})=>F.person(x,y,{scale,tint,hat:"hair",...opts});
  const block=(x,y,w,h,tint)=>fill(x,y,w,h,tint,"masonry");
  const tree=(x,y,h,kind="oak",tint=leaf)=>F.tree(x,y,{kind,tint,h,seed:x});
  // Chapter VIII. The first plate's flat winter ice reappears in the
  // current at the island. Water cuts off the base of the sanctuary.
  const thaw=[
    fill(divider,0,322,220,"#c8d9dc"),
    K.cloud(1095,91,71,10),K.cloud(1309,102,66,12),K.sun(1337,71,11),
    K.skyline(1079,164,318,{low:11,high:31,depth:12,step:[13,23],tint:"#929797"}),
    K.water(1078,162,322,58,{tint:"#71909a",waves:4}),
    K.shape([[1106,177],[1147,166],[1336,163],[1381,176],[1355,185],[1153,186]],"masonry","#929b76"),
    tree(1126,172,46),tree(1152,175,62,"poplar"),tree(1352,174,43),tree(1327,176,68,"poplar"),
    K.wall(1161,122,154,54,{tint:"#c5aa89"}),K.roof(1161,122,154,19,{style:"hip",tint:"#6b635f"}),
    [1160,1286].map(x=>[
      K.wall(x,94,29,82,{tint:"#d0b594"}),K.roof(x,94,29,27,{style:"cone",tint:"#5f575b",courses:false}),
      block(x-2,93,33,5,"#9a8067"),K.window(x+9,102,10,20,{tint:uniform}),
      [x+5,x+16].map(a=>K.window(a,135,8,23,{tint:"#a67359"})),
    ]),
    K.wall(1202,108,72,68,{tint:"#dbbf9d"}),K.roof(1202,108,72,27,{style:"dome",tint:"#8c5544",courses:false}),
    K.sun(1238,121,8,gold),K.arch(1220,137,36,40,{tint:"#af8966"}),
    K.door(1226,142,24,35,{open:true}),
    [1191,1207,1257,1277].map(x=>K.window(x,140,8,20,{tint:"#574a48"})),
    K.water(1146,173,188,12,{swell:2,tint:"#78989b",waves:1}),
    [[1101,193,42],[1189,196,50],[1268,201,31],[1327,191,57]].map(([x,y,w])=>[
      K.shape([[x,y],[x+w*.34,y-6],[x+w*.61,y-2],[x+w,y+1],[x+w*.88,y+7],[x+w*.09,y+6]],"water","#cfdee2"),
      K.shape([[x,y],[x+w*.6,y+3],[x+w,y+1],[x+w*.88,y+7],[x+w*.09,y+6]],"interior","#93a8b5"),
    ]),
    F.bird(1108,114,{scale:.82}),F.bird(1130,106,{scale:.67}),
  ];
  // The street and the desk are distinct pictures. The direction of
  // the flight is illustrative. A stranger runs with Thierry's coin.
  const attack=[
    fill(divider,220,322,235,"#5e6175"),
    K.skyline(divider,380,322,{low:36,high:80,step:[16,27],depth:35,tint:"#41485a"}),
    K.wall(1091,305,98,110,{tint:"#b99d8a"}),K.roof(1091,305,98,36,{tint:"#6e4942"}),
    beam([1092,305],[1187,305],5),beam([1093,305],[1093,410],5),beam([1187,305],[1187,411],5),
    K.window(1105,317,19,27,{tint:gold}),K.window(1156,317,19,27,{tint:gold}),
    K.door(1112,350,35,66),K.arch(1152,357,31,57,{tint:"#766255"}),
    K.door(1156,362,23,52,{open:true}),
    block(1252,273,147,143,"#9a8272"),K.battlement(1252,273,147,{n:10,h:10,tint:"#9a8272"}),
    K.arch(1259,332,42,84,{tint:"#d4b997"}),K.door(1265,339,30,77,{open:true}),
    K.window(1272,285,15,33,{tint:gold}),fill(1308,287,83,127,"#ddbb91","cutaway"),
    beam([1309,291],[1389,291],5),beam([1309,293],[1339,323],4),
    K.window(1359,302,20,36,{tint:uniform}),
    F.chair(1372,409,{scale:3.5,flip:true}),man(1371,408,3.8,"#8d4332",{pose:"sit",flip:true,hat:"cap"}),
    F.table(1338,410,{scale:3,w:16,laid:"papers",tint:"#7b513c",flip:true}),
    fill(divider,414,322,41,"#93786b","foundation","diagonal"),
    man(1110,433,3.5,"#544043",{pose:"run",hat:"hood"}),
    man(1167,434,3.8,poetCoat,{pose:"reach"}),
    K.shape(K.ring(1190,392,4,4,9),"metal",gold),
    man(1217,431,3.6,"#ac8651",{pose:"run",hat:"brim"}),
    man(1287,422,4,uniform,{pose:"stand",hold:"spear",hat:"helmet",flip:true}),
  ];
  // Two levels contrast the table at de Thunier's with the dungeon of
  // Aurage. Each has a different host, and a letter carried by the poet.
  const guest=[
    fill(divider,455,322,foot-455,plaster,"cutaway"),
    K.wall(1078,455,14,foot-455,{tint:"#9d7865"}),K.wall(1384,455,16,foot-455,{tint:"#9d7865"}),
    K.arch(1105,504,38,71,{tint:"#ac8260"}),K.door(1112,512,24,63,{open:true}),
    [1170,1278,1305].map(x=>K.window(x,498,17,38,{tint:"#696175"})),
    K.column(1151,497,12,77),K.column(1331,484,13,92),
    man(1128,577,3.5,"#78604b",{pose:"hold",hold:"book",hat:"cap"}),
    F.chair(1182,577,{scale:4}),man(1182,577,4,poetCoat,{pose:"sit"}),
    man(1302,577,4.1,"#315c4e",{pose:"hold",dress:"robe",hold:"book",flip:true,hat:"brim"}),
    F.table(1241,577,{w:24,scale:3.68,cloth:"#a75344",laid:"meal"}),
    F.candle(1260,543,{scale:3.8}),man(1361,577,3.5,"#743553",{dress:"gown",hat:"long",flip:true,pose:"point"}),
    beam([1086,580],[1391,580],10),fill(1092,586,292,foot-586,"#706464","cutaway"),
    K.door(1117,645,44,76,{open:true}),K.arch(1291,636,53,86,{tint:"#92817a"}),
    K.door(1298,644,39,78,{open:true}),K.window(1170,629,35,15,{style:"flat",tint:"#fff3c5",bars:true}),
    K.shape([[1170,644],[1205,644],[1291,720],[1196,720]],"interior","#b39f83"),
    man(1236,720,5,poetCoat,{pose:"crouch"}),
    man(1318,720,4.5,"#83664f",{pose:"hold",hold:"lantern",flip:true,hat:"hood"}),
    K.stairs(1336,720,47,54,7,{tint:"#a2917c"}),
    block(1092,720,292,foot-720,"#967a67"),
  ];
  // The Livraise. Where the trees retreat from the road the charge is
  // exposed. Silvy travels inside the carriage. Only part of the guard shows.
  const valley=[
    fill(0,foot,415,960-foot,"#dcdcc4"),
    K.cloud(27,804,66,9),K.cloud(257,809,53,7),
    K.shape([[0,821],[44,832],[117,794],[174,823],[215,811],[287,826],[339,808],[415,794],[415,960],[0,960]],"interior","#9aaa8e"),
    tree(35,854,39,"poplar"),tree(54,854,56,"poplar"),
    K.wall(74,825,75,30,{tint:"#d5b293"}),K.roof(74,825,75,15,{style:"hip",tint:"#984c3a"}),
    [71,134].map(x=>[K.wall(x,811,19,44,{tint:"#d6bb8c"}),K.roof(x,811,19,21,{tint:"#7c473b"}),K.window(x+6,822,7,13,{tint:uniform})]),
    [94,109,124].map(x=>K.window(x,830,7,18,{tint:uniform})),
    K.water(0,853,415,23,{tint:"#84adb3",waves:3}),
    K.shape([[0,864],[58,870],[106,865],[200,859],[274,869],[357,852],[415,837],[415,960],[0,960]],"interior","#95a36c"),
    K.shape([[0,910],[119,902],[265,899],[415,908],[415,952],[285,936],[163,946],[0,953]],"interior","#c5aa78"),
    tree(341,875,81),tree(392,847,49,"poplar"),tree(382,890,85,"oak","#657e55"),
    tree(372,906,24,"bush"),tree(318,878,23,"bush"),
    F.carriage(59,924,{scale:2.73,horses:1,tint:"#754352"}),
    F.rider(215,918,{scale:2.7,tint:uniform,hat:"helmet",horseTint:"#906041"}),
    man(263,928,3.2,uniform,{pose:"reach",hat:"helmet"}),
    K.line([[279,878],[285,884],[288,893],[286,902],[281,909]],2),
    K.line([[279,878],[270,892],[281,909]],.85),
    K.line([[270,892],[302,892],[296,889],[302,892],[296,895]],1.8),
    man(341,911,3,"#7a4531",{pose:"run",flip:true,hat:"cap",hold:"sword"}),
    man(386,937,3.4,"#7e7155",{pose:"run",flip:true,hat:"hood"}),
  ];
  // Chapter XVII. A section through the tent cloth and the two new
  // barriers lets us see the parties. The riverbank is a separate view.
  const aven=[
    fill(415,foot,475,960-foot,"#cad7d6"),
    K.water(415,906,475,54,{tint:"#789aa9",waves:5}),
    K.shape([[415,885],[509,885],[542,908],[587,929],[617,960],[415,960]],"interior","#9a9c6b"),
    K.shape([[807,924],[866,900],[890,892],[890,960],[756,960]],"interior","#8a9665"),
    K.shape([[427,865],[880,865],[880,927],[849,927],...K.arc(788,927,61,46,0,-180,15),
      [727,938],[687,938],...K.arc(630,938,57,57,0,-180,15),[573,936],[540,936],...K.arc(493,936,47,48,0,-180,14),[446,927],[427,927]],"masonry","#b89e82","brick"),
    block(425,859,459,10,"#987b61"),
    [450,853].map(x=>[block(x-10,804,20,55,"#7c573f"),[815,843].map(y=>block(x-10,y,20,5,uniform))]),
    [450,549,684,756,853].map(x=>beam([x,791],[x,857],4)),
    K.shape([[433,797],[447,784],[545,787],[651,781],[755,786],[851,783],[872,796],[853,803],[759,798],[712,804],[652,797],[588,802],[551,798],[504,805],[448,800]],"interior","#e8cb96"),
    man(477,859,2.56,uniform,{hat:"helmet",hold:"sword",pose:"hold"}),
    man(521,859,2.92,"#77334e",{hat:"crown",dress:"robe",pose:"point"}),
    man(585,859,3.21,poetCoat,{pose:"spread"}),
    man(624,859,3,uniform,{pose:"point",hat:"cap"}),
    K.shape([[652,818],[671,814],[653,821]],"metal","#e6ebeb"),beam([646,820],[653,819],3),
    man(711,859,3.15,"#764816",{pose:"walk",hold:"sword",flip:true,hat:"brim"}),
    man(777,859,2.63,"#9e6235",{flip:true,hat:"cap"}),
    man(826,859,2.68,"#67513b",{pose:"hold",hold:"sword",flip:true,hat:"helmet"}),
    tree(441,951,42,"bush"),man(488,944,3.55,"#72535b",{dress:"robe",pose:"kneel"}),
    man(461,951,3.5,"#286758",{dress:"gown",hat:"long",pose:"kneel"}),
    F.fish(630,927,{scale:1.12,tint:"#a0b8b6"}),F.fish(665,947,{scale:.79,tint:"#bec9ba"}),
    tree(848,947,36,"bush"),
  ];
  // The two crafts in the epilogue. A strip of fitted tesserae lies
  // beside the dome. The toy has separate hinged wings and a pivoting head.
  const toy=(x,y,tint)=>[
    beam([x,y-3],[x,y-14],3),block(x-11,y-3,22,3,"#815838"),
    K.shape([[x-14,y-13],[x-22,y-22],[x-13,y-19],[x-8,y-20],[x+5,y-19],[x+9,y-13],[x+3,y-9],[x-6,y-9]],"metal",tint),
    K.shape([[x-2,y-13],[x-16,y-26],[x-4,y-24],[x+1,y-19]],"metal","#b68d51"),
    K.shape(K.ring(x+8,y-21,6,6,10),"metal",tint),
    K.shape([[x+14,y-22],[x+20,y-19],[x+14,y-18]],"metal","#8a572c"),
    K.shape(K.ring(x+9,y-22,1.6,1.6,7),"metal","#363132"),
    K.shape(K.ring(x-1,y-16,2.5,2.5,7),"metal","#d7c8a0"),
  ];
  const east=[
    fill(890,foot,251,960-foot,"#ced5ce"),
    K.skyline(890,867,251,{low:17,high:57,step:[13,19],depth:10,tint:"#9b978e"}),
    K.arcade(913,846,77,42,4,{open:"#967e66"}),block(913,841,39,7,"#b9a287"),
    block(977,840,13,7,"#b9a287"),
    K.wall(1026,830,88,55,{tint:"#d4be9f"}),K.roof(1026,830,88,44,{style:"dome",courses:false,tint:"#b39757"}),
    K.arcade(1025,835,90,50,4,{open:"#776057"}),[1011,1100].map(x=>[
      K.wall(x,849,28,36,{tint:"#c1ae95"}),K.roof(x,849,28,19,{style:"dome",tint:"#b39363"}),
      K.window(x+8,854,12,23,{tint:"#715a48"}),
    ]),
    K.water(890,884,251,76,{tint:"#7da0a3",waves:5}),F.ship(978,935,{scale:1.2}),
    fill(1141,foot,259,960-foot,plaster,"cutaway"),K.wall(1141,foot,12,960-foot,{tint:"#956d5e"}),
    K.column(1274,786,10,152),K.arch(1160,811,100,127,{tint:"#917d70"}),
    [0,1].map(i=>K.times(15,j=>{
      const a=(j+1)*Math.PI/16,r=42-8*i;
      const x=1210+Math.cos(a)*r,y=861-Math.sin(a)*r;
      return K.shape(K.turned(K.box(x-2.7,y-3,5.4,6),-a*180/Math.PI,x,y),"glass",i?(j%2?gold:"#2c6766"):"#ceb590");
    })),
    man(1200,935,4.8,"#2a6652",{pose:"reach",dress:"gown",hat:"long"}),
    F.crate(1238,936,{scale:2.8}),
    beam([1286,836],[1380,836],6),toy(1311,833,"#93a2a0"),toy(1359,833,"#d49053"),
    F.chair(1306,938,{scale:4.5}),man(1307,938,4.9,poetCoat,{pose:"sit"}),
    F.table(1354,938,{w:13,scale:4.1}),toy(1358,899,"#9eb4aa"),
    block(1153,938,247,22,"#9d7459"),
    [1168,1209].map(x=>block(x,941,36,8,"#c8b293")),
  ];
  const panorama=K.group(K.place(scene,0,0,{scale:reduction}),thaw,attack,guest,valley,aven,east,
    K.line([[divider,0],[divider,foot]],3),K.line([[0,foot],[1400,foot]],3),
    [415,890].map(x=>K.line([[x,foot],[x,960]],2.4)),
    [220,455].map(y=>K.line([[divider,y],[1400,y]],2.4)));
  Object.assign(places.titles,{
    "Thaw at the Great Sanctuary":heading(1238,39,18),
    "The White Hart":heading(1152,249,17),"De Vaux’s house":heading(1319,249,17),
    "De Thunier reads aloud":heading(1238,480,17),"The cell at Aurage":heading(1238,609,17),
    "An ambush by the Livraise":heading(208,768,18),"The meeting on the Aven":heading(653,766,18),
    "Sarantium":heading(1012,768,19),"Two crafts in the east":heading(1267,768,18),
  });
  Object.assign(places.regions,{
    "Floodwater":[divider,0,322,220],"The attempt on Thierry":[divider,220,322,235],
    "Two hosts":[divider,455,322,foot-455],"The Livraise":[0,foot,415,960-foot],
    "The Aven":[415,foot,475,960-foot],"In the east":[890,foot,510,960-foot],
  });
  const later={
    "River in winter":[477,650],"Great Sanctuary":[1237,173],"Street at night":[1110,431],
    "White Hart":[1188,430],"Second entrance":[1167,409],"Provost’s guard":[1287,420],"De Vaux’s desk":[1341,383],
    "De Thunier’s table":[1230,541],"The steward":[1128,571],"Aurage":[1135,717],
    "High window":[1188,637],"Cell door":[1316,716],
    "Marina’s visit":[1361,571],"Hunting lodge":[111,847],"The carriage":[64,921],
    "Medor’s halt":[213,919],"Edge of the woods":[378,881],"The clearing":[325,913],
    "The two gates":[449,838],"Under the canopy":[519,846],"The poet’s place":[585,850],
    "Laurent’s sword":[710,848],"Medor’s dagger":[668,816],"Below the bridge":[479,938],
    "The ship":[971,929],"Hippodrome":[945,866],"Silvy’s work":[1208,854],
    "Marble markers":[1206,942],"Toy workshop":[1358,894],
  };
  for(const [name,at] of Object.entries(later)) places.settlements[name]={at,minZoom:2.7,offset:[0,-14]};

  // The plate follows changes of season and viewpoint as well as travel.
  // Each break names the reason the two adjacent visits cannot form a line.
  routes.push(journey("The warning","Winter gives way to floodwater. A spring attack takes Thierry back to the provost, this time to ask what protection Orane can offer.",[
    stop("warning/ice","River in winter","A way over the ice","chapter","Chapter I · unit 13",
      "In the cold the frozen river offers a way into the city even to wolves. The tracks in this study illustrate what people say they have seen."),
    stop("warning/thaw","Great Sanctuary","Water on the island","flood","Chapter VIII · p. 113",
      "The current carries broken ice. Gardens drown across Ferrieres. On its island in the river the Great Sanctuary floods, as it has before."),
    stop("warning/followed","Street at night","A late walk","stayed knife sprint","Chapter VIII · pp. 114, 116–117",
      "Thierry has told de Vaux he means to stay. Weeks later, with spring well advanced, someone tries to knife him in the dark. The pursuit calls to mind an earlier flight into The Fife."),
    stop("warning/coin","White Hart","A coin to run","whiteHart","Chapter VIII · p. 117",
      "A stranger steps out of The White Hart. Thierry takes a coin from his purse and offers it on condition that the man run. He does."),
    stop("warning/side","Second entrance","An echo of The Lamb","side whiteHart","Chapter VIII · p. 117",
      "The White Hart has a second door to the side, just like The Lamb. Thierry hides in its shadow. The footsteps follow the other runner. Thierry has his knife out."),
    stop("warning/guard","Provost’s guard","Too late to protect him","protection late guards","Chapter VIII · pp. 115, 117–118",
      "De Vaux has insisted on a guard out of livery. The serjeant arrives too late. At the provost’s house he sends men back for the assailant, whom Thierry recognizes."),
    stop("warning/desk","De Vaux’s desk","The warning renewed","advice","Chapter VIII · p. 118",
      "From behind the desk de Vaux tells him how impossible it is to guard a man who lives as Thierry does. He wants him to go away and keep in touch."),
  ]));
  passages.push(
    gap("River in winter","Great Sanctuary","Chapters I and VIII · The same river in another season."),
    gap("Great Sanctuary","Street at night","Chapter VIII · The narrative moves from the general thaw to the poet’s danger weeks later."),
    draw("Street at night","White Hart",[1127,437],[1147,437]),
    draw("White Hart","Second entrance",[1181,421],[1170,419]),
    gap("Second entrance","Provost’s guard","Chapter VIII · The confrontation with the pursuer interrupts the run to the house."),
    gap("Provost’s guard","De Vaux’s desk","Chapter VIII · The conversation begins inside the house."),
  );
  routes.push(journey("Two letters","Marina’s introduction opens one door. Thierry is imprisoned after he carries a different letter west. The account of the first stay is a recollection from the second.",[
    stop("letters/advice","De Vaux’s desk","Before the journey","advice patron","Chapter VIII · pp. 118, 125",
      "The warning comes in Orane. By the time we hear what happened to Marina’s letter, Thierry is away. The day he took the road remains open."),
    stop("letters/table","De Thunier’s table","The price of a welcome","patron flattery","Chapter VIII · pp. 125–126",
      "Marina recommends the poet to Bascot de Thunier. In return for hospitality Thierry has to listen to the lord’s own verse at supper. He keeps his answers bland for weeks."),
    stop("letters/steward","The steward","A second letter","flattery patron carrying","Chapter VIII · pp. 126–127",
      "An honest response ends his stay. Next morning the steward proposes that the poet continue west. Thierry agrees to carry a letter for de Thunier to the high cleric."),
    stop("letters/cleric","Aurage","Two days later","cleric aurage","Chapter VIII · pp. 127–129",
      "He reaches the high cleric’s château by the Livraise with an apology ready for the mud on his clothes. He can plead his service to the queen’s court, but he ends up in a dungeon."),
    stop("letters/light","High window","Still alive","cell","Chapter IX · p. 136",
      "Sunlight finally shows through the little window high in the wall of the cell. Thierry is alive but weak."),
    stop("letters/exit","Cell door","Sudden haste","cell aurage","Chapter IX · pp. 136–138",
      "First a hot bath, then an urgent departure. The high cleric lets him go without appearing. Thierry needs a place to rest."),
  ]));
  passages.push(
    gap("De Vaux’s desk","De Thunier’s table","Chapter VIII · Only in retrospect do we learn where the fugitive went."),
    gap("De Thunier’s table","The steward","Chapter VIII · On the following morning."),
    gap("The steward","Aurage","Chapter VIII · The two houses are two days apart in Thierry’s account. The section compares their interiors."),
    gap("Aurage","High window","Chapters VIII–IX · From the cleric’s reception to a prisoner’s view of morning."),
    gap("High window","Cell door","Chapter IX · Light enters through the window. The poet leaves by another opening."),
  );
  routes.push(journey("Silvy and Marina","On the westward road Silvy learns how a recommendation went wrong. Medor has a different problem to solve when the distance from the road to the trees changes.",[
    stop("livraise/visit","Marina’s visit","A second visit to the château","patron carriage","Chapter IX · pp. 131–134",
      "Marina had told Thierry to flatter the man. Now Silvy watches her confront de Thunier. The figure beyond the column belongs to this later visit."),
    stop("livraise/lodge","Hunting lodge","A river on the left","livraise","Chapter IX · p. 135",
      "Back on the road, the party can sometimes see the Livraise to the left. They pass one château after another in the country where members of the court hunt."),
    stop("livraise/coach","The carriage","A night’s delay","carriage aurage","Chapter IX · pp. 131, 135",
      "Marina knows the district and can advise on provisions. Medor has refused to take the carriage on towards Aurage in darkness."),
    stop("livraise/halt","Medor’s halt","Read the ground","aurage road","Chapter IX · pp. 135, 145",
      "Next afternoon the serjeant pulls up beside the carriage and signals the driver. He has spotted a place for an ambush. He stops where the woods angle away from the road."),
    stop("livraise/wood","Edge of the woods","The men in hiding","road","Chapter IX · pp. 143, 145",
      "The Jacquards have moved in single file through the trees. From their hiding place they can see the road. The carriage is still too far away."),
    stop("livraise/arrows","The clearing","Open ground","road rescue","Chapter IX · pp. 145–147",
      "The outlaws charge. Silvy sees what the extra distance means as they run into the arrows of the waiting guards. Medor goes to a fallen man and kills him."),
  ]));
  passages.push(
    gap("Marina’s visit","Hunting lodge","Chapter IX · The women continue their journey."),
    gap("Hunting lodge","The carriage","Chapter IX · The houses are part of the view from the road."),
    gap("The carriage","Medor’s halt","Chapter IX · Medor comes alongside. Silvy remains in the carriage."),
    gap("Medor’s halt","Edge of the woods","Chapter IX · Attention passes from the escort to the outlaws."),
    draw("Edge of the woods","The clearing",[358,889],[337,901]),
  );
  routes.push(journey("Inside the gates","Carpenters close the meeting to outsiders. Inside, a poem brings Laurent’s sword and Medor’s forbidden blade into play. Below, Silvy hears Gauvard call out.",[
    stop("aven/gates","The two gates","Two parties enter","aven gates sons","Chapter XVII · pp. 280–283",
      "New gates open at both ends. Ten enter from each side. Among them is Guiart, fourteen years old. The gates close behind them. The cutaway shows a selection from each party."),
    stop("aven/king","Under the canopy","Two cousins","canopy meeting cousin","Chapter XVII · pp. 281–285",
      "Cloth from tents shields the meeting from the sun. Roch reminds his cousin of his brother’s murder. Laurent answers that he has done what was asked and gone to Rhodias."),
    stop("aven/poet","The poet’s place","The bequest","aven poem","Chapter XVII · p. 288",
      "Over the Aven, in a voice stronger than he expected, Thierry asks what a poet might bequeath so powerful a man."),
    stop("aven/sword","Laurent’s sword","Two steps","canopy duke","Chapter XVII · pp. 288–289",
      "Tent cloth flaps overhead. The duke asks the king to let him kill the poet. With his sword out Laurent takes two steps."),
    stop("aven/dagger","Medor’s dagger","The third step","duke rescue","Chapter XVII · pp. 289–290",
      "The new provost throws the dagger he should never have brought. Laurent never takes the third step. A blade meant for Medor’s heart misses."),
    stop("aven/shore","Below the bridge","Gauvard cries out","riverbank rescue","Chapter XVII · pp. 289–290, 293",
      "From the bank Silvy hears Gauvard call out for Medor. She kneels beside him. Later, feeling him tremble, she asks about words she could hear but could not understand."),
  ],true));
  passages.push(
    draw("The two gates","Under the canopy",[476,855],[507,855]),
    gap("Under the canopy","The poet’s place","Chapter XVII · A new speaker in the same company."),
    gap("The poet’s place","Laurent’s sword","Chapter XVII · The duke responds."),
    gap("Laurent’s sword","Medor’s dagger","Chapter XVII · The view shifts to the provost."),
    gap("Medor’s dagger","Below the bridge","Chapter XVII · The riverbank is a second viewpoint outside the enclosed meeting."),
  );
  routes.push(journey("Two crafts in Sarantium","A city seen from a ship becomes a place to live and work. Silvy learns how to set a mosaic. After her death the poet learns how a toy bird moves.",[
    stop("east/ship","The ship","The crossing","voyage sea riverbank","Epilogue · pp. 295–296",
      "Silvy rests her head on Gauvard’s shoulder as the great city comes into view. Their closeness goes back to the riverbank."),
    stop("east/ruin","Hippodrome","An impossible audience","theatre memory","Epilogue · p. 296",
      "Looking at a ruin, Gauvard asks Silvy to imagine it filled with people cheering the chariots a thousand years ago. She cannot."),
    stop("east/tesserae","Silvy’s work","The background stones","craft","Epilogue · p. 298",
      "Silvy learns to set tesserae in the backgrounds of mosaics for wealthy households. The section shows how individual stones follow the curve of an arch."),
    stop("east/marble","Marble markers","Two names","graves mourn","Epilogue · p. 298",
      "Silvy is buried beside Gauvard. Their names can still be read on the marble floor even though many of the mosaics will disappear."),
    stop("east/toys","Toy workshop","Movable heads and wings","mourn apprentice toy tale","Epilogue · pp. 298–299",
      "Grieving for Silvy, Thierry watches artisans at work and joins a toy shop. Its birds have moving heads and sometimes wings. He likes the legend that birds of this kind once spoke."),
  ]));
  passages.push(
    gap("The ship","Hippodrome","Epilogue · A view of Sarantium from the sea."),
    gap("Hippodrome","Silvy’s work","Epilogue · From the approach by sea to an apprenticeship in the city."),
    gap("Silvy’s work","Marble markers","Epilogue · The marble floor belongs to the burial, in a different place and time."),
    gap("Marble markers","Toy workshop","Epilogue · After Silvy’s death Thierry takes up a new trade."),
  );
  return {
    ...view("", "Ice in Orane",
      "The left study ends at the stairs. At The Lamb, Silvy watches from a third-floor shutter. Six riders behind de Vaux show the least Thierry can see before he hears the full count. Read down the right edge from the thaw to Aurage. Across the foot the Livraise gives way to the Aven and Sarantium. The architecture, distances, costumes, sign, tracks and craft details are illustrative.",
      {chart:"elevation",horizon:K.round(floor*reduction),cartouche:[195,42],scale:{label:"Separate scenes · no common scale"},allEstimated:true},
      "Chapters I–II, VIII–IX, XVII and the epilogue. Lines trace selected movements within a scene. Breaks include sightlines, orders and changes of scene. The wolf tracks illustrate a report. Thierry never meets the wolves here.",routes,urls),
    anchors,scene:panorama,places,passages,
  };
}

// Three staves contract at the side door. The plucked string below
// picks up the narrator’s comparison in unit 65.
function score() {
  const spec = [], red = "red", blue = "teal";
  const rule = (points,tint="ink",weight=1,line="solid")=>spec.push({mark:"rule",points,tint,weight,line});
  const text = (x,y,words,size,style="label",tint="ink")=>spec.push({mark:"text",at:[x,y],text:words,size,style,tint});
  const claim = (id,name,units,note,mark)=>spec.push({...mark,id,name,...cite(units,note),books:[title]});
  const spot = (x,y,r,shape,tint)=>({mark:"dot",at:[x,y],r,shape,tint});
  const card = (x,y,w,heading,caption,tint="ink",size=24)=>({
    mark:"card",box:[x-w/2,y-33,w,66],title:heading,text:caption,tint,size,shape:"plain",
  });
  const {urls,read}=evidence();
  const next=(id,name,keys,locator,note,mark)=>spec.push({...mark,id,name,books:[title],...read(keys,locator,note)});
  text(883,71,"What makes Thierry hope?",42);
  text(883,118,"A poet who lives for laughter waits for the words that follow it.",24,"caption");
  const join=552, middle=310;
  for (const [y,tint,who,act,id,units,note] of [
    [225,blue,"Thierry","Counts in the dark","awake","6–8","He is already awake when the sanctuaries sound the third bells. He can count without seeing."],
    [395,"gold","De Vaux","Hears the last fade","waiting","32–35","Waiting on horseback, the provost hears the end of the same bells. The next sound he expects is the opening of the small door."],
  ]) {
    text(116,y+8,who,28);
    for (const d of [-16,-8,0,8,16]) {
      rule([[193,y+d],[433,y+d],[join,middle+d]],tint,d===0?2.4:1);
    }
    for (const x of [260,304,348]) {
      const mark=spot(x,y,11,x===348?"diamond":"ring",tint);
      if (x===348) claim(id,who+" hears the bells",units,note,mark);
      else spec.push(mark);
    }
    text(302,y+(y<middle?-32:38),act,23,"caption",tint);
  }
  // The third-floor account adds the sound that frames the bells.
  text(116,middle+8,"Silvy",28);
  for(const d of [-16,-8,0,8,16]) rule([[193,middle+d],[join,middle+d]],"ink",d===0?2:1);
  for(const x of [260,304,348]) spec.push(spot(x,middle,10,"ring","ink"));
  next("first-jingle","Before the bells","cast","Chapter I · Silvy wakes",
    "The jingle comes first. When Silvy hears the bells she is already awake, sharing the wide bed upstairs with two people who sleep through it.",
    spot(214,middle,11,"ring",red));
  next("jingle-again","After the bells","cast","Chapter I · Silvy at the shutters",
    "The same sound comes again after the third bell. Silvy gets up to investigate. Her listening has taken us back to a moment the poet and provost have already lived through.",
    spot(394,middle,11,"diamond",red));
  text(304,276,"Third bells",22);
  text(304,359,"A jingle on either side",19,"caption",red);
  claim("door","The side door opens","44–49",
    "A quiet sound brings their accounts together. De Vaux calls for light. The poet who can always find a word stands speechless outside The Lamb.",
    spot(join,middle,25,"diamond",red));
  text(join,234,"The Lamb",27);
  text(join,396,"A door opens",21,"caption");
  for (const d of [-16,-8,0,8,16]) {
    for (const [x0,x1] of [[join+24,902],[997,1354]]) rule([[x0,middle+d],[x1,middle+d]],"ink",d===0?2:1);
  }
  claim("strain","A familiar voice","51–57",
    "Thierry knows this voice from the gallows. Tonight he hears a strain in it. He has no idea what the provost has seen across the river.",
    spot(689,middle,13,"ring",blue));
  text(689,367,"A strain",24);
  text(689,393,"Thierry hears it",19,"caption");
  claim("question","Thierry asks why",60,
    "The poet risks asking the man who holds his life in his hands why he sounds uneasy.",spot(829,middle,15,"diamond",blue));
  text(829,263,"Why?",31);
  claim("pause","The silence","61–62",
    "In the pause Thierry has time to take stock of his whole life. He remembers that people laughed when he meant them to.",
    {mark:"shape",at:[950,middle],path:"M-12 -29L11 -7L0 7L10 26L-11 7L-1 -8Z",fill:"ink",weight:2});
  text(950,372,"Silence",24,"caption");
  claim("laugh","A solitary laugh",63,
    "In a tavern a laugh can win Thierry friends and drinks. Here only de Vaux laughs. His riders keep silent. Thierry still thinks they could kill him on command.",
    spot(1090,middle,19,"circle","gold"));
  text(1090,372,"One laugh",24);
  claim("taverns","The tavern audience","9–10, 17–21",
    "Thierry remembers new verse earning laughter, coins and wine. His habit of naming names also earns enemies.",
    card(1050,188,205,"Taverns","Many voices","gold"));
  claim("riders","The mounted men","54, 63",
    "Thierry can make out at least six men behind the provost. None joins in.",
    card(1260,188,194,"Horsemen","No one joins in"));
  for (const [from,name,units,note] of [
    ["taverns","A familiar reward","9–10, 19, 62–63","In the pause the poet thinks of the laughter he used to draw on purpose."],
    ["riders","A silent audience",63,"The poet hears exactly one man laugh and still fears the others."],
  ]) claim(from+"-echo",name,units,note,{mark:"link",from,to:"laugh",onFocus:"laugh",line:"dashed",weight:2,tint:"gold"});
  claim("admission","The provost’s admission",64,
    "De Vaux confirms that Thierry heard him right. He ties his unease to the reason he has come. Thierry can now imagine another reason for this summons.",
    spot(1275,middle,23,"diamond",red));
  text(1275,264,"He admits unease",23,"label",red);
  // The plucked string springs from the answer. The tilted lines are a
  // metaphor, never an amplitude, duration or reconstruction of the music.
  const apex=[944,488], left=[65,545], right=[1335,545];
  const pluck = (y,tint,weight,line)=>rule([left,[apex[0],y],right],tint,weight,line);
  for (const y of [508,527,545,563,582]) pluck(y,"gold",y===545?2:1.4,"solid");
  pluck(apex[1],red,5,"solid");
  for (const at of [left,right]) spec.push(spot(...at,14,"ring","ink"));
  claim("hope","Thierry’s first hope",65,
    "He says nothing. Kay likens the inward change to a plucked string. Thierry sees a chance that he might escape the cell and the scaffold.",
    spot(...apex,22,"diamond",red));
  claim("reply","Hope follows the answer","64–65",
    "The provost’s words give Thierry a reason to think this visit might concern something beyond his intended theft.",
    {mark:"link",from:"admission",to:"hope",arrow:"end",tint:red,weight:5,bend:"arc",via:[[1264,466]]});
  text(381,474,"The reply strikes a string",38,"label",red);
  text(381,504,"Thierry stays silent.",26,"caption");
  text(938,444,"Hope",40,"label",red);
  // The four cards distinguish what he fears, what the provost offers
  // and what a watcher sees from above. The witnesses never share a voice.
  rule([[44,637],[1356,637]],"gold",1.4);
  claim("fear","The road Thierry fears",65,
    "The Châtelet, Gallows Hill and his weeping mother appear in Thierry’s imagination. The shorter sample ends with him still outside The Lamb.",
    card(195,691,296,"The gallows","Thierry’s fear","ink",25));
  next("choice","A different summons","continuation","Chapter I · after unit 65, the ultimatum",
    "De Vaux offers a horse or arrest. He wants the help of a man who knows the taverns. Thierry lets a clever reply go unsaid and asks for help mounting.",
    card(521,691,285,"An offer to ride","De Vaux’s terms","gold",25));
  next("watcher","Silvy looks down","cast","Chapter I · the third-floor shutters",
    "Silvy hears a jingle before the bells and again after them. When the torches flare, she can see how Thierry stands. She recognizes fear but cannot tell why the men have come.",
    card(851,691,293,"Silvy at the window","A view of the riders",blue,25));
  next("departure","A rider and an empty street","ride cast","Chapter I · p. 11 and Silvy’s vigil",
    "Silvy sees Thierry helped onto the horse. The lights go away towards the river, leaving her in the dark about his destination.",
    card(1196,691,295,"The lights recede","A friend on horseback",red,25));
  next("mounted","The choice becomes visible","continuation ride","Chapter I · the choice and p. 11",
    "Thierry has asked to be lifted onto the horse. Silvy sees the help he gets. The order of the telling takes us back to the bells before we see him mount.",
    {mark:"link",from:"choice",to:"watcher",arrow:"end",tint:"gold",weight:2,onFocus:"choice"});
  text(430,617,"Circles mark sounds. Diamonds mark changes.",19,"caption");
  text(1118,617,"Chapter I · From the bells to the ride",19,"caption");
  // A coda to the opening exchange. Recurrences run from the left,
  // irrespective of the elapsed time between the different performances.
  rule([[44,744],[1356,744]],"gold",1.4);
  text(700,785,"What can he say now?",30);
  const coda=[
    ["lectern","At the lectern","pp. 104–105","He clears his throat","lectern court authority",
      "As advocate for the provost, Thierry watches his hands and wonders whether he can keep his voice as steady. He clears his throat for attention even though he expects to die that day."],
    ["refusal","In Orane","p. 114","He means to stay","plans stayed",
      "Thierry has made plans to leave after the hearing. Now he tells de Vaux how little he wants to run away from the consequences of one day’s speaking."],
    ["listener","At supper","pp. 125–126","Polite murmurs","patron flattery",
      "Marina’s letter finds him a refuge outside Orane. Now another poet has the floor. Bascot de Thunier reads his own work to the table every evening. For weeks the guest contents himself with agreeable noises."],
    ["candour","A direct question","pp. 126–127","An honest answer","flattery patron",
      "De Thunier puts a question so directly that Thierry abandons his usual courtesies. Next morning the steward suggests the guest might enjoy a change of scenery."],
    ["bequest","On the Aven","pp. 288–289","A gift in verse","poem duke",
      "Speaking before the king, Thierry singles out the Duke de Barratin. What can he leave a man so powerful? The duke asks leave to kill him."],
    ["wine","After the bridge","pp. 292–293","Little to say","poem letters",
      "Medor can ride after the encounter. Thierry can count the times his friend has saved him, but the two friends find few words to exchange over their wine."],
    ["toys","In Sarantium","pp. 298–299","Birds that turn","mourn apprentice toy tale",
      "After Silvy dies the poet can no longer write. He finds work making toy birds that turn their heads. He likes the tale that their ancient counterparts could speak."],
    ["reckoning","In Seressa","p. 300","He made poems","farewell poems",
      "Off the ship at Seressa, Thierry allows himself time. Looking back he cannot say how much he and his friends did to prevent a war. He is sure of having made poems."],
  ];
  for(const d of [-9,0,9]) rule([[48,865+d],[1352,865+d]],"gold",d?1:2);
  for(const [i,[id,name,page,action,keys,note]] of coda.entries()) {
    const x=119+i*166, change=[1,3,4,7].includes(i);
    text(x,834,name,20);
    next(id,name,keys,page+" · "+name,note,spot(x,865,13,change?"diamond":"ring",change?red:blue));
    text(x,906,action,19,"caption");
    text(x,934,page,16,"caption","gold");
  }
  for(const [from,to,name,keys,locator,note] of [
    ["lectern","refusal","Counting the risk","lectern stayed","pp. 104–105, 114",
      "At the lectern he expects to pay for his words with his life. When the hearing is over he resists the thought of losing Orane for those same words."],
    ["refusal","listener","Away from the city","knife advice patron","pp. 116–118, 125",
      "An attempt on Thierry’s life brings another warning from the provost. The next account, recalled in darkness, places him at de Thunier’s after his flight."],
    ["listener","candour","A poor bargain","flattery patron","pp. 125–127",
      "The price of hospitality is flattery. Once Thierry stops paying, de Thunier’s steward is ready to send him away."],
    ["bequest","wine","The cost to Medor","duke rescue letters","pp. 289–293",
      "Medor intervenes when Laurent draws his sword. A second weapon narrowly misses Medor’s heart. Later the poet can sit beside him over a drink."],
    ["toys","reckoning","An inventory","apprentice homeward poems","Epilogue · pp. 299–300",
      "Before leaving Sarantium Thierry works with his hands. At the end he takes stock of what he has made with words."],
  ]) next(from+"-after",name,keys,locator,note,{mark:"link",from,to,onFocus:from,arrow:"end",tint:red,weight:3});
  return view("-score","After the laugh",
    "Read from the third bells to the break for silence. Select the single laugh to compare the two audiences. The string below gives shape to Thierry’s first hope. Compare the watcher’s account below it. The final staff follows Thierry’s voice from court to the last page.",
    {chart:"diagram",archetype:"board",cartouche:[229,106],preferDark:true,spec},
    "Chapter I. Numbered units count the short sample’s heading and divider. The Ace preview supplies the choice and Silvy’s view. The last staff draws on selected passages through the epilogue. The spacing marks turns in the story. Pitch, volume and duration remain open.",[],urls);
}

// The horizontal unit is a turn in the telling. The only alignment before
// the side door is the same peal heard in three parts of the chapter.
function timeline() {
  const books = [title], room = "room", door = "door", road = "street";
  const scenes = [
    ["awake","Already awake",1,room,"7–8","Thierry counts the bells from bed. He often composes in the dark."],
    ["verse","Laughter for verse",2,room,"9–10, 17–21","He remembers a successful recitation. Silvy asked why loving Orane gave him pain. His quick tongue failed him for a moment."],
    ["stairs","Downstairs",3,room,"27–30","Thierry imagines Silvy challenging his choice of words. He closes the door softly and goes down."],
    ["waiting","Last of the bells",1,road,"32–35","The narrative goes back to the bells. The provost has already been waiting when he hears them die away."],
    ["body","A body across the river",4,road,"37–40","De Vaux remembers the summons to see a body. Someone has identified it. The reader has yet to hear the name."],
    ["war","Fear of civil war",5,road,"41–43","The provost thinks what might happen when the city learns of the death in the morning. Thierry has no access to this fear."],
    ["opening","The side door",6,door,"44–45","The small door opens as the provost expected. At his word three torches flare.","convergence"],
    ["maar","Maar has talked",7,door,"47–49","The provost addresses Thierry by name and tells him what Lambert Maar has done. This report leaves the body across the river unnamed."],
    ["strain","A strained voice",8,door,"51–57","The voice Thierry knows from the gallows sounds different tonight.","discovery"],
    ["why","Why the unease?",9,door,60,"Thierry asks the provost why he sounds so disturbed."],
    ["pause","Silence",10,door,"61–62","The answer takes long enough for Thierry to weigh the pleasures of his short life."],
    ["laugh","One man laughs",11,door,63,"The sound is bitter. Every rider behind de Vaux keeps quiet."],
    ["admission","De Vaux admits it",12,door,64,"He tells Thierry his unease has to do with the very reason he came.","revelation"],
    ["hope","A chance to live",13,door,65,"Thierry says nothing, but he can now imagine an outcome other than the cell and the gallows.","revelation"],
  ];
  const {read,urls,indices}=evidence();
  const members={},events=[];
  const household="household",crown="crown";
  function point(id,name,t,track,who,source,date,note,kind="milestone") {
    const support=source==="chapter"?cite(date,note):read(source,date,note);
    members[id]=who.split(" ");
    events.push({
      id,name,t,track,kind,readingOrder:events.length+1,books,segment:"life",
      major:kind!=="milestone"||id==="laugh",date:source==="chapter"?(Number.isInteger(date)?"Unit ":"Units ")+date:date.split(" · ").filter(d=>/^pp?\./.test(d))[0]||"Chapter I",
      ...support,
    });
  }
  for(const [id,name,t,track,units,note,kind] of scenes) {
    const who=track===room||id==="hope"?"villar":track===road?"vaux":"villar vaux";
    point(id,name,t,track,who,"chapter",units,note,kind);
  }
  point("offer","Horse or arrest",14,door,"villar vaux","continuation","Chapter I · the ultimatum",
    "De Vaux has ten men with him. He needs someone clever who knows the taverns before daybreak. Thierry checks a retort and agrees to ride.");
  point("jingle","Silvy wakes",1,household,"silvy","cast","Chapter I · before and after the bells",
    "A sound outside brackets the three bells. Silvy, unlike the two people asleep beside her, gets up to look.");
  point("shutters","The shutters",6,household,"silvy","cast estate","Chapter I · p. 11",
    "Through the shutters Eudes has hinged, Silvy sees Thierry emerge into torchlight. His stance tells her he is afraid.","discovery");
  point("mount","Leaving The Lamb",15,door,"villar silvy vaux","cast ride","Chapter I · p. 11",
    "From the window Silvy sees her friend helped onto a horse. She follows the lights with her eyes until they disappear towards the river.","divergence");
  point("bed","Back to Anni",16,household,"silvy","room cast","Chapter I · p. 12",
    "Silvy goes back to the warm bed but worries about Thierry. She wishes for more of her mother’s power to see beyond the ordinary world.");
  point("victim","Rollin named",17,road,"vaux villar","ride task regent","Chapter II · pp. 17–18",
    "The provost answers the question about the victim. Thierry grips his reins. The dead man is the king’s brother and acting regent.","revelation");
  point("cordon","Close the street",18,road,"vaux medor","watch flight","Chapter II · pp. 19–20",
    "Claquin points uphill. De Vaux orders Medor to close the street above and below the place of the attack.");
  point("vouch","At Gauvard’s door",19,road,"villar medor","uncle","pp. 79–82 · the uncle’s visitor",
    "Medor vouches for Thierry. His uncle knows they have come about Rollin’s murder and says a choice lies ahead for de Vaux.");
  point("council","Bianca asks",20,crown,"vaux villar court","counsel","p. 96 · the provost’s counsel",
    "The queen asks whether Barratin’s army will determine what happens next. Thierry watches the provost go pale.");
  point("hearing","The hearing",21,crown,"court vaux villar","court battle","p. 104 · before the queen",
    "The soldier and city officer asks the court to allow an advocate to speak for his office. Thierry hears him make the request.");
  point("lectern","A public voice",21.5,crown,"villar","lectern authority","pp. 104–105, 128 · the lectern and the later claim",
    "Thierry wonders whether his voice will be steady. When the cleric of Aurage threatens him, he can claim to have spoken before the queen for the provost.");
  point("sentence","A year away",22,crown,"court laurent","hearing","p. 114 · Barratin’s terms",
    "Barratin accepts a year away and a penitential pilgrimage to Rhodias. The terms leave him free to return.","divergence");
  point("plans","Thierry’s plans",23,room,"villar","plans","p. 114 · after the hearing",
    "Thierry has begun making reluctant plans to leave the city. The passage supplies a plan and no departure date.");
  point("stay","Staying put",24,room,"villar vaux","stayed protection","pp. 114–115 · Thierry’s answer",
    "Thierry cannot bear to leave Orane over words spoken at the lectern. He tells the provost so. De Vaux insists on assigning a guard who will wear no livery.");
  point("knife","A knife in the dark",25,road,"villar","knife whiteHart sprint side","pp. 116–117 · by The White Hart",
    "Weeks pass. It is full spring when someone tries to knife Thierry. He pays a man outside an inn to run and hides in the shadows at a second side door.");
  point("advice","Leave Orane",26,road,"vaux villar","late advice","pp. 117–118 · behind the desk",
    "The guard arrived too late. De Vaux asks Thierry to go away for a while and stay in touch. His officers cannot guard the poet in the life he wants to lead.");
  point("escort","Eight guards",31,household,"silvy medor","room uncle carriage","pp. 121–122 · the carriage",
    "The queen doubles the mounted escort. Silvy rides in the carriage with Marina while Gauvard’s nephew travels with the party.");
  point("flight","Marina’s letter",27,room,"villar","patron","p. 125 · remembered in captivity",
    "The narrative looks back. Thierry has fled Orane with a letter of introduction from Marina di Seressa. Bascot de Thunier welcomes the visitor.");
  point("table","The host’s poems",28,room,"villar","patron flattery","pp. 126–127 · the evening readings",
    "After weeks of empty compliments, a direct question wrings an honest answer from the guest. The steward invites him to move on next morning.");
  point("dungeon","An unwelcome stay",29,room,"villar","cleric aurage carrying","pp. 127–129 · the cleric’s château",
    "Two days later he reaches the high cleric of Aurage. He has carried a letter for de Thunier. Now he is the cleric’s prisoner.");
  point("thunier","At de Thunier’s",32,household,"silvy medor","room carriage","pp. 131–133 · the château",
    "Marina directs Medor through familiar country. Silvy, uncertain whether a rescue is possible, sees Marina slap de Thunier and hand him an envelope.");
  point("freedom","A change of fortune",32.5,room,"villar","cell aurage","pp. 136–138 · the departure from Aurage",
    "A little light reaches Thierry through a high window. Suddenly there is a hot bath and a pressing need for him to go away.");
  point("jacquards","An ambush",33.5,household,"silvy medor","rescue","pp. 145–147 · the Jacquards",
    "Medor has stopped the carriage. Silvy sees the Jacquards running over open ground into waiting arrows. The serjeant finishes a fallen outlaw with his sword.","battle");
  point("arrow","A shot at de Vaux",34,road,"vaux","arrow","p. 150 · a warning shout",
    "One of the serjeants shouts a warning as the provost rides out. De Vaux throws himself forward in the saddle and survives the shot.");
  point("archer","The name he gives",35,road,"vaux court","arrow","p. 156 · report to the queen",
    "The archer names Barthelmy. De Vaux tells Bianca that his men caught Barthelmy trying to get out of Orane.");
  point("message","Peire speaks",36,crown,"court broche","message","p. 170 · the message",
    "Jeanette gets word to the palace through her brother. Bianca summons Gauvard to listen to Peire as well.");
  point("prince","Girald stays",37,crown,"court","heir","p. 170 · departure",
    "Two mornings later the party sets out west for Chervaux. The young heir remains under guard in Orane.");
  point("landing","Hardan inland",37.5,road,"enemy","invasion","p. 170 · news of the fleet",
    "The Anglcyn fleet has suffered badly, but the invaders are on land and still moving. Reports place them southeast of Calienne.");
  point("welcome","Roch answers",38,crown,"court broche","return uncle","p. 175 · Jeanette and Roch",
    "The king straightens and speaks. Jeanette welcomes him back. Gauvard realizes that, like the queen, he is weeping.","revelation");
  point("archers","The archers",41,road,"vaux enemy","battle invasion deception lysbet","pp. 191–194, 197 · the field and the correction",
    "What the army believes to be the Maiden’s death shows it where to find Hardan. Fighting as constable, de Vaux uses bowmen at the edge of the trees against the invaders.","battle");
  point("ransom","Jarl’s advantage",43,crown,"enemy","ransom heir","pp. 194, 246 · the brothers",
    "Hardan is captive. Jarl is already calling himself king and has little incentive to ransom his brother.");
  point("withdrawal","A night ride",39,road,"broche","escape","p. 195 · the previous night",
    "As the narrator later reveals, Peire, Jeanette and their younger brother Eran leave the meadow under cover of darkness. They have two horses between them.");
  point("pyre","Lysbet named",40,road,"broche enemy","deception pyre lysbet","p. 197 · the unnamed captive",
    "The Anglcyn capture a young woman with the hair and eyes they expect. She dies on their pyre. Only after recounting her death does the narrator name her as Lysbet Guerin.","death");
  point("mill","The miller’s daughter",43.5,road,"broche","inherit mill","p. 197 · the brothers’ futures",
    "The narrator looks ahead. Both brothers know the ways of a mill from their father. Peire and his wife inherit one. Eran rides away and passes out of the story.");
  point("ambition","The absent duke",44,crown,"laurent","return hearing regent","pp. 215–218 · Laurent’s reckoning",
    "The duke remembers how the queen’s inquiry undid his plans. The victory over Hardan complicates his position further.");
  point("estate","Eudes returns",45,household,"silvy","estate room","p. 224 · the farm and mill",
    "His father’s death has kept Eudes away from The Lamb. Silvy manages its affairs until he returns with news of the family property.");
  point("father","Calling him father",46,room,"villar","parents family","pp. 229–230 · Adelie’s tears",
    "Thierry asks to call Ambroise father. He honours Rochon’s memory even as he acknowledges the life the cleric has given him.","revelation");
  point("two-realms","Two realms",47,crown,"laurent","throne","p. 248 · the crown",
    "Laurent imagines once more the possibility of joining Barratin and Ferrieres under his rule.");
  point("march","Two sons",48,crown,"laurent","govern sons","p. 262 · the duke’s march",
    "Arnoul gets a first lesson in government at home. Laurent takes the younger Guiart with him to learn war.");
  point("precaution","Fast riders",48.5,road,"villar medor","rescue","p. 273 · preparations",
    "Medor receives orders to put a precaution into effect and use fast riders. Thierry looks at his friend, shaken.");
  point("request","Silvy’s choice",49,room,"villar silvy","parents","p. 275 · the offer to decline",
    "Thierry offers to decline if Silvy asks him to. He cannot answer for his father. She resists having the choice put on her.");
  point("seer","Silvy visits",50,household,"silvy","estate sight","pp. 276–277 · Gauvard’s room",
    "Eudes suggests time away from the tavern. Soon Silvy stands before Gauvard, who recognizes her from The Lamb and Chervaux.");
  point("cousins","On the Aven",51,crown,"court laurent","sons meeting","pp. 280–284 · the meeting",
    "Laurent brings Guiart to the meeting. The duke greets his cousin without ceremony and recognizes at once that the king is lucid.","convergence");
  point("bequest","The bequest",52,door,"court laurent villar","poem letters","p. 288 · Thierry’s poem",
    "Thierry asks in verse what a poet could possibly leave the powerful duke. Laurent asks Roch to let him kill the speaker.");
  point("dagger","Medor steps in",53,door,"villar medor laurent","duke rescue","pp. 289–290 · the hidden blades",
    "Laurent draws and takes two steps. Medor, now provost, throws a forbidden dagger. A second blade meant for Medor’s heart misses its mark.","convergence");
  point("wine","A drink together",54,door,"villar medor","poem letters","pp. 292–293 · after the bridge",
    "Medor can ride. Thierry counts the times his friend has saved him. The two men find they have little to say over their wine.");
  point("passage","East by sea",55,household,"silvy villar","voyage sight sea memory","Epilogue · pp. 295–296",
    "Four travellers approach Sarantium by sea. Gauvard has known the city before. He asks Silvy to picture its Hippodrome a thousand years earlier.","jump");
  point("home","Orane remembered",56,room,"villar","voyage loss","Epilogue · p. 297",
    "Thierry would have stayed in the west had his parents still been alive. Now, writing in Sarantium, he finds that distance sharpens his memory of home.","revelation");
  point("tesserae","A mosaicist",57,household,"silvy","craft","Epilogue · p. 298",
    "In time Silvy is allowed to place the background stones of mosaics for wealthy households. Many of the works will be lost when the city falls.");
  point("graves","Names in marble",58,household,"silvy","graves mourn","Epilogue · p. 298",
    "Silvy lies buried beside Gauvard. The two names are still visible on the flat markers. The affection between them grew after the riverbank.","death");
  point("workshop","The toy shop",59,room,"villar","mourn apprentice","Epilogue · pp. 298–299",
    "After Silvy’s death Thierry cannot write. He studies other people’s work at the doors of workshops and takes a job making toys.");
  point("parting","Time to go",60,door,"villar medor","homeward","Epilogue · p. 299",
    "Thierry tells Medor that he is going home. He leaves Sarantium years before the city falls.","divergence");
  point("walls","On the walls",64,road,"medor","walls","Epilogue · p. 299",
    "Medor stays in Sarantium and finds happiness there. Far in the future, as an old man, he dies defending the city beside its last emperor.","death");
  point("seressa","Seressa",61,room,"villar","farewell","Epilogue · p. 300",
    "Getting off the ship in Seressa, Thierry realizes he need not hurry back. He allows himself time in the city.");
  point("reckoning","His poems",62,room,"villar","poems","Epilogue · p. 300",
    "Thierry measures what he and his friends may have done to avert war against the one thing he can say with certainty. He made poems.");
  const sessions=events.map(e=>({
    id:"at-"+e.id,eventId:e.id,name:e.name,region:e.track,segment:e.segment,t0:e.t,t1:e.t,books,members:members[e.id],
  }));
  const strands=[
    ["villar","Thierry Villar",room,"#126456","From the borrowed bed to poems written far from Orane. The two questions in Chapter I prepare a poet to listen as well as speak."],
    ["vaux","Robbin de Vaux",road,"#974530","The man at the door goes on to direct the inquiry and command the defence against Hardan."],
    ["silvy","Silvy Gautier",household,"#79522b","The watcher at the shutters takes the road herself with Marina and eventually sails east."],
    ["medor","Medor Colle",road,"#435992","A serjeant receives orders in the Street of the Linenmakers. On the Aven he is provost."],
    ["court","The crown of Ferrieres",crown,"#79304f","Bianca hears the case and receives Jeanette’s message. Roch can answer for himself when his cousin returns."],
    ["laurent","Laurent de Barratin",crown,"#765616","A year away still leaves open the question of his return. His ambitions survive changes at home."],
    ["broche","The Maiden of Broché",crown,"#28687e","Jeanette’s message, the night ride with her brothers and the substitution kept secret after the battle."],
    ["enemy","The Anglcyn",road,"#47483b","From the landing to the capture of Hardan and Jarl’s assumption of the royal title."],
  ];
  const routeFor=id=>events.filter(e=>members[e.id].includes(id)).sort((a,b)=>a.t-b.t);
  const ribbons=strands.map(([id,label,region,color,note])=>{
    const rows=routeFor(id);
    return {id,label,region,color,tStart:rows[0].t,tEnd:rows.at(-1).t,note};
  });
  const routes=ribbons.map(({id,label:name,note})=>{
    const rows=routeFor(id);
    return {name,note,stops:rows.map(e=>e.name),major:["villar","vaux","silvy"].includes(id),refs:[...new Set(rows.flatMap(e=>e.refs))]};
  });
  const connect=(from,to,kind,label,source,locator,note)=>({from,to,kind,label,books,...read(source,locator,note)});
  const geography={
    chart:"timeline",archetype:"braid",cartouche:[290,36],calendar:"The bells in Orane to the walls of Sarantium",
    chronology:{
      basis:"Positions follow shifts in attention across three parts. Chapter I aligns the room, street and third floor at one peal. The epilogue anticipates Medor’s death before returning to Thierry’s voyage.",
      uncertainty:"The bells give no clock hour. Thierry plans to go but stays on p. 114. De Vaux renews his warning on p. 118. Neither passage dates his departure. Page 125 confirms the flight reported by Publishers Weekly.",
      travel:"Reading order returns to the third bells and leaps ahead to the fall of Sarantium. The gaps between later scenes can span years. Silvy watches the departure from a distance.",
      refs:indices("chapter cast plans stayed advice review patron inherit carriage voyage homeward walls"),
    },
    scale:{unit:"moment",xLeft:159,xRight:1364,segments:[{id:"life",t0:0,t1:65,mode:"linear"}]},
    axis:{label:"Episodes",ticks:[[1,"Bells"],[6,"Door"],[13,"Hope"],[18,"Inquiry"],[26,"Advice"],[33,"Ambush"],[38,"Roch"],[46,"Family"],[51,"Aven"],[56,"East"],[62,"Poems"]].map(([t,label])=>({t,label,major:true}))},
    regions:[
      {id:household,label:"Silvy",sublabel:"Window and road",tint:"#79522b"},
      {id:room,label:"Thierry",sublabel:"A poet’s thoughts",tint:"#126456"},
      {id:door,label:"Encounter",sublabel:"Door and bridge",tint:"#98432e"},
      {id:road,label:"Service",sublabel:"In city and field",tint:"#435992"},
      {id:crown,label:"The crown",sublabel:"Claim and rule",tint:"#79304f"},
    ],
    ribbons,events,sessions,
    annotations:[
      {at:[297,643],width:161,title:"Two questions",
        text:"Silvy once asked why it hurt to love Orane. Thierry paused. When he asks de Vaux what troubles him, the pause belongs to the provost."},
      {at:[262,800],width:239,title:"A warning · p. 118",
        text:"Thierry stays in Orane until an attempt on his life. By p. 125 we know he fled with Marina’s letter. The day he left remains open."},
    ],
    links:[
      connect("body","war","causal","Morning news","chapter","Chapter I · units 37–43","The identity of the dead man makes de Vaux fear civil war when the news gets out."),
      connect("strain","why","causal","A risk","chapter","Chapter I · units 54–60","A change in the familiar voice gives Thierry a question of his own."),
      connect("admission","hope","causal","His answer","chapter","Chapter I · units 64–65","Thierry’s hope begins with what the provost says after laughing."),
      connect("offer","mount","causal","The choice","continuation cast","Chapter I · ultimatum and window","Thierry asks for help mounting. Silvy sees him lifted onto a horse."),
      connect("hearing","plans","causal","After court","plans","p. 114 · after the hearing","Thierry has begun thinking seriously of leaving in the wake of the hearing."),
      connect("knife","advice","causal","Safety in Orane","knife guards advice","pp. 116–118 · after the attack","The attack drives Thierry to the provost’s house. De Vaux wants him out of the city for a time."),
      connect("table","dungeon","causal","A new host","patron cleric aurage","pp. 126–129 · sent on his way","The steward directs Thierry west to the high cleric. The poet delivers a letter and finds himself imprisoned."),
      connect("arrow","archer","causal","A captured archer","arrow","pp. 150, 156 · the report to Bianca","Once taken, the archer gives the provost’s men the name that leads them to Barthelmy."),
      connect("archers","ransom","causal","A captive king","battle ransom","pp. 192–194 · the battle and its aftermath","The defeat leaves Jarl room to consolidate his claim to his brother’s throne."),
      connect("graves","workshop","causal","Grief","mourn apprentice","Epilogue · pp. 298–299","Unable to find words after Silvy’s death, Thierry turns to a different craft."),
      connect("bequest","dagger","causal","A deadly insult","poem duke","pp. 288–289 · the Aven","Laurent takes offence at Thierry’s poem and draws his sword. The new provost acts."),
    ],
  };
  geography.dynamic={
    projections:["story","reading"],defaultProjection:"story",timeUnit:"moment",
    actors:ribbons.map(({id,label,color})=>({id,label,color,kind:["court","enemy","broche"].includes(id)?"group":"character"})),
  };
  return view("-timeline","Three hearings of the bells",
    "Thierry and de Vaux hear the same peal on opposite sides of a door. A third listener looks down from above. Their stories separate after the inquiry. At the Aven the man who saves the poet is another provost.",
    geography,"Selected scenes from the excerpt, the longer Ace preview and indexed passages through page 300. The epilogue opens the view east to Sarantium. The spacing measures narrative turns, leaving calendar intervals open.",routes,urls);
}

// The court is above the double rule. The middle row juxtaposes two
// kingdoms and two households. Only labelled links give them a connection.
function kin() {
  const {urls,read,indices}=evidence();
  const nodes=[],edges=[],unions=[];
  const names={};
  function person(id,x,y,name,epithet,house,keys,locator,note,more={}) {
    names[id]=name;
    nodes.push({id,name,at:[x,y],house,epithet,w:y===451?150:174,h:58,size:15,...read(keys,locator,note),...more});
  }
  function tie(label,keys,locator,note,pinLabel=true) {
    const src=indices(keys).map(i=>"["+(i+1)+"]").join(" ");
    return {label,pinLabel,note:locator+" "+src+" · "+note};
  }
  const link=(from,to,kind,...args)=>edges.push({from,to,kind,...tie(...args)});
  const pair=(a,b,x,y,kind,label,keys,locator,note,children=[])=>unions.push({
    partners:[a,b],kind,at:[x,y],...(children.length?{children}:{}),...tie(label,keys,locator,note,false),
  });
  const cast="Characters · ", court=cast+"Ferrieres", lamb=cast+"The Lamb", family=cast+"Villar", colles=cast+"provost and serjeants";
  const focus={major:true,solid:true};
  person("barille",440,83,"Duke de Barille","Royal uncle","crown","cast",court,
    "One of the king’s two uncles at the council table. Kay lists both among the advisers, reserving the acting regency for Roch’s brother.");
  person("regnault",663,83,"Duke de Regnault","Royal uncle","crown","cast",court,
    "Regnault, like Barille, advises his nephew. The list leaves their exact line of descent unstated.");
  person("rollin",954,83,"Rollin","Duke de Montereau","crown","cast regent widow",court+" · pp. 18, 232",
    "Roch’s brother governs when Roch cannot. It is the death of this man, with a scarcely grown son of his own, that makes the provost fear civil war.");
  person("bettina",1245,83,"Bettina","Duchess de Montereau","crown","cast widow",court+" · p. 232",
    "The cast names Rollin’s wife. A much later glimpse of the widowed household shows what the loss of its head means for its future.");
  person("aribert",116,210,"Burkard van Aribert","The duke’s adviser","barratin","cast",cast+"Barratin",
    "The count advises Laurent. The appointment distinguishes him from the two sons who might inherit their father’s power.",{w:186});
  person("laurent",335,210,"Laurent the Bold","Duke de Barratin","barratin","cast throne meeting",cast+"Barratin · pp. 248, 284",
    "The king’s cousin sees a chance to join Ferrieres to his own duchy. On the bridge he has to reckon with a king he can see is lucid.",focus);
  person("roch",610,210,"King Roch","Ferrieres","crown","cast return",court+" · p. 175",
    "Periods of incapacity leave room for a regent. Jeanette welcomes the king back as Bianca and Gauvard weep.",focus);
  person("bianca",863,210,"Bianca di Rizzetto","Queen of Ferrieres","crown","cast message",court+" · p. 170",
    "From Batiara, Bianca is Girald’s mother. When a message reaches her from Jeanette, she calls Gauvard Colle to hear it.");
  person("montereau",1100,210,"Rollin’s son","Near his majority","crown","widow","p. 232 · the guard’s choice",
    "He has almost come of age. He hates the Barratins for his father’s murder and for putting his own prospects in jeopardy.");
  person("arnoul",132,326,"Arnoul","Left to govern","barratin","cast govern",cast+"Barratin · p. 262",
    "Laurent leaves Arnoul to govern at home, despite the young man’s reluctance. His father expects him to learn with advisers at hand.");
  person("guiart",383,326,"Guiart","In the field at fourteen","barratin","sons","pp. 262, 280–282 · Laurent’s march",
    "Laurent brings his younger son to learn soldiering. While his father weighs what the meeting might bring, Guiart spots fish below the bridge.");
  person("girald",736,326,"Prince Girald","Heir to Ferrieres","crown","cast heir",court+" · p. 170",
    "Roch and Bianca’s son remains under guard in Orane as the court sets out for Chervaux. A prince can be heir while someone else governs.");
  person("clare",1267,326,"Clare","Marina’s mother","poets","cast",cast+"Marina di Seressa",
    "The cast gives Marina a mother, Clare, and a neighbour, Alaina. Only the former belongs on her line of descent.");
  person("marina",1034,326,"Marina di Seressa","Poet at court","poets","cast carriage",cast+"Marina di Seressa · pp. 131–133",
    "Marina knows the country near the Livraise. On the journey with Silvy she tells Medor where to arrange provisions and confronts de Thunier.");
  person("lysbet",558,326,"Lysbet Guerin","Of Cassaude","broche","cast deception pyre lysbet","Characters · Broché · p. 197",
    "Wearing armour and a helmet, she is taken for Jeanette and burned alive. Kay supplies her name after recounting how the secret of the meadow was kept.",{w:144});
  person("queen",101,451,"Hardan’s wife","Former queen","angland","queen retreat","pp. 194–195 · the retreat",
    "Jarl sends his brother’s wife to a distant house of the Daughters of Jad. She rises to a position of importance there.");
  person("hardan",295,451,"Hardan V","King of the Anglcyn","angland","cast invasion heir",cast+"Anglcyn · pp. 170, 246",
    "His fleet suffers heavily but his forces continue inland. The later glimpse of Hardan in the Châtelet makes his brother’s title a live question.");
  person("jarl",500,451,"Jarl","His brother","angland","ransom","p. 194 · negotiations",
    "Jarl has begun calling himself king. The thought of giving the throne back removes any urgency about paying his brother’s ransom.");
  person("eran",703,451,"Eran","Brother of Jeanette","broche","cast escape inherit",cast+"Broché · pp. 195, 197",
    "The younger brother leaves the meadow with the others. Kay takes leave of Eran on horseback one morning. Even the narrator cannot tell us what became of him.");
  person("jeanette",900,451,"Jeanette","The Maiden of Broché","broche","cast return",cast+"Broché · p. 175",
    "Jeanette approaches the king. The words she addresses to him are a welcome, as though he had returned from far away.");
  person("peire",1096,451,"Peire","Messenger","broche","cast peire message escape mill",cast+"Broché · pp. 169–170, 195, 197",
    "Peire rides to Orane for his sister and later prevails on her to leave the meadow. He and Eran know milling from their father in Broché.");
  person("mill",1291,451,"Miller’s daughter","Peire’s wife","broche","inherit","p. 197 · after the battle",
    "She and Peire inherit the mill together and bring up a family there. The narrator gives her a place in the story of the brothers without naming her.");
  link("barille","roch","kin","Uncle","cast",court,"Barille advises his nephew.");
  link("regnault","roch","kin","Uncle","cast",court,"Regnault also serves on the council.");
  link("rollin","roch","kin","Brothers","cast",court,"When Roch is ill, Rollin acts for him.");
  link("laurent","roch","kin","Cousins","cast meeting",court+" · p. 284","The rivals face each other on the Aven.");
  link("aribert","laurent","bond","Counsel","cast",cast+"Barratin","Burkard is the duke’s principal adviser.",false);
  link("laurent","arnoul","parent","Father","cast govern",cast+"Barratin · p. 262","Arnoul remains behind to govern.");
  link("laurent","guiart","parent","Father","cast sons",cast+"Barratin · p. 262","His father takes him along to learn war.");
  link("clare","marina","parent","Mother","cast",cast+"Marina","Clare is mother to the court poet.",false);
  link("bianca","marina","bond","Court","carriage","p. 131 · Silvy’s account","Silvy understands the queen and Gauvard have asked Marina to help.");
  link("hardan","jarl","kin","Brothers","ransom","p. 194 · terms","Hardan’s captivity gives his brother a crown.");
  link("lysbet","jeanette","bond","In her place","deception lysbet","p. 197 · the meadow","The woman taken for Jeanette is Lysbet. The two have the same colour of hair and eyes.");
  link("eran","jeanette","kin","Siblings","cast",cast+"Broché","Eran is one of the two brothers.");
  link("peire","jeanette","kin","Siblings","cast message",cast+"Broché · p. 170","Peire speaks for his sister at court.");

  person("eldest",120,596,"Eudes’s father","The family property","friends","estate","p. 224 · Eudes returns",
    "After his burial Eudes settles the future of the farm and mill. For Silvy the estate means a longer spell in charge of the tavern.");
  person("sight",357,596,"Silvy’s mother","The sight","friends","cast","Chapter I · after the riders leave",
    "Unable to tell where the men have taken Thierry, Silvy lies awake wishing she had more of her mother’s power of sight.");
  person("rochon",600,596,"Rochon Larraigne","Thierry’s father","family","chapter parents","Chapter I · unit 14 · p. 230",
    "Thierry was too young to know him when he died after a fall. Thierry later promises to honour Rochon even as he asks another man to be his father.");
  person("mother",838,596,"Adelie","Thierry’s mother","family","chapter family parents","Chapter I · units 14–15, 47, 65 · pp. 38, 230",
    "She brought Thierry to Orane and credited Jad with their survival. At the side door he imagines her tears on Gallows Hill. On page 230 she weeps as he speaks to Ambroise.",{aliases:["Thierry’s mother"]});
  person("husband",1095,596,"Ambroise Villar","Cleric and stepfather","family","chapter cast family office",family+" · Chapter I · units 14–15 · pp. 38, 268",
    "The chapter calls him stepfather, the character list adoptive father. He gave Adelie and Thierry his name. He eventually accepts charge of the university sanctuaries.",{aliases:["Her husband","Thierry’s stepfather"]});
  person("eudes",120,738,"Eudes","Owns The Lamb","friends","cast estate",lamb+" · Chapter I · shutters · p. 224",
    "Eudes made the folding shutters through which Silvy watches the riders. On returning from his father’s burial he tells her how he arranged the property.");
  person("silvy",370,738,"Silvy Gautier","Watches the riders","friends","chapter cast room craft graves child","Chapter I · units 6, 17–21, 27–29 and the shutter scene · pp. 224, 298",
    "She lends Thierry her bed and questions him about Orane. Later she runs The Lamb for Eudes. She and Thierry hope in vain for a child. In Sarantium she learns mosaic work. Her grave lies beside Gauvard’s.",{...focus,aliases:["Silvy"]});
  person("villar",753,738,"Thierry Villar","Poet and adopted son","family","chapter family parents","Chapter I · units 6, 14–15, 47, 60–65 · pp. 38, 230",
    "De Vaux knows the household Thierry hoped to keep out of this night’s trouble. Much later the poet asks the man who gave him a surname for leave to call him father.",focus);
  person("vaux",1055,738,"Robbin de Vaux","Provost, then constable","street","chapter continuation battle","Chapter I · units 32–35, 44–64 and the offer of a horse · pp. 192, 194",
    "The provost knows the family’s address and respects Ambroise. He wants a man known in taverns. In the field he commands the men who fight Hardan.");
  person("maar",1270,738,"Lambert Maar","Thief","street","chapter cast","Chapter I · units 47–49, 65 · Characters",
    "A tavern report leads to his arrest, according to de Vaux. Thierry curses his loose tongue, though he hears only the provost’s account.");
  person("anni",120,880,"Anni","Works at The Lamb","friends","room house","Chapter I · p. 12 · p. 224",
    "Anni asks who has first claim on Silvy’s friendship. When she learns of Eudes’s property she wonders whether she might ask him to marry her.");
  person("jolis",591,880,"Jolis de Charette","Thierry’s former lover","friends","cast chapter",lamb+" · Chapter I · units 21, 62",
    "Silvy had warned him about Jolis. While he waits for the provost to answer, the poet still counts Jolis among his few regrets.");
  person("medor",938,880,"Medor Colle","Serjeant, then provost","street","cast uncle duke walls",colles+" · pp. 79–80, 289, 299",
    "As a senior serjeant Medor vouches for Thierry at his uncle’s door. On the bridge it is Medor who bears the title of provost and who acts to save the poet. Many years later he dies on the walls of Sarantium.",focus);
  person("gauvard",1245,880,"Gauvard Colle","The half-world","street","cast uncle rescue graves",colles+" · pp. 79–82, 289–290, 298",
    "He receives his nephew and Thierry during the inquiry into Rollin’s murder. Down on the riverbank he cries out as Medor intervenes on the bridge. The affection between him and Silvy dates from that riverbank.");
  link("rochon","villar","parent","Father","chapter","Chapter I · unit 14","Rochon died before the move.");
  link("mother","villar","parent","Mother","chapter","Chapter I · unit 14","She brought him to Orane.");
  link("husband","villar","adoptive","Adoption","cast family",family+" · p. 38","Ambroise gives Adelie and Thierry his name.");
  link("sight","silvy","parent","Mother","cast","Chapter I · Silvy awake","She wishes she had more of her mother’s sight.");
  link("eldest","eudes","parent","Father","estate","p. 224 · burial","His death draws Eudes away from the tavern.");
  link("eudes","silvy","bond","Entrusts","room","p. 224 · The Lamb","Silvy manages affairs in his absence.");
  link("silvy","villar","bond","Trust and love","chapter parents child","Chapter I · units 6, 17–21 · pp. 275, 298","They set limits to protect their friendship. Much later Thierry knows he loves her. They consult physicians in the east but never have a child.");
  link("vaux","villar","bond","Questions","chapter","Chapter I · units 47–49, 60–64","Thierry hears the strain and asks a question of his own.");
  link("vaux","maar","bond","Arrest","chapter","Chapter I · unit 49","De Vaux says he ordered Maar taken in.",false);
  link("vaux","medor","bond","Office","cast duke",colles+" · p. 289","The senior serjeant later holds the office of provost.");
  link("medor","villar","bond","Defence","duke","p. 289 · the Aven","Medor steps up beside his friend.");
  link("gauvard","medor","kin","Uncle","uncle","pp. 79–80 · the visit","Gauvard receives his nephew and the guest for whom he vouches.");
  link("silvy","jolis","bond","Warning","chapter","Chapter I · unit 21","Silvy knows Jolis and has warned Thierry about her.");
  link("jolis","villar","liaison","Former lovers","cast",cast+"Jolis","The cast identifies their former intimacy.",false);
  pair("mother","husband",966,596,"marriage","Marriage","chapter family","Chapter I · units 14, 47 · p. 38","Adelie and Ambroise form the household de Vaux names.");
  pair("roch","bianca",736,210,"marriage","King and queen","cast",court,"Girald is their son and heir.",["girald"]);
  pair("rollin","bettina",1100,83,"marriage","Montereau","cast widow",court+" · p. 232","The cast names Rollin’s wife. The guard recalls the widowed household and its son.",["montereau"]);
  pair("anni","silvy",271,824,"liaison","Lovers","room","Chapter I · p. 12","They make love quietly after the riders have gone. Eudes is asleep.");
  pair("queen","hardan",198,451,"marriage","Marriage","queen","p. 194 · the king’s wife","Jarl can dispose of the former queen’s future while Hardan is a captive.");
  pair("peire","mill",1194,451,"marriage","Marriage","inherit","p. 197 · the fate of the brothers","The marriage gives the two a shared inheritance. No individual children are named in this account.");
  const heading=(x,y,text,size=19,italic=false)=>({at:[x,y],text,size,italic});
  const vignettes=[
    {name:"Regency",...read("cast",court,"The prince is a child. It is the king’s brother who acts as regent."),marks:[
      heading(178,105,"Who can act for Roch?",23),heading(178,136,"A brother governs.",18,true),
    ]},
    {name:"Power at home",...read("family parents","pp. 38, 230","The cleric’s gift of his name precedes Thierry’s request to call him father."),marks:[
      {path:"M39 511 H1361 M39 516 H1361",stroke:"trim",weight:1.2},
      heading(700,550,"A borrowed room, an inherited name and a change of provost",22,true),
    ]},
  ];
  const route=(id,name,note,rows)=>journey(name,note,rows.map(([who,label,keys,locator,why])=>({
    id:id+"/"+who,place:names[who],label,...read(keys,locator,why),
  })),true);
  const routes=[
    route("name","The name Villar","The poet inherits a name in Orane and decides what to call the man who gave it.",[
      ["rochon","A remembered loss","chapter","Chapter I · unit 14","Thierry knows how Rochon died, but cannot recall what kind of man he was."],
      ["mother","A child brought to Orane","chapter family","Chapter I · units 14–15 · p. 38","Adelie brings the child in search of shelter. She sees the hand of Jad in the life that follows."],
      ["husband","A shared surname","family chapter","p. 38 · Adelie’s thoughts and Chapter I · unit 47","Ambroise extends his name to mother and son. De Vaux can name the household the poet has tried to leave behind."],
      ["villar","A word for Ambroise","parents","p. 230 · at home","Thierry will honour Rochon and asks Ambroise if he may call him father."],
      ["silvy","A hope in the east","child","Epilogue · p. 298","The wish for a child is one reason for the journey east. Silvy and Thierry consult physicians in vain."],
    ]),
    route("regency","Regent and heir","The king’s illness divides the present work of government from the future of the crown.",[
      ["rollin","Deputy to his brother","regent","p. 18 · the attack","The man killed in the street has been governing while the king is ill."],
      ["montereau","A threatened future","widow","p. 232 · the guard’s recollection","Rollin’s son has reasons of his own to hate the Barratins. His family stands to lose influence as well as a father."],
      ["bianca","A message from Broché","message","p. 170 · Peire at court","The queen calls in Gauvard to hear the message about a possible way back for the king."],
      ["girald","Kept in Orane","heir","p. 170 · departure for Chervaux","The court leaves its heir in the capital and sees that he is well guarded."],
      ["roch","The king answers","return","p. 175 · Jeanette’s greeting","Roch speaks. Jeanette welcomes him back while the queen weeps."],
    ]),
    route("duchy","Barratin’s two sons","Laurent divides the training of his sons while trying to enlarge the inheritance itself.",[
      ["laurent","Two realms in prospect","throne","p. 248 · Laurent’s reckoning","He imagines himself ruling both Barratin and Ferrieres."],
      ["arnoul","Practice at home","govern","p. 262 · the march","The older son must learn to govern by doing it, supported by advisers."],
      ["guiart","Practice in the field","sons","pp. 262, 280–282 · approach to the Aven","Laurent can imagine Guiart succeeding if his brother dies. He takes the boy to the meeting as a sign of good faith."],
      ["roch","The obstacle to Laurent","meeting","p. 284 · on the bridge","The cousin whom Laurent hoped to displace stands before him in possession of his faculties."],
    ]),
    route("captivity","A second king in Angland","The invasion ends with one brother a prisoner and another in possession of his throne.",[
      ["jeanette","The story of the Maiden","battle escape","pp. 194–195 · two accounts of the meadow","The story credits the Maiden’s death with showing the army where to find the enemy. By then Jeanette herself has ridden away with her brothers."],
      ["lysbet","The woman in armour","deception pyre lysbet","p. 197 · the substitution","The Anglcyn recognize the colours of Jeanette’s hair and eyes in their captive. The woman who dies praying on their pyre is Lysbet Guerin of Cassaude."],
      ["vaux","Command in the field","battle","pp. 192, 194 · the archers","The constable places bowmen by the trees, confounding Hardan’s expectations."],
      ["hardan","Held in Orane","heir","p. 246 · the Châtelet","The invading king is now imprisoned in the city. His prospects of ransom have dwindled."],
      ["jarl","A brother in no hurry","ransom","p. 194 · negotiations","Jarl has styled himself king. He stands to lose the throne if Hardan returns."],
      ["queen","Jarl decides her future","queen retreat","pp. 194–195 · the Daughters of Jad","The new king sends his brother’s wife to a distant retreat. The former queen gains authority in that community."],
    ]),
    route("office","From serjeant to provost","A change of office brings the nephew who vouched for the poet back to his side at the bridge.",[
      ["maar","The reported indiscretion","chapter","Chapter I · units 47–49","What Maar said in a tavern has reached the provost. The account of his arrest comes from de Vaux."],
      ["vaux","The first provost","continuation","Chapter I · the choice of a horse or arrest","He can compel the poet to accompany him. He needs someone who knows the taverns."],
      ["villar","The guest","uncle","p. 79 · at the door","Thierry can go in because the senior serjeant vouches for him."],
      ["gauvard","A choice ahead","uncle","pp. 80–82 · Gauvard’s warning","Gauvard knows what his nephew wants to ask. He foresees a decision for de Vaux."],
      ["medor","The new provost","duke","p. 289 · the forbidden dagger","With Laurent’s sword drawn, Medor intervenes beside Thierry. It is now Medor who holds the office in Orane."],
    ]),
    route("broche","The brothers of Broché","Follow a sister’s message from the road to the king. The account of the fighting looks ahead to two very different futures for her brothers.",[
      ["jeanette","The first parting","peire","p. 169 · riders for two destinations","Some riders go on to Chervaux. One rides to Orane. Jeanette, who has had Peire beside her ever since leaving their village, knows she will miss him."],
      ["peire","His sister’s words","peire message","pp. 169–170 · the palace","Peire is to speak for his sister in Orane. He reaches the queen, though Jeanette herself never learns how he gained admission."],
      ["bianca","A second hearing","message","p. 170 · the queen’s summons","The queen wants the one adviser she trusts on questions of the half-world to hear the young man too."],
      ["gauvard","From report to sight","message return","pp. 170, 175 · palace and Chervaux","Gauvard hears the message in Orane. Later he stands close enough to see Jeanette’s expression change as she goes up to the king."],
      ["roch","A welcome","return","p. 175 · a voice restored","The message has brought Jeanette within speaking distance of Roch. When the king can answer, the queen and her adviser both weep."],
      ["lysbet","Away in the dark","escape deception lysbet","pp. 195, 197 · night in the meadow","Jeanette’s brothers take her away on horseback. Left behind with a helmet and armour, Lysbet gives them the chance to keep their sister alive."],
      ["mill","A household at the mill","mill inherit","p. 197 · their father’s trade","The brothers learned how a mill works from their father. They find a miller to work for. Peire and the miller’s daughter marry and raise a family at the mill they inherit."],
      ["eran","The other brother","inherit","p. 197 · the ride away","With Eran the account stops at a departure. He rides away one morning, and the narrator leaves the fate of this branch of the family open."],
    ]),
    route("property","Who looks after The Lamb?","An inheritance in the country alters the distribution of work and the prospects of marriage in town.",[
      ["eldest","A burial","estate","p. 224 · the family property","The death of his father keeps Eudes away from The Lamb longer than expected."],
      ["eudes","A farm and a mill","estate","p. 224 · the arrangements","He keeps the property, arranging to divide the farm and draw an annual fee for the mill."],
      ["silvy","In charge for longer","room","p. 224 · the tavern","Silvy’s temporary management stretches out while Eudes settles his affairs."],
      ["anni","A speculative match","house","p. 224 · a question for Silvy","The news of land makes Anni consider proposing to Eudes. Silvy asks whether he has ever suggested marriage."],
    ]),
  ];
  return view("-kin","The address he knows",
    "The king’s brother can govern while a son stands to inherit. Below, the man who gives Thierry a surname has to wait for the poet to call him father. Follow the family, the duchy or the office of provost through the selected episodes.",
    {chart:"genealogy",cartouche:[179,40],nodes,edges,unions,vignettes,houses:[
      {id:"family",name:"Thierry’s family",color:"#873c31"},
      {id:"friends",name:"Around The Lamb",color:"#216455"},
      {id:"street",name:"The provost and his circle",color:"#324f70"},
      {id:"crown",name:"Ferrieres",color:"#763253"},
      {id:"barratin",name:"Barratin",color:"#78471b"},
      {id:"poets",name:"Seressa",color:"#246354"},
      {id:"angland",name:"Angland",color:"#404c67"},
      {id:"broche",name:"Broché",color:"#62612e"},
    ]},
    "The cast, Chapter I and selected pages through the epilogue. Solid descent lines show parentage. Dotted ties include the adoption. Positions group households and offices without assigning ages to neighbours. Routes compare claims, choices and consequences across the families.",routes,urls);
}

function save(dir, sheet) {
  const {spec} = writeSheet(dir, sheet);
  if (sheet.anchors) {
    const map = JSON.parse(fs.readFileSync(spec));
    const keys = new Map(Object.entries(sheet.anchors).map(([k,v])=>[v,k]));
    writeJSON(spec,{...map, anchors:sheet.anchors});
    for (const field of ["places","passages"]) {
      const anchored=JSON.stringify(sheet[field],(_,v)=>keys.get(v)??v);
      writeJSON(path.join(dir,map[field]),JSON.parse(anchored));
    }
  }
  const {renderThumbSVG,plateLimit}=require("../build");
  const [world]=require("../data").compile({spec}).worlds;
  const size=Buffer.byteLength(renderThumbSVG(world));
  if(size>=plateLimit(world)) throw Error("Oversize plate "+sheet.id);
  console.log(sheet.id,size,"/",plateLimit(world));
}
const dir=process.argv[2];
for (const make of [street,score,timeline,kin]) {
  const sheet=make();
  if(!dir||path.basename(dir)===sheet.id)save(dir||path.join("data",sheet.id),sheet);
}
