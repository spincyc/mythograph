// Scalable cartographic catalogue, lazy thumbnail / <img> loader, and sticky live spotlight showcase.
((MR) => {
  const { map, renderer, esc, $, clamp, count, fold } = MR;

  const CHART_ORDER = ["land", "survey", "stars", "elevation", "genealogy", "timeline", "diagram"];
  const CHART_NAMES = {
    land: "Land",
    survey: "Urban Survey",
    stars: "Orbital & Star",
    elevation: "Elevation",
    genealogy: "Genealogy",
    timeline: "Timeline",
    diagram: "Diagrams",
  };
  const CHART_SHORT = {
    land: "Land",
    survey: "Urban",
    stars: "Stars",
    elevation: "Elev",
    genealogy: "Gen",
    timeline: "Time",
    diagram: "Diag",
  };
  const DIAGRAM_ARCH_LABELS = {
    matrix: "Schema Matrix",
    flow: "Attrition Flow",
    cosmology: "Cosmology",
    epistemic: "Epistemic Map",
    "faction-board": "Evidence Board",
    "phase-space": "Phase Space",
    mandala: "Mandala",
    "cast-hierarchy": "Hierarchy",
  };

  function chartKeyFor(item) {
    const ch = item.geography?.chart || item.chart || "land";
    const isSurvey = Boolean(item.geography?.survey ?? item.survey);
    return ch === "land" && isSurvey ? "survey" : ch;
  }

  function chartLabelFor(item) {
    const ch = item.geography?.chart || item.chart || "land";
    if (ch === "diagram") {
      const arch = item.geography?.archetype || item.archetype || "";
      return DIAGRAM_ARCH_LABELS[arch] || "Diagram";
    }
    if (ch === "elevation") return "Elevation";
    if (ch === "genealogy") return "Genealogy";
    if (ch === "timeline") return "Timeline";
    if (ch === "stars") return item.geography?.orbits?.length || item.orbital ? "Orbital" : "Star Chart";
    if (item.geography?.survey ?? item.survey) return "Urban Survey";
    return "Land";
  }

  function uniqueVolumesFor(items) {
    if (items.some((w) => Array.isArray(w.books))) {
      const geo = new Set();
      const all = new Set();
      for (const w of items) {
        const ch = w.geography?.chart || w.chart || "land";
        for (const b of w.books || []) {
          all.add(b.title);
          if (ch !== "genealogy" && ch !== "timeline" && ch !== "diagram") geo.add(b.title);
        }
      }
      return geo.size || all.size;
    }
    const pre = items.find((w) => typeof w._shelfBooks === "number");
    if (pre) return pre._shelfBooks;
    const geoSum = items
      .filter((w) => {
        const ch = w.geography?.chart || w.chart || "land";
        return ch !== "genealogy" && ch !== "timeline" && ch !== "diagram";
      })
      .reduce((n, w) => n + (w._bookCount ?? 0), 0);
    return geoSum || items.reduce((n, w) => n + (w._bookCount ?? 0), 0);
  }

  function isSpotlightVisible() {
    if (MR.catalogMode === "plates") return false;
    const spot = $("spotlight");
    if (!spot || spot.hidden || spot.offsetParent === null) return false;
    return !$("library").hidden;
  }

  function spotlightPixelSize(cv) {
    const dpr = MR.currentDpr();
    const r = cv.getBoundingClientRect();
    const cssW = r.width > 40 ? r.width : 540;
    const w = clamp(Math.ceil((cssW * dpr) / 160) * 160, 640, 1920);
    const h = Math.round((w * 8) / 16);
    return [w, h];
  }

  function clearSpotlightCache() {
    for (const snap of MR.spotlightCache.values()) {
      snap.width = 0;
      snap.height = 0;
    }
    MR.spotlightCache.clear();
  }

  function releaseCatalogueMemory() {
    MR.spotlightGen++;
    if (MR.spotlightHoverTimer) {
      clearTimeout(MR.spotlightHoverTimer);
      MR.spotlightHoverTimer = 0;
    }
    if (MR.spotlightRaf) {
      cancelAnimationFrame(MR.spotlightRaf);
      MR.spotlightRaf = 0;
    }
    MR.pendingSpotlight = null;
    clearSpotlightCache();
    MR.spotlightRelief = { id: null, img: null, gen: (MR.spotlightRelief.gen || 0) + 1 };
    const spotCv = $("spotCanvas");
    if (spotCv) {
      spotCv.width = 0;
      spotCv.height = 0;
    }
    for (const rec of MR.shelfRecords) {
      if (rec.thumbCanvas) {
        rec.thumbCanvas.width = 0;
        rec.thumbCanvas.height = 0;
        rec.thumbDone = false;
        rec.thumbW = 0;
      }
    }
  }

  function drawSpotlightPlate(cv, item, stId, relImg) {
    if (!item.places || !item.geography) return;
    const [spotW, spotH] = spotlightPixelSize(cv);
    if (cv.width !== spotW || cv.height !== spotH) {
      cv.width = spotW;
      cv.height = spotH;
    }
    const cacheKey = `${item.id}|${stId}|${relImg ? 1 : 0}|${spotW}x${spotH}`;
    const cached = MR.spotlightCache.get(cacheKey);
    if (cached) {
      const ctx = cv.getContext("2d");
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(cached, 0, 0, cv.width, cv.height);
      ctx.restore();
      return;
    }
    renderer.renderThumbnail(cv, { ...item, assets: MR.shared }, stId, relImg, spotW, spotH, item.preview);
    let snap;
    if (MR.spotlightCache.size >= 8) {
      const oldest = MR.spotlightCache.keys().next().value;
      snap = MR.spotlightCache.get(oldest);
      MR.spotlightCache.delete(oldest);
    } else {
      snap = document.createElement("canvas");
    }
    if (snap.width !== spotW || snap.height !== spotH) {
      snap.width = spotW;
      snap.height = spotH;
    }
    const sctx = snap.getContext("2d");
    sctx.clearRect(0, 0, spotW, spotH);
    sctx.drawImage(cv, 0, 0);
    MR.spotlightCache.set(cacheKey, snap);
  }

  function updateSpotlightNote(item) {
    const note = item.geography?.note || item.note || "";
    $("spotNote").textContent =
      note.length > 260 ? note.slice(0, 256).replace(/\s+\S*$/, "").replace(/[.,;:\s]+$/, "") + "…" : note;
    $("spotNote").hidden = !note;
  }

  function renderSpotlightCanvasForLoaded(rec, item, targetStyle, gen) {
    if (gen !== MR.spotlightGen || !isSpotlightVisible() || MR.spotlightShelf !== rec) return;
    const cv = $("spotCanvas");
    const thumbImg = $("spotThumb");
    if (!cv) return;
    const st = item.styles?.[targetStyle];
    const relImg = st?.usesRelief && MR.spotlightRelief.id === item.id ? MR.spotlightRelief.img : null;
    if (thumbImg) thumbImg.hidden = true;
    cv.hidden = false;
    drawSpotlightPlate(cv, item, targetStyle, relImg);
    if (st?.usesRelief && !relImg && (item.relief || item._reliefUrl)) {
      const relGen = (MR.spotlightRelief.gen || 0) + 1;
      MR.spotlightRelief = { id: item.id, img: null, gen: relGen };
      const img = new Image();
      img.onload = () => {
        if (MR.spotlightRelief.gen !== relGen) return;
        MR.spotlightRelief = { id: item.id, img, gen: relGen };
        if (MR.spotlightShelf === rec && MR.spotlightStyle === targetStyle && isSpotlightVisible()) {
          drawSpotlightPlate(cv, item, targetStyle, img);
        }
      };
      img.src = item.relief || item._reliefUrl;
    }
  }

  function activeItemFor(rec) {
    if (!rec) return null;
    return (MR.activeChart && rec.items.find((w) => chartKeyFor(w) === MR.activeChart)) || rec.item;
  }

  function renderSpotlight(rec, chosenStyle) {
    if (!rec) return;
    MR.spotlightShelf = rec;
    for (const r of MR.shelfRecords) {
      r.el?.classList.toggle("active-preview", r === rec);
    }
    if (!isSpotlightVisible()) return;

    const item = activeItemFor(rec);
    MR.hydrateWorld(item);
    const availStyles = item.styles ? map.stylesFor(item) : {};
    const styleIds = Object.keys(availStyles);
    const preferDark = Boolean(item.geography?.preferDark ?? item.preferDark);
    const defaultSpotStyle = preferDark && Object.hasOwn(availStyles, "relief") ? "relief" : styleIds[0];
    MR.spotlightStyle = chosenStyle && Object.hasOwn(availStyles, chosenStyle) ? chosenStyle : defaultSpotStyle;
    const targetStyle = MR.spotlightStyle;
    const myGen = ++MR.spotlightGen;

    const styEl = $("spotStyles");
    if (styEl) {
      styEl.innerHTML = styleIds
        .map(
          (id) =>
            `<button type="button" data-spot-style="${esc(id)}" aria-pressed="${id === MR.spotlightStyle}">${esc(availStyles[id])}</button>`,
        )
        .join("");
    }
    $("spotCategory").textContent = item.category;
    const tag = $("spotChart");
    tag.textContent = chartLabelFor(item);
    tag.className = "spot-chart-tag folio-chart-pill " + chartKeyFor(item);
    $("spotTitle").textContent = rec.title;
    $("spotAuthor").textContent = item.author || "";
    $("spotAuthor").hidden = !item.author;
    updateSpotlightNote(item);

    const seriesEl = $("spotSeries");
    if (rec.items.length > 1) {
      seriesEl.hidden = false;
      seriesEl.innerHTML = rec.items
        .map((subItem) => {
          const ck = chartKeyFor(subItem);
          const isPrev = subItem.id === item.id;
          return `<button type="button" class="${isPrev ? "is-preview" : ""}" data-spot-id="${esc(subItem.id)}" title="Open ${esc(subItem.name || subItem.id)}"><span class="chart-dot ${esc(ck)}" aria-hidden="true"></span><span>${esc(MR.shortMapLabel(subItem))}</span></button>`;
        })
        .join("");
    } else if (rec.seriesList.length > 1) {
      seriesEl.hidden = false;
      seriesEl.innerHTML = rec.seriesList
        .map(
          ({ item: subItem, series }) =>
            `<button type="button" data-spot-series="${esc(series)}" data-spot-id="${esc(subItem.id)}">${esc(series)}</button>`,
        )
        .join("");
    } else {
      seriesEl.hidden = true;
      seriesEl.innerHTML = "";
    }

    const stats = [];
    stats.push(...rec.units, count(rec.items.length, "sheet"));
    if (rec.regions) stats.push(count(rec.regions, "region"));
    if (rec.entries) stats.push(count(rec.entries, "entry", "entries"));
    $("spotStats").innerHTML = stats.map((s) => `<span>${esc(s)}</span>`).join("");

    const openLbl = $("spotOpenLabel");
    if (openLbl) {
      openLbl.textContent = MR.activeChart && item !== rec.item ? `Open ${MR.shortMapLabel(item)}` : "Open atlas";
    }

    const cv = $("spotCanvas");
    const thumbImg = $("spotThumb");
    if (item.places && item.geography) {
      renderSpotlightCanvasForLoaded(rec, item, targetStyle, myGen);
    } else {
      // Slim --site world: show crisp SVG thumbnail immediately while lazily loading full world JSON!
      if (thumbImg && item._thumbUrl) {
        if (thumbImg.getAttribute("src") !== item._thumbUrl) thumbImg.src = item._thumbUrl;
        thumbImg.hidden = false;
        if (cv) cv.hidden = true;
      }
      if (item._url) {
        MR.ensureWorldLoaded(item)
          .then((loaded) => {
            if (myGen !== MR.spotlightGen || !isSpotlightVisible() || MR.spotlightShelf !== rec) return;
            updateSpotlightNote(loaded);
            const loadedStyle =
              !chosenStyle && loaded.geography?.preferDark && Object.hasOwn(loaded.styles || {}, "relief")
                ? "relief"
                : targetStyle;
            if (loadedStyle !== MR.spotlightStyle) {
              MR.spotlightStyle = loadedStyle;
              if (styEl) {
                for (const b of styEl.children) {
                  b.setAttribute("aria-pressed", String(b.dataset.spotStyle === loadedStyle));
                }
              }
            }
            renderSpotlightCanvasForLoaded(rec, loaded, loadedStyle, myGen);
          })
          .catch(() => {
            // Keep crisp _thumbUrl preview visible if offline or network failed
          });
      }
    }
  }

  // Track structural layout signature so filter-only keystrokes never call container.replaceChildren()!
  let lastLayoutSig = "";
  let emptyBannerEl = null;
  let groupDomMap = new Map();

  function applyCatalogView() {
    const q = fold(MR.catalogQuery);
    const matching = MR.shelfRecords.filter((rec) => {
      if (MR.activeCat && rec.category !== MR.activeCat) return false;
      if (MR.activeChart && !rec.charts.has(MR.activeChart)) return false;
      if (q && !rec.searchBlob.includes(q)) return false;
      return true;
    });

    for (const rec of matching) {
      const item = activeItemFor(rec);
      if (item === rec.coverItem) continue;
      rec.coverItem = item;
      const chart = chartKeyFor(item);
      const pill = rec.el.querySelector(".folio-chart-pill");
      if (pill) {
        pill.textContent = chartLabelFor(item);
        pill.className = "folio-chart-pill " + chart;
      }
      rec.el.dataset.chart = chart;
      if (rec.thumbCanvas) rec.thumbDone = false;
      else {
        const img = rec.el.querySelector(".cover-img");
        if (img && item._thumbUrl) img.src = item._thumbUrl;
      }
    }
    const sorted = [...matching];
    if (MR.catalogSort === "title") sorted.sort((a, b) => a.title.localeCompare(b.title));
    else if (MR.catalogSort === "author") sorted.sort((a, b) => (a.author || a.title).localeCompare(b.author || b.title));
    else if (MR.catalogSort === "volumes") sorted.sort((a, b) => b.volumes - a.volumes || a.order - b.order);
    else if (MR.catalogSort === "entries") sorted.sort((a, b) => b.entries - a.entries || a.order - b.order);
    else sorted.sort((a, b) => a.order - b.order);

    const shell = $("catalogShell");
    const container = $("shelves");
    shell.classList.toggle("plates-mode", MR.catalogMode === "plates");
    container.className = MR.catalogMode === "plates" ? "shelves-plates" : "shelves-index";

    const useGroups =
      !MR.activeCat && MR.catalogSort === "curated" && new Set(MR.shelfRecords.map((r) => r.category)).size > 1;
    const matchSet = new Set(sorted);
    const layoutSig = `${useGroups ? "G" : "F"}|${MR.catalogSort}`;

    if (layoutSig !== lastLayoutSig) {
      lastLayoutSig = layoutSig;
      groupDomMap = new Map();
      container.replaceChildren();

      emptyBannerEl = document.createElement("div");
      emptyBannerEl.className = "catalog-empty";
      emptyBannerEl.innerHTML =
        '<span>No worlds match the current filter.</span><button type="button" class="catalog-reset" data-reset-catalog="1">Reset filters</button>';
      emptyBannerEl.hidden = sorted.length > 0;
      container.append(emptyBannerEl);

      // Build complete ordered roster for this sort mode once; filtering toggles .hidden in place!
      const allOrdered = [...MR.shelfRecords];
      if (MR.catalogSort === "title") allOrdered.sort((a, b) => a.title.localeCompare(b.title));
      else if (MR.catalogSort === "author")
        allOrdered.sort((a, b) => (a.author || a.title).localeCompare(b.author || b.title));
      else if (MR.catalogSort === "volumes") allOrdered.sort((a, b) => b.volumes - a.volumes || a.order - b.order);
      else if (MR.catalogSort === "entries") allOrdered.sort((a, b) => b.entries - a.entries || a.order - b.order);
      else allOrdered.sort((a, b) => a.order - b.order);

      if (useGroups) {
        const catOrder = [...new Set(MR.shelfRecords.map((r) => r.category))];
        for (const cat of catOrder) {
          const catRecs = allOrdered.filter((r) => r.category === cat);
          let visCount = 0;
          const grp = document.createElement("div");
          grp.className = "shelf-group";
          const head = document.createElement("div");
          head.className = "shelf-group-head";
          const titleSpan = document.createElement("span");
          titleSpan.textContent = cat;
          const cntEl = document.createElement("small");
          head.append(titleSpan, cntEl);
          const list = document.createElement("div");
          list.className = "shelf-list";
          for (const r of catRecs) {
            const visible = matchSet.has(r);
            r.el.hidden = !visible;
            if (visible) visCount++;
            list.append(r.el);
          }
          cntEl.textContent = count(visCount, "world");
          grp.hidden = visCount === 0;
          grp.append(head, list);
          container.append(grp);
          groupDomMap.set(cat, { grp, cntEl, recs: catRecs });
        }
      } else {
        const list = document.createElement("div");
        list.className = "shelf-list";
        for (const r of allOrdered) {
          r.el.hidden = !matchSet.has(r);
          list.append(r.el);
        }
        container.append(list);
      }
    } else {
      // Filter-only update: zero DOM teardown or reparenting!
      if (emptyBannerEl) emptyBannerEl.hidden = sorted.length > 0;
      if (useGroups) {
        for (const { grp, cntEl, recs } of groupDomMap.values()) {
          let visCount = 0;
          for (const r of recs) {
            const visible = matchSet.has(r);
            if (r.el.hidden === visible) r.el.hidden = !visible;
            if (visible) visCount++;
          }
          cntEl.textContent = count(visCount, "world");
          grp.hidden = visCount === 0;
        }
      } else {
        for (const r of MR.shelfRecords) {
          const visible = matchSet.has(r);
          if (r.el.hidden === visible) r.el.hidden = !visible;
        }
      }
    }

    // Highlight matching chart badge when a chart filter is active
    for (const r of MR.shelfRecords) {
      for (const tag of r.el.querySelectorAll(".folio-sheet-tag")) {
        tag.classList.toggle("is-matched", Boolean(MR.activeChart && tag.dataset.chart === MR.activeChart));
      }
    }

    // Active filter status & one-click reset pill
    const statusEl = $("catalogStatus");
    if (statusEl) {
      const hasFilter = Boolean(MR.activeCat || MR.activeChart || q);
      statusEl.hidden = !hasFilter;
      if (hasFilter) {
        $("catalogMatchCount").textContent = `${sorted.length} of ${MR.shelfRecords.length}`;
      }
    }

    const spot = $("spotlight");
    if (spot) {
      spot.hidden = !sorted.length;
    }
    if (!sorted.length) {
      MR.spotlightGen++;
      for (const r of MR.shelfRecords) r.el?.classList.remove("active-preview");
      return;
    }
    if (MR.catalogMode === "index") {
      if (!MR.spotlightShelf || !matchSet.has(MR.spotlightShelf)) {
        renderSpotlight(sorted[0]);
      } else {
        renderSpotlight(MR.spotlightShelf, MR.spotlightStyle);
      }
    }
    if (MR.resumeThumbPump) MR.resumeThumbPump();
  }

  function resetCatalogFilters() {
    MR.activeCat = "";
    MR.activeChart = "";
    MR.catalogQuery = "";
    if ($("catalogFilter")) $("catalogFilter").value = "";
    for (const b of $("categories").children) b.setAttribute("aria-pressed", String(!b.dataset.cat));
    for (const b of $("chartFilters").children) b.setAttribute("aria-pressed", String(!b.dataset.chart));
    applyCatalogView();
  }

  function buildLibrary() {
    const { atlasData, worlds, shelves } = MR;
    document.title = $("libraryTitle").textContent = atlasData.title;
    const kicker = document.querySelector(".kicker");
    if (kicker) {
      kicker.textContent = atlasData.subtitle;
      kicker.hidden = !atlasData.subtitle;
    }
    const worldCount = shelves.size;
    const sheetCount = atlasData.stats?.sheets ?? worlds.length;
    const totalBooks =
      atlasData.stats?.books ?? [...shelves.values()].reduce((n, items) => n + uniqueVolumesFor(items), 0);
    $("total").textContent = totalBooks
      ? count(worldCount, "world") + " · " + count(sheetCount, "sheet") + " · " + count(totalBooks, "record")
      : count(sheetCount, "sheet");

    // Build category filter pills with accurate world count badges
    const catCounts = new Map();
    for (const [, items] of shelves) {
      const cat = items[0].category;
      catCounts.set(cat, (catCounts.get(cat) || 0) + 1);
    }
    const catEl = $("categories");
    catEl.innerHTML =
      `<button type="button" data-cat="" aria-pressed="true">All <span class="pill-n">${worldCount}</span></button>` +
      [...catCounts.entries()]
        .map(
          ([cat, n]) =>
            `<button type="button" data-cat="${esc(cat)}" aria-pressed="false">${esc(cat)} <span class="pill-n">${n}</span></button>`,
        )
        .join("");

    // Compact fallback canvas sizing for offline builds without _thumbUrl SVGs
    const thumbPixelSize = () => {
      const tdpr = clamp(window.devicePixelRatio || 1, 1, 2);
      if (MR.catalogMode === "plates") {
        return [Math.round(320 * tdpr), Math.round(176 * tdpr)];
      }
      return [Math.round(160 * tdpr), Math.round(104 * tdpr)];
    };

    let order = 0;
    for (const [title, items] of shelves) {
      const item = items[0];
      const counts = atlasData.shelfCounts?.[title];
      const volumes = counts
        ? (counts.book || 0) + (counts.part || 0) + (counts.season || 0)
        : uniqueVolumesFor(items);
      const units = counts
        ? ["book", "season", "part", "overview"].filter((k) => counts[k]).map((k) => count(counts[k], k))
        : volumes
          ? [count(volumes, "volume")]
          : [];
      const entries = items.reduce(
        (n, w) => n + (w._entryCount ?? (w.books || []).reduce((m, b) => m + b.routes.length, 0)),
        0,
      );
      const regions = items.reduce(
        (n, w) => n + (w._regionCount ?? (w.regions?.length ?? Object.keys(w.places?.regions || {}).length)),
        0,
      );
      const regionNames = items.flatMap((w) =>
        Array.isArray(w.regions) ? w.regions : Object.keys(w.places?.regions || {}),
      );
      const seriesList = items.flatMap((w) => {
        const names = w._series ?? (w.books?.length ? [...new Set(w.books.map((b) => b.series))] : []);
        return names.map((series) => ({ item: w, series }));
      });
      const badge = [...units, count(items.length, "sheet")].join(" · ");
      const meta = [regions ? count(regions, "region") : "", entries ? count(entries, "entry", "entries") : ""]
        .filter(Boolean)
        .join(" · ");
      const chart = chartKeyFor(item);
      const cLabel = chartLabelFor(item);
      const compactStat = badge;
      const charts = new Set(items.map(chartKeyFor));
      const orderedCharts = CHART_ORDER.filter((k) => charts.has(k));
      const hasOrbital = items.some((w) => chartKeyFor(w) === "stars" && (w.geography?.orbits?.length || w.orbital));
      const sheetTagsHtml = orderedCharts
        .map((ck) => {
          const shortLbl = ck === "stars" && hasOrbital ? "Orbital" : CHART_SHORT[ck] || ck;
          const fullLbl = ck === "stars" && hasOrbital ? "Orbital" : CHART_NAMES[ck] || ck;
          return `<span class="folio-sheet-tag ${esc(ck)}" data-chart="${esc(ck)}" title="Includes ${esc(fullLbl)} sheet"><span class="chart-dot ${esc(ck)}" aria-hidden="true"></span>${esc(shortLbl)}</span>`;
        })
        .join("");

      const coverVisual = item._thumbUrl
        ? `<img class="cover-img" loading="lazy" decoding="async" alt="" src="${esc(item._thumbUrl)}">`
        : `<canvas class="cover-canvas" width="0" height="0"></canvas>`;

      const card = document.createElement("button");
      card.type = "button";
      card.className = "folio";
      card.dataset.category = item.category;
      card.dataset.chart = chart;
      card.innerHTML = `<div class="cover">${coverVisual}<span class="book-count">${esc(badge)}</span></div>
        <div class="folio-details">
          <div class="folio-main">
            <strong>${esc(title)}</strong>
            <small>${esc(item.author)}</small>
            <div class="folio-plate-sheets">${sheetTagsHtml}<span class="folio-mobile-stat">${esc(compactStat)}</span></div>
            ${meta ? `<span class="folio-stats">${esc(meta)}</span>` : ""}
          </div>
          <div class="folio-meta-pills">
            <div class="folio-sheets">${sheetTagsHtml}</div>
            <span class="folio-stat-pill">${esc(compactStat)}</span>
          </div>
          <span class="go" aria-hidden="true">→</span>
        </div>`;

      const chartLabels = [...new Set(items.map(chartLabelFor))];
      const rec = {
        order: order++,
        title,
        author: item.author || "",
        category: item.category,
        chart,
        charts,
        chartLabel: cLabel,
        item,
        items,
        units,
        volumes,
        entries,
        regions,
        seriesList,
        searchBlob: fold(
          [
            title,
            item.author,
            ...items.map((w) => w.name),
            item.category,
            ...chartLabels,
            ...seriesList.map((s) => s.series),
            ...regionNames,
          ].join(" "),
        ),
        el: card,
        coverItem: item,
        thumbCanvas: item._thumbUrl ? null : card.querySelector("canvas"),
        thumbDone: Boolean(item._thumbUrl),
        thumbW: 0,
      };
      card.onclick = () => {
        if (MR.spotlightHoverTimer) {
          clearTimeout(MR.spotlightHoverTimer);
          MR.spotlightHoverTimer = 0;
        }
        MR.openShelf(activeItemFor(rec));
      };
      const scheduleSpotlight = (immediate = false) => {
        if (MR.catalogMode !== "index" || MR.spotlightShelf === rec) return;
        if (MR.spotlightHoverTimer) {
          clearTimeout(MR.spotlightHoverTimer);
          MR.spotlightHoverTimer = 0;
        }
        const fire = () => {
          MR.pendingSpotlight = rec;
          if (!MR.spotlightRaf) {
            MR.spotlightRaf = requestAnimationFrame(() => {
              MR.spotlightRaf = 0;
              if (MR.pendingSpotlight && !$("library").hidden) renderSpotlight(MR.pendingSpotlight);
              MR.pendingSpotlight = null;
            });
          }
        };
        if (immediate) fire();
        else MR.spotlightHoverTimer = setTimeout(() => { MR.spotlightHoverTimer = 0; fire(); }, 70);
      };
      card.onpointerenter = () => scheduleSpotlight(false);
      card.onfocus = () => scheduleSpotlight(true);
      MR.shelfRecords.push(rec);
    }

    // Build chart filter pills with colored dots and per-chart world counts
    const chartKinds = CHART_ORDER.filter((k) => MR.shelfRecords.some((r) => r.charts.has(k)));
    const chartBox = $("chartFilters");
    if (chartKinds.length > 1) {
      chartBox.hidden = false;
      chartBox.innerHTML =
        `<button type="button" data-chart="" aria-pressed="true">All charts</button>` +
        chartKinds
          .map((ch) => {
            const n = MR.shelfRecords.filter((r) => r.charts.has(ch)).length;
            return `<button type="button" data-chart="${esc(ch)}" aria-pressed="false"><span class="chart-dot ${esc(ch)}" aria-hidden="true"></span>${esc(CHART_NAMES[ch] || ch)} <span class="pill-n">${n}</span></button>`;
          })
          .join("");
    }

    // Lazy fallback canvas thumbnail pump (only active for offline worlds lacking _thumbUrl!)
    const canvasRecs = MR.shelfRecords.filter((r) => r.thumbCanvas);
    if (canvasRecs.length) {
      const thumbQueue = [];
      let thumbScheduled = false;
      const renderOneThumb = (rec) => {
        const cv = rec.thumbCanvas;
        const item = rec.coverItem;
        if (!cv || !item.places || !item.geography) return;
        const [tw, th] = thumbPixelSize();
        if (rec.thumbDone && rec.thumbW === tw) return;
        rec.thumbDone = true;
        rec.thumbW = tw;
        if (cv.width !== tw || cv.height !== th) {
          cv.width = tw;
          cv.height = th;
        }
        const firstStyle =
          (item.geography?.preferDark ?? item.preferDark) && Object.hasOwn(map.stylesFor(item), "relief")
            ? "relief"
            : Object.keys(map.stylesFor(item))[0];
        renderer.renderThumbnail(cv, { ...item, assets: MR.shared }, firstStyle, null, tw, th, item.preview);
      };
      const pumpThumbs = (deadline) => {
        thumbScheduled = false;
        if ($("library").hidden) return;
        const t0 = performance.now();
        while (thumbQueue.length) {
          if ($("library").hidden) return;
          const rec = thumbQueue.shift();
          if (rec.el.hidden) continue;
          renderOneThumb(rec);
          const spent = performance.now() - t0;
          const left = deadline && typeof deadline.timeRemaining === "function" ? deadline.timeRemaining() : 12 - spent;
          if (left < 4 || spent > 14) break;
        }
        if (thumbQueue.length && !$("library").hidden) scheduleThumbPump();
      };
      const scheduleThumbPump = () => {
        if (thumbScheduled || !thumbQueue.length || $("library").hidden) return;
        thumbScheduled = true;
        if (typeof requestIdleCallback === "function") requestIdleCallback(pumpThumbs, { timeout: 250 });
        else setTimeout(() => pumpThumbs(null), 16);
      };
      const enqueueThumb = (rec, front = false) => {
        if (!rec.thumbCanvas || rec.thumbDone || thumbQueue.includes(rec)) return;
        if (front) thumbQueue.unshift(rec);
        else thumbQueue.push(rec);
        scheduleThumbPump();
      };

      const elToRec = new Map(canvasRecs.map((r) => [r.el, r]));
      const thumbIO =
        typeof IntersectionObserver !== "undefined"
          ? new IntersectionObserver(
              (entries) => {
                for (const entry of entries) {
                  if (!entry.isIntersecting) continue;
                  const rec = elToRec.get(entry.target);
                  if (rec && !rec.thumbDone) enqueueThumb(rec, false);
                }
              },
              { rootMargin: "160px" },
            )
          : null;
      if (thumbIO) {
        for (const rec of canvasRecs) thumbIO.observe(rec.el);
      } else {
        for (const rec of canvasRecs) enqueueThumb(rec, false);
      }

      MR.resumeThumbPump = () => {
        if ($("library").hidden) return;
        const [tw] = thumbPixelSize();
        for (const rec of canvasRecs) {
          if (rec.el.hidden) continue;
          if (!rec.thumbDone || rec.thumbW < tw) {
            rec.thumbDone = false;
            enqueueThumb(rec, false);
          }
        }
        scheduleThumbPump();
      };
    }

    if (shelves.size < 2) {
      $("catalogFilter").closest(".catalog-filter-wrap").hidden = true;
      $("catalogSort").hidden = true;
      $("viewMode").hidden = true;
    }

    applyCatalogView();
  }

  function bindCatalogueEvents() {
    $("categories").onclick = (e) => {
      const button = e.target.closest("button");
      if (!button) return;
      for (const b of $("categories").children) b.setAttribute("aria-pressed", String(b === button));
      MR.activeCat = button.dataset.cat || "";
      applyCatalogView();
    };
    $("chartFilters").onclick = (e) => {
      const button = e.target.closest("button");
      if (!button) return;
      for (const b of $("chartFilters").children) b.setAttribute("aria-pressed", String(b === button));
      MR.activeChart = button.dataset.chart || "";
      applyCatalogView();
    };
    $("catalogFilter").oninput = () => {
      if (MR.filterWorks?.()) return;
      MR.catalogQuery = $("catalogFilter").value;
      applyCatalogView();
    };
    if ($("catalogReset")) {
      $("catalogReset").onclick = resetCatalogFilters;
    }
    $("shelves").addEventListener("click", (e) => {
      if (e.target.closest("[data-reset-catalog]")) resetCatalogFilters();
    });
    $("catalogSort").onchange = () => {
      MR.catalogSort = $("catalogSort").value;
      applyCatalogView();
    };
    $("viewMode").onclick = (e) => {
      const btn = e.target.closest("button[data-mode]");
      if (!btn) return;
      MR.catalogMode = btn.dataset.mode;
      for (const b of $("viewMode").children) b.setAttribute("aria-pressed", String(b === btn));
      applyCatalogView();
    };
    $("spotStyles").onclick = (e) => {
      const btn = e.target.closest("button[data-spot-style]");
      if (!btn || !MR.spotlightShelf) return;
      renderSpotlight(MR.spotlightShelf, btn.dataset.spotStyle);
    };
    $("spotSeries").onclick = (e) => {
      const btn = e.target.closest("button[data-spot-id]");
      if (!btn || !MR.spotlightShelf) return;
      const sub = MR.spotlightShelf.items.find((w) => w.id === btn.dataset.spotId) || MR.spotlightShelf.item;
      MR.openShelf(sub, btn.dataset.spotSeries || null);
    };
    $("spotOpen").onclick = () => {
      if (MR.spotlightShelf) MR.openShelf(activeItemFor(MR.spotlightShelf));
    };
  }

  MR.chartKeyFor = chartKeyFor;
  MR.chartLabelFor = chartLabelFor;
  MR.isSpotlightVisible = isSpotlightVisible;
  MR.clearSpotlightCache = clearSpotlightCache;
  MR.releaseCatalogueMemory = releaseCatalogueMemory;
  MR.renderSpotlight = renderSpotlight;
  MR.applyCatalogView = applyCatalogView;
  MR.buildLibrary = buildLibrary;
  MR.bindCatalogueEvents = bindCatalogueEvents;
})(_MR);
