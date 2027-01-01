#!/usr/bin/env node
// Does time run true? A timeline is a drawing to scale, or it says that it is none.
//
// What the story clock t measures is said once, by clock in each era of chronology.json. Then the
// events can be held against it, and so can the plate that shows them: its ruler, its ticks and the
// bars that say how long something lasts. docs/briefs/forms.md, "One clock", says why.
//
//   node tools/check-clock.js                      every group. A timeline older than this checker is told of its faults and does not stop the build
//   node tools/check-clock.js --group solar-cycle  the clock and the timelines of one group, and every fault counts
//   node tools/check-clock.js --group G --facts    only the clock itself, before anything is drawn from it
//   node tools/check-clock.js --sheet solar-cycle-timeline    one timeline with its clock
//   node tools/check-clock.js --lower              takes what is clean now off the list of older ones (tools/review/known.json)
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");
const { readStage } = require("../engine/spec");
const { SOURCES_DIR, loadRegistry, loadSourceGroup } = require("./kit/source");
const { isTimeline } = require("./kit/journeys");
const known = require("./review/known");

const DATA = path.resolve(__dirname, "../data");
const readJSON = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const count = (n, noun) => `${n} ${noun}${n === 1 ? "" : "s"}`;
const some = (list, n = 4) => list.slice(0, n).join("; ") + (list.length > n ? "; …" : "");
const total = (list) => list.reduce((n, f) => n + f.n, 0);
// Standalone locators are not dates. A date may still cite the part in parentheses.
const CHAPTER = /^\s*(?:(?:\S+\s+)?(?:[Cc]h(?:apters?|s)?\.?|[Bb]k\.?|[Vv]ol\.?)\s*(?:\d|[IVXLC]+\b)|[Aa]ppendix\s*$)/;

// A month on its own or a year attached to one is no day. Count scenes,
// not the number of dates mentioned in a single scene.
const MONTH = "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
const DATE = "(?:0?[1-9]|[12]\\d|3[01])(?:st|nd|rd|th)?";
const DAY = new RegExp("\\b(?:day\\s+\\d+|" + DATE + "\\s+(?:of\\s+)?" + MONTH + "|" + MONTH + "\\.?\\s+" + DATE + ")\\b", "i");

/** The clock itself: [{ kind, n, text }] */
function clockFaults(g) {
  const out = [], add = (kind, list, text) => { if (list.length) out.push({ kind, n: list.length, text: text(list) }); }, { eras, events, spans = [] } = g.chronology;
  const allowed = (r, key) => Boolean(r.allow?.[key]);
  add("Clock not said", eras.filter((e) => !e.clock), (l) => `${l.map((e) => e.id).join(", ")} ${l.length === 1 ? "does" : "do"} not say in clock what a step of t means: years, days, hours, or only order`);

  // One track at a time is held in check-sources.js. Two tracks can each be right and still not meet.
  const back = [];
  [...events].sort((a, b) => a.story_order - b.story_order).reduce((last, e) => {
    if (last && e.t < last.t && e.track_id !== last.track_id && !allowed(e, "order")) back.push(`${e.id} at ${e.t} comes after ${last.id} at ${last.t} in the story`);
    return e;
  }, null);
  add("Clock against the story", back, (l) => `${count(l.length, "event")} on different tracks run back: ${some(l)}. Either t or story_order is wrong`);

  // One happening in two records: a milestone for several chapters, and the scenes of those chapters.
  const here = (e) => new Set((e.people || []).filter((p) => !p.role).map((p) => p.entity_id)), rooms = (e) => new Set(e.place_ids || g.byId.scenes.get(e.scene_id)?.place_ids || []);
  const byRef = new Map(), byId = new Map(events.map((e) => [e.id, e])), lost = [], loose = [];
  for (const e of events) if (e.refs?.length === 1) byRef.set(e.refs[0], [...(byRef.get(e.refs[0]) || []), e]);
  for (const e of events) {
    let finer = (e.covers || []).map((id) => byId.get(id)).filter(Boolean);
    if (!e.covers) {
      if (!e.major || (e.refs || []).length < 2) continue;
      const who = here(e), where = rooms(e);
      finer = e.refs.flatMap((r) => byRef.get(r) || []).filter((x) => [...here(x)].some((id) => who.has(id)) && [...rooms(x)].some((id) => where.has(id)));
      if (finer.length < 2) continue;
    }
    if (!finer.length || allowed(e, "covers")) continue;
    const [low, high] = [Math.min(...finer.map((x) => x.t)), Math.max(...finer.map((x) => x.t))];
    // Beside its scenes with nothing in between is near enough, unless covers says which they are.
    const off = e.t < low ? (x) => x.t > e.t && x.t < low : e.t > high ? (x) => x.t < e.t && x.t > high : null;
    if (off && (e.covers || events.some(off))) (e.covers ? lost : loose).push(`${e.id} stands at ${e.t}, and ${e.covers ? "what it covers" : `the ${finer.length} events of its chapters with the same people and places`} at ${low} to ${high}`);
  }
  add("Milestone outside what it covers", lost, (l) => `${some(l)}. Move it among them`);
  add("One happening at two times", loose, (l) => `${some(l)}. Say in covers which finer events it sums up, and set it among them. If it is something else, let covers name what it does sum up, or allow it with a reason`);
  add("Chapter for a date", events.filter((e) => CHAPTER.test(e.calendar_date || "")), (l) => `${count(l.length, "event")} ${l.length === 1 ? "has" : "have"} a chapter as calendar_date, and locator says that already: ${l.slice(0, 4).map((e) => `${e.id} “${e.calendar_date}”`).join("; ")}. Give the date the book gives, or none`);
  const order = eras.filter((e) => e.clock === "order"), inOrder = (s) => order.some((e) => e.t0 <= s.t1 && e.t1 >= s.t0);
  const dated = order.filter(era => {
    const scenes = events.filter(e => e.era_id === era.id && e.scene_id);
    return scenes.length && scenes.filter(e => DAY.test(e.calendar_date)).length * 2 >= scenes.length;
  });
  add("Days left unmeasured", dated, l => "At least half the scenes name days in " + l.map(e => e.id).join(", ") + ". Give each stretch a scale in days or hours.");
  add("Span without a duration", spans.filter((s) => inOrder(s) && !s.duration), (l) => `${l.map((s) => s.id).join(", ")} ${l.length === 1 ? "lies" : "lie"} where the clock is only order, so the bar cannot show how long it lasts. Say it in duration`);
  return out;
}

/** What one timeline shows of the clock: [{ kind, n, text }] */
function plateFaults(g, view, dataDir) {
  const file = path.join(dataDir, view.sheet_id, "geography.json");
  if (!fs.existsSync(file) || readStage(path.dirname(file)) === "off") return null;
  const geo = readJSON(file), out = [], add = (kind, n, text) => out.push({ kind, n, text }), marks = view.axis_marks || [], ticks = geo.axis?.ticks || [];
  if (!view.axis_title) add("Ruler not said", 1, "the view has no axis_title, so the plate does not say what its ruler measures. Where the clock is only order, say that it is not to scale");
  else if (geo.axis?.measures !== view.axis_title) add("Ruler not said", 1, `axis_title is “${view.axis_title}”, and the key of the plate ${geo.axis?.measures ? `says “${geo.axis.measures}”` : "says nothing of it"}. The generator puts it in geography.axis.measures`);
  const eras = g.chronology.eras.filter(e => !view.scope?.era_ids || view.scope.era_ids.includes(e.id));
  const runs = eras.filter((era, i) => era.clock !== eras[i - 1]?.clock);
  if (runs.length > 1) {
    // Check the strokes and type actually returned to the painters. A label
    // in the view or a discontinuity in the numbers alone will not do.
    try {
      const plate = require("../atlas/render/timeline-layout").prepare({ ...geo, standard: readJSON(path.join(dataDir, view.sheet_id, "map.json")).standard });
      const visible = (plate.engraving || []).filter(r => !(r.minZoom > 1));
      const missing = runs.filter((era, i) => {
        const run = plate.axis.runs?.[i];
        return run?.clock !== era.clock || !run.label ||
          !visible.some(r => r.runIndex === i && r.text === run.label && r.x >= run.p0 && r.x <= run.p1) ||
          (i && !(run.p0 > plate.axis.runs[i - 1].p1 && visible.some(r => r.breakIndex === i - 1 && r.d)));
      });
      if (missing.length || plate.axis.runs?.length !== runs.length)
        add("Unmarked change of clock", 1, "Print a scale in each run and break the rule between clocks: " + runs.map(e => e.clock).join(" / "));
    } catch (error) {
      add("Unmarked change of clock", 1, "Cannot draw the mixed ruler: " + error.message);
    }
  }
  const own = ticks.filter((t) => !marks.some((m) => m.label === t.label && Math.abs(m.t - t.t) < 1e-6));
  if (own.length) add("Tick without a source", own.length, `${some(own.map((t) => `“${t.label}” at ${t.t}`))} ${own.length === 1 ? "is" : "are"} on the ruler and not in axis_marks. A date is a fact: it belongs in the view with refs, and no generator may hold one`);
  const bare = marks.filter((m) => !m.refs?.length);
  if (bare.length) add("Tick without a source", bare.length, `${some(bare.map((m) => `“${m.label}”`))} ${bare.length === 1 ? "has" : "have"} no refs, so nobody can look the date up`);
  const order = g.chronology.eras.filter((e) => e.clock === "order"), bars = (geo.spans || []).filter((s) => order.some((e) => e.t0 <= s.t1 && e.t1 >= s.t0));
  if (bars.length && !geo.keyLabels?.span) add("Bar that says nothing", bars.length, `the key calls the bars “How long it lasts”, and ${count(bars.length, "bar")} ${bars.length === 1 ? "lies" : "lie"} where the clock is only order. Give key_labels.span words that are true, such as “From when to when, not to scale”`);
  return out;
}

/** { group, clock: faults, sheets: { id: faults }, events } */
function check(group, { sourcesDir = process.env.MYTHOGRAPH_SOURCES || SOURCES_DIR, dataDir = DATA } = {}) {
  const g = loadSourceGroup(group, { sourcesDir }), sheets = {};
  for (const view of Object.values(g.sheets)) if (isTimeline(view)) { const f = plateFaults(g, view, dataDir); if (f) sheets[view.sheet_id] = f; }
  return { group, clock: g.chronology.events.length ? clockFaults(g) : [], sheets, events: g.chronology.events.length };
}

const tally = (r) => ({ ...(r.clock.length ? { [`${r.group}/clock`]: total(r.clock) } : {}), ...Object.fromEntries(Object.entries(r.sheets).map(([id, f]) => [id, total(f)]).filter(([, n]) => n)) });
const groupOf = (sheet) => Object.entries(loadRegistry().groups).find(([, e]) => (e.sheets || []).includes(sheet))?.[0];

/** What keeps a timeline from being accepted: its own faults and those of its clock. */
function held(sheet, options = {}) {
  const group = groupOf(sheet), r = group && check(group, options);
  return r?.sheets[sheet] ? [...r.sheets[sheet], ...r.clock] : [];
}

function main() {
  const { values } = parseArgs({ options: { group: { type: "string" }, sheet: { type: "string" }, facts: { type: "boolean" }, lower: { type: "boolean" }, json: { type: "boolean" }, help: { type: "boolean" } } });
  if (values.help) return console.log("node tools/check-clock.js [--group GROUP [--facts] | --sheet SHEET] [--json]\nnode tools/check-clock.js --lower");
  if (values.sheet && !groupOf(values.sheet)) throw new Error(`No group of sources/registry.json has the sheet ${values.sheet}.`);
  const groups = values.sheet ? [groupOf(values.sheet)] : values.group ? [values.group] : Object.entries(loadRegistry().groups).filter(([, e]) => e.status !== "pending").map(([g]) => g);
  const reports = groups.map((g) => check(g));
  if (values.facts) for (const r of reports) r.sheets = {};
  if (values.json) console.log(JSON.stringify(reports, null, 2));
  // A family tree or a map has no ruler, so the clock of its book is not its fault.
  if (values.sheet && !isTimeline(loadSourceGroup(groupOf(values.sheet)).sheets[values.sheet])) return console.log(values.json ? "[]" : `${values.sheet} is no timeline, so there was nothing to hold against the clock.`);
  if (values.sheet || values.group) {
    const [r] = reports, sheets = Object.entries(r.sheets).filter(([id]) => !values.sheet || id === values.sheet);
    if (!values.json) {
      console.log(`\n${r.group} · ${count(r.events, "event")}, ${count(sheets.length, "timeline")}`);
      for (const [name, faults] of [["clock", r.clock], ...sheets]) {
        console.log(faults.length ? `  ${name} · ${total(faults)} to fix` : `  ${name} · stands`);
        for (const f of faults) console.log(`    FIX  ${f.kind}: ${f.text}`);
      }
    }
    if (r.clock.length || sheets.some(([, f]) => f.length)) process.exitCode = 1;
    return;
  }
  if (values.json) return;
  const now = Object.assign({}, ...reports.map(tally)), groupOfId = Object.fromEntries(reports.flatMap((r) => Object.keys(tally(r)).map((id) => [id, r.group])));
  if (!values.lower) console.log(`Clock: ${count(reports.reduce((n, r) => n + r.events, 0), "event")} of ${count(reports.length, "group")}, ${count(reports.reduce((n, r) => n + Object.keys(r.sheets).length, 0), "timeline")}.`);
  if (!known.tell("clock", now, { tool: "tools/check-clock.js", groupOf: groupOfId, lower: values.lower })) process.exitCode = 1;
}

if (require.main === module) {
  try { main(); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
module.exports = { check, held, tally };
