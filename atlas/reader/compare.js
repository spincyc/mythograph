// Live 15 Cross-Corpus Comparative Atlases modal (#compareDialog), lazy loader, and reversible navigation.
((MR) => {
  const { esc, $, fold } = MR;

  const DOMAIN_TABS = [
    { id: "", short: "All 15", full: "All domains" },
    { id: "Power & Institutions", short: "Power", full: "Power & Institutions" },
    { id: "Time & Causality", short: "Time", full: "Time & Causality" },
    { id: "Reading, Witnesses & Architecture", short: "Reading", full: "Reading, Witnesses & Architecture" },
  ];

  const EVIDENCE_LABELS = {
    primary: "Primary",
    secondary: "Secondary",
    disputed: "Disputed",
    inferred: "Inferred",
  };

  const CHART_LABELS = {
    timeline: "Timeline",
    diagram: "Diagram",
    genealogy: "Genealogy",
    elevation: "Elevation",
    stars: "Star Chart",
    land: "Map",
    bible: "Bible",
  };

  const DYNAMIC_PARAM_KEYS = new Set([
    "preset",
    "proj",
    "projection",
    "books",
    "domain",
    "actor",
    "phase",
    "phaseId",
    "loop",
    "loopId",
    "links",
    "linkFilter",
    "alt",
    "variantDate",
    "trace",
    "traceEventId",
    "tracks",
    "trackIds",
    "fit",
    "fitAxes",
    "mode",
    "panel",
    "panelId",
    "focus",
    "focusId",
    "dir",
    "direction",
    "depth",
    "lens",
    "edgeLens",
    "era",
    "eraIndex",
    "eramode",
    "eraMode",
    "forms",
    "showForms",
    "dissolve",
    "dissolveErased",
    "step",
    "hops",
    "filters",
    "filterIds",
  ]);

  const cmpState = {
    data: null,
    promise: null,
    domain: "",
    query: "",
    activeId: "",
    primaryOnly: false,
    highlightIdx: -1,
    searchTimer: 0,
    copyTimer: 0,
  };

  function loadComparisons() {
    if (cmpState.data) return Promise.resolve(cmpState.data);
    if (MR.comparisonsData) {
      cmpState.data = MR.comparisonsData;
      return Promise.resolve(cmpState.data);
    }
    const inline = $("comparisons-data");
    if (inline && inline.textContent) {
      try {
        const parsed = JSON.parse(inline.textContent);
        inline.textContent = "";
        cmpState.data = parsed;
        MR.comparisonsData = parsed;
        return Promise.resolve(parsed);
      } catch (err) {
        return Promise.reject(err);
      }
    }
    if (cmpState.promise) return cmpState.promise;
    const url = MR.atlasData?._comparisonsUrl || "data/comparisons.json";
    cmpState.promise = fetch(url)
      .then((resp) => {
        if (!resp.ok) throw new Error(`Could not load comparative atlases (HTTP ${resp.status})`);
        return resp.json();
      })
      .then((payload) => {
        cmpState.data = payload;
        MR.comparisonsData = payload;
        return payload;
      })
      .catch((err) => {
        cmpState.promise = null;
        throw err;
      });
    return cmpState.promise;
  }

  function domainShort(domain) {
    const hit = DOMAIN_TABS.find((t) => t.id === domain);
    return hit ? hit.short : domain || "";
  }

  function atlasMatchesQuery(atlas, qFold) {
    if (!qFold) return true;
    const hay = [
      atlas.title,
      atlas.domain,
      atlas.question,
      atlas.methodNote,
      ...(atlas.entries || []).flatMap((e) => [
        e.work,
        e.targetLabel,
        e.localCalendarOrScope,
        e.locator,
        e.quoteOrFact,
        e.facet || "",
        e.chart || "",
      ]),
    ].join(" ");
    return fold(hay).includes(qFold);
  }

  function entryMatchesQuery(entry, qFold) {
    if (!qFold) return true;
    const hay = [
      entry.work,
      entry.targetLabel,
      entry.localCalendarOrScope,
      entry.locator,
      entry.quoteOrFact,
      entry.facet || "",
      entry.chart || "",
    ].join(" ");
    return fold(hay).includes(qFold);
  }

  function filteredAtlases() {
    const all = cmpState.data?.atlases || [];
    const qFold = fold(cmpState.query);
    return all.filter((a) => (!cmpState.domain || a.domain === cmpState.domain) && atlasMatchesQuery(a, qFold));
  }

  function renderDomainPills() {
    const wrap = $("compareDomains");
    if (!wrap) return;
    const all = cmpState.data?.atlases || [];
    const total = all.length || 15;
    if (wrap.children?.length === DOMAIN_TABS.length) {
      for (const btn of wrap.children) {
        btn.setAttribute("aria-pressed", String((btn.dataset.cmpDomain || "") === cmpState.domain));
      }
      return;
    }
    wrap.innerHTML = DOMAIN_TABS.map((t) => {
      const cnt = t.id ? all.filter((a) => a.domain === t.id).length : total;
      const label = t.id ? `${t.short} <small>${cnt}</small>` : `All ${total}`;
      const active = cmpState.domain === t.id;
      return `<button type="button" class="cmp-dom-btn" data-cmp-domain="${esc(t.id)}" aria-pressed="${active}" title="${esc(t.full)}">${label}</button>`;
    }).join("");
  }

  function renderCompareBody() {
    const body = $("compareBody");
    if (!body) return;
    if (!cmpState.data) {
      body.innerHTML = '<div class="cmp-loading">Loading comparative atlases…</div>';
      return;
    }

    const list = filteredAtlases();
    if (!list.length) {
      body.innerHTML = `<div class="cmp-empty">
        <p>No comparative lenses match “${esc(cmpState.query)}”.</p>
        <button type="button" class="quiet-btn" data-cmp-reset>Reset filters</button>
      </div>`;
      return;
    }

    let active = list.find((a) => a.id === cmpState.activeId);
    if (!active) {
      active = list[0];
      cmpState.activeId = active.id;
      cmpState.highlightIdx = -1;
    }
    const activePos = list.indexOf(active);
    const qFold = fold(cmpState.query);
    const rawEntries = active.entries || [];
    const hasNonPrimary = rawEntries.some((e) => e.evidence !== "primary");
    const visibleEntries = rawEntries
      .map((entry, idx) => ({ entry, idx }))
      .filter(({ entry }) => !cmpState.primaryOnly || entry.evidence === "primary");
    const hiddenByPrimary = rawEntries.length - visibleEntries.length;

    const railHtml = list
      .map((a, idx) => {
        const sel = a.id === active.id;
        return `<button type="button" class="cmp-lens-item${sel ? " is-active" : ""}" data-cmp-atlas="${esc(a.id)}" aria-current="${sel ? "true" : "false"}">
          <span class="cmp-lens-meta">
            <span class="cmp-lens-dom">${esc(domainShort(a.domain))}</span>
            <span class="cmp-lens-cnt">${a.entries.length}</span>
          </span>
          <strong>${esc(a.title)}</strong>
          <small>${esc(a.question)}</small>
        </button>`;
      })
      .join("");

    const cardsHtml = visibleEntries
      .map(({ entry, idx }) => {
        const ch = entry.chart || "land";
        const chLabel = CHART_LABELS[ch] || ch;
        const evClass = Object.hasOwn(EVIDENCE_LABELS, entry.evidence) ? entry.evidence : "unknown";
        const evLabel = EVIDENCE_LABELS[evClass] || "Unclassified";
        const isMatched = Boolean(qFold && entryMatchesQuery(entry, qFold));
        const isRecent = idx === cmpState.highlightIdx;
        const canOpen = entry.bibleRef ? Boolean(MR.openBible) : Boolean(MR.worldsById?.has(entry.worldId));
        const ctaLabel = "Open live sheet →";
        const ctaTitle = entry.bibleRef
          ? `Open ${entry.locator} in Douay-Rheims Bible`
          : `Open live ${chLabel.toLowerCase()} sheet for ${entry.work}`;

        return `<article class="cmp-card${isRecent ? " is-recent" : ""}${isMatched ? " is-hit" : ""}" data-cmp-entry-card="${idx}">
          <div class="cmp-card-top">
            <span class="cmp-work">${esc(entry.work)}</span>
            <div class="cmp-badges">
              <span class="cmp-chart-badge ${esc(ch)}"><span class="chart-dot ${esc(ch)}" aria-hidden="true"></span>${esc(chLabel)}</span>
              <span class="cmp-ev-badge ${esc(evClass)}">${esc(evLabel)}</span>
            </div>
          </div>
          <h5 class="cmp-target">${esc(entry.targetLabel)}</h5>
          <div class="cmp-scope" title="Local calendar, witness class, and scope">
            <span class="cmp-scope-lbl">Scope</span>
            <span>${esc(entry.localCalendarOrScope)}</span>
          </div>
          <div class="cmp-locator">
            <span>${esc(entry.locator)}</span>
            ${entry.facet ? `<span class="cmp-facet">${esc(entry.facet)}</span>` : ""}
          </div>
          <p class="cmp-fact">${esc(entry.quoteOrFact)}</p>
          <div class="cmp-card-foot">
            <button type="button" class="cmp-open-btn" data-cmp-open="${idx}" ${canOpen ? "" : "disabled"} title="${esc(ctaTitle)}" aria-label="${esc(ctaTitle)}">${ctaLabel}</button>
          </div>
        </article>`;
      })
      .join("");

    const prevAtlas = list[(activePos - 1 + list.length) % list.length];
    const nextAtlas = list[(activePos + 1) % list.length];

    body.innerHTML = `<div class="cmp-layout">
      <nav class="cmp-rail" aria-label="Comparative lenses">${railHtml}</nav>
      <section class="cmp-detail" aria-label="${esc(active.title)}">
        <div class="cmp-detail-top">
          <span class="cmp-dom-pill">${esc(active.domain)}</span>
          <span class="cmp-pos">${activePos + 1} of ${list.length} · ${visibleEntries.length} ${visibleEntries.length === 1 ? "witness" : "witnesses"}</span>
          <div class="cmp-detail-actions">
            ${
              hasNonPrimary
                ? `<button type="button" class="cmp-mini-btn" data-cmp-primary aria-pressed="${cmpState.primaryOnly}" title="Show primary witnesses only">Primary only</button>`
                : ""
            }
            <button type="button" class="cmp-mini-btn" data-cmp-copy="${esc(active.id)}" title="Copy deep link to this comparative atlas">Link</button>
            <button type="button" class="cmp-mini-btn" data-cmp-cite title="Copy BibTeX for this comparative atlas">Cite</button>
            ${
              list.length > 1
                ? `<button type="button" class="cmp-mini-btn" data-cmp-atlas="${esc(prevAtlas.id)}" aria-label="Previous lens" title="Previous lens: ${esc(prevAtlas.title)}">‹</button>
                   <button type="button" class="cmp-mini-btn" data-cmp-atlas="${esc(nextAtlas.id)}" aria-label="Next lens" title="Next lens: ${esc(nextAtlas.title)}">›</button>`
                : ""
            }
          </div>
        </div>
        <h4 class="cmp-atlas-title">${esc(active.title)}</h4>
        <p class="cmp-question">${esc(active.question)}</p>
        <div class="cmp-method">
          <strong>Method &amp; scope</strong>
          <span>${esc(active.methodNote)}</span>
        </div>
        ${
          hiddenByPrimary > 0
            ? `<div class="cmp-gap-note">${hiddenByPrimary} ${hiddenByPrimary === 1 ? "witness" : "witnesses"} without primary evidence hidden.</div>`
            : ""
        }
        <div class="cmp-grid">${cardsHtml}</div>
      </section>
    </div>`;

    if (cmpState.highlightIdx >= 0) {
      const card = body.querySelector(`[data-cmp-entry-card="${cmpState.highlightIdx}"]`);
      if (card) {
        card.scrollIntoView({ block: "nearest" });
        card.querySelector(".cmp-open-btn")?.focus({ preventScroll: true });
      }
    }
  }

  function copyCompareLink(atlasId, btn) {
    const base = typeof location !== "undefined" ? location.href.split("#")[0] : "";
    const fullUrl = `${base}#compare/${encodeURIComponent(atlasId)}`;
    const showCopied = () => {
      if (!btn) return;
      if (cmpState.copyTimer) clearTimeout(cmpState.copyTimer);
      btn.textContent = "Copied";
      btn.classList.add("is-copied");
      cmpState.copyTimer = setTimeout(() => {
        cmpState.copyTimer = 0;
        btn.textContent = "Link";
        btn.classList.remove("is-copied");
      }, 1500);
    };
    const fallback = () => {
      try {
        const ta = document.createElement("textarea");
        ta.value = fullUrl;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        showCopied();
      } catch {
        MR.showToast?.("Link: " + fullUrl, 2600);
      }
    };
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(fullUrl).then(showCopied, fallback);
    } else {
      fallback();
    }
  }

  function pushCompareReturn(atlas, entryIdx) {
    const snap = {
      kind: "compare",
      worldId: "__compare__:" + atlas.id,
      atlasId: atlas.id,
      atlasTitle: atlas.title,
      entryIdx,
      domain: cmpState.domain,
      query: cmpState.query,
      primaryOnly: cmpState.primaryOnly,
      label: "Compare: " + atlas.title,
    };
    if (!Array.isArray(MR.navReturnStack)) MR.navReturnStack = [];
    const top = MR.navReturnStack[MR.navReturnStack.length - 1];
    if (top && top.kind === "compare" && top.atlasId === atlas.id && top.entryIdx === entryIdx) {
      Object.assign(top, snap);
      MR.renderNavBackPill?.();
      return top;
    }
    MR.pushNavReturn?.(snap);
    return snap;
  }

  // Back can resume this document from the browser cache or boot a fresh one.
  function restoreBibleReturn() {
    const snap = history.state?.compareReturn;
    if (snap?.kind !== "compare") return;
    const { compareReturn, ...rest } = history.state;
    history.replaceState(rest, "");
    const top = MR.navReturnStack?.at(-1);
    if (top?.atlasId !== snap.atlasId || top.entryIdx !== snap.entryIdx) MR.pushNavReturn(snap);
    return MR.navigateBack();
  }

  async function openCompareEntry(entryIdx) {
    const atlas = (cmpState.data?.atlases || []).find((a) => a.id === cmpState.activeId);
    const entry = atlas?.entries?.[entryIdx];
    if (!atlas || !entry) return false;

    const dialog = $("compareDialog");

    if (entry.bibleRef) {
      if (typeof MR.openBible !== "function") {
        MR.showToast?.("Douay-Rheims Bible is available in the full Mythograph build.", 3400);
        return false;
      }
      const snap = pushCompareReturn(atlas, entryIdx);
      const inline = $("bible-data");
      if (!inline) history.replaceState({ ...history.state, compareReturn: snap }, "");
      if (dialog?.open) dialog.close();
      if (MR.openBible(entry.bibleRef.code, entry.bibleRef.cv, entry.bibleRef.track || "") === false) {
        if (inline) MR.navigateBack();
        else restoreBibleReturn();
        return false;
      }
      if (inline) {
        $("bibleDialog").addEventListener("close", () => {
          if (MR.navReturnStack.at(-1) === snap) MR.navigateBack();
        }, { once: true });
      }
      return true;
    }

    const target = MR.worldsById?.get(entry.worldId);
    if (!target) {
      MR.showToast?.(`Sheet "${entry.worldId}" is not included in this build.`, 3400);
      return false;
    }

    if (dialog?.open) dialog.close();

    const route = MR.parseHashRoute(entry.deepLinkHash || `#${entry.worldId}`);
    const alreadyOpen = !MR.dom.main.hidden && MR.data?.id === target.id;
    const inShelf = !MR.dom.main.hidden && MR.shelfItems?.some((w) => w.id === target.id);

    if (alreadyOpen) {
      pushCompareReturn(atlas, entryIdx);
    } else if (inShelf) {
      const myToken = ++MR.navToken;
      try {
        await MR.ensureWorldLoaded(target);
      } catch (err) {
        if (myToken === MR.navToken) {
          console.error(err);
          MR.showToast?.("Could not load " + (target.name || target.id) + ".", 4000);
        }
        return false;
      }
      if (myToken !== MR.navToken) return false;
      MR.selectMap(target, null, null);
      pushCompareReturn(atlas, entryIdx);
    } else {
      const opened = await MR.openShelf(target, null, { preserveReturnStack: true });
      if (!opened || MR.data?.id !== target.id) return false;
      pushCompareReturn(atlas, entryIdx);
    }

    const params = route.params || {};
    const dynParams = {};
    for (const [k, v] of Object.entries(params)) {
      if (DYNAMIC_PARAM_KEYS.has(k)) dynParams[k] = v;
    }

    if (Object.keys(dynParams).length && MR.isDynamicChart(MR.data)) {
      MR.applyDynamicParams?.(dynParams, { refit: true });
    }

    if (params.event && MR.data.geography?.chart === "timeline") {
      const geom = MR.getCurrentGeom?.();
      const ev = geom?.eventById?.get(params.event) || (MR.data.geography.events || []).find((e) => e.id === params.event);
      if (ev) MR.focusTimelinePlayheadOn?.(ev);
      MR.focusDiagramEntry?.({ diagEvent: params.event });
      MR.updateUrlHash?.(target.id, { replace: true, params: { ...dynParams, event: params.event } });
    } else if (params.node && MR.data.geography?.chart === "genealogy") {
      MR.focusDiagramEntry?.({ diagNode: params.node });
    } else if (params.item && MR.data.geography?.chart === "diagram") {
      MR.focusDiagramEntry?.({ diagItem: params.item });
    }

    MR.renderNavBackPill?.();
    return true;
  }

  async function openCompare(atlasId = "", opts = {}) {
    const dialog = $("compareDialog");
    if (!dialog) return false;

    if (opts.domain !== undefined) cmpState.domain = String(opts.domain || "");
    if (opts.query !== undefined) {
      cmpState.query = String(opts.query || "");
      const inp = $("compareQuery");
      if (inp) inp.value = cmpState.query;
    }
    if (opts.primaryOnly !== undefined) cmpState.primaryOnly = Boolean(opts.primaryOnly);
    cmpState.highlightIdx = Number.isInteger(opts.highlightIdx) ? opts.highlightIdx : -1;

    const cleanId = String(atlasId || "").trim();
    if (cleanId) cmpState.activeId = cleanId;

    if (!dialog.open) dialog.showModal();
    if (!cmpState.data) {
      const body = $("compareBody");
      if (body) body.innerHTML = '<div class="cmp-loading">Loading 15 comparative atlases…</div>';
      try {
        await loadComparisons();
      } catch (err) {
        console.error(err);
        if (body) {
          body.innerHTML = `<div class="cmp-empty">
            <p>Could not load comparative atlases. Check your connection and retry.</p>
            <button type="button" class="quiet-btn" data-cmp-retry>Retry</button>
          </div>`;
        }
        return false;
      }
    }

    if (cleanId) {
      const found = (cmpState.data.atlases || []).find((a) => a.id === cleanId);
      if (found) {
        cmpState.activeId = found.id;
        if (cmpState.domain && found.domain !== cmpState.domain) cmpState.domain = "";
      }
    }

    renderDomainPills();
    renderCompareBody();
    return true;
  }

  function bindCompareEvents() {
    const dialog = $("compareDialog");
    if (!dialog) return;

    // Wrap MR.navigateBack so returning from a sheet opened via Compare reopens #compareDialog cleanly.
    const baseNavigateBack = MR.navigateBack;
    MR.navigateBack = async function navigateBackWithCompare() {
      const stack = MR.navReturnStack;
      const top = Array.isArray(stack) && stack.length ? stack[stack.length - 1] : null;
      if (top && top.kind === "compare") {
        stack.pop();
        MR.renderNavBackPill?.();
        await openCompare(top.atlasId, {
          highlightIdx: top.entryIdx,
          domain: top.domain,
          query: top.query,
          primaryOnly: top.primaryOnly,
        });
        return true;
      }
      return baseNavigateBack ? baseNavigateBack() : false;
    };

    window.addEventListener("pageshow", (event) => {
      if (event.persisted) restoreBibleReturn();
    });

    const pill = $("navBackPill");
    if (pill) pill.onclick = () => MR.navigateBack?.();

    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) {
        dialog.close();
        return;
      }
      const domBtn = e.target.closest("[data-cmp-domain]");
      if (domBtn) {
        cmpState.domain = domBtn.dataset.cmpDomain || "";
        cmpState.highlightIdx = -1;
        renderDomainPills();
        renderCompareBody();
        return;
      }
      const atlasBtn = e.target.closest("[data-cmp-atlas]");
      if (atlasBtn) {
        cmpState.activeId = atlasBtn.dataset.cmpAtlas || "";
        cmpState.highlightIdx = -1;
        renderCompareBody();
        return;
      }
      const openBtn = e.target.closest("[data-cmp-open]");
      if (openBtn && !openBtn.disabled) {
        openCompareEntry(Number(openBtn.dataset.cmpOpen));
        return;
      }
      const primaryBtn = e.target.closest("[data-cmp-primary]");
      if (primaryBtn) {
        cmpState.primaryOnly = !cmpState.primaryOnly;
        cmpState.highlightIdx = -1;
        renderCompareBody();
        return;
      }
      if (e.target.closest("[data-cmp-cite]")) {
        const { id, title, domain } = cmpState.data.atlases.find(a => a.id === cmpState.activeId);
        MR.copyCitation({ id: "compare-" + id, title, locator: domain, route: "#compare/" + id });
        return;
      }
      const copyBtn = e.target.closest("[data-cmp-copy]");
      if (copyBtn) {
        copyCompareLink(copyBtn.dataset.cmpCopy, copyBtn);
        return;
      }
      if (e.target.closest("[data-cmp-reset]")) {
        cmpState.domain = "";
        cmpState.query = "";
        cmpState.primaryOnly = false;
        cmpState.highlightIdx = -1;
        const inp = $("compareQuery");
        if (inp) inp.value = "";
        renderDomainPills();
        renderCompareBody();
        return;
      }
      if (e.target.closest("[data-cmp-retry]")) {
        openCompare(cmpState.activeId);
      }
    });

    const queryEl = $("compareQuery");
    if (queryEl) {
      queryEl.addEventListener("input", () => {
        if (cmpState.searchTimer) clearTimeout(cmpState.searchTimer);
        cmpState.searchTimer = setTimeout(() => {
          cmpState.searchTimer = 0;
          cmpState.query = queryEl.value || "";
          cmpState.highlightIdx = -1;
          renderCompareBody();
        }, 90);
      });
    }
  }

  MR.restoreBibleReturn = restoreBibleReturn;
  MR.loadComparisons = loadComparisons;
  MR.openCompare = openCompare;
  MR.bindCompareEvents = bindCompareEvents;
})(_MR);
