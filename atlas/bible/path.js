function buildVersePath({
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
  chosen,
  visit: activeVisit,
  select,
  at,
  inspect,
}) {
  // Save source keys rather than transient IDs. No names, coordinates or
  // imported HTML from storage are used as place identities.
  const key = "mythograph.dra.path.1";
  const codes = new Map(books.map((b) => [b.code, b]));
  const sites = entities.filter((e) => e.place && e.at).sort((a, b) => a.name.localeCompare(b.name));
  const keys = new Map(sites.map((e) => [e.key, e]));
  let draft = [],
    name = "My path",
    persistent = true;
  try {
    const record = JSON.parse(localStorage.getItem(key));
    if (record && Array.isArray(record.stops)) {
      draft = record.stops
        .map(([code, cv, site, label, caption, gap]) => {
          const at = codes.get(code)?.loc[cv];
          if (!Number.isInteger(at)) return null;
          // A revised gazetteer can withdraw a proposed location. Preserve
          // the verse as unplaced so its neighbours never become connected.
          return {
            at,
            site: keys.get(site) ?? null,
            label: String(label),
            caption: String(caption || ""),
            gap: !!gap,
          };
        })
        .filter(Boolean);
      if (typeof record.name === "string") name = record.name;
    }
  } catch {
    persistent = false;
  }
  function save() {
    const stops = draft.map((s) => {
      const { book, cv } = verses[s.at];
      return [book.code, cv, s.site?.key ?? null, s.label, s.caption, s.gap];
    });
    try {
      localStorage.setItem(key, JSON.stringify({ name, stops }));
    } catch {
      persistent = false;
    }
  }
  function saved() {
    if (draft.length < 2) return null;
    return {
      id: "mine",
      name: name.trim() || "My path",
      aliases: [],
      title: "Linked verses",
      note: "A personal reading in the order you selected. Check each verse and the proposed locations before interpreting a link as a journey.",
      stops: draft.map((s, i) => ({ ...s, gap: i > 0 && s.gap })),
    };
  }
  function edit() {
    const t = chosen();
    const start = verses[at()];
    const menus = (n, v) =>
      Array.from({ length: n }, (_, i) => `<option ${v === i + 1 ? "selected" : ""}>${i + 1}</option>`).join(
        "",
      );
    showDialog(
      "Link verses",
      `<div id="builder">
      <p class="caption">Choose a verse and a place, then add the next visit from any book. The order here determines the path.</p>
      <label class="path-name">Path name<input id="pathName" maxlength="64" value="${esc(name)}"></label>
      <div class="path-selects">
      <label>Book<select id="pathBook">${books.map((b) => `<option value="${b.code}" ${b === start.book ? "selected" : ""}>${esc(b.name)}</option>`).join("")}</select></label>
      <label>Chapter<select id="pathChapter"></select></label>
      <label>Verse<select id="pathVerse"></select></label></div>
      <blockquote id="linkText"></blockquote>
      <div class="path-selects">
        <label>Find another place<input type="search" id="pathSearch" placeholder="All mapped sites"></label>
        <label>Proposed site<select id="pathSite"></select></label>
      </div>
      <div class="path-compose">
        <label><input id="breakLine" type="checkbox">Break before this visit</label>
        <button id="addVisit" class="main-trip">${icon("plus")} Add verse</button>
      </div>
      <details id="append">
        <summary>Append a journey or a range</summary>
        <select id="addJourney" aria-label="Journey to append"></select>
        <div class="path-selects">
          <label>First stop<select id="sliceStart"></select></label>
          <label>Last stop<select id="sliceEnd"></select></label>
        </div>
        <button id="appendStops" class="chip">Add stops</button>
      </details>
      <div class="path-review"><strong id="draftCount"></strong><button id="clearDraft" class="link">Clear path</button></div>
      <div id="draftRows"></div>
      <div class="path-bottom"><span class="caption" id="saveState"></span><button id="seePath" class="main-trip">${icon("pin")} View path</button></div>
      </div>`,
    );
    const book = () => codes.get($("pathBook").value);
    const verse = () => book().loc[$("pathChapter").value + ":" + $("pathVerse").value];
    let choices = [];
    const proposals = () => {
      const i = verse();
      const q = fold($("pathSearch").value);
      const found = (stations.get(i) || []).map(({ s }) => s).filter((s) => s.site);
      const selected = activeVisit();
      const visit = selected?.at === i ? selected : t?.stops.find((s) => s.at === i && s.site);
      let list = q
        ? sites.filter((e) => e.folded.includes(q)).map((site) => ({ label: site.name, site }))
        : [
            ...(visit?.site ? [visit] : []),
            ...found,
            ...verses[i].tags.filter((e) => e.place && e.at).map((site) => ({ label: site.name, site })),
          ];
      const seen = new Set();
      choices = list.filter(({ site }) => !seen.has(site) && seen.add(site));
      $("pathSite").innerHTML =
        choices
          .map(({ label, site }, j) => {
            const repeated = choices.some((p, k) => k !== j && label === p.label);
            const hint = site.refs[0] ?? site.links[0];
            const detail = repeated
              ? hint != null
                ? reference(hint)
                : site.at.join(", ")
              : site.name !== label
                ? site.name
                : "";
            return `<option value="${j}">${esc(label + (detail ? " · " + detail : ""))}</option>`;
          })
          .join("") + `<option value="-1">Unplaced · leave a gap</option>`;
      if (!q && visit && !visit.site) $("pathSite").value = "-1";
      $("addVisit").disabled = !!q && !choices.length;
    };
    function setVerse() {
      $("linkText").textContent = verses[verse()].text;
      $("pathSearch").value = "";
      proposals();
    }
    function setChapter(v = 1) {
      $("pathVerse").innerHTML = menus(book().chapters[+$("pathChapter").value - 1].length, v);
      setVerse();
    }
    function setBook(c = 1, v = 1) {
      $("pathChapter").innerHTML = menus(book().chapters.length, c);
      setChapter(v);
      const options = [...new Set([t, ...inspect(book())])].filter((r) => r && r.id !== "mine");
      $("addJourney").innerHTML = options
        .map((t, j) => `<option value="${j}">${esc(t.name)} · ${esc(t.title)} (${t.stops.length})</option>`)
        .join("");
      $("append").hidden = !options.length;
      $("addJourney").onchange = () => {
        const line = options[+$("addJourney").value];
        const list = line.stops
          .map((s, i) => `<option value="${i}">${i + 1} · ${esc(s.label)} · ${esc(reference(s.at))}</option>`)
          .join("");
        $("sliceStart").innerHTML = list;
        $("sliceEnd").innerHTML = list;
        $("sliceEnd").value = String(line.stops.length - 1);
        $("sliceStart").onchange = () => {
          if (+$("sliceStart").value > +$("sliceEnd").value) $("sliceEnd").value = $("sliceStart").value;
        };
        $("sliceEnd").onchange = () => {
          if (+$("sliceEnd").value < +$("sliceStart").value) $("sliceStart").value = $("sliceEnd").value;
        };
      };
      if (options.length) $("addJourney").onchange();
      $("appendStops").onclick = () => {
        const line = options[+$("addJourney").value];
        const extra = line.stops.slice(+$("sliceStart").value, +$("sliceEnd").value + 1).map((s) => ({ ...s }));
        if (draft.length && draft.at(-1).at === extra[0].at && draft.at(-1).site === extra[0].site)
          extra.shift();
        if (extra.length && !draft.length) extra[0].gap = false;
        if ($("breakLine").checked && extra.length) extra[0].gap = true;
        draft.push(...extra);
        $("append").open = false;
        $("breakLine").checked = false;
        review(true);
      };
    }
    function state() {
      $("saveState").textContent =
        draft.length < 2
          ? "Choose at least two visits."
          : persistent
            ? "Saved in this browser."
            : "Available until you close the reader.";
      $("seePath").disabled = draft.length < 2;
    }
    function review(end = false) {
      save();
      const top = $("draftRows").scrollTop;
      $("clearDraft").textContent = "Clear path";
      $("clearDraft").disabled = !draft.length;
      $("breakLine").disabled = !draft.length;
      if (!draft.length) $("breakLine").checked = false;
      $("draftCount").textContent = draft.length + " visit" + (draft.length === 1 ? "" : "s");
      $("draftRows").innerHTML = draft
        .map(
          ({ at, label, gap, site }, j) => `<div class="draft-stop">
        <span>${j + 1}</span><div><b>${esc(label)}</b> <small>${esc(reference(at))}${j && gap ? " · Break" : ""}${site ? "" : " · Unplaced"}</small></div>
        <button aria-label="Move visit ${j + 1} up" data-up="${j}" ${j === 0 ? "disabled" : ""}>↑</button>
        <button aria-label="Move visit ${j + 1} down" data-down="${j}" ${j === draft.length - 1 ? "disabled" : ""}>↓</button>
        <button aria-label="${gap ? "Connect" : "Break"} before visit ${j + 1}" title="Toggle break before visit" data-gap="${j}" aria-pressed="${!!gap}" ${j === 0 ? "disabled" : ""}>${icon("branch")}</button>
        <button aria-label="Remove visit ${j + 1}" data-remove="${j}">${icon("cross")}</button></div>`,
        )
        .join("");
      $("draftRows").scrollTop = end ? $("draftRows").scrollHeight : top;
      state();
    }
    $("pathName").oninput = (e) => {
      name = e.target.value;
      save();
      state();
    };
    $("pathBook").onchange = () => setBook();
    $("pathChapter").onchange = () => setChapter();
    $("pathVerse").onchange = setVerse;
    $("pathSearch").oninput = proposals;
    $("addVisit").onclick = () => {
      const i = verse(),
        pick = choices[+$("pathSite").value];
      draft.push({
        at: i,
        label: pick?.label || "Unplaced",
        site: pick?.site || null,
        caption: pick?.caption || verses[i].step.name,
        gap: $("breakLine").checked,
      });
      $("breakLine").checked = false;
      review(true);
    };
    $("draftRows").onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const { up, down, gap, remove } = b.dataset;
      if (remove != null) draft.splice(+remove, 1);
      else if (gap != null) draft[+gap].gap = !draft[+gap].gap;
      else {
        const i = +(up ?? down),
          j = i + (up != null ? -1 : 1);
        [draft[i], draft[j]] = [draft[j], draft[i]];
      }
      review();
    };
    $("clearDraft").onclick = () => {
      if ($("clearDraft").textContent === "Clear path") {
        $("clearDraft").textContent = "Confirm clear";
        return;
      }
      draft = [];
      name = "My path";
      $("pathName").value = name;
      review();
    };
    $("seePath").onclick = () => select(saved());
    setBook(start.c, start.v);
    review(true);
  }
  return { edit, saved };
}
