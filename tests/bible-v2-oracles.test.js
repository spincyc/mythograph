const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { collection } = require("../tools/bible");

// Use the six dossiers as data only. Their line numbers refer to the source
// file, while the reader's offsets follow Catholic canon order.
const pentateuch = require("../research/bible-v2/pentateuch-exodus.json");
const conquest = require("../research/bible-v2/conquest-judges.json");
const exile = require("../research/bible-v2/exile-maccabees.json");
const genealogy = require("../research/bible-v2/bible-genealogies.json");
const psalms = require("../research/bible-v2/psalms-apocalypse.json");
const episodes = require("../research/bible-v2/bible-new-travels.json");

const { books, travels, entities } = collection();
const byCode = Object.fromEntries(books.map(book => [book.code, book]));
const routes = new Map(travels.map(route => [route.id, route]));
const lines = readFileSync(require.resolve("../data/bible/dra.txt"), "utf8").split("\n");
const addresses = books.flatMap(({ code, chapters }) =>
  chapters.flatMap((chapter, c) => chapter.map((_, v) => `${code} ${c + 1}:${v + 1}`)));

function verse(ref, line) {
  const [, code, c, v] = /^(\w{3}) (\d+):(\d+)$/.exec(ref);
  const text = byCode[code].chapters[c - 1][v - 1];
  assert.ok(text, ref);
  assert.equal(lines[line - 1], ref + " " + text, ref);
  return text;
}

test("Numbers 33 records 42 stations from Ramesses to Moab, including three outside the Exodus track", () => {
  const { stations, verses } = pentateuch;
  const camps = byCode.NUM.journeys.find(([, , stops]) => stops[0][0] === "33:3")[2];
  assert.equal(camps.length, 42);
  assert.equal(stations.length, 42);
  assert.deepEqual(stations.filter(s => !s.live).map(s => s.label), ["Dibongab", "Helmondeblathaim", "mountains of Abarim"]);
  for (const [i, { ref, label, live }] of stations.entries()) {
    // The list pauses for the burial of Egypt's firstborn and later for Aaron and Arad.
    assert.equal(ref, "NUM 33:" + (i === 0 ? 3 : i < 34 ? i + 4 : i + 7));
    const text = verse(ref, verses[ref].line);
    assert.ok(text.includes(label), ref + " / " + label);
    const [cv, name] = camps[i];
    // The book guide uses Aaron's ascent to Hor one verse after the camp at Her.
    if (ref === "NUM 33:37") {
      assert.deepEqual(camps[i], ["33:38", "Hor"]);
      assert.match(verse("NUM 33:38", verses["NUM 33:38"].line), /mount Hor/);
    } else {
      assert.equal("NUM " + cv, ref);
      const place = label.replace(/^(?:against|desert of|mountain|mount|mountains of|plains of) /, "");
      assert.equal(name.replace(/^The /, ""), place, ref);
    }
    if (!live) continue;
    const [offset, , pin, , gap] = routes.get("exodus").stops[live.index];
    assert.equal(`bible.html#${addresses[offset].replace(" ", "/")}/Map/exodus/${live.index}`, live.route, ref);
    assert.equal(pin === null ? null : entities[pin].key, live.site, ref);
    assert.deepEqual(pin === null ? null : entities[pin].at, live.lonLat, ref);
    assert.equal(gap === "gap", live.breakBefore, ref);
  }
});

test("Josue 20 appoints six refuge cities also named in the Levite lots of Josue 21", () => {
  const cities = conquest.leviteLots.flatMap(lot => lot.groups.flatMap(group => group.cities)).filter(c => c.refuge);
  const section = byCode.JOS.sections.find(([cv]) => cv === "20:7");
  assert.equal(section[3], "list");
  assert.equal(cities.length, 6);
  for (const [ref, names] of [
    ["JOS 20:7", ["Cedes", "Sichem", "Hebron"]],
    ["JOS 20:8", ["Bosor", "Ramoth", "Gaulon"]],
  ]) {
    const appointment = verse(ref, conquest.lineByRef[ref]);
    const bank = cities.filter(c => c.refuge === ref);
    assert.deepEqual(bank.map(c => c.label).sort(), [...names].sort(), ref);
    for (const { label, ref: lot } of bank) {
      assert.ok(appointment.includes(label) && section[2].includes(label), label);
      const text = verse(lot, conquest.lineByRef[lot]);
      assert.match(text, /of refuge/);
      assert.ok(text.split("of refuge")[0].includes(label), lot + " / " + label);
    }
  }
});

test("Esther's additions run continuously from 10:4 through 16:24 with the interpretation before the dream", () => {
  const additions = exile.susan.additions;
  const cues = [
    /I remember a dream/, /epistle of Phurim/, /two great dragons/, /Bagatha and Thara/,
    /fourteenth day of the twelfth month Adar/, /Mardochai besought the Lord/, /help me a desolate woman/,
    /golden sceptre/, /thirteenth day of the twelfth month/,
  ];
  assert.deepEqual(additions.map(a => a.refs), [
    "EST 10:4-13", "EST 11:1", "EST 11:2-12", "EST 12:1-6", "EST 13:1-7",
    "EST 13:8-18", "EST 14:1-19", "EST 15:1-19", "EST 16:1-24",
  ].map(span => [span]));
  for (const [i, { refs: [span] }] of additions.entries()) {
    const { firstLine, lastLine } = exile.witnesses[span];
    const [, c, start, end = start] = /^EST (\d+):(\d+)(?:-(\d+))?$/.exec(span);
    assert.equal(lastLine - firstLine, end - start, span);
    assert.ok(byCode.EST.sections.some(([cv]) => cv === c + ":" + start), span);
    const text = [];
    for (let v = Number(start); v <= Number(end); v++) {
      text.push(verse(`EST ${c}:${v}`, firstLine + v - start));
    }
    assert.match(text.join(" "), cues[i], span);
  }
  assert.equal(byCode.EST.chapters.at(-1).length, 24);
});

test("Matthew 1:1–17 descends through Solomon while Luke 3:23–38 ascends through Nathan", () => {
  const nodes = new Map(genealogy.nodes.map(([id, name, ref]) => [id, [name, ref]]));
  for (const [key, code, c, start, end, count, names] of [
    ["m", "MAT", 1, 1, 17, 41, /^(Abraham)|\b(?:begot|born) (\w+)/g],
    ["l", "LUK", 3, 23, 38, 77, /\b(Jesus) himself|\b(?:was|son) of (\w+)/g],
  ]) {
    const { chapters, sections } = byCode[code];
    const kinds = new Map(sections.map(([cv, , , kind]) => [cv, kind]));
    const positions = [];
    let kind;
    for (const [i, text] of chapters[c - 1].entries()) {
      const cv = c + ":" + (i + 1);
      kind = kinds.get(cv) ?? kind;
      assert.equal(kind === "list", i + 1 >= start && i + 1 <= end, code + " " + cv);
      if (kind !== "list") continue;
      const ref = code + " " + cv;
      verse(ref, genealogy.lines[ref]);
      for (const match of text.matchAll(names)) positions.push([match[1] ?? match[2], ref]);
    }
    assert.equal(positions.length, count, code);
    assert.deepEqual(positions, genealogy.reading[key].map(id => nodes.get(id)), code);
  }
  assert.match(byCode.MAT.chapters[0][0], /book of the generation of Jesus Christ/);
  assert.match(byCode.MAT.chapters[0][15], /Jacob begot Joseph the husband of Mary/);
  assert.equal(byCode.MAT.chapters[0][16].match(/fourteen generations/g).length, 3);
  assert.match(byCode.LUK.chapters[2][22], /as it was supposed\) the son of Joseph, who was of Heli/);
});

test("150 Psalm openings distinguish 103 local headings, two acclamations and 43 titles supplied elsewhere", () => {
  const supplements = new Map(psalms.otherOpenings.map(({ id, title }) => [id, title]));
  assert.equal(supplements.size, 43);
  assert.equal(psalms.openings.length, 150);
  const roles = { heading: 0, acclamation: 0, none: 0 };
  for (const [i, { id, refs, firstLine, role, localTitle, names, cues }] of psalms.openings.entries()) {
    const chapter = i + 1;
    assert.equal(id, "psa-" + String(chapter).padStart(3, "0"));
    const start = `PSA ${chapter}:`;
    assert.deepEqual(refs, [50, 51, 53, 59].includes(chapter) ? [start + 1, start + 2] : [start + 1]);
    const text = refs.map((ref, j) => verse(ref, firstLine + j)).join(" ");
    roles[role]++;
    if (role === "none") {
      assert.equal(localTitle, null);
      if (chapter > 2) {
        assert.ok(supplements.has(id), id);
        assert.ok(!text.startsWith(supplements.get(id)), id);
      }
    } else {
      assert.ok(localTitle && text.startsWith(localTitle), id);
      for (const cue of [...names, ...cues]) assert.ok(localTitle.includes(cue), id + " / " + cue);
      if (role === "acclamation") assert.equal(localTitle, "Alleluia.");
    }
  }
  assert.deepEqual(roles, { heading: 103, acclamation: 2, none: 45 });
});

test("eight episode tracks retain all 124 ordered stops, supporting verses, map gaps and stage boundaries", () => {
  assert.deepEqual(episodes.routes.map(r => r.id), [
    "david-pursuit", "mantle-crossings", "jonas-descent", "nehemias-inspection",
    "judas-galaad", "noemi-household", "philip-seven", "peter-coast",
  ]);
  const cited = new Set();
  // Some captions describe a place or outcome established by another verse.
  // Keep the route pinned to its original address and show that context in full.
  const context = {
    "1SA 23:26": "1 Kings 23:27–28",
    "1SA 27:2": "1 Kings 27:3–4",
    "ACT 6:5": "Acts 6:7 and 8:1",
    "ACT 9:39": "Acts 9:36 and 9:38",
  };
  let contextual = 0;
  let count = 0;
  for (const { id, name, title, stops, stages } of episodes.routes) {
    const actual = routes.get(id);
    assert.ok(actual, id);
    assert.deepEqual([actual.name, actual.title], [name, title], id);
    const { stopEvidence } = episodes.comparison.find(row => row.id === id);
    assert.equal(actual.stops.length, stops.length, id);
    assert.equal(stopEvidence.length, stops.length, id);
    for (const [i, [offset, label, pin, ...rest]] of actual.stops.entries()) {
      const ref = addresses[offset];
      const { refs, at } = stopEvidence[i];
      const expected = [...stops[i]];
      if (refs.length > 1) {
        const [code, cv] = refs[1].split(" ");
        const support = context[ref] ?? byCode[code].name + " " + cv;
        expected[3] += " See " + support + ".";
        contextual++;
      }
      assert.deepEqual([ref, label, pin === null ? null : entities[pin].key, ...rest], expected, id + " / " + ref);
      assert.deepEqual(pin === null ? null : entities[pin].at, at, id + " / " + ref);
      assert.equal(ref, refs[0], id);
      for (const citation of refs) {
        const { line, contains } = episodes.verses[citation];
        assert.equal(verse(citation, line), contains, citation);
        cited.add(citation);
      }
      count++;
    }
    assert.deepEqual(actual.sections.map(({ from, label }) => [from + 1, addresses[actual.stops[from][0]], label]), stages, id);
  }
  assert.equal(count, 124);
  assert.equal(contextual, 12);
  assert.match(verse("1SA 23:27", 7834), /messenger came to Saul/);
  assert.match(verse("1SA 27:3", 7930), /David dwelt with Achis at Geth/);
  assert.match(verse("ACT 6:7", 31823), /in Jerusalem/);
  assert.equal(cited.size, 113);
});
