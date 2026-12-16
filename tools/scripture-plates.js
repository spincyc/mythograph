// The structure of a passage, a proposed identification and an exact
// concordance hit are three different claims. Give them separate witnesses.
const { expect } = require("../engine/validation");
const report = require("../research/volume-review/scripture.json");
const terms = require("../data/bible/threads.json");
const descent = require("../research/bible-v2/bible-genealogies.json");

// The local graph joins endpoints on their displayed names. A shared spelling
// is not an identity. Keep the guide's collective names intact and qualify
// individual occurrences using the passage, before reversing any edges.
const namesAt = {
  "GEN 46:17": { Sara: "Sara of Aser’s house" },
  "2SA 1:26": { Jonathan: "Jonathan son of Saul" },
  "2SA 4:4": { Jonathan: "Jonathan son of Saul" },
  "2SA 15:36": { Jonathan: "Jonathan son of Abiathar" },
  "2SA 21:21": { Jonathan: "Jonathan son of Samae" },
  "2KI 13:10": { Joachaz: "Joachaz of Israel" },
  "1CH 7:16": { Maacha: "Maacha · 7:16" },
  "1CH 8:29": { Maacha: "Maacha · 8:29" },
  "1CH 8:34": { Jonathan: "Jonathan son of Saul" },
  "1CH 20:7": { Jonathan: "Jonathan son of Samaa" },
  "1CH 27:32": { Jonathan: "Jonathan the counsellor" },
  "2CH 18:23": { Sedecias: "Sedecias son of Chanaana" },
  "2CH 19:2": { Jehu: "Jehu son of Hanani" },
  "2CH 21:17": { Joachaz: "Joachaz · 21:17" },
  "2CH 22:7": { Jehu: "Jehu of Namsi’s house" },
  "2CH 28:12": { Sellum: "Sellum · 28:12" },
  "2CH 29:1": { Ezechias: "Ezechias of Juda" },
  "2CH 32:33": { Ezechias: "Ezechias of Juda" },
  "2CH 34:22": { Sellum: "Sellum son of Thecuath" },
  "2CH 36:1": { Joachaz: "Joachaz · 36:1" },
  "NEH 8:17": { Josue: "Josue son of Nun" },
  "NEH 12:10": { Josue: "Josue son of Josedec" }, // 12:26
  "NEH 12:11": { Jonathan: "Jonathan son of Joiada" },
  "NEH 12:24": { Josue: "Josue son of Cedmihel" },
  "NEH 12:34": { Jonathan: "Jonathan son of Semeia" },
  "BAR 1:1": { Sedecias: "Sedecias in Baruch’s line", Helcias: "Helcias in Baruch’s line" },
  "BAR 1:7": { Helcias: "Helcias in Joakim’s line" },
  "BAR 1:8": { Sedecias: "Sedecias of Juda" },
  "1MA 1:1": { Alexander: "Alexander of Macedon" },
  "1MA 1:19": { Antiochus: "Antiochus the Illustrious", Ptolemee: "Ptolemee of Egypt" },
  "1MA 2:1": { John: "John son of Simeon" },
  "1MA 2:2": { John: "John son of Mathathias" },
  "1MA 4:30": { Jonathan: "Jonathan son of Saul" },
  "1MA 6:14": { Antiochus: "Antiochus the Illustrious" },
  "1MA 9:38": { John: "John son of Mathathias" },
  "1MA 11:12": { Ptolemee: "Ptolemee of Egypt" },
  "1MA 11:27": { Demetrius: "Demetrius the younger" },
  "1MA 11:32": { Demetrius: "Demetrius the younger" },
  "1MA 13:54": { John: "John son of Simon" },
  "1MA 14:2": { Demetrius: "Demetrius the younger" },
  "1MA 14:38": { Demetrius: "Demetrius the younger" },
  "1MA 16:24": { John: "John son of Simon" },
  "2MA 14:17": { Simon: "Simon · 14:17" },
  "MAT 27:56": { Mary: "Mary · 27:56" },
  "MAR 15:40": { Mary: "Mary · 15:40" },
  "LUK 8:2": { Mary: "Mary · 8:2" },
  "LUK 10:39": { Mary: "Mary · 10:39" },
  "JOH 4:5": { Joseph: "Joseph son of Jacob" },
  "JOH 6:72": { Simon: "Simon · 6:72" },
  "JOH 21:15": { John: "John · 21:15" },
  "ACT 1:13": { James: "James · 1:13" },
  "ACT 1:23": { Joseph: "Joseph Barsabas" },
};

// Only match complete predicates. A reference to somebody else's child, a
// title or a metaphor cannot establish family membership between endpoints.
function relationKind(ref, verb) {
  if (/^is (the )?(father|mother) of$/.test(verb)
      || /^(are parents of|names (her|his) son|names his daughters|is mother to|bears a (son|daughter) called|is succeeded by his son)$/.test(verb))
    return "parent";
  if (verb === "bears" && ["GEN 16:15", "EXO 2:22", "MAT 1:3"].includes(ref)) return "parent";
  // ISA 66 and REV 12 also use "gives birth to" for quite different scenes.
  if (ref === "LUK 2:7" && verb === "gives birth to") return "parent";
  if (/^is (named (here )?|listed )as (mother|father) of$/.test(verb)
      || verb === "is grandmother of" || (ref === "2CH 11:20" && verb === "bears")) return "descent";
  if (/^(is|was) (the )?(husband|wife) of$/.test(verb)
      || /^(marries|is married to|is given in marriage to|is espoused to|takes as (his )?wife|names his wife)$/.test(verb))
    return "union";
  if (/^is (the |the elder |elder |foster |called )?(brother|sister) (of|to)$/.test(verb)
      || /^is (the )?\w+-in-law (to|of)$/.test(verb)
      || /^is (a |the |called the |called |first )?(uncle|nephew|cousin|kinsman) (of|to)$/.test(verb)
      || /^(are (elder )?(brothers|sisters) of|sibling of|is kin to|shares a mother with|succeeds his brother)$/.test(verb)
      || /^(raises as her son|acts as foster father to|counts as sons|is presumed father of|is called mother of)$/.test(verb)
      || (ref === "JOH 6:42" && verb === "is called son of")) return "kin";
  if (ref === "1MA 10:1" && verb === "claims descent from") return "claim";
  return "bond";
}

function guideLink(code, [cv, a, verb, b, note]) {
  const ref = code + " " + cv;
  const from = namesAt[ref]?.[a] || a, to = namesAt[ref]?.[b] || b;
  if (ref === "2CH 22:7") note += " 2KI 9:2 names Josaphat between Namsi and Jehu.";
  const detail = ref + " · " + note;
  const wording = a + " " + verb + " " + b + ". " + detail;
  // Preserve the attributed relationship without asserting an immediate
  // generation. Compare EZR 5:1 with ZEC 1:1 and 2CH 22:7 with 2KI 9:2.
  if (verb === "is grandson of") return [to, "grandparent of", from, wording, 1, "descent"];
  if (/^(descends? from|is (listed as (a )?(daughter|son)|called the son) of)$/.test(verb)
      || (ref === "DAN 5:2" && verb === "is called son of"))
    return [to, "named in the ancestry of", from, wording, 1, "descent"];
  if (ref === "GEN 10:15" && verb === "is firstborn of")
    return [to, "lists as firstborn", from, wording, 1, "descent"];
  if (/^is (the |a |eldest |the sixth |the youngest surviving )?(son|daughter|firstborn) of$/.test(verb)
      || verb === "are sons of" || verb === "succeeds his father")
    return [to, "parent of", from, wording, 1, "parent"];
  if (verb === "is father of" && (/^RUT 4:/.test(ref) || /^GEN (5|11):/.test(ref) || ref === "MAT 1:6"))
    return [from, "begot", to, detail + " " + descent.schema.relations.begot, 1, "descent"];
  if (/^GEN (10|46):/.test(ref) && /^is (the )?father of$/.test(verb))
    return [from, "lists", to, detail + " " + descent.schema.relations.lists, 1, "descent"];
  return [from, verb, to, detail, 1, relationKind(ref, verb)];
}

function generations() {
  const ids = new Map(descent.nodes.map(([id, name, ref]) => [id, { name, ref }]));
  const repeats = Object.groupBy(descent.nodes, ([id, name]) => id.split("-")[0] + "/" + name);
  function label(id) {
    const { name, ref } = ids.get(id);
    const prefix = id.split("-")[0];
    const view = descent.schema.viewsById[prefix];
    const alternatives = repeats[prefix + "/" + name];
    const qualifier = alternatives.length === 1 ? "" : " · " + ref + " №" + (alternatives.findIndex(r => r[0] === id) + 1);
    return name + " · " + view + qualifier;
  }
  const groups = {};
  for (const [a, b, kind, refs, evidence] of descent.edges) {
    const code = refs[0].split(" ")[0];
    const [verb, type] = {
      "husband-of": ["husband of", "union"], "sibling-of": ["sibling of", "kin"],
      "father-of": ["father of", "parent"], "mother-of": ["mother of", "parent"],
      son: ["son named", "parent"], daughter: ["daughter named", "parent"],
      "reckons-as-son": ["reckons as son", "kin"], "supposed-father": ["supposed father", "kin"],
      "divine-origin": ["origin of", "kin"], of: ["Luke’s line", "descent"],
      lists: ["lists", "descent"], begot: ["begot", "descent"],
      "origin-candidate": ["possible antecedent", "claim"],
    }[kind];
    let note = descent.schema.relations[kind] || "This link follows the wording in the cited passage.";
    // Preserve Matthew's sequence without inserting names from the parallel register.
    if (a === "m-20" && b === "m-21")
      note = "Matthew moves from Joram to Ozias. Compare 1CH 3:11–12, which includes Ochozias, Joas and Amasias.";
    if (a === "m-27" && b === "m-28")
      note = "Matthew moves from Josias to Jechonias. Compare 1CH 3:15–16, which names Joakim between them.";
    (groups[code] ??= []).push([label(a), verb, label(b),
      refs.join(", ") + " · " + (evidence === "primary" ? "" : "Inferred. ") + note, 1, type]);
  }
  return groups;
}

function scripturePlates() {
  const { books, entities, comparisons } = require("./bible").collection();
  const families = generations();
  const verses = books.flatMap(b => b.chapters.flatMap((ch, i) => ch.map((_, j) =>
    b.code + " " + (i + 1) + ":" + (j + 1))));
  const byRef = new Set(verses);
  const plates = {};
  for (const b of books) {
    const { code, chapters, stations, start } = b;
    const text = chapters.flat();
    const audit = report.books[code];
    expect(audit.chapters === chapters.length && audit.matches === text.length && !audit.differences.length,
      code, "edition differs from chapter collation");
    const lookup = new Map(terms[code].map(t => [t.toLowerCase(), []]));
    for (const [i, line] of text.entries()) {
      for (const token of new Set(line.toLowerCase().match(/[\p{L}]+/gu))) lookup.get(token)?.push(i);
    }
    const end = start + text.length;
    const chapterStarts = [];
    const words = terms[code].map(term => {
      const hits = lookup.get(term.toLowerCase());
      expect(hits.length, code, "absent term " + term);
      return [term, hits.map(i => [i, verses[start + i].split(" ")[1]])];
    });
    let offset = 0;
    for (const chapter of chapters) {
      chapterStarts.push(offset);
      offset += chapter.length;
    }
    const events = b.sections.map(([cv, name, note, form]) => [code + " " + cv, name, note, 1, "", form]);
    const links = b.relations.map(row => guideLink(code, row));
    for (const edge of families[code] || []) {
      for (const ref of edge[3].split(" · ")[0].split(", ")) expect(byRef.has(ref), code, "unknown descent verse " + ref);
      links.push(edge);
    }
    for (const [title, note, refs] of comparisons) {
      const inside = refs.find(r => r >= start && r < end);
      if (inside === undefined) continue;
      const others = refs.filter(r => r !== inside);
      links.push([verses[inside], title, verses[others[0]], note + " · " + refs.map(r => verses[r]).join(", "), 1, "contrast"]);
    }

    // Different placements under the same caption stay separate. A missing
    // coordinate is a gap, including between two otherwise located visits.
    const places = [], routes = [], locationRefs = {}, labels = new Map(), ids = new Map();
    for (const [j, [traveler, note, stops]] of b.journeys.entries()) {
      let prior;
      for (const [i, [cv, name]] of stops.entries()) {
        const entity = entities[stations[j][i]];
        const identity = name + "/" + (entity?.key || "unplaced");
        if (!ids.has(identity)) {
          const suffix = labels.get(name) || 0;
          const label = name + (suffix ? " · " + cv + " (" + (suffix + 1) + ")" : "");
          ids.set(identity, label);
          labels.set(name, suffix + 1);
          // Cite the passage and the location separately. A point may stand
          // for a wider area or a differently named site (ACT 27:5).
          const pin = entity && name !== entity.name ? " The map uses " + entity.name + " as a reference point." : "";
          if (entity) locationRefs[label] = 2;
          places.push([label, entity ? "Proposed site" : "Unplaced",
            code + " " + cv + " · " + traveler + " · " + note + pin, 1, ...(entity?.at || [])]);
        }
        const label = ids.get(identity);
        if (prior) routes.push([traveler, prior.name, label, code + " " + prior.cv + " → " + cv + " · " + note, 1]);
        prior = { name: label, cv };
      }
    }
    plates[code] = {
      focus: b.basis, limit: b.uncertainty,
      sources: [
        ["Douay-Rheims 1899 · " + b.name, "https://ebible.org/engDRA/" + b.web + (code === "PSA" ? "001" : "01") + ".htm"],
        ["OpenBible.info via STEPBible · approximate sites · CC BY 4.0", "https://www.openbible.info/geo/"],
        ["STEPBible.org · Tyndale House, Cambridge · CC BY 4.0",
          "https://github.com/STEPBible/STEPBible-Data/tree/5de0a47f35f0fc13dfe1430d104e5db8a4285f9c/Proper%20Nouns"],
      ],
      events, places, locationRefs, routes, links, words, chapterStarts, verseCount: text.length,
    };
  }
  return plates;
}

module.exports = { scripturePlates };
