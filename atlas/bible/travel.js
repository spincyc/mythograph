function createBibleJourneys({
  $,
  esc,
  fold,
  books,
  entities,
  verses,
  terrain,
  travels,
  showDialog,
  reference,
  current,
  openMap,
  readText,
  inspect,
  mentions,
}) {
  const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
  const routes = new Map();
  const bookTracks = new Map(),
    stations = new Map();
  const verseButtons = new Map();
  const stop = ([at, label, id, caption, gap]) => ({
    at,
    label,
    site: entities[id] || null,
    caption,
    gap: !!gap,
  });
  function register(route) {
    routes.set(route.id, route);
    route.stops.forEach((s, i) => {
      if (!stations.has(s.at)) stations.set(s.at, []);
      stations.get(s.at).push({ s, i, route });
      if (!route.local) {
        if (!verseButtons.has(s.at)) verseButtons.set(s.at, new Set());
        verseButtons.get(s.at).add(route);
      }
    });
  }
  for (const t of travels) register({ ...t, stops: t.stops.map(stop) });
  for (const b of books) {
    const local = b.journeys.map(([name, note, visits], j) => ({
      id: b.code + "-" + j,
      name,
      note,
      local: true,
      title: b.name + " · " + visits[0][0],
      aliases: [],
      stops: visits.map(([cv, label], i) => stop([b.loc[cv], label, b.stations[j][i], ""])),
    }));
    local.forEach(register);
    bookTracks.set(b, local);
  }
  let staged = false;
  let chosen = null,
    step = 0,
    place = null,
    canvas,
    reset = true,
    follow = false,
    showReader = false;
  let timer = null,
    rail = window.innerWidth > 800,
    lastLayout = "";
  const mobile = () => window.innerWidth <= 800;
  const close = () => $("dialog").close();
  const here = () => verses[current()];
  const chip = (t, at, stepIndex, extra = "") =>
    `<button class="chip" data-track="${t.id}"${at == null ? "" : ` data-ref="${at}"`}${stepIndex == null ? "" : ` data-step="${stepIndex}"`}>${icon("pin")}${esc(t.name)} · ${esc(t.title)}${extra ? ` · ${esc(extra)}` : ""}</button>`;
  const chips = (list, at) => list.map((t) => chip(t, at)).join("");
  const forVerse = (at) => chips([...(verseButtons.get(at) || [])], at);
  function routeRank(r, q) {
    const name = fold(r.name);
    if (name === q) return { tier: 0, matchedName: null };
    const exactAlias = r.aliases.find((a) => fold(a) === q);
    if (exactAlias) return { tier: 1, matchedName: name.startsWith(q) ? null : exactAlias };
    if (name.startsWith(q)) return { tier: 2, matchedName: null };
    const prefixAlias = r.aliases.find((a) => fold(a).startsWith(q));
    if (prefixAlias) return { tier: 3, matchedName: prefixAlias };
    if (name.includes(q)) return { tier: 4, matchedName: null };
    const subAlias = r.aliases.find((a) => fold(a).includes(q));
    if (subAlias) return { tier: 5, matchedName: subAlias };
    if (fold(r.title).includes(q)) return { tier: 6, matchedName: null };
    return null;
  }
  function matched(query, book) {
    const q = fold(query);
    if (!q) return [];
    return [...routes.values()]
      .filter((r) => !r.local && (!book || r.stops.some((s) => verses[s.at].book === book)))
      .map((route, order) => ({ route, order, hit: routeRank(route, q) }))
      .filter((x) => x.hit)
      .sort((a, b) => a.hit.tier - b.hit.tier || a.order - b.order);
  }
  function forSearch(q, b) {
    const list = matched(q, b);
    if (!list.length) return "";
    const markup = list
      .slice(0, 10)
      .map(({ route: t, hit }) => {
        const localStep = b ? t.stops.findIndex((s) => verses[s.at].book === b) : -1;
        const at = localStep >= 0 ? t.stops[localStep].at : null;
        const stepIndex = localStep >= 0 ? localStep : null;
        const extra = [hit.matchedName ? `via ${hit.matchedName}` : "", at != null ? reference(at) : ""]
          .filter(Boolean)
          .join(" · ");
        return chip(t, at, stepIndex, extra);
      })
      .join("");
    return `<h3>Follow a traveler</h3><div class="chips">${markup}</div>`;
  }
  function pause() {
    clearInterval(timer);
    timer = null;
    if ($("tripPlay")) {
      $("tripPlay").innerHTML = icon("play");
      $("tripPlay").setAttribute("aria-label", "Play journey");
    }
  }
  function select(t, i = 0, move = true) {
    if (!t?.stops[i]) return;
    pause();
    reset = chosen !== t || !move;
    if (chosen !== t) {
      staged = false;
      follow = false;
    }
    chosen = t;
    step = i;
    place = null;
    if (move) {
      rail = !mobile() && (!showReader || window.innerWidth >= 1080);
      close();
      openMap(t.stops[i].at);
    }
  }
  function advance(i, auto = false) {
    if (!auto) pause();
    if (!chosen?.stops[i]) return;
    step = i;
    if (auto && i === chosen.stops.length - 1) pause();
    openMap(chosen.stops[i].at);
  }
  function play() {
    if (timer) return pause();
    timer = setInterval(() => advance(step + 1, true), 3500);
    advance(step === chosen.stops.length - 1 ? 0 : step + 1, true);
  }
  function pickTime(route, at) {
    const i = route.stops.findIndex((s) => s.at === at);
    return Math.max(0, i);
  }
  function locate(at) {
    if (chosen?.stops[step].at === at) return;
    if (chosen?.id === "mine" && chosen.stops.some((s) => s.at === at))
      return select(chosen, pickTime(chosen, at), false);
    const book = verses[at].book;
    const matches = stations.get(at);
    const route = matches?.find(({ route: r }) => r === chosen) || matches?.[0];
    if (route) {
      select(route.route, route.i, false);
      if (mobile()) rail = false;
      return;
    }
    chosen = null;
    place = null;
    reset = true;
    // Prefer a named traveler for the chapter. A nearby waypoint is not
    // attributed to this verse. The reading pane keeps its own address.
    const local = [...routes.values()]
      .filter((r) => !r.local)
      .flatMap((track) =>
        track.stops.map((s, i) => ({ track, i, ref: verses[s.at], dist: Math.abs(s.at - at) })),
      )
      .filter(({ ref }) => ref.book === book && ref.c === verses[at].c);
    if (local.length) {
      const closest = local.reduce((a, b) => (b.dist < a.dist ? b : a));
      select(closest.track, closest.i, false);
    } else {
      place = verses[at].tags.find((e) => e.place && e.at) || null;
      follow = !!place;
    }
    rail = !mobile() || !chosen;
  }
  function inspectPlace(e) {
    pause();
    chosen = null;
    place = e;
    follow = !!place?.at;
    reset = true;
    rail = true;
  }
  function resume(sub, id, at, scope) {
    const b = verses[at].book;
    const route = sub === "mine" ? saved() : routes.get(sub);
    if (route) {
      const idx = id !== "" && id != null ? +id : NaN;
      select(route, route.stops[idx]?.at === at ? idx : pickTime(route, at), false);
      staged = !!route.sections?.length && scope === "stage";
      return;
    }
    if (sub != null && sub !== "" && b.journeys[+sub])
      return select(bookTracks.get(b)[+sub], pickTime(bookTracks.get(b)[+sub], at), false);
    if (sub === "places" || sub === "-1" || entities[id]?.place)
      inspectPlace(entities[id]?.place ? entities[id] : null);
    else locate(at);
  }
  function visit(items) {
    pause();
    if (items.length === 1 && chosen) return advance(items[0].i);
    showDialog(
      chosen ? "Visits at this marker" : "Nearby places",
      `<p class="caption">Nearby and repeated locations share a marker at this scale.</p>
    <div class="list">${items
      .slice()
      .sort((a, b) => a.i - b.i)
      .map(
        (p) => `<button class="pick-stop" ${chosen ? `data-step="${p.i}"` : `data-place="${p.site.id}"`}>
    <strong>${chosen ? p.i + 1 + " · " : ""}${esc(p.label)}</strong><span>${esc(chosen ? reference(chosen.stops[p.i].at) : p.site.aliases.join(" · "))}</span></button>`,
      )
      .join("")}</div>`,
    );
  }
  function drawable(t) {
    return t.stops.some(
      ({ site, gap }, i) =>
        i && !gap && site && t.stops[i - 1].site && String(site.at) !== String(t.stops[i - 1].site.at),
    );
  }
  function describe(t) {
    return `<button class="pick-route" data-track="${t.id}"><b>${esc(t.name)}</b><span>${t.stops.length} stops${drawable(t) ? "" : " · No connecting line"}</span>
    <small>${esc(t.title)} · ${esc(t.stops[0].label)} → ${esc(t.stops.at(-1).label)}</small></button>`;
  }
  function findTravelers(tab = "travelers") {
    pause();
    const book = here().book;
    showDialog(
      "Find a journey",
      `<div class="travel-tabs">
    <button aria-pressed="${tab === "travelers"}" data-pick="travelers">Travelers</button>
    <button aria-pressed="${tab === "local"}" data-pick="local">${esc(book.name)}</button>
    <button aria-pressed="${tab === "all"}" data-pick="all">All passages</button>
    </div><input type="search" id="travelerFilter" aria-label="Filter journeys" placeholder="Traveler, other name, book or place…"><div id="routeMatches"></div>`,
    );
    const titles =
      tab === "travelers"
        ? [...routes.values()].filter((r) => !r.local)
        : tab === "local"
          ? bookTracks.get(book)
          : [...routes.values()].filter((r) => r.local);
    const sorted = titles.slice();
    if (tab === "travelers") sorted.sort((a, b) => a.stops[0].at - b.stops[0].at);
    const index = sorted.map((t) =>
      fold(
        [
          t.name,
          ...t.aliases,
          t.title,
          ...t.stops.flatMap((s) => [s.label, s.site?.name, ...(s.site?.aliases || []), reference(s.at)]),
        ].join(" "),
      ),
    );
    const filter = () => {
      const q = fold($("travelerFilter").value);
      const subset = sorted.filter((t, i) => index[i].includes(q));
      if (q) subset.sort((a, b) => Number(fold(b.name).startsWith(q)) - Number(fold(a.name).startsWith(q)));
      const mine = saved();
      $("routeMatches").innerHTML =
        (!q && tab === "travelers" && mine ? describe(mine) : "") +
        (tab === "local"
          ? `<button data-places class="pick-stop">Places in ${esc(book.name)} →</button>`
          : "") +
        (subset.map(describe).join("") ||
          '<p class="caption">No matching journeys. Try another tab or a shorter name.</p>');
    };
    $("travelerFilter").oninput = filter;
    filter();
    if (!mobile()) $("travelerFilter").focus();
  }
  function indexHTML(b) {
    const local = b.places.filter((p) => p.at);
    const places = place && !b.places.includes(place) ? [place, ...b.places] : b.places;
    return `<div class="rail-top"><strong>Explorer</strong>${collapse()}</div>
      <div class="book-index">
      <div class="eyebrow">Place index · ${local.length} mapped</div><h2>${esc(b.name)}</h2>
      <select id="places" aria-label="Inspect a place"><option value="">Inspect a place…</option>${places.map((e) => `<option value="${e.id}" ${e === place ? "selected" : ""}>${esc(e.name)}${!e.at ? " · unplaced" : ""}</option>`).join("")}</select>
      <p class="caption">Place names include recollections and mentions. A mention alone does not show a visit.</p>
      ${place ? mentions(place) : ""}
      <button class="main-trip" data-pick="travelers">Follow a traveler ${icon("pin")}</button>
      <h3>Journeys in ${esc(b.name)}</h3>
      ${
        bookTracks
          .get(b)
          .map(
            (t, j) =>
              `<button class="pick-route" data-route="${j}" data-track="${t.id}"><b>${esc(t.name)}</b><span>${t.stops.length} stops</span><small>${esc(t.stops[0].label)} → ${esc(t.stops.at(-1).label)}</small></button>`,
          )
          .join("") || "<p>No continuous journey in this guide. Choose a traveler to explore other books.</p>"
      }</div>`;
  }
  function collapse() {
    return `<button class="collapse-trip" data-rail aria-label="Collapse itinerary" title="Collapse itinerary">${icon(mobile() ? "cross" : "panel")}</button>`;
  }
  function details() {
    const t = chosen;
    pause();
    showDialog(
      t.name,
      `<div class="eyebrow">${esc(t.title)}</div>
    <p>${esc(t.note)}</p>
    ${t.aliases.length ? `<p class="caption">Also indexed as ${esc(t.aliases.join(", "))}</p>` : ""}
    <h3>Reading the route</h3>
    <p>Arrows join proposed sites in visit order. They do not trace the road or measure the time spent. A regional point can represent a large area. The brighter line leads into the selected stop. Dashed sections lie ahead.</p>
    <p>Buildings may share the nearest city marker. River, district and wilderness names can cover large areas. A personal path uses the sites you select. Its lines cannot establish that anyone made the trip.</p>
    <p>Choose a marker with a plus to see all its visits. An unplaced stop or a break in the account interrupts the line. Turn on Follow to move in close to each stop.</p>
    ${t.sources?.length ? `<h3>Further sources</h3>${t.sources.map((url) => `<p><a href="${esc(url)}" rel="noopener" target="_blank">${esc(new URL(url).hostname + new URL(url).pathname)} ↗</a></p>`).join("")}` : ""}
    <h3>Waypoints</h3>${t.stops.map((s, i) => `<button class="pick-route" data-step="${i}"><b>${i + 1} · ${esc(s.label)}</b><span>${esc(reference(s.at))}</span><small>${esc(s.caption || verses[s.at].step.name)}${s.site ? "" : " · Unplaced"}${s.gap ? " · Break before visit" : ""}</small></button>`).join("")}`,
    );
  }
  function travelHTML(t) {
    const pins = t.stops.filter((s) => s.site);
    let last;
    return `<div class="rail-top"><strong>Explorer</strong><button data-pick="local">${esc(here().book.name)} ›</button>${collapse()}</div>
    <div class="trip-head">
      <button class="choose-trip" data-pick="travelers" title="Change traveler"><span>${esc(t.name)}</span><span>⌄</span></button>
      <div class="trip-title">${esc(t.title)}</div>
      ${
        t.sections?.length
          ? `<select id="tripStage" aria-label="Show a stage of this journey">
        <option value="-1">Full journey · ${t.stops.length} stops</option>
        ${t.sections.map(({ from, to, label }, j) => `<option value="${j}" ${staged && from <= step && step < to ? "selected" : ""}>${from + 1}–${to} · ${esc(label)}</option>`).join("")}
      </select>`
          : ""
      }
      ${!drawable(t) ? '<p class="caption">These visits have no continuous mapped leg. Read them in order below.</p>' : ""}
      <div class="trip-count"><span class="eyebrow">${pins.length} of ${t.stops.length} stops located</span><button data-about>Map key</button></div>
    </div>
    <div class="trip-steps">${t.stops
      .map((s, i) => {
        const v = verses[s.at];
        const segment = t.sections?.find((seg) => seg.from === i);
        const heading = last === v.book ? "" : `<div class="trip-book">${esc(v.book.name)}</div>`;
        last = v.book;
        const gap = !s.site || s.gap || (i && !t.stops[i - 1].site);
        return (
          heading +
          (segment ? `<button class="part-marker" data-part="${i}">${esc(segment.label)}</button>` : "") +
          `<div class="waypoint entry${gap ? " broken" : ""}${s.site ? "" : " unknown"}${i === step ? " active" : ""}" ${i === step ? 'aria-current="step"' : ""}>
         <button class="waypoint-main" data-step="${i}" aria-label="${esc(`Stop ${i + 1}, ${s.label}, ${reference(s.at)}`)}">
           <span class="ordinal">${i + 1}</span><span class="location" ${s.site ? `data-place="${s.site.id}"` : ""}>${esc(s.label)}</span>
           <span class="address">${v.cv}</span>
         </button>
         ${!s.site || s.gap ? `<small>${s.site ? "Break in route" : "Unplaced"}</small>` : ""}
         ${i === step ? `<p>${esc(s.caption || v.step.name)}${t.local && s.site && s.label !== s.site.name ? `<small class="site-hint">Marker · ${esc(s.site.name)}</small>` : ""}</p>` : ""}
      </div>`
        );
      })
      .join("")}</div>
    <div class="trip-actions"><button data-pick="travelers">${icon("pin")}Travelers</button>
      <button data-compose>${icon("branch")}${t.id === "mine" ? "Edit path" : "Link verses"}</button></div>`;
  }
  function dock(t) {
    const s = t.stops[step];
    const playLabel = timer ? "Pause journey" : "Play journey";
    return `<div class="dock-title">
    <strong>${esc(s.label)}${s.site ? (s.gap ? " · Route break" : "") : " · Unplaced"}</strong>
    <button class="ref-link" data-reading>${esc(reference(s.at))} ↗</button></div>
    <div class="playback">
      <button title="Previous stop" aria-label="Previous stop" data-shift="-1" ${step === 0 ? "disabled" : ""}>‹</button>
      <button id="tripPlay" aria-label="${playLabel}" data-play>${icon(timer ? "pause" : "play")}</button>
      <button title="Next stop" aria-label="Next stop" data-shift="1" ${step === t.stops.length - 1 ? "disabled" : ""}>›</button>
      <input aria-label="Journey stop" type="range" id="scrub" min="1" max="${t.stops.length}" value="${step + 1}" style="--progress:${(step * 100) / (t.stops.length - 1)}%">
      <span>${step + 1} / ${t.stops.length}</span><button class="follow-trip" data-follow aria-pressed="${follow}">Follow</button>
    </div>
    <p class="mobile-caption">${esc(s.caption || verses[s.at].step.name)}${t.local && s.site && s.label !== s.site.name ? ` · Marker at ${esc(s.site.name)}` : ""}</p>`;
  }
  function update() {
    const t = chosen,
      b = here().book,
      s = t?.stops[step];
    document.body.classList.toggle("reading-map", showReader && !mobile());
    $("readMap").setAttribute("aria-pressed", String(showReader));
    if (!$("mapbox")) {
      $("detail").innerHTML =
        `<div id="mapbox"></div><aside id="itinerary" aria-label="Journey explorer"></aside>
      <button id="showRail" data-rail></button><div id="tripBottom"></div>`;
      canvas = drawBibleMap($("mapbox"), terrain, {
        esc,
        icon,
        onVisits: visit,
        onPlace: inspect,
        onFit: () => {
          follow = false;
          reset = true;
          update();
        },
      });
      reset = true;
    }
    const aside = $("itinerary");
    const old = aside.querySelector(".trip-steps")?.scrollTop || 0;
    const focused =
      aside.contains(document.activeElement) || $("tripBottom").contains(document.activeElement)
        ? document.activeElement
        : null;
    const controls = focused?.getAttribute("aria-label");
    aside.hidden = !rail;
    aside.innerHTML = t ? travelHTML(t) : indexHTML(b);
    $("showRail").hidden = rail;
    $("showRail").setAttribute("aria-label", "Open itinerary");
    $("showRail").innerHTML =
      icon("panel") +
      `<span>${t ? esc(t.name) : esc(b.name)}</span><small>${t ? t.stops.length + " stops" : "Places"}</small>`;
    const holder = $("tripBottom");
    if (t) {
      // Leave the range in the document for the entire drag. Only its
      // surrounding text changes as a new verse comes into view.
      if (!$("scrub") || reset) holder.innerHTML = `<div id="tripDock">${dock(t)}</div>`;
      else {
        const template = document.createElement("template");
        template.innerHTML = dock(t);
        const previous = $("scrub");
        const slider = template.content.querySelector("#scrub");
        previous.value = slider.value;
        previous.style.cssText = slider.style.cssText;
        for (const selector of [".dock-title", ".mobile-caption", ".playback > span"]) {
          holder.querySelector(selector).innerHTML = template.content.querySelector(selector).innerHTML;
        }
        for (const button of holder.querySelectorAll(".playback button")) {
          const fresh = template.content.querySelector(
            button.id
              ? "#" + button.id
              : button.dataset.shift
                ? `[data-shift="${button.dataset.shift}"]`
                : "[data-follow]",
          );
          button.disabled = fresh.disabled;
          button.innerHTML = fresh.innerHTML;
          for (const attr of ["aria-label", "aria-pressed"])
            if (fresh.hasAttribute(attr)) button.setAttribute(attr, fresh.getAttribute(attr));
        }
      }
      const list = aside.querySelector(".trip-steps");
      list.scrollTop = reset ? 0 : old;
      const node = list.querySelector(".active");
      if (rail && node && (!reset || step > 0)) {
        const rect = node.getBoundingClientRect(),
          bounds = list.getBoundingClientRect();
        if (rect.top < bounds.top || rect.bottom > bounds.bottom)
          list.scrollTop += rect.top - bounds.top - list.clientHeight * 0.33;
      }
    } else holder.replaceChildren();
    if (controls && !focused.isConnected)
      $("detail")
        .querySelector(`[aria-label="${CSS.escape(controls)}"]`)
        ?.focus({ preventScroll: true });
    const section = staged && t?.sections?.find(({ from, to }) => from <= step && step < to);
    const layout = [rail, showReader, mobile(), section?.from].join("-");
    canvas.update(
      {
        section,
        places: b.places,
        stops: t?.stops || [],
        focus: s?.site || place,
        index: t ? step : -1,
        follow: follow && !!(t ? s?.site : place?.at),
      },
      reset || lastLayout !== layout,
    );
    lastLayout = layout;
    reset = false;
  }
  function leave() {
    pause();
    canvas?.destroy();
    canvas = null;
    if ($("mapbox")) $("detail").replaceChildren();
    document.body.classList.remove("reading-map");
  }
  function read() {
    pause();
    if (mobile()) return readText(chosen?.stops[step].at ?? current());
    showReader = !showReader;
    if (showReader && window.innerWidth < 1080) rail = false;
    openMap(current());
  }
  function header(map) {
    $("mapStyles").hidden = !map;
    $("readMap").hidden = !map || mobile();
    document.body.classList.toggle("map-view", map);
    if (!map) leave();
  }
  function render() {
    const at = current();
    if (chosen && chosen.stops[step].at !== at) {
      const i = chosen.stops.findIndex((s) => s.at === at);
      if (i !== -1) step = i;
      else if (!chosen.stops.some((s) => verses[s.at].book === here().book)) locate(at);
    }
    update();
  }
  function fragment() {
    return chosen ? [chosen.id, step, ...(staged ? ["stage"] : [])] : ["places", place?.id ?? ""];
  }

  const { edit, saved } = buildVersePath({
    $,
    esc,
    fold,
    icon,
    showDialog,
    books,
    verses,
    stations,
    entities,
    reference,
    chosen: () => chosen,
    visit: () => chosen?.stops[step],
    at: current,
    select,
    inspect: (b) => [...routes.values()].filter((t) => t.stops.some((s) => verses[s.at].book === b)),
  });
  $("travelers").onclick = () => findTravelers();
  $("startPath").onclick = () => {
    pause();
    edit();
  };
  $("readMap").onclick = read;
  document.addEventListener("click", (event) => {
    const el = event.target.closest("button");
    if (!el) return;
    const d = el.dataset;
    if (d.track) {
      const t = d.track === "mine" ? saved() : routes.get(d.track);
      if (t) {
        const ref = d.ref != null && d.ref !== "" ? +d.ref : null;
        const st = d.step != null && d.step !== "" ? +d.step : null;
        const target =
          st != null && Number.isInteger(st) && t.stops[st] && (ref == null || t.stops[st].at === ref)
            ? st
            : t === chosen && ref != null && t.stops[step].at === ref
              ? step
              : ref != null
                ? pickTime(t, ref)
                : 0;
        select(t, target);
      }
    } else if (d.step != null) {
      close();
      if (mobile()) rail = false;
      advance(+d.step);
    } else if (d.pick) findTravelers(d.pick);
    else if (d.places != null) {
      close();
      inspectPlace(null);
      openMap(current());
    } else if (d.part != null) {
      staged = true;
      follow = false;
      reset = true;
      if (mobile()) rail = false;
      advance(+d.part);
    } else if (d.compose != null) {
      pause();
      edit();
    } else if (d.about != null) details();
    else if (d.style) {
      $("detail").dataset.style = d.style;
      for (const btn of $("styles").children) btn.setAttribute("aria-pressed", String(btn === el));
    } else if (d.shift) advance(step + +d.shift);
    else if (d.rail != null) {
      rail = !rail;
      update();
    } else if (d.follow != null) {
      follow = !follow;
      reset = true;
      update();
    } else if (d.play != null) play();
    else if (d.reading != null) {
      if (mobile()) read();
      else {
        pause();
        showReader = true;
        if (window.innerWidth < 1080) rail = false;
        openMap(chosen.stops[step].at);
      }
    }
  });
  document.addEventListener("change", (e) => {
    if (e.target.id !== "tripStage") return;
    staged = +e.target.value !== -1;
    follow = false;
    reset = true;
    if (mobile()) rail = false;
    advance(staged ? chosen.sections[+e.target.value].from : step);
  });
  document.addEventListener("input", (e) => {
    if (e.target.id === "scrub") advance(+e.target.value - 1);
  });
  document.addEventListener("keydown", (e) => {
    if (
      !chosen ||
      !$("mapbox") ||
      $("dialog").open ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      e.target.matches("input,select,textarea")
    )
      return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      advance(step + (e.key === "ArrowRight" ? 1 : -1));
    } else if (e.key === " " && !e.target.closest("button,a")) {
      e.preventDefault();
      play();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  window.matchMedia("(max-width:800px)").addEventListener("change", () => {
    rail = !mobile();
    if ($("mapbox")) update();
  });

  return { resume, locate, inspectPlace, forSearch, forVerse, header, render, fragment, pause, read };
}
