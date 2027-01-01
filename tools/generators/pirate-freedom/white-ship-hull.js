// The coordinates of every view are metres. Project a metre into feet only
// for the dual rule. The rake is the change of station per metre of rise.
"use strict";

const { section } = require("../../kit/section");
const { circle, ellipse, limb, polyPath, lerp } = require("../../kit/paths");
const { hull: h, rooms: r, rig } = require("./base/castillo-blanco.json");

const paper = { x: 119, y: 493, planY: 710, scale: 36 };
const sample = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
const box = (x, y, w, d) => [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];
const band = (a, b, f, depth, n = 16) => [
  ...sample(a, b, n, x => [x, f(x)]), ...sample(b, a, n, x => [x, f(x) - depth]),
];
const cubic = (p, t) => p.length === 1 ? p[0] : cubic(p.slice(1).map((q, i) => lerp(p[i], q, t)), t);

// Shape-preserving cubic interpolation. Flat tangents at the full beam
// keep the waterlines from swelling between measured stations.
function through(points, column) {
  const slope = i => (points[i + 1][column] - points[i][column]) / (points[i + 1][0] - points[i][0]);
  const last = points.length - 1;
  const tangent = points.map((p, i) => {
    if (!i || i === last) return slope(i ? i - 1 : 0);
    const a = slope(i - 1), b = slope(i);
    return a * b > 0 ? 2 * a * b / (a + b) : 0;
  });
  return x => {
    const i = Math.max(0, Math.min(last - 1, points.findLastIndex(p => p[0] <= x)));
    const a = points[i], b = points[i + 1], w = b[0] - a[0], t = Math.max(0, Math.min(1, (x - a[0]) / w));
    return a[column] + (b[column] - a[column]) * t * t * (3 - 2 * t)
      + w * t * (1 - t) * ((1 - t) * tangent[i] - t * tangent[i + 1]);
  };
}

function loft(sheet, say) {
  const s = section(paper);
  const [, arm, glass] = sheet.plate.depth.map(z => z.from);
  const close = { minZoom: arm }, fine = { minZoom: glass };
  const aft = h.offsets[0][0], end = h.offsets.at(-1)[0];
  const beam = through(h.offsets, 1), sheer = through(h.offsets, 2);
  const deck = x => h.keel + h.depth + h.deck + sheer(x);
  const sole = x => r.floor + r.cabinRise * (r.cabinEnd - x) / (r.cabinEnd - aft);
  const quarter = x => sole(x) + r.quarterRise;
  const rail = x => (x < r.cabinEnd ? quarter(x) : deck(x)) + h.rail;
  const step = h.keel + h.frame + h.keelson;
  const masts = rig.masts.map(m => {
    const at = z => m.at + (z - deck(m.at)) * m.rake;
    return { ...m, axis: at, heel: at(step + rig.step[1]) };
  });
  const text = (text, [x, y], size, opts = {}) => s.rows.push({ role: "key", text, x, y, size, ...opts });
  const tag = (id, p, size, opts) => text(say(id), p, size, opts);
  const name = (id, p, size, opts) => tag(id, p, size, { place: id, role: "place", ...opts });
  const rule = (pts, sw = 0.5, {closed, ...opts} = {}) => s.rows.push({ role: "leader", d: polyPath(pts, closed), sw, stroke: "ink", ...opts });
  const line = (pts, sw = 0.72, opts = {}) => s.line(pts, "beyond", { sw, ...opts });
  const shape = (pts, sw, opts) => line(pts, sw, { closed: true, fill: "paper", ...opts });
  const body = (pts, opts, material = "timber") => s.body(pts, material, { hatchZoom: arm, ...opts });
  const measure = m => Number(m.toFixed(2)) + " " + say("metre");
  const cm = m => Number((m * 100).toFixed(1)) + " " + say("cm");
  // Keep printed dimensions in step with the offsets if a timber changes.
  const caption = (key, expected) => {
    const label = say(key);
    if (label !== expected) throw new Error(sheet.sheet_id + ": " + key + " should read " + expected);
    return label;
  };
  return { ...s, caption, pen: s.line, arm, glass, close, fine, aft, end, beam, deck, sole, quarter, rail, step, masts,
    text, tag, name, rule, line, shape, body, measure, cm, say };
}

function sectionHull(d) {
  const { aft, end, beam, deck, sole, quarter, body, line, shape, close, fine, point, plan, rule, text, measure } = d;
  const stem = sample(0, 1, 44, t => cubic(h.stem, t));
  const rabbet = sample(1, 0, 44, t => cubic(h.rabbet, t));
  const stern = sample(0, 1, 26, t => cubic(h.stern, t));
  const foot = h.stern[0][0], toe = h.stem[0][0];
  const bowWater = through(stem.map(([x, z]) => [z, x]), 1)(h.water);
  const aftWater = through(stern.map(([x, z]) => [z, x]), 1)(h.water);
  for (const [left, right, run] of [
    [-2.22, aftWater, stern.filter(p => p[1] < h.water).reverse().concat([[-2.22, 0]])],
    [bowWater, 34.25, [[34.25, 0], ...stem.filter(p => p[1] < h.water)]],
  ]) {
    const surface = [[left, h.water], [right, h.water]];
    d.rows.push({ d: polyPath(surface.concat(run).map(p => point(...p)), true), fill: "water", role: "water", opacity: 0.51 });
    line(surface, 0.68, { stroke: "blue" });
  }
  // Carry the same station numbers down to the plan, beyond the moulded line.
  for (const [i, x] of h.stations.entries()) {
    const u = point(x, 0)[0], high = plan(x, beam(x))[1], low = plan(x, -beam(x))[1];
    rule([[u, paper.y], [u, 503]], 0.36, { role: "plan" });
    rule([[u, i === 3 || i === 4 ? 543 : 519], [u, high - 3]], 0.34, { role: "plan", stroke: "faint" });
    rule([[u, low], [u, low + 8]], 0.42, { role: "plan" });
    for (const y of [515, low + 21]) text(String(i + 1), [u, y], 11.8, { role: "plan", italic: true });
  }

  // A scarf in the long keel. The cut faces take their pattern from the kit.
  body(box(foot, 0, toe - foot, h.keel), {}, "plank");
  body([...stem, ...rabbet]);
  body([...stern, ...stern.slice().reverse().map(([x,z]) => [x + h.post, z])]);
  body(h.rudder, { sw: 1.25 }, "plank");
  for (const z of [0.57, 1.65, 2.34]) {
    const x = through(stern.map(([x,z]) => [z,x]), 1)(z);
    shape(box(x - 0.45, z, 0.58, h.plank), 0.59, { fill: "shade" });
    for (const u of [-0.38, -0.25, 0.06]) shape(circle(x + u, z + h.plank / 2, h.pin / 2), 0.22, fine);
  }
  const joint = h.length / 2;
  line([[joint - 0.66, 0], [joint - 0.66, 0.08], [joint + 0.66, h.keel - 0.08], [joint + 0.66, h.keel]], 0.73);
  for (const x of [joint - 0.44, joint, joint + 0.44])
    shape(box(x, 0.02, h.pin, h.keel - 0.04), 0.28, { ...fine, fill: "ink" });

  // Inside the ship the floors rise into the narrowing ends.
  const floors = through([[0.72, 2.42], [1.7, 1.62], [3.18, 0.92], [6.25, h.keel + h.frame],
    [19.75, h.keel + h.frame], [22.67, 0.85], [24.14, 1.64], [25.18, 3.21]], 1);
  for (let i = 0; i < 7; i++) {
    const f = i / 7;
    for (const [a, b] of [[0.72, 6.25], [19.75, 24.34]]) {
      line(sample(a, b, 18, x => [x, (1 - f) * floors(x) + f * (h.keel + h.frame)]), i ? 0.28 : 0.64, i ? close : {});
    }
  }
  const upper = through([[0.5,3.06], [2.7,2.74], [5.5,2.36], [10.6,2.08], [14.5,2.06], [19,2.22], [23,2.65], [25.2,3.49]],1);
  for (let i=0; i<7; i++) {
    const t = i/7;
    for (const [a,b] of [[0.7, 4.14],[22.74,24.94]]) {
      line(sample(a,b,18, x=>[x,t*upper(x)+(1-t)*floors(x)]), 0.32, {opacity:0.52});
    }
  }
  for (let x = 0.81; x < 24.53; x += h.pitch) {
    const z = floors(x), w = h.frame;
    shape(box(x, z - w, w, w), 0.37, { fill: "pale" });
    const endZ = (x < r.cabinEnd ? sole(x) : deck(x)) - h.deck - h.beamThickness;
    if (endZ > z + w) {
      line([[x, z], [x, endZ]], 0.22, { ...fine, opacity: 0.14 });
      shape(circle(x + w / 2, z - w / 2, h.pin / 2, 8), 0.2, fine);
    }
  }
  body(band(1.48, 24, x => floors(x) + h.keelson, h.keelson, 52), { sw: 1.05 }, "plank");
  const deckRun = (a, b, level) => {
    body(band(a, b, level, h.deck), { sw: 0.87 }, "plank");
    for (let x = a; x < b - h.beamThickness; x += h.beamPitch) {
      const z = level(x) - h.deck;
      body(box(x, z, h.beamThickness, -h.beamThickness), { sw: 0.65 });
      for(const side of [-1,1]){
        const u = x + (side>0 ? h.beamThickness : 0);
        if(u + side*h.frame > a && u + side*h.frame < b)
          line([[u,z-h.frame*0.67],[u + side*h.frame*0.5,z-h.frame*0.28],[u+side*h.frame,z]],0.41,close);
      }
      line([[x + h.pin, z], [x + h.pin, z + h.deck]], 0.23, fine);
    }
  };
  deckRun(-0.05, r.cabinEnd, sole);
  deckRun(aft, r.cabinEnd, quarter);
  const [rear, fore] = r.hatch;
  deckRun(r.cabinEnd, rear, deck);
  deckRun(fore, end - h.post, deck);
  for (const x of [rear - h.plank, fore])
    body(box(x, deck(x), h.plank, h.beamThickness), { sw: 0.84 });
  d.pen([[rear, deck(rear) + h.beamThickness], [fore, deck(fore) + h.beamThickness]], "hidden");
  body(band(aft, -0.04, x => 3.68 + (sole(0) - 3.68) * (x - aft) / -aft, h.plank), { sw: 1 }, "plank");
  body(box(aft, h.stern.at(-1)[1], h.plank, quarter(aft) - h.stern.at(-1)[1]), { sw: 1.24 }, "plank");
  for (const [a, b, f] of [[aft, r.cabinEnd, quarter], [r.cabinEnd, end, deck]]) {
    const edge = x => f(x) + h.rail;
    for (let x = a; x < b - h.cap; x += h.beamPitch / 2) {
      shape(box(x, f(x), h.cap, h.rail), 0.44);
    }
    for (const height of [h.rail * 0.2, h.rail * 0.48, h.rail * 0.79])
      line(sample(a, b, 32, x => [x, f(x) + height]), 0.4, { ...close, opacity: 0.6 });
    shape(band(a, b, edge, h.cap, 36), 0.89, { fill: "pale" });
  }
  d.tag("water", point(29.66, h.water + 0.26), 13, { italic: true });
  text(measure(h.water),point(31.24,h.water+0.26),12);
  d.level(0, 28.57, toe, d.caption("keel-level", d.say("keel") + "  " + measure(0)), { size: 12 });
  d.dimension([0, 0], [h.length, 0], 49, d.caption("length-between-posts", measure(h.length) + "  ·  " + d.say("posts")), { size: 12.8 });
  d.tag("joint",point(joint,-0.29),3.1,fine);
  line([[joint,-0.19],[joint+0.22,0.205]],0.28,fine);
  d.tag("treenail",point(joint+1.18,-0.28),2.9,fine);
  line([[joint+1.18,-0.19],[joint+1.3,0.45]],0.27,fine);
}

function runningGear(d) {
  const { masts, deck, rail, line, shape, body, step, close, fine } = d;
  for (const m of masts) {
    const z0 = step + rig.step[1], z1 = rig.mastBreak, width = z => m.diameter - (z - z0) * rig.mastTaper;
    const edge = (z, side) => [m.axis(z) + side * width(z) / 2, z];
    // Run the shrouds to the omitted masthead. Ratlines follow their taper.
    const span = 1.5 * rig.chainPitch;
    const shrouds = [];
    for (let i = 0; i < 4; i++) {
      const u = m.at - span + i * rig.chainPitch, z = rail(u) - 0.05;
      const end = lerp([u, z], [m.axis(z1 + 5), z1 + 5], (z1 - z) / (z1 + 5 - z));
      shrouds.push([[u,z],end]);
      line([[u, z], end], 0.55);
      shape(ellipse(u, z + 0.1, 0.075, 0.1), 0.57, { fill: "pale" });
      for (let j = 0; j < 3; j++)
        shape(circle(u + (j - 1) * 0.038, z + 0.09 + (j % 2) * 0.055, 0.011), 0.18, fine);
    }
    const pitch = rig.shroudPitch / (z1 - rail(m.at));
    for (let t=pitch; t<1; t+=pitch) {
      line(shrouds.map(pair=>lerp(...pair,t)),0.29,{opacity:0.73});
    }
    body(box(m.heel - rig.step[0] / 2, step, ...rig.step), { sw: 1.04 });
    const post = [edge(z0, -1), edge(z1, -1), [m.axis(z1), z1 - 0.115], edge(z1, 1), edge(z0, 1)];
    shape(post, 1.02);
    body(post, { sw: 1.06 }, "plank");
    for (const z of [deck(m.at), deck(m.at) + 0.11, z1 - 1.5, z1 - 0.45])
      shape(box(edge(z, -1)[0] - 0.025, z, width(z) + 0.05, 0.048), 0.55, { fill: "shade" });
    for (const side of [-1, 1]) {
      line([[...edge(z0 + 0.16, side)], edge(deck(m.at), side)], 0.41, close);
      line([edge(z1 - 0.19, side), [m.axis(z1), z1 - 0.31]], 0.58);
    }
    d.tag("heel",d.point(m.heel-0.82,step+0.42),3.12,{...fine,anchor:"end"});
    line([[m.heel-0.75,step+0.45],[m.heel-0.39,step+0.14]],0.28,fine);
  }
  d.tag("shrouds",d.point(masts[1].axis(10.62)+1,10.62),6.4,{...close,anchor:"start"});
  line([[masts[1].axis(10.62)+0.93,10.69],[masts[1].axis(10.62)+0.4,10.69]],0.36,close);
  const [root, tip] = rig.bow;
  const at = x => lerp(root, tip, (x - root[0]) / (tip[0] - root[0]));
  shape(limb(rig.bow, rig.bowDiameter), 1.3, { fill: "pale" });
  const stay = [masts[1].axis(rig.mastBreak + 6), rig.mastBreak + 6];
  for (const x of [26.55, 29.9, tip[0]]) {
    const start = at(x), top = lerp(start, stay, (tip[1] + 0.35 - start[1]) / (stay[1] - start[1]));
    line([start, top], x === tip[0] ? 0.83 : 0.48);
    if (x === tip[0]) line([[h.length - 0.16, h.water + 0.7], start], 0.44, close);
  }
  for (const [j, [x, diameter]] of rig.yards.entries()) {
    const [u,z] = at(x), y = z - rig.bowDiameter[0] * 0.79;
    shape(circle(u, y, diameter / 2, 16), 0.86, { fill: "ochre" });
    for (const t of [-1, 1]) line([[x + t * diameter, z + 0.21], [u + t * diameter / 2, y]], 0.56);
    for (let i = -2; i < 3; i++) {
      const [a,b] = at(x + i * h.pin);
      line([[a - 0.06, b + 0.19], [a + 0.06, b - 0.19]], 0.28, fine);
    }
    const size = d.caption(j ? "outer-yard-diameter" : "inner-yard-diameter", d.cm(diameter));
    d.text(size,d.point(u-0.58,y-0.12),3.15,{...fine,role:"dimension"});
    line([[u-0.33,y-0.1],[u-diameter/2,y]],0.26,fine);
  }
  for (const x of rig.locks) {
    const z = rail(x);
    line([[x - 0.08, z + 0.14], [x - 0.056, z], [x + 0.056, z], [x + 0.08, z + 0.14]], 1.15);
    shape(box(x - 0.027, z, 0.054, -h.cap), 0.4, close);
  }
}

module.exports = { paper, loft, sectionHull, runningGear, sample, box, through, h, r, rig };
