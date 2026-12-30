// World, sheet, series, style, region, popover, and Display Configurator management.
((MR) => {
  const { map, trips, renderer, esc, world, $, count, fold, link } = MR;

  function styleSwatch(c) {
    if (c.star) return c.sky;
    if (c.ink) return "#ffffff";
    if (c.diagram) {
      return c.dark
        ? `linear-gradient(135deg,${c.paper} 0%,${c.panelAlt} 55%,${c.trim} 100%)`
        : `linear-gradient(135deg,${c.paper} 0%,${c.panelAlt} 60%,${c.accent} 100%)`;
    }
    if (c.genealogy) {
      return c.dark
        ? `linear-gradient(135deg,${c.paper} 0%,${c.card} 55%,${c.trim} 100%)`
        : `linear-gradient(135deg,${c.paper} 0%,${c.band} 60%,${c.trim} 100%)`;
    }
    if (c.timeline) {
      return c.dark
        ? `linear-gradient(135deg,${c.paper} 0%,${c.bandAlt} 55%,${c.jump} 100%)`
        : `linear-gradient(135deg,${c.paper} 0%,${c.band} 60%,${c.jump} 100%)`;
    }
    if (c.elevation) {
      return c.dark
        ? `linear-gradient(135deg,${c.skyTop} 0%,${c.cutaway} 65%,${c.accent} 100%)`
        : `linear-gradient(135deg,${c.skyTop} 0%,${c.stone} 60%,${c.ground} 100%)`;
    }
    if (c.usesRelief) return "linear-gradient(135deg,#8fc4d8 0%,#b7d2aa 55%,#c5a57a 100%)";
    return `linear-gradient(135deg,${c.oceanEdge} 0%,${c.landCenter} 60%,${c.forest} 100%)`;
  }

  function hasOpenPopover() {
    return Boolean(
      MR.isSplitSheetMenuOpen?.() ||
        $("mapSwitch")?.classList.contains("is-expanded"),
    );
  }

  function closePopovers(restoreFocus = false) {
    if (MR.isSplitSheetMenuOpen?.()) {
      MR.closeSplitSheetMenu?.({ restoreFocus });
    }
    if ($("mapSwitch")?.classList.contains("is-expanded")) {
      setSheetMenuExpanded(false);
      if (restoreFocus) $("sheetMenuBtn")?.focus?.({ preventScroll: true });
    }
  }

  function toggleDisclosure(btn, panel, forceState) {
    if (!btn || !panel) return false;
    const open = forceState !== undefined ? Boolean(forceState) : panel.hidden;
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    return open;
  }

  function setInspectorTab(tabId, { focus = false } = {}) {
    const next = tabId === "view" ? "view" : "explore";
    MR.inspectorTab = next;
    const tExp = $("tabExplore");
    const tView = $("tabView");
    const pExp = $("paneExplore");
    const pView = $("paneView");
    if (tExp && tView && pExp && pView) {
      const isView = next === "view";
      tExp.setAttribute("aria-selected", String(!isView));
      tExp.tabIndex = isView ? -1 : 0;
      tView.setAttribute("aria-selected", String(isView));
      tView.tabIndex = isView ? 0 : -1;
      pExp.hidden = isView;
      pView.hidden = !isView;
      if (focus) (isView ? tView : tExp).focus({ preventScroll: true });
    }
    const scroller = MR.dom.drawer?.querySelector(".drawer-scroll");
    if (scroller) scroller.scrollTop = 0;
  }

  function syncInspectorBadges() {
    const expBadge = $("exploreTabBadge");
    const viewBadge = $("viewTabBadge");
    const viewDot = $("viewTabDot");
    if (!MR.data) return;

    if (expBadge) {
      let text = "";
      if (MR.isDynamicChart()) {
        const g = MR.data.geography || {};
        const n =
          g.chart === "timeline"
            ? (g.events || []).length
            : g.chart === "genealogy"
              ? (g.nodes || []).length
              : (MR.lastGeom?.hits || []).length;
        if (n > 0) text = String(n);
      } else if (MR.routes.length > 0) {
        text = String(MR.routes.length);
      } else if (MR.cycles.length > 1) {
        text = String(MR.cycles.filter((b) => b.unit !== "overview").length);
      }
      expBadge.textContent = text;
      expBadge.hidden = !text;
    }

    const layersMod = Boolean($("layersBtn")?.classList.contains("is-active"));
    const dynMod = Boolean(MR.isDynamicChart() && (MR.dynamicViewKey?.() || MR.dynamicView?.playhead != null));
    if (viewDot) viewDot.hidden = !(layersMod || dynMod);
    if (viewBadge) {
      viewBadge.textContent = "";
      viewBadge.hidden = true;
    }
  }

  function sheetKindTag(w) {
    const ck = MR.chartKeyFor(w);
    const orbital = Boolean(w.geography?.orbits?.length || w.orbital);
    return w.kind || (
      {
        survey: "City",
        stars: orbital ? "Orbits" : "Stars",
        elevation: "Cutaway",
        genealogy: "Family",
        timeline: "Timeline",
        diagram: "Diagram",
      }[ck] || "Map"
    );
  }

  function showKindTag(label, kind) {
    const low = fold(label);
    const k = fold(kind);
    if (!k) return false;
    if (low.includes(k)) return false;
    if (k === "family" && (low.includes("tree") || low.includes("genealogy") || low.includes("family") || low.includes("lineage"))) return false;
    if (k === "cutaway" && (low.includes("elevation") || low.includes("section") || low.includes("tower"))) return false;
    return true;
  }

  function setStyle(next) {
    MR.style = next;
    for (const button of $("styles").children) {
      button.setAttribute("aria-pressed", String(button.dataset.id === MR.style));
    }
    const c = MR.data.styles[MR.style];
    $("stage")?.classList.toggle("dark-plate", !!c.dark);
    const survey = !!MR.data.geography?.survey;
    const orbital = !!c.star && !!(MR.data.geography?.orbits && MR.data.geography.orbits.length);

    $("key").querySelector(".keep").textContent = c.diagram
      ? "❖"
      : c.genealogy
        ? "∞"
        : c.timeline
          ? "✶"
          : c.elevation
            ? "◈"
            : c.star || c.modern || survey
              ? "◉"
              : "♜";
    $("major").textContent = c.diagram
      ? "Interactive plate element — hover or click to inspect notes"
      : c.genealogy
        ? "Major figure · ✶ god · ⊕ fusion · ◎ clone · ∞ paradox"
        : c.timeline
          ? "Major event · ✶ apocalypse · ◈ divergence / jump"
          : c.elevation
            ? "Major tier or hub"
            : c.star
              ? "Charted body or system"
              : survey
                ? "Major civic landmark"
                : "Major stronghold";
    $("minor").textContent = c.diagram
      ? "Use Display controls to toggle bands, vectors, labels & legend"
      : c.genealogy
        ? "Edges: = union · ? secret · ≡ identity · ↻ reincarnation · ⑂ world split"
        : c.timeline
          ? "Arcs: ↻ time jump · ∞ loop · ⑂ world hop · ↺ retrograde · // scale break"
          : c.elevation
            ? "Chamber, dock or station"
            : c.star
              ? "Inferred placement"
              : survey
                ? "Address or local site"
                : "Settlement or landmark";

    const keyLand = $("keyLandPath");
    const keyArc = $("keyArcPath");
    if (keyLand && keyArc) {
      $("journeyKey").hidden = !MR.usesJourneyOverlay() || !MR.cycles.length;
      for (const row of $("journeyKey").children) {
        row.hidden = !!(c.timeline || c.genealogy) && !row.contains(keyLand);
      }
      if (c.diagram) {
        keyLand.textContent = "Primary structural trace or sequence";
        keyArc.textContent = "Secondary vector, cross-reference or arc";
      } else if (c.genealogy) {
        keyLand.textContent = "Highlighted lineage relationships";
        keyArc.textContent = "Curved bloodline, fusion or temporal loop";
      } else if (c.timeline) {
        keyLand.textContent = "Selected chronology & causal links";
        keyArc.textContent = "Time jump, world hop or retrograde leap";
      } else if (c.elevation) {
        keyLand.textContent = "Vertical / tier route";
        keyArc.textContent = "Vessel, shaft or threshold transit";
      } else if (orbital) {
        keyLand.textContent = "Direct orbital transit";
        keyArc.textContent = "Interplanetary / sling arc";
      } else if (c.star) {
        keyLand.textContent = "Hyperlane transit";
        keyArc.textContent = "Deep-space / starship jump";
      } else if (survey) {
        keyLand.textContent = "Street / foot path (arrows show direction)";
        keyArc.textContent = "Canal, tram or harbour crossing";
      } else {
        keyLand.textContent = "Land path (arrows show direction)";
        keyArc.textContent = "Sea or river crossing";
      }
    }

    if (MR.routes.some(r => r.tint)) {
      MR.assignColors();
      MR.renderActiveTray();
    }
    $("key").classList.toggle("monochrome", !!c.ink);
    $("key").style.setProperty("--route", c.dark ? "#b57418" : trips.color(0, c));
    MR.plateKey = "";
    MR.lastLabelKey = "";
    MR.lastJourneyKey = "";
    MR.sharpBox = null;
    MR.rendered.valid = false;
    renderDisplayMenu();
    MR.renderNotes();
    MR.syncSplitStyle?.(MR.style);
    MR.schedule(true);
  }

  function library({ keepAddress = false } = {}) {
    MR.closeSplit?.();
    MR.navToken++;
    MR.a11y?.clear();
    MR.stopPlayback();
    MR.stopDynamicPlay?.();
    MR.clearNavReturnStack?.();
    MR.cancelDeferredRender(true);
    closePopovers(false);
    MR.releaseActiveRelief();
    MR.clearPlateCache();
    MR.shrinkStageCanvases();
    MR.dynamicView = null;
    MR.dynamicControls = null;
    MR.dynamicScrubOpen = false;
    MR.lastGeom = null;
    MR.lastGeomKey = "";
    if ($("dynamicBar")) $("dynamicBar").hidden = true;
    if ($("dynamicPanel")) {
      $("dynamicPanel").hidden = true;
      $("dynamicPanel").innerHTML = "";
    }
    MR.lastLabelLayout = null;
    MR.lastJourneyLayout = null;
    MR.lastLabelKey = "";
    MR.lastJourneyKey = "";
    MR.hoveredHit = null;
    MR.selectedDiagHit = null;
    MR.hoveredRouteIdx = -1;
    MR.lastTooltipKey = "";
    $("tooltip").hidden = true;
    $("callout").hidden = true;
    renderer.clearCaches?.();
    map.clearGeomCache?.();
    trips.clearSegCache?.();
    $("library").hidden = false;
    MR.dom.header.hidden = MR.dom.main.hidden = true;
    document.title = MR.atlasData.title + (MR.atlasData.subtitle ? " — " + MR.atlasData.subtitle : "");
    if (!keepAddress) {
      MR.replaceHashRaw(MR.formatLibraryHash(MR.libraryState ? MR.libraryState() : {}));
    }
    MR.resumeThumbPump?.();
    MR.returnToEntry();
  }

  function sectionTermsFor(worldObj) {
    const ch = worldObj?.geography?.chart || "land";
    if (ch === "stars") return { plural: "Sectors", singular: "sector", all: "All sectors", find: "Find a sector…" };
    if (ch === "elevation") return { plural: "Tiers", singular: "tier", all: "All tiers", find: "Find a tier…" };
    if (ch === "genealogy") return { plural: "Zones", singular: "zone", all: "All zones", find: "Find a zone…" };
    if (ch === "timeline") return { plural: "Eras", singular: "era", all: "All eras", find: "Find an era…" };
    if (ch === "diagram") return { plural: "Zones", singular: "zone", all: "All zones", find: "Find a zone…" };
    return { plural: "Regions", singular: "region", all: "All regions", find: "Find a region…" };
  }

  function syncDrawerCopy() {
    const ch = MR.data?.geography?.chart || "land";
    const warning = $("warning");
    const activeHeading = $("activeHeading");
    const rosterLabel = $("rosterLabel");
    const rosterFilter = $("rosterFilter");
    const rosterEl = $("roster");

    if (ch === "genealogy") {
      if (warning) warning.textContent = "Select a tour to highlight relationships & loops.";
      if (activeHeading) activeHeading.textContent = "Active tours";
      if (rosterLabel) rosterLabel.textContent = "Chains & loops";
      if (rosterFilter) rosterFilter.placeholder = "Filter chains & loops…";
      rosterEl?.setAttribute("aria-label", "Chains and loops");
    } else if (ch === "timeline") {
      if (warning) warning.textContent = "Select one or more titles to rescale timeline axes, or use presets above.";
      if (activeHeading) activeHeading.textContent = "Highlighted threads";
      if (rosterLabel) rosterLabel.textContent = "Actors & lifelines";
      if (rosterFilter) rosterFilter.placeholder = "Filter actors & lifelines…";
      rosterEl?.setAttribute("aria-label", "Actors and lifelines");
    } else if (ch === "diagram") {
      if (warning) warning.textContent = "Hover or click any diagram element to inspect canonical notes.";
      if (activeHeading) activeHeading.textContent = "Active overlays";
      if (rosterLabel) rosterLabel.textContent = "Threads";
      if (rosterFilter) rosterFilter.placeholder = "Filter threads…";
      rosterEl?.setAttribute("aria-label", "Threads");
    } else if (ch === "elevation" && MR.data?.geography?.standard === 3) {
      if (warning) warning.textContent = "Choose a tour, and the picture shows what belongs to it.";
      if (activeHeading) activeHeading.textContent = "Chosen";
      if (rosterLabel) rosterLabel.textContent = "Tours";
      if (rosterFilter) rosterFilter.placeholder = "Filter tours…";
      rosterEl?.setAttribute("aria-label", "Tours");
    } else {
      if (warning) warning.textContent = "Select a title to follow a route or compare up to eight at once.";
      if (activeHeading) activeHeading.textContent = "Active routes";
      if (rosterLabel) rosterLabel.textContent = "Travelers & groups";
      if (rosterFilter) rosterFilter.placeholder = "Filter by name…";
      rosterEl?.setAttribute("aria-label", "Travelers and groups");
    }
  }

  function syncLevelsQuickPill() {
    const sec = $("levelsQuick");
    const btn = $("allLevelsBtn");
    if (!sec || !btn) return;
    const levelsMeta = MR.data?.geography?.levels;
    const hasLevels = Boolean(levelsMeta?.levels?.length);
    sec.hidden = !hasLevels;
    if (!hasLevels) return;
    const lbl = levelsMeta.label || "All levels";
    const on = Boolean(MR.displayOpts.allLevels);
    btn.setAttribute("aria-pressed", String(on));
    const lblSpan = $("allLevelsLabel");
    if (lblSpan) lblSpan.textContent = lbl;
    const stateEl = $("allLevelsState");
    if (stateEl) stateEl.textContent = on ? "On" : "Off";
    btn.setAttribute("aria-label", (on ? "Hide " : "Show ") + lbl);
  }

  function selectWorld(item) {
    MR.releaseCatalogueMemory();
    MR.stopPlayback();
    MR.stopDynamicPlay?.();
    MR.cancelDeferredRender(true);
    if (MR.reliefIdleTimer) {
      clearTimeout(MR.reliefIdleTimer);
      MR.reliefIdleTimer = 0;
    }

    const prevId = MR.data?.id;
    const prevTitle = MR.data?.title;
    const nextHasRelief = Boolean(item.relief || item._reliefUrl);
    if (!nextHasRelief || (MR.activeRelief.worldId && MR.activeRelief.worldId !== item.id)) {
      MR.releaseActiveRelief();
    }

    MR.data = { ...item, assets: MR.shared };
    MR.clearPlateCache();
    MR.lastLabelLayout = null;
    MR.lastJourneyLayout = null;
    MR.lastLabelKey = "";
    MR.lastJourneyKey = "";
    MR.sharpBox = null;
    MR.rendered.valid = false;
    MR.hoveredHit = null;
    MR.selectedDiagHit = null;
    MR.hoveredRouteIdx = -1;
    MR.primaryPeerHighlights = null;
    MR.onPrimarySelectChange?.(null);
    MR.lastTooltipKey = "";
    MR.expandedGroup = null;

    // Preserve user Display settings across companion sheets of the same work;
    // reset standard display options only when switching to a different work/collection.
    if (prevTitle !== item.title || MR.dom.main.hidden) {
      Object.assign(MR.displayOpts, MR.DEFAULT_DISPLAY);
    }
    if (prevId !== item.id || MR.dom.main.hidden) {
      MR.displayOpts.allLevels = Boolean(item.geography?.allLevels);
    }

    $("library").hidden = true;
    MR.dom.header.hidden = MR.dom.main.hidden = false;
    const preserveParams = {};
    const ovParam = MR.serializeOverlayParam?.(MR.data);
    if (ovParam) preserveParams.overlays = ovParam;
    if (
      MR.splitActive &&
      MR.splitSheetId &&
      MR.splitSheetId !== item.id &&
      prevTitle === item.title
    ) {
      preserveParams.with = MR.splitSheetId;
    }
    MR.updateUrlHash(
      item.id,
      Object.keys(preserveParams).length ? { params: preserveParams } : undefined,
    );
    MR.renderNavBackPill?.();
    MR.renderCompanions?.();
    MR.updateViewMetrics();

    MR.activePlace = "";
    MR.renderOpening?.(MR.data);
    MR.renderPlaces?.();
    $("realm").textContent = MR.data.name;
    $("stage").classList.toggle("stellar", MR.data.geography.chart === "stars");
    $("stage").classList.toggle("painted", MR.data.geography.standard === 3);
    $("stage").classList.toggle("elevation", MR.data.geography.chart === "elevation");
    $("stage").classList.toggle("genealogy", MR.data.geography.chart === "genealogy");
    $("stage").classList.toggle("timeline", MR.data.geography.chart === "timeline");
    $("stage").classList.toggle("diagram", MR.data.geography.chart === "diagram");
    document.title = MR.data.name + " · " + MR.atlasData.title;
    const seriesEl = document.querySelector(".series");
    if (seriesEl) {
      const nameLow = fold(MR.data.name);
      const titleLow = fold(MR.data.title);
      const alreadyNamed = Boolean(titleLow && (nameLow === titleLow || nameLow.startsWith(titleLow + " ")));
      const showSeries = Boolean(MR.data.title && !alreadyNamed);
      seriesEl.textContent = showSeries ? MR.data.title : "";
      seriesEl.hidden = !showSeries;
    }
    $("geoNote").textContent = MR.data.geography.note || "";
    $("geoNote").hidden = !MR.data.geography.note;
    $("geoLinks").innerHTML = (MR.data.geography.sources || []).map(link).join("");
    $("geographyNotes").hidden = !MR.data.geography.note && !MR.data.geography.chronology && !(MR.data.geography.sources || []).length;

    const styles = map.stylesFor(MR.data);
    if (MR.data.geography?.chart === "diagram" && prevId !== item.id) {
      MR.style = MR.data.geography.preferDark && Object.hasOwn(styles, "relief") ? "relief" : Object.keys(styles)[0];
    } else if (MR.style === undefined || !Object.hasOwn(styles, MR.style)) {
      MR.style = Object.keys(styles)[0];
    }
    MR.initDynamicView?.(MR.data);
    MR.a11y?.sheet();
    MR.renderDiagramIndex();
    $("styles").replaceChildren();
    for (const [id, label] of Object.entries(styles)) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.id = id;
      button.innerHTML = `<span class="swatch" style="background:${styleSwatch(MR.data.styles[id])}"></span><span>${esc(label)}</span>`;
      button.onclick = () => setStyle(id);
      $("styles").append(button);
    }

    // Inline disclosure defaults: Regions & Key start closed; Display Layers starts open on non-dynamic maps.
    toggleDisclosure($("regionsBtn"), $("regionsMenu"), false);
    toggleDisclosure($("layersBtn"), $("layersMenu"), !MR.isDynamicChart());
    toggleDisclosure($("keyToggle"), $("key"), false);

    // Choose the most helpful default Inspector tab for this artifact.
    const defaultTab =
      MR.isDynamicChart() && !MR.hasPaintedLine() && (window.innerWidth > 720 || MR.hasBoardBooks())
        ? "view"
        : "explore";
    setInspectorTab(defaultTab);

    MR.activeRegion = "";
    MR.regionQuery = "";
    if ($("regionFilter")) $("regionFilter").value = "";
    syncDrawerCopy();
    syncRegionsButton();
    renderRegionsMenu();
    syncLevelsQuickPill();
    syncInspectorBadges();

    // On desktop, silently idle pre-decode relief so switching to Relief is instant;
    // on mobile/touch, defer relief decoding until a relief style is actually chosen to save RAM.
    if (!MR.isTouchMobile() && nextHasRelief && MR.activeRelief.worldId !== MR.data.id) {
      const targetWorld = MR.data;
      MR.reliefIdleTimer = setTimeout(() => {
        MR.reliefIdleTimer = 0;
        const run = () => {
          if (MR.data?.id === targetWorld.id && !MR.dom.main.hidden) MR.ensureReliefBitmap(targetWorld);
        };
        if (typeof requestIdleCallback === "function") requestIdleCallback(run, { timeout: 1200 });
        else run();
      }, 400);
    }
  }

  function syncRegionsButton() {
    const btn = $("regionsBtn");
    if (!btn) return;
    const terms = sectionTermsFor(MR.data);
    btn.classList.toggle("is-active", !!MR.activeRegion);
    $("regionsLabel").textContent = MR.activeRegion || terms.plural;
    $("regionsDot").hidden = !MR.activeRegion;
    const label = MR.activeRegion
      ? `${terms.singular[0].toUpperCase() + terms.singular.slice(1)}: ${MR.activeRegion} (click to change)`
      : `Jump to ${terms.singular}`;
    btn.title = label;
    btn.setAttribute("aria-label", label);
  }

  function renderRegionsMenu() {
    const areas = Object.keys(MR.data?.places?.regions || {}).sort();
    $("regions").hidden = !areas.length;
    if (!areas.length) return;
    const terms = sectionTermsFor(MR.data);
    const headEl = $("regionsHeading");
    if (headEl) headEl.textContent = terms.plural;
    $("regionsMenu").setAttribute("aria-label", terms.plural);
    $("regionsList").setAttribute("aria-label", terms.plural);
    if ($("regionFilter")) {
      $("regionFilter").placeholder = terms.find;
      $("regionFilter").setAttribute("aria-label", `Filter ${terms.plural.toLowerCase()}`);
    }
    $("regionsCount").textContent = String(areas.length);
    $("regionsMenu").classList.toggle("wide", areas.length > 10);
    $("regionFilterWrap").hidden = areas.length <= 8;
    const allBtn = $("regionsAll");
    allBtn.setAttribute("aria-pressed", String(!MR.activeRegion));
    allBtn.textContent = MR.activeRegion ? `Reset · ${terms.all}` : terms.all;

    const q = fold(MR.regionQuery);
    const filtered = q ? areas.filter((name) => fold(name).includes(q)) : areas;
    const listEl = $("regionsList");
    listEl.classList.toggle("two-col", areas.length > 10 && filtered.length > 4);
    listEl.innerHTML =
      filtered
        .map((name) => {
          const sel = name === MR.activeRegion;
          return `<button type="button" class="region-opt" role="option" data-region="${esc(name)}" aria-selected="${sel}">
            <span>${esc(name)}</span>${sel ? '<svg aria-hidden="true"><use href="#check"/></svg>' : ""}
          </button>`;
        })
        .join("") || `<div class="roster-empty">No matching ${esc(terms.plural.toLowerCase())}.</div>`;
  }

  function setRegion(name, { fitView = true, close = true } = {}) {
    const valid = !!(name && MR.data?.places?.regions && Object.hasOwn(MR.data.places.regions, name));
    MR.activeRegion = valid ? name : "";
    syncRegionsButton();
    renderRegionsMenu();
    if (fitView) {
      MR.frame = MR.activeRegion
        ? MR.data.places.regions[MR.activeRegion]
        : MR.routes.length
          ? trips.bounds(MR.data, MR.routes)
          : world;
      MR.fit(MR.frame, true);
    }
    if (close) toggleDisclosure($("regionsBtn"), $("regionsMenu"), false);
  }

  // One list holds every volume of the sheet, so any run can be chosen even
  // when it crosses from one part of a series into the next.
  function listVolumes() {
    const place = (b) => MR.volumeOrder === "story" ? -1 : MR.volumeAt(b.title);
    const at = (b) => (b.unit === "overview" ? -1 : place(b) < 0 ? Infinity : place(b));
    return [...MR.data.books].sort((a, b) => at(a) - at(b) || 0);
  }

  // The published list is in story order. The switch is there only when the
  // two orders differ.
  const twoOrders = () => {
    const titles = MR.data.books.filter((b) => b.unit !== "overview").map((b) => b.title);
    const order = MR.readingOrder().filter((t) => titles.includes(t));
    return order.length === titles.length && order.some((t, i) => t !== titles[i]);
  };

  function setVolumeOrder(order) {
    MR.volumeOrder = order === "story" ? "story" : "reading";
    MR.cycles = listVolumes();
    MR.setBooks(MR.selectedBooks);
  }

  function selectSeries(seriesName, preserveBookTitles = null) {
    MR.activeSeries = seriesName || "";
    MR.cycles = listVolumes();
    const ch = MR.data.geography.chart;
    const hideTravel = !MR.cycles.length || ch === "genealogy" || (ch === "diagram" && !MR.hasBoardBooks());
    $("travel").hidden = hideTravel;
    $("journeyKey").hidden = !MR.cycles.length || !MR.usesJourneyOverlay();
    $("journeyNotes").hidden = !MR.cycles.length || !MR.usesJourneyOverlay();
    if (!MR.usesJourneyOverlay()) {
      $("dock").hidden = true;
      $("record").hidden = true;
    }
    MR.bookQuery = "";
    if ($("bookFilter")) $("bookFilter").value = "";
    MR.booksCollapsed = false;
    MR.lastPickedBookIdx = -1;
    MR.routes = [];
    MR.expandedGroup = null;
    const wanted = Array.isArray(preserveBookTitles)
      ? preserveBookTitles
      : preserveBookTitles
        ? [preserveBookTitles]
        : [];
    const matchedBooks = wanted.length ? MR.cycles.filter((b) => wanted.includes(b.title)) : [];
    setStyle(MR.style);
    MR.setBooks(matchedBooks);
  }

  const TIER_ORDER = { timeline: 1, atlas: 2, relations: 3, structure: 4 };
  const TIER_HEADINGS = {
    timeline: "Timelines",
    atlas: "Maps & Cutaways",
    relations: "Genealogies & Relations",
    structure: "Structural Diagrams",
  };

  function sheetTierOf(w) {
    if (Object.hasOwn(TIER_ORDER, w.tier)) return w.tier;
    const ch = w.geography?.chart || w.chart || "land";
    if (ch === "timeline") return "timeline";
    if (ch === "genealogy") return "relations";
    if (ch === "diagram") return "structure";
    return "atlas";
  }

  function setSheetMenuExpanded(open) {
    const bar = $("mapSwitch");
    const btn = $("sheetMenuBtn");
    const filterWrap = $("sheetFilterWrap");
    const filterInput = $("sheetFilter");
    if (!bar || !btn) return;
    const next = Boolean(open);
    bar.classList.toggle("is-expanded", next);
    btn.setAttribute("aria-expanded", String(next));
    if (filterWrap) filterWrap.hidden = !next || MR.shelfItems.length <= 7;
    if (!next && filterInput && filterInput.value) {
      filterInput.value = "";
      applySheetFilter("");
    }
    if (next && filterWrap && !filterWrap.hidden) filterInput?.focus();
    else syncSheetOverflow();
  }

  function applySheetFilter(raw) {
    const q = fold(raw || "");
    for (const el of $("mapTabs").children) {
      if (el.tagName !== "BUTTON") continue;
      const hay = fold((el.textContent || "") + " " + (el.dataset.tier || "") + " " + (el.dataset.mapId || ""));
      el.hidden = Boolean(q) && !hay.includes(q);
    }
  }

  function syncSheetOverflow() {
    const bar = $("mapSwitch");
    const strip = $("mapTabs");
    const badge = $("sheetOverflowBadge");
    if (!bar || !strip || !badge || bar.hidden) return;
    if (bar.classList.contains("is-expanded")) {
      badge.hidden = true;
      return;
    }
    const btns = [...strip.querySelectorAll("button[data-map-id]")];
    const stripRect = strip.getBoundingClientRect?.();
    const clipped = stripRect && strip.scrollWidth > strip.clientWidth + 4
      ? btns.filter((b) => {
          const r = b.getBoundingClientRect();
          const vis = Math.min(r.right, stripRect.right) - Math.max(r.left, stripRect.left);
          return vis < 24;
        }).length
      : 0;
    bar.classList.toggle("has-overflow", clipped > 0);
    badge.textContent = clipped > 0 ? `+${clipped} more` : "";
    badge.hidden = clipped === 0;
  }

  function stepSheet(delta) {
    if (MR.shelfItems.length < 2) return;
    const idx = MR.shelfItems.findIndex((w) => w.id === MR.data?.id);
    const next = MR.shelfItems[(Math.max(0, idx) + delta + MR.shelfItems.length) % MR.shelfItems.length];
    if (next && next.id !== MR.data?.id) selectCompanion(next);
  }

  function selectMap(item, preferredSeries = null, preserveBookTitles = null) {
    const keepTrav = MR.previousName || (MR.routes[MR.activeRoute] || MR.routes[0])?.name || "";
    const prevSeries = MR.activeSeries;
    if (item.id !== MR.data?.id || MR.dom.main.hidden) selectWorld(item);
    MR.previousName = keepTrav;

    for (const btn of $("mapTabs").querySelectorAll("button[data-map-id]")) {
      const sel = btn.dataset.mapId === item.id;
      btn.setAttribute("aria-selected", String(sel));
      btn.tabIndex = sel ? 0 : -1;
      if (sel && !$("mapSwitch")?.classList.contains("is-expanded")) {
        btn.scrollIntoView?.({ block: "nearest", inline: window.innerWidth <= 720 ? "center" : "nearest" });
      }
    }
    requestAnimationFrame?.(syncSheetOverflow);

    const seriesList = item.books.length ? [...new Set(item.books.map((b) => b.series))] : [];
    const nextSeries =
      preferredSeries && seriesList.includes(preferredSeries)
        ? preferredSeries
        : prevSeries && seriesList.includes(prevSeries)
          ? prevSeries
          : seriesList[0] || "";
    MR.renderPrimaryOverlayBar?.();
    MR.updateSplitButton?.();
    selectSeries(nextSeries, preserveBookTitles);
  }

  function selectCompanion(target) {
    // Use reviewed identity before falling back to matching local captions.
    const books = MR.selectedBooks.map(book => {
      const match = book._selectionId && target.books.find(b => b._selectionId === book._selectionId);
      return match || target.books.find(b => b.title === book.title);
    }).filter(Boolean);
    return MR.commitReading(() => {
      MR.settlePanel(target);
      selectMap(target, books[0]?.series || MR.activeSeries, books.map(b => b.title));
      if (!MR.routes.length) MR.openOnPhone?.();
    });
  }

  async function openShelf(target, series = null, opts = {}) {
    const myToken = ++MR.navToken;
    const list = MR.shelves.get(target.title) || [target];
    const toLoad = list.includes(target) ? list : [target, ...list];
    try {
      await Promise.all(toLoad.map((w) => MR.ensureWorldLoaded(w)));
    } catch (err) {
      if (myToken === MR.navToken) {
        console.error(err);
        MR.showToast("Could not load " + (target.name || target.title) + ". Please check your connection and retry.", 4200);
      }
      return false;
    }
    if (myToken !== MR.navToken) return false;

    return MR.commitReading(() => displayShelf(target, series, opts));
  }

  // Commit a fully loaded shelf synchronously so a late response can never
  // steal selection or suppress history while a new request is loading.
  function displayShelf(target, series = null, opts = {}) {
    const list = MR.shelves.get(target.title) || [target];
    const prevTitle = MR.data?.title;
    if (!opts.preserveReturnStack && prevTitle && prevTitle !== target.title) {
      MR.clearNavReturnStack?.();
    }

    MR.shelfItems = list;
    MR.indexPeople(MR.shelfItems);
    MR.previousName = "";
    MR.activeSeries = "";

    const mapTabs = $("mapTabs");
    mapTabs.replaceChildren();
    setSheetMenuExpanded(false);
    $("mapSwitch").hidden = MR.shelfItems.length < 2;
    if (MR.shelfItems.length >= 2) {
      $("mapCount").textContent = String(MR.shelfItems.length);
      const ordered = [...MR.shelfItems].sort((a, b) => (TIER_ORDER[sheetTierOf(a)] || 9) - (TIER_ORDER[sheetTierOf(b)] || 9));
      MR.shelfItems = ordered;
      MR.buildShelfCrossIndex?.(MR.shelfItems);
      const tierCount = new Set(MR.shelfItems.map(sheetTierOf)).size;
      let lastTier = null;
      for (const w of MR.shelfItems) {
        const tier = sheetTierOf(w);
        if (tierCount > 1 && tier !== lastTier) {
          if (lastTier !== null) {
            const sep = document.createElement("span");
            sep.className = "sheet-tier-sep";
            sep.setAttribute("aria-hidden", "true");
            mapTabs.append(sep);
          }
          const heading = document.createElement("div");
          heading.className = "sheet-tier-heading";
          heading.setAttribute("role", "presentation");
          heading.textContent = TIER_HEADINGS[tier] || "Canonical Atlas";
          mapTabs.append(heading);
          lastTier = tier;
        }
        const ck = MR.chartKeyFor(w);
        const sel = w.id === target.id;
        const label = MR.shortMapLabel(w);
        const kind = sheetKindTag(w);
        // A phone shows the kind first, so a tag that repeats the name still counts.
        const kindHtml = `<span class="sheet-kind${showKindTag(label, kind) ? "" : " implied"}">${esc(kind)}</span>`;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.mapId = w.id;
        btn.dataset.tier = tier;
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", String(sel));
        btn.tabIndex = sel ? 0 : -1;
        btn.title = `${label} (${kind} · ${tier})`;
        btn.innerHTML = `<span class="chart-dot ${esc(ck)}" aria-hidden="true"></span><span class="sheet-name">${esc(label)}</span>${kindHtml}`;
        btn.onclick = () => {
          setSheetMenuExpanded(false);
          if (MR.data?.id === w.id) return;
          selectCompanion(w);
        };
        mapTabs.append(btn);
      }
      requestAnimationFrame?.(syncSheetOverflow);
    }
    MR.settlePanel(target);
    selectMap(target, series);
    MR.openOnPhone?.();
    return true;
  }

  // ─────────────────────────── CHART- & STYLE-AWARE DISPLAY CONFIGURATOR ───────────────────────────
  function displaySchemaFor(worldObj, c) {
    if (!worldObj || !c) return [];
    const geo = worldObj.geography || {};
    const places = worldObj.places || {};
    const chart = c.diagram
      ? "diagram"
      : c.genealogy
        ? "genealogy"
        : c.timeline
          ? "timeline"
          : c.elevation
            ? "elevation"
            : c.star
              ? "stars"
              : "land";
    if (chart === "diagram") {
      const sections = [
        {
          title: "Labels",
          items: [
            { key: "settlements", label: "Element labels & values" },
            { key: "titles", label: "Titles & scholarly notes" },
          ],
        },
        {
          title: "Layers",
          items: [
            { key: "terrain", label: "Drafting grid & texture" },
            { key: "networks", label: "Vectors, links & flows" },
            { key: "boundaries", label: "Zones, rings & bands" },
            { key: "ornaments", label: "Frame, colophon & legend" },
          ],
        },
      ];
      if ((worldObj.books || []).length > 0 && MR.routes.length > 0 && MR.usesJourneyOverlay(worldObj)) {
        sections.push({
          title: "Active traces",
          items: [
            { key: "routes", label: "Overlay traces" },
            { key: "chevrons", label: "Direction arrows", subOf: "routes" },
            { key: "badges", label: "Stop badges", subOf: "routes" },
          ],
        });
      }
      return sections;
    }
    const survey = chart === "land" && !!geo.survey;
    const orbital = chart === "stars" && !!(geo.orbits && geo.orbits.length);
    const relief = chart === "land" && !!c.usesRelief;
    const hasLevels = Boolean(geo.levels?.levels?.length);

    const hasSettlements =
      chart === "genealogy"
        ? (geo.nodes || []).length > 0
        : chart === "timeline"
          ? (geo.events || []).length > 0
          : Object.keys(places.settlements || {}).length > 0;
    const hasTitles =
      Object.keys(places.titles || {}).length > 0 ||
      ((chart === "genealogy" || chart === "timeline") && (geo.annotations || []).length > 0);
    const hasDetails =
      Object.keys(places.details || {}).length > 0 ||
      Object.keys(places.estimates || {}).length > 0 ||
      (worldObj.land?.roads || []).some((r) => r.name) ||
      (geo.lanes || []).some((l) => l.name) ||
      (geo.lines || []).some((l) => l.name);
    const hasNetworks =
      chart === "genealogy"
        ? (geo.edges || []).length > 0 || (geo.unions || []).length > 0
        : chart === "timeline"
          ? (geo.links || []).length > 0 || (geo.spans || []).length > 0
          : chart === "land"
            ? (worldObj.land?.roads || []).length > 0
            : chart === "stars"
              ? !!c.layers.grid || (geo.lanes || []).length > 0 || (geo.orbits || []).some((o) => o.kind !== "zone")
              : !!c.layers.grid || (geo.lines || []).length > 0;
    const hasBoundaries =
      chart === "genealogy"
        ? (geo.bands || []).length > 0
        : chart === "timeline"
          ? (geo.eras || []).length > 0
          : chart === "land"
            ? (geo.boundaries || []).length > 0
            : chart === "stars"
              ? (geo.orbits || []).some((o) => o.kind === "zone")
              : (geo.strata || []).length > 0;
    const hasOrnaments = !!(c.layers.frame || c.layers.cartouche || c.layers.compass || c.layers.axis || c.layers.ships);
    const hasBooks = (worldObj.books || []).length > 0;

    const typo = [];
    if (hasSettlements) {
      typo.push({
        key: "settlements",
        label:
          chart === "genealogy"
            ? "Figures & lineage cards"
            : chart === "timeline"
              ? "Dated events & milestones"
              : chart === "elevation"
                ? "Tiers & chambers"
                : orbital
                  ? "Planets, moons & stations"
                  : chart === "stars"
                    ? "Charted systems"
                    : survey
                      ? "Landmarks & addresses"
                      : "Strongholds & settlements",
      });
    }
    if (hasTitles) {
      typo.push({
        key: "titles",
        label:
          chart === "genealogy"
            ? "Editorial & paradox notes"
            : chart === "timeline"
              ? "Chronology notes & headings"
              : chart === "elevation"
                ? "Tier & hall titles"
                : orbital
                  ? "Zone & sector titles"
                  : chart === "stars"
                    ? "Sector & arm titles"
                    : survey
                      ? "District & sea titles"
                      : "Region & sea titles",
      });
    }
    if (hasDetails) {
      typo.push({
        key: "zoomLandmarks",
        label:
          chart === "elevation"
            ? "Zoom chambers & shafts"
            : orbital
              ? "Moons & local stations"
              : chart === "stars"
                ? "Deep systems & lane names"
                : survey
                  ? "Street names & local sites"
                  : "Zoom sites & road names",
      });
    }

    const carto = [];
    if (hasLevels) {
      carto.push({
        key: "allLevels",
        label: geo.levels.label || "All levels",
        subtitle: "Include every level & interpretive illustrations",
      });
    }
    carto.push({
      key: "terrain",
      label:
        chart === "genealogy"
          ? "Drafting grid & parchment texture"
          : chart === "timeline"
            ? "World/story tracks & grid"
            : chart === "elevation"
              ? "Hatching, clouds & texture"
              : orbital
                ? "Asteroid belts & starfield"
                : chart === "stars"
                  ? "Starfield, nebulae & core"
                  : survey
                    ? "City blocks, hatching & texture"
                    : relief
                      ? "Hillshade relief & bathymetry"
                      : "Mountains, forests & texture",
    });
    if (hasNetworks) {
      carto.push({
        key: "networks",
        label:
          chart === "genealogy"
            ? "Bloodlines & unions"
            : chart === "timeline"
              ? "Duration spans & temporal arcs"
              : chart === "elevation"
                ? "Arch. linework & drafting grid"
                : orbital
                  ? "Orbits & transit lanes"
                  : chart === "stars"
                    ? "Galactic grid & hyperlanes"
                    : survey
                      ? "Streets, avenues, rails & canals"
                      : "Roads & trails",
      });
      if (chart === "genealogy") {
        const hasOverlayEdges =
          typeof AtlasGenealogy !== "undefined"
            ? (geo.edges || []).some((e) => AtlasGenealogy.isOverlayEdge(e)) || (geo.nodes || []).some((n) => n.capsule)
            : (geo.edges || []).length > 0;
        if (hasOverlayEdges) {
          carto.push({
            key: "genealogyOverlays",
            label: "Ontological & temporal overlays",
            subtitle: "Fusions ⊕, possessions ✦, identities ≡ & time loops ∞",
            subOf: "networks",
          });
        }
        carto.push({
          key: "edgeLabels",
          label: "Static edge captions",
          subtitle: "Show notes at rest (always shown on hover)",
          subOf: "networks",
        });
      }
    }
    if (hasBoundaries) {
      carto.push({
        key: "boundaries",
        label:
          chart === "genealogy"
            ? "House, world & era zones"
            : chart === "timeline"
              ? "Era & cycle columns"
              : chart === "elevation"
                ? "Elevation strata bands"
                : orbital
                  ? "Zone frontiers"
                  : chart === "stars"
                    ? "Zone rings"
                    : survey
                      ? "District boundaries"
                      : "Borders & walls",
      });
    }
    if (hasOrnaments) {
      carto.push({
        key: "ornaments",
        label:
          chart === "genealogy"
            ? "Frame, cartouche & house key"
            : chart === "timeline"
              ? "Frame, axis ruler & cartouche"
              : chart === "elevation"
                ? "Frame, title block & ruler"
                : chart === "stars"
                  ? "Frame & chart plaque"
                  : survey
                    ? "Frame, compass & title block"
                    : relief
                      ? "Compass & cartouche"
                      : "Frame, compass & cartouche",
      });
    }

    if (chart === "timeline" && (worldObj.books || []).length > 1) {
      carto.push({
        key: "focusActiveBooks",
        label: "Dim unselected events",
        subtitle: "Highlight the selection. All events stay visible.",
      });
    }

    const sections = [];
    if (typo.length) sections.push({ title: "Labels", items: typo });
    if (carto.length) sections.push({ title: "Layers", items: carto });
    if (hasBooks && MR.routes.length > 0 && MR.usesJourneyOverlay(worldObj)) {
      const journeyItems = [
        {
          key: "routes",
          label:
            chart === "genealogy"
              ? "Highlighted relationships"
              : chart === "timeline"
                ? "Selected events"
                : chart === "elevation"
                  ? "Vertical paths"
                  : orbital
                    ? "Orbital arcs"
                    : chart === "stars"
                      ? "Starship arcs"
                      : "Journey paths",
        },
        { key: "chevrons", label: "Direction arrows", subOf: "routes" },
        { key: "badges", label: "Stop badges & leaders", subOf: "routes" },
        { key: "presenceRings", label: "Area & estimate rings", subOf: "routes" },
      ];
      if (chart === "timeline" || chart === "genealogy") {
        journeyItems.splice(1, 3, { key: "badges", label: "Tour badges", subOf: "routes" });
      }
      sections.push({
        title: "Active traces",
        items: journeyItems,
      });
    }
    return sections;
  }

  function updateDisplayBadge() {
    if (!MR.data || !MR.style) return;
    const schema = displaySchemaFor(MR.data, MR.data.styles[MR.style]);
    const visibleKeys = schema.flatMap((s) => s.items.map((it) => it.key));
    const stdVisibleKeys = visibleKeys.filter((k) => k !== "allLevels");
    const hasLevels = visibleKeys.includes("allLevels");
    const defaultAllLevels = Boolean(MR.data.geography?.allLevels);
    const allLevelsDiff = hasLevels && Boolean(MR.displayOpts.allLevels) !== defaultAllLevels;

    let diffCount = 0;
    for (const k of stdVisibleKeys) {
      const defVal = Object.hasOwn(MR.DEFAULT_DISPLAY, k) ? Boolean(MR.DEFAULT_DISPLAY[k]) : true;
      if (Boolean(MR.displayOpts[k]) !== defVal) diffCount++;
    }
    const customized = diffCount > 0 || allLevelsDiff;

    const badge = $("layersBadge");
    if (badge) {
      badge.hidden = !customized;
      badge.textContent = diffCount ? `${diffCount} mod` : allLevelsDiff ? (MR.displayOpts.allLevels ? "All" : "Canon") : "";
    }
    const dot = $("layersDot");
    if (dot) dot.hidden = !customized;
    const resetBtn = $("displayReset");
    if (resetBtn) resetBtn.hidden = !customized;
    $("layersBtn")?.classList.toggle("is-active", customized);

    syncLevelsQuickPill();
    syncInspectorBadges();

    const presetEl = $("displayPresets");
    if (presetEl) {
      for (const btn of presetEl.children) {
        const p = MR.DISPLAY_PRESETS.find((x) => x.id === btn.dataset.preset);
        const match = !!p && stdVisibleKeys.every((k) => !!MR.displayOpts[k] === !!p.opts[k]);
        btn.setAttribute("aria-pressed", String(match));
      }
    }
  }

  function renderDisplayMenu() {
    if (!MR.data || !MR.style) return;
    const c = MR.data.styles[MR.style];
    const schema = displaySchemaFor(MR.data, c);
    const hasActiveRoutes = MR.routes.length > 0 && MR.usesJourneyOverlay(MR.data);
    const presets = hasActiveRoutes ? MR.DISPLAY_PRESETS : MR.DISPLAY_PRESETS.filter((p) => !p.requiresBooks);

    const presetEl = $("displayPresets");
    if (presetEl) {
      presetEl.classList.toggle("two-col", presets.length === 2);
      presetEl.innerHTML = presets
        .map((p) => `<button type="button" data-preset="${esc(p.id)}" aria-pressed="false">${esc(p.label)}</button>`)
        .join("");
    }
    const groupsEl = $("displayGroups");
    if (groupsEl) {
      groupsEl.innerHTML = schema
        .map(
          (sec) => `<div class="display-section">
            <div class="display-sec-head"><h5>${esc(sec.title)}</h5>${sec.hint ? `<small>${esc(sec.hint)}</small>` : ""}</div>
            ${sec.items
              .map((it) => {
                const dimmed = it.subOf && !MR.displayOpts[it.subOf];
                return `<label class="switch-row${dimmed ? " dimmed" : ""}${it.subtitle ? " has-sub" : ""}" data-row="${esc(it.key)}">
                  <span class="sw-lbl">${esc(it.label)}${it.subtitle ? `<small class="sw-sub">${esc(it.subtitle)}</small>` : ""}</span>
                  <span class="switch-ctl">
                    <input type="checkbox" role="switch" data-disp="${esc(it.key)}" ${MR.displayOpts[it.key] ? "checked" : ""}>
                    <span class="switch-track" aria-hidden="true"></span>
                  </span>
                </label>`;
              })
              .join("")}
          </div>`,
        )
        .join("");
    }
    updateDisplayBadge();
  }

  function applyDisplayChange(changedKeys) {
    let baseChanged = false,
      labelChanged = false,
      routesTurnedOn = false,
      levelsChanged = false;
    for (const k of changedKeys) {
      if (MR.BASE_DISPLAY_KEYS.has(k)) baseChanged = true;
      if (MR.LABEL_DISPLAY_KEYS.has(k)) labelChanged = true;
      if (k === "allLevels") levelsChanged = true;
      if (k === "routes" && MR.displayOpts.routes && !MR.lastJourneyLayout && MR.routes.length) routesTurnedOn = true;
    }
    if (levelsChanged) {
      MR.clearPlateCache();
    } else if (baseChanged || (labelChanged && MR.data?.geography?.chart === "diagram")) {
      MR.plateKey = "";
      MR.sharpBox = null;
    }
    if (labelChanged) {
      MR.lastLabelKey = "";
    }
    if (routesTurnedOn) {
      MR.lastJourneyKey = "";
    }
    for (const key of ["chevrons", "badges", "presenceRings"]) {
      const row = $("displayGroups")?.querySelector(`[data-row="${key}"]`);
      if (row) row.classList.toggle("dimmed", !MR.displayOpts.routes);
    }
    for (const key of ["genealogyOverlays", "edgeLabels"]) {
      const row = $("displayGroups")?.querySelector(`[data-row="${key}"]`);
      if (row) row.classList.toggle("dimmed", !MR.displayOpts.networks);
    }
    const allLevelsInp = $("displayGroups")?.querySelector('input[data-disp="allLevels"]');
    if (allLevelsInp) allLevelsInp.checked = Boolean(MR.displayOpts.allLevels);
    if (changedKeys.includes("focusActiveBooks")) MR.renderBooks?.();
    if (
      changedKeys.includes("genealogyOverlays") &&
      !MR.displayOpts.genealogyOverlays &&
      MR.data?.geography?.chart === "genealogy" &&
      MR.dynamicView?.edgeLens === "ontological"
    ) {
      MR.dynamicView.edgeLens = "all";
      MR.lastGeom = null;
      MR.lastGeomKey = "";
      MR.renderDynamicUI?.();
    }
    updateDisplayBadge();
    MR.schedule(true);
  }

  function wireTablistKeyboard(container) {
    if (!container) return;
    container.addEventListener("keydown", (e) => {
      const tabs = [...container.querySelectorAll('[role="tab"]')];
      if (tabs.length < 2) return;
      const idx = tabs.indexOf(document.activeElement);
      if (idx < 0) return;
      let nextIdx = -1;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") nextIdx = (idx + 1) % tabs.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = tabs.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        tabs[nextIdx].focus();
        tabs[nextIdx].click();
      }
    });
  }

  function bindExplorerEvents() {
    $("back").onclick = library;
    if ($("shareLink")) $("shareLink").onclick = () => MR.copyShareLink($("shareLink"));

    $("tabExplore").onclick = () => setInspectorTab("explore");
    $("tabView").onclick = () => setInspectorTab("view");
    wireTablistKeyboard($("inspectorTabs"));

    $("regionsBtn").onclick = () => {
      const opened = toggleDisclosure($("regionsBtn"), $("regionsMenu"));
      if (opened) {
        MR.regionQuery = "";
        if ($("regionFilter")) $("regionFilter").value = "";
        renderRegionsMenu();
        $("regionsList").querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
        if (!$("regionFilterWrap").hidden && window.innerWidth > 720) {
          $("regionFilter").focus();
        }
      }
    };
    $("regionsAll").onclick = () => setRegion("", { fitView: true, close: true });
    $("regionFilter").oninput = () => {
      MR.regionQuery = $("regionFilter").value;
      renderRegionsMenu();
    };
    $("regionFilter").onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        $("regionsList").querySelector(".region-opt")?.click();
      }
    };
    $("regionsList").onclick = (e) => {
      const btn = e.target.closest("[data-region]");
      if (!btn) return;
      setRegion(btn.dataset.region, { fitView: true, close: true });
    };

    $("layersBtn").onclick = () => toggleDisclosure($("layersBtn"), $("layersMenu"));
    $("keyToggle").onclick = () => toggleDisclosure($("keyToggle"), $("key"));

    $("displayPresets").onclick = (e) => {
      const btn = e.target.closest("button[data-preset]");
      if (!btn) return;
      const preset = MR.DISPLAY_PRESETS.find((p) => p.id === btn.dataset.preset);
      if (!preset) return;
      const changed = [];
      for (const [k, v] of Object.entries(preset.opts)) {
        if (MR.displayOpts[k] !== v) {
          MR.displayOpts[k] = v;
          changed.push(k);
          const inp = $("displayGroups")?.querySelector(`input[data-disp="${k}"]`);
          if (inp) inp.checked = v;
        }
      }
      if (changed.length) applyDisplayChange(changed);
      else updateDisplayBadge();
    };
    $("displayReset").onclick = () => {
      const changed = [];
      const defaultAllLevels = Boolean(MR.data?.geography?.allLevels);
      for (const k of MR.STANDARD_DISPLAY_KEYS) {
        const v = MR.DEFAULT_DISPLAY[k];
        if (MR.displayOpts[k] !== v) {
          MR.displayOpts[k] = v;
          changed.push(k);
          const inp = $("displayGroups")?.querySelector(`input[data-disp="${k}"]`);
          if (inp) inp.checked = v;
        }
      }
      if (MR.displayOpts.allLevels !== defaultAllLevels) {
        MR.displayOpts.allLevels = defaultAllLevels;
        changed.push("allLevels");
      }
      if (changed.length) applyDisplayChange(changed);
      else updateDisplayBadge();
    };
    $("displayGroups").onchange = (e) => {
      const inp = e.target.closest("input[data-disp]");
      if (!inp) return;
      const key = inp.dataset.disp;
      MR.displayOpts[key] = inp.checked;
      applyDisplayChange([key]);
    };

    const quickLevelsBtn = $("allLevelsBtn");
    if (quickLevelsBtn) {
      quickLevelsBtn.onclick = () => {
        MR.displayOpts.allLevels = !MR.displayOpts.allLevels;
        applyDisplayChange(["allLevels"]);
      };
    }

    wireTablistKeyboard($("mapTabs"));
    const sheetMenuBtn = $("sheetMenuBtn");
    if (sheetMenuBtn) {
      sheetMenuBtn.onclick = () => setSheetMenuExpanded(!$("mapSwitch")?.classList.contains("is-expanded"));
    }
    const sheetPrev = $("sheetPrev");
    if (sheetPrev) sheetPrev.onclick = () => stepSheet(-1);
    const sheetNext = $("sheetNext");
    if (sheetNext) sheetNext.onclick = () => stepSheet(1);
    const sheetFilter = $("sheetFilter");
    if (sheetFilter) sheetFilter.oninput = (e) => applySheetFilter(e.target.value);
    document.addEventListener("click", (e) => {
      const bar = $("mapSwitch");
      if (bar?.classList.contains("is-expanded") && !bar.contains(e.target)) setSheetMenuExpanded(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && $("mapSwitch")?.classList.contains("is-expanded")) setSheetMenuExpanded(false);
    });
    window.addEventListener("resize", syncSheetOverflow);
  }

  MR.hasOpenPopover = hasOpenPopover;
  MR.closePopovers = closePopovers;
  MR.togglePopover = toggleDisclosure;
  MR.setInspectorTab = setInspectorTab;
  MR.syncInspectorBadges = syncInspectorBadges;
  MR.setStyle = setStyle;
  MR.library = library;
  MR.selectWorld = selectWorld;
  MR.syncRegionsButton = syncRegionsButton;
  MR.renderRegionsMenu = renderRegionsMenu;
  MR.setRegion = setRegion;
  MR.selectSeries = selectSeries;
  MR.setVolumeOrder = setVolumeOrder;
  MR.twoOrders = twoOrders;
  MR.selectMap = selectMap;
  MR.openShelf = openShelf;
  MR.selectCompanion = selectCompanion;
  MR.displayShelf = displayShelf;
  MR.renderDisplayMenu = renderDisplayMenu;
  MR.updateDisplayBadge = updateDisplayBadge;
  MR.applyDisplayChange = applyDisplayChange;
  MR.bindExplorerEvents = bindExplorerEvents;
})(_MR);
