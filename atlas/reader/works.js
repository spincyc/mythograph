// The library index is small. Open a subject's evidence table only when a
// reader asks for one of its works. A portable build has the same data inline.
((MR) => {
  const { $, esc, fold, option } = MR;
  const forms = {
    atlas: "Atlas", bible: "Bible book", journey: "Journey", sequence: "Sequence",
    witness: "Witnesses", exchange: "Exchange", kinship: "Kinship", comparison: "Comparison",
    setting: "Setting", catalogue: "Catalogue", stage: "Stage", ecology: "Ecology", listed: "Reading list",
  };
  const features = [
    ["piranesi", "house", "Explore the House", "Follow the tides through the halls."],
    ["hamlet", "stage", "Watch the play", "Who sees the king react?"],
    ["travels-of-mandeville", "voyage", "Trace a voyage", "When does Jerusalem come into view?"],
  ];
  const pageSize = 30;
  const selects = { subject: "workSubject", form: "workForm", theme: "workTheme", aid: "workAid", sort: "workSort" };
  const byTitle = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
  const cache = new Map();
  let inline, index, entries, byId, current, atlasMode = false, page = 1, query = "";
  const url = (w, key) => "#work/" + w.id + (key ? "?mark=" + key : "");
  const link = (href, label) => href ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>` : esc(label);
  const button = (id, label) => `<button type="button" id="${id}">${esc(label)}</button>`;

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

  function featured() {
    const box = $("workFeatured");
    if (!features.every(([id]) => byId.has(id))) return;
    const sprite = inline ? "" : "work-vignettes.svg";
    box.innerHTML = features.map(([id, art, action, note]) => {
      const w = byId.get(id);
      return `<a class="feature-${art}" href="${url(w)}">
        <span class="feature-copy"><small>${action} ↗</small>
        <strong>${esc(id === "travels-of-mandeville" ? "Mandeville" : w.title)}</strong>
        <span>${note}</span></span>
        <svg aria-hidden="true" viewBox="0 0 240 180"><use href="${sprite}#etch-${art}"/></svg>
      </a>`;
    }).join("");
    box.hidden = false;
  }

  function catalogAddress() {
    if (atlasMode) return { worldId: "atlases" };
    const params = {};
    if (query) params.q = query;
    for (const [key, field] of Object.entries(selects)) {
      const value = $(field).value;
      if (value && value !== "title") params[key] = value;
    }
    if (page > 1) params.page = String(page);
    return { worldId: Object.keys(params).length ? "works" : "", params };
  }

  function rememberCatalog(push = false) {
    const { worldId, params } = catalogAddress();
    MR.updateUrlHash(worldId, { replace: !push, params });
  }

  function listWorks() {
    const { subject, form, theme, aid, sort } = catalogAddress().params;
    const terms = fold(query).split(" ");
    const results = entries.filter(w => (!form || form === w.form) && (!theme || theme === w.theme) &&
      (!aid || w.aids.includes(aid)) && (!subject || subject === w.subject) && terms.every(t => w.text.includes(t)));
    const field = w => sort === "subject" ? index.subjects[w.subject] : sort === "author" ? w.author : w.sortTitle;
    results.sort((a, b) => byTitle.compare(field(a), field(b)) || byTitle.compare(a.sortTitle, b.sortTitle));
    const pages = Math.max(1, Math.ceil(results.length / pageSize));
    page = MR.clamp(page, 1, pages);
    const start = (page - 1) * pageSize;
    const visible = results.slice(start, start + pageSize);
    $("workCount").textContent = (visible.length ? (start + 1) + "–" + (start + visible.length) + " of " : "") +
      MR.count(results.length, "work");
    $("workReset").hidden = !(subject || form || theme || aid || query || sort);
    $("workList").innerHTML = visible.map(w =>
      `<a href="${url(w)}"><span class="work-name"><strong>${esc(w.title)}</strong>
        <span>${esc(w.author)}</span></span>
        <span class="work-group">${esc(w.author === index.subjects[w.subject] ? w.edition : index.subjects[w.subject])}</span>
        <span class="work-form">${esc(forms[w.form])}</span><span class="work-arrow" aria-hidden="true">→</span></a>`
    ).join("") || '<p>No works match these filters. Try a shorter title or clear the filters.</p>';
    for (const bar of document.querySelectorAll(".work-pages")) {
      bar.hidden = pages === 1;
      bar.innerHTML = `<button data-move="-1" aria-label="Previous page" ${page === 1 ? "disabled" : ""}>←</button>
        <select aria-label="Go to page">${Array.from({ length: pages }, (_, i) =>
          option(i + 1, "Page " + (i + 1) + " of " + pages)).join("")}</select>
        <button data-move="1" aria-label="Next page" ${page === pages ? "disabled" : ""}>→</button>`;
      bar.querySelector("select").value = page;
    }
  }

  function showCatalog(atlases, params) {
    atlasMode = atlases && MR.shelves.size > 0;
    $("library").classList.toggle("atlas-mode", atlasMode);
    $("showAtlases").setAttribute("aria-pressed", atlasMode);
    $("showWorks").setAttribute("aria-pressed", !atlasMode);
    for (const el of [$("catalogShell"), document.querySelector(".hero-bar-right"), document.querySelector(".catalog-controls")])
      el.hidden = !atlasMode;
    for (const el of [$("workDirectory"), $("workControls")]) el.hidden = atlasMode;
    $("workFeatured").hidden = atlasMode || !$("workFeatured").children.length;
    const input = $("catalogFilter");
    input.placeholder = atlasMode ? "Filter worlds, authors, regions…" : "Find a title, author or collection…";
    input.setAttribute("aria-label", atlasMode ? "Filter worlds in catalogue" : "Filter works in catalogue");
    $("total").textContent = atlasMode ? MR.count(MR.shelves.size, "world") + " · " + MR.count(MR.worlds.length, "sheet")
      : MR.count(entries.filter(w => w.form !== "listed").length, "work") + " · " +
        (entries.some(w => w.form === "listed") ? entries.filter(w => w.form === "listed").length + " on the reading list · " : "") +
        MR.count(Object.keys(index.subjects).length, "subject");
    if (atlasMode) {
      input.value = MR.catalogQuery || "";
      MR.applyCatalogView();
      MR.resumeThumbPump?.();
      return;
    }
    if (params) {
      query = params.q || "";
      page = Number.isSafeInteger(+params.page) ? +params.page : 1;
      for (const [key, field] of Object.entries(selects)) {
        $(field).value = params[key] || "";
        if ($(field).selectedIndex === -1) $(field).selectedIndex = 0;
      }
    }
    input.value = query;
    listWorks();
  }

  function workMatches(q) {
    const exact = [], related = [];
    for (const w of entries) {
      if (!w.text.includes(q)) continue;
      const matches = w.name === q ? exact : related;
      matches.push({ type: "Work", label: w.title, item: { id: w.id, name: w.author } });
    }
    return { exact, related };
  }

  function initCatalog() {
    entries = index.entries.map(w => ({
      ...w, name: fold(w.title), sortTitle: w.title.replace(/^(?:A|An|The) /i, "").replace(/^([1-4]) (.+)$/, "$2 $1"),
      text: fold([w.id, w.title, w.author, w.edition, index.groups[w.group], index.subjects[w.subject], w.heading].join(" ")),
    }));
    byId = new Map(entries.map(w => [w.id, w]));
    $("library").classList.add("has-works");
    document.querySelector(".hero-title-group h1").textContent = "The library";
    $("catalogTabs").hidden = false;
    $("showWorks").querySelector("span").textContent = entries.length;
    $("showAtlases").querySelector("span").textContent = MR.shelves.size;
    $("showAtlases").hidden = !MR.shelves.size;
    $("catalogFilter").closest(".catalog-filter-wrap").hidden = false;
    const options = (id, all, data) => {
      $(id).innerHTML = option("", all) + Object.entries(data).sort((a, b) =>
        byTitle.compare(a[1], b[1])).map(([k, v]) => option(k, v)).join("");
    };
    options("workSubject", "All subjects", index.subjects);
    options("workForm", "All forms", Object.fromEntries(entries.map(w => [w.form, forms[w.form]])));
    options("workTheme", "All themes", Object.fromEntries(entries.map(w => [w.theme, w.theme])));
    options("workAid", "All visual aids", Object.fromEntries(entries.flatMap(w =>
      w.aids.map(v => [v, MR.volume.names[v]]))));
    featured();
    showCatalog(false, {});
    MR.workMatches = workMatches;
    MR.catalogAddress = catalogAddress;
    MR.filterWorks = () => {
      if (atlasMode) return false;
      ++MR.navToken;
      query = $("catalogFilter").value;
      page = 1;
      listWorks();
      rememberCatalog();
      return true;
    };
    $("workControls").onchange = MR.filterWorks;
    $("workReset").onclick = () => {
      showCatalog(false, {});
      rememberCatalog();
      $("catalogFilter").focus();
    };
    for (const bar of document.querySelectorAll(".work-pages")) {
      function move(to) {
        page = to;
        listWorks();
        rememberCatalog();
        $("catalogTabs").scrollIntoView({ block: "start" });
        $("workList").firstElementChild.focus({ preventScroll: true });
      }
      bar.onchange = e => move(Number(e.target.value));
      bar.onclick = e => {
        if (e.target.dataset.move) move(page + Number(e.target.dataset.move));
      };
    }
    for (const tab of [$("showWorks"), $("showAtlases")]) tab.onclick = () => {
      ++MR.navToken;
      if (tab.getAttribute("aria-pressed") === "true") return;
      showCatalog(tab === $("showAtlases"));
      rememberCatalog(true);
    };
    function follow(event) {
      const a = event.target.closest("a");
      if (!a || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      openWork(a.hash.slice(6));
    }
    $("workList").onclick = $("workFeatured").onclick = follow;
  }

  function evidence(w, group) {
    const source = s => link(s.url, s.label);
    const refs = r => r.map(n => source(group.sources[n - 1])).join(" · ");
    const decisions = { correct: "Corrected", qualify: "Qualified", retain: "Retained", disputed: "Disputed" };
    const check = c => {
      const r = c.review;
      const finding = `<p>${esc(c.finding)}</p><p class="work-links">${refs(c.refs)}</p>`;
      const review = r && `<p><b>${decisions[r.decision]} · ${esc(r.evidence)} evidence</b></p>
        <p>${esc(r.resolution)}</p><p class="work-links">${r.sources.map(source).join(" · ")}</p>
        <details><summary>Earlier finding and sources</summary>${finding}</details>`;
      const verses = c.verses?.map(v => `<button data-verse="${esc(v)}">${esc(v)}</button>`).join("");
      return `<section><h3>${esc(c.at)}</h3>${review || finding}${verses || ""}</section>`;
    };
    const assigned = w.checks.map(n => group.checks[n - 1]);
    const context = group.readings.map(r =>
      `<section><p>${esc(r.case)}</p><p>${esc(r.counter)}</p><p><b>Assessment</b> · ${esc(r.judgment)}</p>
        <p class="work-links">${refs(r.refs)}</p></section>`).join("");
    return `<div class="work-sources">
      <p class="work-field"><b>${esc(w.field[0])}</b> · ${link(w.field[2], w.field[1])}</p>
      ${assigned.length ? "" : "<p>Checks cover the collection as a whole. No individual check is assigned to this work.</p>"}
      <details id="workEvidence" ${w.marks ? "" : "open"}><summary>${assigned.length ? "Evidence for this work" : "Collection evidence"} · ${assigned.length || group.checks.length}</summary>
        ${(assigned.length ? assigned : group.checks).map(check).join("")}</details>
      <details><summary>About the collection · ${esc(group.title)}</summary>
        ${context}<ol>${group.sources.map(s => "<li>" + source(s) + "</li>").join("")}</ol></details>
      <p class="work-links">${link(w.guideUrl, "Reading notes")} · ${link(group.dossier, "Research record")}</p>
    </div>`;
  }

  function draw(focus = false) {
    const { work, position } = current;
    const figure = $("workFigure");
    const compact = figure.clientWidth < 520;
    current.compact = compact;
    figure.innerHTML = MR.workFigure(work, position, { compact });
    const [cue, name, reading, status] = work.marks[position];
    $("workDetail").innerHTML = `<small>${position + 1} / ${work.marks.length} · ${esc(status)}</small>
      <h3>${esc(name)}</h3><b>${esc(cue)}</b><p>${esc(reading)}</p>`;
    $("workPrev").disabled = position === 0;
    $("workNext").disabled = position === work.marks.length - 1;
    if (focus) figure.querySelector('[data-mark="' + position + '"]').focus({ preventScroll: true });
  }

  function bindFigure(work) {
    const figure = $("workFigure");
    function select(position, focus = false) {
      if (!work.marks[position]) return;
      current.position = position;
      history.replaceState(history.state, "", url(work, work.keys[position]));
      draw(focus);
    }
    figure.onclick = event => {
      const mark = event.target.closest("[data-mark]");
      if (mark) select(+mark.dataset.mark);
    };
    figure.onkeydown = event => {
      const mark = event.target.closest("[data-mark]");
      if (!mark || event.altKey || event.metaKey || event.ctrlKey) return;
      const i = +mark.dataset.mark;
      const keys = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1,
        Home: 0, End: work.marks.length - 1, " ": i, Enter: i };
      if (Object.hasOwn(keys, event.key)) {
        event.preventDefault();
        select(keys[event.key], true);
      }
    };
    $("workPrev").onclick = () => select(current.position - 1);
    $("workNext").onclick = () => select(current.position + 1);
    $("workDownload").onclick = () => {
      const a = document.createElement("a");
      a.href = MR.urlFor(MR.workFigure(work, current.position));
      a.download = work.id + ".svg";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    };
    draw();
  }

  function figure(w) {
    return `<h2>${esc(w.question)}</h2><p class="work-opening">${esc(w.opening)}</p>
      <div class="work-reading">
        <div id="workFigure"></div>
        <div class="work-aside">
          <div id="workDetail" aria-live="polite"></div>
          <div class="work-steps">${button("workPrev", "← Previous")}${button("workNext", "Next →")}</div>
          <p class="work-limit"><b>Limits of the evidence</b><br>${esc(w.limit)}</p>
        </div>
      </div>
      <ol class="work-transcript">${w.marks.map(([cue, name, text, kind]) =>
        `<li><b>${esc(cue)} · ${esc(name)}</b> (${esc(kind)}) — ${esc(text)}</li>`).join("")}</ol>`;
  }

  // The marks of a listed work are notes from notices, so they stay as text.
  const jottings = w => `<h2>What is known so far</h2><p class="work-opening">${esc(w.opening)}</p>
    <ul class="work-jottings">${w.marks.map(([cue, name, text, kind]) =>
      `<li><b>${esc(name)}</b> · ${esc(cue)} <small>(${esc(kind)})</small><br>${esc(text)}</li>`).join("")}</ul>
    <p class="work-limit"><b>Limits of the evidence</b><br>${esc(w.limit)}</p>`;

  async function openPlate(w) {
    const [id, title, section] = w.plate;
    let html;
    try {
      html = inline ? inline.studies[id] : await load("data/works/" + id + ".html", true);
    } catch {
      return MR.showToast("Could not load the study. Check your connection and retry.");
    }
    if (current?.work !== w || $("workPlateDialog").open) return;
    const frame = document.createElement("iframe");
    frame.id = "workPlate";
    frame.sandbox = "allow-scripts allow-popups allow-popups-to-escape-sandbox";
    $("workPlateTitle").textContent = frame.title = title;
    // A sandboxed frame cannot share the parent DOM. Supply local fonts and
    // the entry point inside its own document, including in the offline build.
    if (section) html = html.replace("</body>", () =>
      `<script>document.getElementById("${section}").scrollIntoView()<\/script></body>`);
    frame.srcdoc = html.replace("<style>", () => "<style>" + MR.shared.font);
    $("workPlateDialog").appendChild(frame);
    $("workPlateDialog").showModal();
    $("workPlateClose").focus();
  }

  function closeReader() {
    if ($("workPlateDialog").open) $("workPlateDialog").close();
    if (!$("workReader").open) return;
    current.volume?.dispose();
    $("workReader").close();
    document.title = current.previousTitle;
    current = null;
    $("workArticle").replaceChildren();
  }

  function openNative(w, target, event, path) {
    if (w.bible) return MR.openBible(w.bible);
    const params = event ? { event } : !target && w.visit ? { visit: w.visit } : null;
    const hash = MR.formatHashRoute(target || w.atlas || w.sheet, params);
    return MR.openReading(hash, { beforeCommit: closeReader, stillWanted: () => current?.work === w }).then(opened => {
      if (!opened || (!w.book && !path) || params) return;
      const book = path ? MR.data.books[path.bi] : MR.data.books.find(b => b.title === w.book);
      if (!book) return;
      if (book.series && book.series !== MR.activeSeries) MR.selectSeries(book.series);
      if (path) {
        MR.routes = [];
        MR.previousName = path.label;
      }
      MR.setBook(book);
      $("books").querySelector(".vol-row.selected")?.scrollIntoView({ block: "nearest" });
    });
  }

  function renderReader(w, group, position, land, view, point, stop) {
    const reader = $("workReader");
    current?.volume?.dispose();
    current = { work: w, position, previousTitle: current?.previousTitle || document.title };
    document.title = w.title + " · " + MR.atlasData.title;
    $("workCrumb").textContent = index.subjects[w.subject] + "  /  " + forms[byId.get(w.id).form];
    $("workClose").textContent = history.state?.workFrom ? "← Back" : "← Library";
    $("workArticle").innerHTML = `
      <h1 id="workTitle">${esc(w.title)}</h1>
      <p class="work-author">${esc(w.author)} · ${esc(w.edition)}</p>
      <div id="volumePlates"></div>
      ${w.basis ? jottings(w) : w.marks ? figure(w) : ""}
      <div class="work-actions">
        ${w.plate ? button("workStudy", "Explore · " + w.plate[1] + " →") : ""}
        ${w.marks && !w.basis ? button("workDownload", "Download SVG") : ""}
        ${button("workBib", "Copy BibTeX")}${button("workCSL", "Copy CSL-JSON")}
      </div>${evidence(w, group)}`;
    if (!reader.open) reader.showModal();
    reader.scrollTop = 0;
    $("workClose").focus({ preventScroll: true });
    current.volume = MR.bindVolume(w, land, (id, event, path) => openNative(w, id, event, path), view, point, stop);
    if (w.marks && !w.basis) bindFigure(w);
    if (!w.marks || w.sheet) $("workOpen").onclick = () => openNative(w);
    if (w.plate) $("workStudy").onclick = () => openPlate(w);
    $("workArticle").onclick = event => {
      const verse = event.target.dataset.verse;
      if (verse) MR.openBible(...verse.split(" "));
    };
    const cite = format => {
      const selection = current.volume.citation();
      if (selection) return MR.copyCitation(selection, format);
      const key = w.keys?.[current.position];
      MR.copyCitation({ id: "work-" + w.id + (key ? "-" + key : ""), title: w.title,
        locator: "Reading " + w.guide + (key ? " · " + w.marks[current.position][0] : ""), route: url(w, key) }, format);
    };
    $("workBib").onclick = () => cite("BibTeX");
    $("workCSL").onclick = () => cite("CSL-JSON");
  }

  async function openWork(id, { fromHash = false, mark, view, point, stop, beforeCommit, stillWanted } = {}) {
    const token = ++MR.navToken;
    const live = () => token === MR.navToken && (!stillWanted || stillWanted());
    const item = byId.get(id);
    if (!item) {
      if (fromHash) closeReader();
      return MR.showToast("Unknown work. Choose a title in the library.");
    }
    let section, land;
    try {
      section = inline ? inline.sections[item.subject] : await load("data/works/" + item.subject + ".json");
      const { aid, basis } = section.records[id];
      if (!basis && MR.volume.tables(aid).atlas?.some(p => p.lon !== undefined)) {
        try { land = inline ? inline.land : await load("data/work-land.json"); }
        catch { if (live()) MR.showToast("Coastlines unavailable. Showing the setting index."); }
      }
    } catch {
      if (!live() || await MR.renewEdition?.(() => { if (!fromHash) history.pushState({ workFrom: true }, "", url({ id })); })) return;
      if (live()) MR.showToast("Could not load this work. Check your connection and retry.");
      return;
    }
    if (!live()) return;
    const w = section.records[id];
    const position = mark ? w.keys?.indexOf(mark) : 0;
    if (!(position >= 0)) {
      if (fromHash) closeReader();
      return MR.showToast("Unknown selection in " + w.title + ".");
    }
    beforeCommit?.();
    if (!fromHash) {
      // Retrying a failed link should not add a duplicate to Back history.
      if (MR.parseHashRoute().worldId === "work/" + w.id) history.replaceState(history.state, "", url(w));
      else history.pushState({ workFrom: true }, "", url(w));
    }
    renderReader(w, section.groups[w.group], position, land, view, point, stop);
    if (mark && !w.basis) $("workFigure").scrollIntoView({ block: "nearest" });
    if (point && !w.basis && !current.volume.citation()) MR.showToast("Unknown visual selection. Showing the nearest available view.");
  }

  function workRoute({ worldId, params }) {
    if ($("bibleDialog").open) $("bibleDialog").close();
    if (worldId.startsWith("work/")) {
      if (current && worldId !== "work/" + current.work.id) closeReader();
      if ($("compareDialog").open) $("compareDialog").close();
      return openWork(worldId.slice(5), { fromHash: true, mark: params.mark, view: params.view, point: params.point, stop: params.stop });
    }
    const last = current?.work;
    closeReader();
    if (worldId !== "works" && worldId !== "atlases" && worldId) return;
    if ($("compareDialog").open) $("compareDialog").close();
    if ($("library").hidden) MR.library({ keepAddress: true });
    const here = catalogAddress();
    if (MR.formatHashRoute(here.worldId, here.params) !== MR.formatHashRoute(worldId, params))
      showCatalog(worldId === "atlases", params);
    if (last && !history.state?.finder && !atlasMode) {
      const row = $("workList").querySelector('[href="' + url(last) + '"]');
      if (!$("library").contains(document.activeElement)) row?.focus({ preventScroll: true });
    }
    return Promise.resolve();
  }

  MR.bindWorks = async () => {
    const data = $("works-data");
    if (!data && !MR.atlasData._worksUrl) return;
    try {
      inline = data && JSON.parse(data.textContent);
      index = inline ? inline.index : await load(MR.atlasData._worksUrl);
    } catch {
      $("catalogTabs").hidden = false;
      $("showAtlases").hidden = true;
      $("showWorks").textContent = "Retry loading works";
      $("showWorks").onclick = () => location.reload();
      MR.showToast("The work index could not load." + (MR.shelves.size ? " Atlases are still available." : ""));
      return;
    }
    initCatalog();
    MR.openWork = openWork;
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
      rememberCatalog();
    };
    $("workClose").onclick = back;
    $("workReader").oncancel = e => { e.preventDefault(); back(); };
    $("workPrint").onclick = () => window.print();
    let printing;
    window.addEventListener("beforeprint", () => {
      const sources = $("workEvidence");
      if (sources && !sources.open) {
        printing = sources;
        sources.open = true;
      }
    });
    window.addEventListener("afterprint", () => {
      if (printing) printing.open = false;
      printing = null;
    });
    $("workPlateClose").onclick = () => $("workPlateDialog").close();
    $("workPlateDialog").onclose = () => $("workPlate")?.remove();
    window.addEventListener("resize", () => {
      current?.volume.resize();
      if (current?.work.marks && !current.work.basis && current.compact !== ($("workFigure").clientWidth < 520)) draw();
    });
    if (!location.hash && entries.length === 1) history.replaceState(null, "", url(entries[0]));
  };
})(_MR);
