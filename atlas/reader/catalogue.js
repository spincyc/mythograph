// The library. Atlas collections, figures, studies and the Bible reader share
// one wall of plates, and an index of the same entries by title.
((MR) => {
  const { map, renderer, esc, $, clamp, fold, option } = MR;

  const KINDS = { map: "Maps", tree: "Family trees", timeline: "Timelines", diagram: "Diagrams",
    figure: "Figures", study: "Studies", bible: "Bible" };
  const SINGLE = { figure: "Figure", study: "Study" };
  const CHART_KIND = { genealogy: "tree", timeline: "timeline", diagram: "diagram" };
  const byTitle = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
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
    if (kind) params.kind = kind;
    if (shelf) params.shelf = shelf;
    if (query.trim()) params.q = query.trim();
    if (view !== "plates") params.view = view;
    return { worldId: Object.keys(params).length ? "library" : "", params };
  }

  function paint(e, sheet) {
    const link = e.el.firstElementChild;
    // A work with several figures opens at the one on show.
    if (e.sheets) link.hash = sheet.id;
    else if (e.views) link.hash = "work/" + e.works[0][0] + (sheet === e.views[0] ? "" : "?view=" + sheet.view);
    const n = e.sheets?.length;
    const label = n > 1 ? view === "index" ? n + " sheets" : sheetLabel(sheet) + " · 1 of " + n + " sheets" : n ? sheetLabel(sheet) : e.kind === "bible" ? "Bible" : SINGLE[e.kind] + " · " + (kind && sheet?.kind === kind ? sheet.label : e.label);
    const box = e.el.querySelector(".holding-kind");
    box.textContent = label;
    box.dataset.kind = e.sheets ? kindOf(sheet) : e.kind;
    if (e.shown === sheet) return;
    e.shown = sheet;
    const src = sheet?.img || e.img || sheet?._thumbUrl;
    const plate = link.querySelector(".plate");
    if (src) plate.innerHTML = `<img src="${esc(src)}" width="700" height="480" alt="" loading="lazy" decoding="async">`;
    else {
      plate.innerHTML = '<canvas width="0" height="0"></canvas>';
      e.canvas = plate.firstChild;
      e.drawn = 0;
    }
  }

  function applyCatalogView() {
    const words = fold(query).split(" ").filter(Boolean);
    const shown = entries.filter(e => (!kind || e.kinds.has(kind)) && (!shelf || e.category === shelf) &&
      words.every(w => e.text.includes(w)));
    if (view === "index") shown.sort((a, b) => byTitle.compare(a.sortTitle, b.sortTitle) || a.order - b.order);
    else if (words.length) shown.sort((a, b) => b.name.includes(words.join(" ")) - a.name.includes(words.join(" ")));
    const list = $("shelves");
    list.className = view;
    const wall = view === "plates" && shown.length > 5;
    list.classList.toggle("few", view === "plates" && shown.length < 5);
    let nth = 0, last;
    shown.forEach((e, i) => {
      const big = wall && large(i);
      e.el.classList.toggle("large", big);
      paint(e, last = plateFor(e, big, nth, wall && last));
      if (big) nth++;
    });
    list.replaceChildren(...shown.map(e => e.el));
    for (const b of $("kinds").children) b.setAttribute("aria-pressed", String(b.dataset.kind === kind));
    for (const b of $("viewMode").children) b.setAttribute("aria-pressed", String(b.dataset.mode === view));
    $("categories").value = shelf;
    const filtered = Boolean(kind || shelf || words.length);
    $("catalogReset").hidden = !filtered;
    $("catalogMatchCount").textContent = !shown.length ? "Nothing in the library matches." : filtered ? shown.length + " of " + entries.length : "";
    $("catalogStatus").hidden = !filtered;
    // The list knows titles. A name from inside a sheet needs the search.
    $("catalogDeeper").hidden = Boolean(shown.length) || !words.length;
    MR.resumeThumbPump?.();
  }

  // Filters stay in the address, so Back and a shared link return to them.
  function showEntries(params = {}) {
    kind = Object.hasOwn(KINDS, params.kind) ? params.kind : "";
    shelf = entries.some(e => e.category === params.shelf) ? params.shelf : "";
    query = params.q || "";
    view = params.view === "index" ? "index" : "plates";
    $("catalogFilter").value = query;
    applyCatalogView();
  }
  function filter(change) {
    ({ kind = kind, shelf = shelf, query = query, view = view } = change);
    applyCatalogView();
    const { worldId, params } = address();
    MR.updateUrlHash(worldId, { replace: true, params });
  }

  const hrefFor = (e, id) => e.kind === "figure" ? "#work/" + id : "#study/" + e.id + (e.works.length > 1 ? "?at=" + id : "");
  function buildEntry(e) {
    const href = e.sheets ? "#" + e.sheets[0].id
      : e.kind === "figure" ? "#work/" + e.works[0][0]
      : e.kind === "study" ? (e.works || $("studies-data") ? "#study/" : "studies.html#") + e.id
      : $("bible-data") ? "#bible/GEN/11:31" : "bible.html#GEN/11:31/Map/abraham";
    const parts = e.sheets ? e.sheets.map(s => ["#" + s.id, MR.shortMapLabel(s)])
      : (e.works || []).map(([id, name]) => [hrefFor(e, id), name]);
    e.el = document.createElement("li");
    e.el.className = "holding";
    e.el.innerHTML = `<a href="${esc(href)}"><span class="plate"></span>
      <strong>${esc(e.title)}</strong> <span class="holding-author">${esc(e.author)}</span> <span class="holding-kind"></span></a>` +
      (parts.length > 1 ? `<span class="holding-parts">${parts.map(([to, name]) => `<a href="${esc(to)}">${esc(name)}</a>`).join(" ")}</span>` : "");
    e.text = fold([e.title, e.author, e.category, e.label, e.question, ...parts.map(p => p[1]), ...[...e.kinds].map(k => KINDS[k]),
      ...(e.sheets || []).flatMap(s => [s.name, sheetLabel(s), ...(s._series || []), ...(s._titles || s.books?.map(b => b.title) || []),
        ...(s.regions || Object.keys(s.places?.regions || {}))]),
      ...(e.kind === "bible" ? (MR.atlasData.bible || []).flatMap(b => [b[1], b[2]]) : [])].join(" "));
    e.name = fold(e.title);
    e.sortTitle = e.title.replace(/^(?:An?|The) /, "");
  }

  function buildLibrary() {
    const { atlasData, shelves } = MR;
    document.title = $("libraryTitle").textContent = atlasData.title;
    const kicker = document.querySelector(".kicker");
    kicker.textContent = atlasData.subtitle;
    kicker.hidden = !atlasData.subtitle;
    const collections = [...shelves].map(([title, sheets]) => ({ kind: "atlas", title, author: sheets[0].author || "",
      category: sheets[0].category, sheets, kinds: new Set(sheets.map(kindOf)) }));
    const singles = (atlasData.library || []).map(e => ({ ...e, kinds: new Set([e.kind, ...(e.views || []).flatMap(v => v.kind || [])]) }));
    entries = arrange(collections, singles);
    entries.forEach((e, i) => { e.order = i; buildEntry(e); });

    const present = Object.keys(KINDS).filter(k => entries.some(e => e.kinds.has(k)));
    $("kinds").hidden = present.length < 2;
    $("kinds").innerHTML = ["", ...present].map(k =>
      `<button type="button" data-kind="${k}" aria-pressed="false">${k ? KINDS[k] : "All"}</button>`).join("");
    const shelved = [...new Set(entries.map(e => e.category))].sort(byTitle.compare);
    $("categories").innerHTML = option("", "All shelves") + shelved.map(name => option(name, name)).join("");
    $("categories").hidden = shelved.length < 2;
    $("libraryBar").hidden = entries.length < 2;
    bindCanvases();
    showEntries();
  }

  // The single-file edition holds every sheet, so it draws the plates itself
  // as they come into view. Other builds load them as images.
  function bindCanvases() {
    if (!MR.worlds.some(w => !w._thumbUrl)) return;
    const queue = new Set();
    let scheduled = false;
    function draw(e) {
      const w = Math.round(clamp(e.canvas.clientWidth, 160, 700) * clamp(window.devicePixelRatio || 1, 1, 2));
      if (e.drawn >= w) return;
      e.drawn = e.canvas.width = w;
      e.canvas.height = Math.round(w * 960 / 1400);
      const sheet = e.shown, styles = map.stylesFor(sheet);
      const style = sheet.geography.preferDark && Object.hasOwn(styles, "relief") ? "relief" : Object.keys(styles)[0];
      renderer.renderThumbnail(e.canvas, { ...sheet, assets: MR.shared }, style, null, w, e.canvas.height, sheet.preview);
    }
    function pump(deadline) {
      scheduled = false;
      const start = performance.now();
      for (const e of queue) {
        if ($("library").hidden) return;
        queue.delete(e);
        if (e.canvas?.isConnected) draw(e);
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
    const seen = new IntersectionObserver(list => {
      for (const { target, isIntersecting } of list) {
        const e = entries.find(e => e.el === target);
        if (isIntersecting && e.canvas && view === "plates") queue.add(e);
      }
      schedule();
    }, { rootMargin: "300px" });
    MR.resumeThumbPump = () => {
      if ($("library").hidden) return;
      // Observing again reports an entry that is already in view.
      for (const e of entries) {
        seen.unobserve(e.el);
        if (e.el.isConnected && e.sheets) seen.observe(e.el);
      }
    };
  }

  // A sheet needs the memory more than plates nobody can see.
  function releaseCatalogueMemory() {
    for (const e of entries) if (e.canvas) e.drawn = e.canvas.width = e.canvas.height = 0;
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
      (own.includes(q) || part?.[2].includes(q) ? exact : related).push(hit);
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
    $("shelves").onclick = event => {
      const link = event.target.closest("a");
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      const e = entries.find(e => e.el.contains(link));
      opened = { link, top: $("library").scrollTop };
      $("libraryNotice").hidden = true;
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
