const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { blank, check, pictureOf, record: put, wordsOf } = require("../tools/check-verdicts");
const { plain } = require("../tools/review/likeness");

const root = path.resolve(__dirname, "..");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));

// The pictures of a sheet as tools/shots.py leaves them, made anew for each round.
function pack(at, sheet, change = files => files) {
  const dir = path.join(at.dataDir, "..", "shots"), files = change([{ file: `${sheet}-relief.png`, kind: "plate" }, ...["desktop", "phone"].map(view => ({ file: `${sheet}-reader-${view}.png`, kind: "reader", view, sheet })), { file: `${sheet}-reader-desktop-1.png`, kind: "reader", view: "desktop", sheet, select: "journey=One" }]);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir);
  for (const f of files) fs.writeFileSync(path.join(dir, f.file), "picture " + f.file);
  fs.writeFileSync(path.join(dir, "pack.json"), JSON.stringify({ sheets: [sheet], files }));
  return path.join(dir, "pack.json");
}
const record = (round, at) => put(round.read === undefined && round.pack === "" ? { ...round, pack: pack(at, round.sheet || "treasure-island") } : round, at);

// A desk with one real sheet on it, and a sound first round.
function desk(t, sheet = "treasure-island") {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "verdicts-")), at = { dataDir: path.join(base, "data"), dir: path.join(base, "verdicts"), alike: { siblings: () => [], held: () => [] } };
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  fs.cpSync(path.join(root, "data", sheet), path.join(at.dataDir, sheet), { recursive: true });
  const edit = (file, change) => { const f = path.join(at.dataDir, sheet, file), v = read(f); change(v); fs.writeFileSync(f, JSON.stringify(v)); };
  const good = { ...blank(sheet, { ...at, maker: "Hand One" }), judge: "Eye One", scores: { composition: 8, craft: 7, legibility: 8, insight: 7 },
    faults: [{ what: "The sea is a little empty.", where: "the south-east", misleads: false }], verdict: "accept", return_to: null };
  const file = path.join(at.dir, sheet + ".json");
  return { at, good, sheet, edit, file, now: () => check(sheet, at), put: change => record({ ...good, ...change }, at) };
}

test("a verdict stands while the picture stands", t => {
  const { edit, now, put, at, sheet } = desk(t);
  assert.equal(now().state, "missing");
  assert.equal(put().state, "accepted");
  fs.writeFileSync(path.join(at.dataDir, sheet, "STAGE"), "wip");
  assert.equal(now().state, "accepted", "publishing a sheet does not change it");
  // A note opens on a click. It needs no new look at the picture, and someone has to read it.
  edit("books/treasure-island.json", b => { b.routes[0].note = "Nothing here is true."; });
  assert.equal(now().state, "reread");
  const short = { ...blank(sheet, { ...at, maker: "Hand One", words: true }), judge: "Eye One", read: "The note of the first journey, held against chapter nine", verdict: "accept" };
  assert.deepEqual([short.scores, short.pack, short.faults], [undefined, undefined, []]);
  assert.throws(() => record({ ...short, read: "all fine" }, at), /which words changed, and what they were held against/);
  assert.throws(() => record({ ...short, judge: "Hand One" }, at), /who made the sheet/);
  assert.equal(record(short, at).state, "accepted");
  assert.equal(now().mean, 7.5, "the scores of the picture stand");
  edit("geography.json", g => { g.engraving.find(row => row.role === "title").x += 6; });
  assert.equal(now().state, "stale");
});

test("whoever knows an accepted sheet may confirm a small mend, and no more than that", t => {
  const { edit, now, put, at, sheet } = desk(t), plate = `${sheet}-relief.png`;
  // A plate of 100 by 100 points, of which the first n are red.
  const shots = (name, n) => {
    const dir = path.join(at.dataDir, "..", name), files = [{ file: plate, kind: "plate", sheet }, ...["desktop", "phone"].map(view => ({ file: `${sheet}-reader-${view}.png`, kind: "reader", view, sheet, select: "place=x" }))];
    fs.mkdirSync(dir, { recursive: true });
    for (const f of files) fs.writeFileSync(path.join(dir, f.file), f.file);
    spawnSync("python3", ["-c", "import sys; from PIL import Image; i=Image.new('RGB',(100,100)); [i.putpixel((k%100,k//100),(255,0,0)) for k in range(int(sys.argv[2]))]; i.save(sys.argv[1])", path.join(dir, plate), String(n)]);
    fs.writeFileSync(path.join(dir, "pack.json"), JSON.stringify({ sheets: [sheet], files }));
    return path.join(dir, "pack.json");
  };
  const move = by => edit("geography.json", g => { g.engraving.find(row => row.role === "title").x += by; });
  const first = shots("first", 0);
  assert.equal(put({ pack: first }).state, "accepted");
  move(6);
  assert.match(now().problems[0], /A small mend needs a short look/);
  const mend = (pack, change) => record({ ...blank(sheet, { ...at, maker: "Hand One", mend: true }), judge: "Eye One", mended: "The harbor stands where the page has it, chapter nine", pack, before: first, verdict: "accept", ...change }, at);
  assert.throws(() => mend(shots("much", 900)), /changed 9\.0 % of the plate/);
  assert.throws(() => mend(shots("small", 120), { mended: "better" }), /what changed in the picture/);
  assert.throws(() => mend(shots("small", 120), { judge: "Hand One" }), /who made the sheet/);
  assert.throws(() => mend(shots("small", 120), { before: shots("other", 40) }), /is not the picture that was judged/);
  assert.equal(mend(shots("small", 120)).state, "accepted");
  assert.equal(now().mean, 7.5, "the scores of the full round stand");
  move(6);
  // The next mend is held against the full round too, not against the mend before.
  assert.throws(() => mend(shots("later", 560)), /changed 5\.6 %/);
});

test("a sheet sent back for its words alone needs its new words read, and no new round", t => {
  const { edit, put, at, sheet } = desk(t), fault = "A card says that the ship is Spanish, which is wrong.";
  const back = { verdict: "return", return_to: "source", faults: [{ what: fault, where: "the card of the harbor", misleads: true }] };
  put(back);
  edit("books/treasure-island.json", b => { b.routes[0].note = "The ship is English."; });
  const short = { ...blank(sheet, { ...at, maker: "Hand One", words: true }), judge: "Eye One", read: "The note of the first journey, held against chapter nine", verdict: "accept" };
  assert.throws(() => record(short, at), /what became of/);
  assert.equal(record({ ...short, answered: [{ fault, now: "It says English now, as page nine does." }] }, at).state, "accepted");
  // A picture that did not pass needs a full round, whatever it was sent back to.
  const other = desk(t);
  other.put({ ...back, scores: { composition: 6, craft: 7, legibility: 8, insight: 7 } });
  other.edit("books/treasure-island.json", b => { b.routes[0].note = "The ship is English."; });
  assert.throws(() => record({ ...short, answered: [{ fault, now: "It says English now, as page nine does." }] }, other.at), /reads only the words/);
});

test("a sheet is judged beside its siblings, and not accepted against them or the book", t => {
  const { at, sheet, put } = desk(t);
  at.alike = { siblings: () => [{ sheet: "stockade", places: 5 }], held: () => [] };
  const asked = blank(sheet, { ...at, maker: "Hand One" }).siblings;
  assert.deepEqual(asked, [{ sheet: "stockade", places: 5, agrees: null, note: "" }]);
  assert.equal(blank(sheet, { ...at, words: true }).siblings, undefined, "a round for words does not look at the picture");
  assert.throws(() => put(), /does not say in siblings whether it agrees with stockade \(5 places on both\)/);
  assert.throws(() => put({ siblings: asked }), /does not say whether the sheet agrees with stockade/);
  const apart = [{ ...asked[0], agrees: false, note: "The spring lies east of the fence here and west of it there." }];
  assert.throws(() => put({ siblings: [{ ...apart[0], note: "" }] }), /not in note what differs/);
  assert.throws(() => put({ siblings: apart }), /although it does not agree with stockade/);
  const good = [{ ...asked[0], agrees: true }];
  at.alike.held = () => [{ kind: "Against the book", text: "the hill is north of the anchorage" }];
  assert.throws(() => put({ siblings: good }), /not yet right against the book and its siblings: Against the book/);
  assert.equal(put({ siblings: apart, verdict: "return", return_to: "draw" }).state, "returned", "a return needs no clean ground");
  at.alike.held = () => [];
  const fresh = desk(t);
  fresh.at.alike = at.alike;
  assert.equal(fresh.put({ siblings: good }).state, "accepted");
});

test("trees and timelines too are known by their pictures", t => {
  for (const [sheet, list] of [["dune-genealogy", "nodes"], ["expanse-timeline", "events"]]) {
    const { edit, at } = desk(t, sheet), first = pictureOf(sheet, at.dataDir);
    edit("geography.json", g => { for (const row of g[list]) row.note = "A corrected note."; });
    assert.equal(pictureOf(sheet, at.dataDir), first, sheet);
    edit("geography.json", g => { const row = g[list][0]; if (list === "events") row.date = "Another day"; else row.name = "Someone else"; });
    assert.notEqual(pictureOf(sheet, at.dataDir), first, sheet);
  }
});

test("a renderer that writes the same picture in other words changes nothing, and one that moves it does", () => {
  const one = '<g class="a" data-id="x"><title>Tip</title><path id="along-Sea" d="M10 20L30.0000001 40"/><circle cx="12.4" r="3" cy="50" fill="#AABBCC"/><use href="#along-Sea"/></g>';
  const same = '<g><path d="M 10,20 L 30 40" id="q7"/><!-- sea --><circle fill="#aabbcc" cx="12.4000001" cy="50" r="3"/><use href="#q7"/></g>';
  assert.equal(plain(one), plain(same));
  for (const [a, b] of [["cy=\"50\"", "cy=\"58\""], ["#AABBCC", "#AABBCD"], ["30.0000001 40", "30.0000001 46"], ["r=\"3\"", "r=\"3.5\""]]) assert.notEqual(plain(one), plain(one.replace(a, b)), a);
});

test("no sheet is accepted below the bar", t => {
  const { put } = desk(t);
  for (const scores of [{ composition: 9, craft: 9, legibility: 6, insight: 9 }, { composition: 7, craft: 7, legibility: 7, insight: 8 }])
    assert.throws(() => put({ scores }), /each must reach 7 and their mean 7\.5/);
  assert.throws(() => put({ faults: [{ what: "Two armies on two scales.", where: "the band", misleads: true }] }), /misleads/);
});

test("every fault says whether it misleads", t => {
  const { put } = desk(t);
  assert.throws(() => put({ faults: [{ what: "The host grows as it dies.", where: "the river" }] }), /misleads true or false/);
  assert.throws(() => put({ faults: [{ what: "The host grows as it dies.", where: "the river", misleads: "a little" }] }), /misleads true or false/);
  // "The tree says he is the son, which is false", with misleads: false, was recorded as an accept.
  assert.throws(() => put({ faults: [{ what: "The tree calls Samiel the son of Eric, which is false.", where: "900, 440", misleads: false }] }), /and that it does not mislead/);
  assert.throws(() => put({ faults: [] }), /names no fault\. No picture is without one/);
  assert.equal(put({}).state, "accepted");
});

test("a round names the pictures that were looked at", t => {
  const { put, at, sheet, edit } = desk(t), without = test => ({ pack: pack(at, sheet, files => files.filter(f => !test(f))) });
  assert.throws(() => put({ pack: "nowhere/pack.json" }), /names no pictures that were looked at/);
  assert.throws(() => put(without(f => f.view === "phone")), /no reader on a phone/);
  assert.throws(() => put(without(f => f.select)), /no reader with something chosen/);
  assert.throws(() => put(without(f => f.kind === "plate")), /no plate/);
  assert.throws(() => put({ pack: pack(at, sheet, files => files.map(f => ({ ...f, problem: "a font did not load" }))) }), /a font did not load/);
  const old = pack(at, sheet), past = new Date(Date.now() - 6e5);
  for (const f of fs.readdirSync(path.dirname(old))) fs.utimesSync(path.join(path.dirname(old), f), past, past);
  edit("geography.json", () => {});
  assert.throws(() => put({ pack: old }), /is older than the sheet/);
  assert.equal(put({}).state, "accepted");
  assert.equal(Object.keys(read(path.join(at.dir, sheet + ".json")).rounds[0].pictures).length, 4);
});

test("no judge waves through what the review says must be fixed", t => {
  const { edit, at, good, sheet } = desk(t);
  edit("places.json", p => {
    p.titles = { ...(p.titles || {}), "The diggers find an empty pit": { at: [700, 500], angle: 0, size: 12, kind: "region" } };
    p.ids["The diggers find an empty pit"] = "jim-hawkins/s1-capt-kidds-anchorage";
  });
  const form = blank(sheet, { ...at, maker: good.maker });
  const round = { ...good, ...form, judge: good.judge, scores: good.scores, faults: good.faults, verdict: "accept", captions: form.captions.map(c => ({ ...c, true: true })) };
  assert.throws(() => record(round, at), /the review says that \d+ things? must be fixed first/);
  assert.equal(record({ ...round, verdict: "return", return_to: "draw" }, at).state, "returned");
});

test("the maker of a sheet does not judge it, under any spelling", t => {
  const { put } = desk(t);
  for (const judge of ["Hand One", "hand-one", " HAND  one. ", "HandOne"]) assert.throws(() => put({ judge }), /who made the sheet/, judge);
  for (const judge of ["the author", "Builder", "me", " ", "the tree builder", "judge 1"]) assert.throws(() => put({ judge }), /names no judge/, judge);
  assert.throws(() => put({ maker: "" }), /names no maker/);
  // "claude" made a sheet and "claude-2" judged it.
  assert.throws(() => put({ judge: "Hand One 2" }), /A number does not make another person/);
  assert.equal(put({ judge: "Hand Two" }).state, "accepted");
});

test("a returned sheet says where to and why, and does not pass", t => {
  const { put, now } = desk(t);
  assert.throws(() => put({ verdict: "return" }), /without saying to which stage/);
  assert.equal(put({ verdict: "return", return_to: "draw" }).state, "returned");
  assert.match(now().problems[0], /returned to draw in round 1/);
});

test("a new round follows the old ones and needs a new judge and a new picture", t => {
  const { at, good, edit, put, sheet } = desk(t);
  put({ verdict: "return", return_to: "draw" });
  assert.throws(() => put({ round: 2, judge: "Eye Two" }), /accepts the very picture that round 1 returned/);
  edit("geography.json", g => { g.engraving.find(row => row.role === "title").x += 9; });
  const next = blank(sheet, at);
  assert.equal(next.round, 2);
  assert.deepEqual(next.answered, [{ fault: "The sea is a little empty.", now: "" }]);
  const two = { ...good, ...next, maker: "Hand One", judge: "Eye Two", scores: good.scores, faults: good.faults, verdict: "accept", answered: [{ fault: "The sea is a little empty.", now: "A ship was drawn there." }] };
  assert.throws(() => record({ ...two, answered: next.answered }, at), /does not say in answered what became of: The sea is a little empty/);
  assert.throws(() => record({ ...two, judge: "eye one" }, at), /same judge as round 1/);
  assert.throws(() => record({ ...two, maker: "Hand Two", judge: "Hand One" }, at), /who made the sheet of an earlier round/);
  assert.throws(() => record({ ...two, picture: good.picture }, at), /another picture|very picture/);
  assert.throws(() => record({ ...two, round: 1 }, at), /stands in place 2/);
  assert.equal(record(two, at).state, "accepted");
});

test("a round that is there cannot be changed, dropped or written by hand", t => {
  const { file, now, put, at, edit, sheet } = desk(t);
  put({ verdict: "return", return_to: "source" });
  const two = { round: 2, judge: "Eye Two", answered: [{ fault: "The sea is a little empty.", now: "It is so in the book." }] };
  // Asking the next judge is no answer to the last one.
  assert.throws(() => put(two), /accepts the very picture that round 1 returned to source/);
  edit("books/treasure-island.json", b => { b.routes[0].note = "A corrected note."; });
  put({ ...two, words: wordsOf(sheet, at.dataDir) });
  const whole = fs.readFileSync(file, "utf8"), rows = fs.readFileSync(path.join(at.dir, "rounds.jsonl"), "utf8");
  const after = change => { const v = JSON.parse(whole); change(v); fs.writeFileSync(file, JSON.stringify(v)); const r = now(); fs.writeFileSync(file, whole); return r; };
  assert.equal(now().state, "accepted");
  assert.match(after(v => { v.rounds[0].faults[0].what = "A small thing."; }).problems[0], /round 1 is not as it was recorded/);
  assert.match(after(v => { v.rounds.pop(); }).problems[0], /keeps 1 round of the 2/);
  assert.match(after(v => { v.rounds.shift(); v.rounds[0].round = 1; }).problems[0], /not as it was recorded/);
  assert.match(after(v => { v.rounds.push({ ...v.rounds[1], round: 3, judge: "Eye Three" }); }).problems[0], /round 3 is not in verdicts\/rounds\.jsonl/);
  fs.rmSync(file);
  assert.match(now().problems[0], /keeps 0 rounds of the 2/);
  fs.writeFileSync(file, whole);
  // With a commit behind it, the ledger cannot be cut either.
  const git = (...args) => assert.equal(spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: at.dir }).status, 0);
  git("init", "-q"); git("add", "."); git("commit", "-qm", "rounds");
  assert.equal(now().state, "accepted");
  fs.writeFileSync(path.join(at.dir, "rounds.jsonl"), rows.split("\n")[0] + "\n");
  assert.match(now().problems[0], /lost 1 round that the last commit had/);
});

test("a record with holes is refused", t => {
  const { put } = desk(t);
  for (const [change, says] of [[{ scores: { craft: 9 } }, /needs scores/], [{ faults: ["dull"] }, /needs faults/], [{ verdict: "fine" }, /accept or return/], [{ mood: 1 }, /unknown field mood/], [{ picture: "" }, /which picture/], [{ sheet: "other" }, /no sheet other/]])
    assert.throws(() => put(change), says);
});

test("nothing examined is no pass when something was named, and is said when nothing was", () => {
  const run = (...args) => spawnSync(process.execPath, ["tools/check-verdicts.js", ...args], { cwd: root, encoding: "utf8" });
  assert.equal(run("no-such-sheet").status, 1);
  assert.equal(run("--group", "no-such-group").status, 1);
  assert.match(run("--picture", "treasure-island").stdout, /^[0-9a-f]{16}\n$/);
  assert.match(run("--blank", "treasure-island", "--maker", "Hand One").stdout, /"round": \d+,[\s\S]*"maker": "Hand One"/);
  const all = run();
  assert.match(all.stdout, /Verdicts: not run\.|\d+ of \d+ active sheets? accepted(?: \(\d+(?: of \d+)? retired verified\))?\./);
});

test("CLI output and --json cleanly separate active and retired (STAGE=off) verdicts", () => {
  const run = (...args) => spawnSync(process.execPath, ["tools/check-verdicts.js", ...args], { cwd: root, encoding: "utf8" });
  const jsonRun = run("--json");
  const parsed = JSON.parse(jsonRun.stdout);
  assert.ok(Array.isArray(parsed.active), "--json returns active array");
  assert.ok(Array.isArray(parsed.retired), "--json returns retired array");
  assert.ok(parsed.active.every(r => r.retired === false), "all active rows have retired: false");
  assert.ok(parsed.retired.every(r => r.retired === true), "all retired rows have retired: true");
  assert.equal(parsed.summary.active_total, parsed.active.length);
  assert.equal(parsed.summary.retired_total, parsed.retired.length);
  assert.equal(parsed.summary.active_accepted, parsed.active.filter(r => r.state === "accepted").length);
  assert.equal(parsed.summary.retired_verified, parsed.retired.filter(r => r.state === "accepted").length);

  // The working catalogue still fails for an edit since judgment or a return.
  const rejected = new Map();
  for (const row of [...parsed.active, ...parsed.retired]) {
    const last = read(path.join(root, "verdicts", row.sheet + ".json")).rounds.at(-1);
    if (!row.retired && last.picture !== pictureOf(row.sheet)) rejected.set(row.sheet, "stale");
    else if (last.verdict === "return") rejected.set(row.sheet, "returned");
    else if (!row.retired && last.words !== wordsOf(row.sheet) &&
             last.words !== wordsOf(row.sheet, undefined, { limits: false })) rejected.set(row.sheet, "reread");
    assert.equal(row.state, rejected.get(row.sheet) || "accepted", row.sheet);
  }
  const expectedStatus = rejected.size ? 1 : 0;
  assert.equal(jsonRun.status, expectedStatus, jsonRun.stderr);
  const cliRun = run();
  assert.equal(cliRun.status, expectedStatus, cliRun.stderr);
  for (const [sheet, state] of rejected) {
    const message = { returned: "was returned to", stale: "looks different", reread: "has other words" }[state];
    assert.ok(cliRun.stdout.includes(sheet + " " + message), sheet);
  }
  if (parsed.retired.length > 0) {
    assert.match(cliRun.stdout, /\[retired\]/, "retired rows are tagged with [retired]");
    assert.match(cliRun.stdout, new RegExp(`${parsed.summary.active_accepted} of ${parsed.summary.active_total} active sheets? accepted \\(${parsed.summary.retired_verified} retired verified\\)\\.`));
  } else {
    assert.match(cliRun.stdout, new RegExp(`${parsed.summary.active_accepted} of ${parsed.summary.active_total} active sheets? accepted\\.`));
  }
});

test("each caption that tells of an event is held against its record", t => {
  const { at, good, edit, sheet } = desk(t, "narnia");
  const bookFile = "books/" + fs.readdirSync(path.join(at.dataDir, sheet, "books")).sort()[0];
  // The words of the caption are in the note, and the note says the opposite.
  edit(bookFile, b => { const r = b.routes[0]; r.stops = r.stops.slice(0, 2); r.visits = [{ id: "hunt/stop-0", place: r.stops[0], label: "Digging", locator: "chapter 6", note: "The diggers find a full pit.", refs: [0] }, { id: "hunt/stop-1", place: r.stops[1], label: "Return", locator: "chapter 7", note: "Lanterns burn low along the eastern ridge.", refs: [0] }]; });
  edit("places.json", p => { p.titles = { ...(p.titles || {}), "The diggers find an empty pit": { at: [700, 500], angle: 0, size: 12, kind: "region" } }; p.ids = { "The diggers find an empty pit": "hunt/stop-0" }; });
  const form = blank(sheet, { ...at, maker: "Hand One" });
  assert.deepEqual(form.captions, [{ text: "The diggers find an empty pit", source: "hunt/stop-0", says: "The diggers find a full pit.", true: null }]);
  const round = { ...good, ...form, judge: "Eye One", scores: good.scores, faults: good.faults, verdict: "accept" }, answer = yes => ({ ...round, captions: [{ ...form.captions[0], true: yes }] });
  assert.throws(() => record({ ...round, captions: undefined }, at), /does not say of each caption whether it is true/);
  assert.throws(() => record(round, at), /does not say whether the caption .* is true/);
  assert.throws(() => record(answer(false), at), /accepts the sheet with the untrue caption/);
  assert.equal(record(answer(true), at).state, "accepted");
});

test("what a sheet says of its limits is read again when it changes", t => {
  const { edit, now, put } = desk(t);
  assert.equal(put().state, "accepted");
  edit("books/treasure-island.json", b => { b.limits = "Nobody measured the island."; });
  assert.equal(now().state, "reread");
});

test("a retired sheet keeps its sealed verdict history without re-compiling withdrawn data", t => {
  const { at, now, put, sheet } = desk(t);
  assert.equal(put().state, "accepted");
  fs.writeFileSync(path.join(at.dataDir, sheet, "STAGE"), "off\n");
  fs.writeFileSync(path.join(at.dataDir, sheet, "map.json"), JSON.stringify({ version: 1, id: sheet, tier: "speculative" }));
  const res = now();
  assert.equal(res.state, "accepted");
  assert.equal(res.retired, true);
});

test("the published catalogue checks the selected impressions and reports every working state", () => {
  const { editions } = require("../tools/site-books").siteBooks();
  const published = spawnSync(process.execPath, ["tools/check-verdicts.js", "--published", "--json"], { cwd: root, encoding: "utf8" });
  const { active, retired } = JSON.parse(published.stdout);
  assert.equal(published.status, 0, published.stderr || JSON.stringify(active.filter(r => r.state !== "accepted")));
  assert.ok([...active, ...retired].every(r => r.state === "accepted"));
  for (const { commit, sheets } of Object.values(editions || {})) {
    for (const sheet of sheets) {
      const found = active.find(r => r.sheet === sheet);
      assert.equal(found.edition, commit);
      assert.equal(found.working, check(sheet).state);
    }
  }
});

test("a reviewed edition needs an immutable revision, the entire book and matching verdicts", () => {
  const { editionOf } = require("../tools/editions");
  const { siteBooks } = require("../tools/site-books");
  const { sheets } = require("../sources/registry.json").groups["solar-cycle"];
  const tree = spawnSync("git", ["rev-parse", "HEAD^{tree}"], { cwd: root, encoding: "utf8" }).stdout.trim();
  assert.throws(() => editionOf("solar-cycle", tree, sheets, assert.fail), /commit in this branch/);
  const site = { version: 1, books: [{ group: "solar-cycle", edition: "main" }] };
  assert.throws(() => siteBooks(site), /full commit ID/);
  assert.throws(() => editionOf("solar-cycle", "15523903e4d7efb97dacfdb6af63db31bed8f174", sheets.slice(1), assert.fail),
    /set of published sheets/);
  assert.throws(() => editionOf("solar-cycle", "f99d639f061aa648870518f9bb06bac38ac8054d", sheets, () => {}),
    /looks different|returned|has other words/);
});

test("a returned drawing cannot be published again by changing its words", () => {
  const { rejects } = require("../tools/check-verdicts");
  const pinned = { picture: "view", words: "earlier" };
  const returned = { verdict: "return", picture: "view", words: "later" };
  for (const return_to of ["draw", "choose"])
    assert.equal(rejects({ ...returned, return_to }, pinned), true);
  assert.equal(rejects({ ...returned, return_to: "source" }, pinned), false);
  assert.equal(rejects({ ...returned, return_to: "source", words: "earlier" }, pinned), true);
});
