// One palette for each group of sheets, so that a person keeps a colour from the map to
// the timeline to the family tree.
//
//   const P = paletteFor("coldfire");
//   P.tint("damien-vryce")                          "#285884", on every sheet
//   P.hue("damien-vryce")                           "blue", the name that a board takes
//   P.tint("damien-vryce", { sheet: "coldfire" })   the same, unless the group overrides it there
//   P.check({ beside: [["damien-vryce", "leon-case"]] })
//
// A colour belongs to an entity id or, failing that, to its house id. A sheet may
// depart from it when two people who share a hue run side by side; the group records
// where and why under overrides, and nothing else may depart from it.
const { AtlasScene: S } = require("../../atlas/render/diagram-00-scene");
const { hues: HUES } = require("../../atlas/render/diagram-15-board");

const GROUPS = {
  coldfire: {
    houses: { colony: "#286b82", tarrant: "#8f2d38", church: "#8a5a14", rakh: "#2c7250", iezu: "#5a3d7a" },
    entities: {
      "gerald-tarrant": "#8f2d38", "damien-vryce": "#285884", "ciani-faraday": "#1f6f6a", "senzei-reese": "#8f4f1d", hesseth: "#3f6b2f", "jenseny-kierstaad": "#8a3f63", "patriarch-jaxom": "#7a5a10",
      "andrys-tarrant": "#6d3b1f", "narilka-lessing": "#a13a5c", amoril: "#55504a", karril: "#6a4a8c", calesta: "#46336b", "ian-casca": "#68425f", "leon-case": "#3b648c", "angela-carmelo": "#4b6d2c", "pravida-rakhi": "#2c7254", "annalise-perez": "#17676b",
    },
    overrides: [{ sheet: "coldfire", id: "leon-case", tint: "#5f6416", why: "His road and Damien Vryce's leave the landing site side by side, and both are blue." }],
  },
  dracula: {
    houses: { "circle-of-light": "#2b5a86", "dracula-circle": "#8f2632", "london-whitby-households": "#8a3f63", "logistics-and-witnesses": "#6d5417" },
    entities: { "count-dracula": "#8f2632", "jonathan-harker": "#2b5a86", "mina-harker": "#1f6f6a", "lucy-westenra": "#a13a5c", "van-helsing": "#7a5a10", renfield: "#4b6d2c", "quincey-morris": "#8f4f1d" },
  },
  "pirate-freedom": {
    houses: { parish: "#6d5417", coruna: "#8a3f63", crew: "#1f6f6a", fleet: "#8f2d2a" },
    entities: { chris: "#2b5a86", novia: "#8a3f63", estrellita: "#6a4a8c", burt: "#8f2d2a", lesage: "#8f4f1d", bouton: "#3f6b2f" },
  },
  "solar-cycle": {
    houses: { "urth-typhon": "#8f4f1d", "severian-commonwealth": "#59504a", "whorl-mainframe": "#7a5a10", "blue-green-silkhorn": "#1f6f6a" },
    entities: { severian: "#3a3540", typhon: "#8f2d2a", dorcas: "#2b5a86", thecla: "#6a4a8c", agia: "#a13a5c", jolenta: "#8a3f63", "the-conciliator": "#7a5a10" },
  },
  "sorcerers-house": {
    houses: { bloodline: "#8f2d38", faerie: "#3f6b2f", archive: "#6d5417", town: "#2b5a86" },
    entities: { bax_dunn: "#2b5a86", george_dunn: "#8f4f1d", millie_dunn: "#a13a5c", zwart_black: "#3a3540", martha_murrey: "#8a3f63", doris_griffin: "#1f6f6a", lupine: "#6a4a8c", winkle_winker: "#8a5a14" },
  },
  "war-worlds": {
    houses: { "circle-maybury": "#2b5a86", "circle-astronomers": "#7a5a10", "circle-survivors": "#1f6f6a", "force-british-services": "#6d3b1f", "force-martians": "#8f2632", "circle-postwar-science": "#6a4a8c" },
    entities: { narrator: "#2b5a86", "narrator-brother": "#1f6f6a", curate: "#59504a", artilleryman: "#8f4f1d", martians: "#8f2632" },
  },
  "wizard-knight": {
    houses: { upper: "#7a5a10", giants: "#3e6680", celidon: "#8f2d38", griffinsford: "#8f4f1d", aelfrice: "#3f6b2f", companions: "#6d5417" },
    entities: { able_art: "#8f4f1d", disiri: "#3f6b2f", idnn: "#a13a5c", morcaine: "#6a4a8c", setr_garsecg: "#1f6f6a", arnthor: "#8f2d38", kulili: "#46336b", svon: "#2b5a86", valfather: "#7a5a10", mani: "#3a3540" },
  },
  "wuthering-heights": {
    houses: { "house-earnshaw": "#8f4f1d", "house-linton": "#2b5a86", "house-heathcliff": "#59333c", "house-observers": "#6d5417" },
    entities: { heathcliff: "#59333c", "catherine-earnshaw": "#8f2d38", "cathy-linton": "#a13a5c", "edgar-linton": "#2b5a86", "isabella-linton": "#1f6f6a", "hareton-earnshaw": "#8a5a14", "linton-heathcliff": "#6a4a8c", "nelly-dean": "#6d5417" },
  },
};

// The papers that a colour must stand on: Folio's and Pedigree's in parchment, the palest
// ground of the Blueprint in relief, and white.
const PAPERS = { parchment: "#f6ead0", relief: "#153758", ink: "#ffffff" };
const LEAST = { parchment: 4.5, relief: 4.5, ink: 4.5 };
const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const light = (hex) => { const [r, g, b] = channels(hex).map(linear); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
// Oklab, where equal distances look equal.
function lab(hex) {
  const [r, g, b] = channels(hex).map(linear), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459255 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const apart = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
const chroma = (hex) => { const [, a, b] = lab(hex); return Math.hypot(a, b); };
const angle = (hex) => { const [, a, b] = lab(hex); return (Math.atan2(b, a) * 180) / Math.PI; };
const between = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

// The board tint whose hue is nearest. A colour with hardly any hue is ink.
function hueName(hex) {
  if (chroma(hex) < 0.035) return "ink";
  return Object.keys(HUES).filter((n) => n !== "ink").sort((a, b) => between(angle(HUES[a][0]), angle(hex)) - between(angle(HUES[b][0]), angle(hex)))[0];
}
// The colour as each style must show it to be read: lightened on dark paper just far
// enough, and a grey of the same weight in ink.
function inStyle(hex, style = "parchment") {
  if (style === "ink") { const g = Math.round(lab(hex)[0] * 255 * 0.8); return S.toHex ? S.toHex([g, g, g]) : "#" + g.toString(16).padStart(2, "0").repeat(3); }
  if (style !== "relief") return hex;
  for (let t = 0; t <= 1; t += 0.04) { const c = S.colorMix(hex, "#fff3da", t); if (contrast(c, PAPERS.relief) >= LEAST.relief + 0.3) return c; }
  return "#fff3da";
}

/**
 * group: a name in GROUPS, or a palette of your own with the same three parts.
 * source: a loaded source group (tools/kit/source.js); it tells which house an entity is in.
 */
function paletteFor(group, source) {
  const g = typeof group === "string" ? GROUPS[group] : group, name = typeof group === "string" ? group : "this palette";
  if (!g) throw Error(`No palette for ${group}. Add it to GROUPS in tools/kit/palette.js`);
  const { houses = {}, entities = {}, overrides = [] } = g, houseOf = (id) => source?.byId?.entities?.get(id)?.house_id;
  for (const o of overrides) {
    if (!o.sheet || !o.id || !o.tint || !o.why) throw Error(`${name}: an override needs a sheet, an id, a tint and the reason why: ${JSON.stringify(o)}`);
    if (!entities[o.id] && !houses[o.id]) throw Error(`${name}: the override for ${o.id} on ${o.sheet} departs from nothing`);
  }
  for (const [id, hex] of Object.entries({ ...houses, ...entities })) if (!/^#[0-9a-f]{6}$/.test(hex)) throw Error(`${name}: ${id} needs a colour like #8f2d38`);
  const tint = (id, { sheet } = {}) => {
    const hex = overrides.find((o) => o.id === id && o.sheet === sheet)?.tint || entities[id] || houses[houseOf(id)] || houses[id];
    if (!hex) throw Error(`${name} has no colour for ${id}, nor for its house; add one`);
    return hex;
  };
  const hue = (id, where) => hueName(tint(id, where));
  // Every fault in the palette, in words. beside: pairs of ids that run side by side.
  const check = ({ beside = [], sheet } = {}) => {
    const out = [];
    for (const [id, hex] of [...Object.entries(houses), ...Object.entries(entities), ...overrides.map((o) => [`${o.id} on ${o.sheet}`, o.tint])]) for (const [style, paper] of Object.entries(PAPERS)) {
      const n = contrast(inStyle(hex, style), paper);
      if (n < LEAST[style]) out.push(`${id} ${hex} stands ${n.toFixed(1)} to 1 on the paper of ${style}; make it at least ${LEAST[style]}`);
    }
    for (const [a, b] of beside) for (const style of ["parchment", "relief"]) {
      const [x, y] = [a, b].map((id) => inStyle(tint(id, { sheet }), style));
      if (apart(x, y) < 0.06) out.push(`${a} and ${b} run side by side${sheet ? ` on ${sheet}` : ""} and look alike in ${style}; record an override for one of them`);
    }
    // Greys cannot carry a pair, so ink must also have a difference of line.
    for (const [a, b] of beside) if (apart(inStyle(tint(a, { sheet }), "ink"), inStyle(tint(b, { sheet }), "ink")) < 0.12) out.push(`${a} and ${b} are one grey in ink; give one of them a dashed or dotted line`);
    return out;
  };
  // What a sheet painted against what the palette says. used: { id: "#hex" or a board tint }.
  const audit = (sheet, used) => Object.entries(used).flatMap(([id, got]) => {
    const want = tint(id, { sheet }), same = HUES[got] ? got === hueName(want) : got.toLowerCase() === want;
    return same ? [] : [`${sheet} paints ${id} ${got}, and the palette says ${want} (${hueName(want)}); use it, or record an override and why`];
  });
  return { tint, hue, check, audit, houses, entities, overrides, inStyle: (id, style, where) => inStyle(tint(id, where), style) };
}

module.exports = { GROUPS, PAPERS, paletteFor, hueName, inStyle, contrast, apart };
