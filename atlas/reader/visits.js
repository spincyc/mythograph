// Public links use an editor's key. Legacy stops remain selectable by their
// position in the loaded route, without publishing a fragile ordinal.
((MR) => {
  const { $, esc } = MR;

  function findVisit(world, id) {
    for (const book of world.books) {
      for (const route of book.routes) {
        const index = route.visits?.findIndex(v => v.id === id);
        if (index >= 0) return { book, route, index };
      }
    }
    return null;
  }

  function selectVisit({ book, route, index }) {
    if (MR.hasFamilyTours?.() && MR.dynamicViewKey()) MR.resetDynamicView({ refit: false });
    MR.routes = [];
    MR.previousName = route.name;
    MR.setBook(book);
    // The dynamic bar replaces the map's journey dock. Open the actual
    // event or person and select the requested occurrence in its callout.
    const visit = route.visits?.[index];
    const { nodes, events } = MR.data.geography;
    const mark = visit && (nodes || events)?.find(entry => entry.name === visit.place);
    if (mark) {
      const target = nodes ? { diagNode: mark.id } : { diagEvent: mark.id };
      return MR.focusDiagramEntry({ ...target, visitId: visit.id });
    }
    const phone = window.innerWidth <= 720;
    if (phone && !MR.dom.drawer.inert) $("drawerClose").click();
    // A journey opens whole, and a link to one of its later stops opens there. A phone goes to
    // the stop itself in any case: the whole journey would leave its words too small to read.
    const near = index > (phone ? -1 : 0);
    MR.showStop(index, near);
    if (route.visits && !near) MR.fit(MR.frame, false);
    $("step").focus({ preventScroll: true });
    if (!MR.dom.drawer.inert) $("record").querySelector(".selected")?.scrollIntoView({ block: "center" });
  }

  function visitLinks(hit) {
    const actions = [];
    if (hit.item?.meta?.eventId) {
      const id = hit.item.meta.eventId;
      const timeline = MR.shelfItems.find(w => w.geography?.events?.some(e => e.id === id));
      if (timeline) actions.push([MR.formatHashRoute(timeline.id, { event: id }), "Open on the timeline"]);
    }
    const own = hit.event ? { event: hit.event.id } : hit.item ? { item: hit.item.id } : null;
    if (own) {
      const target = MR.formatHashRoute(MR.data.id, own);
      for (const world of MR.shelfItems) for (const book of world.books) for (const route of book.routes) {
        for (const visit of route.visits || []) {
          if (visit.links.some(link => link.hash === target)) {
            actions.push([MR.formatHashRoute(world.id, { visit: visit.id }), [visit.label, visit.place].filter(Boolean).join(" · ")]);
          }
        }
      }
    }
    return actions.map(([hash, label]) => `<a class="scene-link" href="${esc(hash)}">${esc(label)} ↗</a>`).join("");
  }

  // Offer only what the reader could open: a sheet in this edition, and a mark
  // or stop in a volume already read.
  function reachable(hash) {
    const { worldId, params } = MR.parseHashRoute(hash);
    const sheet = MR.worldsById.get(worldId);
    if (!sheet) return false;
    const view = MR.shown(sheet);
    if (view === sheet || !view.geography) return true;
    const g = view.geography;
    return !(params.event && !g.events?.some(e => e.id === params.event)) &&
      !(params.node && !g.nodes?.some(n => n.id === params.node)) &&
      !(params.visit && !findVisit(view, params.visit)) &&
      !(params.item && !(Array.isArray(g.spec) && g.spec.some(m => m.id === params.item)));
  }

  function passages(visit, book) {
    const refs = visit.refs.map(i => MR.link(book.sources[i], i)).join("");
    return refs ? `<details><summary>Passage and sources</summary>
      <div class="claim-links">${refs}</div></details>` : "";
  }

  function told(visit) {
    const links = visit.links.filter(link => reachable(link.hash))
      .map(link => `<a class="scene-link" href="${esc(link.hash)}">${esc(link.label)} ↗</a>`).join("");
    const head = [visit.label && `<strong>${esc(MR.capital(visit.label))}</strong>`, esc(visit.locator)].filter(Boolean).join(" · ");
    const more = visit._later ? `<p class="later-note">More is told in ${esc(visit._later)}.</p>` : "";
    return `${head}${visit.note ? `
      <p>${esc(visit.note)}</p>` : ""}${more}${links}`;
  }

  const evidence = (visit, book) => told(visit) + passages(visit, book);

  // The stop of a tour on the card of an event or a person. top goes before what the card tells,
  // so that the way on and the story are both in view, and foot after it. rest holds the other
  // tours that pass here.
  function tourReadings(hit) {
    const mark = hit.node || hit.event, out = { top: "", foot: "", rest: "", told: false };
    if (!mark) return out;
    for (const book of MR.data.books) for (const route of book.routes) {
      if (!route.visits) continue;
      const linkTo = (other, rel, sign) => {
        if (!other) return `<span class="tour-step" aria-hidden="true">${sign}</span>`;
        const hash = MR.formatHashRoute(MR.data.id, { visit: other.id }), says = esc(`${rel === "prev" ? "Previous" : "Next"} · ${other.place}`);
        return `<a class="tour-step" rel="${rel}" href="${esc(hash)}" title="${says}" aria-label="${says}">${sign}</a>`;
      };
      route.visits.forEach((visit, i) => {
        if (visit.place !== mark.name) return;
        const where = `${esc(route.name)} · ${i + 1} of ${route.visits.length}`;
        if (visit.id === hit.visitId) {
          out.top = `<div class="tour-line"><span>${where}</span>${linkTo(route.visits[i - 1], "prev", "‹")}${linkTo(route.visits[i + 1], "next", "›")}</div>
          <div class="tour-told">${told(visit)}</div>`;
          out.foot = `<div class="tour-told">${passages(visit, book)}</div>`;
          out.told = Boolean(visit.note);
        } else out.rest += `<details class="tour-reading"><summary>${where}</summary>
          ${evidence(visit, book)}
        </details>`;
      });
    }
    return out;
  }

  function renderVisit(route) {
    const box = $("visitEvidence");
    const visit = route?.visits?.[MR.current];
    box.hidden = !visit;
    if (visit) box.innerHTML = evidence(visit, route._books[0]);
    else box.replaceChildren();
    if (visit || MR.parseHashRoute().params.visit) {
      MR.updateUrlHash(MR.data.id, { replace: true, params: visit ? { visit: visit.id } : null });
    }
  }

  // Begin where a new reader begins, with a tour before a person's whole way, and name the journey without telling it.
  function renderOpening(world) {
    const start = $("visitOpening");
    const order = MR.readingOrder(world.title);
    const at = b => MR.volumeAt(b.title, world.title) < 0 ? order.length : MR.volumeAt(b.title, world.title);
    const books = [...world.books].sort((a, b) => at(a) - at(b));
    const book = books.find(b => b.routes.some(r => r.visits));
    const route = book?.routes.find(r => r.visits && MR.guided(r)) || book?.routes.find(r => r.visits);
    const pill = $("startPill");
    start.hidden = pill.hidden = !route;
    if (!route) return;
    start.href = MR.formatHashRoute(world.id, { visit: route.visits[0].id });
    const where = book.title === world.title || route.name.includes(book.title) ? "" : ` <span>in ${esc(book.title)}</span>`;
    start.innerHTML = `<span class="opening-kicker">Start here</span><span class="opening-body">${esc(route.name)}${where}</span><span class="opening-cta">Follow, ${route.visits.length} ${route.visits.length === 1 ? "stop" : "stops"} →</span>`;
    start.title = "Follow " + route.name;
    pill.href = start.href;
    pill.title = start.title;
    pill.innerHTML = `<svg aria-hidden="true"><use href="#play"/></svg><b>Start here</b><span>${esc(route.name)}</span><small>${route.visits.length} ${route.visits.length === 1 ? "stop" : "stops"}</small>`;
  }

  // ── Places ──

  // A painted name counts as a place when it has something of its own to tell.
  const speaking = p => Object.keys(p.titles || {}).filter(n => p.about?.[n]?.note || p.about?.[n]?.holds);
  const drawnPlaces = p => [...new Set([...Object.keys(p.settlements || {}), ...Object.keys(p.estimates || {}), ...Object.keys(p.details || {}), ...speaking(p)])];
  const placeId = (world, name) => world.places?.ids?.[name];

  function placeNamed(world, slug) {
    const wanted = MR.slug(slug);
    return drawnPlaces(world.places).find(n => MR.slug(n) === wanted || placeId(world, n) === slug) || "";
  }

  // Is this the same place, by shared id or, on an older sheet, by name?
  function samePlace(world, name, otherWorld, other) {
    const a = placeId(world, name), b = placeId(otherWorld, other);
    return a && b ? a === b : MR.fold(name) === MR.fold(other);
  }

  // Everything that happens at one place, grouped by volume in reading order.
  function happenings(name, world = MR.data) {
    const order = MR.readingOrder(world.title);
    const byVolume = new Map(), here = new Set([name, ...(world.places?.about?.[name]?.holds || [])]);
    const inside = place => place !== name ? place : "";
    const add = (volume, line) => {
      if (!byVolume.has(volume)) byVolume.set(volume, []);
      byVolume.get(volume).push(line);
    };
    const linked = new Set();
    world.books.forEach(book => {
      if (book.unit === "overview" && world.books.length > 1) return;
      for (const route of book.routes) route.stops.forEach((stop, i) => {
        const visit = route.visits?.[i];
        if (!here.has(stop) && !(visit && here.has(visit.place))) return;
        for (const link of visit?.links || []) linked.add(link.hash);
        add(book.title, { who: route.name, what: visit?.label || "", place: inside(here.has(stop) ? stop : visit.place), hash: visit
          ? MR.formatHashRoute(world.id, { visit: visit.id })
          : MR.formatHashRoute(world.id, { volumes: MR.formatVolumes(world, [book]), journey: MR.slug(route.name),
            at: MR.slug(stop) + (route.stops.slice(0, i).includes(stop) ? "~" + (route.stops.slice(0, i).filter(s => s === stop).length + 1) : "") }) });
      });
    });
    const ids = [...here].map(n => placeId(world, n)).filter(Boolean);
    for (const sheet of MR.companionsFor(world)) {
      for (const event of sheet.geography?.events || []) {
        const here = event.place_ids ? event.place_ids.some(id => ids.includes(id)) : MR.eventNames?.(event, name);
        const hash = MR.formatHashRoute(sheet.id, { event: event.id });
        if (!here || linked.has(hash)) continue;
        const books = [...(event.books || [])].sort((a, b) => order.indexOf(a) - order.indexOf(b));
        add(books[0] || "", { event: true, who: event.date || "", what: event.name, hash });
      }
    }
    const at = t => MR.volumeAt(t, world.title) < 0 ? order.length : MR.volumeAt(t, world.title);
    return [...byVolume].sort((a, b) => at(a[0]) - at(b[0])).map(([volume, lines]) => ({ volume, lines }));
  }

  function alsoDrawn(name, world = MR.data) {
    return MR.companionsFor(world).filter(w => !MR.isDynamicChart(w)).flatMap(w => {
      const other = drawnPlaces(w.places || {}).find(n => samePlace(world, name, w, n));
      return other ? [{ world: w, name: other }] : [];
    });
  }

  function placeCard(name) {
    const w = MR.data;
    const parent = w.places.within?.[name], about = w.places.about?.[name];
    const groups = happenings(name);
    const chosen = new Set(MR.selectedBooks.map(b => b.title));
    const line = l => `<a class="place-line${l.event ? " is-event" : ""}" href="${esc(l.hash)}"><b>${esc(l.what || l.who)}</b>${l.what && l.who || l.place ? `<small>${esc([l.what && l.who, l.place].filter(Boolean).join(" · "))}</small>` : ""}</a>`;
    const several = groups.length > 1 || MR.readingOrder().length > 1;
    const body = groups.map(({ volume, lines }) => {
      const open = !chosen.size || chosen.has(volume) || groups.length === 1;
      return !several || !volume ? lines.map(line).join("")
        : `<details class="place-volume"${open ? " open" : ""}><summary>${esc(volume)} <span class="sec-count">${lines.length}</span></summary>${lines.map(line).join("")}</details>`;
    }).join("");
    const also = alsoDrawn(name).map(o =>
      `<a class="also-row" href="${esc(MR.formatHashRoute(o.world.id, { place: MR.slug(o.name) }))}"><span class="chart-dot ${esc(MR.chartKeyFor(o.world))}" aria-hidden="true"></span><span>${esc(MR.shortMapLabel(o.world))}</span></a>`).join("");
    return (parent ? `<p class="diag-meta">Within ${esc(parent)}</p>` : "") +
      (about?.note ? `<p class="place-note">${esc(about.note)}</p>${about.locator ? `<p class="diag-meta">${esc(about.locator)}</p>` : ""}` : "") +
      (body || about?.note && !MR.readThrough() ? body : `<p class="muted-meta">${MR.readThrough() ? "Nothing in the volumes you have read is set here." : "No journey or dated event is recorded here."}</p>`) +
      (also ? `<div class="also-on"><h3>Also on</h3>${also}</div>` : "");
  }

  // The list of places, for a reader who would rather read than hunt.
  function renderPlaces() {
    const box = $("places");
    if (!box) return;
    const names = MR.isDynamicChart() || MR.data._closed ? [] : drawnPlaces(MR.data.places);
    box.hidden = names.length < 2;
    if (box.hidden) return;
    $("placesCount").textContent = String(names.length);
    $("placeFilter").value = "";
    const visits = new Map();
    for (const b of MR.data.books) for (const r of b.routes) for (const s of r.stops) visits.set(s, (visits.get(s) || 0) + 1);
    const rows = names.sort((a, b) => a.localeCompare(b));
    const draw = () => {
      const q = MR.fold($("placeFilter").value);
      $("placeList").innerHTML = rows.filter(n => MR.fold(n).includes(q)).map(n =>
        `<button type="button" data-place="${esc(n)}"><span>${esc(n)}</span>${visits.has(n) ? `<small>${visits.get(n)}</small>` : ""}</button>`).join("") ||
        '<div class="roster-empty">No matching places.</div>';
    };
    $("placeFilter").oninput = draw;
    $("placeList").onclick = e => {
      const name = e.target.closest("[data-place]")?.dataset.place;
      if (name) MR.openPlace(name, { focus: true });
    };
    draw();
  }

  Object.assign(MR, { findVisit, selectVisit, visitLinks, tourReadings, renderVisit, renderOpening,
    reachable, placeNamed, placeId, drawnPlaces, happenings, placeCard, renderPlaces });
})(_MR);
