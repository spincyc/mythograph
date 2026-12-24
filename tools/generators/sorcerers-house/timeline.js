// The Past Comes Last: the timeline of The Sorcerer's House, as one painted sheet.
//
// Along the top runs what happened before the first letter, and along the foot run the letters.
// A string is stretched from every old event to the letter by which Bax hears of it. The oldest is
// told almost last, so the strings cross in the empty night between the two. From the door of faerie
// a loose one runs beside the cords and leaves them for the last letter, where Bax sees who went
// through that door with his mother.
//
// Every word comes from sources/sorcerers-house through tools/kit/source.js, and the people come
// from folk.js. This file holds shapes and positions only. timeline-past.js paints the old events,
// timeline-letters.js the letters and timeline-strings.js the strings.
"use strict";

const K = require("../../kit/shapes");
const S = require("../../kit/scene");
const { weigh } = require("../../kit/write");
const { timelineSheet, writeTimeline } = require("../../kit/sheets/timeline");
const letters = require("../../../atlas/render/labels");
const { getSourceGroup, getSheetSource, resolveSheetDir, writeStage, NIGHT, mix } = require("./common");
const { strung, hung, cord, single, broken } = require("./timeline-strings");
const past = require("./timeline-past");
const told = require("./timeline-letters");

const SHEET = "sorcerers-house-timeline";
const { group, belongs, round } = K;

// ── Where things are ──
const TOP = past.GROUND, FOOT = told.GROUND;
const STRINGS = [ // from left to right along the top: the old event, the link and the letter
  ["murray-photograph", "twins", "naber-twins", { twins: true, sure: true }],
  ["martha-elopes", "elopement", "tells-faerie", { twins: true, sure: true }],
  ["orphanage-twins", "orphanage", "geas-motherhood", { twins: true, sure: true }],
  ["ambrosius-murder", "ambrosius", "attic-spire", {}],
  ["nicholas-house-vacated", "butler", "halloween-tale", {}],
  ["skotos-strip-assembled", "strip", "hardaway-tells", { sure: true }],
  ["cellmates", "prison", "riverman-arrival", { sure: true }],
  ["skotos-funeral", "funeral", "third-mourner", { sure: true }],
  ["iron-mike-greek", "greek", "l24-writes", {}],
  ["martha-elopes", "bridegroom", "zwart-unmasked", { sure: true, start: past.DOOR, by: [[430, 334], [545, 400], [650, 448], [740, 484], [800, 507], [1100, 617]] }],
].map(([old, link, letter, look]) => {
  const a = look.start || [past.AT[old], TOP], b = told.HOLD[letter], l = K.dist(a, b), t = (look.start ? 0 : look.twins ? 15 : 11) / l;
  return { id: letter, old, link: `lnk-told-${link}`, letter, from: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], to: b, ...look };
});
// The line runs along the top and along the foot. Between the two it goes round by the edge of the
// sheet, so that it crosses no string and no picture when somebody plays the years.
// It has a point under every mark, so that a mark stands just where it is painted.
const level = ([a, b], y, at) => { const xs = [a, ...Object.values(at), b]; return [...xs.slice(1).flatMap((x, i) => K.times(4, (n) => [xs[i] + ((x - xs[i]) * n) / 4, y])), [b, y]]; };
const EDGE = { left: 19, right: 1381, foot: 949 };
const straight = (a, b, n) => K.times(n, (i) => [a[0] + ((b[0] - a[0]) * (i + 0.5)) / n, a[1] + ((b[1] - a[1]) * (i + 0.5)) / n]);
const COURSE = [...level(past.LINE, TOP, past.AT), ...straight([EDGE.right, TOP + 10], [EDGE.right, EDGE.foot - 8], 40), ...straight([EDGE.right - 8, EDGE.foot], [EDGE.left + 8, EDGE.foot], 80), ...straight([EDGE.left, EDGE.foot - 8], [EDGE.left, FOOT + 10], 8), ...level(told.LINE, FOOT, told.AT)];
const GREAT = ["murray-photograph", "martha-elopes", "orphanage-twins", "naber-twins", "tells-faerie", "geas-motherhood", "zwart-unmasked"].map((e) => `sh-${e}`);
// All the names can be read when the whole sheet is on a desk.
const sized = (e) => ({ size: GREAT.includes(`sh-${e}`) ? 18.2 : 16.1 });
// Doris knows that nobody lives there. Why the butler was dismissed Bax hears much later.
const NAMES = { "sh-nicholas-house-vacated": "The house stands empty" };
const EVENTS = {
  ...Object.fromEntries(Object.entries(past.AT).map(([e, x]) => [`sh-${e}`, { on: [x, TOP], y: past.NAMES, up: true, wrap: 19, ...sized(e), ...past.WORDS[e] }])),
  ...Object.fromEntries(Object.entries(told.AT).map(([e, x]) => [`sh-${e}`, { on: [x, FOOT], y: told.NAMES, wrap: 15, ...sized(e), ...told.WORDS[e] }])),
};
const ERAS = { "era-backstory": { at: [700, 33], size: 17.6 }, "era-early": { at: [267, 938], size: 17.6 }, "era-climax": { at: [943, 938], size: 17.6 } };
// A string that somebody asks for runs where it is painted, and then down to its mark.
const LINKS = Object.fromEntries(STRINGS.map(({ link, from, to, by }) => [link, by ? { via: hung({ from, by, to }).map((p) => p.map(round)) } : { via: [0.01, 0.06, 0.2, 0.4, 0.6, 0.8, 0.94, 0.99].map((t) => [round(from[0] + (to[0] - from[0]) * t), round(from[1] + (to[1] - from[1]) * t)]) }]));

// From letter to letter one looks over the heads of the people between: up at x0, and down at x1.
const over = (x0, x1) => ({ via: [[x0, 790], [x0 + 2, 728], [x0 + 20, 698], [(x0 + x1) / 2, 694], [x1 - 20, 698], [x1 - 2, 728], [x1, 790]] });
Object.assign(LINKS, { "lnk-who-is-black": over(208, 885), "lnk-why-the-strip": over(411, 1272), "lnk-coffee-with-zwart": over(1240, 1312) });
const SKY = [NIGHT.sky[0], mix(NIGHT.sky[0], NIGHT.sky[1], 0.6), NIGHT.sky[1], mix(NIGHT.sky[1], NIGHT.sky[2], 0.6), NIGHT.sky[2]];
const TITLE = { x: 196, y: 436 }, KEY = { x: 62, y: 560, step: 25, wide: 38 };
function key(others) {
  const at = (i) => [KEY.x, KEY.y + i * KEY.step], on = (i) => [at(i), [at(i)[0] + KEY.wide, at(i)[1]]];
  return group(cord(...on(0)), single(...on(1)), broken([[0, KEY.wide]], on(2), { on: 8, off: 5 }), others(...at(3)));
}

function scene(tours) {
  // A tour lights whatever it stops at. A string is lit from either end.
  const called = (events) => tours.filter((t) => t.stops.some((s) => events.some((e) => s.event_id === `sh-${e}`))).map((t) => t.name);
  const show = (event, ...parts) => { const names = called([event].flat()); return names.length ? belongs(names, ...parts) : group(...parts); };
  return () => {
    const strings = strung(STRINGS), order = [...STRINGS].sort((a, b) => Boolean(b.by) - Boolean(a.by)), lit = (s, part) => show([s.old, s.letter], strings[s.id][part]);
    return group(S.atmosphere(SKY, { seed: 8, drift: 20 }), past.scenes(show), told.scenes(show), order.map((s) => lit(s, "whole")), order.map((s) => [strings[s.id].gap, lit(s, "over")]), past.lives(), key(past.other));
  };
}

// A scene may be prepared in one letter and told in the next. The leaf bears the letter in which the
// string ends, and where there is none, the first that the source names.
const links = new Map(getSourceGroup().chronology.links.map((l) => [l.id, l])), named = (text) => text.match(/Letter \d+/g);
function letterOf(event, events) {
  const string = STRINGS.find((s) => s.letter === event), all = named(events.get(`sh-${event}`).locator);
  return string ? all.find((l) => named(links.get(string.link).locator).includes(l)) : all[0];
}

function titles(sheet, group) {
  const say = sheet.wording.captions, size = 16.1, line = (text, i) => ({ [text]: { at: [round(KEY.x + KEY.wide + 11 + letters.typeWidth(text, size, true) / 2), round(KEY.y + i * KEY.step + 5)], size, kind: "plain" } });
  const called = (id) => group.byId.entities.get(id).name;
  return {
    ...Object.fromEntries(letters.wrapped(sheet.name, 10).map((text, i) => [text, { at: [TITLE.x, round(TITLE.y + i * 37)], size: 35, kind: "polity" }])),
    [sheet.title]: { at: [TITLE.x, TITLE.y + 65], size: 20.5, kind: "plain" }, [sheet.author]: { at: [TITLE.x, TITLE.y + 88], size: 16.4, kind: "plain" },
    ...line(say.twins, 0), ...line(say.known, 1), ...line(say.unsure, 2), ...line(say.beyond, 3),
    ...past.words({ caption: letters.wrapped(say.elopes, 22), bride: say.stays, agent: say.agent, widow: say.widow, martha: called("martha_murrey"), thelma: called("thelma_naber") }),
    ...told.leaves((event) => letterOf(event, group.byId.events)),
  };
}

function buildTimeline(outBase, options) {
  const dir = resolveSheetDir(SHEET, outBase), source = getSourceGroup(), { sheet } = getSheetSource(SHEET);
  const built = timelineSheet(source, sheet, {
    companion: sheet.companion, major: GREAT, names: NAMES, form: "chronicle",
    picture: { scene: scene(sheet.tours), path: COURSE, events: EVENTS, eras: ERAS, links: LINKS, titles: titles(sheet, source) },
  });
  const spec = writeTimeline(dir, built, options);
  if (!options?.draft) writeStage(dir, "live");
  return weigh(spec);
}

module.exports = { buildTimeline };
if (require.main === module) console.log(JSON.stringify(buildTimeline(process.argv[2], { draft: Boolean(process.argv[2]) })));
