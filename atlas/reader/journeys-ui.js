// Multi-book volume merging, roster, active routes tray, follow panel, timeline, callout, and playback dock.
((MR) => {
  const { trips, esc, world, $, clamp, fold, link } = MR;

  // Before a stop that nobody travels to: what lies between, when it is short enough, such as a date.
  const pause = (text) => (text ? `‖ ${text.length <= 40 ? text.replace(/\.$/, "") : "Break"} · ` : "");
  function formatIndexRanges(indices) {
    if (!indices.length) return "";
    const sorted = [...new Set(indices)].sort((a, b) => a - b);
    const parts = [];
    let start = sorted[0],
      prev = sorted[0];
    for (let i = 1; i <= sorted.length; i++) {
      if (i < sorted.length && sorted[i] === prev + 1) {
        prev = sorted[i];
      } else {
        parts.push(start === prev ? "#" + (start + 1) : "#" + (start + 1) + "–" + (prev + 1));
        if (i < sorted.length) start = prev = sorted[i];
      }
    }
    return parts.join(", ");
  }

  // Only unique exact spellings and explicit routeNames bind a route to a card.
  // Titles, disguises, possessions and look-alikes can be shared by many people.
  // Sheets rebuilt from sources carry entity ids, and an id outranks any name.
  const people = new Map();
  const byEntity = new Map();
  function indexPeople(items) {
    people.clear();
    byEntity.clear();
    for (const item of items) {
      const g = item.geography;
      if (g?.chart !== "genealogy") continue;
      // Some diagrams deliberately separate life stages or worlds. Only a
      // confirmed "same person" edge carries an identity between cards.
      const accounts = new Map(g.nodes.map((node) => [node.id, new Set([node])]));
      for (const edge of g.edges || []) {
        if (edge.kind !== "identity" || edge.certainty !== "canonical") continue;
        const a = accounts.get(edge.from);
        for (const n of accounts.get(edge.to)) {
          a.add(n);
          accounts.set(n.id, a);
        }
      }
      for (const node of g.nodes) {
        const account = accounts.get(node.id);
        const names = [...account].flatMap((n) => [n.name, ...AtlasGenealogy.otherNames(n)]);
        const person = { item, node, names, account };
        for (const key of new Set([node.name, ...(node.routeNames || [])])) {
          people.set(key, people.has(key) ? null : person);
        }
        for (const id of [node.entity_id || []].flat()) byEntity.set(id, byEntity.has(id) ? null : person);
      }
    }
  }

  function traveler(r) {
    if (r.members) return false;
    const ids = [r.entity_id || []].flat();
    return ids.length ? ids.length === 1 && byEntity.get(ids[0]) : people.get(r.name);
  }

  function appearances(name, person) {
    const results = [];
    const ids = [(MR.routes[MR.activeRoute]?.name === name && MR.routes[MR.activeRoute].entity_id) || []].flat();
    const same = (r) => person ? traveler(r)?.account === person.account
      : ids.length === 1 ? [r.entity_id || []].flat().includes(ids[0]) : r.name === name;
    for (const mapItem of MR.shelfItems.length ? MR.shelfItems : [MR.data]) {
      if (["timeline", "genealogy", "diagram"].includes(mapItem.geography?.chart)) continue;
      mapItem.books.forEach((book, bookIdx) => {
        for (const r of book.routes) {
          if (same(r)) {
            results.push({ mapItem, book, bookIdx, name: r.name });
          }
        }
      });
    }
    return results;
  }

  // A volume keeps its place in the whole series, on every sheet that has it.
  function volumeNumber(b) {
    if (b.unit === "overview") return "All";
    const at = MR.volumeOrder === "story" ? -1 : MR.volumeAt?.(b.title) ?? -1;
    return (at >= 0 ? at : MR.cycles.filter((x) => x.unit !== "overview").indexOf(b)) + 1;
  }

  function buildMergedCatalog(booksList) {
    if (!booksList.length) return null;
    const ordered = [...new Set(booksList)].sort((a, b) => {
      const ia = MR.cycles.indexOf(a),
        ib = MR.cycles.indexOf(b);
      return (ia >= 0 ? ia : 999) - (ib >= 0 ? ib : 999);
    });
    const isMulti = ordered.length > 1;
    const series = MR.cycles.filter((b) => b.unit !== "overview" && b.series === ordered[0].series);
    const title = !isMulti
      ? ordered[0].title
      : ordered.length === series.length && ordered.every((b) => series.includes(b))
        ? `${ordered[0].series} (${ordered.length} ${selectionLabel().toLowerCase()})`
        : `${ordered[0].title} + ${ordered.length - 1} more`;

    const byName = new Map();
    for (const b of ordered) {
      const bookIdx = MR.cycles.indexOf(b);
      const bookNum = volumeNumber(b);
      for (const r of b.routes) {
        const ids = [r.entity_id || []].flat();
        // One person keeps one journey even when the volumes spell the name
        // differently. A shared journey belongs to its name.
        const key = traveler(r)?.account || (ids.length === 1 && !r.members ? "id:" + ids[0] : r.name);
        if (!byName.has(key)) byName.set(key, []);
        byName.get(key).push({ book: b, bookIdx, bookNum, route: r });
      }
    }

    const mergedRoutes = [];
    const mergedName = (apps) => apps[0].route.name;
    for (const apps of byName.values()) {
      // Use the first local spelling on the map. Each segment keeps its source name.
      const name = mergedName(apps);
      const stops = [];
      const stopNames = [];
      const stopBooks = [];
      const segments = [];
      const memberSet = new Set();
      let hasMembers = false;

      for (const { book: b, bookIdx, bookNum, route: r } of apps) {
        if (Array.isArray(r.members)) {
          hasMembers = true;
          for (const m of r.members) {
            const group = byName.get(people.get(m)?.account);
            memberSet.add(group ? mergedName(group) : m);
          }
        }
        const stopEntries = [];
        for (let si = 0; si < r.stops.length; si++) {
          const s = r.stops[si];
          if (si === 0 && stops.length > 0 && stops[stops.length - 1] === s) {
            stopEntries.push({ name: s, globalIdx: stops.length - 1, continued: true });
          } else {
            const gIdx = stops.length;
            stops.push(s);
            stopBooks.push(b);
            stopNames.push(r.name);
            stopEntries.push({ name: s, globalIdx: gIdx, continued: false });
          }
        }
        segments.push({
          name: r.name,
          aliases: r.aliases,
          book: b,
          bookIdx,
          bookNum,
          time: r.time || "",
          note: r.note || "",
          refs: r.refs || [],
          sources: b.sources || [],
          limits: b.limits || "",
          members: r.members,
          stopEntries,
        });
      }

      const single = apps.length === 1;
      const tint = apps.find(a => a.route.tint)?.route.tint;
      mergedRoutes.push({
        name,
        stops,
        time: single ? apps[0].route.time || "" : "",
        note: single ? apps[0].route.note || "" : "",
        refs: single ? apps[0].route.refs || [] : [],
        ...(tint ? { tint } : {}),
        ...(apps.some(a => a.route.entity_id) ? { entity_id: [...new Set(apps.flatMap(a => a.route.entity_id || []))] } : {}),
        ...(apps.some(a => a.route.layer_ids) ? { layer_ids: [...new Set(apps.flatMap(a => a.route.layer_ids || []))] } : {}),
        ...(apps.some(a => a.route.major) ? { major: true } : {}),
        ...(hasMembers ? { members: [...memberSet] } : {}),
        ...(single && apps[0].route.visits ? { visits: apps[0].route.visits } : {}),
        _books: apps.map((a) => a.book),
        _bookNums: apps.map((a) => a.bookNum),
        _segments: segments,
        _stopBooks: stopBooks,
        _stopNames: stopNames,
        _names: [...new Set(apps.flatMap(({ route }) =>
          [route.name, ...(route.aliases || []), ...(traveler(route)?.names || [])]))],
        _isMultiBook: apps.length > 1,
      });
    }

    return {
      title,
      books: ordered,
      isMulti,
      routes: mergedRoutes,
    };
  }

  function selectionLabel() {
    if (MR.data?.geography?.chart === "genealogy") return "Tours";
    if (MR.data?.geography?.chart === "diagram" && !MR.hasBoardBooks()) return "Reading overlays";
    if (MR.cycles.some((b) => b.unit === "part")) return "Parts";
    if (MR.cycles.some((b) => b.unit === "season")) return "Seasons";
    return "Volumes";
  }

  function renderBooks() {
    const label = selectionLabel();
    $("unitLabel").textContent = label;
    $("books").setAttribute("aria-label", label);
    const booksEl = $("books");
    const prevScroll = booksEl.scrollTop;
    const selSet = new Set(MR.selectedBooks);
    const total = MR.cycles.length;
    const selCount = MR.selectedBooks.length;
    const parts = MR.cycles.filter((b) => b.unit !== "overview");

    const countEl = $("bookCount");
    countEl.classList.toggle("active", selCount > 0);
    if (!total) countEl.textContent = "";
    else if (MR.selectedBooks[0]?.unit === "overview") countEl.textContent = "Overview";
    else if (!selCount) countEl.textContent = String(parts.length);
    else if (total === 1) countEl.textContent = "Active";
    else countEl.textContent = `${selCount} of ${parts.length}`;

    $("booksAll").hidden = parts.length < 2 || parts.every((b) => selSet.has(b));
    $("clear").hidden = selCount === 0;
    const canCollapse = total > 4 && selCount > 0;
    if (!canCollapse) MR.booksCollapsed = false;
    $("booksCollapse").hidden = !canCollapse;
    $("booksCollapse").textContent = MR.booksCollapsed ? "Edit" : "Hide";
    $("booksCollapse").setAttribute("aria-expanded", String(!MR.booksCollapsed));

    $("booksPanel").hidden = MR.booksCollapsed;
    const sumEl = $("booksSummary");
    sumEl.hidden = !MR.booksCollapsed;
    if (MR.booksCollapsed) {
      const shown = MR.selectedBooks.slice(0, 5);
      const extra = MR.selectedBooks.length - shown.length;
      sumEl.innerHTML =
        shown
          .map((b) => {
            const bi = MR.cycles.indexOf(b);
            return `<span class="vol-chip"><b>${volumeNumber(b)}</b><span>${esc(b.title)}</span><button type="button" data-vol-remove="${bi}" aria-label="Remove ${esc(b.title)}" title="Remove ${esc(b.title)}"><svg><use href="#cross"/></svg></button></span>`;
          })
          .join("") + (extra > 0 ? `<span class="vol-chip"><span>+${extra} more</span></span>` : "");
    } else {
      sumEl.innerHTML = "";
    }

    $("bookFilterWrap").hidden = total <= 8;
    const q = fold(MR.bookQuery);
    const padNum = Math.max(...parts.map(volumeNumber), 0) >= 10;
    const showSeries = new Set(parts.map((b) => b.series)).size > 1;
    let heading = null;
    const rows = [];
    const board = MR.hasBoardBooks();
    for (let i = 0; i < total; i++) {
      const b = MR.cycles[i];
      const numStr = b.unit === "overview" ? "All" : String(volumeNumber(b)).padStart(padNum ? 2 : 1, "0");
      if (q && !fold(b.title).includes(q) && !fold(numStr).includes(q)) continue;
      const isSel = selSet.has(b);
      const own = parts.filter((x) => x.series === b.series);
      if (showSeries && b.unit !== "overview" && b.series !== heading) {
        heading = b.series;
        const all = own.every((x) => selSet.has(x));
        rows.push(`<div class="vol-series" role="listitem"><button type="button" data-series-pick="${esc(heading)}" aria-pressed="${all}" title="${all ? "Clear" : "Select"} ${esc(heading)}">${esc(heading)}</button></div>`);
      }
      const place = showSeries && b.unit !== "overview" ? ` · ${own.indexOf(b) + 1} of ${own.length} in ${b.series}` : "";
      const through = parts.length > 2 && b.unit !== "overview" && parts.indexOf(b) > 0
        ? `<button type="button" class="vol-through" data-book-through="${i}" aria-label="Select everything through ${esc(b.title)}" title="Select everything through here"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 3h8M8 13V6M5 9l3-3 3 3"/></svg></button>` : "";
      const checkBtn =
        total > 1 && b.unit !== "overview"
          ? `<button type="button" class="vol-check" role="checkbox" aria-checked="${isSel}" data-book-toggle="${i}" aria-label="${isSel ? "Remove" : "Combine"} ${esc(b.title)}" title="${isSel ? "Remove selection" : "Add to selection"}"><span class="vol-box" aria-hidden="true"><svg><use href="#check"/></svg></span></button>`
          : "";
      rows.push(`<div class="vol-row${isSel ? " selected" : ""}${total === 1 || b.unit === "overview" ? " solo" : ""}" role="listitem" data-book-idx="${i}">
        ${checkBtn}
        <button type="button" class="vol-pick" data-book-pick="${i}" aria-pressed="${isSel}" title="${esc(b.title + place)}">
          <span class="vol-num">${numStr}</span>
          <span class="vol-title">${esc(b.title)}</span>
          ${board ? "" : `<span class="vol-routes" title="${b.routes.length} journeys">${b.routes.length}</span>`}
        </button>${through}
      </div>`);
    }
    booksEl.innerHTML = rows.join("") || '<div class="roster-empty">No matching titles.</div>';
    booksEl.scrollTop = prevScroll;

    $("volumeOrder").hidden = !MR.twoOrders?.();
    for (const btn of $("volumeOrder").children) btn.setAttribute("aria-pressed", String(btn.dataset.order === (MR.volumeOrder || "reading")));

    const chart = MR.data?.geography?.chart || "land";
    const hint = $("volHint");
    if (board) {
      hint.hidden = false;
      hint.className = "vol-hint";
      hint.textContent = "Choose a volume to highlight its passages.";
    } else if (chart === "genealogy" || MR.hasFixedTimelineAxes?.()) {
      hint.hidden = true;
    } else if (chart === "timeline" && selCount > 0 && MR.selectedBooks[0]?.unit !== "overview") {
      const ranges = formatIndexRanges(MR.selectedBooks.map((b) => volumeNumber(b) - 1).filter((n) => n >= 0));
      hint.hidden = false;
      hint.className = "vol-hint multi";
      const fitted = MR.dynamicView ? MR.dynamicView.fitAxes !== false : false;
      if (fitted) {
        hint.textContent =
          selCount >= 2
            ? `The chart shows ${selCount} ${label.toLowerCase()} (${ranges})`
            : "The chart shows this volume. Press Full below it to see the rest.";
      } else {
        hint.textContent =
          selCount >= 2
            ? `The whole chart, with ${selCount} ${label.toLowerCase()} marked (${ranges})`
            : "The whole chart, with this volume marked";
      }
    } else if (total <= 1) {
      hint.hidden = true;
    } else if (selCount >= 2) {
      const ranges = formatIndexRanges(MR.selectedBooks.map((b) => volumeNumber(b) - 1));
      hint.hidden = false;
      hint.className = "vol-hint multi";
      hint.textContent = `${selCount} ${label.toLowerCase()} together (${ranges})`;
    } else {
      hint.hidden = false;
      hint.className = "vol-hint";
      hint.textContent = "Choose one, or tick several to join them.";
    }
  }

  function assignColors() {
    if (!MR.data || !MR.style) return;
    const c = MR.data.styles[MR.style];
    MR.routes.forEach((r, i) => {
      r.color = trips.color(i, c, r);
    });
  }

  // A painted map has short tours made to show it, and the whole ways of its people.
  const guided = (r) => !r.members && ![r.entity_id || []].flat().length;

  function renderRoster() {
    if (!MR.mergedCatalog) return;
    const rosterEl = $("roster");
    const prevScroll = rosterEl.scrollTop;
    const q = fold(MR.rosterQuery);
    const filtered = MR.mergedCatalog.routes
      .filter((r) => {
        if (MR.kind === "people" && r.members) return false;
        if (MR.kind === "groups" && !r.members) return false;
        if (q && !r._names.some((n) => fold(n).includes(q))) return false;
        return true;
      })
      // Keep the principal legs in the order of the story.
      .sort((a, b) => (MR.data?.geography?.standard >= 3 && guided(b) - guided(a)) || (a.major || b.major ? Number(!!b.major) - Number(!!a.major) :
        a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    const parted = MR.data?.geography?.standard >= 3 && filtered.some(guided) && !filtered.every(guided);

    $("rosterCount").textContent = filtered.length + " of " + MR.mergedCatalog.routes.length;
    const ch = MR.data?.geography?.chart || "land";
    const isDynTl = ch === "timeline" && Boolean(MR.dynamicView);
    const activeNames = isDynTl
      ? new Set(MR.dynamicView.actor ? [MR.dynamicView.actor] : [])
      : new Set(MR.routes.map((r) => r.name));
    const emptyMsg =
      ch === "genealogy"
        ? "No matching chains or loops."
        : ch === "timeline"
          ? "No matching lifelines."
          : ch === "diagram"
            ? "No matching threads."
            : "No matching travelers or groups.";
    rosterEl.innerHTML =
      filtered
        .map((r, i) => {
          const part = parted && (!i || guided(r) !== guided(filtered[i - 1])) ? `<div class="roster-part" role="presentation">${guided(r) ? "Guided tours" : "People"}</div>` : "";
          const isAdded = activeNames.has(r.name);
          const isGroup = Array.isArray(r.members);
          const alias = q && !fold(r.name).includes(q) && r._names.find((n) => fold(n).includes(q));
          const meta = (alias ? esc(alias) + " · " : "") + (r.stops.length === 1 ? "1 pin" : r.stops.length + " stops");
          const volBadge = MR.mergedCatalog.isMulti
            ? r._books.length > 1
              ? `<span class="roster-vols">${r._books.length} ${selectionLabel().toLowerCase()}</span>`
              : `<span class="roster-bk">#${r._bookNums[0]}</span>`
            : "";
          return `${part}<div class="roster-item${isAdded ? " selected" : ""}" role="listitem">
            <button type="button" class="roster-pick" data-pick="${esc(r.name)}" title="Show ${esc(r.name)}">
              <strong>${esc(r.name)}</strong>
              ${isGroup ? `<span class="roster-badge">${r.members.length ? r.members.length + " grp" : "group"}</span>` : ""}
              ${volBadge}
              <small>${meta}</small>
            </button>
            <button type="button" class="roster-add${isAdded ? " added" : ""}" data-toggle="${esc(r.name)}" aria-label="${isAdded ? "Remove " + esc(r.name) + " from overlay" : "Overlay " + esc(r.name) + " on map"}" title="${isAdded ? "Remove from overlay" : "Overlay on map (up to 8)"}">${isAdded ? "✓" : "+"}</button>
          </div>`;
        })
        .join("") || `<div class="roster-empty">${emptyMsg}</div>`;
    rosterEl.scrollTop = prevScroll;
  }

  function renderActiveTray() {
    if (MR.isDynamicChart?.()) {
      $("activeTray").hidden = true;
      return;
    }
    const has = MR.routes.length > 0;
    $("activeTray").hidden = !has;
    $("activeCount").textContent = has ? `${MR.routes.length}/${MR.MAX_ROUTES}` : "";
    if (!has) return;
    const c = MR.data.styles[MR.style];
    $("routeChips").innerHTML = MR.routes
      .map((r, i) => {
        const col = r.color || trips.color(i, c, r);
        const canExpand = Array.isArray(r.members) && r.members.length > 0;
        const isExp = MR.expandedGroup === r.name;
        return `<div class="route-chip${i === MR.activeRoute ? " active" : ""}${r.hidden ? " muted" : ""}" style="--route:${esc(col)}">
          <span class="chip-swatch"></span>
          <button type="button" class="chip-name" data-focus-route="${i}" title="Make active route">${esc(r.name)}</button>
          ${r.isTrunk ? '<span class="chip-tag">trunk</span>' : ""}
          ${canExpand ? `<button type="button" class="chip-act${isExp ? " expanded" : ""}" data-expand="${esc(r.name)}" aria-label="${isExp ? "Collapse " + esc(r.name) + " members" : "Expand " + esc(r.name) + " into member branches"}" title="${isExp ? "Collapse group members" : "Expand group into member branches"}"><svg><use href="#branch"/></svg></button>` : ""}
          <button type="button" class="chip-act" data-mute="${i}" aria-label="${r.hidden ? "Show " + esc(r.name) : "Hide " + esc(r.name)}" title="${r.hidden ? "Show route" : "Hide route"}"><svg><use href="#eye"/></svg></button>
          <button type="button" class="chip-act" data-remove="${i}" aria-label="Remove ${esc(r.name)}" title="Remove route"><svg><use href="#cross"/></svg></button>
        </div>`;
      })
      .join("");
  }

  function expandGroup(groupName) {
    if (!MR.mergedCatalog) return;
    if (MR.expandedGroup === groupName) {
      MR.expandedGroup = null;
      const trunk = MR.mergedCatalog.routes.find((r) => r.name === groupName);
      MR.routes = trunk ? [{ ...trunk }] : [];
      refresh();
      return;
    }
    const grp = MR.mergedCatalog.routes.find((r) => r.name === groupName);
    if (!grp?.members?.length) return;
    MR.expandedGroup = groupName;
    const allMembers = grp.members
      .map((m) => MR.mergedCatalog.routes.find((r) => r.name === m))
      .filter(Boolean);
    const maxMembers = MR.MAX_ROUTES - 1;
    if (allMembers.length > maxMembers) {
      MR.showToast(`Showing ${maxMembers} of ${allMembers.length} group members (max ${MR.MAX_ROUTES} routes).`);
    }
    const memberRoutes = allMembers
      .slice(0, maxMembers)
      .map((m) => ({ ...m, isBranch: true, parentGroup: groupName }));
    MR.routes = [{ ...grp, isTrunk: true }, ...memberRoutes];
    MR.syncAll = true;
    refresh();
  }

  function setBooks(nextList, opts = {}) {
    stopPlayback();
    const isDyn = Boolean(MR.isDynamicChart?.());
    const chart = MR.data?.geography?.chart || "land";
    const keepNames = MR.routes.length ? MR.routes.map((r) => r.name) : MR.previousName ? [MR.previousName] : [];
    const prevActiveName = MR.routes[MR.activeRoute]?.name || "";
    MR.expandedGroup = null;
    // Whole-work overviews already traverse the parts. Never concatenate both.
    const selected = [...new Set((nextList || []).filter(Boolean))];
    const parts = selected.filter((b) => b.unit !== "overview");
    MR.selectedBooks = (parts.length ? parts : selected).sort(
      (a, b) => MR.cycles.indexOf(a) - MR.cycles.indexOf(b),
    );
    MR.mergedCatalog = buildMergedCatalog(MR.selectedBooks);

    if (MR.mergedCatalog) {
      const hasGroups = MR.mergedCatalog.routes.some((r) => r.members);
      const hasPeople = MR.mergedCatalog.routes.some((r) => !r.members);
      if ((MR.kind === "groups" && !hasGroups) || (MR.kind === "people" && !hasPeople)) MR.kind = "all";
      if (!keepNames.length) {
        MR.rosterQuery = "";
        if ($("rosterFilter")) $("rosterFilter").value = "";
      }
      const lookup = (name) => MR.mergedCatalog.routes.find((r) =>
        r.name === name || r._names.includes(name) || (people.get(name) && traveler(r)?.account === people.get(name).account));
      const kept = [...new Set(keepNames.map(lookup).filter(Boolean))].slice(0, MR.MAX_ROUTES);
      const fallback = MR.mergedCatalog.routes.length ? [MR.mergedCatalog.routes[0]] : [];
      MR.routes = (kept.length ? kept : fallback).map((r) => ({ ...r }));
      const nextActiveIdx = MR.routes.findIndex((r) => r.name === lookup(prevActiveName)?.name);
      MR.activeRoute = nextActiveIdx >= 0 ? nextActiveIdx : 0;
    } else {
      MR.kind = "all";
      MR.rosterQuery = "";
      if ($("rosterFilter")) $("rosterFilter").value = "";
      MR.routes = [];
      MR.activeRoute = 0;
    }

    const hideNonTimelineDyn = chart === "genealogy" || chart === "diagram";
    $("picker").hidden = hideNonTimelineDyn || !MR.mergedCatalog;
    $("record").hidden = isDyn || !MR.routes.length;
    $("warning").hidden = hideNonTimelineDyn || !!MR.mergedCatalog;
    $("limits").innerHTML = MR.selectedBooks
      .filter((b) => b.limits)
      .map((b) => "<h4>" + esc(b.title) + "</h4><p>" + esc(b.limits) + "</p>")
      .join("");
    if (MR.mergedCatalog) {
      $("types").hidden =
        !MR.mergedCatalog.routes.some((r) => r.members) || !MR.mergedCatalog.routes.some((r) => !r.members);
    }

    const boardBooks = MR.hasBoardBooks();
    // A painted timeline keeps its place: a volume only dims the others there, and tours stay on the line.
    if (((chart === "timeline" && !MR.hasPaintedLine()) || boardBooks) && MR.dynamicView && !opts.fromPreset) {
      const nextBooks =
        MR.selectedBooks.length > 0 && MR.selectedBooks[0]?.unit !== "overview"
          ? MR.selectedBooks.map((b) => b.title)
          : [];
      MR.dynamicView.activeBooks = nextBooks;
      if (boardBooks) MR.dynamicView.focusId = null;
      else MR.dynamicView.domain = null;
      MR.lastGeom = null;
      MR.lastGeomKey = "";
      MR.plateKey = "";
      MR.sharpBox = null;
      MR.lastLabelKey = "";
      MR.syncDynamicUrlHash?.();
    }

    renderBooks();
    if (chart === "timeline" && MR.displayOpts.focusActiveBooks !== false) {
      MR.plateKey = "";
      MR.sharpBox = null;
    }
    if (opts.fromPreset) {
      renderRoster();
      renderActiveTray();
      MR.renderDisplayMenu?.();
      return;
    }
    refresh(opts);
  }

  function setBook(next, opts) {
    setBooks(next ? [next] : [], opts);
  }

  function renderFollow() {
    const primary = MR.routes[MR.activeRoute] || MR.routes[0];
    if (!primary || !MR.data) {
      $("follow").hidden = true;
      return;
    }
    const person = traveler(primary);
    const allMatches = appearances(primary.name, person);
    renderDockAlso(primary);
    $("follow").hidden = allMatches.length < 2;
    if (allMatches.length < 2) {
      $("follow").innerHTML = "";
      return;
    }
    const groups = new Map();
    const multiMap = new Set(allMatches.map((m) => m.mapItem.id)).size > 1;
    const multiSeries = new Set(allMatches.map((m) => m.book.series)).size > 1;
    for (const m of allMatches) {
      const heading = multiMap
        ? MR.shortMapLabel(m.mapItem) +
          (multiSeries && new Set(m.mapItem.books.map((b) => b.series)).size > 1 ? " · " + m.book.series : "")
        : m.book.series;
      if (!groups.has(heading)) groups.set(heading, []);
      groups.get(heading).push(m);
    }
    const showHeads = groups.size > 1;
    const selSet = new Set(MR.selectedBooks);
    let body = "";
    for (const [heading, list] of groups) {
      if (showHeads) body += `<div class="follow-series">${esc(heading)}</div>`;
      body += list
        .map(
          (m) =>
            `<button type="button" data-map-id="${esc(m.mapItem.id)}" data-book-idx="${m.bookIdx}" aria-pressed="${m.mapItem.id === MR.data.id && selSet.has(m.book)}">${esc(m.book.title)}${m.name !== primary.name ? " · " + esc(m.name) : ""}</button>`,
        )
        .join("");
    }
    $("follow").innerHTML = `<details><summary>Follow ${esc(primary.name)} across ${allMatches.length} appearances</summary>${body}</details>`;
  }

  // The person's other sheets stay in reach while the journey plays.
  function renderDockAlso(route) {
    const rows = MR.usesJourneyOverlay?.() && route
      ? MR.crossSheetActionsForCallout?.({ kind: "stop", visibleRoutes: [route] }) || [] : [];
    $("dockAlso").innerHTML = rows.length ? `<span>Also on</span>${rows.join("")}` : "";
    $("dockAlso").hidden = !rows.length;
  }

  // Open the journeys an address names. Without a volume, take every volume
  // that has the first of them.
  function openJourneys(books, { journey, at, overlays, ov, set } = {}) {
    const wanted = String(journey || "").split(",").filter(Boolean);
    const chosen = books.length ? books : MR.data.books.filter((b) => b.unit !== "overview" && MR.routeFor(b.routes, wanted[0]));
    MR.routes = [];
    MR.previousName = "";
    const keepLayers = Boolean(overlays || ov || set);
    setBooks(chosen, { keepLayers });
    const found = wanted.map((slug) => MR.routeFor(MR.mergedCatalog?.routes || [], slug)).filter(Boolean).slice(0, MR.MAX_ROUTES);
    if (!found.length) return;
    MR.routes = [...new Set(found)].map((r) => ({ ...r }));
    MR.activeRoute = 0;
    refresh({ keepLayers });
    const stop = MR.stopFrom(MR.routes[0], at);
    if (stop >= 0) showStop(stop, true);
  }

  function refresh({ keepLayers } = {}) {
    stopPlayback();
    if (MR.syncJourneyLayers?.(MR.data, MR.routes, keepLayers)) {
      MR.renderPrimaryOverlayBar?.();
      MR.clearPlateCache?.();
      MR.sharpBox = null;
    }
    MR.current = -1;
    if (MR.activeRoute >= MR.routes.length) MR.activeRoute = 0;
    MR.lastJourneyKey = "";
    if (MR.routes[0]) MR.previousName = MR.routes[0].name;
    assignColors();
    for (const b of $("types").children) b.setAttribute("aria-pressed", String(b.dataset.kind === MR.kind));
    MR.activeRegion = "";
    MR.syncRegionsButton();
    MR.renderRegionsMenu();
    const isDyn = Boolean(MR.isDynamicChart?.());
    renderRoster();
    renderActiveTray();
    renderFollow();
    $("record").hidden = isDyn || !MR.routes.length;
    renderNotes();
    MR.renderDisplayMenu();
    MR.syncInspectorBadges?.();
    progress();
    if (isDyn) {
      MR.renderDynamicUI?.();
      MR.frame = world;
    } else {
      MR.frame = MR.routes.length ? trips.bounds(MR.data, MR.routes) : world;
    }
    MR.openFrame = null;
    MR.fit(MR.frame, true);
    MR.forceCommit = true;
  }

  function renderNotes() {
    if (!MR.data || !MR.style) return;
    const c = MR.data.styles[MR.style];
    const names = trips.keys(MR.routes);
    const multi = MR.routes.length > 1;
    const catalogRoutes = MR.mergedCatalog?.routes || [];
    const g = MR.data.geography;
    const marks = new Map((g.events || g.nodes || []).map((entry) => [entry.name, entry]));
    const tour = g.chart === "timeline" || g.chart === "genealogy";
    function coverage(seg) {
      if (!seg) return "";
      const body = [];
      if (seg.limits) body.push(`<p>${esc(seg.limits)}</p>`);
      if (tour) {
        const stops = [...new Set(seg.stopEntries.map((s) => s.name))].map((s) => marks.get(s)).filter(Boolean);
        const other = stops.filter((e) => e.books?.length && !e.books.includes(seg.book.title));
        if (other.length) {
          body.push(`<p>Also visits events indexed elsewhere on this sheet · ${esc(other.map((e) => e.name).join(" · "))}</p>`);
        }
        for (const stop of stops) {
          if (stop.locator || stop.refs?.length) {
            body.push(`<h4>${esc(stop.name)}</h4>${claimLinks(stop)}`);
          }
        }
      }
      if (seg.refs.length) {
        if (tour) body.push("<h4>Tour references</h4>");
        body.push(seg.refs.map((idx) => link(seg.sources[idx], idx)).join(""));
      } else if (tour) {
        body.push("<p>No separate citation for this sequence. See Atlas notes for the sheet bibliography.</p>");
      }
      return body.length ? `<details><summary>Sources &amp; coverage</summary>${body.join("")}</details>` : "";
    }
    function description(route) {
      const length = route.stops.length;
      if (tour) return length === 1 ? "One selection" : length + " stops in tour order";
      if (length === 1) return "One documented location";
      const breaks = route.stops.filter((_, i) => trips.breakBefore(MR.data, route, i)).length;
      const legs = length - 1 - breaks;
      return length + " stops · " + legs + (legs === 1 ? " leg" : " legs") +
        (breaks ? " · " + breaks + (breaks === 1 ? " break" : " breaks") : "");
    }

    $("legend").innerHTML = MR.routes
      .map((r, i) => {
        const col = r.color || trips.color(i, c, r);
        return `<button type="button" class="legend-item${i === MR.activeRoute ? " active" : ""}${r.hidden ? " muted" : ""}" data-legend="${i}" style="--route:${esc(col)}" aria-label="${esc(r.name)}${r.hidden ? " (hidden)" : ""}">${esc(r.name)}</button>`;
      })
      .join("");

    const renderStopBtn = (routeIdx, stopName, globalIdx, continued = false) => {
      const approx = trips.estimated(MR.data, stopName) || trips.uncertainVisit(MR.routes[routeIdx], globalIdx);
      const badgeText = multi ? trips.letter(names.indexOf(stopName)) : String(globalIdx + 1);
      const isSel = MR.activeRoute === routeIdx && MR.current === globalIdx && !continued;
      const interruption = !continued && trips.breakBefore(MR.data, MR.routes[routeIdx], globalIdx);
      return `<button type="button" data-route="${routeIdx}" data-index="${globalIdx}"${continued ? ' data-cont="1"' : ""} class="${isSel ? "selected" : ""}">
        <b class="${approx ? "approx" : ""}">${badgeText}</b><span>${esc(pause(interruption))}${esc(stopName)}</span>${continued ? '<em class="cont-tag">cont.</em>' : ""}${approx ? "<small>est.</small>" : ""}</button>`;
    };

    $("record").innerHTML = MR.routes
      .map((r, i) => {
        const col = r.color || trips.color(i, c, r);
        const isGroup = Array.isArray(r.members);
        const membersHtml = r.members?.length
          ? `<div class="members">${r.members.map((n) => (catalogRoutes.some((t) => t.name === n) ? `<button type="button" data-member="${esc(n)}" title="Overlay ${esc(n)}">${esc(n)}</button>` : esc(n))).join("")}</div>`
          : "";
        const segs = r._segments || [];

        if (segs.length > 1) {
          const segHtml = segs
            .map((seg) => {
              const segStops = seg.stopEntries
                .map((st) => renderStopBtn(i, st.name, st.globalIdx, st.continued))
                .join("");
              return `<div class="book-seg">
                <div class="book-seg-head">
                  <span class="book-seg-num">${seg.bookNum}</span>
                  <h4>${esc(seg.book.title)}${seg.name === r.name ? "" : " · " + esc(seg.name)}</h4>
                  ${seg.time ? `<span class="book-seg-time">${esc(seg.time)}</span>` : ""}
                </div>
                ${seg.aliases ? `<p class="muted-meta">Also known as ${esc(seg.aliases.join(", "))}</p>` : ""}
                ${seg.note ? `<p>${esc(seg.note)}</p>` : ""}
                <div class="stops">${segStops}</div>
                ${coverage(seg)}
              </div>`;
            })
            .join("");

          return `<article class="entry" style="--route:${esc(col)};--route-number:${esc(trips.onDisc(col))};--route-deep:${esc(trips.deepened(col))}">
            <div class="entry-head">
              <span class="line"></span>
              <h3>${esc(r.name)}</h3>
              ${isGroup && !r.members.length ? '<span class="roster-badge">group</span>' : ""}
              <span class="entry-vols">${segs.length} ${selectionLabel().toLowerCase()}</span>
            </div>
            ${membersHtml}
            <p class="muted-meta">${description(r)} across ${segs.length} ${selectionLabel().toLowerCase()}</p>
            ${segHtml}
          </article>`;
        }

        const seg = segs[0];
        const stops = r.stops.map((s, j) => renderStopBtn(i, s, j, false)).join("");
        const singleBookTag =
          MR.mergedCatalog?.isMulti && seg
            ? `<div class="entry-book-tag"><span>#${seg.bookNum} · ${esc(seg.book.title)}</span></div>`
            : "";

        return `<article class="entry" style="--route:${esc(col)};--route-number:${esc(trips.onDisc(col))};--route-deep:${esc(trips.deepened(col))}">
          <div class="entry-head"><span class="line"></span><h3>${esc(r.name)}</h3>${isGroup && !r.members.length ? '<span class="roster-badge">group</span>' : ""}</div>
          ${singleBookTag}
          ${seg?.aliases ? `<p class="muted-meta">Also known as ${esc(seg.aliases.join(", "))}</p>` : ""}
          ${membersHtml}
          ${r.time ? `<p class="time-note">${esc(r.time)}</p>` : ""}
          ${r.note ? `<p>${esc(r.note)}</p>` : ""}
          <p class="muted-meta">${description(r)}</p>
          <div class="stops">${stops}</div>
          ${coverage(seg)}
        </article>`;
      })
      .join("");
  }

  function progress() {
    if (MR.isDynamicChart?.()) {
      $("dock").hidden = true;
      return;
    }
    const route = MR.routes[MR.activeRoute];
    const hasRoutes = MR.routes.length > 0;
    const multiStop = route && route.stops.length > 1;
    MR.renderVisit?.(route);
    $("openStop").hidden = MR.current < 0;
    $("dock").hidden = !hasRoutes;
    $("progress").hidden = !multiStop;
    $("syncAll").hidden = MR.routes.length < 2;
    $("syncAll").setAttribute("aria-pressed", String(MR.syncAll));
    $("followCam").setAttribute("aria-pressed", String(MR.followCam));
    $("whole").setAttribute("aria-pressed", String(MR.current < 0));
    if (!route) return;
    $("step").max = route.stops.length;
    // A tour ends at its last stop. "Full route" shows it whole, and from there it begins again.
    const last = MR.current === route.stops.length - 1;
    if (last && $("next").matches?.(":focus")) $("prev").focus?.({ preventScroll: true });
    $("next").disabled = last;
    $("step").value = MR.current < 0 ? route.stops.length : MR.current + 1;
    $("currentStop").textContent =
      MR.current < 0
        ? (MR.routes.length > 1 ? route.name + " · " : "") + "All " + route.stops.length + " stops"
        : (MR.routes.length > 1 ? route.name + " · " : "") + "Stop " + (MR.current + 1) + " of " + route.stops.length;
    if (MR.current < 0) {
      $("place").textContent = route._isMultiBook ? `${route._books.length} ${selectionLabel().toLowerCase()} · Full route` : "Full route";
    } else {
      const stopBook = MR.mergedCatalog?.isMulti ? route._stopBooks?.[MR.current] : null;
      const interruption = trips.breakBefore(MR.data, route, MR.current);
      const place = pause(interruption) + route.stops[MR.current];
      if (stopBook) {
        $("place").innerHTML = `${esc(place)} <span class="place-book">· ${esc(stopBook.title)}</span>`;
      } else {
        $("place").textContent = place;
      }
    }
    for (const el of $("record").querySelectorAll(".selected")) el.classList.remove("selected");
    const targetBtn =
      $("record").querySelector(`[data-route="${MR.activeRoute}"][data-index="${MR.current}"]:not([data-cont])`) ||
      $("record").querySelector(`[data-route="${MR.activeRoute}"][data-index="${MR.current}"]`);
    targetBtn?.classList.add("selected");
  }

  function showStop(index, panCamera = MR.followCam) {
    const route = MR.routes[MR.activeRoute];
    if (!route) return;
    if (index < 0 || index >= route.stops.length) {
      MR.current = -1;
      progress();
      if (panCamera) MR.fit(MR.frame, true);
      else MR.schedule(true);
    } else {
      const interrupted = trips.breakBefore(MR.data, route, index);
      const reverseBreak = MR.current > index && trips.breakBefore(MR.data, route, MR.current);
      MR.current = index;
      // A visit may open a passage above the controls. Fit after it has its final height.
      progress();
      if (!MR.playTimer) MR.a11y?.stop(route.stops[index], route, index);
      if (panCamera && index === 0 && route.layer_ids?.length) {
        MR.fit(MR.frame, false);
      } else if (panCamera) {
        const pt = trips.position(MR.data, route.stops[index]);
        if (index === 0 || interrupted || reverseBreak || ["timeline", "genealogy"].includes(MR.data.geography.chart)) {
          MR.fit(MR.clampBoxToWorldAndPanel(MR.roomyBox([pt[0] - 95, pt[1] - 64, 190, 128], pt), pt), !interrupted && !reverseBreak);
        } else {
          const seg = { name: route._stopNames?.[index] || route.name, stops: route.stops.slice(index - 1, index + 1) };
          MR.fit(MR.clampBoxToWorldAndPanel(MR.roomyBox(MR.readableBox(trips.bounds(MR.data, [seg]), pt), pt), pt), true);
        }
      } else {
        MR.schedule(true);
      }
    }
    MR.forceCommit = true;
  }

  function stopPlayback() {
    if (MR.playTimer) {
      clearInterval(MR.playTimer);
      MR.playTimer = 0;
      $("playBtn").innerHTML = '<svg><use href="#play"/></svg>';
      $("playBtn").setAttribute("aria-label", "Play journey");
    }
  }

  function openCallout(badge) {
    const name = badge.name;
    MR.a11y?.stop(name);
    const matchNames = new Set([name, ...(badge.absorbedAreas || [])]);
    const c = MR.data.styles[MR.style];
    const mainLen = Math.max(1, (MR.routes[MR.activeRoute]?.stops.length || 1) - 1);
    const visibleRoutes = [];
    const seenRoute = new Set();
    const list = MR.routes
      .flatMap((r, i) => {
        if (r.hidden) return [];
        let maxStopIdx = r.stops.length - 1;
        if (MR.current >= 0) {
          if (MR.syncAll) {
            const frac = MR.current / mainLen;
            maxStopIdx = Math.min(r.stops.length - 1, Math.max(0, Math.round(frac * (r.stops.length - 1))));
          } else if (i === MR.activeRoute) {
            maxStopIdx = MR.current;
          }
        }
        return r.stops.map((stop, j) => {
          if (j > maxStopIdx || !matchNames.has(stop)) return "";
          if (!seenRoute.has(r)) {
            seenRoute.add(r);
            visibleRoutes.push(r);
          }
          const col = r.color || trips.color(i, c, r);
          const extra = (stop !== name ? ` (${stop})` : "") + (trips.breakBefore(MR.data, r, j) ? " · ‖ Break" : "");
          const bkNote = MR.mergedCatalog?.isMulti && r._stopBooks?.[j] ? ` · ${r._stopBooks[j].title}` : "";
          return `<button type="button" data-route="${i}" data-index="${j}" style="--route:${esc(col)}"><span class="vdot"></span><span>${esc(r.name)} · Stop ${j + 1}${esc(extra)}${esc(bkNote)}</span></button>`;
        });
      })
      .join("");
    const xrefBtns = MR.crossSheetActionsForCallout?.({ kind: "stop", badge, visibleRoutes }) || [];
    const actionsHtml = alsoBlock(xrefBtns);
    const areaSuffix = badge.absorbedAreas?.length ? " · within " + badge.absorbedAreas.join(", ") : "";
    $("visitName").textContent = name + areaSuffix + (trips.estimated(MR.data, name) ? " · est." : "");
    const everything = MR.happenings?.(name).reduce((n, v) => n + v.lines.length, 0);
    $("visits").innerHTML = (list || "<p class='muted-meta'>No visible visits at current step.</p>") +
      (everything ? `<button type="button" class="more-here" data-place="${esc(name)}">All that happens here (${everything}) →</button>` : "") + actionsHtml;
    setPlace("");
    placeCallout(badge.x, badge.y);
    $("visits").scrollTop = 0;
    syncCalloutScroll();
  }

  const alsoBlock = (rows) => rows.length ? `<div class="also-on"><h3>Also on</h3>${rows.join("")}</div>` : "";

  // Only an open place card has an address of its own.
  function setPlace(name) {
    const open = MR.activePlace;
    MR.activePlace = name;
    if (name || open)
      MR.updateUrlHash(MR.data.id, { replace: true, params: name ? { place: MR.slug(name) } : null });
  }

  function openPlace(name, { move = true, focus = false } = {}) {
    const p = MR.data.places;
    const about = p.about?.[name] || {}, told = about.stop && MR.findVisit(MR.data, about.stop);
    // A painted caption opens the stop that tells its scene, or the place that it speaks of.
    if (told) return !!(location.hash = MR.formatHashRoute(MR.data.id, { visit: about.stop }));
    if (about.place && about.place !== name) return openPlace(about.place, { move, focus });
    // The name on a painting stands beside what it names, so the view and the card go by the name.
    const painted = MR.data.geography?.standard >= 3, title = p.titles?.[name];
    const pt = (painted ? [p.titles, p.settlements, p.estimates, p.details] : [p.settlements, p.estimates, p.details, p.titles]).find((group) => group && Object.hasOwn(group, name))?.[name].slice(0, 2);
    if (!pt) return false;
    if (window.innerWidth <= 720) setDrawerCollapsed(true);
    if (move) {
      const [w, h] = painted ? [660, 440] : [340, 232], frame = (k) => MR.fit(MR.clampBoxToWorldAndPanel([pt[0] - (w * k) / 2, pt[1] - (h * k) / 2, w * k, h * k], pt), false);
      frame(1);
      // A name that is drawn only from close by is opened close enough to be read. One that waits for 12 or more is never drawn, because the picture names the place.
      const from = painted && !title && p.settlements?.[name]?.[5], need = from < 12 ? from * MR.fitted * 1.15 : 0;
      if (MR.scale < need) frame(MR.scale / need);
    }
    MR.a11y?.announce?.(name);
    $("visitName").textContent = name + (trips.estimated(MR.data, name) ? " · est." : "");
    $("visits").innerHTML = MR.placeCard(name);
    setPlace(name);
    placeCallout(pt[0], pt[1], painted ? Math.max(70, title ? Math.min(name.length, title[6] || 99) * title[3] * 0.34 : 0) : 0);
    $("visits").scrollTop = 0;
    syncCalloutScroll();
    if (focus) $("hideVisit").focus({ preventScroll: true });
    return true;
  }

  function hasCalloutOverflowBelow(visitsEl) {
    if (!visitsEl) return false;
    const ch = visitsEl.clientHeight || 0;
    const sh = visitsEl.scrollHeight || 0;
    if (ch <= 0 || sh <= ch + 2) return false;
    return (visitsEl.scrollTop || 0) + ch < sh - 2;
  }

  function syncCalloutScroll() {
    const el = $("callout");
    if (!el) return false;
    const more = !el.hidden && hasCalloutOverflowBelow($("visits"));
    el.classList?.toggle("has-scroll-more", more);
    return more;
  }

  // Compute safe vertical bounds for floating #callout so it scrolls internally instead of
  // clipping past the bottom edge or colliding with #dock, #dynamicBar, or #drawerToggle.
  function calloutVerticalBounds(el) {
    const barEl = !$("dock")?.hidden ? $("dock") : !$("dynamicBar")?.hidden ? $("dynamicBar") : null;
    const toggle = $("drawerToggle");
    const bottomToggle = toggle && !toggle.hidden && (toggle.offsetTop || 0) > MR.viewH / 2 ? (toggle.offsetHeight || 38) + 22 : 0;
    const bottomReserve = Math.max(barEl ? (barEl.offsetHeight || 56) + 22 : 12, bottomToggle, window.innerWidth > 720 ? 58 : 12);
    const maxHeight = Math.max(140, Math.floor(MR.viewH - bottomReserve - 24));
    if (window.innerWidth > 720) el.style.maxHeight = maxHeight + "px";
    else el.style.maxHeight = "";
    return { bottomReserve, maxHeight };
  }

  // room is how far the thing itself reaches to either side, which the card leaves free.
  function placeCallout(x, y, room = 0) {
    const el = $("callout");
    el.hidden = false;
    const { bottomReserve } = calloutVerticalBounds(el);
    const sx = MR.x + x * MR.scale;
    const sy = MR.y + y * MR.scale;
    const cw = el.offsetWidth || 260;
    const ch = el.offsetHeight || 150;
    const minLeft = MR.drawerInsetLeft() + 12;
    const maxLeft = Math.max(minLeft, MR.viewW - cw - 12);
    const off = room * MR.scale + 16, right = sx + off, left = sx - off - cw;
    const placedLeft = clamp(room && right > maxLeft && left >= minLeft ? left : right, minLeft, maxLeft);
    const toggle = $("drawerToggle");
    const topToggle =
      window.innerWidth > 720 && toggle && !toggle.hidden && (toggle.offsetTop || 0) < 60 && placedLeft < (toggle.offsetLeft || 12) + (toggle.offsetWidth || 110) + 12
        ? (toggle.offsetTop || 12) + (toggle.offsetHeight || 38) + 10
        : 12;
    const maxTop = Math.max(topToggle, MR.viewH - ch - bottomReserve);
    el.style.left = placedLeft + "px";
    el.style.top = clamp(sy - 24, topToggle, maxTop) + "px";
    liftAbove(el, sy);
    syncCalloutScroll();
  }

  // On a phone a card is a sheet along the bottom edge. Move the picture up
  // when the thing it describes would lie under it.
  function liftAbove(el, y) {
    if (window.innerWidth > 720 || !(y > el.offsetTop - 36)) return;
    MR.y -= y - Math.max(90, el.offsetTop / 2);
    MR.schedule(true);
  }

  // The keyboard's way to the card that a tap on a numbered stop opens.
  function openCurrentStop() {
    const name = MR.routes[MR.activeRoute]?.stops[MR.current];
    if (!name) return false;
    const [x, y] = trips.position(MR.data, name);
    openCallout({ name, x, y });
    $("hideVisit").focus({ preventScroll: true });
    return true;
  }

  let indexTrigger = null;

  function setDrawerCollapsed(collapsed) {
    MR.dom.drawer.classList.toggle("collapsed", collapsed);
    MR.dom.drawer.inert = collapsed;
    $("drawerToggle").hidden = !collapsed;
    if (collapsed) setDrawerFull(false);
  }

  // A painted sheet opens on its picture, and the panel waits behind Contents. Once somebody has
  // opened or folded the panel, it stays that way from sheet to sheet.
  function settlePanel(world) {
    if (window.innerWidth <= 720) setDrawerCollapsed(true);
    else if (MR.panelOpen === undefined) setDrawerCollapsed(world.geography?.standard >= 3);
  }

  function setDrawerFull(full) {
    MR.dom.drawer.classList.toggle("full", full);
    $("drawerSize").setAttribute?.("aria-pressed", String(full));
  }

  function renderDiagramIndex({ keepDrawer = false } = {}) {
    indexTrigger = null;
    const g = MR.data.geography;
    const timeline = g.chart === "timeline";
    const diagram = g.chart === "diagram";
    let diagHits = null;
    if (diagram) {
      const geom = MR.getCurrentGeom ? MR.getCurrentGeom() : MR.map.prepareWorld(MR.data, "diagram", { maxLod: 0 });
      if (typeof AtlasDiagram !== "undefined" && !geom.hits?.length) {
        const c = MR.data.styles?.[MR.style] || Object.values(MR.data.styles || {})[0];
        if (c) AtlasDiagram.buildScene(c, g, geom, MR.data, { dynamicView: MR.dynamicView, displayOpts: MR.displayOpts });
      }
      diagHits = geom.hits || null;
    }
    const entries = timeline ? g.events : g.chart === "genealogy" ? g.nodes : diagHits;
    const index = $("diagramIndex");
    index.hidden = !entries?.length;
    // Keep the volume picker in reach on phones when the board has a long index.
    if (!keepDrawer) index.open = !index.hidden && !MR.hasBoardBooks() && (window.innerWidth <= 720 || (diagram && !(MR.data.books || []).length) || timeline || g.chart === "genealogy");
    $("indexItems").replaceChildren();
    const input = $("indexFilter");
    input.oninput = null;
    input.value = "";
    const modes = $("indexModes");
    modes.replaceChildren();
    modes.hidden = true;
    $("indexGuide").open = false;
    const guide = timeline && g.chronology;
    $("indexGuide").hidden = $("sheetChronology").hidden = !guide;
    const durations = guide && (g.spans || []).filter(s => s.duration);
    const explanation = guide ? [
      `<h4>${esc(g.calendar || "Chronology")}</h4><p>${esc(guide.basis)}</p>`,
      guide.travel ? `<h4>Following the jumps</h4><p>${esc(guide.travel)}</p>` : "",
      `<h4>Where the order is uncertain</h4><p>${esc(guide.uncertainty)}</p>`,
      durations.length ? `<h4>How long the intervals last</h4>${durations.map(s =>
        `<p><strong>${esc(s.label)}</strong><br>${esc(s.duration)}${s.locator ? ` <small>(${esc(s.locator)})</small>` : ""}</p>`).join("")}` : "",
      claimLinks(guide, "Chronology sources"),
    ].join("") : "";
    $("indexChronology").innerHTML = $("sheetChronology").innerHTML = explanation;
    if (index.hidden) return;

    $("indexTitle").textContent =
      (timeline ? "Event index" : diagram ? "Plate elements" : "People & entities") + " · " + entries.length;
    input.placeholder = timeline
      ? "Find an event, date or passage…"
      : diagram
        ? "Filter plate elements…"
        : "Find a name, alias or date…";
    const narrative = timeline && g.warp?.mode === "narrative";
    const byId = new Map(entries.map((e) => [e.id, e]));
    const displayRow = (attr, name, meta, extra) => ({
      text: fold([name, meta, ...extra].join(" ")),
      html: `<button type="button" ${attr}>${esc(name)}${meta ? "<small>" + esc(meta) + "</small>" : ""}</button>`,
    });
    const events = diagram
      ? entries.map((it) => {
          const meta = [it.subtitle, ...(it.badges || []).slice(0, 2)].filter(Boolean).join(" · ");
          return {
            entry: it,
            ...displayRow(`data-diag-item="${esc(it.id)}"`, it.title || it.id, meta, [it.note, ...(it.badges || [])]),
          };
        })
      : entries.map((entry) => {
          const meta = [entry.date || entry.dates, entry.locator || entry.epithet, confidence(entry)].filter(Boolean).join(" · ");
          const attr = timeline ? "data-diag-event" : "data-diag-node";
          return {
            entry,
            ...displayRow(`${attr}="${esc(entry.id)}"`, entry.name, meta, [
              ...(timeline ? entry.books || [] : AtlasGenealogy.otherNames(entry)),
              timeline ? MR.eventEraLabel(entry) : entry.era, entry.note, entry.altDate,
            ]),
          };
        });
    // Use the projected reading and story axes. A dual-clock sheet does not
    // establish a single chronology across its two frames of reference.
    if (narrative) events.sort((a, b) => b.entry.at[1] - a.entry.at[1]);
    const views = [[narrative ? "Story order" : "Events", events]];
    if (narrative) views.push(["Reading order", [...events].sort((a, b) => a.entry.at[0] - b.entry.at[0])]);
    if (timeline && g.links?.length) {
      const links = g.links.map((l, i) => {
        const from = byId.get(l.from);
        const to = byId.get(l.to);
        const label = [from.name, to.name].join(" → ");
        const meta = [linkLabel(l), l.label, confidence(l)].filter(Boolean).join(" · ");
        return displayRow(`data-diag-link="${i}"`, label, meta,
          [from.date, to.date, l.kind, l.locator, l.method, l.note]);
      });
      views.push(["Links", links]);
    }
    let rows = events;
    function filterIndex() {
      const q = fold(input.value);
      const list = $("indexItems");
      list.innerHTML = rows.filter((r) => r.text.includes(q)).map((r) => r.html).join("") ||
        '<div class="roster-empty">No matches in this list.</div>';
      list.scrollTop = 0;
    }
    if (views.length > 1) {
      modes.hidden = false;
      for (const [label, list] of views) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = label;
        btn.setAttribute("aria-pressed", String(rows === list));
        btn.onclick = () => {
          rows = list;
          for (const b of modes.children) b.setAttribute("aria-pressed", String(b === btn));
          filterIndex();
        };
        modes.append(btn);
      }
    }
    input.oninput = filterIndex;
    filterIndex();
    MR.syncInspectorBadges?.();
  }

  function confidence(item) {
    return item.certainty && item.certainty !== "canonical" ? item.certainty : "";
  }

  function linkLabel(item) {
    return (typeof AtlasTimeline !== "undefined" && AtlasTimeline.LINK_META[item.kind]?.label) || item.kind;
  }

  function focusIndexItem(e) {
    const btn = e.target.closest("[data-diag-node], [data-diag-event], [data-diag-link], [data-diag-item], [data-diag-edge], [data-diag-union]");
    if (!btn) return false;
    if ($("indexItems").contains(btn)) indexTrigger = btn;
    // Request the same trace as a tap only for a user activation.
    // Restoring a saved link must preserve the link's view.
    return focusDiagramEntry(btn.dataset, true);
  }

  // One synchronous commit for a tap, an index entry, a companion or a
  // prepared deep link. Nested view changes must never write an intermediate
  // address. An explicit selection also supersedes a pending load.
  function commitReading(choose, { fromHash = false, replace = false, params, beforeCommit, returnTo } = {}) {
    if (MR._syncingHash) return choose();
    ++MR.navToken;
    const previousView = MR.dynamicViewKey?.();
    MR._syncingHash = true;
    try {
      if (choose() === false) return false;
    } finally {
      MR._syncingHash = false;
    }
    // Only a successful destination may dismiss the source dialog and save
    // its return address. Distinct cards can point at the exact same mark.
    beforeCommit?.();
    if (!fromHash) {
      if (returnTo) MR.pushNavReturn(returnTo);
      const state = returnTo ? { sheetFrom: returnTo.hash } : null;
      const ovParam = MR.serializeOverlayParam?.(MR.data);
      const splitParam = MR.splitActive && MR.splitSheetId ? MR.splitSheetId : "";
      if (params) {
        const merged = { ...params };
        if (ovParam && merged.overlays === undefined) merged.overlays = ovParam;
        if (splitParam && merged.with === undefined) merged.with = splitParam;
        MR.updateUrlHash?.(MR.data.id, { replace, params: merged, force: !!beforeCommit, state });
      } else if (MR.isDynamicChart?.()) {
        MR.syncDynamicUrlHash?.({ replace, preserveView: previousView === MR.dynamicViewKey?.() });
      } else {
        const nextParams = {};
        if (ovParam) nextParams.overlays = ovParam;
        if (splitParam) nextParams.with = splitParam;
        MR.updateUrlHash?.(MR.data.id, {
          replace,
          params: Object.keys(nextParams).length ? nextParams : null,
          force: !!beforeCommit,
          state,
        });
      }
    }
    return true;
  }

  function focusDiagramEntry(target, trace = false, keepCamera = false) {
    return commitReading(() => focusMark(target, trace, keepCamera));
  }

  function focusMark({ diagNode, diagEvent, diagLink, diagItem, diagEdge, diagUnion, visitId }, trace, keepCamera) {
    if (diagEdge !== undefined || diagUnion !== undefined) {
      const geom = MR.getCurrentGeom();
      const line = diagEdge !== undefined ? geom.edges?.find((e) => e._idx === Number(diagEdge)) : geom.unions?.find((u) => u._idx === Number(diagUnion));
      if (!line) return false;
      const hit = diagEdge !== undefined ? { kind: "gedge", edge: line, geom } : { kind: "gunion", union: line, geom };
      MR.selectedDiagHit = hit;
      openDiagramCallout(hit);
      MR.drawHover?.();
      MR.onPrimarySelectChange?.(hit);
      $("hideVisit").focus({ preventScroll: true });
      return true;
    }
    const chart = MR.data.geography.chart;
    const readGeom = () => {
      const g = MR.getCurrentGeom ? MR.getCurrentGeom() : MR.map.prepareWorld(MR.data, chart, { maxLod: 0 });
      if (chart === "diagram" && typeof AtlasDiagram !== "undefined" && !g.hitById?.size) {
        const c = MR.data.styles?.[MR.style] || Object.values(MR.data.styles || {})[0];
        if (c) AtlasDiagram.buildScene(c, MR.data.geography, g, MR.data, { dynamicView: MR.dynamicView, displayOpts: MR.displayOpts });
      }
      return g;
    };
    let geom = readGeom();
    let node = geom.nodeById?.get(diagNode);
    let event = geom.eventById?.get(diagEvent);
    let relation = geom.links?.find((l) => l._idx === Number(diagLink));
    let item = geom.hitById?.get(diagItem);
    // If an indexed or searched target is hidden by an active dynamic filter/cone/panel, widen cleanly.
    if (!node && !event && !relation && !item && MR.isDynamicChart?.() && MR.dynamicViewKey?.()) {
      if (chart === "genealogy") {
        MR.updateDynamicView?.({ mode: "atlas", panelId: null, focusId: null, eraIndex: null }, { tier: 1, refit: false });
      } else if (chart === "timeline") {
        MR.setBooks?.([], { fromPreset: true });
        MR.updateDynamicView?.({ activeBooks: [], domain: null, actor: null, trackIds: null, phaseId: null, loopId: null }, { tier: 1, refit: false });
      } else if (chart === "diagram") {
        MR.updateDynamicView?.({ mode: null, lens: null, focusId: null, filterIds: null, step: null }, { tier: 1, refit: false, skipIndexRefresh: true });
      }
      geom = readGeom();
      node = geom.nodeById?.get(diagNode);
      event = geom.eventById?.get(diagEvent);
      relation = geom.links?.find((l) => l._idx === Number(diagLink));
      item = geom.hitById?.get(diagItem);
    }
    if (!node && !event && !relation && !item) return false;
    const hit = node
      ? { kind: "gnode", node, geom }
      : event
        ? { kind: "tevent", event, geom }
        : relation
          ? { kind: "tlink", link: relation, geom }
          : { kind: "ditem", item, geom };
    if (visitId) {
      hit.visitId = visitId;
      hit.lit = MR.data.books.some((bk) => bk.routes.some((r) => r.visits?.some((v) => v.id === visitId) && [r.name, visitId].some((n) => MR.data.geography.owners?.includes(n))));
    }
    const tracesSelection = geom.sceneMeta?.geometry?.kind === "scene-index" ||
      ["testimony", "score", "matrix", "board"].includes(MR.data.geography.archetype);
    if (trace && tracesSelection && item?.meta?.clickPatch) MR.handleDynamicHit?.(hit);
    const [a, b] = relation ? relation.mid || relation.fromEv.at : (node || event || item).at || [700, 480];
    const mobile = window.innerWidth <= 720;
    if (mobile) {
      setDrawerCollapsed(true);
    }
    MR.hoveredHit = null;
    MR.selectedDiagHit = hit;
    const width = item
      ? Math.min(480, Math.max(240, (MR.viewW - MR.drawerInsetLeft()) / 1.65))
      : Math.min(420, Math.max(185, (MR.viewW - MR.drawerInsetLeft()) / 1.85));
    const height = (width * 2) / 3;
    let fitBox;
    if (!keepCamera && item && geom.sceneMeta?.geometry?.kind === "scene-index") {
      // Reserve the lower half of the view for the callout. This space
      // can extend past the plate when the last row is selected.
      const unitsPerPixel = item.w / Math.max(1, MR.viewW - MR.drawerInsetLeft());
      const above = mobile ? unitsPerPixel * (($("drawerToggle").offsetHeight || 34) + 24) : 0;
      const below = unitsPerPixel * MR.viewH / 2;
      MR.fit([item.x - 8, item.y - 8 - above, item.w + 16, item.h + 16 + above + below], false);
    } else if (!keepCamera) {
      const box = relation ? linkExtent(relation) : [a - width / 2, b - height / 2, width, height];
      const focus = MR.clampBoxToWorldAndPanel(item ? box : MR.roomyBox(box, [a, b]), [a, b]);
      // A phone rarely has room for a card beside an event or person, and on a painted
      // sheet the card would cover the scene that it tells of.
      // Measure the card first so the camera also leaves the controls free.
      if ((mobile || MR.data.geography.standard >= 3) && !item) fitBox = focus;
      else MR.fit(focus, false);
    }
    // Whoever steps through a tour with the keyboard stays on the arrow.
    const step = document.activeElement?.closest?.(".tour-step")?.rel;
    openDiagramCallout(hit, { fitBox });
    MR.drawHover?.();
    MR.onPrimarySelectChange?.(hit);
    ((step && $("visits").querySelector(`.tour-step[rel="${step}"]`)) || $("hideVisit")).focus({ preventScroll: true });
    return true;
  }

  function linkExtent(relation) {
    const points = [relation.fromEv.at, relation.toEv.at, ...(relation.pts || [])];
    const xs = points.map((pt) => pt[0]);
    const ys = points.map((pt) => pt[1]);
    const x = Math.min(...xs) - 96;
    const y = Math.min(...ys) - 64;
    return [x, y, Math.max(...xs) + 96 - x, Math.max(...ys) + 64 - y];
  }

  function claimLinks(entry, heading = "Sources for this entry") {
    const sources = MR.data.geography.sources || [];
    const links = (entry.refs || []).map((i) => link(sources[i], i)).join("");
    const locator = entry.locator ? `<p class="diag-locator">${esc(entry.locator)}</p>` : "";
    return locator + (links ? `<div class="claim-links"><strong>${esc(heading)}</strong>${links}</div>` : "");
  }

  // A line between two people has a card of its own. Without a pointer this
  // is the only way to reach it.
  function relation(button, line, kind, name) {
    if (!line.note && !line.locator && !line.refs?.length || line._idx === undefined) return button;
    return `<div class="rel-row">${button}<button type="button" class="rel-why" data-diag-${kind}="${line._idx}" aria-label="About the tie with ${esc(name)}">Source</button></div>`;
  }

  function openDiagramCallout(hit, { announce = true, fitBox } = {}) {
    if (!hit) return;
    if (MR.data.geography.archetype === "board" && hit.item?.meta?.clickPatch) {
      const geom = MR.getCurrentGeom();
      hit = { ...hit, geom, item: geom.hitById.get(hit.item.id) || hit.item };
    }
    if (announce) MR.a11y?.hit(hit);
    const el = $("callout");
    const c = MR.data.styles[MR.style];
    const items = [];
    let title = "";
    let pt = [700, 480];

    if (hit.kind === "gnode") {
      const n = hit.node;
      const geom = hit.geom;
      title = n.name;
      pt = n.at;
      const badges = [];
      if (n.kind && n.kind !== "person") badges.push(`<span class="diag-badge ${esc(n.kind)}">${esc(n.kind)}</span>`);
      if (n.status && n.status !== "canonical") badges.push(`<span class="diag-badge ${esc(n.status)}">${esc(n.status)}</span>`);
      if (n._houseObj?.name) badges.push(`<span class="diag-badge">${esc(n._houseObj.name)}</span>`);
      if (n.world) badges.push(`<span class="diag-badge">${esc(n.world)}</span>`);
      if (badges.length) items.push(`<div class="diag-meta">${badges.join("")}</div>`);
      const gActs = [];
      if (MR.dynamicView) {
        const open = MR.data.geography.standard === 4;
        const inConeHere = MR.dynamicView.mode === "cone" && MR.dynamicView.focusId === n.id;
        gActs.push(
          inConeHere
            ? `<button type="button" data-dyn-action="exit-cone" aria-pressed="true">${open ? "Show all connections" : "Exit cone (Full atlas)"}</button>`
            : `<button type="button" data-dyn-action="focus-cone" data-node-id="${esc(n.id)}">${open ? "Focus connections" : "Focus lineage cone"}</button>`,
        );
        const bandId = n.band || n._bandObj?.id || "";
        if (bandId && !(MR.dynamicView.mode === "panel" && MR.dynamicView.panelId === bandId)) {
          const bObj = (MR.data.geography.bands || []).find((b) => b.id === bandId);
          gActs.push(`<button type="button" data-dyn-action="focus-panel" data-panel-id="${esc(bandId)}">Focus ${esc(bObj?.label || "panel")}</button>`);
        }
      }
      if (gActs.length) items.push(`<div class="diag-actions">${gActs.join("")}</div>`);
      const sub = [n.dates, n.epithet, n.era].filter(Boolean).join(" · ");
      if (sub) items.push(`<div class="diag-meta">${esc(sub)}</div>`);
      const other = (n.aliases || []).filter((a) => !n.forms?.some((f) => f.name === a));
      if (other.length) items.push(`<div class="diag-meta">Other names · ${esc(other.join(", "))}</div>`);
      if (n.note) items.push(`<p class="diag-note">${esc(n.note)}</p>`);
      items.push(alsoBlock(MR.crossSheetActionsForCallout?.({ kind: "gnode", node: n }) || []));

      if (n.forms?.length) {
        items.push('<div class="diag-rel-head">Names &amp; changes</div>');
        for (const form of n.forms) {
          const what = [form.kind, confidence(form)].filter(Boolean).join(" · ");
          const refs = form.refs?.length ? claimLinks(form, "Evidence") : "";
          items.push(`<div class="name-form"><b>${esc(form.name)}</b> · ${esc(what)}<p>${esc(form.context)}</p>${refs}</div>`);
        }
      }
      items.push(claimLinks(n));
      const adj = geom?.adjById?.get(n.id);
      if (adj) {
        const relBtns = [];
        for (const u of adj.unions) {
          const others = u.partnerNodes.filter((p) => p.id !== n.id);
          if (u.partnerNodes.some((p) => p.id === n.id)) {
            for (const o of others) {
              relBtns.push(relation(
                `<button type="button" data-diag-node="${esc(o.id)}" style="--route:${esc(c.union || c.trim)}"><span class="vdot"></span><span>${esc(u.kind)}: ${esc(o.name)}</span></button>`,
                u, "union", o.name));
            }
            for (const ch of u.childNodes) {
              relBtns.push(
                `<button type="button" data-diag-node="${esc(ch.id)}" style="--route:${esc(c.blood || c.pen)}"><span class="vdot"></span><span>child: ${esc(ch.name)}</span></button>`,
              );
            }
          } else {
            for (const p of u.partnerNodes) {
              relBtns.push(
                `<button type="button" data-diag-node="${esc(p.id)}" style="--route:${esc(c.blood || c.pen)}"><span class="vdot"></span><span>parent (${esc(u.kind)}): ${esc(p.name)}</span></button>`,
              );
            }
          }
        }
        for (const e of adj.edges) {
          const out = e.from === n.id;
          const other = out ? e.toNode : e.fromNode;
          const dir = e.from === e.to ? "self" : out ? "→" : "←";
          const lbl = [e.kind, e.label, e.certainty !== "canonical" ? e.certainty : ""].filter(Boolean).join(" · ");
          const col = typeof AtlasGenealogy !== "undefined" ? AtlasGenealogy.edgeColor(c, e.kind) : c.trim;
          relBtns.push(relation(
            `<button type="button" data-diag-node="${esc(other.id)}" style="--route:${esc(col)}"><span class="vdot"></span><span>${esc(dir)} ${esc(other.name)} (${esc(lbl)})</span></button>`,
            e, "edge", other.name));
        }
        if (relBtns.length) {
          items.push(`<div class="diag-rel-head">Connections (${relBtns.length})</div>` + relBtns.join(""));
        }
      }
    } else if (hit.kind === "gedge") {
      const e = hit.edge;
      const meta = typeof AtlasGenealogy !== "undefined" ? AtlasGenealogy.EDGE_META[e.kind] : null;
      title = `${meta?.glyph ? meta.glyph + " " : ""}${meta?.label || e.kind}`;
      pt = e.mid || e.fromNode?.at || pt;
      const badges = [];
      badges.push(`<span class="diag-badge">${esc(e.kind)}</span>`);
      if (e.certainty && e.certainty !== "canonical") badges.push(`<span class="diag-badge ${esc(e.certainty)}">${esc(e.certainty)}</span>`);
      items.push(`<div class="diag-meta">${badges.join("")}</div>`);
      if (e.label) items.push(`<div class="diag-meta">${esc(e.label)}</div>`);
      if (e.note) items.push(`<p class="diag-note">${esc(e.note)}</p>`);
      const col = typeof AtlasGenealogy !== "undefined" ? AtlasGenealogy.edgeColor(c, e.kind) : c.trim;
      const ends = [];
      if (e.fromNode) ends.push(`<button type="button" data-diag-node="${esc(e.fromNode.id)}" style="--route:${esc(col)}"><span class="vdot"></span><span>From: ${esc(e.fromNode.name)}</span></button>`);
      if (e.toNode && e.toNode.id !== e.fromNode?.id) ends.push(`<button type="button" data-diag-node="${esc(e.toNode.id)}" style="--route:${esc(col)}"><span class="vdot"></span><span>To: ${esc(e.toNode.name)}</span></button>`);
      if (ends.length) items.push(`<div class="diag-rel-head">Linked Figures</div>` + ends.join(""));
      items.push(claimLinks(e, "Sources for this relationship"));
    } else if (hit.kind === "gunion") {
      const u = hit.union;
      title = (u.partnerNodes || []).map((p) => p.name).join(" + ") || "Union";
      pt = u.at || pt;
      const badges = [`<span class="diag-badge">${esc(u.kind)}</span>`];
      if (u.certainty && u.certainty !== "canonical") badges.push(`<span class="diag-badge ${esc(u.certainty)}">${esc(u.certainty)}</span>`);
      if (u.dates) badges.push(`<span class="diag-badge">${esc(u.dates)}</span>`);
      items.push(`<div class="diag-meta">${badges.join("")}</div>`);
      if (u.label) items.push(`<div class="diag-meta">${esc(u.label)}</div>`);
      if (u.note) items.push(`<p class="diag-note">${esc(u.note)}</p>`);
      const btns = [];
      for (const pn of u.partnerNodes || []) {
        btns.push(`<button type="button" data-diag-node="${esc(pn.id)}" style="--route:${esc(c.union || c.trim)}"><span class="vdot"></span><span>Partner: ${esc(pn.name)}</span></button>`);
      }
      for (const cn of u.childNodes || []) {
        btns.push(`<button type="button" data-diag-node="${esc(cn.id)}" style="--route:${esc(c.blood || c.pen)}"><span class="vdot"></span><span>Offspring: ${esc(cn.name)}</span></button>`);
      }
      if (btns.length) items.push(`<div class="diag-rel-head">Household (${btns.length})</div>` + btns.join(""));
      items.push(claimLinks(u, "Sources for this union"));
    } else if (hit.kind === "tevent") {
      const ev = hit.event;
      const geom = hit.geom;
      title = ev.name;
      pt = ev.at;
      // A painted scene shows its kind and its track. Only a doubt, and a volume that the passage does not name, are news.
      const painted = MR.data.geography?.standard >= 3, books = (ev.books || []).filter((b) => !painted || !MR.fold(ev.locator || "").includes(MR.fold(b))).join(", ");
      const doubt = ev.certainty && ev.certainty !== "canonical" ? ev.certainty : "", labels = new Map();
      for (const [text, look] of [...(painted ? [] : [[ev.kind, ev.kind]]), [doubt, doubt], ...(painted ? [] : [[ev._trackObj?.label], [MR.eventEraLabel(ev)]]), [books]]) if (text && !labels.has(text)) labels.set(text, look || "");
      const badges = [...labels].map(([text, look]) => `<span class="diag-badge${look ? ` ${esc(look)}` : ""}">${esc(text)}</span>`);
      const tActs = [];
      if (MR.dynamicView) {
        const traced = MR.dynamicView.traceEventId === ev.id;
        if (!MR.hasPaintedLine()) tActs.push(`<button type="button" data-dyn-action="seek-event" data-event-id="${esc(ev.id)}">Move the marker here</button>`);
        if ((MR.data.geography.links || []).length) {
          tActs.push(
            `<button type="button" data-dyn-action="trace-chain" data-event-id="${esc(ev.id)}" aria-pressed="${traced}">${traced ? "Show everything again" : "What led to it and what follows"}</button>`,
          );
        }
      }
      // The stop of a tour gives the date already, beside its passage.
      const said = hit.visitId && MR.data.books.some((b) => b.routes.some((r) => r.visits?.some((v) => v.id === hit.visitId && v.label === ev.date)));
      const dtMeta = [said ? "" : MR.capital(ev.date), ev.altDate ? `Alt: ${ev.altDate}` : ""].filter(Boolean).join(" · ");
      if (dtMeta) items.push(`<div class="diag-meta">${esc(dtMeta)}</div>`);
      if (ev.note) items.push(`<p class="diag-note">${esc(ev.note)}</p>`);
      const here = MR.crossSheetActionsForCallout?.({ kind: "tevent", event: ev }) || [];
      if (here.length) items.push(`<div class="also-on"><h3>Where and who</h3>${here.join("")}</div>`);
      if (badges.length) items.push(`<div class="diag-meta">${badges.join("")}</div>`);
      if (tActs.length) items.push(`<div class="diag-actions">${tActs.join("")}</div>`);

      // The stop of a tour has its sources beside its passage.
      const told = hit.visitId && MR.findVisit?.(MR.data, hit.visitId), at = told && told.route.visits[told.index];
      if (!at || (ev.locator && !at.locator)) items.push(claimLinks(ev));
      const adj = geom?.adjById?.get(ev.id);
      if (adj?.links?.length) {
        const relBtns = adj.links.map((l) => {
          const out = l.from === ev.id;
          const other = out ? l.toEv : l.fromEv;
          const dir = out ? "→" : "←";
          const lbl = [linkLabel(l), l.label, l.method, confidence(l)].filter(Boolean).join(" · ");
          const col = typeof AtlasTimeline !== "undefined" ? AtlasTimeline.linkColor(c, l.kind) : c.trim;
          return `<button type="button" data-diag-link="${l._idx}" style="--route:${esc(col)}"><span class="vdot"></span><span>${esc(dir)} ${esc(other.name)} · ${esc(lbl)}</span></button>`;
        });
        items.push(`<div class="diag-rel-head">Before and after (${relBtns.length})</div>` + relBtns.join(""));
      }
    } else if (hit.kind === "tlink") {
      const l = hit.link;
      const meta = typeof AtlasTimeline !== "undefined" ? AtlasTimeline.LINK_META[l.kind] : null;
      title = l.label || meta?.label || l.kind;
      pt = l.mid || l.fromEv?.at || pt;
      const badges = [`<span class="diag-badge">${esc(l.kind)}</span>`];
      if (l.method) badges.push(`<span class="diag-badge">${esc(l.method)}</span>`);
      if (l.certainty && l.certainty !== "canonical") badges.push(`<span class="diag-badge ${esc(l.certainty)}">${esc(l.certainty)}</span>`);
      items.push(`<div class="diag-meta">${badges.join("")}</div>`);
      if (MR.dynamicView && (l.fromEv?.id || l.from)) {
        const rootId = l.fromEv?.id || l.from;
        const traced = MR.dynamicView.traceEventId === rootId;
        items.push(
          `<div class="diag-actions"><button type="button" data-dyn-action="trace-chain" data-event-id="${esc(rootId)}" aria-pressed="${traced}">${traced ? "Show everything again" : "What led to it and what follows"}</button></div>`,
        );
      }
      if (l.note) items.push(`<p class="diag-note">${esc(l.note)}</p>`);
      const col = typeof AtlasTimeline !== "undefined" ? AtlasTimeline.linkColor(c, l.kind) : c.trim;
      const ends = [];
      if (l.fromEv) ends.push(`<button type="button" data-diag-event="${esc(l.fromEv.id)}" style="--route:${esc(col)}"><span class="vdot"></span><span>From ${esc([l.fromEv.name, l.fromEv.date].filter(Boolean).join(" · "))}</span></button>`);
      if (l.toEv && l.toEv.id !== l.fromEv?.id) ends.push(`<button type="button" data-diag-event="${esc(l.toEv.id)}" style="--route:${esc(col)}"><span class="vdot"></span><span>To ${esc([l.toEv.name, l.toEv.date].filter(Boolean).join(" · "))}</span></button>`);
      if (ends.length) items.push(`<div class="diag-rel-head">Linked Events</div>` + ends.join(""));
      items.push(claimLinks(l));
    } else if (hit.kind === "tspan") {
      const s = hit.span;
      title = s.label;
      pt = [Math.round((s.x0 + s.x1) / 2), s.y];
      const badges = [`<span class="diag-badge">${esc(s.kind)}</span>`];
      const tr = hit.geom?.trackById?.get(s.track);
      if (tr) badges.push(`<span class="diag-badge">${esc(tr.label)}</span>`);
      if (s.books?.length) badges.push(`<span class="diag-badge">${esc(s.books.join(", "))}</span>`);
      items.push(`<div class="diag-meta">${badges.join("")}</div>`);
      if (MR.dynamicView && !MR.hasFixedTimelineAxes?.() && Number.isFinite(s.t0) && Number.isFinite(s.t1) && s.t1 > s.t0) {
        items.push(
          `<div class="diag-actions"><button type="button" data-dyn-action="fit-span" data-t0="${s.t0}" data-t1="${s.t1}">Fit span to axes</button></div>`,
        );
      }
      if (s.note) items.push(`<p class="diag-note">${esc(s.note)}</p>`);
      items.push(claimLinks(s));
    } else if (hit.kind === "tribbon") {
      const rb = hit.ribbon;
      title = rb.label;
      pt = rb.pts?.[Math.floor((rb.pts.length || 1) / 2)] || pt;
      items.push(`<div class="diag-meta"><span class="diag-badge">Storyline Thread</span></div>`);
      if (MR.dynamicView) {
        const actorKey = rb.id || rb.label;
        const active = MR.dynamicView.actor === actorKey || MR.dynamicView.actor === rb.label;
        items.push(
          `<div class="diag-actions"><button type="button" data-dyn-action="toggle-actor" data-actor="${esc(actorKey)}" aria-pressed="${active}">${active ? "Clear thread highlight" : "Highlight thread"}</button></div>`,
        );
      }
      if (rb.note) items.push(`<p class="diag-note">${esc(rb.note)}</p>`);
    } else if (hit.kind === "ditem") {
      const it = hit.item;
      title = it.title;
      pt = it.at || pt;
      if (it.badges?.length) {
        items.push(`<div class="diag-meta">${it.badges.map((b) => `<span class="diag-badge">${esc(b)}</span>`).join("")}</div>`);
      }
      if (MR.dynamicView) {
        const focused = MR.dynamicView.focusId === it.id;
        const dActs = [
          `<button type="button" data-dyn-action="focus-item" data-item-id="${esc(it.id)}" aria-pressed="${focused}">${focused ? "Clear focus" : "Focus element"}</button>`,
        ];
        const stepVal = it.step ?? it.colIdx ?? it.stageIdx;
        if (stepVal != null) {
          dActs.push(`<button type="button" data-dyn-action="seek-item" data-step="${esc(stepVal)}">Seek here</button>`);
        } else if (it.norm != null) {
          dActs.push(`<button type="button" data-dyn-action="seek-item" data-norm="${esc(it.norm)}">Seek here</button>`);
        }
        items.push(`<div class="diag-actions">${dActs.join("")}</div>`);
      }
      if (it.subtitle) items.push(`<div class="diag-meta">${esc(it.subtitle)}</div>`);
      if (it.note) items.push(`<p class="diag-note">${esc(it.note)}</p>`);
      items.push(alsoBlock(MR.crossSheetActionsForCallout?.({ kind: "ditem", item: it }) || []));
      if (hit.geom?.sceneMeta?.geometry?.kind === "scene-index" && it.meta?.refs?.length) {
        items.push(claimLinks(it.meta, "Sources for " + it.title));
      } else if (it.locator || it.refs?.length) {
        items.push(claimLinks(it));
      }
      if (it.relatedIds?.length && hit.geom?.hitById) {
        const relBtns = [];
        for (const rid of it.relatedIds) {
          const target = hit.geom.hitById.get(rid);
          if (!target) continue;
          const col = target.color || c.trim || "#6b4319";
          relBtns.push(
            `<button type="button" data-diag-item="${esc(target.id)}" style="--route:${esc(col)}"><span class="vdot"></span><span>${esc(target.title)}</span></button>`,
          );
        }
        if (relBtns.length) {
          items.push(`<div class="diag-rel-head">Related (${relBtns.length})</div>` + relBtns.join(""));
        }
      }
    }

    setPlace("");
    const sceneLinks = MR.visitLinks?.(hit);
    if (sceneLinks) items.unshift(sceneLinks);
    const tour = MR.tourReadings?.(hit);
    if (tour) {
      // A stop without words of its own is told by the event that it stands on.
      const note = tour.told ? -1 : items.findIndex((s) => s.startsWith('<p class="diag-note">'));
      items.splice(note + 1, 0, tour.foot);
      items.unshift(tour.top);
      items.push(tour.rest);
    }
    $("visitName").textContent = title;
    $("visits").innerHTML = items.join("") || "<p class='muted-meta'>No additional notes.</p>";
    el.hidden = false;
    $("visits").scrollTop = 0;
    if (fitBox) {
      MR.fit(fitBox, false, el);
      syncCalloutScroll();
      return;
    }
    const box = hit.geom?.sceneMeta?.geometry?.focusBox;
    if (box && hit.item?.meta?.clickPatch && hit.item.id === MR.dynamicView?.focusId) {
      if (window.innerWidth <= 720) setDrawerCollapsed(true);
      MR.fit(box, false, el);
      syncCalloutScroll();
      return;
    }
    const { bottomReserve } = calloutVerticalBounds(el);
    const sx = MR.x + pt[0] * MR.scale;
    const sy = MR.y + pt[1] * MR.scale;
    const cw = el.offsetWidth || 280;
    const ch = el.offsetHeight || 180;
    const minLeft = MR.drawerInsetLeft() + 12;
    const maxLeft = Math.max(minLeft, MR.viewW - cw - 12);
    const rect = hit.node?._rect || (hit.item && !["circle", "line"].includes(hit.item.shape) ? hit.item : null);
    const rad = hit.item?.shape === "circle" ? hit.item.r : 0;
    const margin = rect ? (rect.h * MR.scale) / 2 + 12 : rad ? rad * MR.scale + 12 : 28;
    const offset = rect ? (rect.w * MR.scale) / 2 + 12 : rad ? rad * MR.scale + 12 : 20;
    // Timeline labels can extend well to either side of the dot. Keep
    // the whole selectable area clear, including the date and stem.
    const eventBox = hit.event?._hitBox;
    // On a painted sheet a scene stands over the dot, and people round it.
    const scene = MR.data.geography.standard >= 3 ? (hit.event ? 78 : hit.node ? 46 : 0) * MR.scale + 12 : 0;
    const right = Math.max(eventBox ? MR.x + eventBox[2] * MR.scale + 12 : sx + offset, sx + scene);
    const left = Math.min(eventBox ? MR.x + eventBox[0] * MR.scale - 12 : sx - offset, sx - scene) - cw;
    const beside = right <= maxLeft || left >= minLeft;
    const placedLeft = right <= maxLeft ? right : left >= minLeft ? left : clamp(sx - cw / 2, minLeft, maxLeft);
    const toggle = $("drawerToggle");
    const topToggle =
      window.innerWidth > 720 && toggle && !toggle.hidden && (toggle.offsetTop || 0) < 60 && placedLeft < (toggle.offsetLeft || 12) + (toggle.offsetWidth || 110) + 12
        ? (toggle.offsetTop || 12) + (toggle.offsetHeight || 38) + 10
        : 12;
    const maxTop = Math.max(topToggle, MR.viewH - ch - bottomReserve);
    el.style.left = placedLeft + "px";
    const above = (eventBox ? MR.y + eventBox[1] * MR.scale - 12 : sy - margin) - ch;
    const below = eventBox ? MR.y + eventBox[3] * MR.scale + 12 : sy + margin;
    const top = beside ? sy - 24 : above >= topToggle ? above : below;
    el.style.top = clamp(top, topToggle, maxTop) + "px";
    liftAbove(el, sy);
    syncCalloutScroll();
  }

  function bindJourneyEvents() {
    $("indexItems").onclick = focusIndexItem;
    $("drawerClose").onclick = () => {
      MR.panelOpen = false;
      setDrawerCollapsed(true);
      $("drawerToggle").focus({ preventScroll: true });
      MR.fit(MR.focused, true);
    };
    $("drawerSize").onclick = () => {
      setDrawerFull(!MR.dom.drawer.classList.contains("full"));
      MR.fit(MR.focused, true);
    };
    $("drawerToggle").onclick = () => {
      MR.panelOpen = true;
      setDrawerCollapsed(false);
      (indexTrigger?.isConnected && $("diagramIndex").open ? indexTrigger : $("drawerClose")).focus({ preventScroll: true });
      // The half-open drawer leaves room for the whole sheet, not for a crop.
      MR.fit(MR.openFrame && MR.focused === MR.openFrame ? MR.frame : MR.focused, true);
    };

    $("books").onclick = (e) => {
      const tog = e.target.closest("[data-book-toggle]");
      if (tog) {
        const idx = +tog.dataset.bookToggle;
        const target = MR.cycles[idx];
        if (!target) return;
        MR.lastPickedBookIdx = idx;
        const next = MR.selectedBooks.includes(target)
          ? MR.selectedBooks.filter((b) => b !== target)
          : [...MR.selectedBooks, target];
        setBooks(next);
        return;
      }
      const through = e.target.closest("[data-book-through]");
      if (through) {
        setBooks(MR.cycles.slice(0, +through.dataset.bookThrough + 1).filter((b) => b.unit !== "overview"));
        return;
      }
      const series = e.target.closest("[data-series-pick]")?.dataset.seriesPick;
      if (series) {
        const own = MR.cycles.filter((b) => b.series === series && b.unit !== "overview");
        setBooks(own.every((b) => MR.selectedBooks.includes(b)) ? MR.selectedBooks.filter((b) => !own.includes(b)) : [...MR.selectedBooks, ...own]);
        return;
      }
      const pick = e.target.closest("[data-book-pick]");
      if (pick) {
        const idx = +pick.dataset.bookPick;
        const target = MR.cycles[idx];
        if (!target) return;
        if (target.unit === "overview") {
          setBooks(MR.selectedBooks.includes(target) ? [] : [target]);
        } else if (e.shiftKey && MR.lastPickedBookIdx >= 0 && MR.cycles.length > 1) {
          const lo = Math.min(MR.lastPickedBookIdx, idx),
            hi = Math.max(MR.lastPickedBookIdx, idx);
          const range = MR.cycles.slice(lo, hi + 1);
          setBooks([...MR.selectedBooks, ...range]);
        } else if ((e.metaKey || e.ctrlKey) && MR.cycles.length > 1) {
          const next = MR.selectedBooks.includes(target)
            ? MR.selectedBooks.filter((b) => b !== target)
            : [...MR.selectedBooks, target];
          setBooks(next);
        } else if (MR.selectedBooks.length === 1 && MR.selectedBooks[0] === target) {
          setBooks([]);
        } else {
          setBooks([target]);
        }
        MR.lastPickedBookIdx = idx;
      }
    };
    $("volumeOrder").onclick = (e) => {
      const order = e.target.closest("[data-order]")?.dataset.order;
      if (order) MR.setVolumeOrder(order);
    };
    $("booksAll").onclick = () => setBooks([...MR.cycles]);
    $("clear").onclick = () => {
      MR.booksCollapsed = false;
      setBooks([]);
    };
    $("booksCollapse").onclick = () => {
      MR.booksCollapsed = !MR.booksCollapsed;
      renderBooks();
    };
    $("booksSummary").onclick = (e) => {
      const rem = e.target.closest("[data-vol-remove]");
      if (rem) {
        const target = MR.cycles[+rem.dataset.volRemove];
        setBooks(MR.selectedBooks.filter((b) => b !== target));
        return;
      }
      MR.booksCollapsed = false;
      renderBooks();
    };
    $("bookFilter").oninput = () => {
      MR.bookQuery = $("bookFilter").value;
      renderBooks();
    };
    $("clearRoutes").onclick = () => {
      MR.routes = [];
      MR.expandedGroup = null;
      refresh();
    };
    $("types").onclick = (e) => {
      if (!e.target.dataset.kind) return;
      MR.kind = e.target.dataset.kind;
      for (const b of $("types").children) b.setAttribute("aria-pressed", String(b.dataset.kind === MR.kind));
      renderRoster();
    };
    $("rosterFilter").oninput = () => {
      MR.rosterQuery = $("rosterFilter").value;
      renderRoster();
    };
    $("roster").onclick = (e) => {
      if (!MR.mergedCatalog) return;
      const pick = e.target.closest("[data-pick]")?.dataset.pick;
      const tog = e.target.closest("[data-toggle]")?.dataset.toggle;
      if (MR.data?.geography?.chart === "timeline" && MR.dynamicView) {
        const chosen = pick || tog;
        if (!chosen) return;
        const matched = MR.mergedCatalog.routes.find((r) => r.name === chosen);
        if (matched?.visits?.length && matched._books?.[0]) {
          return MR.selectVisit({ book: matched._books[0], route: matched, index: 0 });
        }
        const nextActor = MR.dynamicView.actor === chosen ? null : chosen;
        MR.updateDynamicView?.({ actor: nextActor }, { tier: 1 });
        return;
      }
      if (pick) {
        const next = MR.mergedCatalog.routes.find((r) => r.name === pick);
        if (!next) return;
        MR.expandedGroup = null;
        if (e.shiftKey && !MR.routes.some((r) => r.name === pick)) {
          if (MR.routes.length >= MR.MAX_ROUTES) {
            MR.showToast(`Maximum ${MR.MAX_ROUTES} overlaid routes reached. Remove one to add another.`);
            return;
          }
          MR.routes.push({ ...next });
          MR.activeRoute = MR.routes.length - 1;
        } else {
          MR.routes = [{ ...next }];
          MR.activeRoute = 0;
        }
        refresh();
        return;
      }
      if (tog) {
        const idx = MR.routes.findIndex((r) => r.name === tog);
        if (idx >= 0) {
          MR.routes.splice(idx, 1);
          if (MR.expandedGroup === tog) MR.expandedGroup = null;
        } else if (MR.routes.length < MR.MAX_ROUTES) {
          const next = MR.mergedCatalog.routes.find((r) => r.name === tog);
          if (next) {
            MR.routes.push({ ...next });
            MR.activeRoute = MR.routes.length - 1;
          }
        } else {
          MR.showToast(`Maximum ${MR.MAX_ROUTES} overlaid routes reached. Remove one to add another.`);
          return;
        }
        refresh();
      }
    };

    $("routeChips").onclick = (e) => {
      const exp = e.target.closest("[data-expand]")?.dataset.expand;
      if (exp) return expandGroup(exp);
      const mute = e.target.closest("[data-mute]")?.dataset.mute;
      if (mute !== undefined) {
        const idx = +mute;
        if (MR.routes[idx]) {
          MR.routes[idx].hidden = !MR.routes[idx].hidden;
          MR.lastJourneyKey = "";
          renderActiveTray();
          renderNotes();
          MR.schedule(true);
          if (MR.hoveredRouteIdx === idx) MR.drawHover();
        }
        return;
      }
      const rem = e.target.closest("[data-remove]")?.dataset.remove;
      if (rem !== undefined) {
        const removed = MR.routes.splice(+rem, 1)[0];
        if (removed?.name === MR.expandedGroup) MR.expandedGroup = null;
        refresh();
        return;
      }
      const foc = e.target.closest("[data-focus-route]")?.dataset.focusRoute;
      if (foc !== undefined) {
        MR.activeRoute = +foc;
        MR.current = -1;
        renderActiveTray();
        renderFollow();
        renderNotes();
        progress();
        MR.schedule(true);
      }
    };

    $("follow").onclick = (e) => {
      const btn = e.target.closest("button[data-book-idx]");
      if (!btn) return;
      const mapId = btn.dataset.mapId;
      const idx = +btn.dataset.bookIdx;
      const targetMap = (MR.shelfItems.length ? MR.shelfItems : [MR.data]).find((w) => w.id === mapId) || MR.data;
      const targetBook = targetMap?.books?.[idx];
      if (!targetBook) return;
      const primaryName = (MR.routes[MR.activeRoute] || MR.routes[0])?.name || "";
      MR.previousName = primaryName;
      if (targetMap.id !== MR.data.id) {
        if (typeof MR.navigateCrossSheet === "function") {
          MR.navigateCrossSheet(
            targetMap,
            () => $("follow").querySelector("details")?.setAttribute("open", ""),
            { series: targetBook.series, bookTitles: targetBook.title, previousName: primaryName },
          );
          return;
        }
        MR.selectMap(targetMap, targetBook.series, targetBook.title);
      } else if (e.shiftKey || e.metaKey || e.ctrlKey) {
        const next = MR.selectedBooks.includes(targetBook)
          ? MR.selectedBooks.filter((b) => b !== targetBook)
          : [...MR.selectedBooks, targetBook];
        setBooks(next);
      } else {
        setBook(targetBook);
      }
      $("follow").querySelector("details")?.setAttribute("open", "");
    };

    $("record").onclick = (e) => {
      const member = e.target.closest("[data-member]")?.dataset.member;
      if (member && MR.mergedCatalog) {
        const next = MR.mergedCatalog.routes.find((r) => r.name === member);
        if (!next) return;
        const existing = MR.routes.findIndex((r) => r.name === member);
        if (existing >= 0) {
          MR.activeRoute = existing;
        } else if (MR.routes.length < MR.MAX_ROUTES) {
          MR.routes.push({ ...next, isBranch: true });
          MR.activeRoute = MR.routes.length - 1;
        } else {
          MR.routes[0] = { ...next };
          MR.activeRoute = 0;
          MR.showToast(`Limit of ${MR.MAX_ROUTES} routes reached — replaced first route with ${member}.`);
        }
        refresh();
        return;
      }
      const btn = e.target.closest("[data-index]");
      if (!btn) return;
      const nextRoute = +btn.dataset.route;
      const visit = MR.routes[nextRoute]?.visits?.[+btn.dataset.index];
      if (visit && MR.isDynamicChart()) {
        MR.openReading(MR.formatHashRoute(MR.data.id, { visit: visit.id }));
        return;
      }
      const changedRoute = nextRoute !== MR.activeRoute;
      MR.activeRoute = nextRoute;
      if (changedRoute) {
        renderActiveTray();
        renderFollow();
        renderNotes();
      }
      showStop(+btn.dataset.index, true);
    };

    $("legend").onclick = (e) => {
      const item = e.target.closest("[data-legend]");
      if (!item) return;
      MR.activeRoute = +item.dataset.legend;
      renderActiveTray();
      renderFollow();
      renderNotes();
      progress();
      MR.schedule(true);
    };
    $("legend").onpointerover = (e) => {
      const item = e.target.closest("[data-legend]");
      const nextIdx = item ? +item.dataset.legend : -1;
      if (nextIdx !== MR.hoveredRouteIdx) {
        MR.hoveredRouteIdx = nextIdx;
        MR.drawHover();
      }
    };
    $("legend").onpointerleave = () => {
      if (MR.hoveredRouteIdx !== -1) {
        MR.hoveredRouteIdx = -1;
        MR.drawHover();
      }
    };

    $("hideVisit").onclick = () => {
      const restoreFocus = $("callout").contains(document.activeElement);
      const hadDiag = Boolean(MR.selectedDiagHit);
      const hadHover = Boolean(MR.hoveredHit);
      $("callout").hidden = true;
      syncCalloutScroll();
      setPlace("");
      MR.selectedDiagHit = null;
      MR.hoveredHit = null;
      MR.onPrimarySelectChange?.(null);
      if (restoreFocus) {
        const target = MR.dom.drawer.inert ? $("drawerToggle")
          : indexTrigger?.isConnected && $("diagramIndex").open ? indexTrigger : $("drawerClose");
        target.focus({ preventScroll: true });
      }
      if (hadDiag || hadHover) {
        MR.drawHover?.();
        if (MR.data?.geography?.chart === "timeline") MR.schedule?.(true);
      }
      if (hadDiag && MR.isDynamicChart?.()) {
        MR.syncDynamicUrlHash?.({ preserveView: true });
      }
    };
    $("visits").onclick = (e) => {
      const xrefBtn = e.target.closest("[data-xref-action]");
      if (xrefBtn && MR.handleCrossSheetAction?.(xrefBtn)) return;
      const dynBtn = e.target.closest("[data-dyn-action]");
      if (dynBtn && MR.handleCalloutDynamicAction?.(dynBtn)) return;
      const place = e.target.closest("[data-place]")?.dataset.place;
      if (place) return void openPlace(place, { move: false, focus: true });
      if (focusIndexItem(e)) return;
      const btn = e.target.closest("[data-route]");
      if (!btn) return;
      MR.activeRoute = +btn.dataset.route;
      renderActiveTray();
      renderFollow();
      renderNotes();
      showStop(+btn.dataset.index, true);
      $("callout").hidden = true;
      syncCalloutScroll();
      if (!MR.dom.drawer.inert) $("record").querySelector(".selected")?.scrollIntoView({ block: "center" });
    };

    const visitsEl = $("visits");
    if (visitsEl) {
      visitsEl.addEventListener?.("scroll", syncCalloutScroll, { passive: true });
      visitsEl.addEventListener?.("toggle", syncCalloutScroll, true);
      if (typeof ResizeObserver === "function") {
        new ResizeObserver(syncCalloutScroll).observe(visitsEl);
      }
    }
    window.addEventListener?.("resize", syncCalloutScroll, { passive: true });

    $("dockAlso").onclick = (e) => {
      const btn = e.target.closest("[data-xref-action]");
      if (btn) MR.handleCrossSheetAction?.(btn);
    };
    $("openStop").onclick = openCurrentStop;

    // Playback dock controls
    $("step").oninput = () => {
      stopPlayback();
      showStop(+$("step").value - 1, false);
    };
    $("step").onchange = () => {
      if (MR.followCam && MR.current >= 0) showStop(MR.current, true);
    };
    $("next").onclick = () => {
      stopPlayback();
      showStop(MR.current + 1);
    };
    $("prev").onclick = () => {
      stopPlayback();
      const len = MR.routes[MR.activeRoute]?.stops.length || 0;
      showStop(MR.current < 0 ? len - 1 : MR.current - 1);
    };
    $("whole").onclick = () => {
      stopPlayback();
      MR.activeRegion = "";
      MR.syncRegionsButton();
      MR.renderRegionsMenu();
      MR.frame = trips.bounds(MR.data, MR.routes);
      showStop(-1, true);
    };
    $("syncAll").onclick = () => {
      MR.syncAll = !MR.syncAll;
      MR.lastJourneyKey = "";
      progress();
      MR.schedule(true);
    };
    $("followCam").onclick = () => {
      MR.followCam = !MR.followCam;
      progress();
    };
    $("playBtn").onclick = () => {
      if (MR.playTimer) return stopPlayback();
      const route = MR.routes[MR.activeRoute];
      if (!route || route.stops.length < 2) return;
      if (MR.current < 0 || MR.current >= route.stops.length - 1) showStop(0);
      $("playBtn").innerHTML = '<svg><use href="#pause"/></svg>';
      $("playBtn").setAttribute("aria-label", "Pause journey");
      MR.playTimer = setInterval(() => {
        const r = MR.routes[MR.activeRoute];
        if (!r || MR.current >= r.stops.length - 1) return stopPlayback();
        showStop(MR.current + 1);
      }, 1150);
    };
  }

  MR.indexPeople = indexPeople;
  MR.lookupPerson = (name) => people.get(name) || null;
  MR.findAppearances = appearances;
  MR.buildMergedCatalog = buildMergedCatalog;
  MR.renderBooks = renderBooks;
  MR.guided = guided;
  MR.renderRoster = renderRoster;
  MR.assignColors = assignColors;
  MR.renderActiveTray = renderActiveTray;
  MR.expandGroup = expandGroup;
  MR.setBooks = setBooks;
  MR.setBook = setBook;
  MR.renderFollow = renderFollow;
  MR.refresh = refresh;
  MR.renderNotes = renderNotes;
  MR.progress = progress;
  MR.showStop = showStop;
  MR.stopPlayback = stopPlayback;
  MR.openCallout = openCallout;
  MR.hasCalloutOverflowBelow = hasCalloutOverflowBelow;
  MR.syncCalloutScroll = syncCalloutScroll;
  MR.openCurrentStop = openCurrentStop;
  MR.openPlace = openPlace;
  MR.openJourneys = openJourneys;
  MR.setDrawerCollapsed = setDrawerCollapsed;
  MR.settlePanel = settlePanel;
  MR.renderDiagramIndex = renderDiagramIndex;
  MR.commitReading = MR.selectDiagramMark = commitReading;
  MR.focusDiagramEntry = focusDiagramEntry;
  MR.openDiagramCallout = openDiagramCallout;
  MR.bindJourneyEvents = bindJourneyEvents;
})(_MR);
