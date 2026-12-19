// Private, read-only rehearsal. Keep every local reference in its declaring
// file and schema until it resolves, including in the shuffle comparison.
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const read = file => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const json = file => JSON.parse(read(file));
const digest = value => createHash("sha256").update(value).digest("hex");
const types = new Map(require("../data/citations.json").map(row => [row.url, row.type]));

function check(ok, reason) {
  if (!ok) throw new Error(reason);
}

// These IDs identify source records in this import. An identical URL in
// two declarations does not establish independent testimony or identity.
function sourceTable(schema, owner, sources) {
  const base = { "atlas-v1": 0, "wave-41": 1, named: null, frankenstein: 0 }[schema];
  check(base === 0 || base === 1 || base === null, "Unknown reference schema " + schema);
  check(sources && typeof sources === "object" && Array.isArray(sources) === (base !== null),
    "Bad source table " + owner);
  const slots = new Map(), keys = new Map();
  for (const [index, raw] of Object.entries(sources)) {
    const key = base === null ? index : Number(index) + base;
    const record = typeof raw === "string" ? { url: raw } : raw;
    check((record?.url ?? record?.label)?.trim(), "Missing source URL or citation " + owner);
    const id = schema + "/" + owner + "#" + digest(JSON.stringify(record));
    check(!keys.has(id), "Ambiguous source record " + owner);
    keys.set(id, key);
    slots.set(key, { id, url: record.url, role: record.kind || record.type || record.evidence || types.get(record.url) || "untyped",
      label: record.label || record.title || record.citation, sha256: record.sha256 });
  }
  return {
    resolve(refs) {
      return refs.map(key => {
        check(slots.has(key), "Unresolved reference " + owner + "/" + key);
        return slots.get(key);
      });
    },
    emit(records) {
      return records.map(record => {
        check(keys.has(record.id), "Foreign or changed source " + owner);
        return keys.get(record.id);
      });
    },
  };
}

function auditReferences() {
  const counts = {};
  function audit(schema, file, sources, content) {
    const count = counts[schema] ||= { tables: 0, slots: 0, rows: 0, references: 0 };
    const before = sourceTable(schema, file, sources);
    const after = sourceTable(schema, file, [...sources].reverse());
    count.tables++;
    count.slots += sources.length;
    function visit(row) {
      if (!row || typeof row !== "object") return;
      if (Object.hasOwn(row, "refs")) {
        const bound = before.resolve(row.refs);
        const rebound = after.resolve(after.emit(bound));
        check(bound.every((r, i) => r.id === rebound[i].id && r.url === rebound[i].url), "Destination changed " + file);
        count.rows++;
        count.references += bound.length;
      }
      for (const value of Object.values(row)) visit(value);
    }
    visit(content);
  }
  const { discoverMaps } = require("../engine/spec");
  for (const file of discoverMaps()) {
    const sheet = json("data/" + file);
    check(sheet.version === 1, "Unknown atlas schema " + file);
    for (const child of [sheet.geography, ...sheet.books || []]) {
      const name = path.posix.join("data", path.posix.dirname(file), child);
      const document = json(name);
      audit("atlas-v1", name, document.sources || [], document);
    }
  }
  for (const file of json("research/verification-v6/register.json").targets) {
    for (const work of json(file).works || []) {
      audit("wave-41", file + "#" + work.id, work.sources, [work.checks, work.readings]);
    }
  }
  return counts;
}

function review(subject, id, number) {
  const file = "research/verification-v7/" + subject + ".json";
  const row = json(file).reviews.find(r => r.id === id && r.check === number);
  check(row, "Missing decision " + id + "/" + number);
  return { file, ...row };
}

function timeline(id) {
  const file = "data/" + id + "-timeline/geography.json";
  const { sources, events } = json(file);
  const table = sourceTable("atlas-v1", file, sources);
  return key => {
    const event = events.find(e => e.id === key);
    check(event, "Missing event " + key);
    return { ...event, sources: table.resolve(event.refs) };
  };
}

// The collation records shifts per pointer. Never move an entire edition
// by a constant offset or use a digest as a judgment about a narrator.
function rizalPassages(book, collation) {
  const moves = new Map(collation.moves.map(m => [m.pointer, m]));
  const passages = {};
  const sources = Object.fromEntries(Object.entries(book.editions).map(([key, { url, title, sha256 }]) =>
    [key, { url, title, sha256, kind: "text" }]));
  const editions = sourceTable("named", "research/expansion-v4/rizal.json", sources);
  function visit(row, pointer) {
    if (!row || typeof row !== "object") return;
    if (row.lineHash) {
      const [source] = editions.resolve([row.volume]);
      const copy = collation.editions[book.editions[row.volume].pg];
      const move = moves.get(pointer);
      check(copy?.url === source.url && /^[a-f0-9]{64}$/.test(row.lineHash), "Wrong edition " + pointer);
      if (move) {
        check(move.original.every((n, i) => n === row.lines[i] && move.current[i] === n + 2)
          && source.sha256 !== copy.sha256,
          "Relocation mismatch " + pointer);
        moves.delete(pointer);
      } else check(source.sha256 === copy.sha256, "Missing relocation " + pointer);
      passages[pointer] = {
        source, chapter: row.chapter, original: row.lines, lineHash: row.lineHash,
        checked: move?.current || row.lines, checkedSha256: copy.sha256,
      };
    }
    for (const [key, value] of Object.entries(row)) visit(value, pointer + "/" + key);
  }
  visit(book, "");
  check(!moves.size && Object.keys(passages).length === 68, "Incomplete Rizal collation");
  return passages;
}

function excerpt(passage, bytes) {
  const locator = { url: passage.source.url, chapter: passage.chapter, lines: passage.checked };
  if (digest(bytes) !== passage.checkedSha256) return { locator };
  const [first, last] = passage.checked;
  const text = bytes.toString().split(/\r?\n/).slice(first - 1, last).join("\n");
  return digest(text) === passage.lineHash ? { locator, text } : { locator };
}

function pilot() {
  const woolf = timeline("mrs-dalloway");
  const event = timeline("odyssey")("od-agamemnon-murder");
  const rizal = json("research/expansion-v4/rizal.json");
  const familyFile = "research/expansion/frankenstein.json";
  const family = json(familyFile);
  const variant = family.variants.find(v => v.subject === "e");
  const parents = family.genealogy.edges.filter(edge => edge.to === "e" && edge.kind === "parent");
  check(family.sources.every((url, i) => family.citations[i].url === url), "Frankenstein: citation order");
  const familyTable = sourceTable("frankenstein", familyFile, family.citations);
  check(parents.every(edge => edge.refs.includes(variant.refs[0])), "Frankenstein: missing parent reference");
  const kayFile = "research/verification-v6/kayextras.json";
  const essays = json(kayFile).works.find(work => work.id === "essays");
  const catalogue = json(essays.target);
  const listing = catalogue.sources.find(item => item.id === "collection");
  const pillow = json("research/expansion-v7/pillow-book.json");
  const canon = read("data/bible/dra.txt").split("\n");
  const verse = key => canon.find(line => line.startsWith(key + " "));

  return {
    woolf: {
      sequence: ["mdal-1800-suicide", "mdal-six", "mdal-1805-ambulance"].map(woolf),
      passenger: null, review: review("novels", "mrs-dalloway", 4),
    },
    odyssey: {
      event,
      tellings: [
        [1, 407, ["Zeus"]], [3, 1375, ["Nestor"]], [4, 1973, ["Menelaus", "Proteus"]],
        [11, 5124, ["Odysseus", "Agamemnon"]], [24, 10540, ["Agamemnon"]],
      ].map(([book, line, voices]) => ({
        event: event.id, book, line, voices,
        source: event.sources.find(s => s.url.endsWith("#chap" + String(book).padStart(2, "0"))),
      })),
    },
    rizal: {
      passages: rizalPassages(rizal, json("research/verification-v6/collation.json")),
      accounts: rizal.witnesses.find(w => w.id === "swim").accounts,
      unplaced: rizal.unplaced, identity: { ...rizal.identity, discloseAt: "avowal" },
      review: review("traditions", "rizal", 2),
    },
    elizabeth: {
      revised: {
        edition: family.edition, parents: parents.map(edge => family.genealogy.nodes.find(n => n.id === edge.from).name),
        locator: parents[0].locator, source: familyTable.resolve(variant.refs)[0],
      },
      original: { source: variant.alternate, parents: variant.alternateParents },
    },
    osee: {
      key: "HOS 2:22", bundled: verse("HOS 2:22"),
      alternative: { word: "corn", url: "https://www.drbo.org/chapter/33002.htm", record: "docs/normalization.md" },
    },
    aaron: {
      accounts: [verse("DEU 10:6"), verse("DEU 32:50")], site: null,
      review: review("traditions", "bible", 5),
    },
    pillow: {
      printed: pillow.calendar.find(item => item.yearAnchor === "arrival"),
      reconstruction: 999, review: review("traditions", "pillow-book", 3),
    },
    kay: {
      listing, scheduled: "2027-06-22", published: null, contents: null, locator: essays.checks[25].at,
      sources: sourceTable("wave-41", kayFile + "#essays", essays.sources).resolve(essays.checks[25].refs),
      finding: essays.checks[25].finding,
    },
  };
}

// Reveal the cross-volume identification only at the confession. The
// captain's report concerns a past event, and never supplies a new journey.
function rizalScene(rizal, scene) {
  const passage = rizal.passages["/scenes/" + scene];
  const gate = rizal.passages["/scenes/" + rizal.identity.discloseAt];
  check(passage && gate, "Missing disclosure scene");
  const account = rizal.accounts.find(a => a.scene === scene);
  const visible = passage.source.id === gate.source.id && passage.checked[0] >= gate.checked[0];
  return {
    passage, account,
    swimmer: account?.basis === "direct narration" ? account.person : null,
    ...(visible ? { alias: rizal.identity.alias, node: rizal.identity.node } : {}),
  };
}

function validate({ woolf, odyssey, rizal, elizabeth, osee, aaron, pillow, kay }) {
  const [fall, strokes, bell] = woolf.sequence;
  check(fall.readingOrder < strokes.readingOrder && strokes.readingOrder < bell.readingOrder, "Woolf: reversed clock sequence");
  check(woolf.passenger === null && bell.actors.join() === "peter" && bell.certainty === "inferred"
    && woolf.review.decision === "qualify", "Woolf: unsupported passenger");
  check(bell.sources[0]?.url.endsWith("/pg71865-images.html#Page_229") && bell.locator.includes("p. 229"),
    "Woolf: wrong bell passage");

  const { event, tellings } = odyssey;
  check(tellings.map(t => t.book).join() === "1,3,4,11,24" && tellings.every(t => t.event === event.id),
    "Odyssey: lost or duplicated event");
  check(tellings[2].voices.join() === "Menelaus,Proteus" && tellings[3].voices.join() === "Odysseus,Agamemnon",
    "Odyssey: flattened telling");
  check(event.locator.endsWith(tellings.map(t => t.line).join(", ")) && tellings.every(t =>
    t.source?.url.endsWith("1727-h.htm#chap" + String(t.book).padStart(2, "0"))), "Odyssey: wrong book or line");

  const direct = rizalScene(rizal, "swimmer"), reported = rizalScene(rizal, "pursuit");
  check(direct.swimmer === "elias" && reported.swimmer === null && reported.account?.person === "ibarra"
    && reported.account.basis === "captain reporting officer", "Rizal: report mistaken for a swim");
  check(!reported.alias && !rizalScene(rizal, "recognition").alias && rizalScene(rizal, "avowal").alias === "Simoun",
    "Rizal: identity disclosed outside confession");
  check(direct.passage.checked.join() === "18657,18664" && reported.passage.checked.join() === "1202,1224",
    "Rizal: displaced passage");
  check(rizal.unplaced.every(item => item.coordinates === null), "Rizal: unsupported location");

  const { revised, original } = elizabeth;
  check(revised.parents.join() === "Milanese father,German mother" && revised.source.url.endsWith("/84-h.htm#chap01")
    && original.parents.join() === "Alphonse’s sister,Her Italian husband" && original.source.url.endsWith("/41445-h.htm"),
    "Frankenstein: parentage crossed editions");
  check(osee.bundled.startsWith(osee.key + " ") && /\bcore\b/.test(osee.bundled) && osee.alternative.word === "corn",
    "Osee: witnesses conflated");
  check(aaron.site === null && aaron.accounts[0].includes("Mosera") && aaron.accounts[1].includes("mount Her"),
    "Deuteronomy: contested burial site asserted");
  check(pillow.printed.year === 998 && pillow.printed.iso === null && pillow.review.decision === "disputed"
    && pillow.reconstruction === 999, "Pillow Book: reconstruction replaced printed year");
  check(kay.listing.scope === "forthcoming" && kay.listing.isbn13 === "9781834600154"
    && kay.finding.includes("22 June 2027") && kay.scheduled === "2027-06-22"
    && kay.sources[2]?.url === kay.listing.url && kay.published === null && kay.contents === null,
    "Kay: listing cannot establish publication or contents");
}

module.exports = { sourceTable, auditReferences, pilot, validate, excerpt, rizalPassages, rizalScene };

if (require.main === module) {
  const references = auditReferences();
  const cases = pilot();
  validate(cases);
  const report = process.argv.includes("--json") ? cases : Object.keys(cases);
  console.log(JSON.stringify({ references, cases: report }, null, 2));
}
