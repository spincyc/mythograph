// Command-palette search with v2 compact index support, O(N) 6-tier bucketing, and debounced race-safe queries.
((MR) => {
  const { trips, esc, $, fold } = MR;

  const SEARCH_TYPE_CODES = [
    "Map",
    "Collection",
    "Region",
    "Book",
    "Traveler",
    "Group",
    "Visit",
    "Landmark",
    "Detail",
    "Person",
    "Event",
    "Entry",
  ];

  let comparisons = [];
  function comparisonHit(id, title, domain, question) {
    return {
      type: "Comparison", compareId: id, label: title, item: { name: domain },
      term: fold(title), slug: fold(id), domain: fold(domain), question: fold(question),
    };
  }

  function ensureSearchIndex() {
    if (MR.searchIndex) return Promise.resolve(MR.searchIndex);
    if (MR.searchIndexPromise) return MR.searchIndexPromise;

    MR.searchIndexPromise = (async () => {
      const idx = [];
      comparisons = [];
      const { atlasData, worlds, worldsById } = MR;

      if (atlasData._searchUrl) {
        const resp = await fetch(atlasData._searchUrl);
        if (!resp.ok) throw new Error("Failed to load search index (HTTP " + resp.status + ")");
        const raw = await resp.json();

        if (raw && !Array.isArray(raw) && raw.v === 3 && Array.isArray(raw.t) && Array.isArray(raw.r)) {
          const table = raw.t;
          const folded = table.map(fold);
          const rows = raw.r;
          for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            const wRef = row[0];
            const item = typeof wRef === "number" ? worlds[wRef] : worldsById.get(wRef);
            if (!item) continue;
            const lIdx = row[1];
            const label = table[lIdx] ?? "";
            const typeCode = row[2];
            const type = typeof typeCode === "number" ? SEARCH_TYPE_CODES[typeCode] || "Detail" : String(typeCode);
            const bookTitle =
              typeCode === 3 ? label : row[3] !== undefined && row[3] !== null && row[3] >= 0 ? table[row[3]] : null;
            const routeName = typeCode === 4 || typeCode === 5 ? label : null;
            idx.push({ item, label, type, bookTitle, routeName, stop: null, term: folded[lIdx] ?? "" });
          }
          if (raw.a?.length) {
            const aliases = new Map(raw.a.map(([wi, book, name, ...idx]) =>
              [[worlds[wi].id, table[book], table[name]].join("\0"), idx.map((i) => table[i])]));
            for (const hit of idx) if (hit.type === "Traveler") {
              hit.aliases = aliases.get([hit.item.id, hit.bookTitle, hit.label].join("\0"));
            }
          }
          if (raw.p?.length) {
            const people = new Map(raw.p.map(([wi, name, ...idx]) => [worlds[wi].id + "\0" + table[name], idx.map((i) => table[i])]));
            for (const hit of idx) {
              if (hit.type === "Person") hit.aliases = people.get(hit.item.id + "\0" + hit.label);
            }
          }
          if (raw.c && raw.d) {
            comparisons = raw.c.map(([id, title, d, question]) => comparisonHit(id, title, raw.d[d], question));
          }
          const groups = Array.isArray(raw.g) ? raw.g : [];
          for (let i = 0; i < groups.length; i++) {
            const gRow = groups[i];
            const wRef = gRow[0];
            const item = typeof wRef === "number" ? worlds[wRef] : worldsById.get(wRef);
            if (!item) continue;
            const bookTitle = gRow[1] >= 0 ? (table[gRow[1]] ?? null) : null;
            const routeName = gRow[2] >= 0 ? (table[gRow[2]] ?? null) : null;
            for (let j = 3; j < gRow.length; j++) {
              const sIdx = gRow[j];
              const label = table[sIdx] ?? "";
              idx.push({ item, label, type: "Visit", bookTitle, routeName, stop: label, term: folded[sIdx] ?? "" });
            }
          }
        } else if (raw && !Array.isArray(raw) && raw.v === 2 && Array.isArray(raw.t) && Array.isArray(raw.r)) {
          const table = raw.t;
          const folded = table.map(fold);
          const rows = raw.r;
          for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            const wRef = row[0];
            const item = typeof wRef === "number" ? worlds[wRef] : worldsById.get(wRef);
            if (!item) continue;
            const lIdx = row[1];
            const label = table[lIdx] ?? "";
            const typeCode = row[2];
            const type = typeof typeCode === "number" ? SEARCH_TYPE_CODES[typeCode] || "Detail" : String(typeCode);
            const bookTitle = row[3] !== undefined && row[3] !== null && row[3] >= 0 ? table[row[3]] : null;
            const routeName = row[4] !== undefined && row[4] !== null && row[4] >= 0 ? table[row[4]] : null;
            const stop =
              typeCode === 6 || type === "Visit"
                ? row[5] !== undefined && row[5] !== null && row[5] >= 0
                  ? table[row[5]]
                  : label
                : null;
            idx.push({ item, label, type, bookTitle, routeName, stop, term: folded[lIdx] ?? "" });
          }
        } else if (Array.isArray(raw)) {
          // Legacy array-of-arrays format
          for (let i = 0; i < raw.length; i++) {
            const row = raw[i];
            const item = worldsById.get(row[0]);
            if (!item) continue;
            const label = row[1] || "";
            idx.push({
              item,
              label,
              type: row[2],
              bookTitle: row[3] || null,
              routeName: row[4] || null,
              stop: row[5] || null,
              term: fold(label),
            });
          }
        }
        MR.searchIndex = idx;
        return idx;
      }

      // Standalone builds already embed the comparison catalogue.
      if (atlasData.comparisons) {
        const { atlases } = await MR.loadComparisons();
        comparisons = atlases.map(({ id, title, domain, question }) => comparisonHit(id, title, domain, question));
      }
      // Standalone offline build: derive index directly from loaded worlds
      const add = (item, label, type, b = null, r = null, stop = null) =>
        idx.push({ item, label, type, b, r, stop, term: fold(label) });
      for (const item of worlds) {
        add(item, item.name, "Map");
        if (item.title !== item.name) add(item, item.title, "Collection");
        for (const area of Object.keys(item.places?.regions || {})) add(item, area, "Region");
        const visited = new Set();
        for (const b of item.books || []) {
          add(item, b.title, "Book", b);
          for (const r of b.routes) {
            add(item, r.name, r.members ? "Group" : "Traveler", b, r);
            if (r.aliases) idx[idx.length - 1].aliases = r.aliases;
            for (const stop of new Set(r.stops)) {
              add(item, stop, "Visit", b, r, stop);
              visited.add(stop);
            }
          }
        }
        const itemChart = item.geography?.chart || "land";
        const settleLabel =
          itemChart === "genealogy"
            ? "Person"
            : itemChart === "timeline"
              ? "Event"
              : itemChart === "diagram"
                ? "Entry"
                : "Landmark";
        const people = new Map((item.geography?.nodes || []).map((n) => [n.name, AtlasGenealogy.otherNames(n)]));
        for (const name of Object.keys(item.places?.settlements || {})) {
          if (settleLabel !== "Landmark" || !visited.has(name)) {
            add(item, name, settleLabel);
            if (people.has(name)) idx[idx.length - 1].aliases = people.get(name);
          }
        }
        for (const name of Object.keys(item.places?.details || {})) {
          if (!visited.has(name) && !Object.hasOwn(item.places?.settlements || {}, name)) {
            add(item, name, "Detail");
          }
        }
      }
      MR.searchIndex = idx;
      return idx;
    })().catch((err) => {
      MR.searchIndexPromise = null;
      throw err;
    });

    return MR.searchIndexPromise;
  }

  async function search(token) {
    const myToken = token !== undefined ? token : ++MR.searchToken;
    let idx;
    try {
      idx = await ensureSearchIndex();
    } catch (err) {
      if (myToken !== MR.searchToken) return;
      console.error(err);
      $("matches").classList.remove("is-searching");
      $("matches").innerHTML = '<p class="roster-empty">Could not load search index. Check connection and try again.</p>';
      return;
    }
    if (myToken !== MR.searchToken) return;

    const q = fold($("query").value);
    const scopeTitle = MR.searchFilterTitle;

    if (!q) {
      const out = [];
      for (let i = 0; i < idx.length; i++) {
        const hit = idx[i];
        if (scopeTitle && hit.item.title !== scopeTitle) continue;
        if (hit.type === "Book" || (!hit.item.books?.length && !hit.item._bookCount && hit.type === "Map")) {
          out.push(hit);
        }
      }
      MR.searchMatches = out;
    } else {
      // O(N) 6-tier score bucketing (exact, prefix, substring × non-visit/visit) — zero O(M log M) sort!
      const identities = [];
      const buckets = [[], [], [], [], [], []];
      for (let i = 0; i < idx.length; i++) {
        const hit = idx[i];
        if (scopeTitle && hit.item.title !== scopeTitle) continue;
        const term = hit.term;
        let score = term === q ? 0 : term.startsWith(q) ? 2 : term.includes(q) ? 4 : 6;
        let matchedName;
        if (score && hit.aliases?.length) {
          hit.aliasTerms ??= hit.aliases.map(fold);
          for (let j = 0; j < hit.aliasTerms.length; j++) {
            const other = hit.aliasTerms[j];
            const rank = other === q ? 0 : other.startsWith(q) ? 2 : other.includes(q) ? 4 : 6;
            if (rank < score) {
              score = rank;
              matchedName = hit.aliases[j];
            }
          }
        }
        if (score === 6) continue;
        const match = matchedName ? { ...hit, matchedName } : hit;
        if (score === 0 && hit.type === "Person") identities.push(match);
        else buckets[score + (hit.stop ? 1 : 0)].push(match);
      }
      MR.searchMatches = identities.concat(buckets[0], buckets[1], buckets[2], buckets[3], buckets[4], buckets[5]);
    }

    if (q && !scopeTitle && MR.atlasData.bible) {
      const bible = [];
      const bookNames = new Map();
      const match = q.match(/^(.+?)\s+(\d+)(?::(\d+))?$/);
      const ch = match ? Number(match[2]) : 1;
      const vs = match ? Number(match[3] || "1") : 1;
      const validNumbers = Number.isSafeInteger(ch) && Number.isSafeInteger(vs) && ch >= 1 && vs >= 1;
      for (const [code, name, title, web, chapters] of MR.atlasData.bible) {
        bookNames.set(code, name);
        const keys = [name, title, code, web].map(fold);
        if (code === "PSA") keys.push("psalm");
        if (match ? !keys.includes(match[1]) : !keys.some((s) => s.startsWith(q))) continue;
        if (match) {
          if (!validNumbers) continue;
          if (Array.isArray(chapters) && (ch > chapters.length || vs > chapters[ch - 1])) continue;
        }
        const cv = match ? `${ch}:${vs}` : "1:1";
        const label = name + (name === title ? "" : " (" + title + ")") + (match ? " " + cv : "");
        bible.push({ code, cv, label, item: { name: "Douay-Rheims · 1899" }, type: "Bible" });
      }
      if (["douay rheims", "douay-rheims", "bible", "the bible", "scripture"].some((s) => s.startsWith(q))) {
        bible.push({ code: "GEN", cv: "1:1", label: "Douay-Rheims Bible", item: { name: "73 books · 1899" }, type: "Bible" });
      }
      const travelers = [];
      if (!match && q.length > 1) {
        const ranked = [];
        const list = MR.atlasData.travels || [];
        for (let order = 0; order < list.length; order++) {
          const [track, name, title, ref, aliases = []] = list[order];
          const fn = fold(name);
          let tier = 9;
          let matchedName;
          if (fn === q) {
            tier = 0;
          } else {
            const exactAlias = aliases.find((a) => fold(a) === q);
            if (exactAlias) {
              tier = 1;
              if (!fn.startsWith(q)) matchedName = "via " + exactAlias;
            } else if (fn.startsWith(q)) {
              tier = 2;
            } else {
              const prefixAlias = aliases.find((a) => fold(a).startsWith(q));
              if (prefixAlias) {
                tier = 3;
                matchedName = "via " + prefixAlias;
              }
            }
          }
          if (tier === 9) continue;
          const [code, cv] = ref.split(" ");
          const bookName = bookNames.get(code);
          const firstRef = bookName ? bookName + " " + cv : ref;
          const hit = {
            code,
            cv,
            track,
            label: name + " · " + title,
            item: { name: firstRef + " · Douay-Rheims · Journey" },
            type: "Bible",
          };
          if (matchedName) hit.matchedName = matchedName;
          ranked.push({ tier, order, hit });
        }
        ranked.sort((a, b) => a.tier - b.tier || a.order - b.order);
        for (const r of ranked) travelers.push(r.hit);
      }
      if (travelers.length) MR.searchMatches.unshift(...travelers);
      if (match || q === "bible") MR.searchMatches.unshift(...bible);
      else MR.searchMatches.push(...bible);
    }

    if (q && Array.isArray(MR.atlasData.studies)) {
      const scopeFold = scopeTitle ? fold(scopeTitle) : "";
      const topStudies = [];
      const relatedStudies = [];
      const rankedStudies = [];
      for (let order = 0; order < MR.atlasData.studies.length; order++) {
        const [studyId, title, work, question] = MR.atlasData.studies[order];
        const fw = fold(work);
        if (scopeFold && fw !== scopeFold) continue;
        const ft = fold(title);
        const fi = fold(studyId);
        const fq = fold(question);
        let tier = 9;
        if (ft === q || fi === q) tier = 0;
        else if (ft.startsWith(q) || fw === q) tier = 1;
        else if (q.length > 1 && (ft.includes(q) || fw.startsWith(q) || fi.startsWith(q))) tier = 2;
        else if (q.length > 1 && (fw.includes(q) || fq.includes(q))) tier = 3;
        else if (q.length === 1 && fw.startsWith(q)) tier = 2;
        if (tier === 9) continue;
        rankedStudies.push({
          tier,
          order,
          promote: ft === q || ft.startsWith(q) || fi === q,
          hit: { type: "Study", studyId, label: title, item: { name: work } },
        });
      }
      rankedStudies.sort((a, b) => a.tier - b.tier || a.order - b.order);
      for (const s of rankedStudies) {
        if (s.promote) topStudies.push(s.hit);
        else relatedStudies.push(s.hit);
      }
      if (!scopeTitle && q.length >= 3 && ["visual studies", "studies"].some((s) => s.startsWith(q))) {
        topStudies.unshift({
          type: "Study",
          studyId: "",
          label: "Visual studies",
          item: { name: `${MR.atlasData.studies.length} essays` },
        });
      }
      if (topStudies.length) MR.searchMatches.unshift(...topStudies);
      if (relatedStudies.length) {
        const insertAt = Math.min(MR.searchMatches.length, 6);
        MR.searchMatches.splice(insertAt, 0, ...relatedStudies);
      }
    }
    if (!scopeTitle && q.length > 1 && comparisons.length) {
      // Keep exact names ahead of related lenses, even for broad domains such as "Time".
      const exact = [], related = [], questions = [];
      for (const hit of comparisons) {
        if (hit.term === q) exact.push(hit);
        else if (hit.term.includes(q) || hit.slug === q || hit.domain.includes(q)) related.push(hit);
        else if (q.length >= 3 && hit.question.includes(q)) questions.push(hit);
      }
      MR.searchMatches.splice(6, 0, ...related);
      MR.searchMatches.unshift(...exact);
      MR.searchMatches.push(...questions);
    }
    if (!scopeTitle && q.length > 1 && MR.workMatches) {
      const { exact, related } = MR.workMatches(q);
      MR.searchMatches.splice(6, 0, ...related);
      MR.searchMatches.splice(MR.searchMatches[0]?.type === "Person" ? 1 : 0, 0, ...exact);
    }
    $("matches").classList.remove("is-searching");
    listMatches(0);
  }

  function listMatches(start) {
    MR.searchKbIndex = 0;
    const matches = MR.searchMatches;
    const end = start + 40;
    $("matches").innerHTML =
      matches
        .slice(start, end)
        .map(({ item, label, type, b, r, bookTitle, routeName, stop, matchedName }, i) => {
          const bName = b?.title || bookTitle;
          const rName = r?.name || routeName;
          const context = [matchedName, stop ? rName : null, bName && type !== "Book" ? bName : null, item.name]
            .filter(Boolean)
            .join(" · ");
          return `<button type="button" class="search-hit${i === 0 ? " kb-active" : ""}" data-hit="${start + i}">
            <div><strong>${esc(label)}</strong>${context ? `<small>${esc(context)}</small>` : ""}</div>
            <span class="hit-kind">${esc(type)}</span>
          </button>`;
        })
        .join("") || '<p class="roster-empty">No matches. Try a shorter name.</p>';
    if (matches.length > 40) {
      $("matches").insertAdjacentHTML(
        "beforeend",
        '<div class="row">' +
          (start ? `<button type="button" data-page="${start - 40}">← Previous</button>` : "<span></span>") +
          `<small>${start + 1}–${Math.min(end, matches.length)} of ${matches.length}</small>` +
          (end < matches.length ? `<button type="button" data-page="${end}">Next →</button>` : "<span></span>") +
          "</div>",
      );
    }
    $("matches").scrollTop = 0;
  }

  function finderSnapshot(hit, index) {
    return {
      query: $("query").value, scope: MR.searchFilterTitle, index, scroll: $("matches").scrollTop,
      label: hit.label, world: hit.item.id, route: hit.r?.name || hit.routeName,
    };
  }

  function rememberFinder(snapshot) {
    history.replaceState({ ...history.state, finder: snapshot }, "");
    $("finder").close();
  }

  async function restoreFinder() {
    const saved = history.state?.finder;
    if (!saved) return;
    const { finder, ...rest } = history.state;
    history.replaceState(rest, "");
    find(saved);
    await search();
    const index = saved.index;
    const hit = MR.searchMatches[index];
    if (!hit || hit.label !== saved.label || hit.item.id !== saved.world ||
        (hit.r?.name || hit.routeName) !== saved.route) return;
    listMatches(Math.floor(index / 40) * 40);
    const button = $("matches").querySelector(`[data-hit="${index}"]`);
    $("matches").scrollTop = saved.scroll;
    button?.focus({ preventScroll: true });
  }

  function showOccurrences(button, hit, route, indices) {
    const list = document.createElement("div");
    list.setAttribute("role", "group");
    list.setAttribute("aria-label", "Visits to " + hit.stop);
    list.innerHTML = indices.map((index, i) => {
      const label = route.visits?.[index]?.label || "Visit " + (i + 1) + " of " + indices.length;
      const context = [route.stops[index - 1], hit.stop, route.stops[index + 1]].filter(Boolean).join(" → ");
      return `<button class="search-hit" type="button" data-hit="${button.dataset.hit}" data-stop="${index}">
        <div><strong>${esc(label)}</strong><small>${esc(context)}</small></div>
        <span class="hit-kind">Stop ${index + 1}</span></button>`;
    }).join("");
    button.replaceWith(list);
    list.firstElementChild.focus();
  }

  function find(saved = null) {
    MR.closePopovers(false);
    if (MR.searchTimer) {
      clearTimeout(MR.searchTimer);
      MR.searchTimer = 0;
    }
    const inWorld = !MR.dom.main.hidden && MR.data;
    MR.searchFilterTitle = saved?.scope ?? (inWorld ? MR.data.title : "");
    $("findScope").hidden = !inWorld;
    if (inWorld) {
      for (const b of $("findScope").children) b.setAttribute("aria-pressed", String((b.dataset.scope === "world") === Boolean(MR.searchFilterTitle)));
    }
    $("findNote").textContent = (MR.searchFilterTitle || "All worlds") + " · Results may contain spoilers.";
    $("query").value = saved?.query || "";
    if (saved?.index == null) search();
    $("finder").showModal();
    $("query").focus();
  }

  function bindSearchEvents() {
    $("findScope").onclick = (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      for (const b of $("findScope").children) b.setAttribute("aria-pressed", String(b === btn));
      MR.searchFilterTitle = btn.dataset.scope === "world" ? MR.data.title : "";
      $("findNote").textContent = (MR.searchFilterTitle || "All worlds") + " · Results may contain spoilers.";
      if (MR.searchTimer) {
        clearTimeout(MR.searchTimer);
        MR.searchTimer = 0;
      }
      search();
    };

    $("query").oninput = () => {
      if (MR.searchTimer) clearTimeout(MR.searchTimer);
      const myToken = ++MR.searchToken;
      // Keep previous list softly visible (zero flicker) while detaching stale data-hit attributes during debounce
      const matchBox = $("matches");
      matchBox.classList.add("is-searching");
      for (const btn of matchBox.querySelectorAll("[data-hit]")) {
        btn.dataset.staleHit = btn.dataset.hit;
        btn.removeAttribute("data-hit");
      }
      MR.searchTimer = setTimeout(() => {
        MR.searchTimer = 0;
        search(myToken);
      }, 80);
    };

    $("query").onkeydown = async (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (MR.searchTimer) {
          clearTimeout(MR.searchTimer);
          MR.searchTimer = 0;
          await search(MR.searchToken);
        }
        const btns = [...$("matches").querySelectorAll("[data-hit]")];
        (btns[MR.searchKbIndex] || btns[0])?.click();
        return;
      }
      const btns = [...$("matches").querySelectorAll("[data-hit]")];
      if (!btns.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        btns[MR.searchKbIndex]?.classList.remove("kb-active");
        MR.searchKbIndex = (MR.searchKbIndex + (e.key === "ArrowDown" ? 1 : btns.length - 1)) % btns.length;
        btns[MR.searchKbIndex]?.classList.add("kb-active");
        btns[MR.searchKbIndex]?.scrollIntoView({ block: "nearest" });
      }
    };

    $("matches").onclick = async (e) => {
      const button = e.target.closest("button");
      if (!button) return;
      if (button.dataset.page !== undefined) return listMatches(+button.dataset.page);
      const hitIdx = button.dataset.hit;
      const hit = hitIdx !== undefined ? MR.searchMatches[+hitIdx] : null;
      if (!hit) return;
      const snapshot = finderSnapshot(hit, +hitIdx);
      if (hit.type === "Work") {
        const token = MR.searchToken;
        return MR.openWork(hit.item.id, {
          stillWanted: () => token === MR.searchToken && $("finder").open && button.isConnected,
          beforeCommit: () => rememberFinder(snapshot),
        });
      }
      if (hit.type === "Study" || hit.type === "Bible") {
        const study = hit.type === "Study";
        if ($(study ? "studies-data" : "bible-data")) button.focus?.();
        else rememberFinder(snapshot);
        if (!study) return MR.openBible(hit.code, hit.cv, hit.track);
        if (MR.openStudies) return MR.openStudies(hit.studyId);
        window.location.href = hit.studyId ? "studies.html#" + hit.studyId : "studies.html";
        return;
      }
      if (hit.type === "Comparison") {
        $("finder").close();
        return MR.openCompare(hit.compareId, { query: "", domain: "" });
      }
      const queryToken = MR.searchToken;
      const myNav = ++MR.navToken;
      const stillWanted = () => queryToken === MR.searchToken && $("finder").open && button.isConnected;
      const request = { stillWanted, beforeCommit: () => rememberFinder(snapshot) };
      const missing = () => { $("findNote").textContent = "This search result is unavailable in this edition."; };
      let loaded;
      try {
        loaded = await MR.ensureWorldLoaded(hit.item);
      } catch (err) {
        if (myNav === MR.navToken && stillWanted()) {
          console.error(err);
          $("findNote").textContent = "Could not load " + (hit.item.name || hit.item.title) + ". Check your connection and retry.";
        }
        return;
      }
      if (myNav !== MR.navToken || !stillWanted()) return;

      const b = hit.b || (hit.bookTitle ? loaded.books.find((x) => x.title === hit.bookTitle) : null);
      const r = hit.r || (b && hit.routeName ? b.routes.find((x) => x.name === hit.routeName) : null);
      if ((hit.bookTitle && !b) || (hit.routeName && !r) || (hit.stop && !r)) return missing();

      const g = loaded.geography;
      const params = {};
      let occurrence;
      if (hit.stop) {
        const indices = r.stops.flatMap((s, i) => s === hit.stop ? [i] : []);
        if (indices.length > 1 && button.dataset.stop == null) return showOccurrences(button, hit, r, indices);
        const index = button.dataset.stop == null ? indices[0] : Number(button.dataset.stop);
        if (!indices.includes(index)) return missing();
        if (r.visits) params.visit = r.visits[index].id;
        else occurrence = { book: b, route: r, index };
      } else if (hit.type === "Person" || hit.type === "Event") {
        const entry = (g.nodes || g.events)?.find(e => e.name === hit.label);
        if (!entry) return missing();
        params[g.nodes ? "node" : "event"] = entry.id;
      } else if (hit.type === "Entry") {
        const item = [...MR.diagramHits(loaded).values()].find(h => h.title === hit.label);
        if (item) params.item = item.id;
      }
      const point = ["Landmark", "Detail", "Entry"].includes(hit.type) && !params.item;
      if (point && ![loaded.places.details, loaded.places.settlements, loaded.places.estimates]
        .some(table => Object.hasOwn(table || {}, hit.label))) return missing();
      if (!await MR.openReading(MR.formatHashRoute(loaded.id, params), request)) return;
      if (occurrence) return MR.selectVisit(occurrence);
      if (hit.stop) return;

      if (hit.type === "Region") {
        MR.setRegion(hit.label, { fitView: true, close: true });
      } else if (point) {
        const dEntry = MR.data.places.details?.[hit.label];
        const pt = dEntry ? (Array.isArray(dEntry) ? dEntry.slice(0, 2) : dEntry.at) : trips.position(MR.data, hit.label);
        const [a, y0] = pt;
        const [spanX, spanY] = hit.type === "Detail" ? [72, 48] : hit.type === "Entry" ? [180, 120] : [95, 65];
        MR.frame = MR.clampBoxToWorldAndPanel([a - spanX, y0 - spanY, spanX * 2, spanY * 2], [a, y0]);
        if (!MR.isDynamicChart()) MR.a11y?.stop(hit.label);
        MR.fit(MR.frame, true);
      } else if (b) {
        if (MR.activeSeries !== b.series) MR.selectSeries(b.series);
        MR.routes = [];
        MR.previousName = r?.name || "";
        MR.setBook(b);
        $("books").querySelector(".vol-row.selected")?.scrollIntoView({ block: "nearest" });
        if (MR.dom.drawer.classList.contains("collapsed")) $("drawerToggle").click();
      }
    };

    $("searchAll").onclick = $("searchWorld").onclick = () => find();
    if ($("heroSearch")) $("heroSearch").onclick = () => find();
  }

  MR.restoreFinder = restoreFinder;
  MR.ensureSearchIndex = ensureSearchIndex;
  MR.search = search;
  MR.listMatches = listMatches;
  MR.find = find;
  MR.bindSearchEvents = bindSearchEvents;
})(_MR);
