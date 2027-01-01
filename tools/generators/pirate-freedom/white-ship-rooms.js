// Accommodation, deck plan and body sections of the Castillo Blanco.
"use strict";
const { section } = require("../../kit/section");
const { circle, ellipse, limb, lerp } = require("../../kit/paths");
const { paper, sample, box, through, h, r, rig } = require("./white-ship-hull");

function rooms(d) {
  const { line, shape, body, deck, sole, quarter, close, fine, point, name, tag, measure } = d;
  const [a,b] = r.wall, wall = r.bulkhead, [, shallow,, high] = r.cabinet;
  const [ww, wh, sill] = r.window;
  const outline = pts => d.pen(pts, "assumed", { closed: true });
  for (const x of r.windows) {
    const z = sole(x) + sill;
    shape(box(x - ww / 2, z, ww, wh), 0.8, { fill: "water" });
    line([[x, z], [x, z + wh]], 0.53);
    line([[x - ww / 2, z + wh / 2], [x + ww / 2, z + wh / 2]], 0.46);
    shape(box(x - ww / 2 - h.lining, z - h.lining, ww + 2 * h.lining, h.lining), 0.3, close);
  }
  // The tops are level. Each foot is cut to the fall of the deck beneath it.
  const standing = (x, width, top, floor = sole) => [
    [x, floor(x)], [x + width, floor(x + width)], [x + width, top], [x, top],
  ];
  for (const [x] of r.bunks) {
    const z = sole(x);
    for (const climb of [r.bunk[2], r.bunk[2] + r.bunk[1]]) {
      shape(box(x, z + climb, r.bunk[0], h.plank), 0.52);
      shape(box(x, z + climb + h.plank, r.bunk[0], h.plank), 0.32, close);
    }
    for (const u of [x, x + r.bunk[0] - h.lining])
      shape(standing(u, h.lining, z + r.bunk[1] + r.bunk[2] + h.plank), 0.45);
  }
  // A–A′ looks across the keel from starboard. The table, chairs and
  // cabin chests are all on the removed side and appear only in plan.
  for (const [x, side] of [[a,-1], [b,1]]) {
    const z = sole(x);
    body(box(x, z, -side * wall, r.quarterRise - h.deck), { sw: 1 });
    shape(standing(x, side * shallow, z + high), 0.63);
    shape(box(x, z + high - h.lining, side * shallow, h.lining), 0.35, close);
    const pin = z + high * 0.72;
    shape(box(x, pin, side * shallow / 2, h.pin), 0.43, close);
    if (side < 0) {
      d.pen([[x - shallow / 2, pin + r.pegTravel], [x, pin + r.pegTravel]], "hidden", { ...fine, dash: [0.6,0.5] });
      const label = z + high + h.plank;
      tag("peg", point(x - 0.52, label), 2.85, { ...fine, anchor: "end" });
      line([[x - 0.49, label], [x - shallow / 2, pin + h.pin]], 0.27, fine);
    }
  }
  d.dimension([a + wall, sole(a)], [b - wall, sole(b)], -13, measure(b - a - 2 * wall), { ...close, size: 5.9 });
  d.dimension([b + shallow, sole(b)], [b + shallow, quarter(b) - h.deck - h.beamThickness], 7,
    measure(r.quarterRise - h.deck - h.beamThickness), { ...fine, size: 3 });
  body(box(r.cabinEnd - wall, sole(r.cabinEnd), wall, r.quarterRise - h.deck), { sw: 1.2 });
  const ladder = (from, to) => {
    const n = Math.round((from[1] - to[1]) / r.tread);
    shape(limb([from,to], h.plank), 0.62);
    for (const [x, z] of sample(0, 1, n, t => lerp(from,to,t))) {
      shape(box(x - h.plank, z, h.plank * 2, h.lining), 0.45);
      shape(circle(x, z + h.lining / 2, h.pin / 2, 8), 0.28, fine);
    }
  };
  ladder([r.cabinEnd, quarter(r.cabinEnd)], [r.cabinEnd + r.ladder, deck(r.cabinEnd + r.ladder)]);
  ladder([r.hatch[1], deck(r.hatch[1])], [r.hatch[1] - r.ladder, r.holdFloor]);
  const [x, z, rad] = rig.wheel, axle = quarter(x) + z;
  // Seen edge-on in the fore-and-aft section.
  shape(box(x - h.plank, quarter(x), h.plank, z), 0.76);
  shape(box(x, axle - rad, h.plank, rad * 2), 0.8);
  for (const s of [-1, 1]) {
    shape(box(x + h.pin / 2, axle + s * rad, h.pin, s * 0.11), 0.55, close);
    line([[x, axle], [x + h.plank, axle + s * rad]], 0.35, fine);
  }
  shape(box(x - h.frame, axle - h.plank, h.frame * 2, h.plank * 2), 0.61, { fill: "pale" });
  const top = quarter(rig.signals) + r.chest[2];
  shape(standing(rig.signals, r.chest[0], top, quarter), 0.7);
  for (const u of [0.15,0.85])
    shape(standing(rig.signals + u * r.chest[0], h.pin, top, quarter), 0.31, close);

  // The spatial relation of these rooms to the main deck is known. Their
  // projections on the far side of the hold are assumptions throughout.
  const { shelf, locker, store, galley, doorPost, timber } = r;
  for (const [a,b] of [locker,store,galley]) {
    const top = a < r.cabinEnd ? sole(a) : deck(a);
    outline(box(a, shelf, b - a, top - shelf - h.beamThickness - h.deck));
  }
  for (const off of [0,1]) {
    const z = shelf + off * h.frame;
    line([[locker[0],z],[locker[1],z]], 0.45, close);
    for (let i = 0; i < 6 - off; i++) {
      const u = locker[0] + h.frame * (i + 1) + off * 0.1;
      shape(ellipse(u,z + 0.086,0.094,0.086), 0.36, close);
      line(sample(0, 7, 14, t => [u + t * 0.01 * Math.cos(t), z + 0.086 + t * 0.01 * Math.sin(t)]), 0.22, fine);
    }
  }
  d.pen(box(doorPost, shelf, r.door, r.quarterRise - h.deck - h.beamThickness), "assumed", {closed:true,sw:0.72});
  for (const t of [0.25,0.5,0.75]) {
    const u = doorPost + r.door*t;
    line([[u,shelf],[u,shelf+r.quarterRise-h.deck-h.beamThickness]],0.26, fine);
  }

  for (const z of [shelf + 0.26, shelf + 1.42])
    shape(box(doorPost, z, r.door * 0.62, h.pin), 0.3, close);
  shape(box(timber - h.frame / 2, r.holdFloor, h.frame, deck(timber) - r.holdFloor - h.deck), 0.77);
  shape(box(timber - h.frame, r.holdFloor - h.plank, 2 * h.frame, h.plank), 0.49);
  line([[locker[1], r.holdFloor],[store[0], r.holdFloor]], 0.66);
  const x0 = r.forecastle, x1 = x0 + r.berth;
  for (const rise of [0, 0.43]) {
    const sag = t => 2.92 + rise - 1.24 * t * (1 - t);
    shape([...sample(0,1,14,t => [x0 + r.berth * t, sag(t)]), [x1 - 0.33, 2.52 + rise], [x0 + 0.42, 2.52 + rise]], 0.41, close);
    for (const u of [x0, x1]) line([[u, sag(0)], [u, deck(u) - h.deck]], 0.37, close);
  }
  tag("chest", point(rig.signals + r.chest[0] / 2, quarter(rig.signals) + 0.14), 2.69, fine);
  tag("rolls", point(locker[0] + 2.1, shelf + 0.23), 3.08, fine);
  tag("rudder", point(-0.87, 1), 6, { ...close, anchor: "end" });
  tag("wheel", point(x + 0.38, axle + 0.19), 6.1, { ...close, anchor: "start" });
  name("castillo-sail-locker", point((locker[0] + locker[1]) / 2, 2.02), 15);
  d.rule([point(6.81,2.11),point(locker[1],r.shelf+0.54)]);
  name("castillo-hold", point(12.27, 1.48), 15, { ls: 1.2, onLand: true });
  name("castillo-galley", point((galley[0] + galley[1]) / 2, 2.23), 15, { onLand: true });
  name("castillo-forecastle", point(23.64, 2.23), 13.9, { onLand: true });
  name("castillo-guarded-door", point(17.14, 2.99), 13.5, { anchor: "middle", onLand: true });
  tag("assumed-door", point(17.87, 1.49), 5.9, { ...close, italic: true });
}

function planView(d) {
  const { beam, aft, end, plan, close, fine, shape, line, name, tag, body, masts } = d;
  const opts = { plan: true }, mid = { ...opts, ...close }, tiny = { ...opts, ...fine };
  const edge = (side, inset = 0) => sample(aft, end, 90, x => [x, side * Math.max(0, beam(x) - inset)]);
  const hull = [...edge(1), ...edge(-1).reverse()];
  d.pen(hull, "plan", { ...opts, closed: true, sw: 1.86 });
  for (const side of [-1, 1]) {
    for (const w of [h.plank, h.plank + h.frame, h.plank + h.frame + h.lining])
      d.pen(edge(side, w), "plan", { ...opts, sw: w === h.plank ? 0.75 : 0.48 });
    const frame = (x, w) => [x, side * (beam(x) - w)];
    for (let x = aft + h.pitch; x < h.length - h.pitch; x += h.pitch) {
      const y = x + h.frame;
      shape([frame(x,h.plank),frame(y,h.plank),frame(y,h.plank + h.frame),frame(x,h.plank + h.frame)], 0.43, { ...opts, fill: "pale" });
      shape(circle(...frame(x + h.frame / 2, h.plank + h.frame / 2), h.pin / 2, 8), 0.28, tiny);
    }
    for (const x of rig.locks) shape(box(x - h.plank, side * beam(x), 2 * h.plank, -side * h.cap), 0.68, { ...opts, fill: "ink" });
  }
  // The planks butt against the inner face of the ceiling, clear of the hatch.
  const inside = x => beam(x) - h.plank - h.frame - h.lining;
  for (let i = -14; i <= 14; i++) {
    const y = i * h.frame;
    for (const [a,b] of Math.abs(y) <= r.halfHatch ? [[r.cabinEnd,r.hatch[0]],[r.hatch[1],h.length]] : [[r.cabinEnd,h.length]]) {
      const run = sample(a,b,96,x=>[x,y]).filter(([x])=>inside(x) >= Math.abs(y));
      if (run.length > 1) line([run[0],run.at(-1)], 0.28, { ...opts, opacity: 0.32 });
    }
  }
  for (const [i, m] of masts.entries()) {
    const width = m.diameter - (d.deck(m.at) - d.step - rig.step[1]) * rig.mastTaper;
    shape(circle(m.at, 0, width / 2 + h.plank, 18), 0.84, opts);
    body(circle(m.at, 0, width / 2, 18), { ...opts, sw: 1 });
    const size = d.caption(i ? "foremast-at-deck" : "mainmast-at-deck", d.cm(width));
    d.dimension([m.at - width / 2,0], [m.at + width / 2,0], -21, size, { ...tiny, size: 2.7 });
    tag(i ? "foremast" : "mainmast", plan(m.at, 0.95), 6, close);
  }
  const [start, stop] = r.hatch, half = r.halfHatch;
  shape(box(start, -half, stop - start, half * 2), 1.3, opts);
  shape(box(start + h.plank, h.plank - half, stop - start - h.plank * 2, 2 * (half - h.plank)), 0.8, opts);
  for (const x of sample(stop - r.ladder, stop - h.plank, 9, x => x))
    line([[x,-half + h.plank], [x,half - h.plank]], 0.64, opts);
  d.dimension([start,half],[stop,half], -13, d.measure(stop - start), { ...mid, size: 6.1 });
  tag("hatch", plan((start + stop) / 2, -1.38), 14.7,{onLand:true});
  const [a,b] = r.wall, [hinge, shallow, width] = r.cabinet;
  const partition = (x,y,w,l) => body(box(x,y,w,l), { ...opts, sw: 0.94 }, "plank");
  const [wall,s] = [r.bulkhead,r.cabinEnd];
  const bottom = x => -inside(x);
  for (const [x, side] of [[a,1],[b,-1]]) {
    partition(x,r.hall,side * wall,hinge - r.hall);
    partition(x,hinge + width,side * wall,inside(x) - hinge - width);
    shape(box(x, hinge, -side * shallow, width), 0.86, opts);
    shape(box(x - side * shallow, hinge, side * h.pin, width), 0.4, mid);
    shape(circle(x,hinge,h.pin,12), 0.53, mid);
    const z = hinge + width * 0.77;
    shape(box(x - side * shallow / 2, z, side * (shallow / 2 + wall), h.pin), 0.32, tiny);
    if (side > 0) {
      d.tag("travel",plan(x+0.37,z+0.14),2.78,fine);
      d.tag("peg-note",plan(x+0.37,z+0.27),2.72,fine);
      d.tag("pivot",plan(x+0.41,hinge+0.2),2.81,fine);
      line([[x,hinge],[x+0.21,hinge+0.21]],0.26,tiny);
    } else d.tag("catch",plan(x-0.36,z+0.14),2.78,fine);
    line([[x+side * wall,z],[x+0.13*side,z],[x+0.17*side,z+0.12]],0.22,tiny);
  }
  partition(a,r.hall,s - a,-wall);
  partition(a,r.hall-r.passage,s - a,-wall);
  partition(a,r.hall - r.passage,-wall,bottom(a) - (r.hall - r.passage));
  partition(s,bottom(s),-wall,r.hall - r.passage - bottom(s));
  partition(s,r.hall,-wall,r.doorOffset - r.hall);
  partition(s,r.doorOffset + r.door,-wall,inside(s) - r.doorOffset - r.door);
  const door = (x,y,w) => {
    shape(box(x-w,y,w,h.pin), 0.53, opts);
    d.pen(sample(0,Math.PI/2,12,t=>[x-w*Math.cos(t), y+w*Math.sin(t)]), "hidden", opts);
  };
  door(s,r.doorOffset,r.door);
  door(s,r.hall-r.passage,r.passage);
  for (const [x,y] of r.bunks) {
    const [w,l] = r.bunk;
    shape(box(x,y,w,l), 0.73, opts);
    shape(box(x + h.lining,y + h.lining,w - 2 * h.lining,l - 2 * h.lining), 0.44, mid);
    shape(box(x + 0.08,y + 0.1,0.34,l - 0.2), 0.36, mid);
  }
  const [tx, ty, widthTable, lengthTable] = r.table;
  const [chestWidth, chestDepth] = r.chest;
  shape(box(...r.table), 0.75, opts);
  tag("table", plan(tx + widthTable / 2, ty + lengthTable / 2 - h.lining), 4.8, close);
  for (const x of [tx - chestDepth, tx + widthTable])
    shape(box(x, ty + h.frame, chestDepth, chestDepth), 0.51, mid);
  const chest = (x, y) => {
    shape(box(x, y, chestWidth, chestDepth), 0.65, opts);
    for (const t of [0.15, 0.85])
      shape(box(x + t * chestWidth - h.pin / 2, y, h.pin, chestDepth), 0.32, tiny);
    shape(box(x + chestWidth / 2 - h.pin, y + chestDepth - h.lining, 2 * h.pin, h.lining), 0.26, tiny);
  };
  // Four in the Guzmans’ cabin. Chris gives no count for the back cabin.
  for (const x of [b + shallow, s - chestWidth - wall])
    for (const y of [r.hall + h.plank, r.hall + 2 * h.plank + chestDepth]) chest(x, y);
  const pair = tx + widthTable / 2 + 0.1 - chestWidth - h.lining / 2;
  const row = ty - h.lining - chestDepth;
  chest(pair, row);
  chest(pair + chestWidth + h.lining, row);
  tag("chests", plan(pair + chestWidth / 2, row + chestDepth / 2 - h.pin), 3.1, fine);
  for (const x of r.windows) {
    const [a,b] = [x-r.window[0]/2, x+r.window[0]/2];
    shape([[a,inside(a)], [b,inside(b)], [b,beam(b)], [a,beam(a)]], 0.61, opts);
    line([[x,inside(x)],[x,beam(x)]], 0.59, opts);
  }
  for (const y of [r.hall - r.passage, r.doorOffset]) {
    const width = y < 0 ? r.passage : r.door;
    shape(box(s,y,r.passage,width),0.51,opts);
    for (const x of sample(s, s + r.passage, 3, x=>x)) line([[x,y],[x,y + width]], 0.51, opts);
  }
  shape(box(s,1.35,r.ladder, r.passage), 0.63, opts);
  for (const x of sample(s,s+r.ladder,6,x=>x)) line([[x,1.35],[x,1.35+r.passage]],0.55,opts);
  tag("hall", plan((s+a)/2,r.hall - r.passage - 0.41), 12.8);
  d.rule([plan(s-1.4,r.hall-r.passage-0.28),plan(s-1.22,r.hall-r.passage+0.18)]);
  tag("cabinet", plan(b + shallow/2 + 0.041, hinge + width/2), 5, { ...close, rotate: -90, onLand:true });
  tag("bunks", plan(1.2, r.bunks[0][1]+0.34), 5.8, close);
  d.dimension([a, r.hall-r.passage], [a,r.hall], 14, d.caption("passage-width", d.cm(r.passage)), { ...tiny, size: 2.66 });
  d.cut(-1.71, h.length + 0.69, { size: 13.5 });
  name("castillo-back-cabin", plan(0.74,0.59), 14.6);
  name("guzmans-cabin", plan(5.04,1.0), 12.35);
  // Show a spare sweep in its full length on deck. Both ends are tapered.
  for (const side of [-1,1]) {
    const [length,inside,wood,blade,face] = rig.sweep, start = rig.locks[3], y = side * 2.45;
    const xy = t => [start + t,y];
    shape(limb([0,inside/3,inside,length-face,length-0.16,length].map(xy), [wood*0.62,wood,wood,blade,blade,blade*0.82]), 0.64, opts);
    for (const u of [inside-0.08,inside+0.08,length-face])
      line([[start+u,y-wood],[start+u,y+wood]],0.43, mid);
    if (side > 0) d.dimension(xy(0), xy(length), -10, d.measure(length), { ...tiny, size: 2.9 });
  }
  tag("sweeps", plan(16.27,1.85), 14.9, { italic: true, onLand: true });
  tag("main-deck",plan(17.41,-1.21),15,{ls:1.9, onLand:true});
  tag("locks",plan(10.5,2.13),6.25,{...close,onLand:true});
  for(const x of rig.locks.slice(1,3)) d.rule([plan(x, d.beam(x)-0.06),plan((x+10.5)/2,2.48),plan(10.5,2.42)],0.37,close);
  tag("pins",plan(10.54,2.79),2.88,{...fine,onLand:true});
  d.rule([plan(10.54,2.9),plan(10.5,3.27)],0.23,fine);
}

function bodyPlan(d) {
  const centre = 1213, baseline = 779;
  const at = (b,z) => [centre + b*paper.scale, baseline - z*paper.scale];
  const { rule, tag, text, close } = d;
  const lower = through(h.offsets,3), water = through(h.offsets,4);
  const half = h.beam/2;
  for (const z of [0,h.bilge,h.water,h.depth+h.keel]) {
    rule([at(-half-0.22,z), at(half+0.22,z)],0.42,{role:"plan",stroke:"faint"});
    if (z > 0) text(d.measure(z), at(half+0.25, z - 0.04),5.7,{...close,anchor:"start"});
  }
  rule([at(0,0),at(0,5.25)],0.6,{role:"plan"});
  for (const z of [-1,1]) {
    for (let i=1;i<=3;i++) rule([at(z*i,0),at(z*i,4.76)],0.34,{role:"plan",stroke:"faint"});
    tag(z<0?"aft":"fore", at(z*1.7,5.26),13.5,{italic:true});
  }
  for (const [i,x] of h.stations.entries()) {
    const side = x < h.length / 2 ? -1 : 1, breadth=d.beam(x);
    const rail=(x < r.cabinEnd ? d.quarter(x) : d.deck(x)) + h.rail;
    const trace=through([[h.keel, h.keelWidth/2],[h.bilge,Math.max(h.keelWidth/2,lower(x)*breadth)],
      [h.water,water(x)*breadth],[d.deck(x),breadth],[rail,breadth-h.plank]],1);
    rule(sample(h.keel,rail,38,z=>at(side*trace(z),z)), i===3 || i===4?1.18:0.76,{role:"plan"});
    const y = [1.62, 1.76, 2.13, 1.4, 1.4, 2.13, 1.67, 1.55][i];
    text(String(i+1),at(side*(trace(y)+(i===3 || i===4 ? 0.32:-0.21)),y-0.04), 11.8,{italic:true,role:"plan",onLand:true});
  }
  rule([at(-h.keelWidth/2,h.keel),at(-h.keelWidth/2,0),at(h.keelWidth/2,0),at(h.keelWidth/2,h.keel)],1.15,{role:"plan"});
  section({ ...paper, x: centre, y: baseline, rows: d.rows })
    .dimension([-half, 0], [half, 0], 21, d.measure(h.beam), { size: 12 });
}

module.exports = { rooms, planView, bodyPlan };
