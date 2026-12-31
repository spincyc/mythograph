#!/usr/bin/env node
// Does the reader's finger land where the story is?
//
// A plate can have every place right and still send somebody through the wrong gate. This holds what
// the sources say of who was where against the stops and the pins:
//
//   No stop where they act    a main traveller acts in a scene at a place the plate marks, and the journey goes by
//   Course in words only      a connection says "north" or "due west", and no bearing holds a plate to it
//   Milestone elsewhere       an event that sums up others leaves out where they happen
//
// It cannot see which gate, which bank or which side of a wall. For that, walk the journey: --walk
// prints each leg with the way it goes on the plate beside the words of the book.
// docs/sources.md, "Stops, legs and milestones", says why.
//
//   node tools/check-journeys.js                       every group. A plate older than this checker is told of its faults and does not stop the build
//   node tools/check-journeys.js --group solar-cycle   one group, and every fault counts
//   node tools/check-journeys.js --group G --facts     only what research has to mend, before anything is drawn
//   node tools/check-journeys.js --sheet solar-viron   one plate, or one timeline with the milestones of its book
//   node tools/check-journeys.js --walk solar-viron [--of nightside-the-long-sun/patera-silk]
//   node tools/check-journeys.js --lower               takes what is clean now off the list of older ones (tools/review/known.json)
"use strict";
const path = require("node:path");
const { parseArgs } = require("node:util");
const { SOURCES_DIR, loadRegistry, loadSourceGroup } = require("./kit/source");
const G = require("./kit/ground");
const J = require("./kit/journeys");
const { groupOf, plate, spatial } = require("./check-ground");
const known = require("./review/known");

const DATA = path.resolve(__dirname, "../data");
const count = (n, noun) => `${n} ${noun}${n === 1 ? "" : "s"}`;
const total = (list) => list.reduce((n, f) => n + f.n, 0);
const push = (map, key, one) => map.get(key)?.push(one) ?? map.set(key, [one]);
const { around, isTimeline } = J;

/** The journeys that carry a sheet: those called major, and the first of each volume. */
function leads(g, view) {
  const by = new Map(g.itineraries.itineraries.map((i) => [i.id, i])), out = new Set();
  for (const b of view.books || []) (b.routes || g.itineraries.itineraries.filter((i) => i.major && i.work_id === b.work_id).map((i) => ({ itinerary_id: i.id }))).forEach((r, n) => {
    const it = by.get(r.itinerary_id);
    if (it && (n === 0 || r.major || it.major)) out.add(it);
  });
  return [...out];
}

/** The marks of one plate where a main traveller acts and does not stop: a line for each journey. */
function missedStops(g, view, p, acts) {
  const mark = (id) => around(g.byId.places, id).find((x) => p.at[x]);
  return leads(g, view).flatMap((it) => {
    const stops = new Set(it.visits.map((v) => mark(v.place_id)).filter(Boolean));
    if (!stops.size) return []; // it runs off this plate
    const reach = p.frames[0].reach, inOne = (id) => around(g.byId.places, id).slice(1).filter((x) => stops.has(x));
    const onPin = (id) => inOne(id).some((x) => Math.hypot(p.at[x][0] - p.at[id][0], p.at[x][1] - p.at[id][1]) < G.LIMIT.close * reach); // a room drawn on the spot of its house
    // To stop in a room is to stop in the house. To stop at the house does not show the room, where the plate has both.
    const seen = new Set([...stops, ...(it.passes || []).map((x) => x.place_id)].flatMap((id) => around(g.byId.places, id))), missed = new Map();
    for (const e of J.scenesOf(g, it, acts)) {
      const m = mark(J.mainPlace(g, e));
      if (m && !seen.has(m) && !onPin(m)) push(missed, m, e);
    }
    if (!missed.size) return [];
    const said = [...missed].sort((a, b) => b[1].length - a[1].length).map(([m, es]) => `${m} (${es[0].name}, ${String(es[0].locator).split(";")[0]}${es.length > 1 ? `, and ${count(es.length - 1, "scene")} more` : ""})`);
    return [{ n: missed.size, text: `${it.id}: ${said.join("; ")}` }];
  });
}

/** Connections between two marks of a plate that name a way in words only, those that a plate draws otherwise first. Before a book has plates, every one counts. */
function looseCourses(g, plates) {
  return J.looseCourses(g).filter(({ c }) => !c.allow?.course).flatMap(({ c, words, ways }) => {
    const on = plates.filter((p) => p.at[c.from_id] && p.at[c.to_id]);
    const off = on.filter((p) => p.frames.some((f) => {
      const [a, z] = [f.at[c.from_id], f.at[c.to_id]], axes = f.axes || { across: "E", down: p.chart === "elevation" ? "depth" : "S" };
      return a && z && ways.every((w) => G.against(axes, a, z, G.WAY[w], f.reach));
    })).map((p) => p.id);
    return on.length || !plates.length ? [{ c, words, off }] : [];
  }).sort((a, b) => b.off.length - a.off.length);
}

/** Milestones that light up nothing on a plate that marks where the events they cover happen. Before a book has plates, every place counts. */
function lostMilestones(g, plates) {
  return J.lostMilestones(g).filter(({ e }) => !e.allow?.where).flatMap(({ e, where, named }) => {
    const lacks = !plates.length ? where : [...new Set(plates.flatMap((p) => where.map((id) => around(g.byId.places, id).find((x) => p.at[x])).filter(Boolean)))].filter((id) => !named(id));
    return lacks.length ? [{ e, lacks }] : [];
  });
}

const fault = (kind, mend, list) => (list.length ? [{ kind, n: total(list), mend, list: list.map((l) => l.text), text: `${mend}: ${list[0].text.slice(0, 300)}${list.length > 1 ? `, and ${count(list.length - 1, "line")} more` : ""}` }] : []);

/** What a group has wrong: { group, facts, milestones, sheets: { id: faults } }, each fault { kind, n, mend, list, text } */
function check(group, { sourcesDir = process.env.MYTHOGRAPH_SOURCES || SOURCES_DIR, dataDir = DATA } = {}) {
  const g = loadSourceGroup(group, { sourcesDir }), views = Object.values(g.sheets), acts = J.stage(g), sheets = {};
  const plates = views.filter(spatial).map((v) => plate(g, v, dataDir)).filter(Boolean);
  for (const p of plates) sheets[p.id] = fault("No stop where they act", "The plate marks these places, somebody who carries the volume acts there, and the journey goes by. Make each a stop, or say in passes of the journey why it is none", missedStops(g, p.view, p, acts));
  for (const v of views) if (isTimeline(v)) sheets[v.sheet_id] = [];
  const courses = fault("Course in words only", "The words of these connections name a way, and no plate is held to it. Write the bearing of the two places, or say in allow.course why the words give none", looseCourses(g, plates).map(({ c, words, off }) => ({ n: 1, text: `${off.length ? `${off.join(" and ")} seems to have it the other way: ` : ""}${c.from_id} to ${c.to_id}, “${words.length > 110 ? words.slice(0, 107) + "…" : words}” (${c.id})` })));
  const milestones = fault("Milestone elsewhere", "What these events cover happens at places that a map marks, and their scenes do not name them in place_ids. The map beside the timeline stays dark there. Name them, or say in allow.where why not", lostMilestones(g, plates).map(({ e, lacks }) => ({ n: 1, text: `${e.id} (${e.name}): ${lacks.join(", ")}` })));
  return { group, sheets, facts: [...courses, ...milestones], milestones, plates: plates.length, journeys: new Set(plates.flatMap((p) => leads(g, p.view))).size };
}

/** What keeps one sheet from being accepted: the stops of a plate, the milestones of a timeline. */
function held(sheet, options = {}) {
  let group;
  try { group = groupOf(sheet, options); } catch { return []; }
  const r = check(group, options), view = loadSourceGroup(group, { sourcesDir: options.sourcesDir }).sheets[sheet];
  return [...(r.sheets[sheet] || []), ...(view && isTimeline(view) ? r.milestones : [])];
}

/** One journey as the plate shows it, leg by leg, to be read beside the book. */
function walk(sheet, { of, sourcesDir = process.env.MYTHOGRAPH_SOURCES || SOURCES_DIR, dataDir = DATA } = {}) {
  const g = loadSourceGroup(groupOf(sheet, { sourcesDir }), { sourcesDir }), view = g.sheets[sheet], p = spatial(view) && plate(g, view, dataDir);
  if (!p) throw new Error(`${sheet} is no map, plan or cutaway that has been drawn`);
  const own = leads(g, view).filter((it) => !of || it.id === of), ways = Object.entries(G.WAY), out = [];
  if (!own.length) throw new Error(`${of ? `${of} is no main journey` : "There is no main journey"} of ${sheet}. It has ${leads(g, view).map((i) => i.id).join(", ") || "none"}`);
  const told = Map.groupBy(g.geography.connections || [], (c) => `${c.from_id} ${c.to_id}`), mark = (id) => around(g.byId.places, id).find((x) => p.at[x]);
  const goes = (a, z) => {
    const f = p.frames.find((x) => x.at[a] && x.at[z]);
    if (!f) return "into another frame";
    const dx = f.at[z][0] - f.at[a][0], dy = f.at[z][1] - f.at[a][1];
    if (G.kindOf(f.axes) !== "plan") return [Math.abs(dx) > 8 && (dx > 0 ? "right" : "left"), Math.abs(dy) > 8 && (dy > 0 ? "down" : "up")].filter(Boolean).join(" and ") || "stays";
    const [e, n] = G.step(f.axes, f.at[a], f.at[z]);
    return Math.hypot(e, n) < 1 ? "stays" : ways.sort(([, u], [, v]) => v[0] * e + v[1] * n - (u[0] * e + u[1] * n))[0][0];
  };
  for (const it of own) {
    out.push(`\n${it.id} · ${it.name}`);
    let last = null;
    it.visits.forEach((v, i) => {
      const m = mark(v.place_id), same = it.visits.findIndex((x) => mark(x.place_id) === m);
      if (!m) return out.push(`  ${String(i + 1).padStart(3)}  off the plate: ${v.place_id}`);
      const c = last && last !== m ? (told.get(`${last} ${m}`) || []).concat(told.get(`${m} ${last}`) || [])[0] : null;
      out.push(`  ${String(i + 1).padStart(3)}  ${last && last !== m ? `${goes(last, m)} to ` : ""}${m}${m === v.place_id ? "" : ` (for ${v.place_id})`}${same < i && last !== m ? `, the pin of stop ${same + 1}` : ""}`);
      out.push(`       ${v.label} · ${v.locator}`);
      if (c) out.push(`       the way: ${[c.mode, c.duration_or_distance, c.note].filter(Boolean).join(" · ")}`);
      last = m;
    });
  }
  return out.join("\n");
}

const tally = (r) => ({ ...(r.facts.length ? { [`${r.group}/journeys`]: total(r.facts) } : {}), ...Object.fromEntries(Object.entries(r.sheets).map(([id, f]) => [id, total(f)]).filter(([, n]) => n)) });

function print(r, only) {
  const say = (name, faults, clean = "stands") => {
    console.log(faults.length ? `  ${name} · ${total(faults)} to fix` : `  ${name} · ${clean}`);
    for (const f of faults) console.log([`    FIX  ${f.kind} (${f.n}). ${f.mend}:`, ...f.list.map((l) => `         ${l}`)].join("\n"));
    return faults.length > 0;
  };
  console.log(`\n${r.group} · ${count(r.plates, "plate")}, ${count(r.journeys, "main journey")}`);
  if (only) return say(only, held(only)); // a timeline answers for the milestones of its book
  return [say("sources", r.facts, "stand"), ...Object.entries(r.sheets).map(([id, faults]) => say(id, faults))].some(Boolean);
}

function main() {
  const { values } = parseArgs({ options: { group: { type: "string" }, sheet: { type: "string" }, walk: { type: "string" }, of: { type: "string" }, facts: { type: "boolean" }, lower: { type: "boolean" }, json: { type: "boolean" }, help: { type: "boolean" } } });
  if (values.help) return console.log("node tools/check-journeys.js [--group GROUP [--facts] | --sheet SHEET] [--json]\nnode tools/check-journeys.js --walk SHEET [--of JOURNEY]\nnode tools/check-journeys.js --lower");
  if (values.walk) return console.log(walk(values.walk, { of: values.of }));
  const groups = values.sheet ? [groupOf(values.sheet)] : values.group ? [values.group] : Object.entries(loadRegistry().groups).filter(([, e]) => e.status !== "pending").map(([g]) => g);
  const reports = groups.map((g) => check(g));
  if (values.facts) for (const r of reports) r.sheets = {};
  if (values.json) return console.log(JSON.stringify(reports, null, 2));
  if (values.sheet || values.group) { if (print(reports[0], values.sheet)) process.exitCode = 1; return; }
  const now = Object.assign({}, ...reports.map(tally)), groupOfId = Object.fromEntries(reports.flatMap((r) => Object.keys(tally(r)).map((id) => [id, r.group])));
  if (!values.lower) console.log(`Journeys: ${count(reports.reduce((n, r) => n + r.journeys, 0), "main journey")} on ${count(reports.reduce((n, r) => n + r.plates, 0), "plate")} of ${count(reports.length, "group")}.`);
  if (!known.tell("journeys", now, { tool: "tools/check-journeys.js", groupOf: groupOfId, lower: values.lower })) process.exitCode = 1;
}

if (require.main === module) {
  try { main(); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
module.exports = { check, held, leads, tally, walk };
