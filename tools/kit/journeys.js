// What the sources alone say of who goes where: shared by tools/check-sources.js, which asks whether a
// written exception is needed, and tools/check-journeys.js, which holds the plates to it.
"use strict";
const { coursesIn } = require("./ground");

const NO_ROAD = new Set(["portal", "dream", "starship", "vision"]); // these arrive without going any way
const DOUBTED = new Set(["disputed", "false-belief"]);

const isTimeline = (view) => view.tier === "timeline" || /timeline/.test(view.recommended_form || "");

/** The place and everything it lies in, from the inside out. */
function around(places, id) {
  const out = [];
  while (id && !out.includes(id)) { out.push(id); id = places.get(id)?.within_id; }
  return out;
}

/** Where an event happens: the first place of its scene. */
function mainPlace(g, e) {
  const s = g.byId.scenes.get(e.scene_id);
  return s?.place_id || s?.place_ids?.[0] || e.place_id || e.place_ids?.[0];
}

/** Who is on stage where: entity -> [event]. A milestone is left out, because the scenes it sums up are here themselves. */
function stage(g) {
  const out = new Map();
  for (const e of g.chronology.events) if (!e.covers && !DOUBTED.has(e.certainty)) for (const p of e.people || []) if (p.entity_id && !p.role) (out.get(p.entity_id) || out.set(p.entity_id, []).get(p.entity_id)).push(e);
  return out;
}

/** The events of its own volume that a journey's travellers act in. */
const scenesOf = (g, it, acts) => [...new Set(it.traveler_ids.flatMap((id) => acts.get(id) || []))].filter((e) => (g.byId.scenes.get(e.scene_id)?.work_id || e.work_ids?.[0]) === it.work_id);

/** Connections whose words name a way that no bearing holds a plate to: [{ c, words, ways }] */
function looseCourses(g) {
  const held = new Set((g.geography.bearings || []).filter((b) => b.bearing).flatMap((b) => [`${b.from_id} ${b.to_id}`, `${b.to_id} ${b.from_id}`]));
  return (g.geography.connections || []).filter((c) => !NO_ROAD.has(c.mode) && !held.has(`${c.from_id} ${c.to_id}`)).flatMap((c) => {
    const words = [c.duration_or_distance, c.note].find((t) => coursesIn(t).length);
    return words ? [{ c, words, ways: coursesIn(words) }] : [];
  });
}

/** Milestones, and the places of what they cover that their own scene leaves out: [{ e, where }] */
function lostMilestones(g) {
  const by = new Map(g.chronology.events.map((e) => [e.id, e])), near = (a, b) => around(g.byId.places, a).includes(b) || around(g.byId.places, b).includes(a);
  return g.chronology.events.filter((e) => e.covers?.length).flatMap((e) => {
    const have = g.byId.scenes.get(e.scene_id)?.place_ids || e.place_ids || [];
    const where = [...new Set(e.covers.map((id) => by.get(id)).filter(Boolean).map((x) => mainPlace(g, x)).filter(Boolean))].filter((id) => !have.some((h) => near(h, id)));
    return where.length ? [{ e, where, named: (id) => have.some((h) => near(h, id)) }] : [];
  });
}

module.exports = { around, isTimeline, looseCourses, lostMilestones, mainPlace, scenesOf, stage };
