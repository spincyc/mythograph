// The library. Atlas collections, figures, studies and the Bible reader share
// one wall of plates, and an index of the same entries by title.
((MR) => {
  const { map, renderer, esc, $, clamp, fold, option } = MR;

  const KINDS = { map: "Maps", tree: "Family trees", timeline: "Timelines", diagram: "Diagrams",
    figure: "Figures", study: "Studies", bible: "Bible", research: "Research only" };
  const SINGLE = { figure: "Figure", study: "Study" };
  const CHART_KIND = { genealogy: "tree", timeline: "timeline", diagram: "diagram" };
  const byTitle = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
  const mounted = new Map();
  let allWorks = false, records, loading, moreObserver;
  let entries = [], view = "plates", kind = "", shelf = "", query = "", opened;

  function chartKeyFor(item) {
    const ch = item.geography?.chart || item.chart || "land";
    const isSurvey = Boolean(item.geography?.survey ?? item.survey);
    return ch === "land" && isSurvey ? "survey" : ch;
  }
  const kindOf = sheet => CHART_KIND[chartKeyFor(sheet)] || "map";
  function sheetLabel(sheet) {
    const orbital = sheet.geography?.orbits?.length || sheet.orbital;
    return { survey: "City map", stars: orbital ? "Orbits" : "Star chart", elevation: "Cross-section", genealogy: "Family tree",
      timeline: "Timeline", diagram: "Diagram" }[chartKeyFor(sheet)] || "Map";
  }

  // Set the single works among the collections, a kind at a time, so that the
  // first plates already show what the library holds.
  function arrange(shelves, singles) {
    const queues = Object.values(Object.groupBy(singles, e => e.kind)), mixed = [];
    while (queues.some(q => q.length)) for (const q of queues) if (q.length) mixed.push(q.shift());
    const list = [...shelves.slice(0, 1), ...mixed.splice(0, 3)], rest = shelves.slice(1);
    const step = Math.max(1, Math.floor(rest.length / (mixed.length + 1)));
    rest.forEach((e, i) => {
      list.push(e);
      if ((i + 1) % step === 0 && mixed.length) list.push(mixed.shift());
    });
    return [...list, ...mixed];
  }

  // The first collection, then one large plate in every nine or so. Beyond the
  // first they take the trees, diagrams and timelines, whose lettering needs
  // the room. The places suit rows of four and of two.
  const large = i => [0, 11].includes(i % 18);
  const turn = ["map", "tree", "diagram", "timeline"];

  // Star charts look alike side by side. Where one follows another, show a map
  // of one of its planets or cities if the collection has one.
  const charted = sheet => sheet && chartKeyFor(sheet) === "stars";
  function plateFor(e, big, nth, last) {
    if (!e.sheets) return e.views?.find(v => v.kind === kind) || e.views?.[0] || null;
    const wanted = kind || (big && turn[nth % turn.length]);
    return wanted && e.sheets.find(s => kindOf(s) === wanted) ||
      charted(last) && charted(e.sheets[0]) && e.sheets.find(s => kindOf(s) === "map" && !charted(s)) || e.sheets[0];
  }

  function address() {
    const params = {};
    if (allWorks) params.scope = "all";
    if (kind) params.kind = kind;
    if (shelf) params.shelf = shelf;
    if (query.trim()) params.q = query.trim();
    if (view !== "plates") params.view = view;
    return { worldId: Object.keys(params).length ? "library" : "", params };
  }

  const hrefFor = (e, id) => e.kind === "figure" ? "#work/" + id : "#study/" + e.id + (e.works.length > 1 ? "?at=" + id : "");
  function addressFor(e, sheet) {
    if (e.workId) return "#work/" + e.workId;
    if (e.sheets) return "#" + sheet.id;
    if (e.views) return hrefFor(e, e.works[0][0]) + (sheet === e.views[0] ? "" : "?view=" + sheet.view);
    if (e.kind === "study") return (e.works || $("studies-data") ? "#study/" : "studies.html#") + e.id;
    return $("bible-data") ? "#bible/GEN/11:31" : "bible.html#GEN/11:31/Map/abraham";
  }

  // One pill per destination. Keep the full sheet title in the accessible
  // name, and number repeated kinds so every map remains one click away.
  function partsFor(e, href) {
    const parts = [];
    if (e.sheets) {
      const used = {};
      for (const sheet of e.sheets) {
        const type = kindOf(sheet), name = { map: "Map", tree: "Kin", timeline: "Timeline", diagram: "Diagram" }[type];
        const ordinal = used[type] = (used[type] || 0) + 1;
        parts.push(["#" + sheet.id, name + (ordinal > 1 ? " " + ordinal : ""), MR.shortMapLabel(sheet)]);
      }
    } else if (!e.workId && e.works?.length > 1) {
      for (const [id, name] of e.works) parts.push([hrefFor(e, id), name]);
    } else if (e.views?.length > 1) {
      for (const v of e.views) parts.push([hrefFor(e, e.workId || e.works[0][0]) + "?view=" + v.view, v.label]);
    } else {
      parts.push([href, SINGLE[e.kind] || (e.kind === "bible" ? "Bible" : "Research notes")]);
    }
    for (const extra of e.extras || []) parts.push([hrefFor(extra, e.workId), SINGLE[extra.kind]]);
    return parts;
  }

  function mountedPlate(sheet, img, eager = false) {
    const src = sheet?.img || img || sheet?._thumbUrl;
    const attr = src?.endsWith(".svg.json") ? "data-plate" : "src";
    if (src) return `<img ${attr}="${esc(src)}" width="700" height="480" alt="" loading="${eager ? "eager" : "lazy"}" decoding="async">`;
    return '<canvas width="0" height="0" aria-hidden="true"></canvas>';
  }

  function renderEntry(e, sheet, big) {
    // A volume can have both an atlas and a study or figure. In a filtered
    // view, put the requested visual on the card and keep the other links.
    const alternate = e.extras?.find(part => part.kinds.has(kind));
    const visual = alternate || e;
    if (alternate) sheet = plateFor(alternate, false, 0);
    const href = alternate ? hrefFor(alternate, e.workId) : addressFor(e, sheet);
    const n = visual.sheets?.length;
    const label = n > 1 ? view === "index" ? n + " sheets" : sheetLabel(sheet) + " · 1 of " + n + " sheets"
      : n ? sheetLabel(sheet) : visual.kind === "bible" ? e.chapters || "Bible" : visual.kind === "research" ? "Research only"
      : SINGLE[visual.kind] + " · " + (kind && sheet?.kind === kind ? sheet.label : visual.label);
    const parts = partsFor(e, alternate ? "#work/" + e.workId : href);
    const el = document.createElement("li");
    const textOnly = !alternate && (e.kind === "research" || e.chapters);
    el.className = "holding" + (big ? " large" : "") + (textOnly ? " text-only" : "");
    if (e.workId) el.dataset.work = e.workId;
    const plate = view === "index" || textOnly ? ""
      : `<span class="plate">${mountedPlate(sheet, visual.img)}</span>`;
    const single = parts.length === 1 && href === parts[0][0];
    const pills = `<span class="holding-parts">${parts.map(([to, name, detail]) => {
      if (single) return `<span>${esc(name)}</span>`;
      const title = e.title + " · " + name + (detail ? " · " + detail : "");
      return `<a href="${esc(to)}" aria-label="${esc(title)}" title="${esc(title)}">${esc(name)}</a>`;
    }).join("")}</span>`;
    el.innerHTML = `<a href="${esc(href)}">${plate}
      <strong>${esc(e.title)}</strong> <span class="holding-author">${esc(e.author)}</span>
      <span class="holding-kind" data-kind="${n ? kindOf(sheet) : visual.kind}">${esc(label)}</span>
      ${e.question ? `<span class="holding-question">${esc(e.question)}</span>` : ""}
      ${single ? pills + "</a>" : "</a>" + pills}`;
    mounted.set(el, e);
    e.el = el;
    observePlate(el, sheet);
    return el;
  }

  // Keep the filter index independent of the DOM. A query sees every work,
  // even when only the first rows have been mounted.
  function indexEntry(e, order) {
    const subjects = (e.sheets || []).flatMap(s => [s.name, sheetLabel(s), ...(s._series || []),
      ...(e.workId ? [] : s._titles || s.books?.map(b => b.title) || []), ...(s.regions || Object.keys(s.places?.regions || {}))]);
    const parts = e.workId ? [] : (e.works || []).map(w => w[1]);
    if (!e.workId && e.kind === "bible") parts.push(...(MR.atlasData.bible || []).flatMap(b => [b[1], b[2]]));
    e.order = order;
    e.text = fold([e.title, e.author, e.category, e.label, e.question, ...parts, ...subjects, ...[...e.kinds].map(k => KINDS[k])].join(" "));
    e.name = fold(e.title);
    e.sortTitle = e.title.replace(/^(?:An?|The) /, "");
  }

  // Individual volumes retain their #work destinations, even when their
  // visual belongs to an entire series. A research record gets no mock map.
  function workEntries({ register, works }) {
    const sheets = new Map(), readings = new Map();
    for (const e of entries) {
      for (const sheet of e.sheets || []) sheets.set(sheet.id, e);
      for (const [id] of e.works || []) readings.set(id, e);
    }
    const bible = entries.find(e => e.kind === "bible");
    return register.map((w, i) => {
      const reading = readings.get(w.id);
      const code = works[w.id]?.bible;
      const source = sheets.get(w.sheet) || (code && bible) || reading || { kind: "research", kinds: ["research"] };
      const extras = reading && source !== reading ? [reading] : [];
      const item = { ...source, workId: w.id, title: w.title, author: w.author, category: w.category,
        question: w.question || (source.title === w.title ? source.question : undefined), extras,
        kinds: new Set([...source.kinds, ...extras.flatMap(e => [...e.kinds])]) };
      if (code) item.chapters = MR.count(MR.atlasData.bible.find(([id]) => id === code)[4].length, "chapter");
      delete item.el;
      indexEntry(item, i);
      return item;
    });
  }

  async function loadRegister() {
    if (loading) return;
    loading = true;
    try {
      records = workEntries(await MR.workLinks());
    } catch {
      if (!allWorks) return;
      filter({ allWorks: false });
      MR.showToast("Could not load all works. Check your connection and retry.");
      return;
    } finally {
      loading = false;
    }
    if (allWorks) applyCatalogView();
  }

  // A persistent button is also the observer target and the keyboard fallback.
  // Carry the current shelf across a batch boundary, including its sticky title.
  function renderBatches(shown) {
    const list = $("shelves"), more = $("catalogMore");
    const grouped = view !== "plates";
    const layout = view === "index" ? "index" : "plates";
    const wall = !grouped && !allWorks && shown.length > 5;
    const classes = layout + (shown.length < 5 ? " few" : "");
    list.className = grouped ? "grouped" : classes;
    moreObserver?.disconnect();
    moreObserver = null;
    for (const e of mounted.values()) {
      detachPlate(e.el);
      delete e.el;
    }
    mounted.clear();
    list.replaceChildren();
    let start = 0, nth = 0, last, group, container = list;

    function append(count, focus = false) {
      const end = Math.min(start + count, shown.length);
      let first;
      for (let i = start; i < end; i++) {
        const e = shown[i], big = wall && large(i);
        if (grouped) {
          const name = view === "index" ? fold(e.sortTitle)[0].toUpperCase().replace(/[0-9]/, "#") : e.category;
          if (group !== name) {
            group = name;
            const section = document.createElement("li");
            section.className = "shelf";
            section.innerHTML = `<h2>${esc(group)}</h2><ul class="${classes}"></ul>`;
            list.append(section);
            container = section.lastElementChild;
          }
        }
        last = plateFor(e, big, nth, wall && last);
        const el = renderEntry(e, last, big);
        container.append(el);
        first ||= el.firstElementChild;
        if (big) nth++;
      }
      start = end;
      more.hidden = start >= shown.length;
      if (more.hidden) moreObserver?.disconnect();
      if (focus) first?.focus();
    }
    append(48);
    more.onclick = () => append(36, true);
    if (!more.hidden && typeof IntersectionObserver !== "undefined") {
      moreObserver = new IntersectionObserver(([entry], observer) => {
        if (observer === moreObserver && entry.isIntersecting) append(36);
      }, { root: $("library"), rootMargin: "400px" });
      moreObserver.observe(more);
    }
  }

  function applyCatalogView() {
    const pending = allWorks && !records;
    const source = allWorks ? records || [] : entries;
    const words = fold(query).split(" ").filter(Boolean);
    const shown = source.filter(e => (!kind || e.kinds.has(kind)) && (!shelf || e.category === shelf) &&
      words.every(w => e.text.includes(w)));
    const alphabetical = (a, b) => byTitle.compare(a.sortTitle, b.sortTitle) || a.order - b.order;
    if (view === "index") shown.sort(alphabetical);
    else if (view === "subject") shown.sort((a, b) => byTitle.compare(a.category, b.category) || alphabetical(a, b));
    else if (words.length) shown.sort((a, b) => b.name.includes(words.join(" ")) - a.name.includes(words.join(" ")));
    else if (allWorks) shown.sort((a, b) => /^\d/.test(a.sortTitle) - /^\d/.test(b.sortTitle) || alphabetical(a, b));
    renderBatches(shown);
    for (const b of $("kinds").children) {
      b.hidden = b.dataset.kind === "research" && !allWorks;
      b.setAttribute("aria-pressed", String(b.dataset.kind === kind));
    }
    for (const b of $("viewMode").children) b.setAttribute("aria-pressed", String(b.dataset.mode === view));
    for (const b of $("catalogScope").children) b.setAttribute("aria-pressed", String((b.dataset.scope === "all") === allWorks));
    $("categories").value = shelf;
    const filtered = Boolean(kind || shelf || words.length);
    $("catalogReset").hidden = !filtered;
    $("catalogMatchCount").textContent = pending ? "Loading all works…" : !shown.length ? "Nothing in the library matches." : filtered ? shown.length + " of " + source.length : "";
    $("catalogStatus").hidden = !filtered && !pending;
    $("catalogDeeper").hidden = pending || Boolean(shown.length) || !words.length;
    if (pending) loadRegister();
  }

  // Filters stay in the address. When Back restores an unchanged catalogue,
  // leave its mounted batches intact so the original link can regain focus.
  function showEntries(params = {}) {
    const before = JSON.stringify(address());
    allWorks = Boolean(MR.atlasData.catalogue && params.scope === "all");
    kind = Object.hasOwn(KINDS, params.kind) && (params.kind !== "research" || allWorks) ? params.kind : "";
    shelf = entries.some(e => e.category === params.shelf) ? params.shelf : "";
    query = params.q || "";
    view = ["index", "subject"].includes(params.view) ? params.view : "plates";
    $("catalogFilter").value = query;
    if (!mounted.size || before !== JSON.stringify(address())) applyCatalogView();
  }
  function filter(change) {
    ({ kind = kind, shelf = shelf, query = query, view = view, allWorks = allWorks } = change);
    if (!allWorks && kind === "research") kind = "";
    applyCatalogView();
    const { worldId, params } = address();
    MR.updateUrlHash(worldId, { replace: true, params });
  }

  function buildDiscovery() {
    const { catalogue, bible } = MR.atlasData;
    if (!catalogue) return;
    const { works, tours, comparisons, themes } = catalogue;
    const studies = entries.filter(e => e.kind === "study").length;
    for (const [id, count] of Object.entries({ openTours: tours, openCompare: comparisons, openTaxonomy: themes,
      openVisualStudies: studies, openScripture: bible?.length })) {
      if (count) $(id).querySelector("span").textContent = count;
    }
    $("openVisualStudies").hidden = !studies;
    $("openVisualStudies").onclick = () => {
      $("catalogFilter").value = "";
      filter({ allWorks: false, kind: "study", shelf: "", query: "" });
      $("libraryBar").scrollIntoView();
      $("kinds").querySelector('[data-kind="study"]').focus({ preventScroll: true });
    };
    $("openScripture").hidden = !bible;
    $("openScripture").onclick = () => MR.openBible();
    $("catalogScope").hidden = false;
    $("catalogScope").lastElementChild.textContent = "All " + works + " works";

    const features = ["piranesi", "the-wire", "war-and-peace"].map(id =>
      entries.find(e => e.id === id || e.sheets?.[0].id === id)).filter(e => e?.question);
    if (!features.length) return;
    $("featured").hidden = false;
    const choice = $("featureChoice"), link = $("featureLink");
    choice.innerHTML = features.map(e => `<button type="button">${esc(e.title)}</button>`).join("");
    function feature(e) {
      [...choice.children].forEach((button, i) => button.setAttribute("aria-pressed", String(features[i] === e)));
      const sheet = e.sheets?.[0];
      detachPlate(link);
      link.href = "#work/" + (e.works?.[0][0] || sheet.id);
      link.innerHTML = `<span class="plate">${mountedPlate(sheet, e.img, true)}</span>
        <span class="feature-copy"><strong>${esc(e.title)}</strong>
        <span>${esc(e.question)}</span><b>Open reading <span aria-hidden="true">→</span></b></span>`;
      observePlate(link, sheet);
    }
    [...choice.children].forEach((button, i) => { button.onclick = () => feature(features[i]); });
    feature(features[0]);
  }

  function buildLibrary() {
    const { atlasData, shelves } = MR;
    document.title = $("libraryTitle").textContent = atlasData.title;
    const collections = [...shelves].map(([title, sheets]) => ({ kind: "atlas", title, author: sheets[0].author || "",
      question: atlasData.catalogue?.questions[title], category: sheets[0].category, sheets, kinds: new Set(sheets.map(kindOf)) }));
    const singles = (atlasData.library || []).map(e => ({ ...e, kinds: new Set([e.kind, ...(e.views || []).flatMap(v => v.kind || [])]) }));
    entries = arrange(collections, singles);
    entries.forEach(indexEntry);

    const present = Object.keys(KINDS).filter(k => entries.some(e => e.kinds.has(k)));
    $("kinds").hidden = present.length < 2;
    if (atlasData.catalogue) present.push("research");
    $("kinds").innerHTML = ["", ...present].map(k =>
      `<button type="button" data-kind="${k}" aria-pressed="false">${k ? KINDS[k] : "All"}</button>`).join("");
    const shelved = [...new Set(entries.map(e => e.category))].sort(byTitle.compare);
    $("categories").innerHTML = option("", "All shelves") + shelved.map(name => option(name, name)).join("");
    $("categories").hidden = shelved.length < 2;
    $("libraryBar").hidden = entries.length < 2;
    bindCanvases();
    buildDiscovery();
    showEntries();
  }

  // Hosted previews use the sheet decoder, but never load a sheet. Keep
  // each blob URL alive only while its card is mounted, including when a
  // filter changes before a slow request finishes.
  let previews;
  const requests = new WeakMap();
  async function showPreview(image) {
    previews?.unobserve(image);
    if (!image.isConnected || image.src || requests.has(image)) return;
    const controller = new AbortController();
    requests.set(image, controller);
    try {
      const response = await fetch(image.dataset.plate, { signal: controller.signal });
      if (!response.ok) throw Error("Preview unavailable");
      const { svg } = await MR.unpack(await response.json());
      if (image.isConnected && !controller.signal.aborted)
        image.src = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    } catch {
      // Leave the title and link usable offline. Retry on the next mount.
    } finally {
      requests.delete(image);
    }
  }

  function detachPlate(el) {
    const canvas = el.querySelector("canvas");
    if (canvas) seen.unobserve(canvas);
    const image = el.querySelector("img[data-plate]");
    if (!image) return;
    previews?.unobserve(image);
    requests.get(image)?.abort();
    if (image.src) URL.revokeObjectURL(image.src);
  }

  // Only standalone builds draw thumbnails. A weak association lets discarded
  // plates, including those in earlier batches, release their canvas buffers.
  const canvasSheets = new WeakMap();
  let seen;
  function observePlate(el, sheet) {
    const image = el.querySelector("img[data-plate]");
    if (image) {
      if (typeof IntersectionObserver === "undefined" || image.loading === "eager")
        return queueMicrotask(() => showPreview(image));
      previews ??= new IntersectionObserver(list => {
        for (const { target, isIntersecting } of list) if (isIntersecting) showPreview(target);
      }, { root: $("library"), rootMargin: "1100px 0px" });
      return previews.observe(image);
    }
    const canvas = el.querySelector("canvas");
    if (!canvas) return;
    canvasSheets.set(canvas, sheet);
    seen.observe(canvas);
  }

  function bindCanvases() {
    if (!MR.worlds.some(w => !w._thumbUrl)) return;
    const queue = new Set();
    let scheduled = false;
    function draw(canvas) {
      const w = Math.round(clamp(canvas.clientWidth, 160, 700) * clamp(window.devicePixelRatio || 1, 1, 2));
      if (canvas.width >= w) return;
      canvas.width = w;
      canvas.height = Math.round(w * 960 / 1400);
      const sheet = canvasSheets.get(canvas), styles = map.stylesFor(sheet);
      const style = sheet.geography.preferDark && Object.hasOwn(styles, "relief") ? "relief" : Object.keys(styles)[0];
      renderer.renderThumbnail(canvas, { ...sheet, assets: MR.shared }, style, null, w, canvas.height, sheet.preview);
    }
    function pump(deadline) {
      scheduled = false;
      const start = performance.now();
      for (const canvas of queue) {
        if ($("library").hidden) return;
        queue.delete(canvas);
        if (canvas.isConnected) draw(canvas);
        if (performance.now() - start > 14 || deadline?.timeRemaining() < 4) break;
      }
      schedule();
    }
    function schedule() {
      if (scheduled || !queue.size || $("library").hidden) return;
      scheduled = true;
      if (typeof requestIdleCallback === "function") requestIdleCallback(pump, { timeout: 250 });
      else setTimeout(pump, 16);
    }
    seen = typeof IntersectionObserver === "undefined" ? { observe(canvas) { queue.add(canvas); schedule(); }, unobserve() {}, disconnect() {} }
      : new IntersectionObserver(list => {
        for (const { target, isIntersecting } of list) if (isIntersecting) queue.add(target);
        schedule();
      }, { rootMargin: "300px" });
    MR.resumeThumbPump = () => {
      if ($("library").hidden) return;
      seen.disconnect();
      for (const canvas of $("library").querySelectorAll("canvas")) seen.observe(canvas);
    };
  }

  function releaseCatalogueMemory() {
    for (const canvas of $("library").querySelectorAll("canvas")) canvas.width = canvas.height = 0;
  }

  // Figures and studies for the search box. A result for one season or one
  // book opens the part that concerns it.
  function entryMatches(q) {
    const exact = [], related = [];
    for (const e of entries) {
      if (!e.works) continue;
      const own = [e.title, e.label].map(fold);
      const parts = e.works.map(([id, name]) => [id, name, [name, e.title + " " + name].map(fold)]);
      const part = parts.find(p => p[2].includes(q)) || !own.some(n => n.includes(q)) && parts.find(p => p[2].some(n => n.includes(q)));
      if (!part && !own.some(n => n.includes(q)) && !fold(e.author).includes(q)) continue;
      const hit = { type: SINGLE[e.kind], label: e.title, item: { name: e.label }, entry: e,
        hash: part ? hrefFor(e, part[0]) : "", ...(part && part[1] !== e.title ? { matchedName: part[1] } : {}) };
      (own.includes(q) || part?.[2]?.includes(q) ? exact : related).push(hit);
    }
    return { exact, related };
  }

  // Back to the plate that was opened. A hidden list forgets where it stood.
  function returnToEntry() {
    if (!opened?.link.isConnected) return;
    $("library").scrollTop = opened.top;
    opened.link.focus({ preventScroll: true });
    opened = null;
  }

  function bindCatalogueEvents() {
    $("catalogScope").onclick = e => {
      const b = e.target.closest("button");
      if (b) filter({ allWorks: b.dataset.scope === "all" });
    };
    $("kinds").onclick = e => {
      const b = e.target.closest("button");
      if (b) filter({ kind: b.dataset.kind });
    };
    $("viewMode").onclick = e => {
      const b = e.target.closest("button");
      if (b) filter({ view: b.dataset.mode });
    };
    $("categories").onchange = e => filter({ shelf: e.target.value });
    $("catalogFilter").oninput = e => filter({ query: e.target.value });
    $("catalogDeeper").onclick = () => MR.find({ query: query.trim() });
    $("catalogReset").onclick = () => {
      $("catalogFilter").value = "";
      filter({ kind: "", shelf: "", query: "" });
      $("catalogFilter").focus();
    };
    $("featureLink").onclick = $("shelves").onclick = event => {
      const link = event.target.closest("a");
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      const e = mounted.get(link.closest(".holding"));
      opened = { link, top: $("library").scrollTop };
      $("libraryNotice").hidden = true;
      if (link === $("featureLink")) return;
      if (e.workId && /^#(work|study)\//.test(link.hash)) return;
      event.preventDefault();
      if (e.sheets) MR.openReading(link.hash, { preserveReturnStack: false });
      else MR.openEntry(e, link.hash);
    };
  }

  MR.chartKeyFor = chartKeyFor;
  MR.releaseCatalogueMemory = releaseCatalogueMemory;
  MR.buildLibrary = buildLibrary;
  MR.bindCatalogueEvents = bindCatalogueEvents;
  MR.libraryEntries = () => entries;
  MR.libraryAddress = address;
  MR.showEntries = showEntries;
  MR.entryMatches = entryMatches;
  MR.returnToEntry = returnToEntry;
})(_MR);
