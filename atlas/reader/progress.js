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
  // A title shared with the whole collection names no single volume.
  const isVolume = (book, world) => book.unit !== "overview" && book.title !== world.title;

  // Reading order. A timeline states it when it differs from story order.
  // Otherwise the longest list of volumes gives it and the rest follow.
  function readingOrder(worlds) {
    const lists = worlds.map(w => (w.books || []).filter(b => isVolume(b, w)).map(b => b.title));
    const known = new Set(lists.flat());
    const stated = worlds.map(w => (w.geography?.dynamic?.bookOrder || []).filter(t => known.has(t)));
    const order = new Set([...stated, ...lists].sort((a, b) => b.length - a.length)[0] || []);
    const best = stated.sort((a, b) => b.length - a.length)[0] || [];
    const base = best.length > 1 && best.length >= order.size ? best : [...order];
    return [...new Set([...base, ...lists.flat()])];
  }

  // The volume of each cited source, by the longest title its citation holds.
  function sourceVolumes(sources, order) {
    const titles = order.map((t, i) => [` ${plainText(t)} `, i]).sort((a, b) => b[0].length - a[0].length);
    return (sources || []).map(source => {
      const text = ` ${plainText(typeof source === "string" ? source : JSON.stringify(source))} `;
      return titles.find(([title]) => text.includes(title))?.[1] ?? Infinity;
    });
  }

  // [the volume that first mentions a thing, the volume that makes all of its
  // text safe], as positions in the reading order. Nothing known gives null.
  function threshold(item, order, volumes = []) {
    const at = title => order.indexOf(title) < 0 ? Infinity : order.indexOf(title);
    if (item.reveal !== undefined) return [at(item.reveal_from ?? item.reveal), at(item.reveal)];
    const cited = item.books?.length ? item.books.map(at) : (item.refs || []).map(i => volumes[i] ?? Infinity);
    return cited.length ? [Math.min(...cited), Math.max(...cited)] : null;
  }

  const PROSE = new Set(["note", "description", "basis", "uncertainty", "travel", "text", "epithet", "context",
    "summary", "epigraph", "subtitle", "desc", "detail"]);
  const LABELS = new Set(["name", "label", "shortLabel", "sublabel", "title", "properLabel", "labelA", "labelB",
    "innerLabel", "secondaryCalendarLabel", "storyLabel", "faction", "world"]);
  // Scales, calendars and keys describe the drawing, not the story.
  const DRAWING = new Set(["scale", "calendar", "keyLabels", "axis", "styles"]);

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
    const volumes = sourceVolumes(g.sources, order);
    const range = item => threshold(item, order, volumes);
    const met = item => { const r = range(item); return !!r && r[0] <= through; };
    const told = item => { const r = range(item); return !!r && r[1] <= through; };
    const books = (world.books || []).filter(b => isVolume(b, world) && order.indexOf(b.title) >= 0 && order.indexOf(b.title) <= through);
    const copy = { ...world, books, _from: world, _through: through };

    const nodes = (g.nodes || []).filter(met).map(n => told(n) ? n : {
      ...n, note: "", epithet: "", era: "", dates: "", locator: "", aliases: [], forms: (n.forms || []).filter(told),
      refs: (n.refs || []).filter(i => volumes[i] <= through), _later: order[range(n)[1]] || "a later volume",
    });
    const events = (g.events || []).filter(told);
    const marks = Array.isArray(g.spec) ? g.spec : [];
    const cards = marks.filter(m => range(m) && told(m));

    // Whatever the reader has met by name, in one searchable string.
    const read = plainText([
      ...order.slice(0, through + 1), world.name,
      ...books.flatMap(b => b.routes.flatMap(r => [r.name, r.note, r.time, ...(r.stops || []), ...(r.aliases || []), ...(r.members || []),
        ...(r.visits || []).flatMap(v => [v.place, v.label, v.note])])),
      ...nodes.flatMap(n => [n.name, n.epithet, n.note]), ...events.flatMap(e => [e.name, e.note, e.date]),
      ...cards.flatMap(m => [m.name, m.title, m.text, m.note]),
    ].flat().filter(Boolean).join(" "));
    const words = new Set(read.split(" "));
    const phrase = name => !!plainText(name) && ` ${read} `.includes(` ${plainText(name)} `);
    const later = order.slice(through + 1).map(plainText);
    const label = text => !later.some(t => ` ${plainText(text)} `.includes(` ${t} `)) && (String(text).match(/\p{Lu}[\p{L}\p{M}’'-]*/gu) || []).flatMap(w => plainText(w).split(" "))
      .every(w => w.length < 3 || SMALL.has(w) || words.has(w));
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
      geography.events = events;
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
    for (const key of ["annotations", "vignettes"]) if (g[key]) geography[key] = g[key].filter(told);
    if (g.dynamic) {
      const acting = new Set([...events, ...(geography.spans || [])].flatMap(e => e.actors || []));
      geography.dynamic = { ...geography.dynamic, presets: [],
        ...(g.dynamic.actors ? { actors: g.dynamic.actors.filter(a => acting.has(a.id) || acting.has(a.label)) } : {}) };
    }

    // A group keeps its colour. Its name waits until it is known.
    if (g.houses) geography.houses = geography.houses.filter(h => h.name || h.label || nodes.some(n => n.house === h.id))
      .map(h => h.name || h.label ? h : { ...h, name: "Others" });
    if (geography.dynamic?.eras) geography.dynamic = { ...geography.dynamic, eras: geography.dynamic.eras.filter(e => e.label || e.name) };

    const p = world.places || {};
    const drawn = new Set([...nodes, ...events, ...cards].flatMap(x => [x.name, x.title]));
    const stands = g.nodes || g.events || chart === "diagram" ? name => drawn.has(name) : phrase;
    const pick = (group, keep) => Object.fromEntries(Object.entries(group || {}).filter(([name]) => keep(name)));
    const settlements = pick(p.settlements, stands);
    const estimates = pick(p.estimates, stands);
    const details = pick(p.details, stands);
    const place = name => Object.hasOwn(settlements, name) || Object.hasOwn(estimates, name) || Object.hasOwn(details, name);
    copy.places = { ...p, settlements, estimates, details, regions: pick(p.regions, region), titles: pick(p.titles, phrase),
      within: Object.fromEntries(Object.entries(p.within || {}).filter(([a, b]) => place(a) && place(b))),
      ...(p.ids ? { ids: pick(p.ids, place) } : {}) };
    if (world.land?.roads) copy.land = { ...world.land, roads: world.land.roads.map(r => r.name && !phrase(r.name) ? { ...r, name: undefined } : r) };
    if (world.passages) copy.passages = world.passages.filter(x => place(x.from) && place(x.to));
    copy.geography = geography;
    // A sheet with almost nothing to show yet stays closed. An empty frame
    // would look like a fault.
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

  const series = { KEY, isVolume, readingOrder, threshold, sourceVolumes, maskWorld, store };
  if (typeof module !== "undefined" && module.exports) module.exports.series = series;
  else globalThis.MythographSeries = series;
})();
