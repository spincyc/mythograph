// node tools/generators/decameron.js [data/decameron[-timeline]]
// The chapter headings give the ruler. The numbered rubrics and their
// transitions give the tellers. The incoming ruler takes office at the close.
const assert = require("node:assert/strict");
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const plate = require("../../data/plates/poetry.json")["the-decameron"];
const companion = "decameron", title = "The Decameron";
const sources = plate.sources.map(([,url]) => url);
const cite = (locator, note, refs = [0]) => ({ locator, note, refs, books:[title] });
const common = {
  companion, title, author:"Giovanni Boccaccio", category:"Literary & historical",
  preview:[0,0,1400,960], sources,
};
const code = {
  Pampinea:"PA", Filomena:"FM", Neifile:"NE", Filostrato:"FS", Fiammetta:"FI",
  Elisa:"EL", Dioneo:"DI", Lauretta:"LA", Emilia:"EM", Pamfilo:"PO",
};
const themes = [
  "Pampinea lets each teller choose a subject.",
  "Filomena asks for reversals of fortune that end unexpectedly well.",
  "Neifile wants to hear what people gain or recover through their own efforts.",
  "Filostrato asks for love stories with unhappy endings.",
  "Fiammetta asks how lovers come to happiness after their trials.",
  "Elisa calls for quick answers that avert danger or embarrassment.",
  "Dioneo asks how wives trick their husbands.",
  "Lauretta broadens the theme to tricks between men and women or among men.",
  "Emilia gives all ten a free choice.",
  "Pamfilo asks for acts of generosity or magnificence.",
];
const variant = cite("X.6 and X.8–9 · openings",
  "Payne calls on Fiammetta at X.6 and again at X.8. His X.9 credits Filomena with the story of Tito and Gisippo. Rigg and the Italian name Filomena on both sides of the break. Either way, Pamfilo leaves Dioneo the last turn.", [0,1,2,3,4]);
const bargain = cite("I · conclusion, after Filomena’s coronation",
  "Dioneo asks leave to choose his own subject. To show he has stories to spare, he offers to speak last. Filomena agrees with the company’s consent.");
const rests = [
  cite("II · conclusion, Neifile’s arrangements and III · opening",
    "Neifile reserves Friday for prayer and Saturday for washing and observance. Her first round of tales must wait until Sunday."),
  cite("VII · conclusion after Filomena’s song and VIII · opening",
    "Lauretta remembers Friday only after the company returns from the valley and dances at the palace. She follows Neifile’s example and puts off the stories until Sunday.", [1,0]),
];

// Tuesday at Santa Maria Novella is zero. The two gaps each consume two
// dates without consuming a turn. The last column records a teller’s stance
// separately from the standing right he wins after I.10.
const days = [
  ["I",1,"Alberto","Pampinea closes",
    "Pampinea tells how Master Alberto turned a lady’s mockery back on her. Dioneo has already spoken fourth at I.4."],
  ["II",2,"Paganino","Changes his story",
    "Bernabo’s wager in Filomena’s ninth tale makes Dioneo set aside the story he meant to tell. He answers with a wife who refuses to go home."],
  ["III",5,"Alibech","Claims a close fit",
    "Dioneo says his story of Alibech and the hermit stays close to the day’s theme of gaining something by effort."],
  ["IV",6,"The chest","Turns to comedy",
    "Dioneo has had enough of unhappy lovers. The supposed corpse in the stolen chest wakes up."],
  ["V",7,"Pietro","Aims for laughter",
    "Dioneo promises to cheer the company. He leaves open how well Pietro’s homecoming fits a day of happy endings for lovers."],
  ["VI",8,"Cipolla","Follows the theme",
    "Dioneo expressly follows Elisa’s theme of quick answers. Fra Cipolla finds coals in place of a feather and gives the crowd a new account of his relic."],
  ["VII",9,"Two friends","Invokes his privilege",
    "The king says someone has already told the story he had in mind. Dioneo invokes his privilege against his own rule and tells of news from the other world."],
  ["VIII",12,"The merchant","Tries to outdo them",
    "Dioneo says his story will surpass the others on the same subject. A Sicilian trickster meets her match in a merchant."],
  ["IX",13,"Dom Gianni","All may choose",
    "Emilia gives everyone freedom of subject. Dioneo compares himself to a black crow among white doves before Dom Gianni’s trick."],
  ["X",14,"Griselda","Reverses the theme",
    "Asked for magnificence, Dioneo offers Gualtieri’s folly. The supposed new bride proves to be Griselda’s daughter. Both children live."],
].map(([roman,t,finale,stance,comment],index) => {
  const day = index+1;
  const theme = themes[index];
  const [,heading] = plate.events.find(([where]) => where === "Day "+day+" heading and opening assembly");
  const [weekday,ruler] = heading.split(" · ");
  const rows = plate.events.filter(([where]) => where.startsWith("Day "+day+" · "));
  assert.equal(rows.length,10);
  const tellers = rows.map(([,speaker]) => speaker.split(" · ")[0]);
  const tales = rows.map(([where,,subject,source],j) => {
    const turn = j+1, teller = tellers[j];
    assert.equal(where,"Day "+day+" · "+turn);
    const number = roman+"."+turn;
    const id = "day-"+day+"-"+turn;
    const locator = number + (turn === 1 ? " · heading, invitation and rubric" : turn < 10 ? " · rubric and transitions" : " · rubric and opening");
    const cue = turn===1 ? teller+" opens the round. "+theme :
      turn===9 ? teller+" takes the ninth turn, leaving "+tellers[9]+" to close." :
      teller+" follows "+tellers[j-1]+". "+tellers[j+1]+" speaks next.";
    let evidence = cite(locator,subject+" "+cue,[source-1]);
    if (number==="X.7") evidence = cite(locator, "Pampinea tells how King Pedro answers a young woman’s love. The appointment that follows will give the eighth tale two possible speakers.");
    if (turn === 10) evidence = cite(locator, comment, [source-1]);
    if (number === "I.4") evidence = cite(locator, "Dioneo tells of a monk and his superior. Six tales still follow his. His bargain with Filomena comes after I.10.");
    if (number === "II.9") evidence = cite(locator, "Only Filomena and Dioneo remain. She recalls their agreement and takes the ninth turn herself. Her story of Bernabo’s wager prompts him to change his tale.");
    if (number === "X.8") evidence = variant;
    if (number === "X.9") evidence = cite(locator, "Pamfilo twice names Filomena as the previous speaker and reserves the last place for Dioneo. His own story brings Torello from Alexandria to Pavia by extraordinary means.", [0,4]);
    assert.ok(code[teller], number);
    return { id, name:number+" · "+teller, teller, turn, evidence };
  });
  return { roman, day, t, weekday, ruler, theme, tales, finale, stance };
});

function board() {
  const spec = [];
  const text = (x,y,value,size,style="label",tint="ink",anchor="middle") =>
    spec.push({mark:"text",at:[x,y],text:value,size,style,tint,anchor});
  const rule = (points,tint="gold",weight=1) => spec.push({mark:"rule",points,tint,weight});
  const card = (id,name,box,title,size,evidence,more={}) =>
    spec.push({mark:"card",id,name,box,title,size,shape:"plain",...evidence,...more});
  function wreath(x,y) {
    for (const flip of [true,false]) {
      spec.push({mark:"shape",at:[x,y],flip,tint:"green",weight:1.6,
        path:"M-5 24 Q20 22 24 4 Q28 -17 7 -24"});
      spec.push({mark:"shape",at:[x,y],flip,tint:"green",fill:"green",weight:1.3,
        path:"M8 22 Q13 26 23 21 Q15 19 8 22 Z M19 15 Q27 17 32 8 Q23 10 19 15 Z M24 3 Q33 -1 31 -12 Q25 -7 24 3 Z M22 -9 Q24 -20 13 -25 Q14 -16 22 -9 Z M11 -22 Q7 -29 0 -26 Q4 -21 11 -22 Z"});
    }
  }
  function star(x,y) {
    const points = Array.from({length:17}, (_,i) => {
      const r = i%2 ? 5 : i%4 ? 10 : 14;
      return [Math.round(r*Math.sin(i*Math.PI/8)),Math.round(r*Math.cos(i*Math.PI/8))];
    });
    spec.push({mark:"shape",at:[x,y],points,fill:"gold",tint:"red",weight:2});
  }

  const columns = [309,384,459,534,609,684,759,864,969,1053];
  const row = n => 216 + (n-1)*60 + (n>2?24:0) + (n>7?24:0);
  // The strip begins after Pampinea’s last word. Its one wreath is the
  // sole occasion on which Dioneo presides over a day he also closes.
  spec.push({mark:"band",box:[1012,row(2)-28,82,row(10)-row(2)+56],tint:"red",line:"double",weight:2});
  card("bargain","Filomena’s concession",[438,31,892,56],"Fourth once, last nine times",47,bargain);
  wreath(507,118);
  text(560,125,"The ruler’s turn",24,"label","green","start");
  star(837,118);
  text(870,125,"Filomena lets Dioneo choose his subject",24,"label","red","start");
  text(66,169,"Day",15,"heading");
  text(181,169,"Ruler",15,"heading");
  columns.forEach((x,i) => text(x,169,String(i+1),24,"label",i===9?"red":"ink"));
  text(1234,169,"The last turn",16,"heading");
  rule([[42,183],[1357,183]],"gold",1.8);
  rule([[270,183],[270,835]]);

  for (const {day,roman,ruler,theme,tales,stance} of days) {
    const y = row(day);
    text(65,y+6,roman,23);
    text(114,y+5,code[ruler],18,"label","green");
    card("ruler-"+day,roman+" · "+ruler+" presides",[138,y-21,127,42],ruler,23,
      cite(roman+" · heading and introduction",theme+" "+tales[0].teller+" begins and "+tales[9].teller+" closes."));
    for (const {id,name,teller,turn,evidence} of tales) {
      const split = id==="day-10-8";
      const x = columns[turn-1]-(split?30:0);
      if (ruler===teller) wreath(x,y);
      if (turn===10 && day>1) star(1114,y);
      if (teller==="Dioneo" && day===1)
        spec.push({mark:"shape",at:[x,y],tint:"red",fill:"red",weight:2.2,path:"M-34 0 L0 -25 L34 0 L0 25 Z"});
      card(id,name,[x-26,y-19,52,38],code[teller],split?21:teller==="Dioneo"?27:23,evidence,
        split ? {shape:"box",tint:"teal",weight:2} : {});
      if (split) card("payne","X.8 · Fiammetta in Payne",[x+34,y-19,52,38],"FI",21,
        cite("X.8 · Payne, opening after Pampinea", "Read this appointment literally and Fiammetta speaks twice on Day X, at six and eight. That gives her eleven stories and Filomena nine. X.9 contradicts the appointment.", [0,1]),
        {shape:"box",tint:"violet",line:"dashed",weight:2});
    }
    text(1138,y+6,stance,22,"caption",day===6||day===7?"red":"ink","start");
    if (day===2 || day===7) {
      const i = day===2 ? 0 : 1;
      rule([[42,y+42],[374,y+42]]);
      rule([[834,y+42],[1000,y+42]]);
      rule([[1126,y+42],[1357,y+42]]);
      card("rest-"+day,"Pause after "+roman,[380,y+28,448,28],"Friday and Saturday · no tales",19,rests[i]);
    } else if (day<10) {
      rule([[42,y+30],[1000,y+30]],"gold",0.6);
      rule([[1126,y+30],[1357,y+30]],"gold",0.6);
    }
  }
  // Two selectable readings share a single cell. Focus each to trace the
  // effect of that one choice on the two totals across all hundred turns.
  text(64,876,"Who speaks at X.8?",29,"title","ink","start");
  text(64,907,"Choose a name to compare the counts.",21,"caption","ink","start");
  card("filomena","Filomena’s ten turns",[428,867,406,56],"Filomena 10 · Fiammetta 10",22,variant,
    {shape:"round",tint:"teal",text:"Rigg, the Italian and Payne’s X.9"});
  card("fiammetta","Fiammetta’s eleven turns",[894,867,406,56],"Filomena 9 · Fiammetta 11",22,
    cite("X.6 and X.8 · Payne’s openings", "Counting both appointments as Fiammetta’s leaves Filomena without a story on Day X. The hundredth tale still belongs to Dioneo.",[0,1]),
    {shape:"box",tint:"violet",line:"dashed",text:"Payne’s opening at X.8"});
  for (const [from,to,tint,line] of [["day-10-8","filomena","teal","solid"],["payne","fiammetta","violet","dashed"]]) {
    spec.push({mark:"link",from,to,tint,line,weight:2.8,bend:"elbow",onFocus:from,...variant,
      name:"X.8 · "+(from==="payne"?"Payne’s opening":"The next opening"),id:"count-"+from});
  }
  return {
    id:companion,name:"Dioneo’s bargain",
    note:"Dioneo offers to speak last if he can choose his subject. Read each row across, matching the letters to the names at left. Compare VI.10 with VII.10. On his own day as king he uses the freedom he set aside the day before. Open either name at X.8 to follow its count.",
    limits:"The laurel marks the ruler’s own story. The star marks permission, even on Day IX when everyone may choose. The two names at X.8 offer rival readings of one turn. The arrangement gives speaking order and makes no claim about seating.",
    geography:{chart:"diagram",archetype:"board",cartouche:[209,87],spec},
  };
}

function timeline() {
  const tracks = [
    ["company","The company","Florence and beyond","#226378"],
    ["ruler","The laurel","Ten sessions","#2b6040"],
    ["last","The tenth tale","Pampinea, then Dioneo","#9b3a25"],
    ["voice","Between tales","Plans and pauses","#624b7c"],
  ].map(([id,label,sublabel,tint]) => ({id,label,sublabel,tint,kind:"thread"}));
  const weekdays = ["Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday","Monday"];
  const weekday = t => weekdays[t%7];
  const events = [];
  function add(t,track,id,name,evidence,detail={}) {
    events.push({id,name,t,track,readingOrder:events.length+1,date:weekday(t),clockValue:weekday(t),
      major:true,...evidence,...detail});
  }
  function pause(t,i) {
    const {locator,refs} = rests[i];
    const friday = i===0
      ? "Neifile sets Friday aside for prayers in remembrance of the Passion."
      : "Friday brings the second pause. Lauretta has reminded the others of their observance under Neifile.";
    const saturday = i===0
      ? "Neifile speaks of washing after the week’s work and of those who fast and rest in honour of the Virgin."
      : "The second Saturday passes without a round of stories. Lauretta’s next assembly falls on Sunday.";
    add(t+1,"voice","friday-"+(i+1),i?"Prayer again":"Prayers",cite(locator,friday,refs));
    add(t+2,"voice","saturday-"+(i+1),i?"A second rest":"Washing",cite(locator,saturday,refs));
  }
  add(0,"company","meet","Santa Maria Novella",cite("I · introduction, Tuesday morning",
    "Seven women meet in the Florentine church during the plague of 1348. Three men join them. They agree to leave the city."));
  for (const {roman,day,t,weekday:dayName,ruler,theme,tales,finale} of days) {
    assert.equal(dayName,weekday(t));
    if (day===1) add(t,"company","departure","First palace",cite("I · introduction, Wednesday morning",
      "The ten leave Florence and reach a palace on a hill. Pampinea receives the first laurel wreath."));
    if (day===3) add(t,"company","move","Second palace",cite("III · introduction, Sunday walk",
      "On Sunday they walk west to a second palace. At the fountain the overflow makes its way around the lawn and down to two mills."));
    if (day===6) add(t,"company","licisca","Licisca and Tindaro",cite("VI · introduction, before the first story",
      "A quarrel in the kitchen interrupts the assembly. Dioneo sides with Licisca. Her words will give him a theme for tomorrow."));
    add(t,"ruler","day-"+day,roman+" · "+ruler,cite(roman+" · heading and first tale",
      theme+" "+tales[0].teller+" takes the first turn."+
      (day===7?" The company tells its stories by the lake in the Ladies’ Valley.":"")));
    if (day===10) add(t,"voice","eighth","X.8 · Two names",variant,{certainty:"disputed"});
    add(t,"last","close-"+day,finale,tales[9].evidence);
    if (day===1) add(t,"voice","bargain","Filomena agrees",bargain);
    if (day===2) {
      add(t,"voice","neifile","Neifile’s plan",rests[0]);
      pause(t,0);
    }
    if (day===6) add(t,"voice","crown","A king’s theme",cite("VI · conclusion, after Elisa crowns Dioneo",
      "Dioneo credits Licisca with his choice for Day VII. He asks for stories of wives who trick their husbands."));
    if (day===7) {
      add(t,"company","return","Back from the lake",cite("VII · conclusion, coronation to supper and dancing",
        "Dioneo crowns Lauretta. She proposes a wider theme of tricks for tomorrow. They eat beside the lake and return to the palace. There they dance by the fountain.",[1]));
      add(t,"voice","defer","After the song",rests[1]);
      pause(t,1);
    }
    if (day===10) add(t,"company","proposal","Pamfilo’s proposal",cite("X · conclusion, after Griselda",
      "Pamfilo reckons tomorrow as the fifteenth day since their departure and proposes that they return to Florence."));
  }
  add(15,"company","home","Florence again",cite("X · conclusion, last paragraph",
    "The next morning the company goes back to Santa Maria Novella. The men take their leave, and the women go home."));
  const lookup = id => events.find(e => e.id===id);
  // These reigns span both days of rest. The endpoints count calendar
  // dates from coronation to the next coronation, with no hour assumed.
  const spans = [
    ["neifile","day-3","close-3","Neifile holds the laurel","II and III · conclusions. Filomena crowns Neifile, who next crowns Filostrato."],
    ["return","day-8","close-8","Lauretta holds the laurel","VII and VIII · conclusions. Dioneo crowns Lauretta, who next crowns Emilia."],
  ].map(([start,session,last,label,note]) => ({
    id:"reign-"+session,label,note,track:"voice",t0:lookup(start).t,t1:lookup(session).t,
    kind:"reign",tint:"#2b6040",h:32,books:[title],
    readingRange:[lookup(start).readingOrder,lookup(last).readingOrder],
  }));
  const links = [
    ["bargain","close-2","First closing turn","Filomena recalls the agreement at II.9 and takes the ninth turn. Dioneo follows with Paganino.", "I · conclusion and II.9–10 · openings"],
    ["neifile","day-3","Sunday under Neifile","Neifile accepts the crown on Thursday. Two days of rest intervene before she presides over the tales."],
    ["licisca","day-7","From the kitchen","At the close of VI, Dioneo credits Licisca with the theme of VII.", "VI · introduction and conclusion, VII · heading"],
    ["crown","close-7","His own exception","Dioneo pleads his privilege on the very day he made the rule."],
    ["defer","day-8","Sunday under Lauretta","The rule of observance delays Lauretta’s stories of tricks for two days."],
    ["proposal","home","Back to the church","The ten act on Pamfilo’s proposal the next morning."],
  ].map(([from,to,label,note,locator]) => ({
    from,to,label,kind:"causal",...cite(locator || lookup(from).locator+" and "+lookup(to).locator,
      note,[...new Set([...lookup(from).refs,...lookup(to).refs])]),
  }));
  const routes = [
    {name:"Ten rulers",stops:events.filter(e => e.track==="ruler").map(e => e.name),refs:[0],
      note:"Read the ten day headings. The company passes the laurel at each conclusion from I through IX, even when the next stories must wait."},
    {name:"Two Sundays",stops:["neifile","friday-1","saturday-1","move","day-3","return","defer","friday-2","saturday-2","day-8"].map(id => lookup(id).name),refs:[0,1],
      note:"Follow the two pauses from the conclusions of II and VII. Before the second, Lauretta has already named her theme and returned to the palace."},
    {name:"The last word",stops:["bargain","close-2","close-6","crown","close-7","eighth","close-10"].map(id => lookup(id).name),refs:variant.refs,
      note:"Compare the closing tales of VI and VII. Only the second needs Dioneo’s privilege. At X.8 Payne and the Italian disagree on the teller, yet all leave him the last turn."},
  ];
  const chronology = {
    basis:"Count weekdays from the Tuesday meeting at Santa Maria Novella. The ten leave on Wednesday. After II and VII they set Friday and Saturday aside, so III and VIII both open on Sunday.",
    travel:"At the end of VII the company returns from the lake before Lauretta remembers Friday. Follow the passage order from the return through Filomena’s song to the delay.",
    uncertainty:"Weekdays between these cues follow by counting. Pamfilo’s fifteen days at the close of X include both departure and return. A shared weekday gives no hour. The rival names at X.8 belong to a single telling.",
    refs:[0,1,2,3,4],
  };
  const clock = {
    t0:-0.5,t1:15.5,stepMajor:1,stepMinor:1,format:"day",
    phases:[
      {label:"Florence and I–II",t0:-0.5,t1:2.5,tone:"morning"},
      {label:"First pause",t0:2.5,t1:4.5,tone:"night"},
      {label:"III–VII",t0:4.5,t1:9.5,tone:"morning"},
      {label:"Second pause",t0:9.5,t1:11.5,tone:"night"},
      {label:"VIII–X and home",t0:11.5,t1:15.5,tone:"morning"},
    ],
    chimes:[5,12].map(t=>({t,label:"Sunday",major:true})),
  };
  const ticks = Array.from({length:16},(_,t) => ({t,label:weekday(t).slice(0,3),major:true}));
  return {
    id:companion+"-timeline",name:"Four days without tales",routes,
    note:"Why does each Thursday lead straight to a Sunday in the tales? Compare Neifile’s plan with Lauretta’s change of mind. In passage order, follow the return from the lake to the end of Filomena’s song.",
    limits:"The clock follows the storytellers in 1348. Its steps count weekdays. The characters in the hundred tales keep their own time. The names on the third line identify tales by their subjects.",
    geography:{chart:"timeline",archetype:"clock",calendar:"1348 · the company’s weekdays",cartouche:[272,39],
      chronology,clock,tracks,events,links,spans,axis:{label:"Weekday",ticks},
      dynamic:{projections:["clock-strip","reading"],timeUnit:"day",playheadLabel:"The company’s day",bookOrder:[title],
        presets:[
          {id:"calendar",label:"Weekdays",projection:"clock-strip"},
          {id:"telling",label:"Passage order",projection:"reading"},
          {id:"sessions",label:"Ten sessions",projection:"clock-strip",trackIds:["ruler","last"]},
        ]}},
    places:{regions:{"First pause":[230,80,456,845],"Second pause":[760,80,460,845]}},
  };
}

function publish(sheet) {
  const {id,limits,routes=[],...rest} = sheet;
  const dir = process.argv[2] || path.join(__dirname,"../../data",id);
  if (path.basename(dir)!==id) return;
  const report = writeSheet(dir,{...common,id,...rest,books:[{title,sources,limits,routes}]});
  console.log(id,report.bytes,report.limit);
}
publish(board());
publish(timeline());
