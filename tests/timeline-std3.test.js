// Standard 3 timelines: a name in the wrong era is a false statement, so the
// layout is read back here with the true widths of the fonts.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const layout = require("../atlas/render/timeline-layout");
const timeline = require("../atlas/render/timeline");
const { compile } = require("../tools/data");
const { renderThumbSVG } = require("../tools/build");
const { typeWidth } = require("../tools/type");
const { loadSourceGroup } = require("../tools/kit/source");
const { presentAt } = require("../tools/kit/timeline");
const { timelineSheet, writeTimeline, misplaced } = require("../tools/kit/sheets/timeline");

const read = (id) => JSON.parse(fs.readFileSync(path.join(__dirname, `../data/${id}/geography.json`), "utf8"));
const lay = (geo) => layout.prepare({ ...geo, standard: 3 });
const solar = read("solar-cycle-timeline"), coldfire = read("coldfire-timeline");

// Every word on the plate at rest, with the box it really takes.
function words(geom) {
  return geom.engraving.filter((it) => it.text !== undefined && !((it.minZoom ?? 1) > 1)).map((it) => {
    const w = typeWidth(it.text, it.size, Boolean(it.italic), it.tracking || 0), x = it.anchor === "start" ? it.x : it.anchor === "end" ? it.x - w : it.x - w / 2;
    return { ...it, box: [x, it.y - it.size * 0.62, x + w, it.y + it.size * 0.1] };
  });
}
function hits(pts, [x0, y0, x1, y1]) {
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2) || 1;
    for (let k = 0; k <= steps; k++) {
      const x = a[0] + ((b[0] - a[0]) * k) / steps, y = a[1] + ((b[1] - a[1]) * k) / steps;
      if (x > x0 && x < x1 && y > y0 && y < y1) return true;
    }
  }
  return false;
}
function audit(geom, name) {
  const all = words(geom);
  for (const it of all) {
    assert.ok(it.size >= layout.REST_TYPE, `${name}: "${it.text}" is set at ${it.size}`);
    assert.ok(it.box[0] > 13 && it.box[2] < 1387 && it.box[3] < 947, `${name}: "${it.text}" runs off the plate`);
  }
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const [a, b] = [all[i].box, all[j].box];
    assert.ok(!(a[0] < b[2] - 1 && a[2] > b[0] + 1 && a[1] < b[3] - 1 && a[3] > b[1] + 1), `${name}: "${all[i].text}" and "${all[j].text}" overlap`);
  }
  // A number in a ring stands on its own thread by design; every other word is clear of every line.
  const lines = [...geom.links.filter((l) => l.d).map((l) => [`the link from ${l.from} to ${l.to}`, l.pts]), ...geom.ribbons.map((r) => [`the thread of ${r.label}`, r.pts])];
  for (const it of all) if (!/^\d+$/.test(it.text)) for (const [line, pts] of lines) assert.ok(!hits(pts, it.box), `${name}: ${line} strikes "${it.text}"`);
}

test("every name stands in its own era and band, in the type the standard asks for", () => {
  for (const [name, geo] of [["solar", solar], ["coldfire", coldfire]]) {
    const geom = lay(geo);
    assert.deepEqual(misplaced(geom), [], name);
    audit(geom, name);
    for (const ev of geom.events) if (ev.major && !ev._clusterNo) assert.ok(ev._fontSize >= layout.MAJOR_TYPE, ev.name);
    assert.deepEqual(geom.links.filter((l) => l._unlabelled).map((l) => l.label), [], `${name}: links without their words`);
  }
});

test("the Flood is named in the era of the Flood", () => {
  // The review found this name 307 units from its mark, inside Severian's Exile.
  const geom = lay(solar), flood = geom.eventById.get("sc-ushas-flood"), era = geom.eras.find((e) => e.id === "epoch-ushas"), box = flood._labelBox;
  assert.ok(box[0] >= era.xLeft && box[2] <= era.xRight, `${box} is outside ${era.xLeft} to ${era.xRight}`);
  assert.ok(Math.hypot(Math.max(box[0] - flood.at[0], 0, flood.at[0] - box[2]), Math.max(box[1] - flood.at[1], 0, flood.at[1] - box[3])) < 16, "the name is beside its mark");
  flood._labelBox = [394, 470, 500, 506];
  assert.match(misplaced(geom)[0], /"Bringing of New Sun and Flood" stands outside its era/);
});

test("an event dated outside its era is refused, not drawn in another", () => {
  const events = coldfire.events.map((e, i) => (i === 3 ? { ...e, t: 480 } : e));
  assert.throws(() => lay({ ...coldfire, events }), /is dated t=480, outside its era/);
});

test("a crowded run becomes a numbered mark whose line names every event", () => {
  const events = Array.from({ length: 50 }, (_, i) => ({ id: "e" + i, name: `A small matter on the long road, number ${i + 1}`, t: 50 + i * 0.02, track: "a", date: `Day ${i + 1}`, kind: "milestone" }));
  const geom = lay({ archetype: "chronicle", eras: [{ id: "one", label: "One", t0: 0, t1: 101 }, { id: "two", label: "Two", t0: 101, t1: 120 }], tracks: [{ id: "a", label: "A" }], events: [...events, { id: "z", name: "The end", t: 110, track: "a", kind: "death", major: true }] });
  assert.ok(geom.clusters.length > 0);
  audit(geom, "crowded");
  assert.deepEqual(misplaced(geom), []);
  const shown = words(geom).map((w) => w.text).join(" ");
  for (const c of geom.clusters) {
    assert.ok(c.eventIds.length > 1);
    assert.ok(words(geom).filter((w) => w.layer === "events" && w.text === String(c.n)).length === 2, `number ${c.n} stands at its mark and at its line`);
    for (const id of c.eventIds) assert.ok(c.words.includes(geom.eventById.get(id).name) && geom.eventById.get(id)._clusterNo === c.n);
  }
  for (const e of geom.events) assert.ok(shown.replace(/ ·/g, "").includes(e.name.split(" ").at(-1)), e.name);
});

test("the key lists what is drawn and nothing else", () => {
  const { dir, group } = sources(), tale = timelineSheet(group, "tale-timeline").geography;
  for (const geo of [solar, coldfire, tale]) {
    const geom = lay(geo), said = geom.key.flatMap((k) => k.kinds);
    const resting = geom.events.filter((e) => e._clusterNo === undefined && !e._lodDetail);
    const drawn = new Set([
      ...resting.map((e) => "event:" + e.kind),
      ...(resting.some((e) => e.major && (e.kind || "milestone") === "milestone") ? ["event:major"] : []),
      ...(resting.some((e) => e.tAlt !== undefined) ? ["event:contested"] : []),
      ...geom.links.filter((l) => l.d).map((l) => "link:" + l.kind),
      ...(geom.links.some((l) => l.d && l.certainty === "disputed") ? ["link:disputed"] : []),
      ...(geom.spans.length ? ["span"] : []),
      ...(geom.clusters.length ? ["cluster"] : []),
      ...(geom.lodEvents?.length ? ["lod:rug"] : []),
      ...(geo.axis?.measures ? ["ruler"] : []),
    ]);
    assert.deepEqual([...said].sort(), [...drawn].sort());
    assert.equal(new Set(geom.key.map((k) => k.label)).size, geom.key.length, "no two entries say the same");
  }
  // A painted timeline has no bands and no signs, and so nothing to explain.
  const { dir: wdir, build } = walk();
  const painted = build().geography;
  assert.ok(painted.path);
  assert.deepEqual(lay(painted).key, []);
  fs.rmSync(wdir, { recursive: true });
  fs.rmSync(dir, { recursive: true });
});

test("bands are uneven, exist only where something happens, and links leave by the empty side", () => {
  const geom = lay(solar);
  const ship = geom.tracks.find((t) => t.id === "tzadkiel-ushas");
  assert.deepEqual(ship._cells.map((c) => geom.eras[c.era].id), ["epoch-ushas"]);
  const heights = geom.tracks.flatMap((t) => t._cells.map((c) => Math.round(c.box[3] - c.box[1])));
  assert.ok(Math.max(...heights) > 2 * Math.min(...heights));
  for (const l of geom.links.filter((k) => k.d)) for (const ev of [l.fromEv, l.toEv]) {
    if (!ev._free) continue;
    const end = ev === l.fromEv ? l.pts[0] : l.pts.at(-1);
    assert.equal(end[0] < ev.at[0] ? "left" : "right", ev._free, `${l.from} to ${l.to} at ${ev.id}`);
  }
  for (const s of geom.spans) assert.ok(s.x1 - s.x0 >= 8, `${s.label} has a length`);
});

// ── The convergence form ──
function series({ threads = 16, volumes = 10 } = {}) {
  const at = (v, u) => v * 100 + u * 100;
  const names = "Isaude Teck Ombry Sarn Yeva Orrin Lune Marrow Hesper Cairn Ouse Weir Toll Ember Salt Reed".split(" ");
  const ribbons = Array.from({ length: threads }, (_, i) => ({ id: "t" + i, label: i % 4 ? names[i] : `The ${names[i]} Host`, region: "r" + (i % 4), ...(i % 4 ? {} : { weight: 5 }), ...(i === 5 ? { tEnd: at(volumes - 3, 0.7), endKind: "death" } : {}), ...(i === 7 ? { tStart: at(2, 0.1) } : {}) }));
  const events = [], sessions = [];
  for (let v = 0; v < volumes; v++) {
    const members = ribbons.filter((r, i) => (v === volumes - 1 ? i !== 5 : (i * 7 + v * 5) % 3 === 0) && at(v, 0.55) >= (r.tStart ?? 0) && at(v, 0.55) <= (r.tEnd ?? 1e9)).map((r) => r.id);
    events.push({ id: "k" + v, name: `The Battle of ${names[v]}`, t: at(v, 0.55), date: `Year ${v + 1}`, kind: "battle", major: true });
    sessions.push({ id: "s" + v, t0: at(v, v === 4 ? 0.4 : 0.52), t1: at(v, v === 4 ? 0.7 : 0.58), eventId: "k" + v, members });
    events.push({ id: "n" + v, name: `${names[v + 1]} speaks`, t: at(v, 0.15), ...(v === 3 ? { tAlt: at(v, 0.9) } : {}), kind: "milestone", actors: ["t" + ((v * 3) % threads)] });
  }
  return { archetype: "braid", eras: Array.from({ length: volumes }, (_, v) => ({ id: "v" + v, label: `Volume of ${names[v]}`, shortLabel: ["II", "I", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][v], dates: `Year ${v + 1}`, t0: at(v, 0), t1: at(v + 1, 0) })), regions: [0, 1, 2, 3].map((r) => ({ id: "r" + r, label: "Region " + names[r] })), ribbons, sessions, events };
}

test("twelve to sixteen threads meet in one knot for each of ten volumes", () => {
  for (const threads of [12, 16]) {
    const geo = series({ threads }), geom = lay(geo), name = `${threads} threads`;
    audit(geom, name);
    assert.deepEqual(misplaced(geom), [], name);
    assert.equal(geom.ribbons.filter((r) => r.d).length, threads);
    const gap = [];
    for (const s of geom.sessions) {
      assert.equal(s._beads.length, s.members.length, s.id);
      const ys = s._beads.map((b) => b[1]);
      for (let i = 1; i < ys.length; i++) gap.push(ys[i] - ys[i - 1]);
      // Whoever is not in the knot passes outside it.
      for (const r of geom.ribbons) if (!s.members.includes(r.id)) assert.ok(!hits(r.pts, [s._box[0], s._box[1] + 1, s._box[2], s._box[3] - 1]), `${r.label} runs through a knot it is not in`);
    }
    assert.ok(Math.max(...gap) < 12, "a knot is drawn tight");
    for (const r of geom.ribbons) assert.ok(words(geom).some((w) => w.of?.[1]?.id === r.id && w.of[0] === "ribbon"), `${r.label} is named`);
    const wide = geom.sessions.map((s) => s._box[2] - s._box[0]);
    assert.equal(wide.indexOf(Math.max(...wide)), 4, "the longest battle has the longest knot");
    const contested = geom.eventById.get("n3");
    assert.ok(contested._ghostX > contested.at[0], "a contested date is a pair of marks");
    const said = geom.key.map((k) => k.id);
    for (const id of ["knot", "duration", "cluster", "event:contested", "end", "order", "weight"]) assert.ok(said.includes(id), id);
  }
});

test("a thread is not tied into a knot after its end", () => {
  const geo = series();
  geo.sessions.at(-1).members.push("t5");
  assert.throws(() => lay(geo), /"Orrin" is tied into "The Battle of Cairn"/);
});

test("both forms come out the same every time, and both painters read one list", () => {
  for (const geo of [solar, series()]) {
    const a = lay(geo), b = lay(geo);
    assert.equal(JSON.stringify(a.engraving.map(({ of, ...i }) => i)), JSON.stringify(b.engraving.map(({ of, ...i }) => i)));
  }
  const geom = lay(solar), said = [];
  const ctx = new Proxy({}, { get: (t, k) => t[k] ?? (k === "fillText" ? (s) => said.push(s) : () => {}), set: (t, k, v) => ((t[k] = v), true), has: () => true });
  const style = { paper: "#fff", pen: "#000", trim: "#333", accent: "#a00", axis: "#000", grid: "#999", loop: "#a00", jump: "#00a", worldHop: "#a0a", retrograde: "#a50", layers: {}, font: { face: "x", weight: 600 } };
  timeline.paintEngraved(ctx, style, geom, { name: "Title", geography: solar }, { zoomRatio: 1 }, (d) => d);
  assert.deepEqual(said.sort(), ["Title", geom.calendar, ...words(geom).map((w) => w.text)].sort());
});

test("a sheet without the standard is drawn as before", () => {
  for (const geo of [solar, coldfire, read("outer-dark-timeline")]) {
    const { standard, ...plain } = geo;
    assert.equal(layout.prepare(plain).engraving, undefined);
  }
});

// ── From the sources ──
const draft = (dir, built) => { const say = console.error; console.error = () => {}; try { return writeTimeline(dir, built, { draft: true }); } finally { console.error = say; } };
function sources(change = () => {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "timeline-std3-")), at = path.join(dir, "tale");
  const refs = ["a-1"], base = { locator: "Ch. 1", refs, certainty: "canonical" };
  const docs = {
    manifest: { version: 2, group: "tale", volumes: [{ work_id: "a", title: "First", order: 1, units: [{ unit: "1", label: "Ch. 1", cite_id: "a-1" }] }, { work_id: "b", title: "Second", order: 2, units: [{ unit: "1", label: "Ch. 1", cite_id: "b-1" }] }], sheets: ["tale-timeline"] },
    citations: { sources: { "a-1": "Nobody, First, Ch. 1", "b-1": "Nobody, Second, Ch. 1" } },
    entities: { entities: ["ann", "bea", "cy"].map((id) => ({ id, name: id[0].toUpperCase() + id.slice(1) })) },
    geography: { places: [{ id: "inn", name: "The Inn" }] }, itineraries: { itineraries: [] }, scenes: { scenes: [] }, structures: {},
    chronology: {
      version: 2, refs, calendar_basis: "Made up.", uncertainty_note: "None.",
      eras: [{ id: "early", label: "Early days", t0: 0, t1: 10 }, { id: "late", label: "Late days", t0: 10, t1: 20 }], tracks: [{ id: "road", label: "The road", kind: "world" }], spans: [{ id: "walk", label: "The long walk", track_id: "road", t0: 2, t1: 9, kind: "journey", note: "On foot." }],
      events: [
        { id: "meet", name: "They meet", t: 3, era_id: "early", track_id: "road", kind: "convergence", major: true, work_ids: ["b"], note: "At the inn.", ...base, people: [{ entity_id: "ann", role: "present" }, { entity_id: "bea" }, { entity_id: "cy", role: "subject" }] },
        { id: "tale", name: "Bea tells of it", t: 14, era_id: "late", track_id: "road", kind: "revelation", work_ids: ["a"], note: "By the fire.", ...base, people: [{ entity_id: "bea", role: "present" }, { entity_id: "cy", role: "present" }, { entity_id: "ann", role: "subject" }] },
      ],
      links: [{ id: "l1", from_id: "meet", to_id: "tale", kind: "causal", label: "Remembered", note: "It is told.", work_ids: ["a"], ...base }],
    },
  };
  const sheet = { version: 2, sheet_id: "tale-timeline", group: "tale", title: "A Tale", name: "The Walk", author: "Nobody", category: "Fantasy", note: "Made up.", subtitle: "Two days", recommended_form: "timeline:chronicle", scope: { era_ids: ["early", "late"], event_ids: ["meet", "tale"] },
    actors: ["ann", "bea", "cy"].map((id) => ({ id: id + "-key", entity_id: id, label: id })), books: [{ work_id: "a" }, { work_id: "b" }], tours: [{ work_id: "a", name: "The walk", note: "Two stops.", stops: ["meet", "tale"].map((id) => ({ id: "s/" + id, event_id: id, label: id, note: "Stop at " + id, locator: "Ch. 1", refs })) }] };
  change(docs, sheet);
  fs.mkdirSync(path.join(at, "sheets"), { recursive: true });
  for (const [name, doc] of Object.entries(docs)) fs.writeFileSync(path.join(at, name + ".json"), JSON.stringify(doc));
  fs.writeFileSync(path.join(at, "sheets/tale-timeline.json"), JSON.stringify(sheet));
  return { dir, group: loadSourceGroup("tale", { sourcesDir: dir }) };
}

test("a lifeline runs only through the moments a person was present", () => {
  assert.deepEqual(presentAt({ people: ["ann", { entity_id: "bea", role: "present" }, { id: "cy" }, { entity_id: "dan", role: "subject" }, { entity_id: "eve", role: "teller" }, { entity_id: "fay", role: "descendant" }] }), ["ann", "bea", "cy"]);
  const { group } = sources(), { geography } = timelineSheet(group, "tale-timeline");
  assert.deepEqual(geography.events.map((e) => e.actors), [["ann-key", "bea-key"], ["bea-key", "cy-key"]]);
});

test("timelineSheet writes a sheet the compiler takes and the plate budget allows", () => {
  const { dir, group } = sources();
  const built = timelineSheet(group, "tale-timeline", { lead: ["l1"], breaks: ["early"] });
  // The writer once let through what the review sends back.
  assert.throws(() => writeTimeline(path.join(dir, "refused"), { ...built, geography: { ...built.geography, keyLabels: { causal: "Murdered by" } } }), /tale-timeline was not written:[\s\S]*Key in words of its own/);
  assert.ok(!fs.existsSync(path.join(dir, "refused")));
  const spec = draft(path.join(dir, "out"), built), { worlds } = compile({ spec });
  assert.equal(worlds[0].geography.standard, 3);
  assert.equal(worlds[0].geography.links[0].major, true);
  const svg = renderThumbSVG(worlds[0]);
  for (const text of ["They meet", "Bea tells of it", "The long walk", "Remembered", "THE ROAD"]) assert.ok(svg.includes(text), text);
  assert.ok(Buffer.byteLength(svg) < 96 * 1024);
  assert.throws(() => timelineSheet(group, "tale-timeline", { lead: ["nothing"] }), /lead link "nothing" is not on the sheet/);
  fs.rmSync(dir, { recursive: true });
});

test("the braid form follows the threads it is given and numbers the volumes by reading order", () => {
  const { dir, group } = sources();
  const built = timelineSheet(group, "tale-timeline", { form: "braid", regions: [{ id: "folk", label: "The folk" }], threads: ["ann", "bea", "cy"].map((id) => ({ id, region: "folk" })), lasts: { meet: [2, 5] } });
  assert.deepEqual(built.geography.sessions.map((s) => s.members), [["ann", "bea"], ["bea", "cy"]]);
  assert.deepEqual(built.geography.eras.map((e) => e.shortLabel), ["II", "I"]);
  assert.deepEqual([built.geography.sessions[0].t0, built.geography.sessions[0].t1], [2, 5]);
  const { worlds } = compile({ spec: draft(path.join(dir, "out"), built) });
  assert.equal(misplaced(layout.prepare(worlds[0].geography)).length, 0);
  assert.throws(() => timelineSheet(group, "tale-timeline", { form: "braid", threads: [{ id: "zed", region: "folk" }] }), /there is no entity "zed"/);
  fs.rmSync(dir, { recursive: true });
});

test("a role at an event decides who was there, whatever a bare list of ids says", () => {
  // A man who tells of a battle fifty years on was once drawn in it.
  const people = [{ entity_id: "hero" }, { entity_id: "bard", role: "teller" }, { entity_id: "heir", role: "descendant" }, { entity_id: "king", role: "subject" }, { entity_id: "squire", role: "present" }];
  assert.deepEqual(presentAt({ people }), ["hero", "squire"]);
  assert.deepEqual(presentAt({ entity_ids: ["bard", "hero", "witness"], people }), ["hero", "witness", "squire"]);
  assert.deepEqual(presentAt({ people: [{ entity_id: "bard", role: "teller" }, { entity_id: "bard", role: "present" }] }), ["bard"], "someone may tell a tale and be in it");
  // On a built sheet no lifeline and no list of actors holds a teller or a subject.
  const group = loadSourceGroup("pirate-freedom"), built = timelineSheet(group, "pirate-freedom-timeline"), who = new Map(group.sheets["pirate-freedom-timeline"].actors.map((a) => [a.entity_id, a.id]));
  let away = 0;
  for (const { id, name, actors = [] } of built.geography.events) for (const p of group.byId.events.get(id).people || []) if (p.role && p.role !== "present" && who.has(p.entity_id)) {
    away++;
    assert.ok(!actors.includes(who.get(p.entity_id)), `${p.entity_id} is a ${p.role} at ${name}`);
  }
  assert.ok(away > 0, "the sources give roles");
});

test("spans, rings and marks on the ruler keep to their eras too", () => {
  const fresh = () => lay(solar), era = fresh().eras;
  assert.deepEqual(misplaced(fresh()), []);
  const words = fresh(), s = words.spans.find((x) => x.segment);
  s._labelBox = [era.at(-1).xLeft + 4, 300, era.at(-1).xLeft + 80, 312];
  assert.match(misplaced(words).join(), new RegExp(`the words "${s.label}" stand outside every era`));
  const start = fresh();
  start.spans[0].x0 = era.at(-1).xLeft + 5;
  assert.match(misplaced(start).join(), /begins outside its era/);
  const ends = fresh();
  ends.spans[0].x1 = era.at(-1).xLeft + 5;
  assert.match(misplaced(ends).join(), /ends outside its era/);
  const gone = fresh();
  gone.spans[0].x0 = undefined;
  assert.match(misplaced(gone).join(), /is not drawn/);
  const ring = lay(solar), c = ring.clusters[0];
  if (c) { c.at = [1330, 600]; assert.match(misplaced(ring).join(), /the ring for \d+ events stands outside their era/); }
});

test("a timeline layout that names something unknown is refused", () => {
  for (const slip of [{ omit: { "no-such-event": "told on another sheet" } }, { names: { "no-such-event": "X" } }, { tints: { "no-such-track": "#112233" } }, { breaks: ["no-such-era"] }, { lead: ["no-such-link"] }, { major: ["no-such-event"] }])
    assert.throws(() => timelineSheet("coldfire", "coldfire-timeline", slip), /do(es)? not hold|not on (the|this) sheet|unknown|no such/i, JSON.stringify(slip));
});

test("a name may be shorter than in the sources, and may not be another", () => {
  const group = loadSourceGroup("coldfire"), { links, spans, tracks, events } = group.chronology, build = (names) => timelineSheet(group, "coldfire-timeline", { names });
  // All three were printed: a murder that never was, a queen and an empire of our own world.
  for (const [r, lie] of [[links[0], "Damien kills Tarrant"], [spans[0], "The reign of Queen Anne"], [tracks[0], "The Roman Empire"], [events[0], "Somebody else"]]) assert.throws(() => build({ [r.id]: lie }), /may only leave words out of the name in the sources/, lie);
  const shown = new Set(group.sheets["coldfire-timeline"].scope.event_ids), long = events.find((e) => shown.has(e.id) && e.name.split(" ").length > 3), short = long.name.split(" ").slice(0, 3).join(" ");
  assert.equal(build({ [long.id]: short }).geography.events.find((e) => e.id === long.id).name, short);
});

test("shorter names keep the order of the words, and their not", () => {
  const { shortened } = require("../tools/review/joins");
  for (const [short, full] of [["Fae named", "The fae is named by Case"], ["Severian’s exile", "Severian’s Exile and Return"], ["The Flood", "Bringing of New Sun and Flood"]]) assert.ok(shortened(short, full), short);
  for (const [short, full] of [["Damien kills Tarrant", "Tarrant kills Damien"], ["Ben’s letter to Art", "Art’s letter to Ben"], ["He returns", "He does not return"], ["", "A name"], ["The", "The end"]]) assert.ok(!shortened(short, full), short);
});

test("what is left out of a timeline has a reason, and the report says how much is shown", () => {
  const group = loadSourceGroup("coldfire"), { scope } = group.sheets["coldfire-timeline"], events = scope.event_ids.map((id) => group.byId.events.get(id)), eras = scope.era_ids.map((id) => group.byId.eras.get(id));
  const build = (omit) => timelineSheet(group, "coldfire-timeline", { omit }), one = events.find((e) => events.filter((o) => o.era_id === e.era_id).length > 1);
  // 30 of 46 events once went without a word.
  assert.throws(() => build([one.id]), /layout.omit gives no reasons/);
  assert.throws(() => build({ [one.id]: "not needed here" }), /needs a reason for each/);
  const built = build({ [one.id]: "Told on the map of the journey" });
  assert.match(built.report.shown, new RegExp(`^${events.length - 1} of ${events.length} events`));
  assert.deepEqual(built.report.leftOut, [{ why: "Told on the map of the journey", n: 1, of: [one.name] }]);
  // An era without its events once ended in a bare TypeError.
  const first = eras[0], own = events.filter((e) => e.era_id === first.id);
  assert.throws(() => build(Object.fromEntries(own.map((e) => [e.id, "Told on the map of the journey"]))), new RegExp(`these eras hold no event any more[\\s\\S]*${first.id}`));
  assert.ok(!build({ [first.id]: "The landing has a sheet of its own" }).geography.eras.some((e) => e.id === first.id));
});

// ── A timeline as a painting ──
const { box, group: parts, shape } = require("../tools/kit/shapes"), { lifeline } = require("../tools/kit/scene");
const PATH = [[200, 700], [700, 640], [1200, 700], [1240, 400], [1200, 240], [700, 260], [260, 240]];
const LAND = [shape(box(0, 0, 1400, 480), "masonry", "#efdcb0"), shape(box(0, 480, 1400, 480), "water", "#123646")];
// The fixture with a third event and a second link, set along a line that turns back. Its two
// plain grounds are too bare for the review, so it is written as a draft.
function walk(change = {}, tale = () => {}) {
  const { dir, group } = sources((docs, sheet) => {
    const { events, links } = docs.chronology, last = structuredClone(events[1]);
    events.push(Object.assign(last, { id: "rest", name: "The long rest of all three", t: 18, note: "They sleep." }));
    links.push({ ...links[0], id: "l2", to_id: "rest", label: "Promised" });
    sheet.scope.event_ids.push("rest");
    tale(docs, sheet);
  });
  const picture = {
    path: PATH, scene: (marks, line) => parts(LAND, lifeline(line, marks)), titles: { "The Walk": { at: [700, 90], size: 30, kind: "polity" } },
    events: { meet: { on: [700, 640] }, tale: { on: [1240, 400], x: 1172, y: 380 }, rest: { on: [420, 250], wrap: 14, up: true } },
    eras: { early: { at: [300, 560] }, late: { at: [900, 160] } }, links: { l1: { at: [960, 540] } }, ...change,
  };
  return { dir, build: () => timelineSheet(group, "tale-timeline", { lead: ["l1"], major: ["meet"], picture }) };
}

test("a painted timeline lays its events along a line of its own", () => {
  const { dir, build } = walk(), built = build(), { geography } = built;
  assert.deepEqual(geography.events.map((e) => e.label.lines), [["They meet"], ["Bea tells of it"], ["The long rest", "of all three"]]);
  assert.ok(!geography.spans && !geography.axis && !geography.scale, "no bands and no ruler");
  assert.deepEqual(built.report.unpainted, ["The long walk"]);
  const spec = draft(path.join(dir, "out"), built), [world] = compile({ spec }).worlds, geom = timeline.prepare(world.geography);
  // Later is further along the line, though it lies to the left.
  assert.deepEqual(geom.playheadStops.map((s) => s.id), ["meet", "tale", "rest"]);
  assert.ok(geom.eventById.get("rest").at[0] < geom.eventById.get("meet").at[0]);
  const at = layout.samplePlayhead(geom, { eventId: "tale" });
  assert.equal(at.activeEvents[0].id, "tale");
  assert.ok(Math.hypot(at.x - 1240, at.y - 400) < 6);
  // The lead rests on the plate with its words. The other link has a way of its own and waits for a click.
  const [lead, other] = geom.links;
  assert.ok(!lead._hidden && lead._labelBox && other._hidden && other.d.length > 20);
  assert.deepEqual(other.pts.filter(([x, y]) => geom.events.some(({ _labelBox: b }) => x > b[0] && x < b[2] && y > b[1] && y < b[3])), [], "it goes round the names");
  fs.rmSync(dir, { recursive: true });
});

test("the scene of a painted timeline is drawn by the painter of the cutaway, in every style", () => {
  const { dir, build } = walk(), spec = draft(path.join(dir, "out"), build()), { worlds: [world], shared } = require("../tools/data").library({ spec, vectorOnly: true });
  const map = require("../atlas/cartography"), elevation = require("../atlas/render/elevation");
  const { structures, lines, horizon } = world.geography, alone = elevation.prepare({ chart: "elevation", standard: 3, structures, lines, horizon });
  assert.deepEqual(Object.keys(world.styles), ["parchment", "relief", "ink"]);
  for (const style of Object.keys(world.styles)) {
    const { ground } = map.plate({ ...world, assets: shared }, style), scene = elevation(world.styles[style], { chart: "elevation", standard: 3, structures, lines, horizon }, alone, { ...world, assets: shared }, {});
    assert.ok(scene.length > 500 && ground.replace(/^<g [^>]*>/, "").startsWith(scene), style);
    for (const text of ["They meet", "of all three", "Remembered", "EARLY DAYS"]) assert.ok(ground.includes(text), `${style}: ${text}`);
    assert.ok(!ground.includes("Promised"), `${style}: a link that is no lead stays off the plate`);
  }
  assert.ok(renderThumbSVG(world).includes("They meet"));
  fs.rmSync(dir, { recursive: true });
});

test("a tour on a painted line colours the line between its stops and leaves the marks open", () => {
  const { dir, build } = walk(), spec = draft(path.join(dir, "out"), build()), [world] = compile({ spec }).worlds;
  const trips = require("../atlas/journeys"), c = Object.values(world.styles)[0], laid = trips.compute(world, world.books[0].routes, c, 1, {});
  assert.deepEqual(laid.legs, []);
  assert.equal(laid.badges.length, 2);
  assert.equal(laid.highlights.length, 1);
  const [x, y] = laid.highlights[0].d.match(/-?[\d.]+/g).map(Number), { at, _r } = timeline.prepare(world.geography).eventById.get("meet");
  assert.ok(Math.hypot(x - at[0], y - at[1]) >= _r, "it starts at the rim of the first mark");
  fs.rmSync(dir, { recursive: true });
});

test("a tour stop with nothing to add leaves the telling to its event", () => {
  const { dir, build } = walk({}, (docs, sheet) => { sheet.tours[0].stops = ["meet", "rest"].map((id) => ({ id: "s/" + id, event_id: id })); });
  const [visit] = compile({ spec: draft(path.join(dir, "out"), build()) }).worlds[0].books[0].routes[0].visits;
  assert.deepEqual([visit.label, visit.locator, visit.note], ["They meet", "Ch. 1", ""]);
  fs.rmSync(dir, { recursive: true });
});

test("a picture that would mislead is refused", () => {
  const places = { meet: { on: [700, 640] }, tale: { on: [1240, 400], x: 1172, y: 380 }, rest: { on: [420, 250], up: true } };
  for (const [change, why] of [
    [{ events: { ...places, rest: undefined } }, /no place for rest/],
    [{ events: { ...places, tale: { on: [700, 420] } } }, /should stand on the line/],
    [{ events: { ...places, tale: { on: [700, 640] } } }, /are set over each other/],
    [{ events: { ...places, meet: { on: [700, 640], x: 30 } } }, /runs into the frame/],
    [{ links: { l2: { at: [500, 500] } } }, /not a lead/],
    [{ events: { ...places, nobody: { on: [700, 640] } } }, /do(es)? not hold/],
  ]) { const { dir, build } = walk(change); assert.throws(build, why); fs.rmSync(dir, { recursive: true }); }
  // The compiler holds a sheet written by hand to the same rules.
  const { dir, build } = walk(), built = build(), broken = (edit) => { const copy = structuredClone(built); edit(copy.geography, copy); return () => compile({ spec: draft(fs.mkdtempSync(path.join(dir, "x-")), copy) }); };
  assert.throws(broken((g) => { delete g.events[0].label; }), /has no label/);
  assert.throws(broken((g) => { g.events[0].label.lines = ["They part"]; }), /label/);
  assert.throws(broken((g) => { g.spans = [{ label: "The long walk", track: "road", t0: 2, t1: 9 }]; }), /have no spans/);
  assert.throws(broken((g) => { delete g.structures; }), /stand on a painting/);
  assert.throws(broken((_, sheet) => { delete sheet.map.standard; }), /a painted timeline needs standard 3 or 4$/);
  fs.rmSync(dir, { recursive: true });
});

test("a timeline with bands may have a painting under them", () => {
  const { dir, group } = sources(), built = timelineSheet(group, "tale-timeline", { lead: ["l1"] }), marks = (g) => timeline.prepare({ ...g, standard: 3 }).events.map((e) => [e.at, e._labelBox]);
  const painted = { ...built, geography: { ...built.geography, structures: parts(LAND).structures } }, [world] = compile({ spec: draft(path.join(dir, "out"), painted) }).worlds;
  assert.deepEqual(marks(world.geography), marks(built.geography));
  assert.ok(timeline.prepare(world.geography).scene.structures.length === 2 && renderThumbSVG(world).includes("The long walk"));
  fs.rmSync(dir, { recursive: true });
});

test("a link that answers an earlier scene is read as one that looks back to it", () => {
  const { dir, group } = sources();
  for (const l of group.chronology.links) l.kind = "reveal";
  const [world] = compile({ spec: draft(path.join(dir, "out"), timelineSheet(group, "tale-timeline", { lead: ["l1"] })) }).worlds;
  assert.ok(world.geography.links.length && world.geography.links.every((l) => l.kind === "foreshadow"));
  fs.rmSync(dir, { recursive: true });
});
