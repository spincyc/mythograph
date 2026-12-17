// node tools/generators/written-on-the-dark.js [data/written-on-the-dark[-score|-kin|-timeline]]
// Chapter I uses the publisher’s 65 units, counting its heading and divider.
// See research/kay/written-on-the-dark.json for the normalization and digests.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { tree } = require("../kit/tree");
const { writeSheet, writeJSON } = require("../kit/write");
const group = "written-on-the-dark", title = "Written on the Dark";
const plate = require("../../data/plates/kay.json")[group];
const sources = [plate.sources[0][1]];
const cite = (units, note) => ({
  locator: "Chapter I · " + (Number.isInteger(units) ? "unit " : "units ") + units, refs: [0], note,
});
function view(suffix, name, note, geography, limits, routes = [], urls = sources) {
  return {
    id: group + suffix, companion: group, name, title, author: "Guy Gavriel Kay", category: "Fantasy",
    preview: [0, 0, 1400, 960], geography, note, sources: urls,
    books: [{ title, limits, routes, sources }],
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
    if ((x < 773 && y > 146) || (x < 450 && y < 180) || (x > 810 && x < 1130 && y < 200)) return;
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
    K.wall(544,277,wall-544,floor-277,{tint:stone}), K.roof(544,277,wall-544,126,{tint:"#654343"}),
    [569,655].map(x=>K.window(x,312,52,78,{tint:"#5e5d72"})),
    K.arch(wall-127,floor-200,126,200,{tint:"#806458"}),
    K.door(wall-113,floor-183,99,183,{open:true}),
    K.shape([[wall-111,floor],[wall-111,floor-155],[wall-86,floor-144],[wall-86,floor-12]],"roof","#855542"),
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
  const paws = K.times(8,i=>{
    const x = 455+i*52, y=855-i*11+(i%2)*19;
    return K.group(K.shape(K.ring(x,y,6,5,8),"metal","#52616a"),
      K.times(4,j=>K.shape(K.ring(x+1+j*5,y-12+2*j,2.2,2.2,6),"metal","#52616a")));
  });
  const hooves = K.times(4,i=>{
    const x=983+i*93, y=818+(i%2)*22;
    return [K.line(K.arc(x,y,17,20,125,415,15),5,"deck"),
      K.times(6,j=>{
        const t=j*Math.PI/3, u=[Math.cos(t),Math.sin(t)];
        return K.line([[x+21*u[0],y+21*u[1]],[x+29*u[0]+3,y+29*u[1]],[x+39*u[0],y+39*u[1]+4]],1.3,"deck");
      })];
  });
  const scene = K.group(
    fill(0,0,1400,floor,sky), stars, K.skyline(710,603,680,{low:85,high:185,depth:80,step:[37,73],tint:"#8794a8"}),
    // The rear rank stands farther back on the same stretch of ice.
    fill(wall,floor-74,1400-wall,74,ice,"water"),
    K.times(6,i=>K.shape(K.ring(1040+i*54,floor-10-(i%2)*47,63,4,12),"interior","#9badb2")),
    fill(0,floor,1400,960-floor,ice,"water"), fill(0,floor,cut,63,"#84766a","foundation","diagonal"),
    fill(0,721,392,239,"#d5baa1","cutaway"), fill(392,721,509,239,"#b4ced8","water"),
    K.line([[0,721],[1400,721]],3), K.line([[901,721],[901,960]],2),
    chamber, doorway, mounted, frost, signs, paws, hooves,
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
      "Orane · south bank": heading(957,81,29),
      "Only the provost laughs": heading(957,141,23),
      "His answer gives Thierry hope": heading(957,185,18),
      "A room without an address": heading(264,238,14),
      "Earlier that evening": heading(191,894,16),
      "Frozen river": heading(646,760,20),
      "Wolves cross in the telling": heading(646,912),
      "Street ice": heading(1149,760,20),
      "The horses stamp": heading(1149,912),
    },
    details: {
      "The candle has gone upstairs": {at:[129,370],offset:[0,-8],minZoom:2.4},
      "Thierry Villar": {at:[poet,532],offset:[0,-8],minZoom:1.6},
      "Robbin de Vaux": {at:[provost,431],offset:[0,-20],minZoom:1.6},
      "Three torches": {at:[1170,272],offset:[0,-6],minZoom:2},
    },
    regions: { "The descent":[23,158,478,551], "The side door":[529,93,851,618], "Two kinds of ice":[390,718,1000,231] },
  };
  const visits = [
    {id:"villar/room",place:"Silvy’s room",label:"A borrowed bed",...cite("6–8","Silvy takes the candle upstairs. Thierry lies awake in the dark and counts the bells. The two tavern names leave the address of this room open.")},
    {id:"villar/stairs",place:"Stairs",label:"A quiet descent",...cite("27–30","Thierry closes the door softly behind him and descends. At the divider the narration passes to the waiting provost.")},
    {id:"villar/door",place:"The Lamb",label:"A voice in the cold",...cite("32–35, 44–65","The small door opens. Three torches flare. The horsemen keep quiet while de Vaux laughs, then admits he is uneasy. Only now can Thierry imagine escaping the gallows."),
      links:[{label:"Hear the laugh",hash:"#"+group+"-score?item=laugh"},{label:"Follow the reply",hash:"#"+group+"-timeline?event=admission"}]},
  ];
  const routes = [
    {name:"Thierry Villar",major:true,stops:visits.map(v=>v.place),refs:[0],visits,
      note:"Chapter I · Units 6–8, 27–35 and 44–65. Follow the poet down the stairs. After the break, find him outside The Lamb."},
    {name:"The evening recalled",stops:["The Mule","The Lamb"],refs:[0],
      note:"Chapter I · Units 11–12 and 44–49. The first name belongs to a memory, the second to the meeting. No walk between inns is described.",
      visits:[
        {id:"signs/mule",place:"The Mule",label:"Dice and wine",...cite("11–12","Thierry recalls The Mule and imagines Eudes vouching for him. The dice belong to that memory. It gives no certain address for Silvy’s bed.")},
        {id:"signs/lamb",place:"The Lamb",label:"A door at the side",...cite("32–35, 44–49","The large door remains shut. The provost listens for the smaller door recessed beside it. Here the account names The Lamb.")},
      ]},
  ];
  return {
    ...view("", "Ice in Orane",
      "Chapter I, units 6–13, 27–35 and 44–65. The double rule marks a change of scene. Wolves cross the river in Thierry’s thoughts. Outside The Lamb, horses crack the street ice underfoot. The tracks compare these two accounts. The façades, spacing, costumes and dice faces are illustrative. Six riders behind de Vaux show the least Thierry can make out.",
      {chart:"elevation",horizon:floor,cartouche:[254,68],scale:{label:"Separate scenes · no common scale"},allEstimated:true},
      "The publisher’s Chapter I excerpt. The Mule belongs to the earlier evening. The sample leaves Silvy’s address uncertain and gives Thierry no encounter with wolves.",routes),
    anchors,scene,places,passages:[
      {from:"Silvy’s room",to:"Stairs",directed:true,mode:"land",via:[anchors.landing]},
      {from:"Stairs",to:"The Lamb",directed:true,break:"Chapter I · Units 30–35, 44–49. After the descent, the scene shifts outside to de Vaux. The account leaves Silvy’s room unassigned."},
      {from:"The Mule",to:"The Lamb",directed:true,break:"Chapter I · Units 11–12, 32–35. The names belong to different passages. The text gives no route between them."},
    ],
  };
}

// Two staves contract at the side door. A third string, below them,
// picks up the narrator’s comparison in the last unit.
function score() {
  const spec = [], red = "red", blue = "teal";
  const rule = (points,tint="ink",weight=1,line="solid")=>spec.push({mark:"rule",points,tint,weight,line});
  const text = (x,y,words,size,style="label",tint="ink")=>spec.push({mark:"text",at:[x,y],text:words,size,style,tint});
  const claim = (id,name,units,note,mark)=>spec.push({...mark,id,name,...cite(units,note),books:[title]});
  const spot = (x,y,r,shape,tint)=>({mark:"dot",at:[x,y],r,shape,tint});
  const card = (x,y,w,heading,caption,tint="ink",size=24)=>({
    mark:"card",box:[x-w/2,y-33,w,66],title:heading,text:caption,tint,size,shape:"plain",
  });
  text(883,83,"What makes Thierry hope?",42);
  text(883,133,"A poet who lives for laughter waits for the words that follow it.",24,"caption");
  const join=552, middle=365;
  for (const [y,tint,who,act,id,units,note] of [
    [269,blue,"Thierry","Counts in the dark","awake","6–8","He is already awake when the sanctuaries sound the third bells. He can count without seeing."],
    [461,"gold","De Vaux","Hears the last fade","waiting","32–35","Waiting on horseback, the provost hears the end of the same bells. The next sound he expects is the opening of the small door."],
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
    text(302,y+(y<middle?-42:60),act,23,"caption",tint);
  }
  text(303,372,"Third bells",26);
  claim("door","The side door opens","44–49",
    "A quiet sound brings their accounts together. De Vaux calls for light. The poet who can always find a word stands speechless outside The Lamb.",
    spot(join,middle,25,"diamond",red));
  text(join,281,"The Lamb",27);
  text(join,461,"A door opens",21,"caption");
  for (const d of [-16,-8,0,8,16]) {
    for (const [x0,x1] of [[join,902],[997,1354]]) rule([[x0,middle+d],[x1,middle+d]],"ink",d===0?2:1);
  }
  claim("strain","A familiar voice","51–57",
    "Thierry knows this voice from the gallows. Tonight he hears a strain in it. He has no idea what the provost has seen across the river.",
    spot(689,middle,13,"ring",blue));
  text(689,422,"A strain",24);
  text(689,449,"Thierry hears it",19,"caption");
  claim("question","Thierry asks why",60,
    "The poet risks asking the man who holds his life in his hands why he sounds uneasy.",spot(829,middle,15,"diamond",blue));
  text(829,299,"Why?",31);
  claim("pause","The silence","61–62",
    "In the pause Thierry has time to take stock of his whole life. He remembers that people laughed when he meant them to.",
    {mark:"shape",at:[950,middle],path:"M-12 -29L11 -7L0 7L10 26L-11 7L-1 -8Z",fill:"ink",weight:2});
  text(950,437,"Silence",24,"caption");
  claim("laugh","A solitary laugh",63,
    "In a tavern a laugh can win Thierry friends and drinks. Here only de Vaux laughs. His riders keep silent. Thierry still thinks they could kill him on command.",
    spot(1090,middle,19,"circle","gold"));
  text(1090,433,"One laugh",24);
  claim("taverns","The tavern audience","9–10, 17–21",
    "Thierry remembers new verse earning laughter, coins and wine. His habit of naming names also earns enemies.",
    card(1050,229,205,"Taverns","Many voices","gold"));
  claim("riders","The mounted men","54, 63",
    "Thierry can make out at least six men behind the provost. None joins in.",
    card(1260,229,194,"Horsemen","No one joins in"));
  for (const [from,name,units,note] of [
    ["taverns","A familiar reward","9–10, 19, 62–63","In the pause the poet thinks of the laughter he used to draw on purpose."],
    ["riders","A silent audience",63,"The poet hears exactly one man laugh and still fears the others."],
  ]) claim(from+"-echo",name,units,note,{mark:"link",from,to:"laugh",onFocus:"laugh",line:"dashed",weight:2,tint:"gold"});
  claim("admission","The provost’s admission",64,
    "De Vaux confirms that Thierry heard him right. He ties his unease to the reason he has come. Thierry can now imagine another reason for this summons.",
    spot(1275,middle,23,"diamond",red));
  text(1275,316,"He admits unease",23,"label",red);
  // The plucked string springs from the answer. The tilted lines are a
  // metaphor, never an amplitude, duration or reconstruction of the music.
  const apex=[944,608], left=[65,750], right=[1335,750];
  const pluck = (y,tint,weight,line)=>rule([left,[apex[0],y],right],tint,weight,line);
  for (const y of [650,693,750,807,849]) pluck(y,"gold",y===750?2:1.4,"solid");
  pluck(apex[1],red,5,"solid");
  for (const at of [left,right]) spec.push(spot(...at,14,"ring","ink"));
  claim("hope","Thierry’s first hope",65,
    "He says nothing. Kay likens the inward change to a plucked string. Thierry sees a chance that he might escape the cell and the scaffold.",
    spot(...apex,22,"diamond",red));
  claim("reply","Hope follows the answer","64–65",
    "The provost’s words give Thierry a reason to think this visit might concern something beyond his intended theft.",
    {mark:"link",from:"admission",to:"hope",arrow:"end",tint:red,weight:5,bend:"arc",via:[[1264,570]]});
  text(412,601,"The reply strikes a string",38,"label",red);
  text(412,642,"Thierry stays silent.",26,"caption");
  text(938,556,"Hope",40,"label",red);
  claim("fear","The road Thierry fears",65,
    "The Châtelet, Gallows Hill and his weeping mother appear in Thierry’s imagination. The excerpt ends while he is still outside The Lamb.",
    card(424,876,599,"The Châtelet and Gallows Hill","A future he fears", "ink",27));
  text(1072,911,"Chapter I · The third bells to unit 65",21,"caption");
  return view("-score","After the laugh",
    "Read from the third bells to the break for silence. Select the single laugh to compare the two audiences. The string below gives shape to Thierry’s first hope. It moves at de Vaux’s admission.",
    {chart:"diagram",archetype:"board",cartouche:[229,106],preferDark:true,spec},
    "Chapter I, publisher sample. Units count the heading and divider. The staves give the order of the exchange. Pitch, volume and duration remain open.");
}

// The horizontal unit is a turn in the telling. The only alignment before
// the side door is the same peal heard in two parts of the chapter.
function timeline() {
  const urls = [...sources, ...[5,6,4].map(i=>plate.sources[i][1])];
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
  const events = scenes.map(([id,name,t,track,units,note,kind="milestone"],i)=>({
    id,name,t,track,kind,readingOrder:i+1,books,segment:"night",major:kind!=="milestone"||id==="laugh",
    date:(Number.isInteger(units)?"Unit ":"Units ")+units,...cite(units,note),
  }));
  // Zero-width scene bounds denote a point, never an inferred duration.
  const sessions=events.map(e=>({
    id:"at-"+e.id,eventId:e.id,name:e.name,region:e.track,segment:e.segment,t0:e.t,t1:e.t,books,
    members:e.track===room?["villar"]:e.track===road?["vaux"]:["villar","vaux"],
  }));
  const geography={
    chart:"timeline",archetype:"braid",cartouche:[290,36],calendar:"Chapter I · From the bells to the reply",
    chronology:{
      basis:"Thierry counts the third bells in unit 7. At unit 33 de Vaux hears them fade. The two men meet at the side door in units 44–49. The space between marks counts turns of attention, including memories and fears.",
      uncertainty:"The bells give no clock hour. De Vaux urges Thierry to leave on page 118. Neither a reader’s account of his refusal to Medor nor the flight reported by Publishers Weekly dates his departure or puts the refusal at the trial.",
      travel:"Switch to reading order to see the chapter return to the bells. The two accounts meet only when the small door opens.",
      refs:[0,1,2,3],
    },
    scale:{unit:"moment",xLeft:162,xRight:1368,segments:[{id:"night",t0:0,t1:14,mode:"linear"}]},
    axis:{label:"Chapter I",ticks:[[1,"Third bells"],[3,"Stairs"],[5,"Fear"],[6,"Door"],[8,"Voice"],[10,"Pause"],[12,"Answer"],[13,"Hope"]].map(([t,label])=>({t,label,major:true}))},
    regions:[
      {id:room,label:"Silvy’s room",sublabel:"Thierry’s thoughts",tint:"#24685d"},
      {id:door,label:"The Lamb",sublabel:"At the side door",tint:"#9d432d"},
      {id:road,label:"South bank",sublabel:"De Vaux waits",tint:"#885922"},
    ],
    ribbons:[
      {id:"villar",label:"Thierry Villar",region:room,color:"#24685d",tStart:1,tEnd:13,note:"Chapter I · Units 7–30, 44–65. Thierry goes from counting bells to listening for the reason behind a summons."},
      {id:"vaux",label:"Robbin de Vaux",region:road,color:"#9d432d",tStart:1,tEnd:13,note:"Chapter I · Units 32–65. De Vaux waits for the small door to open. His admission gives Thierry hope."},
    ],
    events,sessions,
    annotations:[
      {at:[735,241],width:235,title:"Silvy asks · Units 17–21",
        text:"Thierry has just collected laughter and coins for a poem. Why does it hurt to love Orane? Silvy’s question makes him stop and think."},
      {at:[1026,241],width:255,title:"Thierry asks · Units 60–65",
        text:"The poet borrows Silvy’s part in the exchange. He asks the question. The pause before an answer now belongs to someone else."},
      {at:[231,493],width:178,title:"One peal · Units 7, 33",
        text:"The bells give no clock hour. In reading order the chapter goes back to them after Thierry descends the stairs."},
      {at:[670,736],width:261,title:"A later warning · Page 118",
        text:"De Vaux urges Thierry to leave Orane for a while and keep in touch. He cannot promise to protect the poet in the city he loves."},
      {at:[978,736],width:304,title:"An undated flight",
        text:"A Part I reader recalls Thierry telling Medor he will stay. Publishers Weekly reports a later flight into the country. Neither account dates the departure or places the refusal at the trial."},
    ],
    links:[{from:"admission",to:"hope",kind:"causal",label:"His answer",books,...cite("64–65","Thierry’s hope begins with what the provost says after laughing.")}],
  };
  geography.dynamic={
    projections:["story","reading"], defaultProjection:"story", timeUnit:"moment",
    actors:geography.ribbons.map(({id,label,color})=>({id,label,color,kind:"character"})),
  };
  const routes = [
    {name:"Thierry Villar",major:true,stops:events.filter(e=>e.track!==road).map(e=>e.name),refs:[0],
      note:"Chapter I · Units 7–30 and 44–65. A man who lives by his words learns to hear a strain in someone else’s."},
    {name:"Robbin de Vaux",stops:events.filter(e=>e.track!==room&&e.id!=="hope").map(e=>e.name),refs:[0],
      note:"Chapter I · Units 32–64. De Vaux has already seen the body. He discloses only his unease."},
  ];
  return view("-timeline","Two hearings of the bells",
    "The chapter makes us hear the same bells twice. De Vaux dreads the news of a death spreading through Orane. Thierry has heard only about Lambert Maar. He must work out for himself what the strain in the provost’s voice might mean.",
    geography,"The excerpt ends at unit 65, counting the heading and divider. The warning on page 118 falls outside the night shown here. The later flight comes from a review.",routes,urls);
}

// Group by descent above and by the question reaching Thierry below.
// The family’s address is a threat in unit 47. It remains off the map.
function kin() {
  const t=tree({rows:[273,543,796],left:157,right:1243,gap:171,couple:171});
  const add=(id,row,name,epithet,house,units,note)=>t.person(id,row,name,epithet,{
    house,w:248,h:76,size:18,major:id==="villar",solid:id==="villar",...cite(units,note),
  });
  add("rochon",0,"Rochon Larraigne","A fatal fall","family","14–15",
    "Thierry was too young to know what his father was like. After Rochon died, mother and child came to Orane in search of food and shelter.");
  add("mother",0,"Thierry’s mother","Came to Orane with him","family","14–15, 47, 65",
    "She credited divine protection for their survival. De Vaux knows where she lives. At the end of the excerpt Thierry imagines her crying on Gallows Hill.");
  add("husband",0,"Her husband","Thierry’s stepfather","family","14–15, 47",
    "The poet thinks of his mother and stepfather’s piety as he prepares to rob a sanctuary. De Vaux knows their address.");
  add("silvy",1,"Silvy","Keeps his confidence","friends","6, 17–21, 27–29",
    "She lends her room without pressing him to explain the night away from home. She once asked a harder question about his love for the city.");
  add("villar",1,"Thierry Villar","A poet in debt","family","6, 14–15, 47, 60–65",
    "Thierry sleeps away from his mother’s house before the planned theft. When the provost names his family, even that household is within reach. His first hope comes when de Vaux admits to a fear of his own.");
  add("vaux",1,"Robbin de Vaux","The king’s provost","street","32–35, 44–49, 60–64",
    "He tells Thierry he knows where his family lives. When the poet asks why he sounds uneasy, de Vaux answers him. There may be more at stake than a thwarted theft.");
  add("maar",2,"Lambert Maar","The provost’s report","street","47–49, 65",
    "According to de Vaux, someone reported what Maar said in a tavern. De Vaux had him taken in. Thierry hears only the provost’s account.");
  const tie=(label,units,note)=>({label,pinLabel:true,note:cite(units,note).locator+" [1] · "+note});
  t.link("rochon","villar","parent",tie("Father",14,"Rochon died when Thierry was a child."));
  t.link("mother","villar","parent",tie("Mother",14,"She brought the child to Orane."));
  t.link("husband","villar","kin",{...tie("Stepfather","14, 47","The provost names the household Thierry now belongs to."),dotted:true});
  t.marry("mother","husband",[],tie("Marriage","14, 47","Thierry’s mother and stepfather share a home."));
  t.link("silvy","villar","bond",tie("Trust",6,"They have agreed to protect their friendship."));
  t.link("vaux","villar","bond",tie("Questions him","47–49","The provost knows more than Thierry expected."));
  t.link("vaux","maar","bond",tie("Reports on",49,"De Vaux says that Maar talked."));
  const {nodes,edges,unions,crossings}=t.layout();
  if(crossings.length) throw Error(crossings.join("\n"));
  // Age is known only in the household. The other cards show conversation.
  for (const n of nodes) if(n.house!=="family")delete n.generation;
  const [left,center,right]=nodes.slice(0,3).map(n=>n.at[0]);
  const words=(x,y,text,size=23,italic=true)=>({at:[x,y],text,size,italic});
  const stroke=(path,weight=2)=>({path,stroke:"trim",weight});
  const vignettes=[
    {name:"A household within reach",...cite("14–15, 47","The family came to Orane for shelter. De Vaux can now identify their home."),marks:[
      words(center,120,"Whose address does the provost know?",34,false),
      words(left,193,"Before Orane",24),
      stroke("M584 222 L658 152 L735 152 L735 133 L773 133 L773 152 L1165 152 L1235 222",2),
      words(910,202,"The house in Orane",24),
    ]},
    {name:"Silvy’s question",...cite("17–21, 47","She asks him why he hates loving Orane as much as he does. His answer turns on the fear of losing what one loves."),marks:[
      words(left,420,"She asks about love.",22),
      words(right,420,"He speaks of home.",22),
    ]},
    {name:"A question changes hands",...cite("17–21, 58–65","Twice a question takes someone by surprise. First Thierry has to find an answer. Later he has to wait for one."),marks:[
      stroke("M108 653 H861 M108 660 H861",1.5),
      words(484,716,"The question changes hands",32,false),
      words(484,764,"Silvy asks why loving Orane hurts. Thierry pauses."),
      words(484,804,"Thierry asks why de Vaux sounds uneasy."),
      words(484,844,"This time the silence belongs to the provost."),
    ]},
  ];
  return view("-kin","The address he knows",
    "Silvy gives Thierry a place to sleep away from his mother’s house. The provost knows just where that house is. The spokes above Thierry show family ties. Follow the broken lines to hear what each speaker tells him.",
    {chart:"genealogy",cartouche:[700,43],nodes,edges,unions,vignettes,houses:[
      {id:"family",name:"Thierry’s family",color:"#873c31"},
      {id:"friends",name:"Friendship",color:"#216455"},
      {id:"street",name:"The provost’s account",color:"#324f70"},
    ]},
    "Chapter I, units 6–65. The household spans two generations. Placement of the speakers outside it follows the exchange and makes no claim about age. The mother and stepfather are unnamed here.");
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
