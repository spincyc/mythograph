// No implicit origin, URL, storage, clock or reader state. Callers supply a
// Storage-compatible adapter and decide whether to accept an import preview.
(() => {
  "use strict";
  const KEY = "mythograph.tours.1";
  const LIMIT_BYTES = 64 * 1024;
  const bytes = text => new TextEncoder().encode(text).length;
  const integer = n => Number.isSafeInteger(n) && n >= 0;
  const pair = a => Array.isArray(a) && a.length === 2 && Number.isFinite(a[0]) && Number.isFinite(a[1]);
  const plain = o => o !== null && typeof o === "object" && Object.getPrototypeOf(o) === Object.prototype;
  const id = s => typeof s === "string" && /^[\w-]+(?:[.:][\w-]+)*$/.test(s) && !Object.hasOwn(Object.prototype, s);
  const label = s => typeof s === "string" && !!s.trim() && !/[<>\p{Cc}\p{Cs}]/u.test(s);
  const revision = s => typeof s === "string" && /^[a-f0-9]{40}$/.test(s);

  function requireValid(ok, field) {
    if (!ok) throw new TypeError("Invalid tour " + field);
  }

  function fields(o, required, optional = []) {
    return plain(o) && required.every(k => Object.hasOwn(o, k)) &&
      Object.keys(o).every(k => required.includes(k) || optional.includes(k));
  }

  function boundaries(o, minimum, limits) {
    return plain(o) && Object.entries(o).every(([k, n]) =>
      id(k) && integer(n) && n >= minimum &&
      (!limits || (Object.hasOwn(limits, k) && n <= limits[k])));
  }

  // Each fact requires an explicit, nonempty editorial review. Boundaries are
  // inclusive on independent axes. Navigation never advances them.
  function isVisibleUnderProgress(itemThresholds, progressState) {
    if (progressState == null || !Object.hasOwn(progressState, "enabled") || progressState.enabled === false) return true;
    if (progressState.enabled !== true || !boundaries(itemThresholds, 1) || !Object.keys(itemThresholds).length) return false;
    const done = progressState.completed;
    return boundaries(done, 0) && Object.entries(itemThresholds).every(([axis, n]) =>
      Object.hasOwn(done, axis) && done[axis] >= n);
  }

  // A grant is a capability for one reviewed card. Keep it outside the record.
  // Call with (step, thresholds) on presentation or no arguments on exit.
  // Either call consumes the grant, even if the destination changed.
  function revealOnce(step, thresholds) {
    requireValid(id(step) && boundaries(thresholds, 1) && Object.keys(thresholds).length, "reveal");
    let active = true;
    return (currentStep, currentThresholds) => {
      const allowed = active && currentStep === step && currentThresholds === thresholds;
      active = false;
      return allowed;
    };
  }

  function checkCamera(camera) {
    if (fields(camera, ["mode"]) && ["fit", "follow"].includes(camera.mode)) return;
    requireValid(fields(camera, ["mode", "center", "zoom"], ["frameId"]) &&
      camera.mode === "relative" && pair(camera.center) && Number.isFinite(camera.zoom) &&
      camera.zoom >= 0.6 && camera.zoom <= 44 && (camera.frameId === undefined || id(camera.frameId)), "camera");
  }

  // frame = [x, y, width, height] in drawing units. center is the unobscured
  // viewport centre in CSS pixels. fitted is recomputed for each viewport.
  function checkView({ frame, center, fitted, frameId }) {
    requireValid(Array.isArray(frame) && frame.length === 4 && pair(frame.slice(0, 2)) &&
      pair(frame.slice(2)) && frame[2] > 0 && frame[3] > 0 && pair(center) &&
      Number.isFinite(fitted) && fitted > 0 && (frameId === undefined || id(frameId)), "view");
  }

  function serializeCamera(view) {
    checkView(view);
    const { frame, center, fitted, frameId, scale, translation } = view;
    requireValid(pair(translation) && Number.isFinite(scale) && scale > 0, "transform");
    const u = center.map((c, i) => ((c - translation[i]) / scale - frame[i]) / frame[i + 2]);
    const camera = { mode: "relative", center: u, zoom: scale / fitted };
    if (frameId !== undefined) camera.frameId = frameId;
    checkCamera(camera);
    return camera;
  }

  function restoreCamera(camera, view) {
    checkCamera(camera);
    if (camera.mode !== "relative") return { mode: camera.mode };
    checkView(view);
    const { frame, center, fitted, frameId } = view;
    if (camera.frameId !== frameId) return { mode: "fit" };
    const scale = fitted * camera.zoom;
    const translation = center.map((c, i) => c - scale * (frame[i] + frame[i + 2] * camera.center[i]));
    requireValid(pair(translation) && Number.isFinite(scale) && scale > 0, "transform");
    return { scale, translation };
  }

  function checkVisit(v) {
    requireValid(fields(v, ["book", "routeName", "routeIndex", "stopIndex"], ["placeKey", "occurrence"]) &&
      typeof v.book === "string" && /^[\w-]+\.json$/.test(v.book) && label(v.routeName) && integer(v.routeIndex), "visit");
    if (v.stopIndex === -1) {
      requireValid(!("placeKey" in v) && !("occurrence" in v), "whole route");
    } else {
      requireValid(integer(v.stopIndex) && label(v.placeKey) && integer(v.occurrence) &&
        v.occurrence > 0 && v.occurrence <= v.stopIndex + 1, "visit ordinal");
    }
  }

  function checkPlayhead(p) {
    if (p?.kind === "stage") {
      requireValid(fields(p, ["kind", "value", "id"]) && integer(p.value) && id(p.id), "stage");
    } else {
      requireValid(fields(p, ["kind", "id"], ["projection", "norm", "revision"]) &&
        p.kind === "event" && id(p.id) && (!("projection" in p) || id(p.projection)), "event");
      if ("norm" in p || "revision" in p) {
        requireValid(Number.isFinite(p.norm) && p.norm >= 0 && p.norm <= 1 && revision(p.revision), "event fallback");
      }
    }
  }

  function checkSnapshot(v) {
    requireValid(plain(v) && id(v.sheet) && v.playing === false, "paused snapshot");
    if (v.sheet === "engDRA") {
      requireValid(fields(v, ["sheet", "book", "cv", "mode", "playing"]) &&
        typeof v.book === "string" && /^[1-3A-Z][A-Z]{2}$/.test(v.book) &&
        typeof v.cv === "string" && /^[1-9]\d*:[1-9]\d*$/.test(v.cv) && v.mode === "Text", "verse");
      return;
    }
    const base = ["sheet", "camera", "playing"];
    checkCamera(v.camera);
    if ("visit" in v) {
      requireValid(fields(v, [...base, "visit", "followCam"]) && v.followCam === (v.camera.mode === "follow"), "follow");
      checkVisit(v.visit);
      requireValid(!v.followCam || v.visit.stopIndex !== -1, "follow stop");
      return;
    }
    requireValid(v.camera.mode !== "follow" &&
      fields(v, base, ["mode", "focusId", "depth", "eraIndex", "preset", "lens", "playhead"]), "view fields");
    for (const k of ["mode", "focusId", "preset", "lens"]) if (k in v) requireValid(id(v[k]), k);
    if (v.mode === "cone" || "depth" in v) {
      requireValid(v.mode === "cone" && id(v.focusId) && integer(v.depth) && v.depth >= 1 && v.depth <= 4, "cone");
    }
    if ("eraIndex" in v || v.mode === "era") requireValid(integer(v.eraIndex), "era");
    // null clears an authored stage, while stage zero selects its first sample.
    if ("playhead" in v && v.playhead !== null) checkPlayhead(v.playhead);
  }

  // Pass a map of inclusive division counts to restrict the accepted axes
  // and their ranges for a particular edition of the catalogue.
  function validateRecord(record, limits) {
    requireValid(fields(record, ["version", "revision", "profile", "tour", "cursor", "sequence", "policy", "snapshots"]) &&
      record.version === 1 && revision(record.revision) && integer(record.sequence) &&
      id(record.profile) && id(record.tour) && id(record.cursor), "record");
    const { policy, snapshots } = record;
    requireValid(fields(policy, ["enabled", "completed"]) && typeof policy.enabled === "boolean" &&
      boundaries(policy.completed, 0, limits), "policy");
    requireValid(plain(snapshots), "snapshots");
    for (const [step, v] of Object.entries(snapshots)) {
      requireValid(id(step), "step");
      checkSnapshot(v);
    }
    return record;
  }

  // Prune in record order, without deleting the active view or touching the
  // caller's draft. Account for UTF-8 and separators, not JS string length.
  function serializeRecord(record, limits) {
    validateRecord(record, limits);
    const snapshots = { ...record.snapshots };
    const next = { ...record, snapshots };
    let size = bytes(JSON.stringify(next));
    let count = Object.keys(snapshots).length;
    for (const [step, snapshot] of Object.entries(snapshots)) {
      if (size <= LIMIT_BYTES) break;
      if (step === record.cursor) continue;
      size -= bytes(JSON.stringify({ [step]: snapshot })) - 2 + (count > 1 ? 1 : 0);
      delete snapshots[step];
      count--;
    }
    if (size > LIMIT_BYTES) throw new RangeError("Active tour exceeds 64 KiB");
    return JSON.stringify(next);
  }

  function parse(text, limits) {
    requireValid(typeof text === "string" && text.length <= LIMIT_BYTES && bytes(text) <= LIMIT_BYTES, "JSON size");
    const record = JSON.parse(text);
    // JSON.parse silently overwrites duplicate versions or policy fields.
    // As in engine/validation, inspect keys only after validating JSON syntax.
    const stack = [];
    for (const [token] of text.matchAll(/[{}]|"(?:[^"\\]|\\.)*"\s*:?/gu)) {
      if (token === "{") stack.push(new Set());
      else if (token === "}") stack.pop();
      else if (token.endsWith(":")) {
        const key = JSON.parse(token.slice(0, -1));
        const keys = stack.at(-1);
        requireValid(!keys.has(key), "duplicate field");
        keys.add(key);
      }
    }
    return validateRecord(record, limits);
  }

  // Source validity is independent of shape. The caller may check semantic
  // targets (verse bounds, event IDs, preset samples, visit ordinals) against
  // its current catalogue, without parsing URLs or accepting any policy flags.
  function previewImport(text, { tours, limits, resolves } = {}) {
    const record = parse(text, limits);
    const tour = tours?.find(t => t.id === record.tour);
    const stops = new Map(tour?.stops.map(stop => [stop.id, stop]));
    const removed = [];
    for (const [step, snapshot] of Object.entries(record.snapshots)) {
      const stop = stops.get(step);
      if ((tours && (!stop || (stop.kind === "bible" ? "engDRA" : stop.worldId) !== snapshot.sheet)) ||
          (resolves && !resolves(step, snapshot))) {
        removed.push(step);
        delete record.snapshots[step];
      }
    }
    // Never silently advance the cursor when its original stop has gone.
    const unavailable = removed.includes(record.cursor) || (!!tours && !stops.has(record.cursor));
    return { record, removed, unavailable };
  }

  // Absence, invalid data and storage denial are distinct. A failure throws,
  // leaving the last good value in storage and the unsaved draft in memory.
  function load(storage, limits) {
    const text = storage.getItem(KEY);
    return text === null ? null : parse(text, limits);
  }

  function save(storage, draft, limits) {
    validateRecord(draft, limits);
    const current = load(storage, limits);
    if (current && (current.profile !== draft.profile || current.revision !== draft.revision ||
      current.sequence !== draft.sequence)) throw new Error("Tour storage conflict");
    const text = serializeRecord({ ...draft, sequence: draft.sequence + 1 }, limits);
    storage.setItem(KEY, text);
    return JSON.parse(text);
  }

  const progress = {
    KEY, LIMIT_BYTES, validateRecord, serializeRecord, previewImport, load, save,
    isVisibleUnderProgress, revealOnce, serializeCamera, restoreCamera,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = progress;
  else globalThis.MythographProgress = progress;
})();

// How far a reader is through a series. Everything here is pure. A volume is
// named by its title, because a title outlives any position in a list.
(() => {
  "use strict";
  const KEY = "mythograph.read.1";
  const plainText = s => String(s ?? "").normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  // "The" and its kind say nothing about what has happened yet.
  const SMALL = new Set("the and for from with into its his her their first second third part after before".split(" "));

  // What some sheets leave unsaid. A `bookOrder` on a sheet outranks `order`.
  // Malazan's sheets list its volumes as the story runs, and nobody begins
  // there. `chapters` gives the first chapter of each part, `parts` says that
  // a leading Roman numeral in a locator is the part. `same` gives the volume
  // that tells that somebody already met is a person of another name.
  const STATED = {
    Malazan: { order: ["Gardens of the Moon", "Deadhouse Gates", "Memories of Ice", "Blood Follows", "House of Chains", "Midnight Tides",
      "The Healthy Dead", "Night of Knives", "The Bonehunters", "Reaper’s Gale", "The Lees of Laughter’s End", "Return of the Crimson Guard",
      "Toll the Hounds", "Dust of Dreams", "Crack’d Pot Trail", "Stonewielder", "The Crippled God", "Orb Sceptre Throne", "The Wurms of Blearmouth",
      "Forge of Darkness", "Blood and Bone", "Assail", "Fall of Light", "Dancer’s Lament", "The Fiends of Nightmaria", "Deadhouse Landing",
      "Kellanved’s Reach", "The God Is Not Willing", "Upon a Dark of Evil Overlords", "Forge of the High Mage", "No Life Forsaken", "Legacies of Betrayal"] },
    // The two prequels came last, and they tell who the Hunter is.
    "The Coldfire Trilogy": { order: ["Black Sun Rising", "When True Night Falls", "Crown of Shadows", "Nightborn: Coldfire Rising", "Dominion"] },
    "Hyperion Cantos": { same: { Moneta: "The Fall of Hyperion" } },
    "The Count of Monte Cristo": { word: "chapter", chapters: [1, 25, 39] },
    Ulysses: { word: "episode", chapters: [1, 4, 10, 11, 16] },
    "Les Misérables": { parts: true },
    "A Tale of Two Cities": { parts: true },
  };

  // The volumes each sheet lists. An overview is the whole work. A tree files
  // its tours under headings such as "Lineages", so a title that only trees
  // use is no volume. Nor is a lone entry with the name of the collection.
  function volumeLists(worlds) {
    const own = w => (w.books || []).filter(b => b.unit !== "overview").map(b => b.title);
    const others = worlds.filter(w => w.geography?.chart !== "genealogy").flatMap(own);
    const known = new Set(others.length ? others : worlds.flatMap(own));
    const whole = worlds.map(w => own(w).length === 1 && own(w)[0] === w.title);
    const lists = worlds.map((w, i) => whole[i] ? [] : own(w).filter(t => known.has(t)));
    return lists.some(l => l.length) || others.length ? lists : worlds.map(own);
  }

  // Two sheets can word one part differently: "Days 4–5 · Cipher" and
  // "Days 4–5 · Severinus". What stands before the dot names it.
  const heading = title => title.includes(" · ") ? plainText(title.split(" · ")[0]) : "";

  // "Dune (1965)" is "Dune".
  const undated = title => plainText(String(title ?? "").replace(/\s*\(\d{4}\)\s*$/, ""));

  // Position of a volume in the reading order, or -1.
  function place(order, title) {
    const at = order.indexOf(title);
    if (at >= 0 || !title) return at;
    const head = heading(String(title));
    return head ? order.findIndex(t => heading(t) === head) : order.findIndex(t => undated(t) === undated(title));
  }

  // Reading order. A timeline states it when it differs from story order.
  // Otherwise the longest list of volumes gives it and the rest follow.
  function readingOrder(worlds) {
    const lists = volumeLists(worlds);
    const known = new Set(lists.flat());
    const own = worlds.map(w => w.geography?.dynamic?.bookOrder).filter(Boolean);
    const stated = (own.length ? own : [STATED[worlds[0]?.title]?.order || []]).map(list => list.filter(t => known.has(t)));
    const order = new Set([...stated, ...lists].sort((a, b) => b.length - a.length)[0] || []);
    const best = stated.sort((a, b) => b.length - a.length)[0] || [];
    const base = best.length > 1 && best.length >= order.size ? best : [...order];
    const two = t => lists.some(l => l.includes(t) && l.some(o => o !== t && heading(o) === heading(t)));
    return [...new Set([...base, ...lists.flat().filter(t => place(base, t) < 0 || two(t))])];
  }

  // Reads which volumes a line names. The longest title counts where one holds
  // another, as "Children of Dune" holds "Dune". A web address that holds the
  // name of the series says nothing about the volume of that name.
  function volumesIn(order, series = "") {
    const titles = new Map(order.map((t, i) => [plainText(t), i]));
    const whole = plainText(series);
    if (!titles.has(whole)) titles.set(whole, -1);
    const names = [...titles.keys()].filter(Boolean).sort((a, b) => b.length - a.length);
    const any = new RegExp(`(?<= )(?:${names.join("|")})(?= )`, "gu");
    return line => {
      let text = typeof line === "string" ? line : JSON.stringify(line ?? "");
      let web = /^https?:/i.test(text);
      if (web) {
        text = text.replace(/^https?:\/\/[^/]*/i, "");
        try { text = decodeURIComponent(text); } catch {}
        web = !/\((novel|book)\)/i.test(text);
      }
      return [...` ${plainText(text)} `.matchAll(any)]
        .filter(m => !web || m[0] !== whole)
        .map(m => titles.get(m[0])).filter(i => i >= 0);
    };
  }

  // Reads which volumes a locator means when it counts parts or chapters:
  // "Ch. 44, 67" where the parts state their chapters, "S2E4" where the
  // volumes are seasons, "II.XLIV" where they are the parts of one novel.
  const COUNTED = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const DIGITS = { I: 1, V: 5, X: 10, L: 50, C: 100 };
  const amount = s => /^\d+$/.test(s) ? Number(s) : s === "Epilogue" ? Infinity : COUNTED.includes(s.toLowerCase()) ? COUNTED.indexOf(s.toLowerCase())
    : [...s].reduce((sum, c, i) => sum + (DIGITS[c] < (DIGITS[s[i + 1]] || 0) ? -1 : 1) * DIGITS[c], 0);
  const NUMBER = `(?:\\d+|[IVXLC]+|Epilogue|${COUNTED.map(w => w[0].toUpperCase() + w.slice(1)).join("|")})(?![\\p{L}\\d])`;
  const UNIT = "\\b(Chapter|Chap\\.|Ch\\.|Book|Day|Episode|Season|Part|Act)s?\\s*";
  const unitName = s => /^ch/i.test(s) ? "chapter" : s.toLowerCase();

  function numbersIn(order, series = "") {
    const stated = STATED[series] || {};
    const spans = order.flatMap((title, i) => [...String(title).matchAll(new RegExp(`${UNIT}(${NUMBER})(?:[–-](${NUMBER}))?`, "gu"))]
      .map(m => ({ i, unit: unitName(m[1]), from: amount(m[2]), to: amount(m[3] || m[2]) })));
    if (stated.chapters?.length === order.length) stated.chapters.forEach((from, i) =>
      spans.push({ i, unit: stated.word, from, to: (stated.chapters[i + 1] || Infinity) - 1 }));
    if (stated.parts) order.forEach((_, i) => spans.push({ i, unit: "part", from: i + 1, to: i + 1 }));
    const units = new Set(spans.map(s => s.unit).filter(u => new Set(spans.filter(s => s.unit === u).map(s => s.i)).size > 1));
    if (!units.size) return () => [];
    // Where two volumes share a number, the first of them is certain.
    const holds = (unit, n) => units.has(unit) ? spans.filter(s => s.unit === unit && n >= s.from && n <= s.to).slice(0, 1).map(s => s.i) : [];
    const item = `${NUMBER}(?:\\.\\d[\\d.]*(?:[–-][\\d.]+)?)?`;
    const list = new RegExp(`${UNIT}(${item}(?:(?:[–-]|,\\s*|\\s*&\\s*|\\s+and\\s+)${item})*)`, "gu");
    const single = unit => units.has(unit) && spans.every(s => s.unit !== unit || s.from === s.to);
    return text => {
      const line = String(text ?? "");
      const found = [...line.matchAll(list)].flatMap(m => m[2].replace(/\.\d[\d.]*(?:[–-][\d.]+)?/g, "").match(new RegExp(NUMBER, "gu")).flatMap(n => holds(unitName(m[1]), amount(n))));
      if (units.has("season")) found.push(...[...line.matchAll(/\bS(\d+)E\d/g)].flatMap(m => holds("season", Number(m[1]))));
      if (units.has("act")) found.push(...[...line.matchAll(/(?<![\d.])(\d)\.\d+(?:\.\d|\b)/g)].flatMap(m => holds("act", Number(m[1]))));
      if (single("part")) found.push(...[...line.matchAll(/(?:^|[·;]\s*|\band\s+)([IVXLC]+)(?=[.,]|\s*·|\s*$)/g)].flatMap(m => holds("part", amount(m[1]))));
      return found;
    };
  }

  // The latest volume that each source names. Unknown gives Infinity.
  function sourceVolumes(sources, order, series) {
    const named = volumesIn(order, series);
    return (sources || []).map(source => { const found = named(source); return found.length ? Math.max(...found) : Infinity; });
  }

  // [the volume that first mentions a thing, the volume that makes all of its
  // text safe], as positions in the reading order. Nothing known gives null.
  // A stated volume is an editor's word. Otherwise the volumes that hold the
  // thing count, or those it cites, and any that its locator names.
  function threshold(item, order, volumes = [], named = () => []) {
    const at = title => place(order, title) < 0 ? Infinity : place(order, title);
    if (item.reveal !== undefined) return [at(item.reveal_from ?? item.reveal), at(item.reveal)];
    const cited = item.books?.length ? item.books.map(at) : (item.refs || []).map(i => volumes[i] ?? Infinity);
    return cited.length ? [Math.min(...cited), Math.max(...cited, ...named(item.locator || ""))] : null;
  }

  const PROSE = new Set(["note", "description", "basis", "uncertainty", "travel", "text", "epithet", "context",
    "summary", "epigraph", "subtitle", "desc", "detail"]);
  const LABELS = new Set(["name", "label", "shortLabel", "sublabel", "title", "properLabel", "labelA", "labelB",
    "innerLabel", "secondaryCalendarLabel", "storyLabel", "faction", "world"]);
  // Scales, calendars and keys describe the drawing, not the story.
  const DRAWING = new Set(["scale", "calendar", "keyLabels", "axis", "styles"]);

  // "Kellanved / Shadowthrone" and "Rachel Weintraub (Moneta)" join what a
  // reader learns at different times. Only the parts already met are shown.
  // A list such as "Bayta & Arkady Darell" is cut only when it is `several`.
  // The first part leads as soon as one word of it is met. With nothing met, a
  // name still needs its first part.
  const JOINED = /\s+(?:\/|→)\s+|\s\([^)]*\)/;
  function knownName(name, met, { several = false, first = true, some = met } = {}) {
    const open = String(name).replace(/\s*\(([^)]*)\)/g, (all, inner) => met(inner) ? all : "").trim();
    const faces = open.split(/\s+(?:\/|→)\s+/);
    const people = several && faces.length === 1 ? open.split(/,\s*|\s+(?:&|and)\s+/) : [];
    if (people.length > 1) {
      const known = people.filter(met);
      if (known.length === people.length) return open;
      return known.length > 1 ? known.slice(0, -1).join(", ") + " & " + known.at(-1) : known[0] || (first || some(people[0]) ? people[0] : "");
    }
    const known = faces.filter((face, i) => met(face) || !i && some(face));
    if (known.length) return known.length === faces.length ? open : known.join(" / ");
    return first ? faces[0] : "";
  }

  // The eras of a tree by position, id and order. An early form of a name is
  // filed under any of the three, and positions move once an era is hidden.
  const inOrder = eras => [...eras].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  function formsByEra(node, forms, eras, whole) {
    const kept = {};
    eras.forEach((era, i) => {
      const key = [era.id, String(era.order ?? i), String(i)].find(k => Object.hasOwn(node.activeForms, k));
      if (key === undefined) return;
      const value = node.activeForms[key];
      const name = typeof value === "number" ? node.forms?.[value]?.name : value;
      if (name && (whole || forms.some(f => f.name === name))) kept[era.id] = name;
    });
    return Object.keys(kept).length ? kept : undefined;
  }

  // Roughly where a mark is drawn on a board.
  function centre(m) {
    if (m.box) return [m.box[0] + m.box[2] / 2, m.box[1] + m.box[3] / 2];
    if (m.at) return m.at;
    const numbers = (m.points ? m.points.flat() : (String(m.path || "").match(/-?\d+(?:\.\d+)?/g) || [])).map(Number);
    return numbers.length > 1 ? [numbers[0], numbers[1]] : null;
  }

  // A copy of one sheet that holds only what the first `through` + 1 volumes
  // have told. Later things go. A thing already met keeps its name and loses
  // the text that belongs to a later volume. Text of unknown date goes too.
  function maskWorld(world, order, through) {
    const g = world.geography || {};
    const chart = g.chart || "land";
    const volumes = sourceVolumes(g.sources, order, world.title);
    const named = volumesIn(order, world.title);
    const counted = numbersIn(order, world.title);
    const cites = text => [...named(text), ...counted(text)];
    const range = item => threshold(item, order, volumes, cites);
    const met = item => { const r = range(item); return !!r && r[0] <= through; };
    const told = item => { const r = range(item); return !!r && r[1] <= through; };
    const copy = { ...world, _from: world, _through: through };

    // What a person is, and whether they were ever born, can be the secret.
    const PLAIN = new Set(["lineage", "animal", "artifact"]);
    const eras = inOrder(g.dynamic?.eras || []);
    let nodes = (g.nodes || []).filter(met).map(n => {
      const whole = told(n);
      const forms = whole ? n.forms : (n.forms || []).filter(told);
      const own = whole ? n : {
        ...n, note: "", epithet: "", era: "", dates: "", locator: "", aliases: [], forms,
        routeNames: undefined, faction: undefined, capsule: undefined, status: "canonical", kind: PLAIN.has(n.kind) ? n.kind : "person",
        refs: (n.refs || []).filter(i => volumes[i] <= through), _later: order[range(n)[1]] || "a later volume",
      };
      return n.activeForms ? { ...own, activeForms: formsByEra(n, forms || [], eras, whole) } : own;
    });
    let events = (g.events || []).filter(told);
    const marks = Array.isArray(g.spec) ? g.spec : [];
    const cards = marks.filter(m => range(m) && told(m));

    // A journey is filed under one volume, yet it can stop at an event of a
    // later one, or tell a stop with later knowledge. Such a stop goes, or
    // loses its wording. What sums up the whole journey then goes as well.
    const later = v => v.length > 0 && Math.max(...v) > through;
    // In a sentence, "Ruin" or "Assail" is a word or a place before it is a book.
    const same = place(order, world.title);
    const unread = text => named(text).some(i => i > through && i !== same && plainText(order[i]).includes(" "));
    // A journey told in the same words in every volume sums up all of them.
    const summed = new Map();
    for (const b of world.books || []) for (const r of b.routes) if (r.note)
      summed.set(r.name + "\n" + r.note, Math.max(summed.get(r.name + "\n" + r.note) ?? -1, b.unit === "overview" ? -1 : place(order, b.title)));
    const gaps = [];
    const title = m => m.name || m.title;
    const without = (books, shown) => {
      const names = new Set(shown.map(title));
      const gone = new Set([...(g.nodes || []), ...(g.events || []), ...marks].map(title).filter(n => n && !names.has(n)));
      return books.map(book => {
        const cited = sourceVolumes(book.sources, order, world.title);
        const known = refs => (refs || []).map(i => cited[i]).filter(Number.isFinite);
        const safe = refs => (refs || []).filter(i => !(Number.isFinite(cited[i]) && cited[i] > through));
        const routes = book.routes.flatMap(route => {
          let cut = false, skipped = false;
          const stops = [], visits = [];
          route.stops.forEach((stop, i) => {
            const visit = route.visits?.[i];
            const told = visit ? [...known(visit.refs), ...cites(visit.locator || "")] : [];
            if (gone.has(stop) || told.length && Math.min(...told) > through) { cut = skipped = true; return; }
            // The road between what is left was not travelled in one go.
            if (skipped && stops.length) gaps.push({ from: stops.at(-1), to: stop, names: [route.name], break: "A stop told in a later volume is left out." });
            skipped = false;
            stops.push(stop);
            if (!visit) return;
            if (!later(told) && !unread(visit.note) && !unread(visit.label)) { visits.push(visit); return; }
            cut = true;
            visits.push({ ...visit, label: "", note: "", refs: safe(visit.refs), _later: order[Math.max(through + 1, ...told)],
              locator: String(visit.locator || "").split(/\s*;\s*/).filter(p => cites(p).length && !later(cites(p))).join("; ") });
          });
          if (!stops.length) return [];
          if (!cut && !(summed.get(route.name + "\n" + route.note) > through) && !later(known(route.refs)) && !unread(route.note || "") && !unread(route.time || "") && !later(counted(route.time))) return [route];
          const { time, ...rest } = route;
          return [{ ...rest, stops, note: "", refs: safe(route.refs), ...(route.visits ? { visits } : {}) }];
        });
        const limits = unread(book.limits || "") ? "" : book.limits;
        if (limits === book.limits && routes.length === book.routes.length && routes.every((r, i) => r === book.routes[i])) return book;
        const here = new Set(routes.map(r => r.name));
        return { ...book, _from: book._from || book, limits,
          routes: routes.map(r => r.members ? { ...r, members: r.members.filter(m => here.has(m)) } : r) };
      });
    };
    const read = (world.books || []).filter(b => { const at = b.unit === "overview" ? -1 : place(order, b.title); return at >= 0 && at <= through; });
    let books = without(read, [...nodes, ...events, ...marks.filter(m => !range(m) || told(m))]);

    // Whatever the reader has met by name, in one searchable string. A name
    // in two parts proves nothing about its second part. Nor does an alias.
    const half = new Set(nodes.filter(n => n._later && JOINED.test(n.name)).map(n => n.name));
    const plain = names => names.filter(n => !half.has(n));
    let seen, words;
    const meet = extra => {
      seen = plainText([
        ...order.slice(0, through + 1), world.name, ...extra,
        ...books.flatMap(b => b.routes.flatMap(r => [r.note, r.time, ...plain(r.stops || []), ...[r.name, ...(r.members || [])].filter(n => !JOINED.test(n)),
          ...(r.visits || []).flatMap(v => [...plain([v.place]), v.label, v.note])])),
        ...nodes.flatMap(n => [...plain([n.name]), n.epithet, n.note]), ...events.flatMap(e => [e.name, e.note, e.date]),
        ...cards.flatMap(m => [m.name, m.title, m.text, m.note]),
      ].flat().filter(Boolean).join(" "));
      words = new Set(seen.split(" "));
    };
    meet([]);
    const phrase = name => !!plainText(name) && ` ${seen} `.includes(` ${plainText(name)} `);
    // A name may hold the name of the series, whatever volume shares it.
    const label = text => !named(text).some(i => i > through && i !== same) && (String(text).match(/\p{Lu}[\p{L}\p{M}’'-]*/gu) || []).flatMap(w => plainText(w).split(" "))
      .every(w => w.length < 3 || SMALL.has(w) || words.has(w));
    const some = text => plainText(text).split(" ").some(w => w.length > 2 && !SMALL.has(w) && words.has(w));

    // Now the people and journeys can be called what the reader calls them.
    const twins = Object.entries(STATED[world.title]?.same || {}).filter(([, volume]) => place(order, volume) > through).map(([name]) => name);
    const face = text => label(text) && !twins.includes(text);
    const called = new Map([...half].map(n => [n, knownName(n, face, { some })]));
    const call = n => called.get(n) ?? n;
    nodes = nodes.map(n => !n._later ? n : { ...n, world: n.world && label(n.world) ? n.world : undefined,
      ...(call(n.name) === n.name ? {} : { name: call(n.name), _name: n.name }) });
    const walked = new Map(books.flatMap(b => b.routes).filter(r => JOINED.test(r.name)).map(r => [r.name, knownName(r.name, face, { some })]));
    // Two journeys never come to share a name. The second keeps its own.
    const taken = new Set(books.flatMap(b => b.routes).map(r => r.name).filter(n => !walked.has(n)));
    for (const [full, short] of walked) { if (taken.has(short) && short !== full) walked.set(full, full); taken.add(walked.get(full)); }
    const walk = n => walked.get(n) ?? n;
    const retell = book => {
      const routes = book.routes.map(r => {
        const name = walk(r.name), aliases = r.aliases?.filter(a => label(a) && a !== name);
        const stops = r.stops.map(call), members = r.members?.map(walk);
        const same = name === r.name && aliases?.length === r.aliases?.length && stops.every((s, i) => s === r.stops[i]) && !members?.some((m, i) => m !== r.members[i]);
        return same ? r : { ...r, name, stops, ...(name === r.name ? {} : { _name: r.name }), aliases: aliases?.length ? aliases : undefined,
          ...(members ? { members } : {}), ...(r.visits ? { visits: r.visits.map(v => call(v.place) === v.place ? v : { ...v, place: call(v.place) }) } : {}) };
      });
      return routes.every((r, i) => r === book.routes[i]) ? book : { ...book, _from: book._from || book, routes };
    };
    meet([...called.values(), ...walked.values()]);
    const region = name => String(name).split(/[,·&()/]|\band\b/).map(s => s.trim()).filter(s => plainText(s).length > 2).every(phrase);

    // Text that carries no date of its own shows only names already met.
    const clean = (value, key) => {
      if (typeof value === "string") {
        if (PROSE.has(key)) return "";
        return LABELS.has(key) && !label(value) ? "" : value;
      }
      if (Array.isArray(value)) return value.map(v => clean(v, key));
      if (!value || typeof value !== "object") return value;
      const out = Object.fromEntries(Object.entries(value).map(([k, v]) => [k, DRAWING.has(k) ? v : clean(v, k)]));
      if (value.label && !out.label && value.dates) out.dates = "";
      return out;
    };

    const geography = clean({ ...g, sources: undefined, nodes: undefined, events: undefined, spec: undefined, edges: undefined,
      unions: undefined, links: undefined, spans: undefined, ribbons: undefined, annotations: undefined, vignettes: undefined }, "");
    for (const key of Object.keys(geography)) if (geography[key] === undefined) delete geography[key];
    delete geography.chronology;
    if (g.sources) geography.sources = g.sources.map((s, i) => volumes[i] <= through ? s : "");

    if (g.nodes) {
      const here = new Set(nodes.map(n => n.id));
      geography.nodes = nodes;
      geography.edges = (g.edges || []).filter(e => told(e) && here.has(e.from) && here.has(e.to));
      geography.unions = (g.unions || []).filter(u => told(u) && u.partners.every(p => here.has(p)))
        .map(u => u.children ? { ...u, children: u.children.filter(c => here.has(c)) } : u);
    }
    if (g.events) {
      const here = new Set(events.map(e => e.id));
      // A loop is known when all of it is told. The page would otherwise name
      // it after its id, so no event may keep the tag of a hidden one.
      if (g.cycle?.loops) {
        const loops = g.cycle.loops.filter(l => l.eventIds?.length && l.eventIds.every(id => here.has(id)) && label(l.label || ""));
        geography.cycle = { ...geography.cycle, loops: loops.map(l => ({ ...l, note: "" })) };
      }
      const looped = new Set((geography.cycle?.loops || []).map(l => l.id));
      events = events.map(e => e.loopGroups?.some(l => !looped.has(l)) ? { ...e, loopGroups: e.loopGroups.filter(l => looped.has(l)) } : e);
      geography.links = (g.links || []).filter(l => told(l) && here.has(l.from) && here.has(l.to));
      geography.spans = (g.spans || []).filter(told);
      geography.ribbons = (g.ribbons || []).filter(told);
      // An axis names what happened. It stops where the told events stop.
      const segments = g.scale?.segments || [];
      const last = segments.findLastIndex(s => events.some(e => e.t >= s.t0 && e.t <= s.t1));
      if (last >= 0 && last < segments.length - 1) {
        const end = segments[last].t1;
        geography.scale = { ...g.scale, segments: segments.slice(0, last + 1).map((s, i) => i === last ? { ...s, breakAfter: false } : s) };
        geography.eras = (geography.eras || []).filter(e => !(e.t0 >= end));
        geography.spans = geography.spans.filter(s => !(s.t1 > end));
      }
      if (g.axis?.ticks) {
        const reached = t => { const s = segments.find(s => t >= s.t0 && t <= s.t1); return events.some(e => s ? e.t >= s.t0 && e.t <= s.t1 : e.t >= t); };
        geography.axis = { ...g.axis, ticks: g.axis.ticks.filter(k => reached(k.t) && label(k.label || "")) };
      }
    }
    if (marks.length) {
      const gone = new Set(marks.filter(m => m.id && (range(m) ? !told(m) : !label(m.name || m.title || m.label || ""))).map(m => m.id));
      const dated = marks.filter(m => m.mark === "card" && range(m) && centre(m));
      // A drawing without a date belongs to the card it stands beside.
      const besideHidden = m => {
        const at = (m.mark === "shape" || m.mark === "dot") && centre(m);
        if (!at || !dated.length) return false;
        const far = c => Math.hypot(centre(c)[0] - at[0], centre(c)[1] - at[1]);
        return !told(dated.reduce((best, c) => far(c) < far(best) ? c : best));
      };
      geography.spec = marks.filter(m => {
        if (m.id && gone.has(m.id) || range(m) && !told(m)) return false;
        if ([m.from, m.to].flat().some(id => typeof id === "string" && gone.has(id))) return false;
        return range(m) || !besideHidden(m) && [m.text, m.title, m.label].every(t => !t || label(t));
      });
    }
    if (marks.length) books = without(books, geography.spec);
    for (const key of ["annotations", "vignettes"]) if (g[key]) geography[key] = g[key].filter(told);
    if (g.dynamic) geography.dynamic = { ...geography.dynamic, presets: [] };
    if (g.events) {
      const acting = new Set([...events, ...(geography.spans || [])].flatMap(e => e.actors || []));
      const actors = (g.dynamic?.actors || []).filter(a => acting.has(a.id) || acting.has(a.label))
        .map(a => ({ ...a, label: knownName(a.label || "", face, { several: true, first: false, some }) })).filter(a => a.label);
      if (g.dynamic?.actors) geography.dynamic.actors = actors;
      geography.ribbons = geography.ribbons.map(r => r.label ? { ...r, label: knownName(r.label, face, { several: true, some }) } : r);
      // An actor without a button is named after the bare id in an event.
      const listed = new Set([...(g.dynamic?.actors || []), ...(g.ribbons || [])].flatMap(a => [a.id, a.label]));
      const free = new Set([...actors, ...geography.ribbons].flatMap(a => [a.id, a.label]));
      const cast = x => x.actors?.some(a => listed.has(a) ? !free.has(a) : !label(a)) ? { ...x, actors: x.actors.filter(a => listed.has(a) ? free.has(a) : label(a)) } : x;
      geography.events = events = events.map(cast);
      geography.spans = geography.spans.map(cast);
    }

    // A group keeps its colour. Its name waits until it is known.
    if (g.houses) geography.houses = geography.houses.filter(h => h.name || h.label || nodes.some(n => n.house === h.id))
      .map(h => h.name || h.label ? h : { ...h, name: "Others" });
    // An era opens with the first person known to live in it.
    if (geography.dynamic?.eras) {
      const lives = (n, era, i) => {
        const at = era.order ?? i, to = n._later ? 0 : 1;
        if (era.nodeIds) return era.nodeIds.includes(n.id);
        if (n.eraOrders?.length) return to ? n.eraOrders.includes(at) : at === Math.min(...n.eraOrders);
        if (n.eraSpan?.length === 2) return at >= n.eraSpan[0] && at <= n.eraSpan[to];
        return n.eraOrder === at || !!n.era && [era.id, era.label].includes(n.era);
      };
      const dated = n => n.eraOrders || n.eraSpan || n.eraOrder !== undefined || n.era;
      const open = new Set(eras.filter((era, i) => (era.nodeIds || g.nodes?.some(dated) ? nodes.some(n => lives(n, era, i)) : true) &&
        !(Math.min(...cites(era.dates)) > through && cites(era.dates).length)).map(e => e.id));
      geography.dynamic = { ...geography.dynamic, eras: geography.dynamic.eras.filter(e => (e.label || e.name) && open.has(e.id))
        .map(e => later(cites(e.dates)) ? { ...e, dates: "" } : e) };
    }

    // A painting fills as its reader goes on. A part that belongs to a later volume, or only to tours
    // of later volumes, is left out, and so is a small drawing whose nearest event is not yet told.
    const begun = new Map();
    for (const b of world.books || []) for (const r of b.routes) {
      const at = b.unit === "overview" ? Infinity : place(order, b.title), was = begun.get(r.name);
      begun.set(r.name, { at: Math.min(at < 0 ? Infinity : at, was?.at ?? Infinity), tour: !r.members && ![r.entity_id || []].flat().length });
    }
    const theirs = s => {
      const owners = (s.of || []).map(i => g.owners[i]), volume = owners.find(n => order.includes(n) && !begun.has(n));
      if (volume) return place(order, volume) <= through;
      const names = owners.filter(n => begun.has(n)), tours = names.filter(n => begun.get(n).tour);
      return !names.length || (tours.length ? tours : names).some(n => begun.get(n).at <= through);
    };
    const shown = new Set([...nodes, ...events].map(x => x.id)), charted = [...(g.nodes || []), ...(g.events || [])].filter(x => x.at);
    const reach = g.events ? 130 : 70;
    const beside = s => {
      if (!charted.length || charted.length === shown.size || !s.points?.length) return true;
      const xs = s.points.map(q => q[0]), ys = s.points.map(q => q[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      if (Math.max(x1 - x0, y1 - y0) > reach * 1.4) return true;
      const far = m => Math.hypot(m.at[0] - (x0 + x1) / 2, m.at[1] - (y0 + y1) / 2), near = charted.reduce((a, b) => far(b) < far(a) ? b : a);
      return far(near) > reach || shown.has(near.id);
    };
    // A name goes with its face: with the small parts round it that stand nearest to it.
    const credit = name => !!world.author && name.includes(world.author) || name === world.title || String(world.name).includes(name);
    const lone = new Set();
    if (g.standard === 3) {
      const titles = chart === "elevation" ? Object.entries(world.places?.titles || {}).filter(([name, t]) => t[4] === "plain" && !credit(name)) : [], parts = new Map(titles.map(([name]) => [name, [0, 0]]));
      for (const key of ["structures", "lines"]) if (g[key]) geography[key] = g[key].filter(s => {
        const kept = theirs(s) && beside(s), box = s.points?.length && [0, 1].map(i => { const v = s.points.map(q => q[i]); return [Math.min(...v), Math.max(...v)]; });
        if (!box || box.some(([a, b]) => b - a > 90)) return kept;
        const [x, y] = box.map(([a, b]) => (a + b) / 2), far = t => Math.hypot(t[0] - x, t[1] - y);
        let near = null;
        for (const [name, t] of titles) if (far(t) < 64 && (!near || far(t) < near[1])) near = [name, far(t)];
        if (near) { const n = parts.get(near[0]); n[0]++; n[1] += kept; }
        return kept;
      });
      for (const [name, [all, kept]] of parts) if (all > 3 && kept < all * 0.4) lone.add(name);
    }

    const p = world.places || {};
    const drawn = new Set([...nodes, ...events, ...cards].flatMap(x => [x._name || x.name, x.title]));
    const stands = g.nodes || g.events || chart === "diagram" ? name => drawn.has(name) : phrase;
    const pick = (group, keep) => Object.fromEntries(Object.entries(group || {}).filter(([name]) => keep(name)).map(([name, v]) => [call(name), v]));
    const settlements = pick(p.settlements, stands);
    const estimates = pick(p.estimates, stands);
    const details = pick(p.details, stands);
    // Who wrote the book is no secret. A caption waits for its volume, or for its words to be met.
    const caption = name => Object.hasOwn(p.reveal || {}, name) ? place(order, p.reveal[name]) <= through : credit(name) || phrase(name);
    const at = name => Object.hasOwn(settlements, name) || Object.hasOwn(estimates, name) || Object.hasOwn(details, name);
    copy.places = { ...p, settlements, estimates, details, regions: pick(p.regions, region), titles: pick(p.titles, name => caption(name) && !lone.has(name)),
      within: Object.fromEntries(Object.entries(p.within || {}).map(([a, b]) => [call(a), call(b)]).filter(([a, b]) => at(a) && at(b))),
      ...(p.ids ? { ids: pick(p.ids, name => at(call(name)) || caption(name) && Object.hasOwn(p.titles || {}, name)) } : {}) };
    // What a name tells waits for the last volume that it draws on, and its source line keeps to the
    // volumes that are read. A bare chapter belongs to the volume named before it.
    const readable = text => { let told = true; return text?.split(/\s*;\s*/).filter(part => { const c = cites(part); if (c.length) told = !later(c); return told; }).join("; "); };
    if (p.about) copy.places.about = Object.fromEntries(Object.entries(pick(p.about, name => at(call(name)) || Object.hasOwn(copy.places.titles, call(name)))).flatMap(([name, a]) => {
      const ripe = !a.note || !a.reveal || place(order, a.reveal) <= through, holds = (a.holds || []).map(call).filter(at);
      if (a.place) return at(call(a.place)) ? [[name, { place: call(a.place) }]] : [];
      if (a.stop) return books.some(b => b.routes.some(r => r.visits?.some(v => v.id === a.stop))) ? [[name, a]] : [];
      return ripe && a.note || holds.length ? [[name, { ...(ripe && a.note ? { note: a.note, locator: readable(a.locator), reveal: a.reveal } : {}), ...(holds.length ? { holds } : {}) }]] : [];
    }));
    if (world.land?.roads) copy.land = { ...world.land, roads: world.land.roads.map(r => r.name && !phrase(r.name) ? { ...r, name: undefined } : r) };
    // A note on a gap has no date, so it may name only what is known.
    const gap = x => !x.break || label(x.break) && !later(cites(x.break)) && !unread(x.break) ? x : { ...x, break: "The way between is not told here." };
    if (world.passages) copy.passages = [...world.passages, ...gaps].map(x => ({ ...gap(x), from: call(x.from), to: call(x.to), ...(x.names ? { names: x.names.map(walk) } : {}) }))
      .filter(x => at(x.from) && at(x.to));
    copy.books = books.map(retell);
    copy.geography = geography;
    // A sheet with almost nothing to show yet stays closed. An empty frame
    // would look like a fault.
    // A sheet of one later volume can say which one opens it.
    const ahead = (world.books || []).map(b => place(order, b.title));
    if (ahead.length && Math.min(...ahead) > through) copy._opensWith = order[Math.min(...ahead)];
    copy._closed = chart === "diagram" ? cards.length * 5 < marks.filter(m => m.mark === "card").length || !cards.length : g.nodes ? !nodes.length : g.events ? !events.length
      : !books.length;
    return copy;
  }

  function store(storage) {
    const all = () => {
      try {
        const value = JSON.parse(storage.getItem(KEY));
        return value && typeof value === "object" && !Array.isArray(value) ? value : {};
      } catch { return {}; }
    };
    return {
      get: series => { const all_ = all(); return Object.hasOwn(all_, series) && typeof all_[series] === "string" ? all_[series] : null; },
      set(series, title) {
        const next = all();
        if (title) next[series] = title; else delete next[series];
        try { storage.setItem(KEY, JSON.stringify(next)); return true; } catch { return false; }
      },
    };
  }

  const series = { KEY, place, readingOrder, threshold, volumesIn, numbersIn, sourceVolumes, maskWorld, store };
  if (typeof module !== "undefined" && module.exports) module.exports.series = series;
  else globalThis.MythographSeries = series;
})();
