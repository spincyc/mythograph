const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");
const { example, storage, progress, fixtures, progressCases } = require("../research/ux-v2/tours-and-bookmarks.json");
const { tours } = require("../data/tours.json");
const {
  KEY, LIMIT_BYTES, validateRecord, serializeRecord, previewImport, load, save,
  isVisibleUnderProgress: visible, revealOnce, serializeCamera, restoreCamera,
} = require("../atlas/reader/progress");

function memory() {
  return {
    text: null,
    getItem(key) { assert.equal(key, storage.key); return this.text; },
    setItem(key, value) { assert.equal(key, storage.key); this.text = value; },
  };
}

test("no implicit DOM, location or storage access, all facts visible until opt-in", () => {
  const context = {};
  for (const key of ["document", "location", "localStorage"]) {
    Object.defineProperty(context, key, { get() { assert.fail(key); } });
  }
  vm.runInNewContext(readFileSync(require.resolve("../atlas/reader/progress"), "utf8"), context);
  assert.equal(context.MythographProgress.isVisibleUnderProgress(null), true);
  assert.equal(visible(null, {}), true);
  assert.equal(visible(null, { enabled: false }), true);
  for (const p of progressCases) {
    assert.deepEqual(fixtures.filter(f => visible(f.requires, p)).map(f => f.id), p.allowed, p.id);
  }
  for (const { stops } of tours) for (const { id, readingThreshold } of stops) {
    const policy = { enabled: true, completed: { ...readingThreshold } };
    assert.ok(visible(readingThreshold, policy), id);
    for (const axis in readingThreshold) {
      policy.completed[axis]--;
      assert.equal(visible(readingThreshold, policy), false, id);
      policy.completed[axis]++;
    }
  }
});

test("all axes required, missing boundaries count as zero, unreviewed or malformed facts stay hidden", () => {
  const both = { odyssey: 5, "engDRA.ACT": 27 };
  const p = { enabled: true, completed: { odyssey: 6 } };
  assert.equal(visible(both, p), false);
  assert.ok(visible(both, { enabled: true, completed: both }));
  for (const bad of [undefined, null, {}, [], 0, { odyssey: 0 }, { odyssey: -1 }, { odyssey: 4.5 },
    { odyssey: "5" }, { odyssey: NaN }, { constructor: 1 }, Object.create({ odyssey: 1 })]) {
    assert.equal(visible(bad, p), false);
  }
  for (const n of [false, Infinity, "6", 5.1, 2 ** 53]) {
    assert.equal(visible({ odyssey: 5 }, { enabled: true, completed: { odyssey: n } }), false);
  }
});

test("one reveal applies only to its reviewed card and cannot pass through storage or export", () => {
  const requires = fixtures[0].requires;
  const record = structuredClone(example);
  record.policy = { enabled: true, completed: {} };
  const grant = revealOnce("r01", requires);
  assert.equal(JSON.stringify({ grant }), "{}");
  assert.equal(grant("r01", requires), true);
  assert.equal(grant("r01", requires), false);
  assert.equal(revealOnce("r01", requires)("r01", { ...requires }), false);
  const expired = revealOnce("r01", requires);
  expired();
  assert.equal(expired("r01", requires), false);
  const leave = revealOnce("r01", requires);
  assert.equal(leave("r02", requires), false);
  assert.equal(leave("r01", requires), false);
  assert.throws(() => revealOnce("r01", {}));
  assert.equal(visible(requires, record.policy), false);
  const db = memory();
  save(db, record);
  assert.equal(visible(requires, load(db).policy), false);
  record.policy.reveal = true;
  assert.throws(() => serializeRecord(record), /policy/);
  assert.throws(() => previewImport(JSON.stringify(record)), /policy/);
});

test("all five view types round-trip paused, retaining stage zero, cleared stage, era and whole-route sentinel", () => {
  assert.equal(KEY, storage.key);
  assert.equal(LIMIT_BYTES, storage.limitBytes);
  assert.deepEqual(previewImport(JSON.stringify(example), { tours }), { record: example, removed: [], unavailable: false });
  const r = structuredClone(example);
  const { r01, r03, r04, r05 } = r.snapshots;
  r01.playhead.value = 0;
  Object.assign(r03.playhead, { projection: "linear", revision: r.revision, norm: 0 });
  r04.eraIndex = 0;
  r05.visit.stopIndex = -1;
  delete r05.visit.placeKey;
  delete r05.visit.occurrence;
  r05.followCam = false;
  r05.camera.mode = "fit";
  for (const stage of [r01.playhead, null]) {
    r01.playhead = stage;
    assert.deepEqual(JSON.parse(serializeRecord(r)), r);
  }
});

test("strict version, snapshot and policy validation on load, save and preview", () => {
  for (const [path, value] of [
    ...[null, "1", 0, 1.2, 2, true, [1]].map(v => ["version", v]),
    ["profile", ""], ["revision", "abcdef"], ["tour", "#t01?enabled=1"], ["cursor", "../r01"],
    ["sequence", -1], ["sequence", 0.1], ["sequence", 2 ** 53], ["url", "?progress=1"],
    ["policy.enabled", "false"], ["policy.completed.odyssey", -1], ["policy.completed.odyssey", 25],
    ["policy.completed", []], ["policy.readAhead", true], ["snapshots", []],
    ["snapshots.r01.playhead.kind", "tick"], ["snapshots.r01.playhead.value", -1],
    ["snapshots.r01.camera.center", [0]], ["snapshots.r01.camera.zoom", 500],
    ["snapshots.r03.playing", true], ["snapshots.r03.playhead.id", ""], ["snapshots.r03.playhead.norm", 0.4],
    ["snapshots.r04.depth", 5], ["snapshots.r04.eraIndex", -1], ["snapshots.r04.camera.mode", "follow"],
    ["snapshots.r05.visit.routeIndex", -1], ["snapshots.r05.visit.stopIndex", -2], ["snapshots.r05.visit.occurrence", 3],
    ["snapshots.r05.visit.book", "../book.json"], ["snapshots.r05.visit.placeKey", "<b>place</b>"],
    ["snapshots.r05.followCam", false], ["snapshots.r06.book", "bad"], ["snapshots.r06.cv", "27:0"],
    ["snapshots.r06.code", "ACT"], ["snapshots.r06.mode", "html"],
  ]) {
    const record = structuredClone(example);
    const keys = path.split("."), field = keys.pop();
    keys.reduce((obj, key) => obj[key], record)[field] = value;
    const db = memory();
    db.text = JSON.stringify(record);
    assert.throws(() => load(db, progress.axes), TypeError, path);
    assert.throws(() => save(memory(), record, progress.axes), TypeError, path);
    assert.throws(() => previewImport(db.text, { limits: progress.axes }), TypeError, path);
  }
  const json = JSON.stringify(example);
  assert.throws(() => previewImport(json.replace('"version":1', '"version":2,"version":1')), /duplicate/);
  assert.throws(() => previewImport(json.replace('"enabled":', '"en\\u0061bled":true,"enabled":')), /duplicate/);
  for (const text of ["", "{", "[]", "null", " ".repeat(LIMIT_BYTES + 1), JSON.stringify(example).replace(
    '"snapshots":{', '"snapshots":{"__proto__":{},')]) assert.throws(() => previewImport(text));
});

test("preview reports withdrawn stops and stale semantic references without changing storage or moving the cursor", () => {
  const db = memory();
  const r = structuredClone(example);
  r.snapshots.r01.lens = "all";
  r.snapshots.r03.sheet = "aeneid";
  r.snapshots.r99 = r.snapshots.r04;
  r.snapshots.r06.cv = "27:45";
  r.cursor = "r99";
  const text = JSON.stringify(r);
  const preview = previewImport(text, {
    tours, resolves: (step, view) => step === "r01" ? view.lens === fixtures[0].lens : view.cv !== "27:45",
  });
  assert.deepEqual(preview.removed, ["r01", "r03", "r06", "r99"]);
  assert.deepEqual(Object.keys(preview.record.snapshots), ["r04", "r05"]);
  assert.equal(preview.unavailable, true);
  assert.equal(preview.record.cursor, "r99");
  assert.deepEqual(preview.record.policy, r.policy);
  assert.equal(load(db), null);
});

test("pruning counts exact UTF-8 bytes and preserves the active snapshot, policy and unsaved draft", () => {
  const r = structuredClone(example);
  r.snapshots.r05.visit.placeKey = "海".repeat(400);
  const room = LIMIT_BYTES - Buffer.byteLength(JSON.stringify(r));
  r.snapshots.r05.visit.placeKey += "a".repeat(room);
  assert.equal(Buffer.byteLength(serializeRecord(r)), LIMIT_BYTES);
  const before = structuredClone(r);
  r.snapshots.r05.visit.placeKey += "X";
  const pruned = JSON.parse(serializeRecord(r));
  assert.deepEqual(Object.keys(pruned.snapshots), ["r01", "r04", "r05", "r06"]);
  assert.deepEqual(pruned.policy, r.policy);
  assert.deepEqual(r.snapshots.r03, before.snapshots.r03);
  const db = memory();
  const saved = save(db, r);
  assert.deepEqual(load(db), saved);
  assert.ok(Buffer.byteLength(db.text) <= LIMIT_BYTES);
  saved.cursor = "r05";
  saved.snapshots.r05.visit.placeKey = "海".repeat(23000);
  const old = db.text;
  assert.throws(() => save(db, saved), /64 KiB/);
  assert.equal(db.text, old);
});

test("a stale writer, corrupted record or storage failure leaves the last stored value alone", () => {
  const db = memory();
  const committed = save(db, example);
  assert.equal(committed.sequence, example.sequence + 1);
  const old = db.text;
  for (const patch of [{ profile: "other" }, { revision: "0".repeat(40) }, { sequence: example.sequence }]) {
    assert.throws(() => save(db, { ...committed, ...patch }), /conflict/);
    assert.equal(db.text, old);
  }
  db.setItem = () => { throw new Error("quota"); };
  assert.throws(() => save(db, committed), /quota/);
  assert.equal(db.text, old);
  db.text = "{";
  assert.throws(() => save(db, committed), SyntaxError);
  db.getItem = () => { throw new Error("denied"); };
  assert.throws(() => load(db), /denied/);
  assert.throws(() => save(db, committed), /denied/);
  assert.throws(() => validateRecord({ ...example, version: 2 }));
});

const view = { frame: [50, 20, 1400, 960], frameId: "coast", center: [680, 410], fitted: 0.5 };
test("camera stores only frame-relative centre and zoom, restoring against the new unobscured viewport", () => {
  const transform = { translation: [280, -330], scale: 1 };
  const camera = serializeCamera({ ...view, ...transform });
  assert.deepEqual(camera, { mode: "relative", center: [0.25, 0.75], zoom: 2, frameId: "coast" });
  assert.deepEqual(restoreCamera(camera, view), transform);
  const rotated = { ...view, frame: [10, 5, 400, 800], fitted: 0.25, center: [180, 360] };
  const next = restoreCamera(camera, rotated);
  assert.deepEqual(next, { scale: 0.5, translation: [125, 57.5] });
  assert.deepEqual(serializeCamera({ ...rotated, ...next }), camera);
  assert.deepEqual(restoreCamera(camera, { ...view, frameId: "other" }), { mode: "fit" });
  for (const mode of ["fit", "follow"]) assert.deepEqual(restoreCamera({ mode }), { mode });
});

test("camera rejects nonfinite values, zero dimensions and zoom outside inclusive limits", () => {
  const input = { ...view, translation: [0, 0], scale: 1 };
  for (const zoom of [0.6, 44]) assert.equal(serializeCamera({ ...input, scale: view.fitted * zoom }).zoom, zoom);
  for (const patch of [{ fitted: 0 }, { fitted: Infinity }, { frame: [1, 0, 0, 10] }, { frame: [0, 1, 2, -1] },
    { scale: NaN }, { scale: 0 }, { center: [Infinity, 1] }, { translation: [0, "1"] }]) {
    assert.throws(() => serializeCamera({ ...input, ...patch }), TypeError);
  }
  for (const zoom of [0.59, 44.001, "1", Infinity, NaN]) {
    assert.throws(() => restoreCamera({ ...serializeCamera(input), zoom }, view), TypeError);
  }
});
