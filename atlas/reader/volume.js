// One work's figures, with notes and a searchable index of every entry in the
// one on show. Selecting an entry in any of the three moves the others.
((MR) => {
  const { $, esc, fold, option } = MR;
  const { names, figure, opening, locator } = MR.volume;
  // A form can name the entries that one entry leads to, say how to begin, and
  // ask for a scrolling frame. Without them it keeps its index and buttons.
  const { links = {}, hints = {}, tall = new Set(["lives"]) } = MR.sourceFigure;

  function bind(plates, { view: wanted, point }) {
    const root = $("volumePlates"), last = new Map();
    const holds = p => p.data[p.view].findIndex(r => r.key === point);
    let view, work, aid, data, rows, i, small, box, list, input;
    const source = n => {
      const [title, url] = aid.sources[n - 1];
      return url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a>` : esc(title);
    };
    const address = () => "#work/" + work.id + "?view=" + view + "&point=" + rows[i].key;

    function open(plate) {
      ({ view, work, data } = plate);
      ({ aid } = work);
      rows = data[view];
      root.innerHTML = (plates.length < 2 ? "" : `<div class="work-parts" role="group" aria-label="Figures">${plates.map(p =>
        `<button type="button" data-layer="${p.view}" aria-pressed="${p === plate}">${esc(names[p.view])}</button>`).join("")}</div>`) +
      `<div class="volume-spread">
        <div class="volume-left">
          <div id="volumeFigure"></div>
          <div class="volume-bar"><span id="volumeHint">${esc(hints[view] || "Select a mark to read about it.")}</span>
            <button type="button" id="volumeSave">Save SVG ↓</button></div>
        </div>
        <section class="volume-note" aria-label="Selected entry">
          <div class="volume-bar">
            <button type="button" id="volumePrev" aria-label="Previous entry">←</button>
            <span id="volumeCount"></span><button type="button" id="volumeNext" aria-label="Next entry">→</button>
          </div>
          <div id="volumeDetail" aria-live="polite"></div>
        </section>
      </div>
      <div class="volume-browser">
        <input id="volumeSearch" type="search" placeholder="Search this figure" aria-label="Search this figure" autocomplete="off">
        <select id="volumeIndex" aria-label="Go to any entry in this figure"></select>
      </div>
      <details class="volume-references"><summary>How to read it, and sources · ${aid.sources.length}</summary>
        <p>${esc(aid.limit)}</p>
        <ol>${aid.sources.map((_, j) => "<li>" + source(j + 1) + "</li>").join("")}</ol>
      </details>`;
      box = $("volumeFigure"), list = $("volumeIndex"), input = $("volumeSearch");
      bindControls();
      const at = last.get(view) ?? holds(plate);
      show(at < 0 ? opening(aid, view, rows) : at, false);
    }

    function index() {
      const query = fold(input.value).split(" ").filter(Boolean);
      const exact = [], matches = [], notes = [];
      rows.forEach((r, j) => {
        const title = (j + 1) + "  ·  " + r.meta + "  /  " + r.label, item = option(j, title);
        if (!query.length) return matches.push(item);
        const name = fold([title, ...(r.people || [])].join(" "));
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

    function render() {
      const { scrollTop } = box, again = Boolean(box.firstChild);
      small = box.clientWidth < 535;
      box.innerHTML = figure(work, data, view, i, { small });
      // A figure taller than any screen scrolls in its own box on a phone, so
      // its note stays near. On a wide page the note follows it instead.
      root.classList.toggle("tall", tall.has(view));
      if (!tall.has(view)) return;
      const inner = box.scrollHeight > box.clientHeight + 4, pane = inner ? box : box.closest("dialog");
      if (inner) box.scrollTop = again ? scrollTop : 0;
      const mark = box.querySelector('[tabindex="0"]').getBoundingClientRect();
      const y = mark.top - pane.getBoundingClientRect().top;
      const hidden = y < (inner ? 0 : 80) || y + mark.height > pane.clientHeight;
      if (hidden && (inner || again)) pane.scrollTop += y - pane.clientHeight / 2;
    }

    function show(j, navigate = true, focus = false) {
      const row = rows[j];
      if (!row) return;
      i = j;
      last.set(view, i);
      if (navigate) history.replaceState(history.state, "", address());
      input.value = "";
      index();
      render();
      if (focus) box.querySelector('[tabindex="0"]')?.focus({ preventScroll: true });
      $("volumeCount").textContent = (j + 1) + " of " + rows.length;
      $("volumePrev").disabled = j === 0;
      $("volumeNext").disabled = j + 1 === rows.length;
      const sources = row.refs.map(source).join(" · ");
      const next = (links[view]?.(rows, row, aid[view]) || []).map(([to, caption]) =>
        `<button type="button" data-point="${to}">${esc(caption)}</button>`).join("");
      $("volumeDetail").innerHTML = `<small>${esc([row.meta, row.form].filter(Boolean).join(" · "))}</small>
        <h2>${esc(row.label)}</h2><p>${esc(row.detail)}</p>
        <div class="volume-cites">${row.refs.length < 4 ? sources :
          `<details><summary>Evidence · ${row.refs.length} sources</summary>${sources}</details>`}</div>` +
        (next && `<div class="volume-related">${next}</div>`);
    }

    root.onclick = e => {
      const layer = e.target.closest("[data-layer]");
      if (layer) {
        open(plates.find(p => p.view === layer.dataset.layer));
        history.replaceState(history.state, "", address());
        return root.querySelector(`[data-layer="${view}"]`).focus();
      }
      const mark = e.target.closest("[data-point]");
      if (mark) show(+mark.dataset.point);
    };
    function bindControls() {
      box.onkeydown = e => {
        if (e.metaKey || e.altKey || e.ctrlKey) return;
        const keys = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: rows.length - 1 };
        const mark = e.key === "Enter" || e.key === " " ? e.target.closest("[data-point]") : null;
        if (!Object.hasOwn(keys, e.key) && !mark) return;
        e.preventDefault();
        show(mark ? +mark.dataset.point : keys[e.key], true, true);
      };
      $("volumePrev").onclick = () => show(i - 1);
      $("volumeNext").onclick = () => show(i + 1);
      input.oninput = index;
      input.onkeydown = e => {
        if (e.key !== "Enter" || !input.value.trim() || list.disabled) return;
        e.preventDefault();
        show(+list.options[1].value);
      };
      list.onchange = () => { if (list.value !== "") show(+list.value); };
      $("volumeSave").onclick = () => {
        const a = document.createElement("a");
        a.href = MR.urlFor(figure(work, data, view, i));
        a.download = [work.id, view, rows[i].key].join("-") + ".svg";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      };
    }
    open(plates.find(p => p.view === wanted) || plates.find(p => holds(p) >= 0) || plates[0]);
    return {
      resize() { if (small !== (box.clientWidth < 535)) render(); },
      // Nothing to cite until the reader has chosen an entry.
      citation: () => location.hash !== address() ? null
        : { id: "work-" + work.id + "-" + view + "-" + rows[i].key, title: work.title, route: address(), locator: locator(view, rows[i]) },
    };
  }
  MR.bindVolume = bind;
})(_MR);
