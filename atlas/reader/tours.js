// Tour positions are independent of sheet selection and of completed reading.
((MR) => {
  const { $, esc, option } = MR;
  const progress = globalThis.MythographProgress;

  MR.bindTours = function bindTours() {
    const launch = $("openTours");
    const inline = $("tours-data");
    const { revision, _toursUrl } = MR.atlasData;
    if (!launch || (!inline && !_toursUrl)) return;

    const dialog = document.createElement("dialog");
    dialog.id = "tourDialog";
    dialog.setAttribute("aria-labelledby", "tourHeading");
    dialog.innerHTML = `
      <div class="tour-row"><h3 id="tourHeading">Guided tours</h3><button id="tourClose">Close</button></div>
      <p id="tourStatus" role="status"></p>
      <button hidden id="tourRetry">Retry</button>
      <div id="tourPlayer" hidden>
        <label for="tourChoice">Choose a tour</label><select id="tourChoice"></select>
        <p id="tourSummary"></p>
        <div class="tour-row">
          <button id="tourPrev">Previous</button>
          <select id="tourCursor" aria-label="Tour stop"></select>
          <button id="tourNext">Next</button>
        </div>
        <section id="tourCard" aria-live="polite" aria-atomic="true"></section>
        <details id="tourLimits">
          <summary>Reading limits for prompts</summary>
          <label><input id="tourLimited" type="checkbox"> Hide prompts beyond my reading</label>
          <p>Choose the last milestone you finished in each work. Opening a stop never advances these limits. Sheets, verses and comparisons can show later events.</p>
          <div id="tourAxes"></div>
        </details>
        <details id="tourStorage">
          <summary>Save or restore a place</summary>
          <p>One place on this device, including your prompt limits. Save again to update it.</p>
          <div class="tour-row">
            <button id="tourSave">Save here</button><button id="tourClear">Clear saved place</button>
          </div>
          <label for="tourRecord">Private bookmark</label>
          <textarea id="tourRecord" rows="3" spellcheck="false" placeholder="Export here or paste a saved bookmark"></textarea>
          <div class="tour-row">
            <button id="tourExport">Export</button><button id="tourPreview">Preview import</button>
            <button hidden id="tourAccept">Use this place</button>
          </div>
          <p id="tourMessage" role="status"></p>
        </details>
      </div>`;
    const resume = document.createElement("button");
    resume.id = "tourResume";
    resume.hidden = true;
    resume.textContent = "Return to tour";
    document.body.append(dialog, resume);
    launch.hidden = false;

    let tours, tour, stop, importDraft, requestedTour;
    let policy = { enabled: false, completed: {} };
    let sequence = 0;
    let pending = false;
    const limits = {};
    const message = text => { $("tourMessage").textContent = text; };
    const status = text => { $("tourStatus").textContent = text; };
    const visible = () => progress.isVisibleUnderProgress(stop.readingThreshold, policy);
    const axisName = id => {
      if (id.startsWith("engDRA.")) return MR.atlasData.bible?.find(([code]) => code === id.slice(7))?.[1] || id;
      return MR.worldsById.get(id)?.title || id.replaceAll("-", " ");
    };

    function renderCard(reveal) {
      const card = $("tourCard");
      const allowed = visible() || reveal?.(stop.id, stop.readingThreshold);
      $("tourSummary").textContent = policy.enabled ? tour.theme : tour.summary;
      if (!allowed) {
        card.innerHTML = `<p>This prompt is beyond your reading limits.</p>
          <button id="tourReveal">Reveal this prompt once</button>`;
        $("tourReveal").onclick = () => {
          renderCard(progress.revealOnce(stop.id, stop.readingThreshold));
          $("tourVisit").focus();
        };
        return;
      }
      const { source, kind } = stop;
      const visit = kind === "bible" ? "Open verse" : kind === "map" ? "Open map and follow the prompt" : "Open " + kind;
      const compare = tour.id === "t01" && (stop.id === "r05" || kind === "bible");
      card.innerHTML = `<p id="tourPrompt">${esc(stop.prompt)}</p>
        <p>${esc(source.evidence)} · <a target="_blank" rel="noopener" href="${esc(source.url)}">${esc(source.locator)}</a></p>
        <div class="tour-row">
          <button id="tourVisit">${esc(visit)}</button>
          ${compare ? '<button id="tourCompare">Compare maritime voyages</button>' : ""}
        </div>`;
      $("tourVisit").onclick = visitStop;
      if (compare) $("tourCompare").onclick = compareVoyages;
    }

    function selectStop(next) {
      stop = next;
      const index = tour.stops.indexOf(stop);
      $("tourCursor").value = stop.id;
      const first = index === 0;
      const last = index === tour.stops.length - 1;
      // Disabling the focused button would leave keyboard focus on the page body.
      if ((first && document.activeElement === $("tourPrev")) ||
          (last && document.activeElement === $("tourNext"))) $("tourCursor").focus();
      $("tourPrev").disabled = first;
      $("tourNext").disabled = last;
      status("");
      renderCard();
    }

    function selectTour(next, cursor = next.stops[0]) {
      tour = next;
      $("tourChoice").value = tour.id;
      $("tourCursor").innerHTML = tour.stops.map((s, i) => option(s.id, `Stop ${i + 1} of ${tour.stops.length}`)).join("");
      $("tourLimited").checked = policy.enabled;
      const axes = new Set(tour.stops.flatMap(s => Object.keys(s.readingThreshold)));
      $("tourAxes").innerHTML = Array.from(axes, axis => {
        const values = new Set(tours.flatMap(t => t.stops.map(s => s.readingThreshold[axis])).filter(Boolean));
        const current = policy.completed[axis] || 0;
        if (current) values.add(current);
        const opts = [0, ...Array.from(values).sort((a, b) => a - b)].map(n =>
          option(String(n), n ? "Through " + n : "Not started")).join("");
        return `<label>${esc(axisName(axis))}<select data-tour-axis="${esc(axis)}">${opts}</select></label>`;
      }).join("");
      for (const el of $("tourAxes").querySelectorAll("select")) el.value = policy.completed[el.dataset.tourAxis] || 0;
      selectStop(cursor);
    }

    function checkBookmark(text) {
      const { record, unavailable } = progress.previewImport(text, { tours, limits });
      if (unavailable || record.profile !== "local" || record.revision !== revision) throw new Error("Edition mismatch");
      return record;
    }

    function restore(record) {
      const next = tours.find(t => t.id === record.tour);
      policy = structuredClone(record.policy);
      selectTour(next, next.stops.find(s => s.id === record.cursor));
    }

    const draft = () => ({
      version: 1, revision, profile: "local", sequence, policy,
      tour: tour.id, cursor: stop.id, snapshots: {},
    });

    function readSaved() {
      try {
        const text = localStorage.getItem(progress.KEY);
        if (text === null) return;
        const saved = checkBookmark(text);
        sequence = saved.sequence;
        restore(saved);
        message("Restored your saved place.");
      } catch {
        // Never overwrite a different edition, unreadable record or blocked storage.
        policy.enabled = true;
        selectTour(tours[0]);
        $("tourSave").disabled = true;
        status("Saved place unavailable or from another edition. Prompts are hidden until you choose your limits.");
      }
    }

    function show() {
      resume.hidden = true;
      if (!dialog.open) dialog.showModal();
    }

    function chooseRequestedTour() {
      if (!requestedTour) return;
      const next = tours.find(t => t.id === requestedTour);
      requestedTour = null;
      if (next) selectTour(next);
      else status("This tour is unavailable in this edition.");
    }

    async function open() {
      show();
      if (tours) return chooseRequestedTour();
      if (pending) return;
      pending = true;
      status("Loading tours…");
      $("tourRetry").hidden = true;
      try {
        let data;
        if (inline) data = JSON.parse(inline.textContent);
        else {
          const response = await fetch(_toursUrl);
          if (!response.ok) throw new Error("Missing tours");
          data = await response.json();
        }
        if (data.version !== 1 || !data.tours?.length) throw new Error("Unsupported tour edition");
        tours = data.tours;
        for (const t of tours) for (const s of t.stops) {
          for (const [axis, n] of Object.entries(s.readingThreshold)) limits[axis] = Math.max(limits[axis] || 0, n);
        }
        $("tourChoice").innerHTML = tours.map(t => option(t.id, t.title)).join("");
        readSaved();
        if (!tour) selectTour(tours[0]);
        chooseRequestedTour();
        $("tourPlayer").hidden = false;
        if (dialog.open) $("tourChoice").focus();
      } catch {
        tours = null;
        status("Tours could not load. Check your connection and retry.");
        $("tourRetry").hidden = false;
      } finally {
        pending = false;
      }
    }

    // A separate Bible document can evict this reader. Keep a return address
    // in this history entry, never a prompt, one-time grant or completed axes.
    function rememberReturn() {
      history.replaceState({ ...history.state, tourReturn: {
        tour: tour.id, cursor: stop.id, revision, limited: policy.enabled,
      } }, "");
    }

    function forgetReturn() {
      if (!history.state?.tourReturn) return;
      const { tourReturn, ...rest } = history.state;
      history.replaceState(rest, "");
    }

    async function restorePrompt() {
      const where = history.state?.tourReturn;
      if (!where) return;
      forgetReturn();
      if (where.limited) policy.enabled = true;
      await open();
      if (!tours) return;
      const next = tours.find(t => t.id === where.tour);
      const cursor = next?.stops.find(s => s.id === where.cursor);
      if (!cursor || where.revision !== revision) {
        status("This stop is unavailable in this edition.");
        return;
      }
      if (where.limited) policy.enabled = true;
      selectTour(next, cursor);
      if ($("compareDialog")?.open || history.state?.compareReturn) {
        dialog.close();
        resume.hidden = false;
      } else $("tourVisit")?.focus();
    }

    function hideForSheet() {
      dialog.close();
      resume.hidden = false;
      resume.focus();
    }

    async function visitStop() {
      if (stop.kind === "bible") {
        if (!$("bible-data")) rememberReturn();
        if (!MR.openBible?.(stop.bibleRef.code, stop.bibleRef.cv)) {
          forgetReturn();
          status("This verse is unavailable in this edition.");
        } else if (!visible()) renderCard();
        return;
      }
      const player = $("tourPlayer");
      player.inert = true;
      status("Opening sheet…");
      try {
        if (await MR.openReading(stop.deepLinkHash, {
          stillWanted: () => dialog.open,
          beforeCommit: rememberReturn,
        })) {
          status("");
          hideForSheet();
        } else status("This stop could not open. Check the edition or connection and retry.");
      } catch {
        status("This stop could not open. Check the edition or connection and retry.");
      } finally {
        player.inert = false;
      }
    }

    async function compareVoyages() {
      const origin = stop;
      try {
        const data = await MR.loadComparisons();
        if (!dialog.open || origin !== stop) return;
        const voyages = data.atlases.find(a => a.id === "voyages");
        const target = origin.kind === "bible" ? origin : tour.stops.find(s => s.kind === "bible");
        const highlightIdx = voyages.entries.findIndex(e => e.deepLinkHash === target.deepLinkHash);
        if (highlightIdx < 0) throw new Error("Missing comparison");
        if (!$("bible-data")) rememberReturn();
        hideForSheet();
        await MR.openCompare(voyages.id, { highlightIdx, primaryOnly: false, query: "", domain: "" });
      } catch {
        show();
        status("Maritime comparison unavailable. Check your connection and retry.");
      }
    }

    $("tourChoice").onchange = e => selectTour(tours.find(t => t.id === e.target.value));
    $("tourCursor").onchange = e => selectStop(tour.stops.find(s => s.id === e.target.value));
    $("tourPrev").onclick = () => selectStop(tour.stops[tour.stops.indexOf(stop) - 1]);
    $("tourNext").onclick = () => selectStop(tour.stops[tour.stops.indexOf(stop) + 1]);
    $("tourLimits").onchange = e => {
      if (e.target === $("tourLimited")) policy.enabled = e.target.checked;
      else policy.completed[e.target.dataset.tourAxis] = Number(e.target.value);
      renderCard();
    };
    $("tourSave").onclick = () => {
      try {
        sequence = progress.save(localStorage, draft(), limits).sequence;
        message("Saved on this device.");
      } catch {
        message("Could not save. Storage may be blocked or another tab changed the saved place. Your current prompt is unchanged.");
      }
    };
    $("tourClear").onclick = () => {
      try {
        localStorage.removeItem(progress.KEY);
        sequence = 0;
        $("tourSave").disabled = false;
        message("Cleared the saved place. Your current session is unchanged.");
      } catch { message("Storage is unavailable. The saved place could not be cleared."); }
    };
    $("tourExport").onclick = () => {
      $("tourRecord").value = progress.serializeRecord(draft(), limits);
      $("tourRecord").select();
      $("tourRecord").oninput();
      message("Copy this private bookmark to keep your place and reading limits.");
    };
    $("tourRecord").oninput = () => {
      $("tourAccept").hidden = true;
      importDraft = null;
      message("");
    };
    $("tourPreview").onclick = () => {
      $("tourRecord").oninput();
      try {
        importDraft = checkBookmark($("tourRecord").value);
        const next = tours.find(t => t.id === importDraft.tour);
        const idx = next.stops.findIndex(s => s.id === importDraft.cursor);
        message(`${next.title} · Stop ${idx + 1} · Reading limits ${importDraft.policy.enabled ? "on" : "off"}`);
        $("tourAccept").hidden = false;
      } catch {
        message("Invalid bookmark or different edition. Your place is unchanged.");
      }
    };
    $("tourAccept").onclick = () => {
      restore(importDraft);
      $("tourRecord").oninput();
      message("Restored for this session. Choose Save here to keep it.");
      $("tourCursor").focus();
    };
    MR.openTour = id => {
      requestedTour = id;
      return open();
    };
    launch.onclick = () => MR.openTour();
    $("tourRetry").onclick = open;
    function cancelPendingVisit() {
      if ($("tourPlayer").inert) MR.navToken++;
    }
    $("tourClose").onclick = () => {
      cancelPendingVisit();
      dialog.close();
    };
    dialog.oncancel = cancelPendingVisit;
    dialog.onclose = () => {
      if (stop && !visible()) renderCard();
    };
    resume.onclick = () => {
      forgetReturn();
      show();
      $("tourCursor").focus();
    };
    window.addEventListener("popstate", restorePrompt);
    window.addEventListener("pageshow", e => { if (e.persisted) restorePrompt(); });
    if (history.state?.tourReturn) restorePrompt();
  };
})(_MR);
