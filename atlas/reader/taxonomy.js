// Optional collection facets and paired readings, keyed by catalogue ID.
// A collection's first sheet can have a different ID (e.g. Solar Cycle → Urth).
((MR) => {
  const { $, esc, option, count, fold } = MR;
  const facets = {
    tradition: "Tradition", era: "Era", spatialScale: "Scale", temporalGeometry: "Time", visualForms: "Visual form",
  };

  function label(value) {
    const century = ["nineteenth", "twentieth", "twenty-first"].includes(value);
    const name = century ? value : value.replaceAll("-", " ");
    return name[0].toUpperCase() + name.slice(1) + (century ? " century" : "");
  }

  MR.bindTaxonomy = function bindTaxonomy() {
    const trigger = $("openTaxonomy");
    const inline = $("taxonomy-data");
    const url = MR.atlasData._taxonomyUrl;
    if (!trigger || !(inline || url)) return;
    trigger.hidden = false;
    const dialog = document.createElement("dialog");
    dialog.id = "taxonomyDialog";
    dialog.setAttribute("aria-labelledby", "browseTitle");
    dialog.innerHTML = `
      <div class="browse-heading">
        <h3 id="browseTitle">Browse the atlas</h3>
        <button class="quiet-btn" type="button" id="browseClose">Close</button>
      </div>
      <div id="browseBody"></div>`;
    document.body.append(dialog);
    const body = $("browseBody");
    const close = $("browseClose");
    let loading;
    let collections;
    let opening;
    let paired = false;

    async function load() {
      if (inline) return JSON.parse(inline.textContent);
      const response = await fetch(url);
      if (!response.ok) throw new Error("Catalogue unavailable");
      return response.json();
    }

    function witness(id, ref) {
      const title = collections.get(id).title;
      const link = /^https:\/\//i.test(ref.url)
        ? `<a href="${esc(ref.url)}" target="_blank" rel="noopener">${esc(ref.locator)} ↗</a>`
        : esc(ref.locator);
      return `<div><button type="button" data-collection="${esc(id)}">${esc(title)} →</button>${link}</div>`;
    }

    function render(data) {
      const { vocabulary, heritageLinks } = data;
      const rows = data.collections;
      collections = new Map(rows.map(row => [row.id, row]));
      const traditions = [...new Set(rows.map(row => row.tradition))].sort();
      const neighbors = rows.filter(row => heritageLinks.some(h => h.from === row.id || h.to === row.id));
      body.innerHTML = `
        <div class="browse-switch" role="group" aria-label="Browse by">
          <button id="browseWorks" type="button">Collections</button>
          <button id="browsePairs" type="button">Paired readings (${heritageLinks.length})</button>
        </div>
        <form id="browseFilters">
          <input type="search" name="query" aria-label="Find a title or tradition" placeholder="Find a title…">
          <button class="quiet-btn" type="reset">Reset</button>
          ${Object.entries(facets).map(([key, title]) => {
            const values = key === "tradition" ? traditions : vocabulary[key];
            return `<label>${title}<select name="${key}">${option("", "Any")}
              ${values.map(v => option(v, key === "tradition" ? v : label(v))).join("")}</select></label>`;
          }).join("")}
        </form>
        <div id="browseReadings">
          <label>Readings involving<select id="browseNeighbor">${option("", "All works")}
            ${neighbors.map(row => option(row.id, row.title)).join("")}</select></label>
          <p>Read the passages in either order. Primary evidence describes details in the cited texts. Inferred links suggest an editorial comparison.</p>
        </div>
        <p id="browseCount" role="status"></p>
        <div id="browseResults"></div>`;

      const form = $("browseFilters");
      const neighbor = $("browseNeighbor");
      function update() {
        cancel();
        $("browseWorks").setAttribute("aria-pressed", !paired);
        $("browsePairs").setAttribute("aria-pressed", paired);
        form.hidden = paired;
        $("browseReadings").hidden = !paired;
        const fields = new FormData(form);
        const query = fold(fields.get("query"));
        const found = paired ? heritageLinks.filter(h => !neighbor.value || [h.from, h.to].includes(neighbor.value))
          : rows.filter(row => fold([row.id, row.title, row.tradition].join(" ")).includes(query)
            && Object.keys(facets).every(key => !fields.get(key) || [row[key]].flat().includes(fields.get(key))));
        $("browseCount").textContent = count(found.length, paired ? "paired reading" : "collection");
        $("browseResults").innerHTML = found.map(row => {
          if (paired) {
            return `<article data-reading="${esc(row.id)}">
              <h4>${esc(label(row.kind))} · ${esc(label(row.evidence))}</h4>
              <p>${esc(row.claim)}</p>
              <div class="browse-witnesses">${witness(row.from, row.fromRef)}${witness(row.to, row.toRef)}</div>
            </article>`;
          }
          const links = heritageLinks.filter(h => h.from === row.id || h.to === row.id);
          return `<div class="browse-row">
            <button type="button" data-collection="${esc(row.id)}">
              <strong>${esc(row.title)} →</strong>
              <span>${esc(row.tradition)} · ${esc(label(row.era))}</span>
            </button>
            ${links.length ? `<button type="button" class="quiet-btn" data-related="${esc(row.id)}"
              aria-label="Paired readings for ${esc(row.title)}">${count(links.length, "paired reading")}</button>` : ""}
          </div>`;
        }).join("");
      }
      form.oninput = update;
      form.onsubmit = event => event.preventDefault();
      form.onreset = () => queueMicrotask(update);
      neighbor.onchange = update;
      $("browseWorks").onclick = () => { paired = false; update(); };
      $("browsePairs").onclick = () => { paired = true; neighbor.value = ""; update(); };
      update();
    }

    async function show(snapshot) {
      if (snapshot) trigger.focus({ preventScroll: true });
      if (!dialog.open) dialog.showModal();
      if (!collections) {
        body.innerHTML = '<p role="status">Loading collections…</p>';
        try {
          loading ||= load();
          const data = await loading;
          if (!collections) render(data);
        } catch {
          loading = collections = null;
          body.innerHTML = '<p role="alert">Could not load the collection index. Close and reopen to retry.</p>';
          return;
        }
      }
      if (!dialog.open) return;
      if (snapshot) {
        const form = $("browseFilters");
        for (const [key, value] of Object.entries(snapshot.fields)) form.elements.namedItem(key).value = value;
        paired = snapshot.paired;
        $("browseNeighbor").value = snapshot.neighbor;
        form.oninput();
        const target = [...body.querySelectorAll("[data-collection]")].find(button =>
          button.dataset.collection === snapshot.collection && button.closest("article")?.dataset.reading === snapshot.reading);
        target?.focus({ preventScroll: true });
        body.scrollTop = snapshot.top;
      }
    }

    body.onclick = async event => {
      const button = event.target.closest("button");
      if (button?.dataset.related) {
        $("browsePairs").click();
        const neighbor = $("browseNeighbor");
        neighbor.value = button.dataset.related;
        neighbor.onchange();
        neighbor.focus();
        return;
      }
      const collection = button?.dataset.collection;
      if (!collection) return;
      const { worldId } = collections.get(collection);
      opening = button;
      await MR.openReading("#" + worldId, {
        beforeCommit() {
          const taxonomyReturn = {
            collection, paired, top: body.scrollTop, neighbor: $("browseNeighbor").value,
            fields: Object.fromEntries(new FormData($("browseFilters"))),
            reading: button.closest("article")?.dataset.reading,
          };
          history.replaceState({ ...history.state, taxonomyReturn }, "");
          opening = null;
          dialog.close();
        },
      });
      if (opening === button) opening = null;
    };
    function cancel() {
      if (opening) MR.navToken++;
      opening = null;
    }
    close.onclick = () => { cancel(); dialog.close(); };
    dialog.oncancel = cancel;
    window.addEventListener("hashchange", () => { if (dialog.open && location.hash) dialog.close(); });
    trigger.onclick = () => show();
    MR.restoreTaxonomy = () => {
      const { taxonomyReturn, ...state } = history.state;
      history.replaceState(state, "");
      return show(taxonomyReturn);
    };
  };
})(_MR);
