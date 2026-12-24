// Strangers and Kin: the hidden family of The Sorcerer's House, as one painted sheet.
//
// Whoever belongs to the family is cut from the paper of the letters and stands hand in hand with
// the others. Round them are the strangers of the first letters, each in a light of his own, and a
// thread leads from every one of them to the paper figure that he proves to be.
//
// Every word comes from sources/sorcerers-house through tools/kit/source.js. The files beside this
// one hold the shapes: paper and signs, the family, the strangers, and what lies round them.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, lean, weigh } = require("../../kit/write");
const { sheetWords, sheetTours, sheetBooks, tagSheet } = require("../../kit/source");
const letters = require("../../../atlas/render/labels");
const { getSourceGroup, buildSourceIndex, resolveSheetDir, writeJSON, writeStage, opalFringe, ICE } = require("./common");
const G = require("./genealogy-paper");
const F = require("./genealogy-people");
const L = require("./genealogy-strangers");
const T = require("./genealogy-town");

const SHEET = "sorcerers-house-genealogy";
const { group, round } = K;

// ---- the key ----
const KEY = { x: 34, y: 50, step: 27, names: ["child", "proves", "perhaps", "other"] };
const keyAt = (name) => [KEY.x, KEY.y + KEY.names.indexOf(name) * KEY.step];
const DOLL = [[-3.4, 7], [-2.6, -1], [-7, 1], [-7, -2], [-2, -4.4], [-2.6, -8], [0, -10], [2.6, -8], [2, -4.4], [7, -2], [7, 1], [2.6, -1], [3.4, 7]];
function keySigns() {
  const at = (name, f) => f(...keyAt(name)), doll = (x, y, tint = ICE.paper) => G.flat(DOLL.map(([a, b]) => [x + a, y + b]), tint);
  return group(
    at("child", (x, y) => G.strip([[x - 2, y], [x + 32, y]], { w: 11, write: false })),
    at("proves", (x, y) => [G.thread([[x + 8, y], [x + 30, y]]), L.disc(x + 5, y, 8.6)]),
    at("perhaps", (x, y) => G.hint([[x - 2, y], [x + 32, y]], { gap: 8.4 })),
    at("other", (x, y) => K.place(group(G.thorns(DOLL, { gap: 8, long: 5 }), opalFringe(doll(0, 0), { d: 1.4 })), x + 15, y + 1, { scale: 1.2 })),
  );
}

function scene(words, own) {
  const S = L.strangers(own), doris = T.TOWN.doris_griffin;
  return group(T.night(words), T.wood(), T.street(), own(["truth"], T.photograph(), G.rings(T.PHOTO.x, T.PHOTO.y + 56, 0.86)), F.family(own), T.households(own), own(["town"], G.love([doris, F.SONS + F.H + 7], [doris, 764], { at: [doris, F.SONS + F.H + 21] })), S.threads, S.lights, keySigns());
}

// ---- words: where each stands ----
const NAME = { size: 20.6, kind: "tier" }, SMALL = { size: 16.8 }, SAID = { size: 16.8, kind: "warning" }, KIN = F.KIN;
const named = (who, x, y) => ({ [`name-${who}`]: [x, y + 20, NAME], [`is-${who}`]: [x, y + 38, SMALL] }), mid = ([a, b]) => (a + b) / 2;
const on = (who, y = F.SONS) => named(who, mid(F.STAND_AT[who]), y), half = (who, stand, side, y) => named(who, mid(side < 0 ? [F.STAND_AT[stand][0], F.FOLD[stand]] : [F.FOLD[stand], F.STAND_AT[stand][1]]) - side * 1.5, y);
const over = (name) => { const [x, y, r] = L.LIGHTS[name]; return { [`first-${name}`]: [x, y - r - 27, SAID], [`at-${name}`]: [x, y - r - 9, SMALL] }; };
const below = (name) => { const [x, y, r] = L.LIGHTS[name]; return { [`first-${name}`]: [x, y + r + 20, SAID], [`at-${name}`]: [x, y + r + 38, SMALL] }; };
const WORDS = {
  ...half("thelma", "women", -1, F.ELDERS), ...half("martha", "women", 1, F.ELDERS), ...on("zwart", F.ELDERS), ...on("nicholas", F.BUTLER), ...on("mama", F.ADOPTED),
  ...on("winker"), ...half("bax", "men", -1, F.SONS), ...half("george", "men", 1, F.SONS), ...on("millie"), ...half("ieuan", "boys", -1, F.SONS), ...half("emlyn", "boys", 1, F.SONS), ...on("lupine"),
  "name-murrays": [T.PHOTO.x, T.PHOTO.y + 84, NAME],
  ...over("deed"), ...over("skotos"), ...over("tramp"), ...over("greek"), ...below("mower"), ...below("trunk"), ...below("fists"), ...below("candle"),
  "note-ages": [326, 388, SAID], "note-faerie": [326, 406, SAID], "note-orphanage": [mid(F.TORN) - 1, F.TORN[2] + 5, SAID], "note-guess": [896, 270, SAID], "note-silent": [1290, 254, { ...SAID, after: 3 }],
  "note-trough": [896, 384, { ...SAID, after: 3 }], "at-trough": [896, 420, SMALL],
  town: [92, 704, { ...SAID, after: 3 }],
  ...Object.assign({}, ...Object.entries(T.STANDS).map(([id, stand]) => named(id, mid(stand), T.FOOT - 2))),
  ...Object.fromEntries(KEY.names.map((n) => [`key-${n}`, [KEY.x + 44, keyAt(n)[1] + 5, { ...SMALL, side: 1 }]])),
};

// ---- tours ----
const TINTS = { "kin-strangers": "#d99a2b", "kin-truth": "#c8503c", "kin-names": "#3f9d6e", "kin-town": "#5f8fc4" };
const MET = { thelma_naber: "mower", emlyn_black: "candle", martha_murrey: "deed", ieuan_black: "fists", zwart_black: "skotos", nick: "tramp", the_greek: "greek", nicholas_butler: "trunk" };
const PAPER = { thelma_naber: "thelma", martha_murrey: "martha", zwart_black: "zwart", emlyn_black: "emlyn", nicholas_butler: "nicholas" };
const heart = (who) => [KIN[who][0], KIN[who][1] - (who === "nicholas" ? 80 : ["emlyn", "ieuan"].includes(who) ? 95 : 113)];
function spotOf({ id, entity_id }) {
  const [tour] = id.split("/");
  if (tour === "town") return [T.TOWN[entity_id], T.HANDS + (T.DEAD.has(entity_id) ? 32 : 6)];
  if (tour === "truth" || (tour === "names" && ["zwart_black", "nicholas_butler"].includes(entity_id))) return heart(PAPER[entity_id]);
  const [x, y] = L.LIGHTS[MET[entity_id]];
  return [x, y];
}
// Between two strangers a sentence says what lies between. Elsewhere the way follows a strip or a thread.
const WAYS = {
  "meets/thelma_naber>meets/emlyn_black": "way-dawn", "meets/emlyn_black>meets/martha_murrey": "way-eight", "meets/martha_murrey>meets/ieuan_black": "way-face", "meets/ieuan_black>meets/zwart_black": "way-lawyer",
  "truth/zwart_black>truth/emlyn_black": [[690, 284], [675, 310], [675, 436], [698, 453], [876, 461], [896, 478], [904, 556]],
  "names/zwart_black>names/nick": [[806, 226], [920, 214], [1040, 206], [1096, 156]], "names/the_greek>names/nicholas_butler": [[1302, 163], [1290, 206], [1190, 238], [1086, 256]],
};
const hop = (a, b, bend = 0.12) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [[round((a[0] + b[0]) / 2 + (dy / l) * l * bend), round((a[1] + b[1]) / 2 - (Math.abs(dx) / l) * l * bend)]]; };

function buildGenealogy(out) {
  const source = getSourceGroup(), sheet = source.sheets[SHEET], dir = resolveSheetDir(SHEET, out), { say } = sheetWords(source, SHEET), src = buildSourceIndex(source), about = buildSourceIndex(source, sheet.sources);
  const settlements = {}, titles = {}, passages = [], words = [];
  const lay = (text, x, y, { after = 0, size = 12.6, kind = "plain", lead = 1.08, side = 0 } = {}) => {
    const w = text.split(" "), lines = after ? [w.slice(0, after).join(" "), w.slice(after).join(" ")] : [text];
    lines.forEach((t, i) => {
      if (titles[t]) throw new Error(`${SHEET}: two lines read "${t}"; break one of them elsewhere`);
      const wide = letters.typeWidth(t, size, true) * (kind === "polity" ? 1.4 : 1.12) / 2 + 6, mid = x + side * wide;
      words.push([mid - wide, y - size, mid + wide, y + (i + 1) * size * 0.6]);
      titles[t] = { at: [round(x + (side * letters.typeWidth(t, size, true) * 1.08) / 2), round(y + i * size * lead)], size, kind };
    });
  };
  lay(sheet.name, 560, 70, { size: 31, kind: "polity" });
  lay(sheet.title, 560, 99, { size: 20 });
  lay(sheet.author, 560, 122, { size: 16.8 });
  for (const [key, spot] of Object.entries(WORDS)) lay(say(key), ...spot);

  const person = (id) => source.byId.entities.get(id), put = (name, at) => { settlements[name] = { at: at.map(round), minZoom: 16, kind: "illustrated" }; };
  const tours = sheetTours(source, SHEET).map((t) => {
    t.stops.forEach((s) => put(s.place, spotOf(s)));
    t.stops.slice(1).forEach((s, i) => { const last = t.stops[i], way = WAYS[`${last.id}>${s.id}`], ends = { from: last.place, to: s.place }; passages.push(typeof way === "string" ? { ...ends, directed: true, break: say(way) } : { ...ends, via: way || hop(spotOf(last), spotOf(s)), mode: "sea" }); });
    const visits = t.stops.map((s) => { const p = person(s.entity_id); return { id: s.id.replace(/_/g, "-"), place: s.place, label: s.label || p.epithet, locator: s.locator || p.locator, note: s.note || p.note || p.role_summary, refs: src.refs(s.refs || p.refs) }; });
    return { name: t.name, ...(t.major && { major: true }), tint: TINTS[t.id], note: t.note, refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b), stops: visits.map((v) => v.place), visits };
  });

  const named = Object.fromEntries(sheetTours(source, SHEET).map((t) => [t.id, t.name])), own = (ids, ...parts) => K.belongs(ids.map((id) => named[`kin-${id}`]), ...parts);
  const art = tidy(lean(scene(words, own))), geography = { chart: "elevation", horizon: 958, brief: sheet.brief, note: sheet.note, sources: about.list, structures: art.structures, lines: art.lines }, places = { settlements, titles };
  const [volume] = sheetBooks(source, SHEET), book = { title: volume.title, limits: volume.limits, sources: src.list, routes: tours };
  tagSheet(source, SHEET, { geography, places, books: [book] });
  const write = (file, value) => writeJSON(path.join(dir, file), value), map = path.join(dir, "map.json");
  write("geography.json", geography); write("places.json", places); write("passages.json", passages); write("book-01.json", book);
  write("map.json", { version: 1, id: SHEET, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), standard: 3, layout: "dense", preview: [14, 14, 1372, 932], companion: sheet.companion, geography: "geography.json", places: "places.json", passages: "passages.json", books: ["book-01.json"] });
  writeStage(dir, "live");
  return weigh(map);
}

module.exports = { buildGenealogy };
