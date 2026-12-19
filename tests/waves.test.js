const assert = require("node:assert/strict");
const { test } = require("node:test");
const path = require("node:path");
const fs = require("node:fs");
const { compile } = require("../tools/data");
const { packets, blocking } = require("../tools/tasks");
const { audit } = require("../tools/depth");
const { merge, main } = require("../tools/merge-patches");

test("group assignments cover the register and all views exactly once", () => {
  const model = compile();
  const depth = audit(model);
  assert.equal(depth.counts.sheets, model.worlds.length);
  assert.equal(depth.counts.pass + depth.counts.P0 + depth.counts.P1 + depth.counts.P2, depth.counts.sheets);
  const jobs = packets(model, [{ sheet: "urth", level: "look", kind: "Small type" }], depth);
  assert.deepEqual(jobs.flatMap(j => j.depth.map(row => row.sheet).filter(Boolean)).sort(),
    depth.sheets.filter(s => s.status !== "pass").map(s => s.sheet).sort());
  assert.equal(jobs.flatMap(j => j.depth.filter(row => row.work)).length, depth.plates.length);
  for (const job of jobs) assert.equal(job.waves.includes("depth"), !!job.depth.length);
  assert.equal(jobs.length, 235);
  assert.equal(jobs.flatMap(j => j.works).length, 694);
  assert.deepEqual(jobs.flatMap(j => j.existing_sheets).sort(), model.worlds.map(w => w.id).sort());
  assert.deepEqual(jobs.filter(j => j.waves.includes(1)).map(j => j.group), ["solar-cycle"]);
  assert.ok(!blocking({ level: "look", kind: "Long caption" }));
  assert.ok(blocking({ level: "look", kind: "Crossing lines" }));
  assert.ok(blocking({ level: "look", kind: "Line through a card" }));
  assert.ok(blocking({ level: "must", kind: "Type over type" }));
  assert.deepEqual(jobs.filter(j => j.waves.includes(2)).map(j => j.group), []);
  const access = fs.readFileSync(path.resolve(__dirname, "../research/volume-review/reading-access.md"), "utf8");
  const deferred = jobs.flatMap(j => j.works.filter(w => w.basis !== "direct").map(w => w.id));
  assert.deepEqual([...access.matchAll(/<a id="([^"]+)"><\/a>/g)].map(m => m[1]).sort(), deferred.sort());
  for (const job of jobs) {
    const unresolved = job.works.filter(w => w.basis !== "direct").map(w => w.id);
    assert.equal(job.waves.includes(3), unresolved.length > 0);
    const partial = job.depth.some(item => item.deficits.some(d => d.startsWith("reading access:")));
    assert.equal(job.research_paths.includes("research/volume-review/reading-access.md"), unresolved.length > 0 || partial);
    assert.ok(!job.assigned_visual_complement.flatMap(a => a.works || []).some(id => unresolved.includes(id)));
    assert.ok(job.research_paths.every(f => fs.existsSync(path.resolve(__dirname, "..", f))));
  }
});

test("new citations, plate sources and work links exclude study guides but admit author posts", () => {
  const root = path.resolve(__dirname, "..");
  const submit = url => merge(root, [{ group: "mahabharata", citations: [{ url, type: "primary", label: "Source" }] }]);
  for (const site of ["www.SuperSummary.com.", "litcharts.com", "www.sparknotes.com", "shmoop.com",
    "gradesaver.com", "en.wikipedia.org", "old.reddit.com", "goodreads.com/book/show", "www.goodreads.com/en/book/show"])
    assert.throws(() => submit("https://" + site + "/example"), /Blocked citation/);
  for (const url of ["https://www.goodreads.com/author_blog_posts/123", "https://notreddit.com/?ref=reddit.com"])
    assert.ok(submit(url).has("data/citations.json"));
  const url = "https://www.litcharts.com/example";
  assert.throws(() => submit("https://example.org/book with notes at " + url), /Blocked citation/);
  assert.throws(() => merge(root, [{ group: "mahabharata", plates: {
    mahabharata: { sources: [["Study guide " + url, "https://example.org/edition"]] },
  } }]), /Blocked citation/);
  assert.throws(() => merge(root, [{ group: "mahabharata", plates: {
    mahabharata: { sources: [["Study guide litcharts.com/lit/example", "https://example.org/edition"]] },
  } }]), /Blocked citation/);
  for (const edits of [{ works: { mahabharata: { field: ["Study", "Notes", url] } } },
    { works: { mahabharata: { field: ["Study", "Guide at litcharts.com/lit/example"] } } },
    { plates: { mahabharata: { sources: [["Notes", url]] } } }])
    assert.throws(() => merge(root, [{ group: "mahabharata", ...edits }]), /Blocked citation/);
});

test("a wave merges companion addresses in stable order and rejects cross-group writes", t => {
  const scratch = path.resolve(__dirname, "../.scratch");
  fs.mkdirSync(scratch, { recursive: true });
  const root = fs.mkdtempSync(path.join(scratch, "merge-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  function write(file, data) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), JSON.stringify(data, null, 2) + "\n");
  }
  write("data/collection.json", { maps: [] });
  write("data/works/index.json", { subjects: [{ file: "shelf.json" }] });
  write("data/works/shelf.json", [{ id: "one", group: "a" }, { id: "two", group: "b", basis: "notice" }]);
  write("data/plates/shelf.json", {});
  const fixture = path.resolve(__dirname, "../data/iran-turan");
  const register = id => write("data/" + id + "/map.json", { ...require(fixture + "/map.json"), id, companion: id });
  for (const id of ["a", "b"]) {
    fs.cpSync(fixture, path.join(root, "data", id), { recursive: true });
    register(id);
  }
  const a = { group: "a", maps: ["a"], works: { one: { sheet: "a", book: "One" } } };
  const b = { group: "b", maps: ["b"], works: { two: {
    marks: [["I", "The gate", "A visitor arrives.", "observed"], ["II", "The door", "The host answers.", "observed"]],
    sheet: "b", book: "Two", basis: "direct", edition: "First edition", question: "Where?", opening: "Here.", field: ["Place", "Book Two"],
  } }, plates: { two: {
    focus: "The visitor", limit: "Opening", sources: [["First edition", "https://example.org/first"]],
    events: [1, 2, 3, 4, 5].map(n => ["Part " + n, "Scene " + n, "Reading", 1]),
  } } };
  const changes = merge(root, [b, a]);
  assert.deepEqual(changes, merge(root, [a, b]));
  assert.deepEqual(JSON.parse(changes.get("data/collection.json").next).maps, ["a/map.json", "b/map.json"]);
  assert.ok(!Object.hasOwn(JSON.parse(changes.get("data/works/shelf.json").next)[1], "basis"));
  assert.throws(() => merge(root, [a, a]), /duplicate/);
  assert.throws(() => merge(root, [{ ...a, maps: ["b"] }]), /does not own/);
  assert.throws(() => merge(root, [{ ...b, plates: {} }]), /Missing research/);
  assert.throws(() => merge(root, [{ ...b, plates: { two: { ...b.plates.two, sources: [] } } }]), /Missing research/);
  assert.throws(() => merge(root, [{ ...b, plates: { two: { ...b.plates.two, sources: [["First edition"]] } } }]), /Missing research/);
  assert.throws(() => merge(root, [{ ...b, works: { two: { ...b.works.two, marks: [] } } }]), /Missing research/);
  assert.throws(() => merge(root, [{ ...b, group: "a" }]), /does not own/);
  assert.throws(() => merge(root, [{ ...a, maps: ["../wrong"] }]), /Invalid sheet/);
  write("data/a/map.json", { id: "a", companion: "a", geography: "geo.json" });
  write("data/a/geo.json", { sources: ["https://old.reddit.com/r/books"] });
  assert.throws(() => merge(root, [a]), /Blocked citation/);
  register("a");
  const geography = require(fixture + "/geography.json");
  write("data/a/geography.json", { ...geography, sources: [geography.sources[0]],
    spec: geography.spec.map(mark => mark.refs ? { ...mark, refs: [0] } : mark) });
  assert.throws(() => merge(root, [a]), /Depth check failed for a .*sources: 1 < 4/);
  // Passing the mark and source counts alone cannot admit an undersized board.
  const spec = geography.spec.slice(0, 60).map(mark => mark.refs ? { ...mark, refs: [0] } : mark);
  const small = { ...geography, sources: geography.sources.slice(0, 4), spec };
  fs.writeFileSync(path.join(root, "data/a/geography.json"), JSON.stringify(small));
  assert.throws(() => merge(root, [a]), /Depth check failed for a — dirBytes: \d+ < historical p25 23148$/);
  write("data/a/geography.json", geography);
  write("patches/a.json", a);
  write("incoming/b.json", b);
  write("patches/notes.txt", "Keep");
  fs.mkdirSync(path.join(root, "tools"));
  const guide = path.join(root, "tools/guide.js");
  fs.writeFileSync(guide, "process.exit(1)");
  assert.throws(() => main(root), /Command failed/);
  assert.ok(fs.existsSync(path.join(root, "patches/a.json")));
  assert.deepEqual(merge(root, [a, b]), changes);
  fs.writeFileSync(guide, "process.exit(0)");
  main(root);
  assert.deepEqual(fs.readdirSync(path.join(root, "patches")), ["notes.txt"]);
  assert.ok(fs.existsSync(path.join(root, "incoming/b.json")));
  main(root, "incoming");
  assert.deepEqual(fs.readdirSync(path.join(root, "incoming")), []);
  assert.equal(merge(root, [a, b]).size, 0);
});

test("a revised locator and compact source row preserve neighbouring guide anchors", () => {
  const file = "data/works/kay.json";
  const original = fs.readFileSync(path.resolve(__dirname, "..", file), "utf8");
  const record = JSON.parse(original).find(w => w.id === "under-heaven");
  const { field, marks } = structuredClone(record);
  marks[0][0] = "I · the first call";
  field[1] = "Author’s preview";
  const changes = merge(path.resolve(__dirname, ".."), [{ group: record.group, works: { [record.id]: { marks, field } } }]);
  const { next } = changes.get(file);
  assert.equal(next.split("\n").length, original.split("\n").length);
  assert.deepEqual(JSON.parse(next).find(w => w.id === record.id), { ...record, field, marks });

  const reordered = [marks[1], marks[0], ...marks.slice(2), ["Afterword", "Source", "A final detail", "reported"]];
  const expanded = merge(path.resolve(__dirname, ".."), [{ group: record.group, works: { [record.id]: { marks: reordered } } }]);
  const text = expanded.get(file).next;
  assert.equal(text.split("\n").length, original.split("\n").length + 1);
  assert.deepEqual(JSON.parse(text).find(w => w.id === record.id).marks, reordered);
});
