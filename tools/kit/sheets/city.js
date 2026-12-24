// Builds a whole city sheet from its sources, drawn to standard 3.
//
//   const { citySheet, writeCity } = require("../../kit/sheets/city");
//   const built = citySheet("group", "group-city", {
//     city: { seed: 4, style: "canal", wall: { line: […] }, gates: [{ id: "west-gate", at: [250, 470], road: […] }], streets: […], quarters: […], landmarks: […] },
//     block: { at: [30, 30], width: 270 }, compass: { at: [1300, 110] },
//   });
//   writeCity("data/group-city", built);
//
// A gate, square, landmark, street, water or quarter that carries the id of a source
// record takes its name from there. Nothing else gets a name, so the plan cannot name
// what no source knows. kit/city.js draws the town. Journeys keep to its streets and
// bridges. sheets/land.js does the rest: books, places, captions and the title piece.
"use strict";

const { city } = require("../city");
const { plaque } = require("../map");
const { group } = require("../shapes");
const { tidy } = require("../write");
const { loadSourceGroup, loadSheetSource } = require("../source");
const { landSheet, writeLand, trail, NIGHT } = require("./land");
const labels = require("../../../atlas/render/labels");
const { loadStyles } = require("../../../engine/styles");

const list = (v) => v || [], WET = new Set(["river", "sea", "water"]);
// What stands at the water by its nature. Bridge Street and Quay Gate do not.
const WHARF = /\b(?:pier|quay|wharf|dock|docks|jetty|ferry|bridge|harbou?r|landing)\b(?! (?:street|gate|road|row|lane|house|inn|square))/i;
const AFLOAT = new Set(["vessel", "ship", "sea", "strait", "river", "canal", "water", "bay", "lake", "island"]);

/**
 * layout:
 *   city      what kit/city.js takes. Ids that match the sources bring the name. note: a name of its own is refused
 *   at        { place_id: [x, y] } for places that are no gate, square or landmark of the plan
 *   night     true for a night by lamplight
 *   by        { connection_id: "land" or "water" }, where the mode of the leg does not say it
 *   and all that landSheet takes: block, compass, story, legs, regions, features, marks, scene
 */
function citySheet(groupOrId, sheetOrId, layout = {}) {
  const group = typeof groupOrId === "string" ? loadSourceGroup(groupOrId) : groupOrId;
  const sheet = typeof sheetOrId === "string" ? loadSheetSource(group, sheetOrId).sheet : sheetOrId, geo = group.geography, id = layout.id || sheet.sheet_id;
  if (!layout.city) throw Error(`${id}: the layout needs city, the points that kit/city.js grows the town from`);

  // Names come from the records, never from the layout.
  const known = new Map([...geo.places, ...list(geo.named_features), ...list(geo.named_roads), ...list(geo.regions)].map((r) => [r.id, r]));
  const spec = { ...layout.city };
  for (const key of ["gates", "squares", "landmarks", "streets", "water", "quarters"]) spec[key] = list(spec[key]).map((part) => {
    if (part.name) throw Error(`${id}: ${part.id} is named in the layout. Give it the id of a record in the sources, and it takes the name from there.`);
    return known.has(part.id) ? { ...part, name: known.get(part.id).name } : part;
  });
  // The title piece and the compass stand on open ground.
  spec.keep = [...list(spec.keep), ...(layout.block ? [[layout.block.at[0] - 12, layout.block.at[1] - 12, (layout.block.width || 250) + 24, 330]] : []), ...(layout.compass ? [[layout.compass.at[0] - 60, layout.compass.at[1] - 70, 120, 130]] : [])];
  const plan = city(spec), scoped = geo.places.filter((p) => !sheet.scope?.place_ids || sheet.scope.place_ids.includes(p.id));

  const at = {}, drawn = new Set([...plan.gates, ...plan.squares, ...plan.landmarks].map((r) => r.id));
  for (const p of scoped) {
    const own = layout.at?.[p.id], mine = drawn.has(p.id) ? { at: plan.spot(p.id).map(Math.round), kind: "illustrated" } : null;
    if (own || mine) at[p.id] = { ...mine, ...(Array.isArray(own) ? { at: own } : own) };
  }
  const faults = [...plan.faults], legs = { ...layout.legs };
  // A place stands where the plan draws it, on dry ground, and what belongs to the water stands at the bank.
  for (const p of scoped) {
    const spot = at[p.id]?.at, box = drawn.has(p.id) && plan.spot(p.id), size = plan.landmarks.find((l) => l.id === p.id)?.size || [24, 24];
    if (!spot) continue;
    const wharf = WHARF.test(p.name) || WHARF.test(p.kind || ""), piers = /\b(?:pier|jetty)\b/i.test(p.name + " " + (p.kind || "")) ? list(spec.piers) : [];
    if (box && Math.hypot(spot[0] - box[0], spot[1] - box[1]) > Math.max(...size) / 2 + 12) faults.push(`${p.name} is drawn at ${box.map(Math.round).join(", ")} and layout.at sets its name at ${spot.map(Math.round).join(", ")}. Move the drawing, or leave it out of layout.at.`);
    // In a town of canals everything is near some water, so a pier is held to a pier that is drawn.
    else if (piers.length && !piers.some((q) => Math.min(Math.hypot(q.at[0] - spot[0], q.at[1] - spot[1]), Math.hypot(q.to[0] - spot[0], q.to[1] - spot[1])) < 40)) faults.push(`${p.name} stands at ${spot.map(Math.round).join(", ")}, where no pier is drawn. The piers begin at ${piers.map((q) => q.at.join(", ")).join("; ")}.`);
    else if (wharf && !plan.byWater(spot, 22)) faults.push(`${p.name} stands inland at ${spot.map(Math.round).join(", ")}, away from any water. Set it at the bank.`);
    else if (!wharf && !box && !AFLOAT.has(p.kind) && plan.wet(spot)) faults.push(`${p.name} stands in the water at ${spot.map(Math.round).join(", ")}. Move it ashore.`);
  }
  // A walk through the streets for each leg, or a row along the water.
  for (const c of geo.connections) {
    const a = at[c.from_id]?.at, b = at[c.to_id]?.at;
    if (!a || !b || c.break || legs[c.id]) continue;
    const by = layout.by?.[c.id] || (WET.has(c.mode) ? "water" : "land"), way = c.mode === "air" ? null : plan.walk(a, b, { by });
    if (c.mode !== "air" && !way) { faults.push(`${known.get(c.from_id).name} to ${known.get(c.to_id).name}: there is no way by ${by}. Open a gate or a bridge.`); continue; }
    if (way) legs[c.id] = { via: way.length > 2 ? way.slice(1, -1) : [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2].map(Math.round)], exact: true };
  }
  // What the plan itself titles is not titled again.
  const own = new Set([...plan.streets, ...plan.water, ...plan.quarters].map((r) => r.id)), features = Object.fromEntries(list(geo.named_features).filter((f) => own.has(f.id)).map((f) => [f.id, false]));
  // By night the title stands on a dark plate, where its pale letters can be read.
  const dark = layout.night && layout.block ? nightPlate(layout.block, sheet, layout.story) : null;
  const built = landSheet(group, sheet, {
    relations: false, ...layout, ...(dark && { block: undefined }), at: { ...layout.at, ...at }, legs, features: { ...features, ...layout.features },
    ground: { ...(spec.land && { coast: spec.land }), ...layout.ground }, scene: [tidy(plan.draw({ night: Boolean(layout.night), budget: spec.budget ?? 180 })), ...list(layout.scene), ...(dark ? [dark.part] : [])],
  });
  if (dark) Object.assign((built.places.titles ||= {}), dark.titles);

  const idOf = (name) => scoped.find((p) => p.name === name)?.id;
  // Streets, waters and quarters are named last, round the names that are fixed already.
  const style = loadStyles().land.parchment, boxes = Object.entries(built.places.titles || {}).flatMap(([name, t]) => labels.bodyOf(labels.setTitle(style, name, [...t.at, t.angle || 0, t.size, t.kind, t.along, t.wrap], 1)));
  for (const [name, s] of Object.entries(built.places.settlements || {})) {
    if (s.minZoom > 1) continue;
    const [x, y] = s.at, [dx, dy] = s.offset || [9, 4], w = labels.typeWidth(name, s.major ? 14.8 : 12.2), left = dx < 0 ? x + dx - w : dx === 0 ? x - w / 2 : x + dx;
    boxes.push([left, y + dy - 10, left + w, y + dy + 4], [x - 6, y - 6, x + 6, y + 6]);
  }
  if (layout.block) boxes.push([layout.block.at[0], layout.block.at[1], layout.block.at[0] + (layout.block.width || 250), layout.block.at[1] + 220]);
  // A name across the dashes of the journey hides both.
  const shy = [];
  if (layout.story) for (const { from, to, via } of built.passages) if (via) [at[idOf(from)]?.at, ...via, at[idOf(to)]?.at].filter(Boolean).forEach(([x, y]) => shy.push([x - 9, y - 9, x + 9, y + 9]));
  const { titles, missing } = plan.titles({ avoid: boxes.map(([a, b, c, d]) => [a - 5, b - 4, c + 5, d + 4]), shy });
  for (const name of missing) faults.push(`${name} finds no room for its name.`);
  built.places.titles ||= {};
  for (const [name, t] of Object.entries(titles)) if (!built.places.titles[name]) built.places.titles[name] = t;

  Object.assign(built.map, { layout: "urban" });
  built.geography.survey = true;
  if (layout.night) built.geography.night = true;
  built.report.faults.push(...faults);
  Object.assign(built.report.numbers, { blocks: plan.blocks.length, bridges: plan.bridges.length, streets: plan.streets.length, walks: Object.keys(legs).length });
  return { ...built, plan };
}

function nightPlate({ at: [x, y], width: w = 250 }, sheet, story) {
  const titles = {}, mid = Math.round(x + w / 2), size = Math.min(34, (w - 40) / (sheet.name.length * 0.8)); let h = 14 + size * 0.92;
  titles[sheet.name] = { at: [mid, Math.round(y + h - size * 0.12)], size, kind: "polity" };
  for (const [text, step, big] of [[sheet.title !== sheet.name && sheet.title, 19, 14], [sheet.author, 17, 12]]) if (text) { h += step; titles[text] = { at: [mid, Math.round(y + h)], size: big, kind: "plain" }; }
  if (!story?.key) return { titles, part: plaque(x, y, w, h + 15, { tint: "#12284a" }) };
  // The journey is named here, beside a piece of its line.
  h += 21;
  const long = labels.typeWidth(story.key, 12.5, true), left = mid - (long + 46) / 2;
  titles[story.key] = { at: [Math.round(left + 46 + long / 2), Math.round(y + h)], size: 12.5, kind: "warning" };
  return { titles, part: group(plaque(x, y, w, h + 15, { tint: "#12284a" }), trail([{ line: [[left, y + h - 4], [left + 38, y + h - 4]], mode: "land" }], story.tint || NIGHT.trail, NIGHT.ground)) };
}

module.exports = { citySheet, writeCity: writeLand };
