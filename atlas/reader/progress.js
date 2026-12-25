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

// The volumes of a series and the order they are read in. Everything here is
// pure. A volume is named by its title, because a title outlives any position
// in a list.
(() => {
  "use strict";
  const plainText = s => String(s ?? "").normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();

  // Reading orders that no sheet gives. A `bookOrder` on a sheet outranks them.
  // Malazan's sheets list its volumes as the story runs, and nobody begins there.
  const STATED = {
    Malazan: ["Gardens of the Moon", "Deadhouse Gates", "Memories of Ice", "Blood Follows", "House of Chains", "Midnight Tides",
      "The Healthy Dead", "Night of Knives", "The Bonehunters", "Reaper’s Gale", "The Lees of Laughter’s End", "Return of the Crimson Guard",
      "Toll the Hounds", "Dust of Dreams", "Crack’d Pot Trail", "Stonewielder", "The Crippled God", "Orb Sceptre Throne", "The Wurms of Blearmouth",
      "Forge of Darkness", "Blood and Bone", "Assail", "Fall of Light", "Dancer’s Lament", "The Fiends of Nightmaria", "Deadhouse Landing",
      "Kellanved’s Reach", "The God Is Not Willing", "Upon a Dark of Evil Overlords", "Forge of the High Mage", "No Life Forsaken", "Legacies of Betrayal"],
    // The two prequels came last, and they tell who the Hunter is.
    "The Coldfire Trilogy": ["Black Sun Rising", "When True Night Falls", "Crown of Shadows", "Nightborn: Coldfire Rising", "Dominion"],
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
    const stated = (own.length ? own : [STATED[worlds[0]?.title] || []]).map(list => list.filter(t => known.has(t)));
    const order = new Set([...stated, ...lists].sort((a, b) => b.length - a.length)[0] || []);
    const best = stated.sort((a, b) => b.length - a.length)[0] || [];
    const base = best.length > 1 && best.length >= order.size ? best : [...order];
    const two = t => lists.some(l => l.includes(t) && l.some(o => o !== t && heading(o) === heading(t)));
    return [...new Set([...base, ...lists.flat().filter(t => place(base, t) < 0 || two(t))])];
  }

  const series = { place, readingOrder };
  if (typeof module !== "undefined" && module.exports) module.exports.series = series;
  else globalThis.MythographSeries = series;
})();
