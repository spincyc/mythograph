#!/usr/bin/env node
// Do the maps, plans and cutaways of a book show one and the same ground?
//
// Each plate is held against three things: what the book says of where places lie
// (geography.bearings), the ground of the group (tools/generators/<group>/ground.json), and,
// where no ground has been laid, the other plates that show the same places. A plan leads: where
// it and a cutaway disagree, the cutaway is wrong. docs/briefs/forms.md, "One ground", says why.
//
//   node tools/check-ground.js                      every group. A plate drawn before this checker existed is told of its faults and does not stop the build
//   node tools/check-ground.js --group solar-cycle  the plates of one group, and every fault counts
//   node tools/check-ground.js --sheet solar-whorl  one plate, and every fault counts
//   node tools/check-ground.js --group G --ground   only the ground itself against the book, before anything is drawn from it
//   node tools/check-ground.js --group G --draft SHEET [--draft SHEET]    a first ground.json, from the places of plans that stand
//   node tools/check-ground.js --lower              takes the plates that are clean now off the list of older ones (tools/review/known.json)
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");
const { readStage } = require("../engine/spec");
const { SOURCES_DIR, loadRegistry, loadSourceGroup } = require("./kit/source");
const G = require("./kit/ground");
const { around, isTimeline } = require("./kit/journeys");

const known = require("./review/known");

const DATA = path.resolve(__dirname, "../data");
const SHARED = 3; // places on two plates that make them pictures of one ground
const MOST_ON_PLAN = 1 / 3, MOST_IN_INSETS = 1 / 4; // how much of a plate may be without direction
const WORDS = 4;
const readJSON = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const count = (n, noun) => `${n} ${noun}${n === 1 ? "" : "s"}`;
const percent = (n) => Math.round(n * 100) + "%";
const wordy = (s) => (String(s ?? "").match(/[\p{L}\d]+/gu) || []).length;
const MOST_OFF = 3, MOST_OFF_GROUND = 2; // how many times too long or too short a distance may be, on a plate and on the ground
const BAR = /^\s*([\d,.]+)\s+(leagues?|miles?|kilomet(?:er|re)s?|km|versts?|paces|yards?|feet|met(?:er|re)s?|nautical miles?|days?)\b/i;
const measure = (s) => String(s || "").trim().toLowerCase().replace(/^(?:kilomet(?:er|re)s?|kms)$/, "km").replace(/^mi$/, "mile").replace(/^nmi$/, "nautical mile").replace(/^feet$/, "foot").replace(/metre/, "meter").replace(/s$/, "");
const DOUBTED = new Set(["disputed", "false-belief"]);
const spatial = (view) => view.tier === "atlas" || Boolean(view.axes);

/** The sheets that show one ground: two or more that share places. Known from the views, before anything is drawn. */
function sharing(source) {
  const views = Object.values(source.sheets).filter(spatial), out = new Map();
  const ids = (v) => new Set(Object.entries(v.scope || {}).filter(([k]) => /(^|_)place_ids$/.test(k)).flatMap(([, list]) => list));
  views.forEach((a, i) => views.slice(i + 1).forEach((b) => {
    const mine = ids(a), both = [...ids(b)].filter((id) => mine.has(id));
    if (both.length >= SHARED) out.set(`${a.sheet_id} ${b.sheet_id}`, both);
  }));
  return out;
}

/** Where a drawn sheet has its places, by id, in the main picture and in each inset. */
function plate(source, view, dataDir) {
  const dir = path.join(dataDir, view.sheet_id);
  if (!["map.json", "geography.json", "places.json"].every((f) => fs.existsSync(path.join(dir, f))) || readStage(dir) === "off") return null;
  const geography = readJSON(path.join(dir, "geography.json")), places = readJSON(path.join(dir, "places.json")), at = {};
  for (const part of ["settlements", "estimates", "details"]) for (const [name, v] of Object.entries(places[part] || {})) {
    const id = places.ids?.[name], xy = Array.isArray(v) ? v : v?.at;
    if (id && source.byId.places.has(id) && Array.isArray(xy)) at[id] ??= xy;
  }
  const insets = (view.axes?.insets || []).map((i) => ({ axes: i, ids: new Set(i.place_ids) }));
  const frames = [{ axes: view.axes, at: Object.fromEntries(Object.entries(at).filter(([id]) => !insets.some((i) => i.ids.has(id)))) },
    ...insets.map((i) => ({ axes: i.axes, at: Object.fromEntries(Object.entries(at).filter(([id]) => i.ids.has(id))) }))];
  for (const f of frames) f.reach = G.reachOf(f.at);
  const lettered = Object.keys(places.titles || {}).filter((t) => BAR.test(t)), firm = ["settlements", "details"].flatMap((part) => Object.keys(places[part] || {}).map((name) => places.ids?.[name])).filter((id) => at[id]);
  return { id: view.sheet_id, view, chart: geography.chart || "land", at, frames, scale: geography.scale, lettered, firm: [...new Set(firm)], printed: () => JSON.stringify(places) + JSON.stringify(geography) };
}

/** Every pair of a list. */
const pairs = (list) => list.flatMap((a, i) => list.slice(i + 1).map((b) => [a, b]));

/** The pairs that a frame shows the wrong way round, by what `way` says of them: (a, b) => [east, north], or null when it says nothing. */
function clashes(source, frame, ids, way) {
  const out = [];
  let asked = 0;
  for (const [a, b] of pairs(ids.filter((id) => frame.at[id]))) {
    if (G.nested(source.byId.places, a, b)) continue;
    const said = way(a, b);
    if (!said) continue;
    asked++;
    const wrong = G.against(frame.axes, frame.at[a], frame.at[b], said, frame.reach);
    if (wrong) out.push({ a, b, ...wrong });
  }
  return { asked, out };
}

const how = (c) => (c.how === "turned" ? `${c.degrees} degrees round` : c.how === "reversed" ? "on the wrong side" : `${percent(c.share)} of the section apart, although the line runs across the way between them`);
/** The places that are in most of the clashes, so that a few moves mend many. */
function worst(list, n = 6) {
  const by = new Map();
  for (const c of list) for (const id of [c.a, c.b]) by.set(id, (by.get(id) || 0) + 1);
  return [...by].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).slice(0, n).map(([id, k]) => `${id} (${k})`).join(", ");
}
const examples = (list) => [...list].sort((x, y) => (y.degrees || y.share * 100) - (x.degrees || x.share * 100)).slice(0, 3).map((c) => `${c.b} from ${c.a}: ${how(c)}`).join("; ");

/** What a group's sheets have wrong: { sheets: { id: [{ kind, n, text }] }, ground: [...], looks: [...], asked } */
function check(group, { sourcesDir = process.env.MYTHOGRAPH_SOURCES || SOURCES_DIR, dataDir = DATA, generatorsDir } = {}) {
  const source = loadSourceGroup(group, { sourcesDir }), ground = G.loadGround(group, { root: generatorsDir });
  const report = { group, sheets: {}, ground: [], looks: [], asked: 0, laid: Boolean(ground) };
  const shared = sharing(source), plates = Object.values(source.sheets).filter(spatial).map((v) => plate(source, v, dataDir)).filter(Boolean);
  const bearings = (source.geography.bearings || []).filter((b) => !DOUBTED.has(b.certainty));
  const joined = new Set([...(source.geography.connections || []), ...(source.geography.bearings || [])].flatMap((c) => [c.from_id, c.to_id]));
  const theaterOf = (id) => source.byId.places.get(id)?.theater_id;
  const lands = Object.values(ground || {}).map((g) => ({ at: g.at, least: G.reachOf(g.at) / 500 })); // nearer than that they stand on one spot
  const inGround = (a, b) => {
    const g = lands.find((l) => l.at[a] && l.at[b]), way = g && [g.at[b][0] - g.at[a][0], g.at[b][1] - g.at[a][1]];
    return way && Math.hypot(...way) > g.least ? way : null;
  };

  if (shared.size && !ground) report.ground.push({ kind: "No ground", n: 1, text: `${[...shared].map(([two, ids]) => `${two.replace(" ", " and ")} share ${ids.length} places`).join("; ")}, and ${group} has no ground.json. Lay it before either is drawn: --draft SHEET starts it from a plan` });
  if (ground) {
    for (const [theater, g] of Object.entries(ground)) {
      if (!source.byId.theaters.has(theater)) report.ground.push({ kind: "Ground unknown", n: 1, text: `ground.json has a ground for ${theater}, which is no theater` });
      if (wordy(g.basis) < WORDS) report.ground.push({ kind: "Ground without a basis", n: 1, text: `the ground of ${theater} does not say in basis what fixes it and what is estimated` });
      const lost = Object.keys(g.at).filter((id) => !source.byId.places.has(id));
      if (lost.length) report.ground.push({ kind: "Ground unknown", n: lost.length, text: `the ground of ${theater} holds ${lost.slice(0, 6).join(", ")}, which the sources do not know` });
      const reach = G.reachOf(g.at), up = { across: "E", down: "N" };
      for (const b of bearings) {
        if (!b.bearing || !g.at[b.from_id] || !g.at[b.to_id]) continue;
        report.asked++;
        const wrong = G.against(up, g.at[b.from_id], g.at[b.to_id], G.WAY[b.bearing], reach, { ...G.LIMIT, close: 0 });
        if (wrong) (b.certainty === "inferred" ? report.looks : report.ground).push({ kind: "Ground against the book", n: 1, text: `${b.to_id} lies ${b.bearing} of ${b.from_id} (${b.locator}), and the ground has it ${wrong.degrees} degrees round` });
      }
    }
    for (const g of Object.values(ground)) for (const b of bearings) {
      if (b.distance === undefined || measure(b.unit) !== measure(g.unit) || !g.at[b.from_id] || !g.at[b.to_id]) continue;
      report.asked++;
      const have = Math.hypot(g.at[b.to_id][0] - g.at[b.from_id][0], g.at[b.to_id][1] - g.at[b.from_id][1]), off = have / b.distance;
      if (off > MOST_OFF_GROUND || off < 1 / MOST_OFF_GROUND) (b.certainty === "inferred" ? report.looks : report.ground).push({ kind: "Ground against the book", n: 1, text: `${b.to_id} is ${b.distance} ${b.unit} from ${b.from_id} (${b.locator}), and the ground has ${Math.round(have * 10) / 10}` });
    }
    const open = [...new Set([...shared.values()].flat())].filter((id) => !Object.values(ground).some((g) => g.at[id]) && theaterOf(id));
    if (open.length) report.ground.push({ kind: "Place not on the ground", n: open.length, text: `${count(open.length, "place")} of two sheets or more ${open.length === 1 ? "is" : "are"} not in ground.json: ${open.slice(0, 12).join(", ")}${open.length > 12 ? " …" : ""}` });
  }

  for (const p of plates) {
    const faults = (report.sheets[p.id] = []), add = (kind, n, text) => faults.push({ kind, n, text }), { axes } = p.view, main = p.frames[0];
    const beside = plates.filter((o) => o !== p).map((o) => ({ o, both: Object.keys(p.at).filter((id) => o.at[id]) })).filter((x) => x.both.length >= SHARED);
    // Nobody can check a place that nothing says anything of. It may stand on the plate as a guess, and look like one.
    const bare = p.firm.filter((id) => { const r = source.byId.places.get(id); return !joined.has(id) && !r.within_id && !r.real_geo && !r.spatial_clues?.length; });
    if (bare.length) add("Placed without evidence", bare.length, `${bare.length} of ${p.firm.length} places are drawn as known, and the sources do not say where they lie, by no bearing, connection, within_id, real_geo or spatial_clues: ${bare.slice(0, 8).join(", ")}${bare.length > 8 ? " …" : ""}. Have research carry it over, or draw them under estimates`);
    if (p.lettered.length && !p.scale) add("Scale that nothing holds", p.lettered.length, `“${p.lettered[0]}” is lettered beside a bar drawn by hand. The one scale bar is geography.scale, and then its length can be checked`);
    if (!axes) {
      add("Axes not said", 1, "the view does not say in axes which way runs across the plate and which downward, so nobody can tell what the plate means");
      // What would come of the way most readers take it.
      const guess = { ...main, axes: { across: "E", down: p.chart === "elevation" ? "depth" : "S" } };
      for (const { o, both } of beside) if (G.kindOf(o.view.axes || (o.chart === "elevation" ? null : { across: "E", down: "S" })) === "plan") {
        const theirs = o.view.axes || { across: "E", down: "S" }, c = clashes(source, guess, both, (a, b) => { const v = G.step(theirs, o.at[a], o.at[b]); return Math.hypot(...v) < G.LIMIT.close * o.frames[0].reach ? null : v; });
        report.asked += c.asked;
        if (c.out.length) report.looks.push({ kind: "Read as it looks", n: c.out.length, text: `${p.id}, if west is at its left, puts ${c.out.length} of ${c.asked} pairs of places otherwise than ${o.id}. Most often: ${worst(c.out)}` });
      }
      continue;
    }
    for (const f of [axes, ...(axes.insets || [])]) {
      for (const fault of G.axesFaults(f)) add("Axes that cannot be", 1, fault);
      if (f.across === "none" && wordy(f.why) < WORDS) add("No reason for no direction", 1, `across is none${f === axes ? "" : ` for ${f.place_ids.slice(0, 3).join(", ")}`}, and why does not say why in ${WORDS} words or more`);
    }
    if (G.kindOf(axes) !== "plan") {
      const line = p.view.wording?.captions?.[axes.says];
      if (!line) add("Direction not printed", 1, `the plate is ${G.kindOf(axes) === "none" ? "without direction" : "a section"}, and axes.says names no caption in wording.captions that tells the reader ${G.kindOf(axes) === "none" ? "so" : "which way it is cut and which way one looks"}`);
      else if (!p.printed().includes(JSON.stringify(line).slice(1, -1))) add("Direction not printed", 1, `the caption “${line}” is in the view and not on the plate`);
    }
    // A way out that swallows the picture is no way out.
    const all = Object.keys(p.at).length, loose = [...new Set((axes.insets || []).filter((i) => i.across === "none").flatMap((i) => i.place_ids.filter((id) => p.at[id])))];
    if (loose.length > all * MOST_IN_INSETS) add("Too much without direction", 1, `${loose.length} of ${all} places stand in insets without direction, and ${percent(MOST_IN_INSETS)} is the most`);
    if (axes.across === "none") for (const { o, both } of beside) if (o.chart === "land" && both.length > all * MOST_ON_PLAN) add("Direction denied", 1, `the plate says it has no direction, and ${both.length} of its ${all} places stand on ${o.id}, where they have one. Cut it along a line of that plan`);

    for (const f of p.frames) {
      // A ship has no fixed compass heading, but its decks still have an order.
      const compass = G.kindOf(f.axes) !== "none";
      if (!compass && f.axes.down !== "depth") continue;
      for (const b of bearings) {
        const a = f.at[b.from_id], z = f.at[b.to_id];
        if (!a || !z) continue;
        if (compass && b.bearing) {
          report.asked++;
          const wrong = G.against(f.axes, a, z, G.WAY[b.bearing], f.reach);
          // "North of" in a book is a rough word. That a section spreads the two apart is worth a look; the ground says whether it is wrong.
          const soft = b.certainty === "inferred" || wrong?.how === "apart";
          if (wrong) (soft ? report.looks : faults).push({ kind: "Against the book", n: 1, text: `${soft ? p.id + ": " : ""}${b.to_id} lies ${b.bearing} of ${b.from_id} (${b.locator}). The plate has it ${how(wrong)}` });
        }
        if (b.level && f.axes.down === "depth" && Math.abs(z[1] - a[1]) > G.LIMIT.close * f.reach) {
          report.asked++;
          if (z[1] < a[1] !== (b.level === "above")) add("Against the book", 1, `${b.to_id} is ${b.level} ${b.from_id} (${b.locator}), and the plate has it the other way`);
        }
      }
      if (!compass) continue;
      if (f === main && G.kindOf(f.axes) === "plan") {
        const [, much, unit] = BAR.exec(p.scale?.label || "") || [], far = (b) => Math.hypot(f.at[b.to_id][0] - f.at[b.from_id][0], f.at[b.to_id][1] - f.at[b.from_id][1]);
        const said = bearings.filter((b) => b.distance > 0 && f.at[b.from_id] && f.at[b.to_id]);
        for (const [measured, own] of Map.groupBy(said, (b) => measure(b.unit))) {
          const held = p.scale?.width && measure(unit) === measured, each = own.map((b) => far(b) / b.distance).sort((x, y) => x - y);
          if (!held && own.length < 3) continue;
          const one = held ? p.scale.width / Number(much.replace(/,/g, "")) : each[each.length >> 1];
          for (const b of own) {
            report.asked++;
            const off = far(b) / b.distance / one;
            if (off <= MOST_OFF && off >= 1 / MOST_OFF) continue;
            const text = `${b.to_id} is ${b.distance} ${b.unit} from ${b.from_id} (${b.locator}), and ${held ? `by its own scale bar the plate has about ${Math.round(far(b) / one)}` : `beside the other distances the plate has it ${off > 1 ? `${Math.round(off)} times too far` : `${Math.round(1 / off)} times too near`}`}`;
            if (held && b.certainty !== "inferred") add("Distance against the book", 1, text); else report.looks.push({ kind: "Distance against the book", n: 1, text: `${p.id}: ${text}` });
          }
        }
      }
      if (ground) {
        const c = clashes(source, f, Object.keys(f.at), inGround);
        report.asked += c.asked;
        if (c.out.length) add("Off the ground", c.out.length, `${c.out.length} of ${c.asked} pairs of places stand otherwise than on the ground of ${group}. Most often: ${worst(c.out)}. Such as ${examples(c.out)}`);
        continue;
      }
      for (const { o } of beside) for (const theirs of o.frames) {
        const mine = G.kindOf(f.axes), other = G.kindOf(theirs.axes);
        if (other === "none" || (mine === "plan" && other === "section")) continue; // a plan leads
        const near = (v) => Math.hypot(...v) < G.LIMIT.close * theirs.reach;
        const along = mine === "section" && other === "section" ? Math.sign(Math.round(G.WAY[f.axes.across][0] * G.WAY[theirs.axes.across][0] * 1e3 + G.WAY[f.axes.across][1] * G.WAY[theirs.axes.across][1] * 1e3) / 1e3 === 0 ? 0 : 1) : 1;
        if (!along) continue; // two sections cut across each other
        const c = clashes(source, f, Object.keys(f.at).filter((id) => theirs.at[id]), (a, b) => {
          const s = G.step(theirs.axes, theirs.at[a], theirs.at[b]), v = Array.isArray(s) ? s : [s.along * s.line[0], s.along * s.line[1]];
          return near(v) ? null : v;
        });
        report.asked += c.asked;
        if (c.out.length) add("Otherwise than its sibling", c.out.length, `${c.out.length} of ${c.asked} pairs of places stand otherwise than on ${o.id}. Most often: ${worst(c.out)}. Such as ${examples(c.out)}`);
      }
    }
  }
  return report;
}

const total = (list) => list.reduce((n, f) => n + f.n, 0);
/** { sheet or group/ground: faults } for one report. */
const tally = (r) => ({ ...(r.ground.length ? { [`${r.group}/ground`]: total(r.ground) } : {}), ...Object.fromEntries(Object.entries(r.sheets).map(([id, f]) => [id, total(f)]).filter(([, n]) => n)) });

/** How to lay one plan over another, by the places both have: a scale and a shift, no turning, for both say where north is. */
function fit(from, onto) {
  const both = Object.keys(from).filter((id) => onto[id]), mean = (at) => [0, 1].map((i) => both.reduce((n, id) => n + at[id][i], 0) / both.length);
  if (both.length < 2) return null;
  const a = mean(from), b = mean(onto), sum = (f) => both.reduce((n, id) => n + [0, 1].reduce((k, i) => k + f(from[id][i] - a[i], onto[id][i] - b[i]), 0), 0), scale = sum((x, y) => x * y) / sum((x) => x * x);
  return scale > 0 ? { scale, put: (p) => [0, 1].map((i) => (p[i] - a[i]) * scale + b[i]) } : null;
}

/**
 * A first ground from plans that stand: their places, east and north of the middle of the first, in
 * hundredths of its width. A second plan of the same theater is laid over the first by the places both
 * have, and the one with the larger scale says where those are.
 */
function draft(group, sheets, options = {}) {
  const source = loadSourceGroup(group, options), grounds = {}, scales = {};
  for (const sheet of [sheets].flat()) {
    const view = source.sheets[sheet];
    if (!view) throw new Error(`${group} has no sheet ${sheet}`);
    const p = plate(source, view, options.dataDir || DATA), axes = view.axes || { across: "E", down: "S" };
    if (!p || G.kindOf(axes) !== "plan" || (!view.axes && p.chart === "elevation")) throw new Error(`${sheet} is no plan that has been drawn. A ground starts from one, or from the bearings by hand`);
    const main = p.frames[0], ids = Object.keys(main.at).sort(), mid = [0, 1].map((i) => ids.reduce((n, id) => n + main.at[id][i], 0) / ids.length);
    const theaters = Map.groupBy(ids, (id) => source.byId.places.get(id).theater_id);
    for (const [theater, own] of theaters) {
      const here = Object.fromEntries(own.map((id) => [id, G.step(axes, mid, main.at[id]).map((n) => (n / main.reach) * 100)])), had = grounds[theater];
      if (!had) { grounds[theater] = { unit: `hundredth of ${sheet}`, basis: "", at: here }; scales[theater] = 1; continue; }
      const over = fit(here, had.at);
      if (!over) throw new Error(`${sheet} shares too little with the plans before it to be laid over them, or lies the other way round`);
      const closer = over.scale < scales[theater]; // the smaller it becomes on the first, the more it shows of each street
      for (const id of own) if (!had.at[id] || closer) had.at[id] = over.put(here[id]);
      if (closer) scales[theater] = over.scale;
    }
  }
  for (const g of Object.values(grounds)) g.at = Object.fromEntries(Object.entries(g.at).sort(([a], [b]) => (a < b ? -1 : 1)).map(([id, v]) => [id, v.map((n) => Math.round(n * 100) / 100 || 0)]));
  const missing = [...new Set([...sharing(source).values()].flat())].filter((id) => !Object.values(grounds).some((g) => g.at[id]));
  const told = missing.map((id) => ({ id, said: (source.geography.bearings || []).filter((b) => b.bearing && [b.from_id, b.to_id].includes(id)).map((b) => `${b.to_id} ${b.bearing} of ${b.from_id}`) }));
  return { doc: { version: 1, group, grounds }, missing: told };
}

const printGround = (doc) => JSON.stringify(doc, null, 2).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, "[$1, $2]") + "\n";

function print(r, only) {
  const ids = Object.keys(r.sheets).filter((id) => !only || id === only);
  console.log(`\n${r.group} · ${count(ids.length, "plate")}, ${r.laid ? "one ground" : "no ground laid"} · ${count(r.asked, "pair")} of places held against the book, the ground or a sibling`);
  if (!only) for (const f of r.ground) console.log(`  FIX  ground · ${f.kind}: ${f.text}`);
  for (const id of ids) {
    console.log(`  ${r.sheets[id].length ? `${id} · ${total(r.sheets[id])} to fix` : `${id} · stands`}`);
    for (const f of r.sheets[id]) console.log(`    FIX  ${f.kind}: ${f.text}`);
  }
  for (const l of r.looks) if (!only || l.text.startsWith(only)) console.log(`  LOOK ${l.kind}: ${l.text}`);
}

function groupOf(sheet, options = {}) {
  for (const [group, entry] of Object.entries(loadRegistry(options).groups)) if ((entry.sheets || []).includes(sheet)) return group;
  throw new Error(`No group of sources/registry.json has the sheet ${sheet}.`);
}

/** What keeps one sheet from being accepted: its own faults. A sheet of no group, or one that is no plate of a ground, has none. */
function held(sheet, options = {}) {
  let group;
  try { group = groupOf(sheet, options); } catch { return []; }
  return check(group, options).sheets[sheet] || [];
}

/** The other plates of the group that show places of this one, with how many. A timeline stands beside every map that its events light up. */
function siblings(sheet, options = {}) {
  let group;
  try { group = groupOf(sheet, options); } catch { return []; }
  const source = loadSourceGroup(group, { sourcesDir: options.sourcesDir }), drawn = (id) => fs.existsSync(path.join(options.dataDir || DATA, id, "map.json")) && readStage(path.join(options.dataDir || DATA, id)) !== "off";
  if (source.sheets[sheet] && isTimeline(source.sheets[sheet])) {
    const where = new Set(source.chronology.events.flatMap((e) => source.byId.scenes.get(e.scene_id)?.place_ids || e.place_ids || []));
    return Object.values(source.sheets).filter((v) => spatial(v) && drawn(v.sheet_id)).map((v) => plate(source, v, options.dataDir || DATA)).filter(Boolean)
      .map((p) => ({ sheet: p.id, places: new Set([...where].map((id) => around(source.byId.places, id).find((x) => p.at[x])).filter(Boolean)).size })).filter((s) => s.places);
  }
  return [...sharing(source)].flatMap(([two, ids]) => { const [a, b] = two.split(" "), o = a === sheet ? b : b === sheet ? a : null; return o && drawn(o) ? [{ sheet: o, places: ids.length }] : []; });
}

function main() {
  const { values } = parseArgs({ options: { group: { type: "string" }, sheet: { type: "string" }, ground: { type: "boolean" }, draft: { type: "string", multiple: true }, lower: { type: "boolean" }, json: { type: "boolean" }, help: { type: "boolean" } } });
  if (values.help) return console.log("node tools/check-ground.js [--group GROUP [--ground | --draft SHEET …] | --sheet SHEET] [--json]\nnode tools/check-ground.js --lower");
  if (values.draft) {
    const { doc, missing } = draft(values.group || groupOf(values.draft[0]), values.draft);
    console.log(printGround(doc).trimEnd());
    console.error(`Write in basis what the book fixes and what is estimated.${missing.length ? `\nStill to be placed, for another sheet shows them too:\n${missing.map((m) => `  ${m.id}${m.said.length ? `: ${m.said.join("; ")}` : ""}`).join("\n")}` : ""}`);
    return;
  }
  const strict = Boolean(values.group || values.sheet);
  const groups = values.sheet ? [groupOf(values.sheet)] : values.group ? [values.group] : Object.entries(loadRegistry().groups).filter(([, e]) => e.status !== "pending").map(([g]) => g);
  const reports = groups.map((g) => check(g));
  if (values.json) console.log(JSON.stringify(reports, null, 2));
  if (strict) {
    const [r] = reports;
    if (values.ground) { r.sheets = {}; r.looks = r.looks.filter((l) => l.kind.startsWith("Ground")); }
    if (!values.json) print(r, values.sheet);
    if (values.sheet && !r.sheets[values.sheet]) console.log(`  ${values.sheet} is no map, plan or cutaway of a ground, so there was nothing to hold it against.`);
    const n = values.sheet ? total(r.sheets[values.sheet] || []) : total(r.ground) + Object.values(r.sheets).reduce((k, f) => k + total(f), 0);
    if (n) process.exitCode = 1;
    return;
  }
  const now = Object.assign({}, ...reports.map(tally)), groupOfId = Object.fromEntries(reports.flatMap((r) => Object.keys(tally(r)).map((id) => [id, r.group])));
  if (values.json) return;
  if (!values.lower) console.log(`Ground: ${count(reports.reduce((n, r) => n + Object.keys(r.sheets).length, 0), "plate")} of ${count(reports.length, "group")}, ${reports.reduce((n, r) => n + r.asked, 0)} pairs of places held against the book, the ground or a sibling.`);
  if (!known.tell("ground", now, { tool: "tools/check-ground.js", groupOf: groupOfId, lower: values.lower })) process.exitCode = 1;
  if (!reports.reduce((n, r) => n + r.asked, 0)) { console.error("Nothing was held against anything."); process.exitCode = 1; }
}

if (require.main === module) {
  try { main(); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
module.exports = { check, draft, groupOf, held, plate, sharing, siblings, spatial, tally };
