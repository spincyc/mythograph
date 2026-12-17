// Open figures and studies over the library, and follow addresses that name a
// work. Each reading loads when asked for. A portable build has them inline.
((MR) => {
  const { $, esc } = MR;
  const cache = new Map();
  let inline, current;
  const button = (id, label) => `<button type="button" id="${id}">${esc(label)}</button>`;
  const entryFor = (kind, id) => MR.libraryEntries().find(e => e.kind === kind && (e.id === id || e.works?.some(w => w[0] === id)));

  async function load(path, html = false) {
    if (!cache.has(path)) {
      cache.set(path, fetch(path).then(response => {
        if (!response.ok) throw new Error("Unavailable " + path);
        return html ? response.text() : response.json();
      }).catch(error => {
        cache.delete(path);
        throw error;
      }));
    }
    return cache.get(path);
  }
  const figure = id => inline ? inline.figures[id] : load("data/figures/" + id + ".json");
  const study = id => inline ? inline.studies[id] : load("data/studies/" + id + ".html", true);
  const links = () => inline ? inline.links : load("data/links.json");
  MR.workLinks = links;

  function closeReader() {
    if ($("workPlateDialog").open) $("workPlateDialog").close();
    if ($("workReader").open) $("workReader").close();
    if (current) document.title = current.previousTitle;
    current = null;
    $("workArticle").replaceChildren();
  }

  // Fetch, then commit only if the reader still wants this. One request for a
  // file from an older edition also looks for the newer one.
  async function fetchFor(request, hash, { fromHash, stillWanted, beforeCommit }, what) {
    const token = ++MR.navToken;
    const live = () => token === MR.navToken && (!stillWanted || stillWanted());
    let data;
    try {
      data = await request();
    } catch {
      if (!live() || await MR.renewEdition?.(() => { if (!fromHash) history.pushState({ workFrom: true }, "", hash); })) return;
      if (live()) MR.showToast("Could not load " + what + ". Check your connection and retry.");
      return;
    }
    if (!live()) return;
    beforeCommit?.();
    if (!fromHash) history.pushState({ workFrom: true }, "", hash);
    const previousTitle = current?.previousTitle || document.title;
    closeReader();
    current = { previousTitle };
    return data;
  }
  const closeLabel = () => history.state?.workFrom ? "← Back" : "← Library";

  async function openFigure(entry, id, options = {}) {
    const { params = {} } = options;
    const data = await fetchFor(() => figure(entry.id), "#work/" + id, options, entry.title);
    if (!data) return;
    const about = data.works[id];
    document.title = about.title + " · " + MR.atlasData.title;
    $("workCrumb").textContent = entry.label;
    $("workClose").textContent = closeLabel();
    // One record can serve the parts of a series. Each has its own address.
    const parts = entry.works.length < 2 ? "" : `<nav class="work-parts" aria-label="${esc(entry.title)}">${entry.works.map(([to, name]) =>
      `<a href="#work/${to}" ${to === id ? 'aria-current="page"' : ""}>${esc(name)}</a>`).join("")}</nav>`;
    $("workArticle").innerHTML = `
      <h1 id="workTitle">${esc(about.title)}</h1>
      <p class="work-author">${esc(about.author)} · ${esc(about.edition)}</p>
      ${parts}<div id="volumePlates"></div>
      <div class="work-actions">${button("workBib", "Copy BibTeX")}${button("workCSL", "Copy CSL-JSON")}</div>`;
    const reader = $("workReader");
    reader.showModal();
    reader.scrollTop = 0;
    $("workClose").focus({ preventScroll: true });
    const volume = current.volume = MR.bindVolume(MR.volume.plates(data, id), params);
    if (params.point && !volume.citation()) MR.showToast("Unknown selection. Showing the figure from its usual start.");
    const cite = format => MR.copyCitation(volume.citation() || { id: "work-" + id, title: about.title, locator: MR.volume.names[data.figures[0].view], route: "#work/" + id }, format);
    $("workBib").onclick = () => cite("BibTeX");
    $("workCSL").onclick = () => cite("CSL-JSON");
    const nav = $("workArticle").querySelector(".work-parts");
    if (nav) nav.onclick = event => {
      const link = event.target.closest("a");
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.replaceState(history.state, "", link.hash);
      openFigure(entry, link.hash.slice(6), { fromHash: true });
    };
  }

  // A sandboxed frame cannot share the parent DOM. Supply local fonts and the
  // entry point inside its own document, including in the offline build.
  async function openStudy(entry, options = {}) {
    const { at } = options;
    let html = await fetchFor(() => study(entry.id), "#study/" + entry.id + (at ? "?at=" + at : ""), options, entry.label);
    if (!html) return;
    const name = entry.works.length === 1 ? entry.label + " · " + entry.title : entry.title;
    document.title = name + " · " + MR.atlasData.title;
    const section = entry.works.find(w => w[0] === at)?.[2];
    if (section) html = html.replace("</body>", () =>
      `<script>document.getElementById("${section}").scrollIntoView()<\/script></body>`);
    const frame = document.createElement("iframe");
    frame.id = "workPlate";
    frame.sandbox = "allow-scripts allow-popups allow-popups-to-escape-sandbox";
    $("workPlateTitle").textContent = frame.title = name;
    frame.srcdoc = html.replace("<style>", () => "<style>" + MR.shared.font);
    $("workPlateClose").textContent = closeLabel();
    $("workPlateDialog").appendChild(frame);
    $("workPlateDialog").showModal();
    $("workPlateClose").focus();
  }

  // Follow a plate, or a search result, from where it points.
  function openEntry(entry, hash = "", options = {}) {
    if (entry.kind === "bible") return MR.openBible("GEN", "11:31", "abraham");
    if (entry.kind === "study" && !entry.works) return MR.openStudies(entry.id);
    if (entry.kind === "study") return openStudy(entry, { ...options, at: MR.parseHashRoute(hash).params.at });
    const { worldId, params } = MR.parseHashRoute(hash), id = worldId.replace(/^work\//, "");
    return openFigure(entry, entry.works.some(w => w[0] === id) ? id : entry.works[0][0], { params, ...options });
  }

  // Addresses from before this library named any work in the register. Each
  // becomes the address of what it opens, so Back cannot return to it.
  async function openWork(id, params) {
    const drawn = entryFor("figure", id);
    if (drawn) return openFigure(drawn, id, { fromHash: true, params });
    let data;
    try {
      data = await links();
    } catch {
      return MR.showToast("Could not look up this address. Check your connection and retry.");
    }
    if (MR.parseHashRoute().worldId !== "work/" + id) return;
    const link = Object.hasOwn(data.works, id) && data.works[id];
    const settle = hash => history.replaceState(history.state, "", hash || location.pathname + location.search);
    if (link.sheet) return openVolume(link, params, settle);
    if (link.bible && MR.openBible) {
      settle();
      return MR.openBible(link.bible);
    }
    const reading = entryFor("study", id);
    if (reading) {
      settle("#study/" + reading.id + (reading.works.length > 1 ? "?at=" + id : ""));
      return openStudy(reading, { fromHash: true, at: id });
    }
    settle();
    const notice = $("libraryNotice");
    notice.innerHTML = link ? `<p><b>${esc(link.title)}</b> has no visual in the library.
        <a href="${esc(data.notes + link.notes)}" target="_blank" rel="noopener noreferrer">Read its research notes</a></p>`
      : "<p>This address names no work in the library.</p>";
    notice.insertAdjacentHTML("beforeend", '<button type="button" aria-label="Dismiss">×</button>');
    notice.lastChild.onclick = () => { notice.hidden = true; $("catalogFilter").focus(); };
    notice.hidden = false;
    $("library").scrollTop = 0;
  }

  // Open a collection at one volume, and at one journey and stop in it when
  // the address chose them.
  async function openVolume({ sheet, book, visit }, { view, point, stop }, settle) {
    const wanted = location.hash;
    await Promise.all((MR.shelves.get(MR.worldsById.get(sheet)?.title) || []).map(w => MR.ensureWorldLoaded(w))).catch(() => {});
    let trip;
    if (view === "paths" && point) {
      const rows = (MR.shelves.get(MR.worldsById.get(sheet)?.title) || []).filter(w => !MR.isDynamicChart(w)).flatMap(w =>
        (w.books || []).filter(b => !book || b.title === book).flatMap(b => b.routes.map(r =>
          ({ sheet: w.id, book: b, route: r, meta: b.title + " · " + r.time, label: r.name }))));
      trip = MR.volume.address(rows).find(r => r.key === point);
    }
    if (location.hash !== wanted) return;
    const hash = MR.formatHashRoute(trip?.sheet || sheet, visit && !trip ? { visit } : null);
    if (!await MR.openReading(hash, { fromHash: true })) return;
    settle(hash);
    const volume = trip?.book || !visit && MR.data.books.find(b => b.title === book);
    if (!volume) return;
    if (volume.series && volume.series !== MR.activeSeries) MR.selectSeries(volume.series);
    if (trip) {
      MR.routes = [];
      MR.previousName = trip.label;
    }
    MR.setBook(volume);
    $("books").querySelector(".vol-row.selected")?.scrollIntoView({ block: "nearest" });
    const index = Number(stop) - 1;
    if (trip && trip.route.stops[index]) MR.selectVisit({ book: trip.book, route: trip.route, index });
  }

  function workRoute({ worldId, params }) {
    if ($("bibleDialog").open) $("bibleDialog").close();
    const [, kind, id] = /^(work|study)\/(.+)$/.exec(worldId) || [];
    const home = ["", "library", "works", "atlases"].includes(worldId);
    if (!kind && !home) return void closeReader();
    if ($("compareDialog").open) $("compareDialog").close();
    if (kind !== "work" || !entryFor("figure", id)) closeReader();
    if ($("library").hidden && !(kind === "work" && !entryFor("figure", id))) MR.library({ keepAddress: true });
    if (home) {
      // "#works" and "#atlases" are the two halves of an earlier library.
      MR.showEntries(worldId === "works" ? { q: params.q } : params);
      const here = MR.libraryAddress();
      MR.updateUrlHash(here.worldId, { replace: true, params: here.params });
      MR.returnToEntry();
      return Promise.resolve();
    }
    if (kind === "work") return openWork(id, params);
    const entry = MR.libraryEntries().find(e => e.kind === "study" && e.id === id);
    if (entry?.works) return openStudy(entry, { fromHash: true, at: params.at });
    history.replaceState(history.state, "", location.pathname + location.search);
    if (entry) return Promise.resolve(MR.openStudies(id));
    MR.showToast("Unknown study. Choose one in the library.");
    return Promise.resolve();
  }

  MR.bindWorks = () => {
    const data = $("works-data");
    inline = data && JSON.parse(data.textContent);
    MR.openEntry = openEntry;
    MR.workRoute = workRoute;
    // A second click must not go back again before the first has landed.
    let leaving = 0;
    window.addEventListener("popstate", () => { leaving = 0; });
    const back = () => {
      if (Date.now() - leaving < 1000) return;
      if (history.state?.workFrom) {
        leaving = Date.now();
        return history.back();
      }
      closeReader();
      if ($("library").hidden) MR.library({ keepAddress: true });
      const { worldId, params } = MR.libraryAddress();
      MR.updateUrlHash(worldId, { replace: true, params });
    };
    $("workClose").onclick = $("workPlateClose").onclick = back;
    $("workReader").oncancel = $("workPlateDialog").oncancel = e => { e.preventDefault(); back(); };
    $("workPlateDialog").onclose = () => $("workPlate")?.remove();
    $("workPrint").onclick = () => window.print();
    window.addEventListener("resize", () => current?.volume?.resize());
    // A build of one figure, study or Bible book opens on it.
    const [only, more] = MR.libraryEntries();
    if (!location.hash && only && !more && !only.sheets && only.works)
      history.replaceState(null, "", only.kind === "figure" ? "#work/" + only.works[0][0] : "#study/" + only.id);
  };
})(_MR);
