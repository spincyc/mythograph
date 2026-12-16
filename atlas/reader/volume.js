// Each diagram has an equivalent, searchable index. Keep selections per
// view so a detour through the setting or a relation can be retraced.
((MR) => {
  const { $, esc, fold, option } = MR;
  const { names, figure, shelve, families } = MR.volume;
  const headings = { timeline: "Scenes and dates", atlas: "Places", routes: "Journeys", genealogy: "Family", network: "Connections" };

  // Rows below the minimum for a figure keep their text and sources.
  function remarks(notes, source) {
    const total = Object.values(notes).flat().length;
    return total ? `<details class="volume-notes"><summary>Also recorded · ${total}</summary>
      ${Object.entries(notes).map(([v, rows]) => `<h3>${headings[v]}</h3><ul>${rows.map(r =>
        `<li><b>${esc(r.label)}</b> · ${esc(r.meta)}<br>${esc(r.detail)} <span class="volume-cites">${r.refs.map(source).join(" · ")}</span></li>`).join("")}</ul>`).join("")}</details>` : "";
  }

  // A listed work has been found, described and sourced, but not read closely.
  function listing(work, root, source, notes) {
    const { aid } = work;
    root.innerHTML = `<p class="volume-listed"><b>On the reading list.</b> ${work.basis === "register"
      ? "This entry rests on catalogue and publication records." : "This entry rests on blurbs, reviews and published excerpts."}
      The work has not been read in depth here, so it has no charts.</p>
      <p>${esc(aid.focus)}</p><p>${esc(aid.limit)}</p>${remarks(notes, source).replace("<details", "<details open")}
      <h3>Sources</h3><ol>${aid.sources.map((_, j) => "<li>" + source(j + 1) + "</li>").join("")}</ol>`;
    return { dispose() {}, resize() {}, citation: () => null };
  }

  function bind(work, land, openSheet, initial, point, initialStop) {
    const root = $("volumePlates"), aid = work.aid;
    const source = n => {
      const [title, url] = aid.sources[n - 1];
      if (!url) return esc(title);
      return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a>`;
    };
    const { data, notes } = shelve(aid, work.basis);
    if (work.basis) return listing(work, root, source, notes);
    const views = Object.keys(names).filter(v => data[v]?.length);
    // A map drawn for these works leads. Open it on the widest journey.
    if (work.sheet) views.unshift(...views.splice(views.indexOf("paths"), 1));
    // Follow an older link to the view that now holds the same record.
    const holds = v => data[v].some(r => r.key === point);
    let view = views.includes(initial) ? initial : views.find(v => point && holds(v)) || views[0];
    let i = Math.max(0, data[view].findIndex(r => r.key === point)), zoom = 0;
    let matrix = false;
    const last = {};
    let art, pending, stop, closeUp = false;
    function dispose() {
      pending = null;
      if (art) URL.revokeObjectURL(art);
      art = null;
    }
    if (land && data.atlas) last.atlas = data.atlas.findIndex(r => r.lon !== undefined);
    // Start on the best-connected branch rather than an isolated pair.
    for (const v of ["genealogy", "network"]) {
      const counts = new Map();
      for (const { a, b } of data[v] || []) {
        for (const name of [a, b]) counts.set(name, (counts.get(name) || 0) + 1);
      }
      let high = 0;
      (data[v] || []).forEach(({ a, b, kind }, j) => {
        const degree = counts.get(a) + counts.get(b) + (kind === "parent" || kind === "descent" ? 3 : 0);
        if (degree > high) { last[v] = j; high = degree; }
      });
    }
    if (work.sheet) {
      const reach = data.paths.map(r => new Set(r.stops).size);
      last.paths = reach.indexOf(Math.max(...reach));
    }
    // Open on the season's hardest fall, a death before an arrest.
    if (data.power) {
      const falls = how => data.power.findIndex(r => r.until === aid.power.part && r.how === how);
      last.power = Math.max(0, falls("killed") < 0 ? falls("jailed") : falls("killed"));
    }
    if (!point) i = last[view] || 0;
    const btn = (v, j, caption) =>
      `<button type="button" data-view="${v}" data-point="${j}">${esc(caption)}</button>`;
    const shelf = aid.sheets?.length > 1 ? `<select id="volumeSheet" aria-label="Related sheets">
      <option value="">All sheets in this collection…</option>${aid.sheets.map(([id, name]) => option(id, name)).join("")}</select>` : "";
    const sheet = aid.sheets ? `<div class="volume-sheets"><button id="workOpen">Open atlas →</button>${shelf}</div>` :
      work.bible ? '<button id="workOpen">Read this book →</button>' : "";
    root.innerHTML = `<div class="volume-intro">${sheet}<p>${esc(aid.focus)}</p></div>
      <nav aria-label="Visual aids" ${views.length > 1 ? "" : "hidden"}>${views.map(v =>
        `<button type="button" data-layer="${v}">${names[v]} <span>${data[v].length}</span></button>`).join("")}</nav>
      <div class="volume-spread">
        <div class="volume-left">
          <div id="volumeFigure"></div>
          <div class="volume-bar">
            <div id="volumeZoom" hidden><button id="zoomOutVolume" aria-label="Zoom out">−</button>
              <button id="fitVolume">Fit</button><button id="zoomInVolume" aria-label="Zoom to selected place">+</button></div>
            <button id="volumeWhole" aria-pressed="false" hidden></button>
            <button id="volumeRegion" hidden>Close-up</button>
            <button id="volumeMatrix" hidden>Scene grid</button><span id="volumeHint"></span><button id="volumeSave">Save SVG ↓</button>
          </div>
        </div>
        <section class="volume-note">
          <div class="volume-bar">
            <button id="volumePrev" aria-label="Previous selection">←</button>
            <span id="volumeCount"></span><button id="volumeNext" aria-label="Next selection">→</button>
          </div>
          <div id="volumeDetail" aria-live="polite"></div>
        </section>
      </div>
      <div class="volume-browser">
        <input id="volumeSearch" type="search" placeholder="Search this view…" aria-label="Search this view">
        <select id="volumeIndex" aria-label="Go to any entry in this view"></select>
      </div>
      ${remarks(notes, source)}
      <details class="volume-references"><summary>Scope and sources · ${aid.sources.length}</summary>
        <p>${esc(aid.limit)}</p>
        ${[aid.power, aid.lives].map(s => s ? "<p>" + esc(s.note) + "</p>" : "").join("")}
        ${land ? '<p>Modern coastlines from <a target="_blank" rel="noopener noreferrer" href="https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/">Natural Earth, 1∶50 million</a>. Local detail is approximate. Feature credits accompany each pin, including GeoNames and STEPBible (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>) and Pleiades (<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>). Arrows connect documented stops without tracing the exact path.</p>' : ""}
        <ol>${aid.sources.map((_, j) => "<li>" + source(j + 1) + "</li>").join("")}</ol>
      </details>`;
    const box = $("volumeFigure"), list = $("volumeIndex"), input = $("volumeSearch");
    const tabs = root.querySelectorAll("[data-layer]");
    const caption = (r, j) => (j + 1) + "  ·  " + r.meta + "  /  " + r.label;
    function index() {
      const query = fold(input.value).split(" ").filter(Boolean);
      const exact = [], matches = [], notes = [];
      data[view].forEach((r, j) => {
        const title = caption(r, j);
        const item = option(j, title);
        if (!query.length) return matches.push(item);
        const name = fold([title, ...(r.stops || [])].join(" "));
        if (fold(r.label) === query.join(" ")) exact.push(item);
        else if (query.every(q => name.includes(q))) matches.push(item);
        else if (query.every(q => (name + " " + fold(r.detail)).includes(q))) notes.push(item);
      });
      list.innerHTML = [...exact, ...matches, ...notes].join("");
      const n = list.length;
      list.disabled = !n;
      if (query.length) list.insertAdjacentHTML("afterbegin", option("", n ? "Choose a match · " + n : "No matches"));
      list.value = query.length ? "" : i;
    }

    function related(row) {
      let links = "";
      const jump = place => {
        const j = data.atlas ? data.atlas.findIndex(p => p.label === place) : -1;
        return j < 0 ? "" : btn("atlas", j, "Locate · " + place);
      };
      if (view === "power") {
        const seat = data.power.filter(r => r.seat === row.seat), k = seat.indexOf(row);
        const add = (r, caption) => { if (r) links += btn("power", data.power.indexOf(r), caption); };
        add(seat[k - 1], "Before · " + seat[k - 1]?.label);
        add(seat[k + 1], "Next · " + seat[k + 1]?.label);
        for (const r of data.power) if (r !== row && r.label === row.label && r.seat !== row.seat) add(r, "Also · " + r.meta);
      }
      if (view === "lives") {
        const find = label => data.lives.findIndex(r => r.label === label);
        for (const [a, b, means] of aid.lives.news) {
          if (a === row.label) links += btn("lives", find(b), "Carried by " + means + " · " + b);
          if (b === row.label) links += btn("lives", find(a), "News of · " + a);
        }
        const next = new Map();
        for (const name of row.people) {
          const j = data.lives.findIndex((r, k) => k > i && r.people.includes(name));
          if (j > 0) next.set(j, [...next.get(j) || [], name]);
        }
        for (const [j, names] of next) links += btn("lives", j, names.join(", ") + " next · " + data.lives[j].label);
      }
      if (view === "timeline" && row.place) links += jump(row.place);
      if (view === "routes") links += jump(row.a) + jump(row.b);
      if (view === "atlas" && land) {
        if (row.lon !== undefined) data.atlas.forEach((p, j) => {
          if (p !== row && p.lon === row.lon && p.lat === row.lat)
            links += btn("atlas", j, "Same point · " + p.label);
        });
      }
      if (view === "atlas" && land && row.lon === undefined) {
        links += btn("atlas", data.atlas.findIndex(p => p.lon !== undefined), "See mapped places →");
      }
      if (view === "atlas") {
        for (const v of ["timeline", "routes"]) (data[v] || []).forEach((r, j) => {
          if ([r.place, r.a, r.b].includes(row.label)) links += btn(v, j, caption(r, j));
        });
      }
      if (view === "genealogy" || view === "network") {
        for (const v of ["genealogy", "network"]) (data[v] || []).forEach((r, j) => {
          if (r !== row && [r.a, r.b].some(p => p === row.a || p === row.b)) links += btn(v, j, r.label);
        });
      }
      if (row.sheet) links += '<button id="volumePath">Follow on the atlas →</button>';
      if (row.event) links += '<button id="volumeEvent">Open on the full timeline →</button>';
      if (work.bible && (view === "words" || view === "timeline")) {
        const cv = row.meta.match(/\d+:\d+/)?.[0];
        if (cv) links += `<button data-verse="${work.bible} ${cv}">Read ${cv} →</button>`;
      }
      return links && `<div class="volume-related">${links}</div>`;
    }

    // Render a real crop of the parent chart, using exactly its projection,
    // waypoints and discontinuities. The sequence remains usable offline if
    // the site cache has this subject but lacks a particular chart.
    async function mapPreview(row) {
      const task = pending = {};
      $("volumeSave").disabled = true;
      try {
        const sheet = await MR.ensureWorldLoaded(MR.worlds.find(w => w.id === row.sheet));
        if (pending !== task) return;
        const data = { ...sheet, assets: MR.shared };
        const trip = data.books[row.bi].routes[row.ri];
        const route = stop === undefined ? trip : { name: trip.name, stops: [row.stops[stop]] };
        const style = Object.keys(MR.map.stylesFor(data))[0];
        const plate = MR.map.plate(data, style);
        const place = row.stops[stop];
        const region = place && sheet.places.within?.[place];
        const area = region && sheet.places.regions[region];
        const valid = area && MR.trips.isContainedIn(data, place, region);
        $("volumeRegion").hidden = !valid;
        $("volumeRegion").textContent = closeUp ? (region || "Region") : "Close-up";
        const frame = valid && !closeUp ? area : MR.trips.bounds(data, [route]);
        const evidence = esc([row.meta, row.detail, ...row.refs.map(n => aid.sources[n - 1].join(" · "))].join(" — "));
        const title = [work.title, row.label, place].filter(Boolean).join(" · ");
        const svg = MR.trips.sheet(data, plate, frame, title, [route], 1800)
          .replace("</svg>", () => "<desc>" + evidence + "</desc></svg>");
        art = MR.urlFor(svg);
        const image = new Image();
        image.src = art;
        image.alt = row.label + " · " + route.stops.join(" · ");
        image.tabIndex = 0;
        await image.decode();
        if (pending !== task) return;
        const focused = box.contains(document.activeElement);
        box.replaceChildren(image);
        if (focused) image.focus({ preventScroll: true });
      } catch {
        if (pending === task) {
          dispose();
          $("volumeHint").textContent = "Map unavailable. The route index is still available.";
        }
      } finally {
        if (box.isConnected && (pending === task || !pending)) $("volumeSave").disabled = false;
      }
    }
    let small, whole = false;
    // Wide families keep readable names and scroll inside the frame. Stay put
    // while the selected pair is in sight, otherwise centre it.
    function frame(again, left, top) {
      // A tall figure scrolls in its own box on a phone, so the note stays
      // near. On a wide page, the reader follows a selection made elsewhere.
      const tall = view === "lives";
      root.classList.toggle("tall", tall);
      if (tall) {
        const inner = box.scrollHeight > box.clientHeight + 4;
        const pane = inner ? box : box.closest("dialog");
        if (inner) box.scrollTop = again ? top : 0;
        const mark = box.querySelector('[tabindex="0"]').getBoundingClientRect();
        const y = mark.top - pane.getBoundingClientRect().top;
        const hidden = y < (inner ? 0 : 80) || y + mark.height > pane.clientHeight;
        if (hidden && (inner || again)) pane.scrollTop += y - pane.clientHeight / 2;
      }
      const svg = view === "genealogy" && box.querySelector("svg");
      const span = svg ? svg.viewBox.baseVal.width / (small ? 358 : 730) : 1;
      const wide = span > 1 && !whole;
      $("volumeWhole").hidden = span <= 1;
      $("volumeWhole").setAttribute("aria-pressed", whole);
      box.classList.toggle("wide", wide);
      if (span > 1) $("volumeWhole").textContent = "Whole family · " +
        families(data[view]).find(names => names.includes(data[view][i].a)).length + " people";
      if (!wide) return;
      svg.style.width = 100 * span + "%";
      const at = svg.getBoundingClientRect();
      const marks = [...svg.querySelectorAll('[data-person="on"]')].map(m => m.getBoundingClientRect());
      const x = [Math.min(...marks.map(m => m.left)) - at.left, Math.max(...marks.map(m => m.right)) - at.left];
      const y = [Math.min(...marks.map(m => m.top)) - at.top, Math.max(...marks.map(m => m.bottom)) - at.top];
      const { clientWidth: w, clientHeight: h } = box;
      const seen = again && x[0] >= left && x[1] <= left + w && y[0] >= top && y[1] <= top + h;
      if (seen) box.scrollTo(left, top);
      else box.scrollTo((x[0] + x[1] - w) / 2, (y[0] + y[1] - h) / 2);
    }
    function render() {
      dispose();
      $("volumeSave").disabled = false;
      small = box.clientWidth < 535;
      const { scrollLeft, scrollTop } = box, again = box.dataset.view === view;
      box.innerHTML = figure(work, data, view, i, { land, zoom, small, matrix });
      box.dataset.view = view;
      frame(again, scrollLeft, scrollTop);
      $("volumeRegion").hidden = true;
      if (view === "paths") mapPreview(data.paths[i]);
      const map = view === "atlas" && data[view][i].lon !== undefined && land;
      $("volumeMatrix").hidden = !map;
      $("volumeMatrix").textContent = matrix ? "Show map" : "Setting grid";
      $("volumeZoom").hidden = !map || matrix;
      $("zoomOutVolume").disabled = $("fitVolume").disabled = zoom === 0;
      $("zoomInVolume").disabled = zoom === 9;
    }
    function show(v, j, navigate = true, focus = false) {
      const rows = data[v], row = rows?.[j];
      if (!row) return;
      last[view] = i;
      closeUp = false;
      stop = !navigate && point === row.key && row.stops?.[initialStop - 1] ? initialStop - 1 : undefined;
      if (view !== v) { zoom = 0; matrix = false; }
      view = v;
      i = j;
      if (navigate) history.replaceState(history.state, "", address());
      for (const tab of tabs) tab.setAttribute("aria-pressed", tab.dataset.layer === view);
      input.value = "";
      index();
      render();
      if (focus) box.querySelector('[tabindex="0"]')?.focus({ preventScroll: true });
      $("volumeCount").textContent = (j + 1) + "  of  " + rows.length;
      $("volumePrev").disabled = j === 0;
      $("volumeNext").disabled = j + 1 === rows.length;
      const geo = view === "atlas" && row.lon !== undefined;
      const extra = geo ? [row.lat + "°", row.lon + "°"].join(", ") : row.form;
      $("volumeHint").textContent = {
        power: "Select a bar to see how the post changed hands.",
        lives: "Select a scene to follow the people in it.",
        timeline: "Select a scene or a position on the strip.",
        paths: "Select a stop for a local view. Select it again for the full route.",
        chronology: "Use the full sheet for parallel strands.",
        words: aid.words ? "Select a verse to open the text." : "Select a unit to compare exact counts.",
        genealogy: "Select a relative to see the evidence.",
        network: "Select a name to trace its other links.",
        routes: "Select a leg to locate its stops.",
        atlas: geo ? "Zoom centres on the selected site." : "Schematic · positions carry no distance.",
      }[view];
      const itinerary = row.stops ? `<ol class="volume-stops">${row.stops.map((s, k) =>
        `<li>${row.breaks[k] ? "<em>Break · " + esc(row.breaks[k]) + "</em>" : ""}<button data-stop="${k}" type="button" aria-pressed="${stop === k}">${esc(s)}</button></li>`).join("")}</ol>` : "";
      const sources = row.refs.map(source).join(" · ");
      const citations = row.refs.length < 4 ? sources :
        `<details><summary>Evidence · ${row.refs.length} sources</summary>${sources}</details>`;
      $("volumeDetail").innerHTML = `<small>${esc([row.meta, extra].filter(Boolean).join(" · "))}</small>
        <h3>${esc(row.label)}</h3><p>${esc(row.detail)}</p>
        <div class="volume-cites">${citations}</div>${related(row)}${itinerary}`;
      if (row.sheet) $("volumePath").onclick = () => openSheet(row.sheet, null, row);
      if (row.event) $("volumeEvent").onclick = () => openSheet(aid.timeline, row.event);
    }
    function address() {
      return "#work/" + work.id + "?view=" + view + "&point=" + data[view][i].key +
        (stop === undefined ? "" : "&stop=" + (stop + 1));
    }
    root.onclick = e => {
      const tab = e.target.closest("[data-layer]");
      const mark = e.target.closest("[data-point]");
      const site = e.target.closest("[data-stop]");
      if (site) {
        const k = +site.dataset.stop;
        stop = k === stop ? undefined : k;
        closeUp = false;
        history.replaceState(history.state, "", address());
        for (const b of root.querySelectorAll("[data-stop]")) b.setAttribute("aria-pressed", +b.dataset.stop === stop);
        render();
        if (small) box.scrollIntoView({ block: "nearest" });
      } else if (tab) {
        const v = tab.dataset.layer;
        if (v !== view) show(v, last[v] || 0);
      } else if (mark) show(mark.dataset.view, +mark.dataset.point);
    };
    box.onkeydown = e => {
      if (e.metaKey || e.altKey || e.ctrlKey) return;
      const keys = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1,
        ArrowUp: i - 1, Home: 0, End: data[view].length - 1 };
      if (Object.hasOwn(keys, e.key)) {
        e.preventDefault();
        show(view, keys[e.key], true, true);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const mark = e.target.closest("[data-point]");
        if (mark) show(mark.dataset.view, +mark.dataset.point, true, true);
      }
    };
    $("volumePrev").onclick = () => show(view, i - 1);
    $("volumeNext").onclick = () => show(view, i + 1);
    input.oninput = index;
    input.onkeydown = e => {
      if (e.key === "Enter" && input.value.trim() && !list.disabled) {
        e.preventDefault();
        show(view, +list.options[1].value);
      }
    };
    list.onchange = () => { if (list.value !== "") show(view, +list.value); };
    $("volumeRegion").onclick = () => { closeUp = !closeUp; render(); };
    $("volumeWhole").onclick = () => { whole = !whole; render(); };
    $("volumeMatrix").onclick = () => { matrix = !matrix; render(); };
    $("zoomInVolume").onclick = () => { zoom++; render(); };
    $("zoomOutVolume").onclick = () => { zoom--; render(); };
    $("fitVolume").onclick = () => { zoom = 0; render(); };
    if (shelf) $("volumeSheet").onchange = e => {
      if (e.target.value) openSheet(e.target.value);
      e.target.value = "";
    };
    $("volumeSave").onclick = () => {
      const a = document.createElement("a");
      a.href = art || MR.urlFor(figure(work, data, view, i, { land, zoom, matrix }));
      a.download = [work.id, view, data[view][i].key].join("-") + ".svg";
      a.click();
      if (!art) setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    };
    show(view, i, false);
    return {
      dispose,
      resize() { if (small !== (box.clientWidth < 535)) render(); },
      citation() {
        if (location.hash !== address()) return null;
        const r = data[view][i];
        const site = stop === undefined ? "" : " · " + (stop + 1) + " · " + r.stops[stop].replaceAll("/", "∕");
        return { id: "work-" + work.id + "-" + view + "-" + r.key + (site ? "-" + (stop + 1) : ""),
          title: work.title, route: address(), locator: MR.volume.locator(view, r) + site };
      },
    };
  }
  MR.bindVolume = bind;
})(_MR);
