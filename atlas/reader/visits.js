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

  function renderVisit(route) {
    const box = $("visitEvidence");
    const visit = route?.visits?.[MR.current];
    box.hidden = !visit;
    if (visit) {
      const refs = visit.refs.map(i => MR.link(route._books[0].sources[i], i)).join("");
      const links = visit.links.filter(link => MR.worldsById.has(MR.parseHashWorldId(link.hash)))
        .map(link => `<a class="scene-link" href="${esc(link.hash)}">${esc(link.label)} ↗</a>`).join("");
      box.innerHTML = `<strong>${esc(visit.label)}</strong> · ${esc(visit.locator)}
        <p>${esc(visit.note)}</p>${links}<details><summary>Passage and sources</summary>
        <div class="claim-links">${refs}</div></details>`;
    } else box.replaceChildren();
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
    start.textContent = route.note || route.name;
    start.title = "Follow " + route.name;
  }

  Object.assign(MR, { findVisit, selectVisit, visitLinks, renderVisit, renderOpening });
})(_MR);
