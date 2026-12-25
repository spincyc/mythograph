// Loose Ends: the riddles of Pirate Freedom, as one painted sheet.
//
// The rail of a ship, with a belaying pin for the preface and for every chapter. From the pin
// of its first clue each riddle runs as a rope to the pin where the book speaks of it for the
// last time. An answer is made fast below the rail, a hint holds by one yarn above the sea,
// and what stays open blows away into the sky.
//
// Every word comes from sources/pirate-freedom through tools/kit/source.js, and so do both
// ends of a rope and how it ends. This file holds the courses that the ropes take between.
"use strict";

const path = require("path");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { tidy, weigh } = require("../../kit/write");
const { tagSheet, sheetWords } = require("../../kit/source");
const letters = require("../../../atlas/render/labels");
const { GROUP, loadSourceGroup, loadPirateFreedomSheet, buildSourceIndex, sheetTours, resolveSheetDir, writeJSON, writeStage } = require("./common");
const R = require("./ledger-ropes");
const D = require("./ledger-deck");

const SHEET = "pirate-freedom-board", LAST = 34;
const { group, smooth, times, dist, round } = K;

// ── The course of each rope between its two pins ──
// via: points between the pins. end: how high a loose end blows. sag: how deep a rope hangs,
// and full: how flat it hangs at the bottom. worn: how far from its last pin a rope is worn through.
// word: near which point of the rope its name stands, on which side, and how much farther off;
// free: a place of its own.
const COURSES = {
  "rd-who-is-the-visitor": { via: [[50, 480], [36, 300], [52, 130], [130, 58], [330, 40], [560, 56], [800, 70], [1040, 40], [1210, 34]], end: 52, word: [800, 70, -1] },
  "rd-how-does-he-cross-the-ages": { via: [[106, 480], [90, 370], [122, 268], [230, 226], [400, 236], [570, 222], [730, 150], [900, 106], [1060, 110], [1200, 122]], end: 108, word: [930, 106, -1] },
  "th-valentin-cave-forensics": { via: [[362, 500], [374, 410], [450, 338], [570, 310], [680, 262], [758, 186]], end: 186, word: [552, 314, -1] },
  "rd-who-is-the-english-penitent": { via: [[438, 490], [472, 406], [570, 362], [700, 332], [840, 279], [972, 196], [1110, 160]], end: 174, word: [1124, 160, -1] },
  "rd-does-he-lie-to-his-reader": { via: [[118, 478], [130, 448], [168, 432], [270, 427], [400, 431], [500, 423], [610, 393], [740, 358], [850, 308], [930, 282]], end: 276, word: [691, 376, -1, 1.5] },
  "rd-what-did-the-crew-hear": { via: [[812, 530], [786, 478]], end: 418, free: [778, 395.5], from: -1, wrap: 16 },
  "rd-who-set-the-white-ship-on-fire": { via: [[923, 520], [905, 462], [907, 424]], end: 394, lean: -7, free: [917, 338], from: -1, wrap: 12 },
  "th-who-told-the-spaniards": { via: [[953, 520], [951, 440], [955, 392], [978, 365], [1012, 359]], end: 342, free: [1068, 394] },
  "th-dobkin-vote-contradiction": { via: [[966, 524], [976, 474], [998, 438], [1026, 431]], end: 438, lean: 2, free: [1042, 417] },
  "th-lesage-anachronism-hole": { via: [[936, 500], [928, 400], [940, 300], [1010, 226], [1100, 208], [1210, 214]], end: 226, word: [1130, 209, -1] },
  "rd-why-did-burt-die-smiling": { via: [[1283, 520], [1280, 462], [1250, 430], [1210, 422], [1189, 414], [1181, 402], [1190, 391], [1212, 387]], end: 390, lean: -20, free: [1210, 371] },
  "th-our-child": { via: [[1304, 516], [1338, 452], [1318, 400]], end: 368, lean: 6, free: [1206, 314] },
  "th-why-ignacio-wept": { via: [[113, 502], [136, 469], [172, 453], [260, 448], [480, 456], [760, 470], [1000, 455], [1150, 455], [1236, 482], [1296, 542]], worn: 168, word: [640, 464, -1] },
  "th-two-lesages": { via: [[396, 536], [520, 510], [800, 520], [940, 532], [1040, 552], [1140, 556], [1220, 570]], worn: 82, word: [639, 512, -1, 0.5] },
  "th-the-man-he-must-forgive": { via: [[985, 556], [1024, 524], [1090, 511], [1170, 512], [1244, 534], [1298, 570]], worn: 158, free: [1102, 495] },
  "rd-what-is-his-father": { via: [[121, 531], [158, 510], [230, 502], [302, 511], [333, 535]], worn: 38, word: [232, 502, -1] },
  "rd-why-the-father-never-came": { via: [[120, 567], [160, 563]], worn: 30, free: [224, 548] },
  "th-long-voyage-back": { sag: 180, full: 10, stop: 170, word: [912, 830, -1] },
  "th-sabina-estrellita-swap": { sag: 124, full: 2.2, word: [585, 770, -1, 2] },
  "th-jaime-stowaway-fire": { sag: 92, full: 2.2, word: [784, 746, 1] },
  "th-ignacio-chicken-loop": { sag: 256, full: 12, word: [640, 908, -1] },
  "th-preface-michet": { sag: 108, full: 2.6, word: [290, 756, -1] },
  "th-hoodahs-crusoe-slip": { sag: 30, full: 2, stop: 20, free: [1152, 693], wrap: 14 },
  "rd-who-is-captain-cos": { sag: 99, full: 2.6, stop: 96, word: [1170, 751, 1] },
};
// The colours in which the reader follows the tours. Red is kept for what is loose.
const TRAIL = { "pf-rd-ignacio": "#7a2f7f", "pf-rd-lesage": "#26315f", "pf-rd-names": "#1f6654", "pf-rd-silence": "#8a4b12", "pf-rd-clues": "#3b4a58", "pf-rd-last-words": "#5a3a6e" };
const THICK = 15, THIN = 6.6, GREAT = 19, SMALL = 17;

// The chapters that a locator names, the preface as 0.
const chapters = (locator) => locator.split(";").map((part) => (/^\s*Preface/.test(part) ? 0 : Number(/^\s*Ch\. (\d+)/.exec(part)[1])));

// Every rope with its two pins and the height at which it is made fast to them.
function lay(threads, sheet) {
  const ropes = sheet.scope.epistemic_thread_ids.map((id) => {
    const thread = threads.get(id), clues = chapters(thread.planted_locator), words = chapters(thread.payoff_locator), question = sheet.wording.questions[id];
    const ends = sheet.wording.answered[id], way = COURSES[id];
    if (!way || !ends) throw new Error(`${SHEET}: ${id} has no course or no state`);
    return { id, way, ends, clues, words, name: question || thread.title, great: Boolean(question), w: question ? THICK : THIN, from: Math.min(...clues), to: Math.max(...clues, ...words) };
  });
  // Ropes that share a pin lie on it one above the other, the lowest course first.
  const load = new Map(), take = (n, low, w) => { const key = `${n}${low}`, used = load.get(key) || 0; load.set(key, used + w * 0.94); return D.CAP + D.sheer(D.pinX(n)) + (low ? D.FACE + 5 + used + w / 2 : -8 - used - w / 2); };
  const rank = { tied: 0, thread: 1, loose: 2 };
  for (const r of [...ropes].sort((a, b) => rank[a.ends] - rank[b.ends] || b.w - a.w || a.to - a.from - (b.to - b.from))) {
    const low = r.ends === "tied", { way } = r;
    r.a = [D.pinX(r.from), take(r.from, low, r.w)];
    r.b = [D.pinX(r.to) + (way.lean || 0), r.ends === "loose" ? way.end : take(r.to, low, low ? r.w : 3)];
    const { a, b } = r;
    r.line = smooth(low ? times(33, (i) => { const t = (1 - Math.cos((Math.PI * i) / 32)) / 2; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + way.sag * (1 - Math.abs(2 * t - 1) ** way.full)]; }) : [a, ...way.via, b], 6);
  }
  return ropes;
}

// followed: the tours that touch a rope, by its id. The rope lights up when one of them is chosen.
// Two tours touch every rope. They light only the pins where the riddles begin, or only the ends.
function scene(ropes, followed, { begins, ends }, open) {
  const own = (r, parts, ...more) => { const names = [...(followed.get(r.id) || []), ...more]; return names.length ? K.belongs(names.length > 1 ? names : names[0], parts) : parts; };
  const first = [...new Set(ropes.map((r) => r.from))], pins = D.pins(LAST + 1, first), of = (state) => ropes.filter((r) => r.ends === state);
  const begun = (part) => K.belongs(begins, part), start = (r) => own(r, R.turn(r.a, r.w), begins), marks = (r) => [...new Set([...r.clues, ...r.words])].filter((n) => n > r.from && n < r.to).map((n) => R.twine(r.line, D.pinX(n), D.pinX(n) > held(r) ? 3 : r.w));
  // Where a worn rope ends and its one yarn begins.
  const held = (r) => { const run = R.measure(r.line); return r.ends === "thread" ? R.stretch(r.line, run, 0, run.at(-1) - r.way.worn).at(-1)[0] + 6 : Infinity; };
  const deep = of("tied").sort((a, b) => b.to - b.from - (a.to - a.from));
  return group(
    D.weather(open), D.horizon(), key(), D.bulwark(open), deep.map((r) => R.shadeOf(r.line, r.w * 1.1, [9, 13])), pins.shafts, begun(pins.firstShafts), deep.map((r) => [own(r, [R.laid(r.line, r.w), marks(r)]), start(r), own(r, R.turn(r.b, r.w), ends)]),
    pins.handles, begun(pins.firstHandles), of("thread").map((r, i) => { const { fray, yarn, rope } = R.chafed(r.line, r.w, { seed: 31 + i, gap: r.way.worn }); return [own(r, [fray, yarn], ends), own(r, [rope, marks(r)]), start(r), own(r, R.turn(r.b, 2.6, 7), ends)]; }),
    of("loose").map((r, i) => { const { fray, rope, open } = R.loose(r.line, r.w, { red: r.great ? 200 : 165, seed: 11 + i }); return [own(r, fray, ends), own(r, rope), own(r, open, ends), own(r, marks(r)), start(r)]; }), D.cap(), D.company(),
  );
}

// ── Words ──
// A name on its rope, turned as the rope runs there: clear above it (-1) or below it (1).
function onRope(r, [x, y, side, more = 0], size) {
  const run = R.measure(r.line), i = r.line.reduce((best, p, k) => (dist(p, [x, y]) < dist(r.line[best], [x, y]) ? k : best), 0), half = letters.typeWidth(r.name, size, true, size * 0.04) / 2 + 3;
  const bit = R.stretch(r.line, run, run[i] - half, run[i] + half), [a, b] = [bit[0], bit.at(-1)], long = dist(a, b), u = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
  // How far the rope strays from the straight line between the two ends of the word.
  const stray = bit.map((p) => (p[1] - a[1]) * u[0] - (p[0] - a[0]) * u[1]), off = side < 0 ? Math.min(...stray) - r.w / 2 - 8 - more : Math.max(...stray) + r.w / 2 + size * 0.7 + 4 + more, mid = P.lerp(a, b, 0.5);
  return { at: [mid[0] - u[1] * off, mid[1] + u[0] * off].map(round), angle: round((Math.atan2(u[1], u[0]) * 180) / Math.PI), size, kind: "warning" };
}
// Words beside a mark, in lines that all end or begin on the side of the mark.
function lines(titles, text, [x, y], size, { wrap = 99, kind = "warning", from = 0 } = {}) {
  letters.wrapped(text, wrap).forEach((line, i) => {
    if (titles[line]) throw new Error(`${SHEET}: two lines read "${line}"`);
    titles[line] = { at: [round(x + (from * letters.typeWidth(line, size * 0.94, true, size * 0.04)) / 2), round(y + i * size * 1.12)], size, kind };
  });
}

// The room that each name takes, with its slant.
function rooms(titles) {
  return Object.entries(titles).map(([text, { at, size, angle = 0, kind }]) => ({ text, at, turn: (angle * Math.PI) / 180, half: letters.typeWidth(kind === "polity" ? text.toUpperCase() : text, size * 0.94, kind !== "polity", size * (kind === "polity" ? 0.12 : 0.04)) / 2, high: size * 0.62, low: size * 0.16 }));
}
// Whether a point lies on the words or nearer to them than the gap.
function on(b, [x, y], gap) {
  const [dx, dy] = [x - b.at[0], y - b.at[1]], c = Math.cos(b.turn), s = Math.sin(b.turn), [u, v] = [dx * c + dy * s, dy * c - dx * s];
  return Math.abs(u) < b.half + gap && v > -b.high - gap && v < b.low + gap;
}
// No rope may run through words, and no name may lie on another.
function clear(boxes, ropes) {
  const faults = boxes.flatMap((b) => [
    ...ropes.filter((r) => r.line.some((p) => on(b, p, r.w / 2 + 0.5))).map((r) => `the rope "${r.name}" runs through "${b.text}"`),
    ...boxes.filter((o) => o !== b && times(27, (i) => { const d = ((i % 9) / 4 - 1) * o.half, rise = (o.high * Math.floor(i / 9)) / 2; return [o.at[0] + Math.cos(o.turn) * d, o.at[1] + Math.sin(o.turn) * d - rise]; }).some((p) => on(b, p, 2))).map((o) => `"${o.text}" lies on "${b.text}"`),
  ]);
  if (faults.length) throw new Error(`${SHEET}: ${faults.join("; ")}`);
}

// ── The way from one riddle to the next ──
// A tour runs back along its rope to a pin, along the rail, and out along the next rope.
const lineLength = (line) => R.measure(line).at(-1);
// The two ways from the stop on a rope to its pins, or the only one.
const alongRope = (r) => { const run = R.measure(r.line), total = run.at(-1), out = [{ n: r.from, line: R.stretch(r.line, run, 0, Math.max(1, r.stop)).reverse() }]; return r.ends === "loose" ? out : [...out, { n: r.to, line: R.stretch(r.line, run, Math.min(total - 1, r.stop), total) }]; };
function wayBetween(from, to) {
  const all = from.flatMap((p) => to.map((q) => { const back = [...q.line].reverse(), rail = times(Math.abs(q.n - p.n) + 1, (i) => { const x = D.pinX(p.n + Math.sign(q.n - p.n) * i); return [x, D.CAP + D.sheer(x) - 4]; }); return { long: lineLength(p.line) + lineLength(back) + dist(rail[0], rail.at(-1)), via: [...R.thin(p.line, 60), ...rail.filter((_, i) => i % 3 === 0 || i === rail.length - 1), ...R.thin(back, 60)] }; }));
  return all.sort((p, q) => p.long - q.long)[0].via.slice(1, -1).map((p) => p.map(Math.round)).filter((p, i, list) => !i || dist(p, list[i - 1]) > 5);
}

// ── The signs, each beside its words ──
// The first line takes two rows: what is left open, and why its end hangs where it does.
const KEY = { x: 146, y: 263, step: 22, long: 48 };
const keyRow = (i) => KEY.y + i * KEY.step + (i ? 21 : 0);
function key() {
  const { x, long } = KEY, at = keyRow, bow = (v, d) => smooth([[x, v], [x + long * 0.5, v + d], [x + long, v]], 6);
  return [
    Object.values(R.loose(smooth([[x, at(0) + 5], [x + 14, at(0) + 1], [x + long - 20, at(0) + 2]], 6), THIN + 1, { red: 18, seed: 5 })), Object.values(R.chafed(bow(at(1) + 4, -7), THIN + 1, { seed: 9, gap: 17 })),
    R.laid(bow(at(2) - 4, 8), THIN + 1), R.turn([x + 1, at(2) - 4], THIN + 1, 6), R.turn([x + long - 1, at(2) - 4], THIN + 1, 6),
    R.laid([[x, at(3)], [x + long * 0.5, at(3)], [x + long, at(3)]], THIN + 1), R.twine([[x, at(3)], [x + long, at(3)]], x + long / 2, THIN + 1),
  ];
}

function buildLedgerBoard(outBase) {
  const dir = resolveSheetDir(SHEET, outBase), source = loadSourceGroup(GROUP), { sheet } = loadPirateFreedomSheet(SHEET);
  const threads = new Map(source.structures.epistemic_threads.map((t) => [t.id, t])), { say } = sheetWords(source, SHEET);
  const ropes = lay(threads, sheet), byId = new Map(ropes.map((r) => [r.id, r])), titles = {}, settlements = {}, passages = new Map();
  const chapter = (n) => (n ? `${say("chapter")} ${n}` : say("preface")), pinned = (n, name) => `${n ? `${chapter(n)}:` : say("preface-stop")} ${name}`;
  for (const r of ropes) {
    const { word, free, stop } = r.way, size = r.great ? GREAT : SMALL, run = R.measure(r.line), back = { tied: stop ?? 0.5 * run.at(-1), thread: r.way.worn, loose: 0 }[r.ends];
    r.stop = run.at(-1) - back;
    settlements[r.name] = { at: R.stretch(r.line, run, 0, Math.max(1, r.stop)).at(-1).map(round), minZoom: 16, kind: "illustrated" };
    // The tours of first clues and last words stop where a rope is made fast to its pin.
    r.places = { clue: pinned(r.from, r.name), last: r.ends === "tied" ? pinned(r.to, r.name) : r.name };
    settlements[r.places.clue] = { at: r.a.map(round), minZoom: 16, kind: "illustrated" };
    if (r.ends === "tied") settlements[r.places.last] = { at: r.b.map(round), minZoom: 16, kind: "illustrated" };
    if (free) lines(titles, r.name, free, size, { wrap: r.way.wrap, from: r.way.from }); else titles[r.name] = onRope(r, word, size);
  }
  // Every tenth number says what it counts, and so do the first and the last.
  for (let n = 0; n <= LAST; n++) titles[n % 10 && n > 1 && n < LAST ? String(n) : chapter(n)] = { at: [D.pinX(n) - (n ? 0 : 10), round(D.CAP + D.sheer(D.pinX(n)) + 21)], size: n ? 16.4 : 15.6, kind: "plain" };
  ["key-loose", "key-thread", "key-tied", "key-clue"].forEach((id, i) => lines(titles, say(id), [KEY.x + KEY.long + 24, keyRow(i) + 5], 15.6, { kind: "plain", from: 1, wrap: 28 }));
  Object.assign(titles, { [sheet.name]: { at: [300, 128], size: 52, kind: "polity" }, [sheet.title]: { at: [300, 166], size: 22, kind: "plain" }, [sheet.author]: { at: [300, 190], size: 15.5, kind: "plain" } });

  const boxes = rooms(titles), open = (line) => !boxes.some((b) => times(9, (i) => P.lerp(line[0], line.at(-1), i / 8)).some((p) => on(b, p, 3)));
  clear(boxes, ropes);

  const src = buildSourceIndex(source), about = buildSourceIndex(source, sheet.sources);
  const ropeOf = (stop) => byId.get(stop.id.split("/")[1]), placeOf = (stop) => ropeOf(stop).places[stop.id.split("/")[0]] || ropeOf(stop).name;
  const exits = (stop) => { const r = ropeOf(stop), place = placeOf(stop); return place === r.name ? alongRope(r) : [place === r.places.clue ? { n: r.from, line: [r.a, r.a] } : { n: r.to, line: [r.b, r.b] }]; };
  const routes = sheetTours(source, SHEET).map((tour) => {
    const visits = tour.stops.map((stop) => {
      const [way, id] = stop.id.split("/"), t = threads.get(id), first = way === "clue";
      return { id: stop.id, place: placeOf(stop), label: way === "clue" || way === "last" ? `${say(way)} ${t.title}` : t.title, locator: first ? t.planted_locator : t.payoff_locator, note: stop.note || (first ? t.surface_claim : t.textual_evidence), refs: src.refs(stop.refs || t.refs) };
    });
    tour.stops.slice(1).forEach((stop, i) => {
      const [from, to] = [tour.stops[i], stop].map(placeOf);
      if (!passages.has(`${to}>${from}`)) passages.set(`${from}>${to}`, { from, to, via: wayBetween(exits(tour.stops[i]), exits(stop)), mode: "sea" });
    });
    return { name: tour.name, tint: TRAIL[tour.id], major: Boolean(tour.major), note: tour.note, refs: [...new Set(visits.flatMap((v) => v.refs))], stops: visits.map((v) => v.place), visits };
  });

  const followed = new Map();
  const all = sheetTours(source, SHEET), short = all.filter((t) => t.stops.length < ropes.length), name = (way) => all.find((t) => t.stops[0].id.startsWith(`${way}/`)).name;
  for (const tour of short) for (const id of new Set(tour.stops.map((s) => s.id.split("/")[1]))) followed.set(id, [...(followed.get(id) || []), tour.name]);
  const art = tidy(scene(ropes, followed, { begins: name("clue"), ends: name("last") }, open));
  const geography = { chart: "elevation", horizon: 958, brief: sheet.brief, note: sheet.note, sources: about.list, structures: art.structures, lines: art.lines };
  const places = { settlements, titles };
  const book = { title: sheet.title, series: sheet.title, limits: sheet.books[0].limits, sources: src.list, routes };
  const map = {
    version: 1, id: sheet.sheet_id, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), standard: 3, layout: "dense", preview: [14, 14, 1372, 932],
    companion: sheet.companion, geography: "geography.json", places: "places.json", passages: "passages.json", books: ["book-01.json"],
  };
  tagSheet(source, SHEET, { geography, places, books: [book] });
  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), [...passages.values()]);
  writeJSON(path.join(dir, "book-01.json"), book);
  writeStage(dir, "live");
  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildLedgerBoard };
