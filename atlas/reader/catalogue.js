// The library. A scalable, scannable corpus browser supporting instant filter,
// 4-tier editorial certification ordering & filtering, grouping by
// Certification / Author / Genre / Publication era, chronological &
// alphabetical sorting, uniform editorial plate grid + dense list view, jump
// strip, and short shareable deep links.
((MR) => {
  const { map, renderer, esc, $, clamp, fold, option, formatYear, eraOf, genreSlug, ERAS } = MR;

  const KINDS = {
    map: "Maps",
    tree: "Family trees",
    timeline: "Timelines",
    diagram: "Diagrams",
    bible: "Bible",
    research: "Research only",
  };
  const DEFAULT_CERTIFICATIONS = [
    {
      id: "full-text",
      label: "Full-text certified",
      short: "Full-text",
      rank: 3,
      description: "Generated directly from complete primary-text crawls with verified passage receipts.",
    },
    {
      id: "primary",
      label: "Primary text",
      short: "Primary",
      rank: 2,
      description: "Grounded directly in public-domain primary texts or clean printed edition citations.",
    },
    {
      id: "secondary",
      label: "Reference & guides",
      short: "Reference",
      rank: 1,
      description: "Synthesized primarily from chapter guides, rereads, wikis, and secondary reference sources.",
    },
    {
      id: "notice",
      label: "Research note",
      short: "Note",
      rank: 0,
      description: "Catalogued work with research notes and no drawn atlas sheet.",
    },
  ];
  const CHART_KIND = { genealogy: "tree", timeline: "timeline", diagram: "diagram" };
  const byTitle = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
  const mounted = new Map();

  let allWorks = false, records, loading, moreObserver;
  let entries = [];
  let view = "grid"; // "grid" | "list"
  let groupBy = "none"; // "none" | "certification" | "author" | "genre" | "date"
  let sortBy = "certification"; // "certification" | "title" | "author" | "date-asc" | "date-desc"
  let cert = "";
  let genre = "";
  let kind = "";
  let query = "";
  let opened;
  let activeShown = [];
  let activeAppend = null;
  let activeGroups = [];

  function certificationTiers() {
    const tiers = MR.atlasData?.catalogue?.certifications;
    return Array.isArray(tiers) && tiers.length ? tiers : DEFAULT_CERTIFICATIONS;
  }

  function certInfo(id) {
    const tiers = certificationTiers();
    return tiers.find((t) => t.id === id) || tiers.find((t) => t.id === "secondary") || DEFAULT_CERTIFICATIONS[2];
  }

  function renderCertBadge(certId) {
    const tier = certInfo(certId);
    const title = tier.label + (tier.description ? " — " + tier.description : "");
    if (tier.id === "full-text") {
      return `<span class="cert-badge cert-full-text" title="${esc(title)}"><span class="cert-star" aria-hidden="true">★</span> Full-text</span>`;
    }
    const text = tier.id === "primary" ? "Primary text" : tier.short;
    return `<span class="cert-badge cert-${esc(tier.id)}" title="${esc(title)}">${esc(text)}</span>`;
  }

  function chartKeyFor(item) {
    const ch = item.geography?.chart || item.chart || "land";
    const isSurvey = Boolean(item.geography?.survey ?? item.survey);
    return ch === "land" && isSurvey ? "survey" : ch;
  }
  const kindOf = (sheet) => CHART_KIND[chartKeyFor(sheet)] || "map";
  function sheetLabel(sheet) {
    const orbital = sheet.geography?.orbits?.length || sheet.orbital;
    return sheet.kind || (
      {
        survey: "City map",
        stars: orbital ? "Orbits" : "Star chart",
        elevation: "Cross-section",
        genealogy: "Family tree",
        timeline: "Timeline",
        diagram: "Diagram",
      }[chartKeyFor(sheet)] || "Map"
    );
  }

  function fallbackAuthorSort(author) {
    const clean = String(author || "").split(" · ")[0].trim();
    if (!clean) return "traditional & anonymous";
    const parts = clean.split(/\s+/);
    if (parts.length === 1) return clean.toLowerCase();
    return (parts[parts.length - 1] + ", " + parts.slice(0, -1).join(" ")).toLowerCase();
  }

  function resolveMeta(title, fallback = {}) {
    const m = MR.atlasData?.catalogue?.meta?.[title];
    if (m) {
      const tier = certInfo(m.cert || (fallback.kind === "bible" ? "full-text" : "secondary"));
      return {
        ...m,
        cert: tier.id,
        certRank: Number.isInteger(m.certRank) ? m.certRank : tier.rank,
      };
    }
    const author = String(fallback.author || "").split(" · ")[0].trim() || "Traditional & Anonymous";
    const tier = certInfo(fallback.cert || (fallback.kind === "bible" ? "full-text" : "secondary"));
    return {
      year: Number.isInteger(fallback.year) ? fallback.year : 2000,
      genre: fallback.genre || fallback.category || "Fantasy",
      authorGroup: fallback.authorGroup || author,
      authorSort: fallback.authorSort || fallbackAuthorSort(author),
      cert: tier.id,
      certRank: tier.rank,
      ...(fallback.circa ? { circa: true } : {}),
      ...(fallback.yearLabel ? { yearLabel: fallback.yearLabel } : {}),
    };
  }

  function libraryState() {
    return {
      scope: allWorks ? "all" : "library",
      group: groupBy,
      sort: sortBy,
      cert,
      genre,
      kind,
      view,
      q: query.trim(),
    };
  }

  function address() {
    const state = libraryState();
    const hash = MR.formatLibraryHash(state);
    if (!hash) return { worldId: "", params: {} };
    const params = {};
    if (state.scope === "all") params.scope = "all";
    if (state.group !== "none") params.group = state.group;
    if (state.sort !== "certification") params.sort = state.sort;
    if (state.cert) params.cert = state.cert;
    if (state.genre) params.genre = state.genre;
    if (state.kind) params.kind = state.kind;
    if (state.view !== "grid") params.view = state.view;
    if (state.q) params.q = state.q;
    return { worldId: "library", params };
  }

  function addressFor(e, sheet) {
    if (e.workId) return "#work/" + e.workId;
    if (e.sheets) return "#" + sheet.id;
    return $("bible-data") ? "#bible/GEN/11:31" : "bible.html#GEN/11:31/Map/abraham";
  }

  function plateFor(e) {
    if (!e.sheets) return null;
    return (kind && e.sheets.find((s) => kindOf(s) === kind)) || e.sheets[0];
  }

  function partsFor(e, href) {
    const parts = [];
    if (e.sheets) {
      const used = {};
      for (const sheet of e.sheets) {
        const type = kindOf(sheet);
        // A sheet with a word of its own needs no number.
        const name = sheet.kind || { map: "Map", tree: "Kin", timeline: "Timeline", diagram: "Diagram" }[type];
        const ordinal = (used[name] = (used[name] || 0) + 1);
        parts.push(["#" + sheet.id, name + (ordinal > 1 ? " " + ordinal : ""), MR.shortMapLabel(sheet)]);
      }
    } else {
      parts.push([href, e.kind === "bible" ? "Bible" : "Research notes"]);
    }
    return parts;
  }

  function mountedPlate(sheet, img, eager = false) {
    const src = sheet?.img || img || sheet?._thumbUrl;
    const attr = src?.endsWith(".svg.json") ? "data-plate" : "src";
    if (src) {
      return `<img ${attr}="${esc(src)}" width="700" height="480" alt="" loading="${eager ? "eager" : "lazy"}" decoding="async">`;
    }
    return '<canvas width="0" height="0" aria-hidden="true"></canvas>';
  }

  function renderEntry(e, sheet) {
    const href = addressFor(e, sheet);
    const n = e.sheets?.length;
    const parts = partsFor(e, href);
    const el = document.createElement("li");
    const textOnly = e.kind === "research" || Boolean(e.chapters);
    el.className = "holding" + (textOnly ? " text-only" : "") + (e.cert === "full-text" ? " is-full-text" : "");
    el.dataset.cert = e.cert || "secondary";
    if (e.workId) el.dataset.work = e.workId;
    const plate = view === "list" || textOnly ? "" : `<span class="plate">${mountedPlate(sheet, e.img)}</span>`;
    const single = parts.length === 1 && href === parts[0][0];
    const pills = `<span class="holding-parts">${parts
      .map(([to, name, detail]) => {
        if (single) return `<span>${esc(name)}</span>`;
        const title = e.title + " · " + name + (detail ? " · " + detail : "");
        return `<a href="${esc(to)}" aria-label="${esc(title)}" title="${esc(title)}">${esc(name)}</a>`;
      })
      .join("")}</span>`;
    const metaBits = [];
    if (e.yearText) metaBits.push(`<span class="holding-year">${esc(e.yearText)}</span>`);
    if (e.genre) metaBits.push(`<span class="holding-genre">${esc(e.genre)}</span>`);
    if (n && view === "grid") metaBits.push(`<span>${esc(n > 1 ? n + " sheets" : sheetLabel(sheet))}</span>`);
    const badgeHtml = renderCertBadge(e.cert);
    const detailsHtml = metaBits.length
      ? `<span class="holding-meta-details">${metaBits.join('<span class="holding-sep" aria-hidden="true">·</span>')}</span>`
      : "";
    const metaHtml = `<span class="holding-meta">${badgeHtml}${detailsHtml}</span>`;
    el.innerHTML = `<a href="${esc(href)}">${plate}
      <strong>${esc(e.title)}</strong>
      <span class="holding-author">${esc(e.author)}</span>
      ${metaHtml}
      ${e.question ? `<span class="holding-question">${esc(e.question)}</span>` : ""}
      </a>${pills}`;
    mounted.set(el, e);
    e.el = el;
    observePlate(el, sheet);
    return el;
  }

  function indexEntry(e, order) {
    const subjects = (e.sheets || []).flatMap((s) => [
      s.name,
      sheetLabel(s),
      ...(s._series || []),
      ...(e.workId ? [] : s._titles || s.books?.map((b) => b.title) || []),
      ...(s.regions || Object.keys(s.places?.regions || {})),
    ]);
    const parts = [];
    if (!e.workId && e.kind === "bible") {
      parts.push(...(MR.atlasData.bible || []).flatMap((b) => [b[1], b[2]]));
    }
    e.order = order;
    e.yearText = formatYear(e.year, e);
    e.era = eraOf(e.year);
    e.genreSlug = genreSlug(e.genre);
    e.text = fold(
      [
        e.title,
        e.author,
        e.authorGroup,
        e.genre,
        e.category,
        e.yearText,
        e.label,
        e.question,
        ...parts,
        ...subjects,
        ...[...e.kinds].map((k) => KINDS[k]),
      ].join(" "),
    );
    e.name = fold(e.title);
    e.sortTitle = e.title.replace(/^(?:An?|The) /i, "");
  }

  function workEntries({ register, works }) {
    const sheets = new Map();
    for (const e of entries) {
      for (const sheet of e.sheets || []) sheets.set(sheet.id, e);
    }
    const bible = entries.find((e) => e.kind === "bible");
    return register.map((w, i) => {
      const code = works[w.id]?.bible;
      const source = sheets.get(w.sheet) || (code && bible) || { kind: "research", kinds: new Set(["research"]) };
      const itemCert = w.cert || (source.kind === "research" ? "notice" : source.cert || "secondary");
      const itemTier = certInfo(itemCert);
      const item = {
        ...source,
        workId: w.id,
        title: w.title,
        author: w.author,
        category: w.category,
        genre: w.genre || source.genre || w.category,
        year: Number.isInteger(w.year) ? w.year : source.year,
        circa: w.circa ?? source.circa,
        yearLabel: w.yearLabel ?? source.yearLabel,
        authorGroup: w.authorGroup || source.authorGroup || w.author,
        authorSort: w.authorSort || source.authorSort || fallbackAuthorSort(w.author),
        cert: itemTier.id,
        certRank: Number.isInteger(w.certRank) ? w.certRank : itemTier.rank,
        question: w.question || (source.title === w.title ? source.question : undefined),
        kinds: new Set([...source.kinds]),
      };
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

  function compareItems(a, b, mode = sortBy) {
    if (mode === "certification") {
      return (
        (b.certRank ?? 0) - (a.certRank ?? 0) ||
        byTitle.compare(a.sortTitle, b.sortTitle) ||
        a.order - b.order
      );
    }
    if (mode === "author") {
      return (
        byTitle.compare(a.authorSort, b.authorSort) ||
        a.year - b.year ||
        byTitle.compare(a.sortTitle, b.sortTitle) ||
        a.order - b.order
      );
    }
    if (mode === "date-asc") {
      return a.year - b.year || byTitle.compare(a.sortTitle, b.sortTitle) || a.order - b.order;
    }
    if (mode === "date-desc") {
      return b.year - a.year || byTitle.compare(a.sortTitle, b.sortTitle) || a.order - b.order;
    }
    return byTitle.compare(a.sortTitle, b.sortTitle) || a.order - b.order;
  }

  function genreOrderList() {
    const known = MR.atlasData?.catalogue?.genres;
    if (Array.isArray(known) && known.length) return known;
    return [...new Set(entries.map((e) => e.genre))].sort(byTitle.compare);
  }

  function groupSpec(e) {
    if (groupBy === "certification") {
      const tier = certInfo(e.cert);
      return {
        key: tier.id,
        label: tier.label,
        short: tier.short,
        description: tier.description,
        sortKey: -tier.rank,
        anchor: "grp-c-" + tier.id,
        jumpKey: tier.id,
      };
    }
    if (groupBy === "author") {
      const letter = (fold(e.authorSort)[0] || "#").toUpperCase().replace(/[^A-Z]/, "#");
      return {
        key: e.authorGroup,
        label: e.authorGroup,
        sortKey: e.authorSort,
        anchor: "grp-a-" + genreSlug(e.authorGroup),
        jumpKey: letter,
      };
    }
    if (groupBy === "genre") {
      const list = genreOrderList();
      const idx = list.indexOf(e.genre);
      return {
        key: e.genre,
        label: e.genre,
        sortKey: idx >= 0 ? idx : 999,
        anchor: "grp-g-" + e.genreSlug,
        jumpKey: e.genre,
      };
    }
    if (groupBy === "date") {
      const idx = ERAS.findIndex((er) => er.id === e.era.id);
      return {
        key: e.era.id,
        label: e.era.label,
        short: e.era.short,
        sortKey: sortBy === "date-desc" ? -idx : idx,
        anchor: "grp-d-" + e.era.id,
        jumpKey: e.era.id,
      };
    }
    return null;
  }

  function buildGroups(shown) {
    if (groupBy === "none") return [];
    const mapGroups = new Map();
    for (const e of shown) {
      const spec = groupSpec(e);
      let g = mapGroups.get(spec.key);
      if (!g) {
        g = { ...spec, items: [] };
        mapGroups.set(spec.key, g);
      }
      g.items.push(e);
    }
    const groups = [...mapGroups.values()];
    if (groupBy === "author") {
      groups.sort((a, b) => byTitle.compare(a.sortKey, b.sortKey));
    } else {
      groups.sort((a, b) => a.sortKey - b.sortKey);
    }
    for (const g of groups) {
      g.items.sort((a, b) => compareItems(a, b, sortBy));
    }
    return groups;
  }

  function renderJumpBar(shown, groups) {
    const bar = $("jumpBar");
    if (!bar) return;
    bar.replaceChildren();
    if (!shown.length) {
      bar.hidden = true;
      return;
    }

    if (groupBy === "certification" || groupBy === "genre" || groupBy === "date") {
      bar.hidden = groups.length < 2;
      if (bar.hidden) return;
      for (const g of groups) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.innerHTML = `${esc(g.short || g.label)} <small>${g.items.length}</small>`;
        btn.onclick = () => jumpToAnchor(g.anchor, g.startIndex);
        bar.append(btn);
      }
      return;
    }

    // Author grouping or A–Z list view gets a crisp A–Z letter jump strip
    const useAZ =
      groupBy === "author" || (groupBy === "none" && view === "list" && (sortBy === "title" || sortBy === "author"));
    if (!useAZ) {
      bar.hidden = true;
      return;
    }
    const targets = new Map();
    if (groupBy === "author") {
      for (const g of groups) {
        if (!targets.has(g.jumpKey)) targets.set(g.jumpKey, { anchor: g.anchor, idx: g.startIndex });
      }
    } else {
      shown.forEach((e, idx) => {
        const raw = sortBy === "author" ? e.authorSort : e.sortTitle;
        const ch = (fold(raw)[0] || "#").toUpperCase().replace(/[^A-Z]/, "#");
        if (!targets.has(ch)) targets.set(ch, { anchor: "az-" + ch, idx });
      });
    }
    if (targets.size < 2) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", ...(targets.has("#") ? ["#"] : [])];
    for (const letter of letters) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = letter;
      const hit = targets.get(letter);
      if (!hit) {
        btn.disabled = true;
      } else {
        btn.onclick = () => jumpToAnchor(hit.anchor, hit.idx);
      }
      bar.append(btn);
    }
  }

  function jumpToAnchor(anchorId, targetIndex) {
    if (activeAppend && Number.isInteger(targetIndex)) {
      activeAppend(Math.max(0, targetIndex + 24), false);
    }
    const target = document.getElementById(anchorId);
    if (target) {
      target.scrollIntoView({ behavior: MR.prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    }
  }

  function renderBatches(shown) {
    const list = $("shelves");
    const more = $("catalogMore");
    const grouped = groupBy !== "none";
    const layout = view === "list" ? "index" : "plates";
    const classes = layout + (view === "grid" && shown.length < 4 ? " few" : "");
    list.className = grouped ? "grouped" : classes;
    moreObserver?.disconnect();
    moreObserver = null;
    for (const e of mounted.values()) {
      detachPlate(e.el);
      delete e.el;
    }
    mounted.clear();
    list.replaceChildren();

    activeGroups = grouped ? buildGroups(shown) : [];
    const flat = [];
    if (grouped) {
      let cursor = 0;
      for (const g of activeGroups) {
        g.startIndex = cursor;
        for (const item of g.items) {
          flat.push({ item, group: g });
          cursor++;
        }
      }
    } else {
      const azUsed = new Set();
      shown.forEach((item) => {
        let azAnchor = null;
        if (view === "list" && (sortBy === "title" || sortBy === "author")) {
          const raw = sortBy === "author" ? item.authorSort : item.sortTitle;
          const ch = (fold(raw)[0] || "#").toUpperCase().replace(/[^A-Z]/, "#");
          if (!azUsed.has(ch)) {
            azUsed.add(ch);
            azAnchor = "az-" + ch;
          }
        }
        flat.push({ item, group: null, azAnchor });
      });
    }
    activeShown = flat;
    renderJumpBar(shown, activeGroups);

    let start = 0;
    let currentGroupKey = null;
    let container = list;

    function appendTo(targetCount, focus = false) {
      const end = Math.min(Math.max(start, targetCount), flat.length);
      let first;
      for (let i = start; i < end; i++) {
        const { item, group, azAnchor } = flat[i];
        if (group && currentGroupKey !== group.key) {
          currentGroupKey = group.key;
          const section = document.createElement("li");
          section.className = "shelf";
          section.id = group.anchor;
          section.innerHTML = `<div class="shelf-head"><div class="shelf-title-wrap"><h2>${esc(group.label)}</h2>${group.description ? `<p class="shelf-desc">${esc(group.description)}</p>` : ""}</div><span class="shelf-count">${MR.count(group.items.length, allWorks ? "work" : "collection")}</span></div><ul class="${classes}"></ul>`;
          list.append(section);
          container = section.lastElementChild;
        }
        const sheet = plateFor(item);
        const el = renderEntry(item, sheet);
        if (azAnchor) el.id = azAnchor;
        container.append(el);
        first ||= el.firstElementChild;
      }
      start = end;
      more.hidden = start >= flat.length;
      if (more.hidden) moreObserver?.disconnect();
      if (focus) first?.focus();
    }

    activeAppend = appendTo;
    appendTo(view === "list" ? 80 : 48);
    more.onclick = () => appendTo(start + (view === "list" ? 80 : 48), true);
    if (!more.hidden && typeof IntersectionObserver !== "undefined") {
      moreObserver = new IntersectionObserver(
        ([entry], observer) => {
          if (observer === moreObserver && entry.isIntersecting) {
            appendTo(start + (view === "list" ? 80 : 48));
          }
        },
        { root: $("library"), rootMargin: "450px" },
      );
      moreObserver.observe(more);
    }
  }

  function refreshCertOptions(source) {
    const sel = $("certFilter");
    if (!sel) return;
    const counts = new Map();
    for (const e of source) counts.set(e.cert, (counts.get(e.cert) || 0) + 1);
    const tiers = certificationTiers();
    sel.innerHTML =
      option("", "All certification") +
      tiers
        .map((t) => {
          const c = counts.get(t.id) || 0;
          return option(t.id, c ? `${t.label} (${MR.number(c)})` : t.label);
        })
        .join("");
    sel.value = cert;
    if ($("certField")) {
      const distinct = new Set(entries.map((e) => e.cert)).size;
      $("certField").hidden = distinct < 2 && !allWorks && !cert;
    }
  }

  function applyCatalogView() {
    const pending = allWorks && !records;
    const source = allWorks ? records || [] : entries;
    refreshCertOptions(source);
    const words = fold(query).split(" ").filter(Boolean);
    const shown = source.filter(
      (e) =>
        (!kind || e.kinds.has(kind)) &&
        (!cert || e.cert === cert) &&
        (!genre || e.genre === genre) &&
        words.every((w) => e.text.includes(w)),
    );

    if (groupBy === "none") {
      if (words.length && (sortBy === "title" || sortBy === "certification")) {
        const phrase = words.join(" ");
        shown.sort((a, b) => Number(b.name.includes(phrase)) - Number(a.name.includes(phrase)) || compareItems(a, b, sortBy));
      } else {
        shown.sort((a, b) => compareItems(a, b, sortBy));
      }
    }

    renderBatches(shown);

    for (const b of $("kinds").children) {
      b.hidden = b.dataset.kind === "research" && !allWorks;
      b.setAttribute("aria-pressed", String(b.dataset.kind === kind));
    }
    for (const b of $("viewMode").children) b.setAttribute("aria-pressed", String(b.dataset.mode === view));
    for (const b of $("catalogScope").children) {
      b.setAttribute("aria-pressed", String((b.dataset.scope === "all") === allWorks));
    }
    if ($("groupBy")) $("groupBy").value = groupBy;
    if ($("sortBy")) $("sortBy").value = sortBy;
    if ($("certFilter")) $("certFilter").value = cert;
    if ($("categories")) $("categories").value = genre;

    const filtered = Boolean(
      kind || cert || genre || words.length || groupBy !== "none" || sortBy !== "certification" || allWorks,
    );
    const narrowed = Boolean(kind || cert || genre || words.length);
    $("catalogReset").hidden = !filtered;
    $("catalogMatchCount").textContent = pending
      ? "Loading all works…"
      : !shown.length
        ? "Nothing in the library matches."
        : narrowed
          ? `Showing ${MR.number(shown.length)} of ${MR.number(source.length)} ${allWorks ? "works" : "collections"}`
          : `${MR.number(shown.length)} ${allWorks ? "works" : "collections"}`;
    $("catalogStatus").hidden = false;
    $("catalogDeeper").hidden = pending || Boolean(shown.length) || !words.length;
    if (pending) loadRegister();
  }

  function matchGenreParam(raw) {
    if (!raw) return "";
    const list = genreOrderList();
    const direct = list.find((g) => g === raw || g.toLowerCase() === String(raw).toLowerCase());
    if (direct) return direct;
    const slugged = genreSlug(raw);
    return list.find((g) => genreSlug(g) === slugged) || "";
  }

  function matchCertParam(raw) {
    if (!raw) return "";
    const normalized = String(raw).trim().toLowerCase();
    return certificationTiers().find((t) => t.id === normalized)?.id || "";
  }

  function showEntries(params = {}) {
    const before = MR.formatLibraryHash(libraryState());
    allWorks = Boolean(MR.atlasData.catalogue && params.scope === "all");
    kind = Object.hasOwn(KINDS, params.kind) && (params.kind !== "research" || allWorks) ? params.kind : "";
    cert = matchCertParam(params.cert);
    genre = matchGenreParam(params.genre || params.shelf || "");
    query = params.q || "";
    const rawGroup = params.group || (params.view === "subject" ? "genre" : "none");
    groupBy = ["none", "certification", "author", "genre", "date"].includes(rawGroup) ? rawGroup : "none";
    sortBy = ["certification", "title", "author", "date-asc", "date-desc"].includes(params.sort)
      ? params.sort
      : "certification";
    const rawView = params.view === "index" ? "list" : params.view === "plates" ? "grid" : params.view;
    view = ["grid", "list"].includes(rawView) ? rawView : "grid";
    $("catalogFilter").value = query;
    const after = MR.formatLibraryHash(libraryState());
    if (!mounted.size || before !== after) applyCatalogView();
  }

  function filter(change) {
    ({
      kind = kind,
      cert = cert,
      genre = genre,
      query = query,
      view = view,
      groupBy = groupBy,
      sortBy = sortBy,
      allWorks = allWorks,
    } = change);
    if (!allWorks && kind === "research") kind = "";
    applyCatalogView();
    const hash = MR.formatLibraryHash(libraryState());
    MR.replaceHashRaw(hash);
  }

  function buildDiscovery() {
    const { catalogue, bible } = MR.atlasData;
    const stats = $("corpusStats");
    if (stats) {
      const sheetCount = MR.worlds.length;
      const colCount = entries.length;
      const fullTextCount = catalogue?.fullTextCount ?? entries.filter((e) => e.cert === "full-text").length;
      const parts = [MR.count(colCount, "collection"), MR.count(sheetCount, "sheet")];
      if (catalogue?.works) parts.push(MR.count(catalogue.works, "work"));
      if (fullTextCount > 0) parts.push(`${MR.number(fullTextCount)} full-text certified`);
      stats.textContent = parts.join(" · ");
    }
    if (!catalogue) return;
    const { works, tours, themes } = catalogue;
    if (tours && $("openTours")) {
      $("openTours").hidden = false;
      const c = $("openTours").querySelector(".nav-count");
      if (c) c.textContent = tours;
    }
    if (themes && $("openTaxonomy")) {
      $("openTaxonomy").hidden = false;
      const c = $("openTaxonomy").querySelector(".nav-count");
      if (c) c.textContent = themes;
    }
    if (bible && $("openScripture")) {
      $("openScripture").hidden = false;
      const c = $("openScripture").querySelector(".nav-count");
      if (c) c.textContent = bible.length;
      $("openScripture").onclick = () => MR.openBible();
    }
    $("catalogScope").hidden = false;
    $("catalogScope").firstElementChild.textContent = `Collections (${MR.number(entries.length)})`;
    $("catalogScope").lastElementChild.textContent = `All ${MR.number(works)} works`;
  }

  function buildLibrary() {
    const { atlasData, shelves } = MR;
    document.title = atlasData.title + (atlasData.subtitle ? " — " + atlasData.subtitle : "");
    $("libraryTitle").textContent = atlasData.title;

    const collections = [...shelves].map(([title, sheets]) => {
      const meta = resolveMeta(title, sheets[0]);
      return {
        kind: "atlas",
        title,
        author: sheets[0].author || "",
        question: atlasData.catalogue?.questions?.[title],
        category: sheets[0].category,
        ...meta,
        sheets,
        kinds: new Set(sheets.map(kindOf)),
      };
    });
    const singles = (atlasData.library || [])
      .filter((e) => e.kind === "bible")
      .map((e) => ({
        ...e,
        ...resolveMeta(e.title, e),
        kinds: new Set([e.kind]),
      }));

    entries = [...collections, ...singles];
    entries.forEach(indexEntry);

    const present = Object.keys(KINDS).filter((k) => entries.some((e) => e.kinds.has(k)));
    $("kinds").hidden = present.length < 2;
    if (atlasData.catalogue) present.push("research");
    $("kinds").innerHTML = ["", ...present]
      .map((k) => `<button type="button" data-kind="${k}" aria-pressed="false">${k ? KINDS[k] : "All forms"}</button>`)
      .join("");

    const genresPresent = genreOrderList().filter((g) => entries.some((e) => e.genre === g));
    const genreCounts = new Map();
    for (const e of entries) genreCounts.set(e.genre, (genreCounts.get(e.genre) || 0) + 1);
    $("categories").innerHTML =
      option("", "All genres") +
      genresPresent.map((name) => option(name, `${name} (${genreCounts.get(name) || 0})`)).join("");
    if ($("genreField")) $("genreField").hidden = genresPresent.length < 2;
    $("libraryBar").hidden = entries.length < 2;

    bindCanvases();
    buildDiscovery();
    showEntries();
  }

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
      if (image.isConnected && !controller.signal.aborted) {
        image.src = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
      }
    } catch {
      // Leave the title and link usable offline.
    } finally {
      requests.delete(image);
    }
  }

  function detachPlate(el) {
    const canvas = el.querySelector("canvas");
    if (canvas) seen?.unobserve(canvas);
    const image = el.querySelector("img[data-plate]");
    if (!image) return;
    previews?.unobserve(image);
    requests.get(image)?.abort();
    if (image.src) URL.revokeObjectURL(image.src);
  }

  const canvasSheets = new WeakMap();
  let seen;
  function observePlate(el, sheet) {
    const image = el.querySelector("img[data-plate]");
    if (image) {
      if (typeof IntersectionObserver === "undefined" || image.loading === "eager") {
        return queueMicrotask(() => showPreview(image));
      }
      previews ??= new IntersectionObserver(
        (list) => {
          for (const { target, isIntersecting } of list) if (isIntersecting) showPreview(target);
        },
        { root: $("library"), rootMargin: "1100px 0px" },
      );
      return previews.observe(image);
    }
    const canvas = el.querySelector("canvas");
    if (!canvas) return;
    canvasSheets.set(canvas, sheet);
    seen?.observe(canvas);
  }

  function bindCanvases() {
    if (!MR.worlds.some((w) => !w._thumbUrl)) return;
    const queue = new Set();
    let scheduled = false;
    function draw(canvas) {
      const w = Math.round(clamp(canvas.clientWidth, 160, 700) * clamp(window.devicePixelRatio || 1, 1, 2));
      if (canvas.width >= w) return;
      canvas.width = w;
      canvas.height = Math.round((w * 960) / 1400);
      const sheet = canvasSheets.get(canvas),
        styles = map.stylesFor(sheet);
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
    seen =
      typeof IntersectionObserver === "undefined"
        ? {
            observe(canvas) {
              queue.add(canvas);
              schedule();
            },
            unobserve() {},
            disconnect() {},
          }
        : new IntersectionObserver(
            (list) => {
              for (const { target, isIntersecting } of list) if (isIntersecting) queue.add(target);
              schedule();
            },
            { rootMargin: "300px" },
          );
    MR.resumeThumbPump = () => {
      if ($("library").hidden) return;
      seen.disconnect();
      for (const canvas of $("library").querySelectorAll("canvas")) seen.observe(canvas);
    };
  }

  function releaseCatalogueMemory() {
    for (const canvas of $("library").querySelectorAll("canvas")) canvas.width = canvas.height = 0;
  }

  function returnToEntry() {
    if (!opened?.link.isConnected) return;
    $("library").scrollTop = opened.top;
    opened.link.focus({ preventScroll: true });
    opened = null;
  }

  function bindCatalogueEvents() {
    if ($("libraryHome")) {
      $("libraryHome").onclick = (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        $("catalogFilter").value = "";
        filter({
          allWorks: false,
          kind: "",
          cert: "",
          genre: "",
          query: "",
          groupBy: "none",
          sortBy: "certification",
          view: "grid",
        });
        $("library").scrollTo({ top: 0, behavior: MR.prefersReducedMotion() ? "auto" : "smooth" });
      };
    }
    $("catalogScope").onclick = (e) => {
      const b = e.target.closest("button");
      if (b) filter({ allWorks: b.dataset.scope === "all" });
    };
    $("kinds").onclick = (e) => {
      const b = e.target.closest("button");
      if (b) filter({ kind: b.dataset.kind });
    };
    $("viewMode").onclick = (e) => {
      const b = e.target.closest("button");
      if (b) filter({ view: b.dataset.mode });
    };
    if ($("groupBy")) {
      $("groupBy").onchange = (e) => {
        const nextGroup = e.target.value;
        // Selecting Era grouping naturally pairs with earliest-first when still on default sort.
        const nextSort = nextGroup === "date" && (sortBy === "certification" || sortBy === "title") ? "date-asc" : sortBy;
        filter({ groupBy: nextGroup, sortBy: nextSort });
      };
    }
    if ($("sortBy")) {
      $("sortBy").onchange = (e) => filter({ sortBy: e.target.value });
    }
    if ($("certFilter")) {
      $("certFilter").onchange = (e) => filter({ cert: e.target.value });
    }
    $("categories").onchange = (e) => filter({ genre: e.target.value });
    $("catalogFilter").oninput = (e) => filter({ query: e.target.value });
    $("catalogDeeper").onclick = () => MR.find({ query: query.trim() });
    $("catalogReset").onclick = () => {
      $("catalogFilter").value = "";
      filter({ allWorks: false, kind: "", cert: "", genre: "", query: "", groupBy: "none", sortBy: "certification" });
      $("catalogFilter").focus();
    };
    if ($("copyCatalogLink")) {
      $("copyCatalogLink").onclick = () => MR.copyShareLink($("copyCatalogLink"));
    }
    $("shelves").onclick = (event) => {
      const link = event.target.closest("a");
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      const e = mounted.get(link.closest(".holding"));
      if (!e) return;
      opened = { link, top: $("library").scrollTop };
      $("libraryNotice").hidden = true;
      if (e.workId && /^#work\//.test(link.hash)) return;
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
  MR.libraryState = libraryState;
  MR.libraryAddress = address;
  MR.showEntries = showEntries;
  MR.returnToEntry = returnToEntry;
})(_MR);
