// The parts a timeline is made of, worked out from the source layer.
// tools/kit/sheets/timeline.js puts them together into a whole sheet.
"use strict";

const PALETTE = ["#8c3b2e", "#2c688a", "#9c6a22", "#2a7556", "#6b4c7a", "#7b5836", "#4a5d78", "#a04a62"];
const list = (v) => (Array.isArray(v) ? v : []);
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && !(Array.isArray(v) && !v.length)));

// The sources say what a thing is in the words of the books. The reader knows
// fewer kinds, so each word is read as the nearest of those.
const TRACK_KIND = { cosmic: "realm", planet: "world", people: "faction", person: "personal" };
const SPAN_KIND = { apprenticeship: "lifespan", "writing-frame": "era", settlement: "location", journey: "voyage", siege: "war" };
// The sources also tell of echoes, callbacks, promises and scenes that answer an earlier one. A
// chart has one sign for them all.
const LINK_KIND = {
  ...Object.fromEntries(["echo", "callback", "reveal", "payoff", "promise", "prophecy"].map((kind) => [kind, "foreshadow"])),
  synchrony: "convergence",
};
// What an event may be is a list of its own, with the sign that a chart draws for each.
const EVENT_SIGN = Object.fromEntries(Object.entries(require("./event-kinds.json").kinds).flatMap(([kind, { sign, also }]) => [kind, ...also].map((word) => [word, sign])));
const CERTAINTY = { relative: "inferred", inferred: "inferred", disputed: "disputed" };

// A lifeline runs through the moments a person lived. To be talked about, or to
// tell the story later, is not to be there. No role means the person is there, and a
// role that says otherwise counts for more than a bare list of ids.
const HERE = new Set(["present"]);
function presentAt(record) {
  const people = list(record.people).map((p) => (typeof p === "string" ? { entity_id: p } : p));
  const of = (p) => p.entity_id ?? p.id, there = (p) => !p.role || HERE.has(p.role), away = new Set(people.filter((p) => !there(p)).map(of));
  for (const p of people) if (there(p)) away.delete(of(p));
  return [...new Set([...list(record.entity_ids).filter((id) => !away.has(id)), ...people.filter(there).map(of)].filter(Boolean))];
}

const roman = (n) => [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce(([s, left], [v, c]) => [s + c.repeat(Math.floor(left / v)), left % v], ["", n])[0];

// The volume each era tells, when that is clear: most of its events cite it, and
// no other era claims it. This gives a story-ordered chart its reading numbers.
function readingNumbers(group, eras, events) {
  const works = group.manifest.volumes, taken = new Map(), out = new Map();
  for (const era of eras) {
    const own = events.filter((e) => e.era_id === era.id), votes = new Map();
    for (const e of own) for (const id of list(e.work_ids)) votes.set(id, (votes.get(id) || 0) + 1);
    const [top, second] = [...votes].sort((a, b) => b[1] - a[1]);
    if (!top || top[1] * 2 <= own.length || second?.[1] === top[1]) continue;
    const work = works.find((w) => w.work_id === top[0]);
    if (taken.has(work.work_id)) out.delete(taken.get(work.work_id));
    else out.set(era.id, roman(work.order));
    taken.set(work.work_id, era.id);
  }
  return out;
}

/**
 * Threads and knots for the convergence form.
 * threads: [{ id, label?, entities?, region, weight?, color?, ends? }]. A thread
 * follows one or more entities (by default the one it is named after). An event
 * where two or more threads are present is a knot. One where a single thread is
 * present is a numbered mark on it.
 */
function convergence(group, eras, events, layout) {
  const first = eras[0];
  const threads = layout.threads.map((th) => {
    const ids = th.entities || [th.id];
    for (const id of ids) if (!group.byId.entities.has(id)) throw new Error(`thread "${th.id}": there is no entity "${id}" in the sources`);
    return { ...th, ids, label: th.label || group.byId.entities.get(ids[0]).name, at: events.filter((e) => presentAt(e).some((id) => ids.includes(id))) };
  });
  for (const th of threads) if (!th.at.length) throw new Error(`thread "${th.id}" (${th.label}) is present at none of the events on the sheet`);
  const eraOf = (e) => eras.find((r) => r.id === e.era_id);
  const ribbons = threads.map((th) => {
    const times = th.at.map((e) => e.t), from = eraOf(th.at.reduce((m, e) => (e.t < m.t ? e : m)));
    return clean({
      id: th.id, label: th.label, region: th.region, color: th.color, weight: th.weight, note: th.note,
      tStart: th.from ?? (from === first ? undefined : Math.min(...times)),
      tEnd: th.ends ? Math.max(...times) : th.to, endKind: th.ends,
    });
  });
  const held = new Set(layout.knots || events.filter((e) => threads.filter((th) => th.at.includes(e)).length > 1).map((e) => e.id));
  const sessions = events.filter((e) => held.has(e.id)).map((e) => {
    const [t0, t1] = layout.lasts?.[e.id] || [e.t, e.t_end ?? e.t];
    return { id: "s-" + e.id, name: e.name, t0, t1, eventId: e.id, members: threads.filter((th) => th.at.includes(e)).map((th) => th.id), books: e.books };
  });
  for (const s of sessions) if (s.members.length < 2) throw new Error(`"${s.name}" is listed as a knot, but fewer than two threads are present at it`);
  return { ribbons, sessions, threads };
}

module.exports = { PALETTE, TRACK_KIND, SPAN_KIND, LINK_KIND, EVENT_SIGN, CERTAINTY, presentAt, readingNumbers, convergence, roman, list, clean };
