// Castillo Blanco. All three projections read the same table of offsets.
"use strict";
const path = require("node:path");
const { faults, weigh, writeJSON } = require("../../kit/write");
const { buildSourceIndex, sheetBooks, sheetTours, sheetWords, tagSheet } = require("../../kit/source");
const { engravedPlaces } = require("../../kit/engraving");
const { section } = require("../../kit/section");
const { circle, lerp } = require("../../kit/paths");
const { GROUP, loadSourceGroup, resolveSheetDir, writeStage } = require("./common");
const { loft, paper, sectionHull, runningGear, box, sample, h, r, rig } = require("./white-ship-hull");
const { rooms, planView, bodyPlan } = require("./white-ship-rooms");

const SHEET = "pirate-freedom-castillo-blanco";
const foot = 0.3048;
const ship = "castillo-blanco", quarter = "castillo-quarterdeck", back = "castillo-back-cabin",
  space = "castillo-secret-room", cabin = "guzmans-cabin", locker = "castillo-sail-locker",
  hold = "castillo-hold", watch = "castillo-guarded-door", galley = "castillo-galley",
  fore = "castillo-forecastle", missing = "castillo-keel-space";
const mid = ([a,b]) => (a+b)/2;

function lettering(d, sheet) {
  const { tag, text, name, say, point, rule, measure, masts } = d;
  const left = { anchor: "start" }, right = { anchor: "end" }, italic = { italic: true };
  const title = { role: "title", ls: 2.35 };
  text(sheet.name.toUpperCase(), [63,80], 29.5, { ...title, ...left, weight: 600, ls: 3.2 });
  name(ship, [64,109], 18, { ...left, ...italic });
  tag("date", [64,132], 15, left);
  rule([[64,146],[357,146]],0.55);
  // Key samples use the same pens as the section itself.
  ["cut","beyond","hidden","assumed"].forEach((key,i) => {
    const x = 65 + (i % 2) * 149, y = 167 + Math.floor(i/2)*23;
    d.pen([x,x+29].map(u=>[(u-paper.x)/paper.scale,(paper.y-y+4)/paper.scale]),key);
    tag(key,[x+37,y],13.5,left);
  });
  tag("schedule",[1002,71],15.7,{...title,...left,ls:1.46});
  rule([[1002,84],[1338,84]],0.78);
  const headroom = r.quarterRise - h.deck - h.beamThickness;
  for (const [i,[key, size]] of [["posts",h.length],["beam",h.beam],["depth",h.depth],["clear",headroom]].entries()) {
    const y = 105 + i*20;
    tag(key,[1002,y],15,left);
    text(measure(size),[1247,y],15,right);
    text(Number((size / foot).toFixed(1)) + " " + say("foot"),[1336,y],15,right);
  }
  rule([[1002,176],[1338,176]],0.6);
  tag("estimate",[1002,195],13.5,left);
  tag("width",[1002,213],13.5,left);
  tag("section",[647,76],16.6,title);
  tag("section-line",[647,100],14.3);
  tag("head",[647,121],13,italic);
  for (const [i,m] of masts.entries()) {
    const [x,y] = point(m.axis(rig.mastBreak),rig.mastBreak);
    rule([[x-31,y+29],[x-15,y+29],[x-10,y+23],[x-10,y+35],[x-4,y+29],[x+27,y+29]],0.59);
    tag(i?"foremast":"mainmast", point(m.axis(8.9) + (i?0.72:-0.72),8.9),13.5,i?left:right);
  }
  name(quarter,point(4.73,6.55),15.2,{ls:0.64});
  rule([point(4.31, 6.4),point(4.31,d.quarter(4.31)+0.69),point(3.86,d.quarter(3.86)+0.43)]);
  name(space,point(mid(r.wall),7.32),15,{projection:"section",target:point(mid(r.wall),d.sole(mid(r.wall))+0.79)});
  rule([point(mid(r.wall),7.16),point(mid(r.wall),d.sole(mid(r.wall))+0.79)]);
  rule(circle(...point(mid(r.wall),d.sole(mid(r.wall))+0.79),1.65),0.42,{closed:true,fill:"ink"});
  tag("bow",point(27.52,6.27),14,{rotate:-17.6, ls:1});
  tag("yards",point(30.44,4.74),14.7);
  for (const [x] of rig.yards) {
    const [u,z] = lerp(...rig.bow,(x - rig.bow[0][0])/(rig.bow[1][0]-rig.bow[0][0]));
    const shift = Math.sign(x-30.44);
    rule([point(30.44+shift*1.31,4.84),point(u,4.84),point(u,z-rig.bowDiameter[0])]);
  }
  tag("plan",[62,581],15.6,{...left,...title});
  tag("body",[1213,562],15.6,title);
  tag("door-note",[59,904],13.9,{...left,...italic});
  // This reading stop is kept in the margin. No mark in the hull assigns a
  // station to the compartment Chris supposes to have been near the keel.
  name(missing,[1092,853],15,left);
  tag("unknown",[1092,874],12.4,left);
  tag("unseen",[1092,891],12.4,left);
  text(sheet.title + "  ·  " + sheet.author,[1037,903],13,{...right,...italic});
  return section({ ...paper, scale: paper.scale * foot, rows: d.rows }).bars(579,888,{feet:20,metres:5,size:11.8});
}

// A single sweep, at the same scale, in a transverse section at an
// amidships oarlock. The blade just reaches the assumed water plane.
function sweepDetail(d) {
  const { tag, fine } = d, [length, grip, diameter, width, paddle] = rig.sweep;
  const x = rig.locks[4], level = d.rail(x), fulcrum = level + diameter / 2;
  const sine = (fulcrum - h.water) / (length - grip - paddle / 4);
  const cosine = Math.sqrt(1 - sine * sine);
  const detail = section({ ...paper, rows: d.rows, x: 612, y: 289 + h.water * paper.scale });
  const at = (along, off=0) => [along*cosine+off*sine, fulcrum-along*sine+off*cosine];
  const blade = length - grip;
  const edge = s => [[-grip,diameter*0.55],[-grip+0.36,diameter],[-grip+0.5,diameter*1.5],
    [0,diameter],[blade-paddle,diameter],[blade-paddle*0.75,width],[blade,width*0.82]].map(([x,w])=>at(x,s*w/2));
  detail.line([[2.88,h.water],[blade+0.34,h.water]],"level",{dash:null,stroke:"blue",sw:0.67});
  detail.body(box(-h.frame/2, d.deck(x), h.frame, h.rail - h.cap),"timber",{sw:0.95,hatchZoom:d.arm});
  detail.body(box(-h.frame,d.deck(x)+h.rail-h.cap,h.frame*2,h.cap),"plank",{sw:0.87,hatchZoom:d.arm});
  detail.line([[-0.87,d.deck(x)],[h.frame/2,d.deck(x)]],"cut",{sw:1.2});
  detail.line([...edge(-1),...edge(1).reverse()],"beyond",{closed:true,fill:"pale",sw:1.06});
  for (const shift of [-0.08,0.08]) detail.line([at(shift,-diameter),at(shift,diameter)],"beyond",{sw:1});
  detail.line([at(blade-paddle),at(blade)],"joint",d.close);
  detail.line([at(-grip+0.51),at(-0.39)],"joint",fine);
  detail.dimension(at(-grip),at(blade),-17,d.measure(length),{...d.close,size:6.2});
  tag("sweep-detail",[697,165],14.8,{ls:0.45});
  tag("sweep-note",[697,185],12.2,{italic:true});
  tag("working",[590,233],6.2,d.close);
  tag("deck",[565,248],6.1,d.close);
  d.text(d.say("outboard")+"  ·  "+d.cm(h.plank),[669,275],3.75,fine);
  detail.line([[h.frame/2+h.plank,2.83],[0.68,2.83],[0.9,2.83]],"joint",fine);
  tag("blade",[737,297],6.2,d.close);
  tag("shaft",[566,211],5.7,d.close);
  // Show how the rail, deck and outer planking meet below the rowlock.
  detail.body(box(-0.87,d.deck(x)-h.deck,0.97,h.deck),"plank",{sw:0.8,hatchZoom:d.arm});
  detail.body(box(-0.87,d.deck(x)-h.deck-h.beamThickness,0.77,h.beamThickness),"timber",{sw:0.81,hatchZoom:d.arm});
  detail.body(box(-h.frame/2,h.water,h.frame,d.deck(x)-h.water-h.deck),"timber",{sw:0.94,hatchZoom:d.arm});
  detail.body(box(h.frame/2,h.water,h.plank,level-h.cap-h.water),"plank",{sw:0.67,hatchZoom:d.arm,angle:90});
  detail.line([[h.frame/2+h.plank,h.water],[2.88,h.water]],"level",{dash:null,stroke:"blue",sw:0.67});
}

function stations(d) {
  const { point, plan, quarter: top } = d;
  return {
    // An account that names only the ship has no station inside the hull.
    [ship]:[182,103], [quarter]:point(3.86,top(3.86)+0.43),
    [back]:plan(1.67,0.3), [space]:plan(mid(r.wall),0.64),
    [cabin]:plan(4.68,0.39), [locker]:point(r.locker[1],r.shelf+0.54),
    [hold]:point(r.timber+0.29,r.holdFloor+0.92), [watch]:point(r.doorPost+r.door/2,r.shelf+1.18),
    [galley]:point(mid(r.galley),r.shelf+0.7), [fore]:point(r.forecastle + r.berth/2,2.5), [missing]:[1076,848],
  };
}

function layers(sheet,d) {
  const { plan, point, positions: p, sole, quarter: roof, say } = d;
  const base = (id,color) => {
    const { label,note } = sheet.plate.layers.find(l=>l.id === id);
    return { id,label,note,color,defaultOn:false,kind:"annotation" };
  };
  const mark = (at,kind,r=4.3,label) => ({at,kind,r,...(label?{label:say(label)}:{})});
  const line = (points,width,dash) => ({points,width,...(dash?{dash}:{})});
  const area = (f, corners, hatch) => ({points:corners.map(c=>f(...c)),opacity:0.22,hatch});
  const [a,b] = r.wall, [y,depth,width] = r.cabinet;
  const hinge = (x,s) => [
    line(sample(0,Math.PI/2,16,t=>plan(x+s*width*Math.sin(t),y+width*Math.cos(t))),1.55,[2,2]),
    line([plan(x,y),plan(x+s*width,y),plan(x+s*width,y-depth),plan(x,y-depth),plan(x,y)],1.92),
  ];
  const reveal = {
    ...base("false-wall-cavity","#92541d"),kind:"zone",
    polygons:[area(plan,box(a+r.bulkhead,r.hall,b-a-r.bulkhead*2,2.99),"diag")],
    lines:[...hinge(a,-1),...hinge(b,1)],
    markers:[mark(plan(a,y),"ring",3.9),mark(plan(b,y),"ring",3.9),mark(plan(mid(r.wall),-0.84),"diamond",4.1,"gold")],
  };
  const refit = {
    ...base("port-royal-refit","#1d6380"),
    lines:[
      ...r.wall.map(x=>line([point(x,sole(x)),point(x,roof(x))],2.7,[6,3])),
      ...rig.yards.map(([,diameter,length],i)=>{
        const z = r.holdFloor + diameter * (i+0.59);
        return line([point(r.timber-length/2,z),point(r.timber+length/2,z)],2.7,[10,2]);
      }),
    ],
    markers:rig.yards.map(([x])=>{
      const [u,z] = lerp(...rig.bow,(x-rig.bow[0][0])/(rig.bow[1][0]-rig.bow[0][0]));
      return mark(point(u,z-rig.bowDiameter[0]*0.79),"ring",7.5);
    }),
  };
  const guards = {
    ...base("guarded-stores","#26635b"),kind:"zone",
    polygons:[area(point,box(r.doorPost,r.shelf,r.door,r.quarterRise-h.deck-h.beamThickness),"cross")],
    markers:[-1,1].map(i=>mark(point(r.doorPost+r.door/2+i*0.47,r.shelf+0.2),"diamond",4.65)),
  };
  const deaths = {
    ...base("deaths-aboard","#a13221"),
    markers:[[locker,"ben"],[hold,"jose"],[watch,"pete-name"],[quarter,"last"]].map(([k,word])=>mark(k === locker ? point(r.locker[1]+0.36,r.shelf+0.45) : k === watch ? point(r.doorPost+r.door/2,r.shelf+0.72) : p[k],"ring",6,word)),
  };
  return [reveal,refit,guards,deaths];
}

function tours(group, sheet, d, place) {
  const src = buildSourceIndex(group,[],{autoAdd:true}), passages = [], { say, point } = d;
  // A named journey can cross the same threshold as two successive
  // recollections in a reading tour. The recollections still have a break.
  const { plan, deck } = d;
  const hall = r.hall - r.passage / 2, landing = r.cabinEnd + r.passage + 0.12;
  const threshold = r.doorOffset + r.door / 2;
  const throughDoor = [
    plan(1.89,-0.56), plan(1.89,hall+0.25), plan(2.03,hall),
    plan(r.wall[0],hall), plan(r.cabinEnd,hall), plan(landing-0.13,hall), plan(landing,hall+0.18),
    plan(landing,threshold-0.19), plan(landing-0.13,threshold),
    plan(r.cabinEnd,threshold), plan(r.cabinEnd-0.32,threshold),
  ];
  const viaCabinet = [plan(r.wall[0]-r.cabinet[1],r.cabinet[0]+r.cabinet[2]/2),plan(r.wall[0],r.cabinet[0]+r.cabinet[2]/2)];
  const across = x => point(x,deck(x)+0.34);
  const toLocker = [
    point(r.cabinEnd,d.quarter(r.cabinEnd)+0.34),across(r.cabinEnd+r.ladder),
    across(rig.masts[0].at),across(r.hatch[1]),point(r.hatch[1]-r.ladder,r.holdFloor+0.59),
    point(r.timber,r.holdFloor+0.59),
  ];
  const stops = {
    "jaime/pilar":[cabin], "jaime/stranger":[quarter,"witness"], "jaime/ben":[locker,"later"],
    "jaime/second":[ship,"second"], "jaime/jose":[hold,"third"], "jaime/pete":[watch,"pete"],
    "jaime/fire":[quarter,"fire"], "jaime/answer":[missing,"missing"],
    "wall/ship":[ship], "wall/woman":[back,"search"], "wall/gold":[space],
    "wall/name":[back], "wall/maid":[cabin,"meeting"], "wall/jaime":[back,"meeting"],
  };
  const routes = sheetTours(group,SHEET,GROUP).map((t,i)=>{
    const visits = t.stops.map(s=>{
      const [id] = stops[s.id];
      const rec = group.byId.events.get(s.event_id) || group.byId.items.get(s.item_id);
      return {id:s.id,place:place(id),label:s.label||s.place,locator:s.locator||rec.locator,
        note:s.note||rec.note||rec.description,refs:src.refs(s.refs||rec.refs),...(s.links?{links:s.links}:{})};
    });
    visits.slice(1).forEach((v,j)=>{
      const [id,gap] = stops[v.id];
      const from=visits[j].place, to=v.place;
      if (passages.some(p=>p.from===from && p.to===to)) return;
      const via = viaCabinet.slice();
      passages.push({from,to,directed:true,...(gap?{break:say(gap)}:{mode:"land",via:id===back?via.reverse():via})});
    });
    return {name:t.name,...(t.major?{major:true}:{}),tint:i?"#1a607e":"#b52822",note:t.note,
      refs:[...new Set(visits.flatMap(v=>v.refs))].sort((a,b)=>a-b),stops:visits.map(v=>v.place),visits};
  });
  for (const route of sheetBooks(group,SHEET)[0].routes) {
    const visits = route.visits.filter(v=>[quarter,locker,back,cabin,space].includes(v.place_id))
      .map(v=>({id:v.id, place:place(v.place_id), label:v.label, note:v.note, locator:v.locator, refs:src.refs(v.refs)}));
    const passage = (a,b,path) => passages.push({from:place(a),to:place(b),directed:true,names:[route.name],
      ...(typeof path==="string"?{break:say(path)}:{mode:"land",via:path})});
    passage(quarter,locker,toLocker);
    passage(locker,back,"back-to-deck");
    passage(back,cabin,throughDoor);
    passage(cabin,back,throughDoor.slice().reverse());
    passage(back,quarter,"on-watch");
    routes.unshift({name:route.name,major:route.major,time:route.time,note:route.note,tint:"#225c61",
      refs:src.refs(route.refs),stops:visits.map(v=>v.place),visits});
  }
  return {passages,books:[{title:sheet.title,limits:sheet.books[0].limits,sources:src.list,routes}]};
}

function buildWhiteShip(out) {
  const group=loadSourceGroup(GROUP), sheet=group.sheets[SHEET];
  const {say}=sheetWords(group,SHEET);
  const d=loft(sheet,say);
  sectionHull(d);
  rooms(d);
  runningGear(d);
  planView(d);
  bodyPlan(d);
  sweepDetail(d);
  const scale=lettering(d,sheet);
  d.positions=stations(d);
  const place=id=>group.byId.places.get(id).name;
  const places=engravedPlaces(group,sheet,d,place);
  const geography={
    chart:"elevation", horizon:960, allEstimated:true, note:sheet.note,
    sources:buildSourceIndex(group,sheet.sources).list, scale, engraving:d.rows,
    overlays:layers(sheet,d), sets:sheet.plate.sets,
  };
  const {passages,books}=tours(group,sheet,d,place);
  tagSheet(group,SHEET,{geography,places,books});
  const errors=faults({id:SHEET,name:sheet.name,note:sheet.note,geography,places,passages,books});
  if (errors.length) throw Error(errors.join("\n"));
  const map={
    version:1,standard:4,tier:sheet.tier,...(sheet.companion?{companion:sheet.companion}:{}),id:SHEET,name:sheet.name,title:sheet.title,author:sheet.author,
    category:sheet.category,kind:sheet.kind,layout:"dense",preview:[14,14,1372,932],
    geography:"geography.json",places:"places.json",passages:"passages.json",books:["book-01.json"],
  };
  const dir=resolveSheetDir(SHEET,out);
  writeStage(dir,"live");
  for (const [file,doc] of Object.entries({map,geography,places,passages,"book-01":books[0]}))
    writeJSON(path.join(dir,file+".json"),doc);
  return {...weigh(path.join(dir,"map.json")),report:{
    places:Object.keys(d.positions).length,engraving:d.rows.length,overlays:geography.overlays.length,unwalked:[],
  }};
}

module.exports = { buildWhiteShip };
