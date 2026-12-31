// The words of a plate against the words of its sources, for the builders and for the review.
//
// The key. A kind of tie goes by the word
// of the table, by that word with the book's own beside it, or by the word that the sources
// of the group give it in key_labels. Several kinds may share one word only when they are
// in one row here, for a reader who learns "copy" must not meet a vow under it.
"use strict";

const COMMON = new Set("the and for from with into over under after before out off one two its his her their own".split(" "));
const stems = (s) => new Set((String(s).toLowerCase().match(/[\p{L}\d]+/gu) || []).filter((w) => w.length > 2 && !COMMON.has(w)).map((w) => w.slice(0, 5)));
// "Riding" is the word of the table, "ridden", in another form.
const same = (a, b) => { let n = 0; while (n < a.length && a[n] === b[n]) n++; return n >= 3 && n >= Math.max(a.length, b.length) / 2; };
const share = (a, b) => { const other = [...stems(b)]; return [...stems(a)].some((w) => other.some((o) => same(w, o))); };

// Kinds that mean nearly the same. What one word says of them all is true of each.
const ALIKE = [
  ["marriage", "liaison", "recursive-liaison"],
  ["adoptive", "foster"],
  ["parent", "biological"],
  ["ancestor", "kin"],
  ["clone", "reclone"],
  ["creation", "eugenics", "breeding"],
  ["oath", "professed"],
  ["substitution", "doppelganger"],
  ["time-loop", "bootstrap"],
  ["causal", "cause"],
];
const alike = (kinds) => ALIKE.some((row) => kinds.every((k) => row.includes(k)));

/**
 * What is wrong with the labels of a key. labels { kind: word }, used the kinds on the sheet,
 * table(kind) the word of the table, own the key_labels of the group, one kind to a word each.
 * kindOf folds two names of one kind together, as foster and adoptive.
 */
function keyFaults(labels, { used, table, own = [], kindOf = (k) => k }) {
  const rows = Object.entries(labels || {}).filter(([kind]) => used.has(kind)), out = [];
  for (const all of Map.groupBy(rows, ([, word]) => word.trim().toLowerCase()).values()) {
    const kinds = all.map(([k]) => k), word = all[0][1], sorts = new Set(kinds.map(kindOf));
    if (sorts.size > 1 && !alike(kinds)) { out.push(`“${word}” stands for ${kinds.map((k) => `“${k}”`).join(" and ")}, which are not the same tie`); continue; }
    // A word that the group gives to one kind (or to alike kinds) cannot mislead: its sources stand behind it.
    const given = (k) => (sorts.size === 1 || kinds.every((j) => own.some((set) => set?.[j]?.trim().toLowerCase() === word.trim().toLowerCase()))) && own.some((set) => set?.[k]?.trim().toLowerCase() === word.trim().toLowerCase());
    if (kinds.some((k) => given(k) || share(word, `${table(k) || ""} ${k.replaceAll("-", " ")}`))) continue;
    for (const k of kinds) out.push(`“${k}” is called “${word}”, and the table calls it “${table(k) || k}”`);
  }
  // A kind that keeps the word of the table must not find another kind there.
  for (const kind of used) if (!labels?.[kind]) for (const [other, word] of rows) if (kindOf(other) !== kindOf(kind) && table(kind)?.toLowerCase() === word.trim().toLowerCase() && !alike([kind, other])) out.push(`“${word}” stands for “${other}” and “${kind}”, which are not the same tie`);
  return out;
}

// ---- a shorter name ----
const LINK = new Set("the a an and of in on at to by for from with his her its their".split(" ")), DENIES = /\b(?:not?|never|nor|without|nobody|nothing)\b/i;
const inOrder = (s) => String(s ?? "").toLowerCase().replace(/[’']s\b/g, "").match(/[\p{L}\d]+/gu) || [];
/**
 * Whether a short name is the long one with words left out. The words keep their order,
 * for "Damien kills Tarrant" and "Tarrant kills Damien" hold the same ones.
 */
function shortened(short, full) {
  const all = inOrder(full);
  let at = 0, held = 0;
  for (const w of inOrder(short)) {
    const k = all.findIndex((o, i) => i >= at && (o === w || (w.length > 3 && !/\d/.test(w) && same(w, o))));
    if (k < 0) { if (LINK.has(w)) continue; return false; }
    at = k + 1;
    if (!LINK.has(w)) held++;
  }
  // A name without its "not" says the opposite.
  return held > 0 && DENIES.test(full) === DENIES.test(short);
}

// ---- a reason ----
// Words that a reason can be made of without saying anything of the book.
const EMPTY = new Set(`need needs needed necessary require required relevant relevance important interesting useful minor small major main other others here there this that these those sheet plate picture tree timeline board map
  chart diagram page room space place include included show shows shown draw drawn omit omitted left leave leaving out not non too very much many any some all is are was were been being does did done for the and with from but just
  simply only enough really character characters person people event events thing things item items link links they him her them his their who which reason because since would could should good bad fit fits`.split(/\s+/));
/** Whether a reason for leaving something out gives none: under three words, or "not needed here". */
const emptyReason = (why) => typeof why !== "string" || inOrder(why).length < 3 || !inOrder(why).some((w) => w.length > 2 && !EMPTY.has(w));
/** What was left out, gathered by the reason given, so that a judge reads each reason once. */
const byReason = (rows) => [...Map.groupBy(rows, (r) => r.why)].map(([why, all]) => ({ why, n: all.length, of: all.map((r) => r.name || r.id) })).sort((a, b) => b.n - a.n);

// Renderers curl quotes for print. Do not let typography hide a missing or changed date.
const straightQuotes = s => String(s).replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
const sameDate = (a, b) => straightQuotes(a) === straightQuotes(b);

module.exports = { ALIKE, alike, byReason, emptyReason, keyFaults, sameDate, share, shortened, stems };
