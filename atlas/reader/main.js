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
    }
    dialog.onclose = () => dialog.replaceChildren();
    window.addEventListener("message", (e) => {
      if (e.source !== dialog.firstElementChild?.contentWindow) return;
      if (e.data === "close-bible") dialog.close();
    });
  }

  function bindGlobalShortcuts() {
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]") && MR.hasOpenPopover()) {
        e.preventDefault();
        return MR.closePopovers(true);
      }
      if (document.querySelector("dialog[open]")) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        return MR.find();
      }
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

      if (e.key === "/" && !inTextInput && !target?.isContentEditable) {
        e.preventDefault();
        return MR.find();
      }
      if (inInteractive) return;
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
          if (MR.hasDynamicScrubber?.()) {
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
      if (e.key === "Enter" && MR.openCurrentStop?.()) return e.preventDefault();
      if (e.key === "[") {
        if (MR.isDynamicChart?.()) {
          if (MR.hasDynamicScrubber?.()) {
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
          if (MR.hasDynamicScrubber?.()) {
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
        const place = !$("callout").hidden && MR.activePlace;
        const top = $("visits").scrollTop;
        MR.updateViewMetrics();
        if (MR._initialCam) {
          const pendingCam = MR._initialCam;
          MR._initialCam = null;
          MR.applyCameraView?.(pendingCam);
        } else {
          MR.fit(MR.focused, false);
        }
        if (card) {
          MR.openDiagramCallout(card, { announce: false });
          $("visits").scrollTop = top;
        } else if (place) {
          MR.openPlace(place, { move: false });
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
        }
        MR.onSplitViewportResize?.();
      });
    });

    window.addEventListener("focus", () => {
      if (Math.abs((window.devicePixelRatio || 1) - MR.lastSeenDpr) > 1e-3) MR.onDprChange();
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && Math.abs((window.devicePixelRatio || 1) - MR.lastSeenDpr) > 1e-3) MR.onDprChange();
    });

    // A canvas does not ask for the faces it draws with, so ready can settle
    // before the italic is even requested. Ask for both. The first sheet waits
    // for them a moment, so that its names do not change shape while they are
    // read. On a slow line it does not wait longer: a text width measured with
    // a stand-in face is measured again.
    const fonts = document.fonts;
    if (fonts?.load) {
      const repaint = () => {
        AtlasCanvas.clearCaches?.();
        Cartography.clearGeomCache?.();
        MR.clearPlateCache();
        MR.lastGeom = null;
        MR.lastGeomKey = MR.lastLabelKey = MR.lastJourneyKey = "";
        MR.lastLabelLayout = null;
        MR.rendered.valid = false;
        MR.clearSplitCaches?.();
        if (!MR.dom.main.hidden && MR.data) MR.schedule(true);
      };
      const faces = Promise.all(['italic 600 12px Cartographer', '700 12px Cartographer'].map(face => fonts.load(face))).then(repaint, () => {});
      MR.facesIn = Promise.race([faces, new Promise(done => setTimeout(done, 400))]);
      fonts.addEventListener?.("loadingdone", repaint);
    }
  }

  function setupPwa() {
    if (!MR.atlasData?._pwa || !("serviceWorker" in navigator) || !location.protocol.startsWith("http")) return;
    const atlas = $("saveOffline");
    const sheet = $("saveWorldOffline");
    const saves = new Map();
    let registration;
    let serial = 0;

    function display(button, state, initial, scope) {
      const label = state?.label || initial;
      button.disabled = !!state?.pending;
      button.classList.toggle("is-saved", !!state?.complete);
      button.querySelector("span").textContent = label;
      button.title = scope + " — " + label;
      button.setAttribute("aria-label", button.title);
    }

    function refresh() {
      display(atlas, saves.get(null), "Save offline", "Atlas");
      display(sheet, saves.get(MR.data?.id), "Save current world offline", "Sheet");
    }
    $("guide").addEventListener("click", refresh);

    function waitForReply(state) {
      clearTimeout(state.timer);
      state.timer = setTimeout(() => {
        state.pending = false;
        state.label = "No response · Retry";
        refresh();
      }, 60000);
    }

    // The cache keeps one edition whole, so after a deployment it cannot hold
    // a file that changed. Look for the newer edition, switch every tab to it
    // and arrive where the reader was going. Resolves false if there is none.
    let renewal, arrive;
    async function renew() {
      if (!registration || [...saves.values()].some(s => s.pending)) return false;
      const ready = () => registration.waiting || registration.installing;
      if (!ready()) await registration.update().catch(() => {});
      const next = ready();
      if (!next) return false;
      MR.showToast("A newer edition is out. Opening it…", 8000);
      const settled = await new Promise(resolve => {
        const look = () => { if (next.state !== "installing") resolve(next.state === "installed"); };
        next.addEventListener("statechange", look);
        setTimeout(() => resolve(false), 60000);
        look();
      });
      if (settled) next.postMessage({ type: "ACTIVATE" });
      return settled;
    }
    MR.renewEdition = go => {
      if (go) arrive = go;
      return renewal ??= renew().catch(() => false).then(found => {
        if (!found) renewal = arrive = null;
        return found;
      });
    };
    // A first visit gains a worker, and a nested atlas swaps its parent's for
    // its own. Neither replaces the edition on screen.
    let controller = navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      const last = controller;
      controller = navigator.serviceWorker.controller;
      if (!last || last === controller || last.scriptURL !== controller?.scriptURL) return;
      arrive?.();
      location.reload();
    });

    navigator.serviceWorker.addEventListener("message", (event) => {
      const msg = event.data;
      if (msg?.type === "ASSET_UNAVAILABLE") return void MR.renewEdition();
      if (!msg || event.source !== registration?.active) return;
      const world = msg.scope === "CACHE_WORLD" ? msg.worldId : null;
      const state = saves.get(world);
      // A direct worker request can report its result, but only a matching
      // button request can certify the atlas or the selected sheet.
      if (!state?.pending || state.id !== msg.requestId || state.scope !== msg.scope) {
        if (!msg.requestId && msg.message) MR.showToast(msg.message);
        return;
      }
      if (msg.type === "CACHE_PROGRESS") {
        waitForReply(state);
        state.label = `Saving ${msg.done + msg.failed}/${msg.total}…`;
      } else {
        clearTimeout(state.timer);
        state.pending = false;
        state.complete = msg.type === "CACHE_DONE" && msg.total > 0 && msg.done === msg.total && !msg.failed;
        state.label = state.complete ? "Saved offline" : msg.done ? "Partial · Retry" : "Failed · Retry";
        MR.showToast(msg.message, 4200);
      }
      refresh();
    });

    navigator.serviceWorker.register("./sw.js").then((reg) => {
      registration = reg;
      if (controller) reg.waiting?.postMessage({ type: "ACTIVATE", alone: true });
      atlas.hidden = sheet.hidden = false;
      refresh();
    }).catch(() => {
      // Silently skip offline UI if service worker registration is blocked.
    });

    function save(world) {
      // A parent installation may still control the first visit to a nested
      // atlas. Send only to this registration's active generation.
      const target = registration?.active;
      if (target?.state !== "activated") {
        MR.showToast("Offline service is initializing — try again in a moment.");
        return;
      }
      const worldId = world?.id || null;
      const scope = world ? "CACHE_WORLD" : "CACHE_ALL";
      const state = { id: ++serial, scope, pending: true, label: "Saving…" };
      saves.set(worldId, state);
      waitForReply(state);
      refresh();
      // Opening a sheet prepares all the shelf's JSON before displaying it.
      // Only the requested sheet needs its preview and relief.
      const urls = world && [
        ...(MR.shelves.get(world.title) || [world]).map(item => item._dataUrl || item._url),
        world._thumbUrl, world._reliefUrl, world._reliefHdUrl,
      ].filter(Boolean);
      target.postMessage({ type: scope, requestId: state.id, worldId, urls });
    }
    atlas.onclick = () => save();
    sheet.onclick = () => { if (MR.data) save(MR.data); };
  }

  function unavailable(message = "This reading is unavailable in this edition.") {
    if ($("finder")?.open) $("findNote").textContent = message;
    else if ($("compareDialog")?.open) $("compareError").textContent = message;
    else MR.showToast?.(message, 4200);
    return false;
  }

  function diagramHits(target, params = {}) {
    const g = target.geography;
    const view = MR.diagramParams(target, params);
    const geom = AtlasDiagram.prepare(g, view);
    const style = target.styles[MR.style] || Object.values(target.styles)[0];
    AtlasDiagram.buildScene(style, g, geom, target, { dynamicView: view });
    return geom.hitById;
  }
  MR.diagramHits = diagramHits;

  // What an address asked for and did not get. The sheet opens all the same,
  // so that one name that has changed does not cost the reader the page.
  function missing(params, strange = []) {
    const unknown = [];
    MR.volumesFrom(MR.data, params, unknown);
    const gone = unknown.map(name => `the volume “${name}”`);
    const shown = MR.mergedCatalog?.routes || MR.data.books.flatMap(b => b.routes);
    const wanted = String(params.journey || "").split(",").filter(Boolean);
    for (const slug of wanted) if (!MR.routeFor(shown, slug)) gone.push(`the journey “${slug}”`);
    if (params.at && wanted.length && !MR.isDynamicChart() && MR.current < 0 && MR.routeFor(shown, wanted[0])) {
      const [slug, nth] = params.at.split("~");
      gone.push(`the stop “${slug}”${nth ? ", visit " + nth : ""}`);
    }
    if (params.region && !Object.hasOwn(MR.data.places?.regions || {}, params.region)) gone.push(`the region “${params.region}”`);
    return [strange.length && `This address holds a part that means nothing here: “${strange.join("/")}”.`,
      gone.length && `This sheet does not have ${gone.join(" or ")}.`].filter(Boolean).join(" ");
  }

  // Hash navigation, comparisons and tours share the same commit point.
  // Do not suppress unrelated URL writes during the asynchronous prepare step.
  async function openReading(hash, {
    fromHash = false, replace = false, beforeCommit, stillWanted, preserveReturnStack = true, configure, returnTo,
  } = {}) {
    const token = ++MR.navToken;
    let { worldId, params, cam, hasParams, fromQuery, strange } = MR.parseHashRoute(hash);
    const current = () => token === MR.navToken && (!stillWanted || stillWanted());
    let target = MR.worldsById.get(worldId);
    let aliasedHash = null;
    if (!target && MR.aliases && Object.hasOwn(MR.aliases, worldId)) {
      const dest = MR.parseHashRoute("#" + MR.aliases[worldId]);
      if (MR.worldsById.has(dest.worldId)) {
        worldId = dest.worldId;
        params = { ...dest.params, ...params };
        cam = cam || dest.cam;
        hasParams = Object.keys(params).length > 0 || Boolean(cam);
        target = MR.worldsById.get(worldId);
        aliasedHash = MR.formatHashRoute(worldId, hasParams ? params : null);
      }
    }
    if (!target) {
      if (!fromHash || $("library").hidden) return unavailable("That page is not on the site now.");
      history.replaceState(history.state, "", location.pathname + location.search);
      MR.notice();
      return false;
    }
    if ((aliasedHash || fromQuery) && typeof history !== "undefined" && typeof location !== "undefined") {
      const cleanHash = aliasedHash || MR.formatHashRoute(worldId, hasParams ? params : null);
      const nextUrl = fromQuery ? location.pathname + cleanHash : cleanHash;
      history.replaceState(history.state, "", nextUrl);
      replace = true;
    }
    const shelf = MR.shelves.get(target.title) || [target];
    try {
      await Promise.all(shelf.map(w => MR.ensureWorldLoaded(w)));
    } catch {
      if (!current() || await MR.renewEdition?.(() => { if (current() && !fromHash) history.pushState(null, "", hash); })) return false;
      return current() && unavailable("Could not load " + target.name + ". Check your connection and retry.");
    }
    if (!current()) return false;
    const g = target.geography;
    const visit = params.visit && MR.findVisit(target, params.visit);
    const companion = params.with && shelf.find(w => w.id === params.with && w.id !== target.id);
    const layerSet = params.set && MR.layerSetsFor(target).find(s => s.id === params.set);
    const otherSet = params.withSet && MR.layerSetsFor(companion).find(s => s.id === params.withSet);
    if ((params.set && !layerSet) || (params.withSet && !otherSet)) return unavailable();
    const selectors = ["event", "node", "item", "visit"].filter(key => params[key]);
    if (selectors.length > 1 || (params.visit && !visit) ||
        (params.preset && !MR.resolvePreset(MR.describeDynamicControls(target), params.preset)) ||
        (params.event && !g.events?.some(e => e.id === params.event)) ||
        (params.node && !g.nodes?.some(n => n.id === params.node)) ||
        (params.item && g.chart !== "diagram")) return unavailable();
    const place = params.place && MR.placeNamed?.(target, params.place);
    if (params.place && !place) return unavailable();

    const aliases = g.spec?.bookmarkAliases;
    if (aliases) {
      for (const key of ["focus", "item"]) {
        if (Object.hasOwn(aliases, params[key])) params[key] = aliases[params[key]];
      }
    }
    if (params.item) {
      const hits = diagramHits(target, params);
      if (!hits.has(params.item)) {
        // A former concordance cell now opens the same scene with its
        // motif selected. Unknown keys never send the reader to a guess.
        const old = g.archetype === "concordance" && g.spec.cells?.find(c =>
          "cell:" + c.motifId + ":" + c.unitId === params.item && c.unavailable);
        const excerpt = g.archetype === "concordance" && g.spec.excerpts?.find(c => c.id === params.item);
        const alias = old || excerpt;
        if (!alias || !hits.has(alias.unitId)) return unavailable();
        params.item = alias.unitId;
        params.lens = alias.motifId;
      }
    }

    const top = MR.navReturnStack.at(-1);
    const restore = (replace || fromHash) && top?.hash === hash ? top : null;
    const opened = MR.commitReading(() => {
      const same = !MR.dom.main.hidden && MR.data?.id === worldId;
      const rawOv = params.overlays ?? params.ov;
      MR.hydrateOverlaysFromParam?.(target, rawOv, layerSet, fromHash);
      if (companion?.geography?.standard === 4) {
        MR.hydrateOverlaysFromParam?.(companion, params.withOverlays, otherSet, fromHash);
      }
      if (!same && !MR.dom.main.hidden && MR.shelfItems.some(w => w.id === worldId)) {
        MR.selectCompanion(target);
      } else if (!same) {
        MR.displayShelf(target, null, { preserveReturnStack });
      } else if (target.geography?.overlays?.length && (layerSet || rawOv !== undefined || fromHash)) {
        MR.renderPrimaryOverlayBar?.();
        MR.clearPlateCache?.();
        MR.sharpBox = null;
        MR.schedule?.(true);
      }
      $("callout").hidden = true;
      MR.selectedDiagHit = MR.hoveredHit = null;
      MR._initialCam = null;
      if (params.style && Object.hasOwn(target.styles || {}, params.style) && MR.style !== params.style) {
        MR.setStyle?.(params.style);
      }
      if (restore) MR.restoreNavSnapshot(restore);
      else if (visit) MR.selectVisit({ ...visit, keepLayers: Boolean(layerSet || rawOv) });
      else if (MR.isDynamicChart()) {
        if (hasParams) MR.applyDynamicParams(params, { fromHash: true, refit: !cam });
        else MR.resetDynamicView({ refit: !cam, fromHash: true });
      } else if (params.volumes || params.booksIdx || params.journey) {
        MR.openJourneys(MR.volumesFrom(target, params), params);
      } else if (same && MR.routes[MR.activeRoute]?.visits) MR.setBook(null);
      if (params.region && Object.hasOwn(target.places?.regions || {}, params.region)) {
        MR.setRegion(params.region, { fitView: !cam, close: false });
      }
      if (!visit && selectors.length) {
        const found = MR.focusDiagramEntry({
          diagEvent: params.event, diagNode: params.node, diagItem: params.item,
        }, false, !!restore || Boolean(cam));
        if (!found) return unavailable();
        if (params.event) MR.focusTimelinePlayheadOn?.(MR.selectedDiagHit.event);
      }
      if (place) MR.openPlace(place, { move: !cam });
      if (cam && !restore) {
        MR._initialCam = cam;
        MR.applyCameraView?.(cam);
      }
      if (params.with) {
        MR.openSplit?.(params.with, { preservePrimaryCam: Boolean(cam || selectors.length || visit || place), fromHash: true });
      } else if (MR.splitActive && fromHash) {
        MR.closeSplit?.({ fromHash: true });
      } else if (!same && MR.splitActive && MR.splitSheetId === worldId) {
        MR.updateSplitButton?.();
      }
      configure?.(target);
      // Opening a layer by address on a table should leave the reader at
      // the same legible opening scale as pressing its button. A chosen
      // position, person or event still gets its own camera.
      const layersOnly = g.standard === 4 && (g.events || g.nodes) && !cam &&
        (layerSet || rawOv !== undefined) && Object.keys(params).every(k => ["style", "set", "ov", "overlays"].includes(k));
      if (!restore && ((!same && !hasParams) || layersOnly)) MR.openOnPhone?.();
      if (restore) {
        MR.navReturnStack.pop();
        MR.renderNavBackPill();
      }
      return true;
    }, { fromHash, replace, params, beforeCommit, returnTo });
    const note = opened && !restore && missing(params, strange);
    if (note) MR.showToast?.(note, 6000);
    // The source modal made the destination inert until it closed.
    if (opened && beforeCommit && selectors.length) {
      $(visit && !MR.isDynamicChart() ? "step" : "hideVisit").focus({ preventScroll: true });
    }
    return opened;
  }

  async function syncFromHash() {
    const route = MR.parseHashRoute();
    const id = route.worldId;
    ++MR.navToken;
    if ($("finder")?.open) $("finder").close();
    const workRoute = MR.workRoute?.(route);
    if (workRoute) await workRoute;
    else {
      if (id.startsWith("bible/")) {
        const match = /^bible\/([A-Z0-9]{3})\/(\d+:\d+)$/.exec(id);
        if (typeof MR.openBible !== "function")
          return openReading(location.hash, { fromHash: true });
        if (!match || route.hasParams || !validBibleVerse(match[1], match[2])) return unavailable("Unknown verse.");
        // Consume the link so Back from bible.html cannot immediately reopen it.
        history.replaceState(history.state, "", location.pathname + location.search);
        return MR.openBible(match[1], match[2]);
      }
      if (!id) {
        if ($("library").hidden) MR.library();
      } else if (!await openReading(route.fromQuery ? "" : location.hash, { fromHash: true })) return;
    }
    if (history.state?.compareReturn) return MR.restoreBibleReturn?.();
    if (history.state?.taxonomyReturn) return MR.restoreTaxonomy?.();
    if (history.state?.finder) await MR.restoreFinder?.();
  }

  // A traversal can deliver popstate and then hashchange for the same URL.
  // pushState itself dispatches neither, so the next Back must still run.
  let traversed;
  function popstate() {
    traversed = location.href;
    return syncFromHash();
  }
  function hashchange(event) {
    const duplicate = traversed && traversed === event?.newURL;
    traversed = null;
    if (!duplicate && (!event?.newURL || event.newURL === location.href)) return syncFromHash();
  }
  MR.openReading = openReading;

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
      MR.atlasData = await MR.unpack(await resp.json());
    }

    const fontCSS = $("atlas-fonts")?.textContent || MR.atlasData.shared?.font || "";
    MR.shared = { font: fontCSS, grain: MR.atlasData.shared?.grain || "" };
    MR.styleBank = MR.atlasData.styles || {};
    MR.defaultLayout = MR.atlasData.layout || null;
    MR.defaultJourneys = MR.atlasData.journeys || null;
    MR.worlds = MR.atlasData.worlds || [];
    MR.sizes = MR.atlasData.sizes || [8400];
    MR.aliases = MR.atlasData.aliases || {};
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
    window.addEventListener("pageshow", event => {
      if (event.persisted && history.state?.finder) MR.restoreFinder?.();
    });
    MR.bindCompareEvents?.();
    MR.bindSearchEvents();
    bindCompanions();
    MR.bindTours?.();
    MR.bindTaxonomy?.();
    MR.bindExportEvents();
    MR.bindViewportEvents();
    bindGlobalShortcuts();
    bindLifecycleObservers();
    setupPwa();
    MR.buildLibrary();
    if (MR.bindWorks) await MR.bindWorks();

    window.addEventListener("hashchange", hashchange);
    window.addEventListener("popstate", popstate);
    if (MR.parseHashRoute().worldId) {
      await MR.facesIn;
      await syncFromHash();
    } else if (history.state?.compareReturn) MR.restoreBibleReturn?.();
    else if (history.state?.taxonomyReturn) MR.restoreTaxonomy?.();
    else if (history.state?.finder) MR.restoreFinder?.();
  }

  MR.boot = boot;
  boot().catch((err) => {
    console.error("Mythograph boot failed:", err);
    const shelvesEl = $("shelves");
    if (shelvesEl) {
      shelvesEl.innerHTML = '<li>Could not load the library. Please reload the page.</li>';
    }
  });
})(_MR);
