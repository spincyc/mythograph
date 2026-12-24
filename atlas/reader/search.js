// Reader navigation, compact search indexes and the command palette.
((MR) => {
  const { trips, esc, $, fold } = MR;

  // The explorer and header use the same loaded shelf and selection path.
  // Keep the buttons mounted when moving within a shelf to retain focus.
  const chartNames = { timeline: "Timeline", genealogy: "Genealogy", diagram: "Diagram" };
  let displayedShelf;
  MR.renderCompanions = function renderCompanions() {
    const group = $("companions");
    if (!group) return;
    const shelf = MR.shelfItems;
    group.hidden = shelf.length < 2;
    if (group.hidden) return;
    if (shelf !== displayedShelf) {
      displayedShelf = shelf;
      const labels = shelf.map(w => chartNames[MR.chartKeyFor(w)] || "Map");
      const buttons = shelf.map((w, index) => {
        const button = document.createElement("button");
        button.type = "button";
        const kind = labels[index];
        const number = labels.slice(0, index + 1).filter(label => label === kind).length;
        const repeated = labels[index - 1] === kind;
        const suffix = labels.indexOf(kind) === labels.lastIndexOf(kind) ? "" : " " + number;
        button.innerHTML = (repeated ? `<span class="repeat-kind">${kind}</span>` : kind) + suffix;
        button.title = MR.shortMapLabel(w);
        button.setAttribute("aria-label", kind + suffix + " · " + button.title);
        button.dataset.mapId = w.id;
        button.onclick = () => {
          if (w.id !== MR.data.id) MR.selectCompanion(w);
        };
        return button;
      });
      group.replaceChildren(...buttons);
      group.onkeydown = e => {
        const i = buttons.indexOf(e.target);
        const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!step || i < 0) return;
        e.preventDefault();
        buttons[(i + step + buttons.length) % buttons.length].focus();
      };
    }
    for (const button of group.children) {
      const selected = button.dataset.mapId === MR.data.id;
      button.setAttribute("aria-pressed", String(selected));
      if (selected) button.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  };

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

  let comparisons = [], tours = [];
  function tourHit(tourId, title, theme) {
    return { type: "Tour", tourId, label: title, item: { name: theme }, term: fold(title), theme: fold(theme) };
  }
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
      tours = [];
      const { atlasData, worlds, worldsById } = MR;

      if (atlasData._searchUrl) {
        const resp = await fetch(atlasData._searchUrl);
        if (!resp.ok) throw new Error("Failed to load search index (HTTP " + resp.status + ")");
        const raw = await resp.json();
        if (raw._gzip) await MR.unpack(raw);

        if (raw && [3, 4, 5].includes(raw.v) && Array.isArray(raw.t) && Array.isArray(raw.r)) {
          const table = raw.t;
          const folded = table.map(fold);
          function expand(ids) {
            const refs = [];
            for (const word of ids.split(" ")) {
              const [start, extra = 0] = word.split(":").map(value => parseInt(value, 36));
              if (!(start >= 0 && extra >= 0 && start + extra < table.length)) throw Error("Invalid search range");
              for (let i = start; i <= start + extra; i++) refs.push(i);
            }
            return refs;
          }
          const nameOf = ref => typeof ref === "string" ? ref : table[ref] ?? "";
          const termOf = ref => typeof ref === "string" ? fold(ref) : folded[ref] ?? "";
          const visits = [];
          let routeIndex = 0;
          for (const [wRef, labels, typeCode, book] of raw.r) {
            const item = typeof wRef === "number" ? worlds[wRef] : worldsById.get(wRef);
            const type = typeof typeCode === "number" ? SEARCH_TYPE_CODES[typeCode] || "Detail" : String(typeCode);
            const route = typeCode === 4 || typeCode === 5;
            const names = labels?.ids ? expand(labels.ids) : Array.isArray(labels) ? labels : [labels];
            for (const lIdx of names) {
              const group = route && raw.v >= 4 ? raw.g[routeIndex++] : [];
              const stops = typeof group === "string" ? expand(group) : group;
              if (!item) continue;
              const label = nameOf(lIdx);
              const bookTitle = typeCode === 3 ? label : book >= 0 && book != null ? table[book] : null;
              const routeName = route ? label : null;
              idx.push({ item, label, type, bookTitle, routeName, stop: null, term: termOf(lIdx) });
              for (const sIdx of stops) {
                const stop = nameOf(sIdx);
                visits.push({ item, label: stop, type: "Visit", bookTitle, routeName, stop, term: termOf(sIdx) });
              }
            }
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
          if (raw.tours) tours = raw.tours.map(row => tourHit(...row));
          // Match standalone ranking by appending stops after all other hits.
          for (const visit of visits) idx.push(visit);
          const groups = raw.v === 3 && Array.isArray(raw.g) ? raw.g : [];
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
      const inlineTours = $("tours-data");
      if (inlineTours) {
        tours = JSON.parse(inlineTours.textContent).tours.map(({ id, title, theme }) => tourHit(id, title, theme));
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

  // A series the reader is part-way through is searched as its sheets now
  // show it. That needs the sheets, because the index holds no volumes.
  async function loadPartlyRead() {
    const titles = MR.partlyRead?.() || [];
    await Promise.all(titles.flatMap(t => MR.shelves.get(t) || []).map(w => MR.ensureWorldLoaded(w)));
  }

  const entryNames = new WeakMap();
  // The hit as this reader may see it, or null when it belongs to a later volume.
  function readable(hit) {
    const read = hit.item?.title && MR.readThrough?.(hit.item.title);
    if (!read) return hit;
    const view = MR.shown(MR.worldsById.get(hit.item.id) || hit.item);
    if (view._closed) return null;
    const { type, label } = hit;
    const { nodes = [], events = [] } = view.geography;
    const { regions, settlements, details, estimates } = view.places;
    if (type === "Map" || type === "Collection") return hit;
    if (type === "Region") return Object.hasOwn(regions, label) ? hit : null;
    if (type === "Person") {
      const node = nodes.find(n => (n._name || n.name) === label);
      return node ? { ...hit, label: node.name, term: fold(node.name), aliases: AtlasGenealogy.otherNames(node), aliasTerms: null } : null;
    }
    if (type === "Event") return events.some(e => e.name === label) ? hit : null;
    if (type === "Entry") {
      if (!entryNames.has(view)) entryNames.set(view, new Set([...MR.diagramHits(view).values()].map(h => h.title)));
      return entryNames.get(view).has(label) ? hit : null;
    }
    const title = hit.b?.title || hit.bookTitle;
    if (!title) return [settlements, details, estimates].some(table => Object.hasOwn(table || {}, label)) ? hit : null;
    const book = view.books.find(b => b.title === title);
    if (!book) return null;
    const name = hit.r?.name || hit.routeName;
    const route = name && book.routes.find(r => (r._name || r.name) === name);
    if (!name) return hit;
    if (!route) return null;
    // The index knows every name. The reader gets those the sheet now shows.
    if (!hit.stop) return { ...hit, b: book, r: route, label: route.name, term: fold(route.name), aliases: route.aliases, aliasTerms: null };
    return route.stops.includes(hit.stop) ? { ...hit, b: book, r: route } : null;
  }

  let pendingSearch;
  function search(token = ++MR.searchToken) {
    pendingSearch = rankMatches(token);
    return pendingSearch;
  }

  async function rankMatches(myToken) {
    let idx;
    try {
      idx = await ensureSearchIndex();
      await loadPartlyRead();
    } catch (err) {
      if (myToken !== MR.searchToken) return;
      console.error(err);
      MR.searchMatches = [];
      $("matches").classList.remove("is-searching");
      $("matches").innerHTML = '<p class="roster-empty">Could not load search index. Check connection and try again.</p>';
      return;
    }
    if (myToken !== MR.searchToken) return;

    const q = fold($("query").value);
    const scopeTitle = MR.searchFilterTitle;

    if (!q) {
      // A short set of starting points from each available section.
      const works = [], people = [], places = [];
      for (let i = 0; i < idx.length; i++) {
        const hit = idx[i];
        if (scopeTitle && hit.item.title !== scopeTitle || !readable(hit)) continue;
        const work = hit.type === "Book" || (!hit.item.books?.length && !hit.item._bookCount && hit.type === "Map");
        if (scopeTitle) {
          if (work) works.push(hit);
          continue;
        }
        if (work && works.length < 3 && !works.some(w => w.item.title === hit.item.title)) works.push(hit);
        if (people.length < 2 && (hit.type === "Person" || hit.type === "Traveler")) people.push(hit);
        if (places.length < 2 && (hit.type === "Landmark" || hit.type === "Region")) places.push(hit);
        if (!scopeTitle && works.length >= 3 && people.length >= 2 && places.length >= 2) break;
      }
      MR.searchMatches = scopeTitle ? works : [...works, ...people, ...places, ...tours.slice(0, 2)];
    } else {
      // O(N) 6-tier score bucketing (exact, prefix, substring × non-visit/visit) — zero O(M log M) sort!
      const identities = [];
      const buckets = [[], [], [], [], [], []];
      const places = new Set();
      for (let i = 0; i < idx.length; i++) {
        let hit = idx[i];
        if (scopeTitle && hit.item.title !== scopeTitle) continue;
        // Reading a sheet is slower than comparing a name, so names go first.
        if (!hit.term.includes(q) && !hit.aliases?.length || !(hit = readable(hit))) continue;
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
        else {
          const bucket = buckets[score + (hit.stop ? 1 : 0)];
          bucket.push(match);
          // Beside its first visit, a place is offered once as a place.
          const key = hit.item.id + "\0" + hit.label;
          if (MR.placeNamed && hit.stop && !places.has(key) && !MR.isDynamicChart(hit.item)) {
            places.add(key);
            bucket.push({ item: hit.item, label: hit.label, type: "Place", term });
          }
        }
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


    if (!scopeTitle && q.length > 1 && tours.length) {
      const exact = [], related = [];
      for (const hit of tours) {
        if (hit.term === q) exact.push(hit);
        else if (hit.term.includes(q) || hit.theme.includes(q) || fold(hit.tourId) === q ||
            ["tour", "tours", "guided tours"].includes(q)) related.push(hit);
      }
      MR.searchMatches.splice(6, 0, ...related);
      MR.searchMatches.unshift(...exact);
    }
    $("matches").classList.remove("is-searching");
    listMatches(0);
  }

  function sectionFor(hit) {
    if (hit.type === "Tour") return "Tours";
    if (hit.type === "Comparison") return "Comparisons";
    if (hit.track || ["Person", "Traveler", "Group"].includes(hit.type)) return "People & Groups";
    if (["Place", "Visit", "Region", "Landmark", "Detail"].includes(hit.type)) return "Places";
    return "Works";
  }

  const PAGE_SIZE = 40;
  let pageStart = 0;
  function listMatches(start) {
    MR.searchKbIndex = 0;
    pageStart = start;
    const matches = MR.searchMatches;
    const end = Math.min(start + PAGE_SIZE, matches.length);
    // Rank determines both the page and the order of sections. Keep the
    // original indices for navigation and restoring a result after Back.
    const groups = new Map();
    for (let i = start; i < end; i++) {
      const hit = matches[i];
      const name = sectionFor(hit);
      if (!groups.has(name)) groups.set(name, []);
      const { item, label, type, b, r, bookTitle, routeName, stop, matchedName } = hit;
      const context = [matchedName, stop && (r?.name || routeName), type !== "Book" && (b?.title || bookTitle), item.name]
        .filter(value => value && value !== label).join(" · ");
      groups.get(name).push(`<button type="button" role="option" tabindex="-1" id="result-${i}"
        class="search-hit${i === start ? " kb-active" : ""}" data-hit="${i}" aria-selected="${i === start}">
        <div><strong>${esc(label)}</strong>${context ? `<small>${esc(context)}</small>` : ""}</div>
        <span class="hit-kind">${esc(type)}</span>
      </button>`);
    }
    const sections = Array.from(groups, ([name, buttons], i) =>
      `<div role="group" aria-labelledby="result-group-${i}"><h4 id="result-group-${i}">${esc(name)}</h4>${buttons.join("")}</div>`);
    $("matches").innerHTML = `<div id="paletteList" role="listbox" aria-label="Search results">${sections.join("")}</div>`;
    if (groups.size) $("query").setAttribute?.("aria-activedescendant", "result-" + start);
    else {
      $("query").removeAttribute?.("aria-activedescendant");
      $("matches").insertAdjacentHTML("beforeend", '<p class="roster-empty" role="status">No matches. Try a shorter name.</p>');
    }
    if (matches.length > PAGE_SIZE) {
      $("matches").insertAdjacentHTML(
        "beforeend",
        '<div class="row">' +
          (start ? `<button type="button" data-page="${start - PAGE_SIZE}">← Previous</button>` : "<span></span>") +
          `<small>${start + 1}–${end} of ${matches.length}</small>` +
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
    listMatches(Math.floor(index / PAGE_SIZE) * PAGE_SIZE);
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
      return `<button class="search-hit" type="button" role="option" tabindex="-1" aria-selected="false"
        id="${button.id}-stop-${index}" data-hit="${button.dataset.hit}" data-stop="${index}">
        <div><strong>${esc(label)}</strong><small>${esc(context)}</small></div>
        <span class="hit-kind">Stop ${index + 1}</span></button>`;
    }).join("");
    button.replaceWith(list);
    list.firstElementChild.focus();
  }

  function scopeNote() {
    const title = MR.searchFilterTitle;
    const read = title && MR.readThrough?.(title);
    if (read?.unknown) return `${title} · Say first how far you have read, on any of its sheets.`;
    if (read) return `${title} · Later volumes than ${read.volume} are left out.`;
    return (title || "All worlds") + " · Results may contain spoilers.";
  }

  function find(saved = null) {
    if ($("finder").open && !saved) return $("query").select();
    MR.closePopovers(false);
    if (MR.searchTimer) {
      clearTimeout(MR.searchTimer);
      MR.searchTimer = 0;
    }
    const inWorld = !MR.dom.main.hidden && MR.data;
    MR.searchFilterTitle = saved?.scope || "";
    $("findScope").hidden = !inWorld;
    if (inWorld) {
      for (const b of $("findScope").children) b.setAttribute("aria-pressed", String((b.dataset.scope === "world") === Boolean(MR.searchFilterTitle)));
    }
    $("findNote").textContent = scopeNote();
    $("query").value = saved?.query || "";
    if (saved?.index == null) search();
    $("finder").showModal();
    $("query").focus();
  }

  function activate(button) {
    const box = $("matches");
    const previous = box.querySelector(".kb-active");
    previous?.classList.remove("kb-active");
    previous?.setAttribute("aria-selected", "false");
    button.classList.add("kb-active");
    button.setAttribute("aria-selected", "true");
    $("query").setAttribute("aria-activedescendant", button.id);
    MR.searchKbIndex = [...box.querySelectorAll("[data-hit]")].indexOf(button);
  }

  async function navigateResults(e) {
    if (e.isComposing || e.altKey || e.shiftKey || e.ctrlKey || e.metaKey) return;
    const input = e.target === $("query");
    const key = e.key;
    if (!input && e.target.dataset.hit == null) return;
    if (key === "Enter" && !input) return; // Native button activation
    if (!["Enter", "ArrowDown", "ArrowUp", "Home", "End", "PageDown", "PageUp"].includes(key)) return;
    e.preventDefault();
    const token = MR.searchToken;
    if (MR.searchTimer) {
      clearTimeout(MR.searchTimer);
      MR.searchTimer = 0;
      search(token);
    }
    await pendingSearch;
    if (token !== MR.searchToken || !$("finder").open || !MR.searchMatches.length) return;
    let buttons = $("matches").querySelectorAll("[data-hit]");
    let index = MR.searchKbIndex;
    if (key === "Enter") return buttons[index]?.click();

    const lastPage = Math.floor((MR.searchMatches.length - 1) / PAGE_SIZE) * PAGE_SIZE;
    if (key === "PageDown" || key === "PageUp") {
      const next = pageStart + (key === "PageDown" ? PAGE_SIZE : -PAGE_SIZE);
      if (next >= 0 && next <= lastPage) listMatches(next);
      index = next > lastPage ? -1 : 0;
    } else if (key === "Home" || key === "End") {
      index = key === "Home" ? 0 : -1;
    } else {
      index += key === "ArrowDown" ? 1 : -1;
      if (index < 0 && lastPage) listMatches(pageStart ? pageStart - PAGE_SIZE : lastPage);
      if (index >= buttons.length) {
        if (lastPage) listMatches(pageStart < lastPage ? pageStart + PAGE_SIZE : 0);
        index = 0;
      }
    }
    buttons = $("matches").querySelectorAll("[data-hit]");
    const button = buttons[index < 0 ? buttons.length - 1 : index];
    if (input) activate(button);
    else button.focus();
    button.scrollIntoView({ block: "nearest" });
  }

  function bindSearchEvents() {
    $("findScope").onclick = (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      for (const b of $("findScope").children) b.setAttribute("aria-pressed", String(b === btn));
      MR.searchFilterTitle = btn.dataset.scope === "world" ? MR.data.title : "";
      $("findNote").textContent = scopeNote();
      if (MR.searchTimer) {
        clearTimeout(MR.searchTimer);
        MR.searchTimer = 0;
      }
      search();
      $("query").focus();
    };

    $("query").oninput = () => {
      if (MR.searchTimer) clearTimeout(MR.searchTimer);
      const myToken = ++MR.searchToken;
      // Keep previous list softly visible (zero flicker) while detaching stale data-hit attributes during debounce
      const matchBox = $("matches");
      matchBox.classList.add("is-searching");
      $("query").removeAttribute("aria-activedescendant");
      for (const btn of matchBox.querySelectorAll("[data-hit]")) btn.removeAttribute("data-hit");
      for (const btn of matchBox.querySelectorAll("[data-page]")) btn.disabled = true;
      MR.searchTimer = setTimeout(() => {
        MR.searchTimer = 0;
        search(myToken);
      }, 80);
    };

    $("query").onkeydown = $("matches").onkeydown = navigateResults;
    $("matches").addEventListener?.("focusin", e => {
      if (e.target.dataset.hit != null) activate(e.target);
    });
    $("finder").onkeydown = e => {
      if (e.key === "Escape" && !e.isComposing) {
        e.preventDefault();
        e.stopPropagation();
        $("finder").close();
      }
    };

    $("matches").onclick = async (e) => {
      const button = e.target.closest("button");
      if (!button) return;
      if (button.dataset.page !== undefined) {
        listMatches(+button.dataset.page);
        return $("query").focus();
      }
      const hitIdx = button.dataset.hit;
      const hit = hitIdx !== undefined ? MR.searchMatches[+hitIdx] : null;
      if (!hit) return;
      const snapshot = finderSnapshot(hit, +hitIdx);
      if (hit.entry) {
        const token = MR.searchToken;
        return MR.openEntry(hit.entry, hit.hash, {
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
      if (hit.type === "Tour") {
        $("finder").close();
        return MR.openTour(hit.tourId);
      }
      const queryToken = MR.searchToken;
      const myNav = ++MR.navToken;
      const stillWanted = () => queryToken === MR.searchToken && $("finder").open && button.isConnected;
      const request = { stillWanted, beforeCommit: () => rememberFinder(snapshot) };
      const missing = () => { $("findNote").textContent = "This search result is unavailable in this edition."; };
      let loaded;
      try {
        loaded = await MR.ensureWorldLoaded(hit.item);
        if (loaded && MR.shown) loaded = MR.shown(loaded);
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
      // On a map a place opens with what happens there.
      const onMap = ["Place", "Landmark", "Detail"].includes(hit.type) && !MR.isDynamicChart(loaded);
      if (onMap && MR.placeNamed?.(loaded, hit.label)) {
        params.place = MR.slug(hit.label);
        await MR.openReading(MR.formatHashRoute(loaded.id, params), request);
        return;
      }
      const point = ["Place", "Landmark", "Detail", "Entry"].includes(hit.type) && !params.item;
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
        MR.routes = [];
        MR.previousName = r?.name || "";
        MR.setBook(MR.data.books.find(x => x.title === b.title) || b);
        MR.setInspectorTab?.("explore");
        $("books").querySelector(".vol-row.selected")?.scrollIntoView({ block: "nearest" });
        if (MR.dom.drawer.classList.contains("collapsed")) $("drawerToggle").click();
      }
    };

    $("searchAll").onclick = () => find();
    $("searchWorld").onclick = () => find({ scope: MR.data.title });
  }

  MR.restoreFinder = restoreFinder;
  MR.ensureSearchIndex = ensureSearchIndex;
  MR.search = search;
  MR.listMatches = listMatches;
  MR.find = find;
  MR.bindSearchEvents = bindSearchEvents;
})(_MR);
