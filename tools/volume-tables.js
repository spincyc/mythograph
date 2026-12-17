// Read the research plates as rows: the dates, places, journeys, relations,
// sheet routes and word counts recorded for each work. The site does not draw
// them. Rows keep the evidence countable and give each entry its address.
const { address } = require("../atlas/reader/volume-figure");

const types = { parent: "Parentage", union: "Partners", kin: "Kinship", descent: "Listed descent",
  bond: "Association", contrast: "Comparison", transmission: "Transfer", claim: "Contested" };

const relation = /\b(?:father|fatherhood|mother|parent|son|daughter|brother|sister|sibling|twin|ancestor|spouse|husband|wife)\b/i;
const denied = /reject|fabricat|pose|passes off|cover|purported|propos|presents|requests|reports|addresses|understands|earlier birth/i;
const familial = ({ kind, verb }) => ["parent", "union", "kin", "descent"].includes(kind) ||
  (kind === "claim" && relation.test(verb) && !denied.test(verb));

function tables(aid) {
  const data = {};
  const add = (view, item) => (data[view] ??= []).push(item);
  for (const [meta, label, detail, ref, place, form] of aid.events)
    add("timeline", { meta, label, detail, refs: [ref], place, form });
  for (const [label, meta, detail, ref, lon, lat] of aid.places || []) {
    const pin = aid.locationRefs?.[label];
    add("atlas", { meta, label, detail, refs: pin ? [ref, pin] : [ref], lon, lat });
  }
  for (const [meta, a, b, detail, ref] of aid.routes || [])
    add("routes", { meta, label: a + " → " + b, a, b, detail, refs: [ref] });
  for (const [a, verb, b, detail, ref, kind] of aid.links || [])
    add(familial({ kind, verb }) ? "genealogy" : "network",
      { meta: types[kind], label: a + " · " + verb + " · " + b, a, b, kind, verb, detail, refs: [ref] });
  for (const [sheet, bi, ri, title, label, time, detail, refs, stops, breaks] of aid.paths || [])
    add("paths", { sheet, bi, ri, meta: title + " · " + time, label, detail, refs, stops, breaks });
  // A scene can have a precise position in the telling and no date.
  for (const [date, label, note, refs, event, locator, certainty, track] of aid.chronology || [])
    add("chronology", { meta: date || locator, label, refs, event,
      detail: date ? locator + " · " + note : note, form: certainty, track });
  if (aid.words) {
    const byVerse = new Map();
    for (const [word, hits] of aid.words) for (const [index, cv] of hits) {
      if (!byVerse.has(index)) byVerse.set(index, { index, cv, hits: [] });
      byVerse.get(index).hits.push(word);
    }
    for (const { index, cv, hits } of [...byVerse.values()].sort((a, b) => a.index - b.index))
      add("words", { meta: cv, label: hits.join(" · "), index, refs: [1],
        detail: "Each word is counted once in this verse, including when it recurs." });
  }
  if (aid.frequency) {
    const { unit, counts } = aid.frequency;
    const terms = Object.keys(counts);
    const size = counts[terms[0]].length;
    for (let i = 0; i < size; i++) {
      const detail = terms.map(t => t + " × " + counts[t][i]).join("  ·  ");
      add("words", { meta: unit + " " + (i + 1), label: detail, index: i, refs: [1],
        detail: "Exact occurrences in unit " + (i + 1) + " of " + size + " in this edition. Raw counts depend on section length." });
    }
  }
  for (const rows of Object.values(data)) address(rows);
  return data;
}

module.exports = { tables };
