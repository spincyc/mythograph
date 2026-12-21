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
    if (MR.activeSeries !== book.series) MR.selectSeries(book.series, book.title);
    else MR.setBook(book);
    // The dynamic bar replaces the map's journey dock. Open the actual
    // event or person and select the requested occurrence in its callout.
    const visit = route.visits?.[index];
    const { nodes, events } = MR.data.geography;
    const mark = visit && (nodes || events)?.find(entry => entry.name === visit.place);
    if (mark) {
      const target = nodes ? { diagNode: mark.id } : { diagEvent: mark.id };
      return MR.focusDiagramEntry({ ...target, visitId: visit.id });
    }
    MR.showStop(index, false);
    if (window.innerWidth <= 720 && !MR.dom.drawer.inert) $("drawerClose").click();
    if (route.visits) MR.fit(MR.frame, false);
    $("step").focus({ preventScroll: true });
    if (!MR.dom.drawer.inert) $("record").querySelector(".selected")?.scrollIntoView({ block: "nearest" });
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
            actions.push([MR.formatHashRoute(world.id, { visit: visit.id }), visit.label + " · " + visit.place]);
          }
        }
      }
    }
    return actions.map(([hash, label]) => `<a class="scene-link" href="${esc(hash)}">${esc(label)} ↗</a>`).join("");
  }

  function evidence(visit, book) {
    const refs = visit.refs.map(i => MR.link(book.sources[i], i)).join("");
    const links = visit.links.filter(link => MR.worldsById.has(MR.parseHashWorldId(link.hash)))
      .map(link => `<a class="scene-link" href="${esc(link.hash)}">${esc(link.label)} ↗</a>`).join("");
    return `<strong>${esc(visit.label)}</strong> · ${esc(visit.locator)}
      <p>${esc(visit.note)}</p>${links}<details><summary>Passage and sources</summary>
      <div class="claim-links">${refs}</div></details>`;
  }

  function tourReadings(hit) {
    const mark = hit.node || hit.event;
    if (!mark) return "";
    const readings = [];
    for (const book of MR.data.books) for (const route of book.routes) {
      if (!route.visits) continue;
      const linkTo = (other, label) => {
        if (!other) return "";
        const hash = MR.formatHashRoute(MR.data.id, { visit: other.id });
        return `<a class="scene-link" href="${esc(hash)}">${label} · ${esc(other.place)}</a>`;
      };
      route.visits.forEach((visit, i) => {
        if (visit.place !== mark.name) return;
        const selected = visit.id === hit.visitId;
        const reading = `<details class="tour-reading"${selected ? " open" : ""}>
          <summary>${esc(route.name)} · ${i + 1} of ${route.visits.length}</summary>
          ${evidence(visit, book)}
          ${linkTo(route.visits[i - 1], "Previous")}${linkTo(route.visits[i + 1], "Next")}
        </details>`;
        if (selected) readings.unshift(reading);
        else readings.push(reading);
      });
    }
    return readings.join("");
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

  function renderOpening(world) {
    const start = $("visitOpening");
    const route = world.books.flatMap(b => b.routes).find(r => r.visits);
    start.hidden = !route;
    if (!route) return;
    start.href = MR.formatHashRoute(world.id, { visit: route.visits[0].id });
    start.innerHTML = `<span class="opening-kicker">Guided reading</span><span class="opening-body">${esc(route.note || route.name)}</span><span class="opening-cta">Follow route →</span>`;
    start.title = "Follow " + route.name;
  }

  Object.assign(MR, { findVisit, selectVisit, visitLinks, tourReadings, renderVisit, renderOpening });
})(_MR);
