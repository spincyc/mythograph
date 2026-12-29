// Pure visual standard-3 painted timeline generator for solar-new-sun-loops
// (Severian's Time Loops & Retrograde Returns — Tier 2 speculative warped chronology).
//
// Reads 100% of events, eras, tracks, links, calendar seams, frame interruptions,
// presets, actors, tours, captions, tells, and citations strictly from sources/solar-cycle/
// via ./common.js and tools/kit/sheets/timeline.js.
//
// Geometry and painted chiaroscuro artwork live in ./new-sun-loops-way.js and
// ./new-sun-loops-scene.js.
"use strict";

const K = require("../../kit/shapes");
const { weigh, lean, merge } = require("../../kit/write");
const { timelineSheet, writeTimeline } = require("../../kit/sheets/timeline");
const { sheetWords, tagSheet } = require("../../kit/source");
const letters = require("../../../atlas/render/labels");
const { getGroup, getSheet, resolveSheetDir, writeStage, curly } = require("./common");
const W = require("./new-sun-loops-way");
const { buildScene, KEY } = require("./new-sun-loops-scene");

const SHEET = "solar-new-sun-loops";
const { round } = K;

const slim = (part) => merge(lean(part, { off: 0.24, under: 420 }), { crisp: 10, reach: 0.28, tiny: 1, back: 1500 });

// Sentence-case UI preset headings (keeping proper nouns intact, avoiding review.js Capitals warning)
const PRESET_LABELS = {
  "all-new-sun-loops": "All retrograde loops",
  "claw-and-conciliator-bootstrap": "Claw & Conciliator bootstrap",
  "stone-town-and-madregot": "Madregot & Stone Town",
  "first-severian-hypothesis": "First Severian & Triskele",
};

// Adapt source chronology in-memory for painted timelineSheet without mutating sources:
// 1. Fold scene-level tracks onto their parent canonical track so every scoped event sits in scope.track_ids.
// 2. Populate chronology.loops from sheet.presets so all 4 presets spotlight interactively via loopId.
// 3. Use clean New-Sun-only chronology metadata from sheet.wording.chronology & filter refs to ns1..ns5.
// 4. Use complete-sentence event notes from sheet.wording.event_notes (zero mid-sentence truncation!),
//    and drop straight-quoted or bare "Ch. NN" dates so card headers stay clean and truthful.
function prepareSourceForTimeline(source, sheet) {
  const ch = source.chronology;
  const wording = sheet.wording || {};
  const chronWords = wording.chronology || {};
  const noteWords = wording.event_notes || {};
  const trackFold = {
    "urth-commonwealth-scenes": "urth-commonwealth",
    "tzadkiel-ushas-scenes": "tzadkiel-ushas",
  };
  const labelOf = (p) => PRESET_LABELS[p.id] || p.label;

  const loops = (sheet.presets || [])
    .filter((p) => !p.default && Array.isArray(p.event_ids) && p.event_ids.length > 1)
    .map((p) => ({
      id: p.id,
      label: labelOf(p),
      kind: p.hypothesis_id ? "time-loop" : "bootstrap",
      closed: !p.hypothesis_id,
      event_ids: p.event_ids,
      note: curly(p.note),
    }));

  const events = ch.events.map((ev) => {
    const track_id = trackFold[ev.track_id] || ev.track_id;
    const rawDate = typeof ev.calendar_date === "string" ? ev.calendar_date.trim() : "";
    const dropDate = /['"]/.test(rawDate) || /^Ch\.\s*\d+$/i.test(rawDate);
    const note = noteWords[ev.id] ? curly(noteWords[ev.id]) : ev.note ? curly(ev.note) : ev.note;
    const copy = { ...ev, track_id, note };
    if (dropDate) delete copy.calendar_date;
    return copy;
  });

  const links = ch.links.map((lk) => ({
    ...lk,
    note: lk.note ? curly(lk.note) : lk.note,
  }));

  const nsRefs = (ch.refs || []).filter((r) => /^ns[1-5]-/.test(r));

  const patchedSource = {
    ...source,
    chronology: {
      ...ch,
      calendar_basis: chronWords["epoch-new-sun"] ? curly(chronWords["epoch-new-sun"]) : ch.calendar_basis,
      uncertainty_note: chronWords["seam-dilation-overshoot"]
        ? curly(chronWords["seam-dilation-overshoot"])
        : ch.uncertainty_note,
      travel_note: chronWords["tzadkiel-ushas"] ? curly(chronWords["tzadkiel-ushas"]) : ch.travel_note,
      refs: nsRefs.length ? nsRefs : ch.refs,
      events,
      links,
      loops: { closed: false, root_event_ids: ["sc-necropolis", "sc-apu-punchau-reign"], loops },
    },
  };

  const patchedSheet = {
    ...sheet,
    presets: (sheet.presets || []).map((p) => ({
      ...p,
      label: labelOf(p),
      note: curly(p.note),
      ...(p.default ? {} : { loop_id: p.id }),
    })),
  };

  return { patchedSource, patchedSheet };
}

// Build places.titles strictly from sources/solar-cycle/sheets/solar-new-sun-loops.json.
// Every rendered line is >= 15.0u on laptop (plain >= 16.0 -> 15.04u; tier >= 17.4 -> 15.05u).
function buildTitles(source, sheet) {
  const { say } = sheetWords(source, SHEET);
  const out = {};
  const put = (text, x, y, size, more = {}) => {
    if (out[text]) throw new Error(`${SHEET}: duplicate title "${text}"`);
    out[text] = { at: [round(x), round(y)], size, kind: "plain", ...more };
  };

  // Stacked monumental Title + Subtitle + Author in calm upper-left dawn sky
  const [nameTop, nameBot] = sheet.name.split(" & ");
  put(nameTop, 324, 58, 31, { kind: "polity" });
  put(`& ${nameBot}`, 324, 88, 29.5, { kind: "polity" });
  put(`${sheet.title} · ${sheet.author}`, 324, 110, 16.8);

  // Five crisp Key entries directly beneath the title (ending cleanly by y = 211 above USHAS & FLOOD!)
  const keySize = 16.0;
  const keyRow = (key, idx) => {
    const text = say(key);
    const cx = KEY.x + KEY.w + 15 + letters.typeWidth(text, keySize * 0.94, true) / 2;
    put(text, cx, KEY.y + idx * KEY.step + 5, keySize);
  };
  keyRow("key-forward", 0);
  keyRow("key-retro", 1);
  keyRow("key-open", 2);
  keyRow("key-future", 3);
  keyRow("key-seam", 4);

  // Horizontal Reading Order axis (bottom footer rail y = 931)
  for (const b of W.GRID.books) {
    put(say(b.key), b.labelX ?? (b.x0 + b.x1) / 2, 931, 17.4, { kind: "tier" });
  }
  put(say("axis-read"), 1228, 931, 16.0);

  // Vertical Story-Age stratum headers (left bay, horizontal, clear of every arc and vignette)
  put(say("axis-ages"), 124, 26, 16.0);
  for (const a of W.GRID.ages) {
    put(say(a.key), a.labelX, a.labelY, 17.4, { kind: "tier" });
  }

  // Framed speculative inset header & open-question captions inside FIRST_INSET + Sleeper caption
  put(say("inset-first"), 403, 728, 16.0);
  put(say("open-first"), 403, 876, 16.0, { wrap: 26 });
  put(say("open-triskele"), 462, 774, 16.0, { wrap: 14 });
  put(say("open-sleeper"), 1264, 718, 16.0, { wrap: 12 });

  // Four calendar seam captions closely anchored beside their double-slash notches
  for (const s of W.SEAMS) {
    put(say(s.key), s.labelAt[0], s.labelAt[1], 16.0, { wrap: s.wrap ?? 18 });
  }

  return out;
}

function generate(outBase, { draft = Boolean(outBase) } = {}) {
  const dir = resolveSheetDir(SHEET, outBase);
  const source = getGroup();
  const { sheet } = getSheet(SHEET);
  const { patchedSource, patchedSheet } = prepareSourceForTimeline(source, sheet);

  const built = timelineSheet(patchedSource, patchedSheet, {
    form: "cycle",
    lead: Object.keys(W.LEADS),
    major: W.GREAT,
    names: sheet.wording?.display_names || {},
    tints: W.TRAIL,
    picture: {
      path: W.COURSE_PTS,
      scene: (marks, line) => slim(buildScene(sheet.tours)(marks, line)),
      events: W.EVENTS,
      links: { ...W.LEADS, ...W.ROUND },
      titles: buildTitles(source, sheet),
      horizon: 958,
    },
  });

  // Align Ymar's interactive hit target directly to its off-path upward causal spur W.YMAR_AT
  const ymarEv = built.geography.events.find((e) => e.id === "sc-ymar-commonwealth");
  if (ymarEv) ymarEv.at = W.YMAR_AT.map(round);

  // Populate places.told strictly from wording.tells on places.titles
  tagSheet(source, SHEET, {
    geography: built.geography,
    places: built.places,
    books: Object.values(built.books),
  });

  const spec = writeTimeline(dir, built, { draft });
  if (!outBase) writeStage(dir, "live");
  const stats = weigh(spec);
  return {
    ...stats,
    dir,
    events: built.report.events,
    links: built.report.links,
    books: Object.keys(built.books).length,
    structures: built.geography.structures.length,
  };
}

module.exports = { generate, SHEET };

if (require.main === module) {
  const stats = generate(process.argv[2]);
  console.log(
    `[${SHEET}] wrote ${stats.dir} (${stats.events} events, ${stats.links} links, ${stats.books} books, ${stats.structures} structures, ${(stats.bytes / 1024).toFixed(1)}/${(stats.limit / 1024).toFixed(0)} KiB)`,
  );
}
