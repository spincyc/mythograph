// Application boot, global keyboard shortcuts, responsive resize/DPR hooks, and PWA Service Worker wiring.
((MR) => {
  const { $ } = MR;

  const INTERACTIVE_TARGET_SELECTOR =
    'button, a, summary, input, textarea, select, [contenteditable="true"], [role="button"], [role="checkbox"], [role="switch"], [role="tab"], [role="option"]';

  function validBibleVerse(code, cv) {
    const chapters = MR.atlasData.bible?.find(([id]) => id === code)?.[4];
    const match = /^([1-9]\d*):([1-9]\d*)$/.exec(cv);
    return Boolean(match && Number(match[2]) <= chapters?.[Number(match[1]) - 1]);
  }

  function bindCompanions() {
    const dialog = $("bibleDialog");
    // Each reader loads on demand. In the single-file edition we already
    // have its document, safely escaped in an inert JSON script.
    function open(id, title, fragment = "") {
      const inline = $(id + "-data");
      if (!inline) {
        location.assign(id + ".html" + (fragment ? "#" + fragment : ""));
        return;
      }
      const frame = document.createElement("iframe");
      dialog.setAttribute("aria-label", title);
      frame.title = title;
      const html = JSON.parse(inline.textContent);
      frame.srcdoc = fragment ? html.replace("<body>", '<body data-start="' + fragment + '">') : html;
      dialog.replaceChildren(frame);
      dialog.showModal();
      frame.focus();
    }
    if (MR.atlasData.bible) {
      MR.openBible = (code = "GEN", cv = "1:1", track = "") => {
        if (!validBibleVerse(code, cv)) return false;
        if (track && !MR.atlasData.travels?.some(([id]) => id === track)) return false;
        open("bible", "Douay-Rheims Bible", code + "/" + cv + (track ? "/Map/" + track : ""));
        return true;
      };
      $("openBible").hidden = false;
      $("openBible").onclick = () => MR.openBible("GEN", "11:31", "abraham");
    }
    if (MR.atlasData.studies) {
      MR.openStudies = (slug = "") => {
        const clean = slug == null ? "" : String(slug).trim();
        if (clean && !/^[a-z0-9-]+$/.test(clean)) return;
        open("studies", "Visual studies", clean);
      };
      $("openStudies").hidden = false;
      $("openStudies").onclick = () => MR.openStudies("");
    }
    if ((MR.atlasData.comparisons || $("comparisons-data")) && $("openCompare")) {
      $("openCompare").hidden = false;
      $("openCompare").onclick = () => MR.openCompare?.("");
    }
    dialog.onclose = () => dialog.replaceChildren();
    window.addEventListener("message", (e) => {
      if (e.source !== dialog.firstElementChild?.contentWindow) return;
      if (e.data === "close-bible" || e.data === "close-studies") dialog.close();
    });
  }

  function bindGlobalShortcuts() {
    window.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        return MR.find();
      }
      if (e.key === "Escape" && !document.querySelector("dialog[open]") && MR.hasOpenPopover()) {
        e.preventDefault();
        return MR.closePopovers(true);
      }
      if (document.querySelector("dialog[open]")) return;
      if (
        e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        e.key === "ArrowLeft" &&
        !MR.dom.main.hidden &&
        MR.navReturnStack?.length
      ) {
        e.preventDefault();
        MR.navigateBack?.();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const target = e.target;
      const inTextInput = target && typeof target.matches === "function" && target.matches("input, textarea, select");
      const inInteractive =
        target && typeof target.closest === "function" && Boolean(target.closest(INTERACTIVE_TARGET_SELECTOR));

      if (e.key === "Escape" && !MR.dom.main.hidden && !inTextInput) {
        if (!$("callout").hidden || MR.selectedDiagHit) {
          e.preventDefault();
          $("hideVisit").click();
        } else if (MR.isDynamicChart?.() && MR.unwindDynamicOnEsc?.()) {
          e.preventDefault();
        }
        return;
      }

      if (inInteractive) return;

      if (e.key === "/") {
        e.preventDefault();
        return MR.find();
      }
      if (MR.dom.main.hidden) return;
      if (e.key.toLowerCase() === "b") {
        e.preventDefault();
        if (MR.dom.drawer.classList.contains("collapsed")) $("drawerToggle").click();
        else $("drawerClose").click();
        target?.focus?.({ preventScroll: true });
        return;
      }
      if (e.key === " ") {
        if (MR.isDynamicChart?.()) {
          if (!$("dynScrubWrap")?.hidden) {
            e.preventDefault();
            MR.toggleDynamicPlay?.();
          }
          return;
        }
        if (MR.routes.length) {
          e.preventDefault();
          return $("playBtn").click();
        }
      }
      if (e.key === "[") {
        if (MR.isDynamicChart?.()) {
          if (!$("dynScrubWrap")?.hidden) {
            e.preventDefault();
            MR.stepDynamic?.(-1);
          }
          return;
        }
        if (MR.routes.length) {
          e.preventDefault();
          return $("prev").click();
        }
      }
      if (e.key === "]") {
        if (MR.isDynamicChart?.()) {
          if (!$("dynScrubWrap")?.hidden) {
            e.preventDefault();
            MR.stepDynamic?.(1);
          }
          return;
        }
        if (MR.routes.length) {
          e.preventDefault();
          return $("next").click();
        }
      }
      const f = {
        ArrowRight: () => (MR.x -= 64),
        ArrowLeft: () => (MR.x += 64),
        ArrowUp: () => (MR.y += 64),
        ArrowDown: () => (MR.y -= 64),
        "+": () => MR.zoom(1.5),
        "=": () => MR.zoom(1.5),
        "-": () => MR.zoom(1 / 1.5),
        Home: () => {
          if (MR.activeRegion) MR.setRegion("", { fitView: true, close: false });
          else MR.fit(MR.frame, true);
        },
      }[e.key];
      if (f) {
        e.preventDefault();
        MR.anim = null;
        MR.cancelDeferredRender(false);
        f();
        MR.schedule();
      }
    });
  }

  function bindLifecycleObservers() {
    const observer = new ResizeObserver(() => {
      if (!MR.dom.main.hidden) {
        // First observation after a search can arrive after the card has opened.
        const card = !$("callout").hidden && MR.selectedDiagHit;
        const top = $("visits").scrollTop;
        MR.updateViewMetrics();
        MR.fit(MR.focused, false);
        if (card) {
          MR.openDiagramCallout(card, { announce: false });
          $("visits").scrollTop = top;
        }
      }
    });
    observer.observe(MR.dom.view);

    MR.watchDevicePixelRatio();

    let resizeRaf = 0;
    window.addEventListener("resize", () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        const nextDpr = window.devicePixelRatio || 1;
        if (Math.abs(nextDpr - MR.lastSeenDpr) > 1e-3) {
          MR.onDprChange();
        } else if (!$("library").hidden && MR.spotlightShelf && MR.isSpotlightVisible()) {
          MR.renderSpotlight(MR.spotlightShelf, MR.spotlightStyle);
        }
      });
    });

    window.addEventListener("focus", () => {
      if (Math.abs((window.devicePixelRatio || 1) - MR.lastSeenDpr) > 1e-3) MR.onDprChange();
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && Math.abs((window.devicePixelRatio || 1) - MR.lastSeenDpr) > 1e-3) MR.onDprChange();
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        MR.clearSpotlightCache();
        if (!$("library").hidden && MR.spotlightShelf && MR.isSpotlightVisible()) {
          MR.renderSpotlight(MR.spotlightShelf, MR.spotlightStyle);
        }
        if (!MR.dom.main.hidden && MR.data) {
          MR.clearPlateCache();
          MR.rendered.valid = false;
          MR.schedule(true);
        }
      });
    }
  }

  function setupPwa() {
    if (!MR.atlasData?._pwa || !("serviceWorker" in navigator) || !location.protocol.startsWith("http")) return;
    const offlineBtn = $("saveOffline");
    const infoOfflineBtn = $("saveWorldOffline");
    let swReg = null;

    navigator.serviceWorker.addEventListener("message", (event) => {
      const msg = event.data;
      if (!msg || typeof msg !== "object") return;
      if (msg.type === "CACHE_PROGRESS" && typeof msg.done === "number" && typeof msg.total === "number") {
        const label = `Saving ${msg.done}/${msg.total}…`;
        if (offlineBtn) {
          const sp = offlineBtn.querySelector("span");
          if (sp) sp.textContent = label;
        }
      } else if (msg.type === "CACHE_DONE" || msg.type === "OFFLINE_READY") {
        if (offlineBtn) {
          offlineBtn.disabled = false;
          offlineBtn.classList.add("is-saved");
          const sp = offlineBtn.querySelector("span");
          if (sp) sp.textContent = "Saved offline";
        }
        if (infoOfflineBtn) infoOfflineBtn.disabled = false;
        MR.showToast(msg.message || "Atlas cached for offline reading.");
      } else if (msg.type === "CACHE_ERROR") {
        if (offlineBtn) {
          offlineBtn.disabled = false;
          const sp = offlineBtn.querySelector("span");
          if (sp) sp.textContent = "Save offline";
        }
        if (infoOfflineBtn) infoOfflineBtn.disabled = false;
        MR.showToast(msg.message || "Offline save could not complete.", 4200);
      }
    });

    navigator.serviceWorker
      .register("./sw.js")
      .then((reg) => {
        swReg = reg;
        if (offlineBtn) offlineBtn.hidden = false;
        if (infoOfflineBtn) infoOfflineBtn.hidden = false;
      })
      .catch(() => {
        // Silently skip offline UI if service worker registration is blocked
      });

    const sendSwMessage = (payload, btn, pendingLabel) => {
      const target = navigator.serviceWorker.controller || swReg?.active || swReg?.waiting || swReg?.installing;
      if (!target) {
        MR.showToast("Offline service is initializing — try again in a moment.");
        return;
      }
      if (btn) {
        btn.disabled = true;
        const sp = btn.querySelector("span");
        if (sp && pendingLabel) sp.textContent = pendingLabel;
      }
      target.postMessage(payload);
      MR.showToast("Caching atlas assets for offline use…");
    };

    if (offlineBtn) {
      offlineBtn.onclick = () => {
        const urls = MR.worlds.flatMap((w) => [w._dataUrl || w._url, w._thumbUrl, w._reliefUrl].filter(Boolean));
        if (MR.atlasData._searchUrl) urls.push(MR.atlasData._searchUrl);
        if (MR.atlasData.comparisons) urls.push(MR.atlasData._comparisonsUrl || "data/comparisons.json");
        if (MR.atlasData.bible) urls.push("bible.html");
        if (MR.atlasData.studies) urls.push("studies.html");
        sendSwMessage({ type: "CACHE_ALL", urls }, offlineBtn, "Saving…");
      };
    }
    if (infoOfflineBtn) {
      infoOfflineBtn.onclick = () => {
        if (!MR.data) return;
        const urls = [MR.data._dataUrl || MR.data._url, MR.data._thumbUrl, MR.data._reliefUrl, MR.data._reliefHdUrl].filter(Boolean);
        sendSwMessage({ type: "CACHE_WORLD", worldId: MR.data.id, urls }, infoOfflineBtn, "Saving…");
      };
    }
  }

  async function syncFromHash() {
    const route = MR.parseHashRoute();
    const id = route.worldId;
    if (id === "compare" || id.startsWith("compare/")) {
      const atlasId = id.startsWith("compare/") ? id.slice(8) : route.params.lens || "";
      await MR.openCompare?.(atlasId);
      return;
    }
    if ($("compareDialog")?.open) $("compareDialog").close();
    if (id.startsWith("bible/")) {
      const match = /^bible\/([A-Z0-9]{3})\/(\d+:\d+)$/.exec(id);
      if (!match || route.hasParams) return;
      if (typeof MR.openBible !== "function") {
        MR.showToast?.("Douay-Rheims Bible is available in the full Mythograph build.", 3400);
        return;
      }
      if (!validBibleVerse(match[1], match[2])) return;
      // Consume the link so Back from bible.html cannot immediately reopen it.
      history.replaceState(history.state, "", location.pathname + location.search);
      MR.openBible(match[1], match[2]);
      return;
    }
    if (!id) {
      if ($("library").hidden) {
        MR._syncingHash = true;
        try {
          MR.library();
        } finally {
          MR._syncingHash = false;
        }
      }
      return;
    }
    const target = MR.worldsById.get(id);
    if (!target) return;
    if (!MR.dom.main.hidden && MR.data?.id === target.id) {
      if (MR.isDynamicChart(MR.data)) {
        MR._syncingHash = true;
        try {
          if (route.hasParams) {
            MR.applyDynamicParams?.(route.params, { fromHash: true, refit: true });
            if (route.params.event && MR.data.geography?.chart === "timeline") {
              MR.focusDiagramEntry?.({ diagEvent: route.params.event });
            }
          } else if (MR.dynamicViewKey?.()) {
            MR.resetDynamicView?.({ refit: true, fromHash: true });
          }
        } finally {
          MR._syncingHash = false;
        }
      }
      return;
    }
    MR._syncingHash = true;
    try {
      let opened = true;
      if (
        !MR.dom.main.hidden &&
        MR.data?.title === target.title &&
        MR.shelfItems.some((w) => w.id === target.id)
      ) {
        const myToken = ++MR.navToken;
        await MR.ensureWorldLoaded(target);
        if (myToken !== MR.navToken) return;
        const curBookTitles = MR.selectedBooks.map((b) => b.title);
        MR.selectMap(target, MR.activeSeries, curBookTitles);
      } else {
        opened = await MR.openShelf(target);
      }
      if (opened && MR.data?.id === target.id && route.hasParams && MR.isDynamicChart(MR.data)) {
        MR.applyDynamicParams?.(route.params, { fromHash: true, refit: true });
        if (route.params.event && MR.data.geography?.chart === "timeline") {
          MR.focusDiagramEntry?.({ diagEvent: route.params.event });
        } else if (route.params.node && MR.data.geography?.chart === "genealogy") {
          MR.focusDiagramEntry?.({ diagNode: route.params.node });
        } else if (route.params.item && MR.data.geography?.chart === "diagram") {
          MR.focusDiagramEntry?.({ diagItem: route.params.item });
        }
      }
    } finally {
      MR._syncingHash = false;
    }
  }

  async function boot() {
    MR.initDomRefs();

    // Load atlas data from inline JSON tag (standalone offline mode) or manifest fetch (site mode).
    const dataEl = $("atlas-data");
    if (dataEl) {
      MR.atlasData = JSON.parse(dataEl.textContent);
      // Immediately free the ~20 MB DOM TextNode after parsing in standalone offline mode!
      dataEl.textContent = "";
    } else {
      const resp = await fetch("data/manifest.json");
      if (!resp.ok) throw new Error("Failed to load manifest.json (HTTP " + resp.status + ")");
      MR.atlasData = await resp.json();
    }

    const fontCSS = $("atlas-fonts")?.textContent || MR.atlasData.shared?.font || "";
    MR.shared = { font: fontCSS, grain: MR.atlasData.shared?.grain || "" };
    MR.styleBank = MR.atlasData.styles || {};
    MR.defaultLayout = MR.atlasData.layout || null;
    MR.defaultJourneys = MR.atlasData.journeys || null;
    MR.worlds = MR.atlasData.worlds || [];
    MR.sizes = MR.atlasData.sizes || [8400];
    MR.worldsById = new Map(MR.worlds.map((w) => [w.id, w]));

    MR.worlds.forEach((w) => MR.hydrateWorld(w));
    MR.shelves.clear();
    for (const item of MR.worlds) {
      if (!MR.shelves.has(item.title)) MR.shelves.set(item.title, []);
      MR.shelves.get(item.title).push(item);
    }

    window.atlasData = MR.atlasData;

    MR.initExportFormats();
    MR.bindCatalogueEvents();
    MR.bindExplorerEvents();
    MR.bindJourneyEvents();
    MR.bindDynamicEvents?.();
    MR.bindCompareEvents?.();
    MR.bindSearchEvents();
    bindCompanions();
    MR.bindExportEvents();
    MR.bindViewportEvents();
    bindGlobalShortcuts();
    bindLifecycleObservers();
    setupPwa();
    MR.buildLibrary();

    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("popstate", syncFromHash);
    if (MR.parseHashRoute().worldId) {
      await syncFromHash();
    }
    MR.restoreBibleReturn?.();
  }

  MR.boot = boot;
  boot().catch((err) => {
    console.error("Mythograph boot failed:", err);
    const shelvesEl = $("shelves");
    if (shelvesEl) {
      shelvesEl.innerHTML = '<div class="catalog-empty">Could not load the atlas catalogue. Please reload.</div>';
    }
  });
})(_MR);
