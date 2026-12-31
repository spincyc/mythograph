// Side-by-side Split-View Pane Controller (independent pan/zoom, bidirectional Timeline <-> Map cross-highlighting,
// draggable divider, multi-map Auto-Follow, ARIA listbox navigation, and dynamic overlay toggles + accessible notes).
((MR) => {
  const { $, clamp, world, map, labelsMod, renderer } = MR;
  const ZOOM_TIERS = [1.0, 1.35, 1.85, 2.5, 3.5, 5.0, 7.5, 12.0];

  function quantizeZoom(z) {
    let best = ZOOM_TIERS[0];
    for (let i = 0; i < ZOOM_TIERS.length; i++) {
      if (z >= ZOOM_TIERS[i] * 0.94) best = ZOOM_TIERS[i];
    }
    return best;
  }

  // Shared activeOverlays state per sheet ID ({ [sheetId]: { [overlayId]: boolean } })
  MR.activeOverlaysBySheet = MR.activeOverlaysBySheet || new Map();

  function activeOverlaysFor(sheet) {
    if (typeof MR.activeOverlaysFor === "function" && MR.activeOverlaysFor !== activeOverlaysFor) {
      return MR.activeOverlaysFor(sheet);
    }
    const list = sheet?.geography?.overlays;
    if (!Array.isArray(list) || !list.length) return null;
    let state = MR.activeOverlaysBySheet.get(sheet.id);
    if (!state) {
      state = {};
      for (const ov of list) state[ov.id] = ov.defaultOn !== false;
      MR.activeOverlaysBySheet.set(sheet.id, state);
    }
    return state;
  }

  function overlayMaskFor(sheet) {
    const list = sheet?.geography?.overlays;
    if (!Array.isArray(list) || !list.length) return "";
    const state = activeOverlaysFor(sheet);
    return list.map((ov) => (state[ov.id] !== false ? "1" : "0")).join("");
  }

  const overlayNotesUi = new WeakMap();

  function renderOverlayNotes(noteBarEl, toggleBtn, sheet, state, onVisibilityChange) {
    if (!noteBarEl) return;
    const list = sheet?.geography?.overlays || [];
    const withNotes = list.filter((ov) => ov.note);
    const set = MR.activeLayerSet?.(sheet);
    if (!withNotes.length && !set?.note) {
      noteBarEl.hidden = true;
      noteBarEl.replaceChildren();
      if (toggleBtn) toggleBtn.hidden = true;
      return;
    }
    let ui = overlayNotesUi.get(noteBarEl);
    if (!ui || ui.sheetId !== sheet.id) {
      ui = { sheetId: sheet.id, dismissed: false, forceOpen: false };
      overlayNotesUi.set(noteBarEl, ui);
    }
    const activeWithNotes = withNotes.filter((ov) => state[ov.id] !== false);
    if (set?.note) activeWithNotes.unshift(set);
    const shouldShow = ui.forceOpen || (activeWithNotes.length > 0 && !ui.dismissed);
    const shownItems = activeWithNotes.length ? activeWithNotes : withNotes;
    const wasHidden = noteBarEl.hidden;

    if (toggleBtn) {
      toggleBtn.hidden = false;
      toggleBtn.setAttribute("aria-expanded", String(shouldShow));
    }

    if (!shouldShow) {
      noteBarEl.hidden = true;
      noteBarEl.replaceChildren();
      if (wasHidden !== noteBarEl.hidden) onVisibilityChange?.();
      return;
    }

    noteBarEl.hidden = false;
    noteBarEl.replaceChildren();
    const listWrap = document.createElement("div");
    listWrap.className = "overlay-note-list";
    for (const ov of shownItems) {
      const row = document.createElement("div");
      row.className = "overlay-note-item";
      const sw = document.createElement("span");
      sw.className = "overlay-swatch";
      if (ov.color) sw.style.background = ov.color;
      const strong = document.createElement("strong");
      strong.textContent = ov.label + ":";
      const txt = document.createElement("span");
      txt.className = "overlay-note-text";
      txt.textContent = ov.note;
      row.append(sw, strong, txt);
      listWrap.append(row);
    }
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "overlay-note-close";
    closeBtn.setAttribute("aria-label", "Hide overlay notes");
    closeBtn.title = "Hide overlay notes";
    closeBtn.textContent = "×";
    closeBtn.onclick = () => {
      ui.dismissed = true;
      ui.forceOpen = false;
      renderOverlayNotes(noteBarEl, toggleBtn, sheet, state, onVisibilityChange);
    };
    noteBarEl.append(listWrap, closeBtn);
    if (wasHidden !== noteBarEl.hidden) onVisibilityChange?.();
  }

  function renderOverlayBarInto(barEl, noteBarEl, sheet, onToggle, onLayoutChange) {
    if (!barEl) return;
    const list = sheet?.geography?.overlays;
    if (!Array.isArray(list) || !list.length) {
      barEl.hidden = true;
      barEl.replaceChildren();
      if (noteBarEl) {
        noteBarEl.hidden = true;
        noteBarEl.replaceChildren();
      }
      return;
    }
    const state = activeOverlaysFor(sheet);
    const sets = MR.layerSetsFor?.(sheet) || [];
    barEl.hidden = false;
    barEl.replaceChildren();
    function heading(text) {
      const lbl = document.createElement("span");
      lbl.className = "overlay-bar-title";
      lbl.textContent = text;
      barEl.append(lbl);
    }

    let noteToggleBtn = null;
    const hasNotes = list.some(ov => ov.note) || sets.some(set => set.note);
    if (hasNotes && noteBarEl) {
      noteToggleBtn = document.createElement("button");
      noteToggleBtn.type = "button";
      noteToggleBtn.className = "overlay-note-toggle";
      noteToggleBtn.setAttribute("aria-expanded", "false");
      noteToggleBtn.setAttribute("aria-controls", noteBarEl.id);
      noteToggleBtn.setAttribute("aria-label", "Show or hide overlay notes");
      noteToggleBtn.title = "Show or hide overlay notes";
      noteToggleBtn.textContent = "ⓘ Notes";
    }

    const buttons = [];
    function refresh() {
      const selected = MR.activeLayerSet?.(sheet);
      for (const btn of buttons) {
        const { setId, overlayId } = btn.dataset;
        btn.setAttribute("aria-pressed", String(setId ? setId === selected?.id : state[overlayId] !== false));
      }
    }

    function changed(showNotes) {
      refresh();
      if (noteBarEl) {
        if (showNotes) overlayNotesUi.delete(noteBarEl);
        renderOverlayNotes(noteBarEl, noteToggleBtn, sheet, state, onLayoutChange);
      }
      onToggle?.();
    }

    if (sets.length) heading("Sets");
    for (const set of sets) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "overlay-pill";
      btn.dataset.setId = set.id;
      btn.textContent = set.label;
      btn.title = set.note || list.filter(ov => set.layer_ids.includes(ov.id)).map(ov => ov.label).join(" · ");
      btn.onclick = () => {
        const on = MR.activeLayerSet(sheet)?.id !== set.id;
        MR.applyLayerSet(sheet, on ? set : null);
        changed(on);
      };
      buttons.push(btn);
      barEl.append(btn);
    }

    heading(sets.length ? "Layers" : "Overlays");
    for (const ov of list) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "overlay-pill";
      btn.dataset.overlayId = ov.id;
      if (ov.note) btn.title = ov.note;
      const swatch = document.createElement("span");
      swatch.className = "overlay-swatch";
      if (ov.color) swatch.style.background = ov.color;
      btn.append(swatch, document.createTextNode(ov.label));
      btn.onclick = () => {
        state[ov.id] = state[ov.id] === false;
        MR.forgetLayerSet?.(state);
        changed(state[ov.id] && ov.note);
      };
      buttons.push(btn);
      barEl.append(btn);
    }
    refresh();

    if (noteToggleBtn && noteBarEl) {
      noteToggleBtn.onclick = () => {
        let ui = overlayNotesUi.get(noteBarEl);
        if (!ui || ui.sheetId !== sheet.id) {
          ui = { sheetId: sheet.id, dismissed: false, forceOpen: false };
          overlayNotesUi.set(noteBarEl, ui);
        }
        const currentlyOpen = !noteBarEl.hidden;
        if (currentlyOpen) {
          ui.dismissed = true;
          ui.forceOpen = false;
        } else {
          ui.dismissed = false;
          ui.forceOpen = true;
        }
        renderOverlayNotes(noteBarEl, noteToggleBtn, sheet, state, onLayoutChange);
      };
      barEl.append(noteToggleBtn);
      renderOverlayNotes(noteBarEl, noteToggleBtn, sheet, state, onLayoutChange);
    }
  }

  if (!MR.activeOverlaysFor) MR.activeOverlaysFor = activeOverlaysFor;
  MR.overlayMaskFor = overlayMaskFor;
  MR.renderPrimaryOverlayBar = function renderPrimaryOverlayBar() {
    const bar = $("overlayBar");
    const noteBar = $("overlayNoteBar");
    const wasHidden = bar ? bar.hidden : true;
    const notifyMetrics = () => requestAnimationFrame(() => MR.updateViewMetrics?.());
    renderOverlayBarInto(
      bar,
      noteBar,
      MR.data,
      () => {
        MR.clearPlateCache?.();
        MR.sharpBox = null;
        MR.openSelectedTrackOnPhone?.();
        MR.syncOverlayUrlHash?.({ replace: true });
        MR.schedule?.(true);
      },
      notifyMetrics,
    );
    if (bar && bar.hidden !== wasHidden) notifyMetrics();
  };

  function clearSplitPlateCache() {
    for (const cv of SP.plateCache.values()) {
      if (cv) { cv.width = 0; cv.height = 0; }
    }
    SP.plateCache.clear();
    SP.sharpBox = null;
  }

  let splitReliefGen = 0;

  // ── Secondary Independent Split Pane State ────────────────────────────────
  const SP = {
    active: false,
    follow: true,
    splitRatio: 0.52,
    userSized: false,
    data: null,
    style: null,
    x: 0,
    y: 0,
    scale: 1,
    fitted: 1,
    viewW: 640,
    viewH: 760,
    viewLeft: 0,
    viewTop: 0,
    dpr: 1,
    anim: null,
    raf: 0,
    forceCommit: true,
    plateCache: new Map(),
    plateKey: "",
    activeRelief: { worldId: null, bitmap: null, url: null, isHd: false },
    lastLabelKey: "",
    lastLabelLayout: null,
    lastGeom: null,
    lastGeomKey: "",
    lastFactor: 1,
    lastLabelScale: 1,
    pointers: new Map(),
    tap: null,
    hoveredHit: null,
    pinnedPeer: null,
    hoverPeer: null,
    primaryPinnedPeer: null,
    resizeObserver: null,
    settleTimer: 0,
    sharpBox: null,
    eventsBound: false,
  };

  function el(id) {
    return $(id);
  }

  function matchStyleFor(sheet, primaryStyleId) {
    if (!sheet?.styles) return null;
    if (primaryStyleId && Object.hasOwn(sheet.styles, primaryStyleId)) return primaryStyleId;
    if (Object.hasOwn(sheet.styles, "parchment")) return "parchment";
    return Object.keys(sheet.styles)[0] || null;
  }

  function getSplitGeom() {
    if (!SP.data) return null;
    const chart = SP.data.geography?.chart || "land";
    const key = `${SP.data.id}|${chart}|${chart === "diagram" ? SP.style || "" : ""}`;
    if (SP.lastGeom && SP.lastGeomKey === key) return SP.lastGeom;
    const geom = map.prepareWorld(SP.data, chart, { maxLod: 0 });
    if (chart === "diagram" && typeof AtlasDiagram !== "undefined" && !geom.hits?.length) {
      const c = SP.data.styles?.[SP.style] || Object.values(SP.data.styles || {})[0];
      if (c) {
        const scene = AtlasDiagram.buildScene(c, SP.data.geography, geom, SP.data, { displayOpts: MR.displayOpts });
        if (scene?.meta) geom.sceneMeta = scene.meta;
      }
    }
    SP.lastGeom = geom;
    SP.lastGeomKey = key;
    return geom;
  }

  async function ensureSplitRelief(worldObj, { hd = false } = {}) {
    const url = (hd && worldObj._reliefHdUrl) || worldObj._reliefUrl || worldObj.relief;
    if (!url || typeof createImageBitmap !== "function") return;
    if (SP.activeRelief.worldId === worldObj.id && SP.activeRelief.url === url && SP.activeRelief.bitmap) return;
    const gen = ++splitReliefGen;
    try {
      let blob;
      if (url.startsWith("data:") || typeof fetch === "function") {
        const res = await fetch(url);
        if (!res.ok) return;
        blob = await res.blob();
      } else {
        return;
      }
      const bmp = await createImageBitmap(blob);
      if (gen !== splitReliefGen || !SP.active || SP.data?.id !== worldObj.id) {
        bmp.close?.();
        return;
      }
      if (SP.activeRelief.bitmap && SP.activeRelief.bitmap !== bmp) SP.activeRelief.bitmap.close?.();
      SP.activeRelief = { worldId: worldObj.id, bitmap: bmp, url, isHd: Boolean(hd && worldObj._reliefHdUrl) };
      clearSplitPlateCache();
      scheduleSplit(true);
    } catch {}
  }

  function updateSplitMetrics() {
    const vp = el("splitViewport");
    if (!vp || !SP.active) return false;
    const rect = vp.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return false;
    SP.viewW = Math.round(rect.width);
    SP.viewH = Math.round(rect.height);
    SP.viewLeft = rect.left;
    SP.viewTop = rect.top;
    SP.dpr = Math.min(2, window.devicePixelRatio || 1);
    const pw = Math.max(1, Math.round(SP.viewW * SP.dpr));
    const ph = Math.max(1, Math.round(SP.viewH * SP.dpr));
    for (const cid of ["splitBaseCanvas", "splitOverlayCanvas", "splitHoverCanvas"]) {
      const cv = el(cid);
      if (!cv) continue;
      if (cv.width !== pw || cv.height !== ph) {
        cv.width = pw;
        cv.height = ph;
        cv.style.width = SP.viewW + "px";
        cv.style.height = SP.viewH + "px";
      }
    }
    SP.fitted = Math.min((SP.viewW - 24) / world[2], (SP.viewH - 24) / world[3]);
    if (!Number.isFinite(SP.fitted) || SP.fitted <= 0) SP.fitted = 0.4;
    return true;
  }

  function fitSplit(box = world, animate = false) {
    if (!SP.active || !SP.data) return;
    if (SP.viewW < 20) updateSplitMetrics();
    const pad = 16;
    const s = Math.min((SP.viewW - pad * 2) / box[2], (SP.viewH - pad * 2) / box[3]);
    const tx = (SP.viewW - box[2] * s) / 2 - box[0] * s;
    const ty = (SP.viewH - box[3] * s) / 2 - box[1] * s;
    if (!animate) {
      SP.anim = null;
      SP.x = tx;
      SP.y = ty;
      SP.scale = s;
      scheduleSplit(true);
      return;
    }
    SP.anim = { t0: performance.now(), dur: 240, x0: SP.x, y0: SP.y, s0: SP.scale, x1: tx, y1: ty, s1: s };
    scheduleSplit(false);
  }

  // Smoothly pan Pane B to bring (wx, wy) into view while preserving Pane B's independent zoom level!
  function panSplitToWorldPoint(wx, wy) {
    if (!SP.active || !SP.data) return;
    const sx = SP.x + wx * SP.scale;
    const sy = SP.y + wy * SP.scale;
    const marginX = Math.min(80, SP.viewW * 0.18);
    const marginY = Math.min(80, SP.viewH * 0.18);
    if (sx >= marginX && sx <= SP.viewW - marginX && sy >= marginY && sy <= SP.viewH - marginY) return;
    const tx = SP.viewW / 2 - wx * SP.scale;
    const ty = SP.viewH / 2 - wy * SP.scale;
    SP.anim = { t0: performance.now(), dur: 260, x0: SP.x, y0: SP.y, s0: SP.scale, x1: tx, y1: ty, s1: SP.scale };
    scheduleSplit(false);
  }

  function zoomSplit(factor, cx = SP.viewW / 2, cy = SP.viewH / 2) {
    if (!SP.active || !SP.data) return;
    SP.anim = null;
    const minS = SP.fitted * 0.72;
    const maxS = SP.fitted * 16;
    const next = clamp(SP.scale * factor, minS, maxS);
    const k = next / SP.scale;
    SP.x = cx - (cx - SP.x) * k;
    SP.y = cy - (cy - SP.y) * k;
    SP.scale = next;
    scheduleSplit(true);
  }

  function splitZoom() {
    return MR.viewZoom?.(SP) ?? Math.max(1, SP.scale / Math.max(1e-4, SP.fitted));
  }

  function getSplitPlateCanvas(reliefBmp, depth) {
    if (!SP.data || !SP.style) return null;
    const ovMask = overlayMaskFor(SP.data);
    const dispMask = MR.displayBaseMask ? MR.displayBaseMask() : "";
    const relTier = reliefBmp ? (SP.activeRelief.isHd ? 2 : 1) : 0;
    const plateW = clamp(Math.ceil((SP.viewW * SP.dpr * 1.25) / 256) * 256, 2048, 3584);
    let key = `${SP.data.id}|${SP.style}|${relTier}|${plateW}|${ovMask}|${dispMask}`;
    if (SP.data.geography?.standard === 4) key += `|${depth}|${MR.displayOpts.settlements}|${MR.displayOpts.titles}`;
    SP.plateKey = key;
    if (SP.plateCache.has(key)) return SP.plateCache.get(key);
    while (SP.plateCache.size >= 2) {
      const oldest = SP.plateCache.keys().next().value;
      const oldCv = SP.plateCache.get(oldest);
      SP.plateCache.delete(oldest);
      if (oldCv) { oldCv.width = 0; oldCv.height = 0; }
    }
    const cv = document.createElement("canvas");
    const plateH = Math.round((plateW * world[3]) / world[2]);
    if (MR.renderPlateToCanvas) {
      MR.renderPlateToCanvas(cv, SP.data, SP.style, reliefBmp, {
        width: plateW,
        height: plateH,
        zoomRatio: depth,
        activeOverlays: activeOverlaysFor(SP.data),
        displayOpts: MR.displayOpts,
      });
    } else {
      cv.width = plateW;
      cv.height = plateH;
      renderer.renderBasePlate(cv, SP.data, SP.style, reliefBmp, {
        width: plateW,
        height: plateH,
        zoomRatio: depth,
        activeOverlays: activeOverlaysFor(SP.data),
        displayOpts: MR.displayOpts,
      });
    }
    SP.plateCache.set(key, cv);
    return cv;
  }

  // Deterministic vertical de-overlap for pinned multi-place badges (e.g. Sun Street Manteion & Sun Street Palaestra).
  function deoverlapPeerBadges(boxes, bounds, gap = 4) {
    if (!Array.isArray(boxes) || boxes.length <= 1) return boxes || [];
    const [vx0, vy0, vx1, vy1] = bounds;
    const padY = Math.max(4, gap);
    const sorted = boxes.map((b, i) => ({ ...b, _origOrder: i })).sort((a, b) => {
      if (Boolean(a.primary) !== Boolean(b.primary)) return a.primary ? -1 : 1;
      return a.y - b.y || a.x - b.x;
    });
    const overlaps = (a, b) =>
      a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y;

    const placed = [];
    for (const box of sorted) {
      const minY = vy0 + padY;
      const maxY = Math.max(minY, vy1 - box.h - padY);
      const baseY = clamp(box.y, minY, maxY);
      const testAt = (candY) => {
        const y = clamp(candY, minY, maxY);
        const probe = { ...box, y };
        return placed.some((p) => overlaps(probe, p)) ? null : y;
      };
      let chosenY = testAt(baseY);
      if (chosenY === null) {
        const cands = [];
        if (Number.isFinite(box.belowPinY)) cands.push(box.belowPinY);
        for (const p of placed) {
          cands.push(p.y - box.h - gap, p.y + p.h + gap);
        }
        for (let step = 1; step <= 6; step++) {
          const off = (box.h + gap) * step;
          cands.push(baseY - off, baseY + off);
        }
        cands.sort((u, v) => Math.abs(u - baseY) - Math.abs(v - baseY));
        for (const cy of cands) {
          const ok = testAt(cy);
          if (ok !== null) {
            chosenY = ok;
            break;
          }
        }
        if (chosenY === null) chosenY = baseY;
      }
      placed.push({ ...box, y: chosenY });
    }
    return placed.sort((a, b) => a._origOrder - b._origOrder);
  }

  function drawSplitPeerBadges(hc, c, places, viewBox, unit) {
    if (!hc || !places?.length) return;
    const ctx = hc.getContext("2d");
    if (!ctx) return;
    const hlCol = c.dark ? "#ffca64" : "#b83a22";
    const vx0 = viewBox[0], vy0 = viewBox[1], vx1 = viewBox[0] + viewBox[2], vy1 = viewBox[1] + viewBox[3];
    const rOuter = 16 * unit;
    const fs = 11.2 * unit;
    const hasRoundRect = typeof ctx.roundRect === "function";

    ctx.save();
    ctx.setTransform(SP.dpr, 0, 0, SP.dpr, 0, 0);
    ctx.translate(SP.x, SP.y);
    ctx.scale(SP.scale, SP.scale);
    ctx.beginPath();
    ctx.rect(0, 0, world[2], world[3]);
    ctx.clip();
    ctx.font = `700 ${fs}px ${c.font.face}`;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "center";

    const boxes = [];
    for (const pl of places) {
      const inBounds = pl.x >= vx0 + 8 * unit && pl.x <= vx1 - 8 * unit && pl.y >= vy0 + 8 * unit && pl.y <= vy1 - 8 * unit;
      const txt = pl.label || pl.name;
      if (!inBounds || !txt) continue;
      const tw = typeof ctx.measureText === "function" ? ctx.measureText(txt).width : txt.length * fs * 0.56;
      const pw = tw + 14 * unit;
      const ph = fs + 8 * unit;
      const px = clamp(pl.x - pw / 2, vx0 + 8 * unit, Math.max(vx0 + 8 * unit, vx1 - pw - 8 * unit));
      const py = clamp(pl.y - rOuter - ph - 6 * unit, vy0 + 8 * unit, Math.max(vy0 + 8 * unit, vy1 - ph - 8 * unit));
      boxes.push({
        x: px,
        y: py,
        w: pw,
        h: ph,
        idealY: py,
        belowPinY: pl.y + rOuter + 6 * unit,
        anchorX: pl.x,
        anchorY: pl.y,
        primary: Boolean(pl.primary),
        txt,
      });
    }

    const laid = deoverlapPeerBadges(boxes, [vx0, vy0, vx1, vy1], 4 * unit);
    for (const b of laid) {
      if (Math.abs(b.y - b.idealY) > 2 * unit) {
        const targetY = b.y + b.h < b.anchorY ? b.y + b.h : b.y > b.anchorY ? b.y : b.y + b.h / 2;
        const targetX = clamp(b.anchorX, b.x + 6 * unit, b.x + b.w - 6 * unit);
        ctx.beginPath();
        ctx.moveTo(b.anchorX, b.anchorY + (targetY < b.anchorY ? -rOuter : rOuter));
        ctx.lineTo(targetX, targetY);
        ctx.strokeStyle = hlCol;
        ctx.lineWidth = 1.15 * unit;
        ctx.globalAlpha = 0.78;
        ctx.stroke();
      }
      ctx.beginPath();
      if (hasRoundRect) ctx.roundRect(b.x, b.y, b.w, b.h, 4 * unit);
      else ctx.rect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = c.dark ? "rgba(14,24,36,0.94)" : "rgba(251,246,234,0.96)";
      ctx.globalAlpha = 0.96;
      ctx.fill();
      ctx.strokeStyle = hlCol;
      ctx.lineWidth = 1.25 * unit;
      ctx.stroke();
      ctx.fillStyle = c.pen;
      ctx.globalAlpha = 1;
      ctx.fillText(b.txt, b.x + b.w / 2, b.y + b.h - 5.2 * unit);
    }
    ctx.restore();
  }

  function drawSplitHover() {
    if (!SP.active || !SP.data || !SP.style) return;
    const hc = el("splitHoverCanvas");
    if (!hc) return;
    const c = SP.data.styles[SP.style];
    const hoverFn = renderer.renderHoverLayer || renderer.drawHoverLayer;
    if (typeof hoverFn !== "function") return;
    const zoomRatio = splitZoom();
    const vx0 = clamp(-SP.x / SP.scale, 0, world[2]);
    const vy0 = clamp(-SP.y / SP.scale, 0, world[3]);
    const vx1 = clamp((SP.viewW - SP.x) / SP.scale, 0, world[2]);
    const vy1 = clamp((SP.viewH - SP.y) / SP.scale, 0, world[3]);
    const viewBox = [vx0, vy0, Math.max(1, vx1 - vx0), Math.max(1, vy1 - vy0)];
    const peer = SP.hoverPeer || SP.pinnedPeer;
    // Let hoverFn draw target rings/crosshairs/edge-arrows cleanly while split.js renders collision-free pill badges.
    const ringOnlyPeer =
      peer?.places?.length
        ? { ...peer, places: peer.places.map((pl) => ({ ...pl, name: "", label: "" })) }
        : peer;
    hoverFn(
      hc,
      c,
      SP.hoveredHit,
      -1,
      null,
      { x: SP.x, y: SP.y, scale: SP.scale, dpr: SP.dpr, dprX: SP.dpr, dprY: SP.dpr },
      {
        unit: SP.lastFactor,
        labelScale: SP.lastLabelScale,
        isSurvey: !!SP.data.geography?.survey,
        showBadges: true,
        displayOpts: MR.displayOpts,
        data: SP.data,
        geom: getSplitGeom(),
        viewBox,
        zoomRatio,
        peerHighlights: ringOnlyPeer,
      },
    );
    if (peer?.places?.length) {
      drawSplitPeerBadges(hc, c, peer.places, viewBox, SP.lastFactor);
    }
  }

  function renderSplitFrame(ts) {
    SP.raf = 0;
    if (!SP.active || !SP.data || !SP.style) return;
    if (SP.anim) {
      const t = Math.min(1, (ts - SP.anim.t0) / SP.anim.dur);
      const ease = 1 - Math.pow(1 - t, 3);
      SP.x = SP.anim.x0 + (SP.anim.x1 - SP.anim.x0) * ease;
      SP.y = SP.anim.y0 + (SP.anim.y1 - SP.anim.y0) * ease;
      SP.scale = SP.anim.s0 + (SP.anim.s1 - SP.anim.s0) * ease;
      if (t >= 1) SP.anim = null;
      else scheduleSplit(false);
    }
    const width = world[2] * SP.scale, height = world[3] * SP.scale;
    SP.x = clamp(SP.x, Math.min(0, SP.viewW * 0.18 - width), SP.viewW * 0.86);
    SP.y = clamp(SP.y, Math.min(0, SP.viewH * 0.18 - height), SP.viewH * 0.84);

    const c = SP.data.styles[SP.style];
    const wantsRelief = !!(c.usesRelief && MR.displayOpts.terrain && (SP.data.relief || SP.data._reliefUrl));
    const reliefBmp = wantsRelief && SP.activeRelief.worldId === SP.data.id ? SP.activeRelief.bitmap : null;
    if (wantsRelief && !reliefBmp) ensureSplitRelief(SP.data);

    const zoomRatio = splitZoom();
    if (wantsRelief && zoomRatio >= 2.4 && SP.data._reliefHdUrl && !SP.activeRelief.isHd) {
      ensureSplitRelief(SP.data, { hd: true });
    }

    const measured = SP.data.geography?.standard === 4;
    const depth = measured ? MR.plateDepth(SP) : 1;
    const plateCv = getSplitPlateCanvas(reliefBmp, depth);
    const bc = el("splitBaseCanvas");
    const oc = el("splitOverlayCanvas");
    if (!plateCv || !bc || !oc) return;

    const bctx = bc.getContext("2d");
    bctx.save();
    bctx.setTransform(SP.dpr, 0, 0, SP.dpr, 0, 0);
    bctx.clearRect(0, 0, SP.viewW, SP.viewH);
    bctx.imageSmoothingEnabled = true;
    bctx.imageSmoothingQuality = SP.pointers.size || SP.anim ? "low" : "high";
    bctx.drawImage(plateCv, SP.x, SP.y, width, height);
    bctx.strokeStyle = "rgba(0,0,0,0.32)";
    bctx.lineWidth = 1;
    bctx.strokeRect(SP.x - 0.5, SP.y - 0.5, width + 1, height + 1);
    bctx.restore();

    const zoomTier = measured ? depth : quantizeZoom(zoomRatio);
    const minFactor = SP.data.layout?.minFactor ?? 0.12;
    const minLabelScale = SP.data.layout?.minLabelScale ?? 0.18;
    const factor = clamp(Math.round(16 / Math.max(1e-4, SP.scale)) / 16, minFactor, 1.45);
    const labelScale = clamp(Math.round(((SP.data.layout?.interactiveLabelBase ?? 0.36) + factor * 0.84) * 14) / 14, minLabelScale, 1);
    SP.lastFactor = factor;
    SP.lastLabelScale = labelScale;

    const geom = getSplitGeom();
    const lblDisp = `${MR.displayOpts.settlements ? 1 : 0}${MR.displayOpts.titles ? 1 : 0}${MR.displayOpts.zoomLandmarks ? 1 : 0}`;
    const lblKey = `${SP.data.id}|${SP.style}|${labelScale}|${zoomTier}|${lblDisp}`;
    if (SP.lastLabelKey !== lblKey) {
      SP.lastLabelLayout = SP.data.places
        ? labelsMod.layout(c, SP.data.places, world, labelScale, {
            zoomRatio: zoomTier,
            ...(measured ? { displayOpts: MR.displayOpts } : {}),
            showSettlements: true,
            showTitles: true,
            showDetails: true,
            roads: geom.roadGeoms,
            lanes: geom.laneGeoms,
            lines: geom.lineGeoms,
            peaks: geom.peaks,
            trees: geom.trees,
            diagramStops: geom.diagramStops,
            survey: !!SP.data.geography?.survey,
          })
        : null;
      SP.lastLabelKey = lblKey;
    }

    const octx = oc.getContext("2d");
    octx.save();
    octx.setTransform(SP.dpr, 0, 0, SP.dpr, 0, 0);
    octx.clearRect(0, 0, SP.viewW, SP.viewH);
    octx.translate(SP.x, SP.y);
    octx.scale(SP.scale, SP.scale);
    octx.beginPath();
    octx.rect(0, 0, world[2], world[3]);
    octx.clip();
    const viewBox = [
      clamp(-SP.x / SP.scale, 0, world[2]),
      clamp(-SP.y / SP.scale, 0, world[3]),
      clamp((SP.viewW - SP.x) / SP.scale, 0, world[2]),
      clamp((SP.viewH - SP.y) / SP.scale, 0, world[3]),
    ];
    if (SP.lastLabelLayout) {
      renderer.drawLabelsLayer(octx, c, SP.lastLabelLayout, viewBox, labelScale, null, null, !!SP.data.geography?.survey);
    }
    if (SP.data.geography?.chart === "timeline" && typeof renderer.drawTimelineLOD === "function") {
      const lodViewBox = [viewBox[0], viewBox[1], Math.max(1, viewBox[2] - viewBox[0]), Math.max(1, viewBox[3] - viewBox[1])];
      renderer.drawTimelineLOD(octx, c, SP.data, geom, lodViewBox, {
        zoomRatio, displayOpts: MR.displayOpts, activeOverlays: activeOverlaysFor(SP.data),
      });
    }
    octx.restore();

    const pctEl = el("splitZoomPct");
    if (pctEl) {
      const pct = Math.round(zoomRatio * 100) + "%";
      const stats = SP.data.geography?.chart === "timeline" ? geom?._liveLodStats : null;
      pctEl.textContent = stats && stats.allTotal > stats.visibleTotal
        ? `${pct} · ${stats.visibleTotal}/${stats.allTotal}`
        : stats && geom.lodEvents?.length
          ? `${pct} · ${stats.allTotal} ev`
          : pct;
    }

    drawSplitHover();

    // Settled sharp vector re-render when zoomed in (unclamped camera box mirroring compositor.js:renderSharpBase)
    if (SP.settleTimer) clearTimeout(SP.settleTimer);
    if (zoomRatio > 1.15 && !SP.pointers.size && !SP.anim) {
      SP.settleTimer = setTimeout(() => {
        SP.settleTimer = 0;
        if (!SP.active || !SP.data || SP.pointers.size || SP.anim) return;
        const z = splitZoom();
        const boxX = -SP.x / SP.scale;
        const boxY = -SP.y / SP.scale;
        const boxW = SP.viewW / SP.scale;
        const boxH = SP.viewH / SP.scale;
        const rel = SP.activeRelief.worldId === SP.data.id ? SP.activeRelief.bitmap : null;
        if (MR.renderPlateToCanvas) {
          MR.renderPlateToCanvas(bc, SP.data, SP.style, rel, {
            width: bc.width,
            height: bc.height,
            box: [boxX, boxY, boxW, boxH],
            zoomRatio: z,
            activeOverlays: activeOverlaysFor(SP.data),
            displayOpts: MR.displayOpts,
          });
          const sbctx = bc.getContext("2d");
          sbctx.save();
          sbctx.setTransform(SP.dpr, 0, 0, SP.dpr, 0, 0);
          const ox = SP.x, oy = SP.y, ww = world[2] * SP.scale, hh = world[3] * SP.scale;
          if (ox > 0) sbctx.clearRect(0, 0, ox, SP.viewH);
          if (oy > 0) sbctx.clearRect(0, 0, SP.viewW, oy);
          if (ox + ww < SP.viewW) sbctx.clearRect(ox + ww, 0, SP.viewW - (ox + ww), SP.viewH);
          if (oy + hh < SP.viewH) sbctx.clearRect(0, oy + hh, SP.viewW, SP.viewH - (oy + hh));
          sbctx.strokeStyle = "rgba(0, 0, 0, 0.32)";
          sbctx.lineWidth = 1;
          sbctx.strokeRect(ox - 0.5, oy - 0.5, ww + 1, hh + 1);
          sbctx.restore();
        }
      }, 150);
    }
  }

  function scheduleSplit(commit = false) {
    if (commit) SP.forceCommit = true;
    if (!SP.raf && SP.active) SP.raf = requestAnimationFrame(renderSplitFrame);
  }

  // ── #splitSheetMenu ARIA Listbox Helpers ──────────────────────────────────
  function isSplitSheetMenuOpen() {
    const menu = el("splitSheetMenu");
    return Boolean(SP.active && menu && !menu.hidden);
  }

  function focusSplitSheetOption(opts, index) {
    if (!opts.length) return;
    const clamped = ((index % opts.length) + opts.length) % opts.length;
    for (let i = 0; i < opts.length; i++) opts[i].tabIndex = i === clamped ? 0 : -1;
    opts[clamped].focus({ preventScroll: true });
    opts[clamped].scrollIntoView?.({ block: "nearest" });
  }

  function openSplitSheetMenu({ focus = "selected" } = {}) {
    const menu = el("splitSheetMenu");
    const btn = el("splitSheetBtn");
    if (!menu || !btn || !SP.active) return false;
    menu.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    const opts = [...menu.querySelectorAll('[role="option"]')];
    if (opts.length) {
      let targetIdx = 0;
      if (focus === "last") targetIdx = opts.length - 1;
      else if (focus === "selected") {
        const selIdx = opts.findIndex((o) => o.getAttribute("aria-selected") === "true");
        targetIdx = selIdx >= 0 ? selIdx : 0;
      }
      focusSplitSheetOption(opts, targetIdx);
    }
    return true;
  }

  function closeSplitSheetMenu({ restoreFocus = false } = {}) {
    const menu = el("splitSheetMenu");
    const btn = el("splitSheetBtn");
    const wasOpen = Boolean(menu && !menu.hidden);
    if (menu) menu.hidden = true;
    btn?.setAttribute("aria-expanded", "false");
    if (restoreFocus && wasOpen) btn?.focus({ preventScroll: true });
    return wasOpen;
  }

  function populateSplitPicker() {
    const menu = el("splitSheetMenu");
    const lbl = el("splitSheetLabel");
    if (lbl) lbl.textContent = SP.data ? (MR.shortMapLabel ? MR.shortMapLabel(SP.data) : SP.data.name) : "";
    if (menu) {
      menu.replaceChildren();
      let firstOpt = null;
      let anySelected = false;
      for (const w of MR.shelfItems || []) {
        if (w.id === MR.data?.id) continue;
        const opt = document.createElement("button");
        opt.type = "button";
        opt.setAttribute("role", "option");
        opt.className = "split-sheet-opt";
        opt.dataset.sheetId = w.id;
        opt.textContent = MR.shortMapLabel ? MR.shortMapLabel(w) : w.name;
        const active = Boolean(SP.data && w.id === SP.data.id);
        opt.setAttribute("aria-selected", active ? "true" : "false");
        opt.tabIndex = active ? 0 : -1;
        if (active) anySelected = true;
        if (!firstOpt) firstOpt = opt;
        opt.addEventListener("click", () => {
          closeSplitSheetMenu({ restoreFocus: true });
          setSplitSheet(w);
        });
        menu.append(opt);
      }
      if (!anySelected && firstOpt) firstOpt.tabIndex = 0;
    }
    const role = el("splitPane")?.querySelector(".split-pane-role");
    if (role && SP.data) {
      role.textContent = SP.data.geography?.chart === "timeline" ? "Timeline" : SP.data.geography?.chart === "elevation" ? "Cutaway" : "Map";
    }
  }

  function updatePeerNotice(otherSheets, evName) {
    const notice = el("splitPeerNotice");
    if (!notice) return;
    if (!otherSheets?.length) {
      notice.hidden = true;
      notice.replaceChildren();
      return;
    }
    const top = otherSheets[0];
    const lbl = MR.shortMapLabel ? MR.shortMapLabel(top.sheet) : top.sheet.name;
    notice.hidden = false;
    notice.replaceChildren();
    const span = document.createElement("span");
    span.textContent = `${evName ? evName + " · " : ""}On ${lbl} (${top.places[0]?.name || ""})`;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "split-notice-btn";
    btn.textContent = "Switch map";
    btn.onclick = () => {
      updatePeerNotice([], "");
      setSplitSheet(top.sheet, { keepPeer: true });
      if (MR.selectedDiagHit?.event) syncSplitFromEvent(MR.selectedDiagHit.event, { pin: true, allowSwitch: false });
    };
    notice.append(span, btn);
  }

  function syncSplitHash({ replace = true } = {}) {
    if (!MR.data || MR._syncingHash) return;
    if (MR.isDynamicChart?.()) {
      MR.syncDynamicUrlHash?.({ replace, preserveView: true });
      return;
    }
    const route = MR.parseHashRoute?.();
    const params = route && route.worldId === MR.data.id ? { ...route.params } : {};
    const ovParam = MR.serializeOverlayParam?.(MR.data);
    delete params.ov;
    if (ovParam) params.overlays = ovParam;
    else delete params.overlays;
    if (SP.active && MR.splitSheetId) params.with = MR.splitSheetId;
    else delete params.with;
    MR.updateUrlHash?.(MR.data.id, { replace, params });
  }

  function setSplitSheet(sheet, { keepPeer = false, syncUrl = true } = {}) {
    if (!sheet) return;
    SP.data = sheet;
    MR.splitSheetId = sheet.id;
    SP.style = matchStyleFor(sheet, MR.style);
    SP.lastLabelKey = "";
    SP.lastGeom = null;
    SP.lastGeomKey = "";
    SP.hoveredHit = null;
    if (!keepPeer) {
      SP.hoverPeer = null;
      SP.pinnedPeer = null;
      SP.primaryPinnedPeer = null;
      MR.setPrimaryPeerHighlights?.(null);
      updatePeerNotice([], "");
    }
    populateSplitPicker();
    renderOverlayBarInto(
      el("splitOverlayBar"),
      el("splitOverlayNoteBar"),
      SP.data,
      () => {
        clearSplitPlateCache();
        if (SP.data.geography?.standard === 4) syncSplitHash({ replace: true });
        scheduleSplit(true);
      },
      () => {
        if (SP.active) {
          requestAnimationFrame(() => {
            updateSplitMetrics();
            scheduleSplit(true);
          });
        }
      },
    );
    fitSplit(world, false);
    if (syncUrl) syncSplitHash({ replace: true });
  }

  function syncHandleOrientation() {
    const handle = el("splitHandle");
    if (!handle) return;
    handle.setAttribute("aria-orientation", window.innerWidth <= 1023 ? "horizontal" : "vertical");
  }

  function applySplitRatio() {
    const stage = el("stage");
    if (!stage) return;
    if (SP.active) {
      stage.style.setProperty("--split-primary", (SP.splitRatio * 100).toFixed(2) + "%");
    } else {
      stage.style.removeProperty("--split-primary");
    }
    syncHandleOrientation();
  }

  function bindSplitEvents() {
    if (SP.eventsBound) return;
    SP.eventsBound = true;
    const vp = el("splitViewport");
    const handle = el("splitHandle");
    if (!vp) return;

    const localP = (e) => {
      const r = vp.getBoundingClientRect();
      SP.viewLeft = r.left;
      SP.viewTop = r.top;
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    vp.addEventListener("wheel", (e) => {
      if (!SP.active || !SP.data) return;
      e.preventDefault();
      const p = localP(e);
      const delta = clamp(-e.deltaY, -180, 180);
      zoomSplit(Math.exp(delta * 0.0022), p.x, p.y);
    }, { passive: false });

    vp.addEventListener("dblclick", (e) => {
      if (!SP.active || !SP.data) return;
      const p = localP(e);
      zoomSplit(1.75, p.x, p.y);
    });

    vp.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || SP.pointers.size >= 2) return;
      if (isSplitSheetMenuOpen()) closeSplitSheetMenu({ restoreFocus: false });
      SP.anim = null;
      const p = localP(e);
      const wx = (p.x - SP.x) / SP.scale, wy = (p.y - SP.y) / SP.scale;
      const hit = !SP.pointers.size ? splitHitAt(wx, wy) : null;
      SP.tap = { ...p, hit };
      vp.setPointerCapture(e.pointerId);
      SP.pointers.set(e.pointerId, p);
    });

    vp.addEventListener("pointermove", (e) => {
      const p = localP(e);
      if (!SP.pointers.has(e.pointerId)) {
        if (!SP.active || !SP.data) return;
        const wx = (p.x - SP.x) / SP.scale, wy = (p.y - SP.y) / SP.scale;
        const hit = splitHitAt(wx, wy);
        SP.hoveredHit = hit;
        vp.classList.toggle("pointer", Boolean(hit));
        drawSplitHover();
        syncPrimaryFromSplitHit(hit, false);
        return;
      }
      if (SP.tap && Math.hypot(SP.tap.x - p.x, SP.tap.y - p.y) > 6) SP.tap = null;
      const before = [...SP.pointers.values()];
      SP.pointers.set(e.pointerId, p);
      const after = [...SP.pointers.values()];
      const u = (before[0].x + before.at(-1).x) / 2;
      const v = (before[0].y + before.at(-1).y) / 2;
      if (before.length === 2) {
        const d0 = Math.max(1, Math.hypot(before[0].x - before[1].x, before[0].y - before[1].y));
        const d1 = Math.max(1, Math.hypot(after[0].x - after[1].x, after[0].y - after[1].y));
        zoomSplit(d1 / d0, u, v);
      }
      SP.x += (after[0].x + after.at(-1).x) / 2 - u;
      SP.y += (after[0].y + after.at(-1).y) / 2 - v;
      scheduleSplit(true);
    });

    vp.addEventListener("pointerup", (e) => {
      if (SP.tap && SP.pointers.has(e.pointerId)) {
        syncPrimaryFromSplitHit(SP.tap.hit || null, true);
      }
      SP.tap = null;
      SP.pointers.delete(e.pointerId);
    });

    vp.addEventListener("pointercancel", (e) => {
      SP.tap = null;
      SP.pointers.delete(e.pointerId);
    });

    vp.addEventListener("pointerleave", () => {
      if (SP.hoveredHit) {
        SP.hoveredHit = null;
        vp.classList.remove("pointer");
        drawSplitHover();
        MR.setPrimaryPeerHighlights?.(SP.primaryPinnedPeer || null);
      }
    });

    const sheetBtn = el("splitSheetBtn");
    const sheetMenu = el("splitSheetMenu");
    sheetBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isSplitSheetMenuOpen()) closeSplitSheetMenu({ restoreFocus: true });
      else openSplitSheetMenu({ focus: "selected" });
    });
    sheetBtn?.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        openSplitSheetMenu({ focus: "selected" });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        e.stopPropagation();
        openSplitSheetMenu({ focus: "last" });
      } else if (e.key === "Escape" && isSplitSheetMenuOpen()) {
        e.preventDefault();
        e.stopPropagation();
        closeSplitSheetMenu({ restoreFocus: true });
      }
    });
    sheetMenu?.addEventListener("keydown", (e) => {
      const opts = [...sheetMenu.querySelectorAll('[role="option"]')];
      if (!opts.length) return;
      const curIdx = Math.max(0, opts.indexOf(document.activeElement));
      if (e.key === "ArrowDown") {
        e.preventDefault();
        e.stopPropagation();
        focusSplitSheetOption(opts, curIdx + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        e.stopPropagation();
        focusSplitSheetOption(opts, curIdx - 1);
      } else if (e.key === "Home") {
        e.preventDefault();
        e.stopPropagation();
        focusSplitSheetOption(opts, 0);
      } else if (e.key === "End") {
        e.preventDefault();
        e.stopPropagation();
        focusSplitSheetOption(opts, opts.length - 1);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        opts[curIdx]?.click();
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeSplitSheetMenu({ restoreFocus: true });
      } else if (e.key === "Tab") {
        closeSplitSheetMenu({ restoreFocus: false });
      }
    });
    document.addEventListener("click", (e) => {
      const wrap = el("splitSheetSelect");
      if (isSplitSheetMenuOpen() && wrap && !wrap.contains(e.target)) {
        closeSplitSheetMenu({ restoreFocus: false });
      }
    });

    el("splitFollow")?.addEventListener("click", (e) => {
      SP.follow = !SP.follow;
      e.currentTarget.setAttribute("aria-pressed", String(SP.follow));
    });

    el("splitSwap")?.addEventListener("click", () => MR.swapSplit());
    el("splitClose")?.addEventListener("click", () => MR.closeSplit());
    el("splitZoomIn")?.addEventListener("click", () => zoomSplit(1.45));
    el("splitZoomOut")?.addEventListener("click", () => zoomSplit(1 / 1.45));
    el("splitZoomFit")?.addEventListener("click", () => fitSplit(world, true));

    // Keyboard pan/zoom on #splitViewport — never leak focus into Pane A
    vp.addEventListener("keydown", (e) => {
      if (!SP.active || !SP.data) return;
      const step = e.shiftKey ? 140 : 60;
      if (e.key === "ArrowLeft") { SP.x += step; scheduleSplit(true); }
      else if (e.key === "ArrowRight") { SP.x -= step; scheduleSplit(true); }
      else if (e.key === "ArrowUp") { SP.y += step; scheduleSplit(true); }
      else if (e.key === "ArrowDown") { SP.y -= step; scheduleSplit(true); }
      else if (e.key === "+" || e.key === "=") zoomSplit(1.3);
      else if (e.key === "-" || e.key === "_") zoomSplit(1 / 1.3);
      else if (e.key === "Home" || e.key === "0") fitSplit(world, true);
      else return;
      e.preventDefault();
      e.stopPropagation();
    });

    // Draggable divider (horizontal on desktop, vertical on <=1023px tablet/mobile) + keyboard resizing
    if (handle) {
      let dragging = false;
      const isVertical = () => window.innerWidth <= 1023;
      const resizeByRatio = (next) => {
        SP.splitRatio = clamp(next, 0.3, 0.7);
        SP.userSized = true;
        applySplitRatio();
        MR.updateViewMetrics?.();
        MR.schedule?.(true);
        updateSplitMetrics();
        scheduleSplit(true);
      };
      handle.addEventListener("pointerdown", (e) => {
        dragging = true;
        handle.setPointerCapture(e.pointerId);
        el("stage")?.classList.add("is-resizing-split");
      });
      handle.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const rect = el("stage").getBoundingClientRect();
        if (isVertical()) {
          if (rect.height < 100) return;
          resizeByRatio((e.clientY - rect.top) / rect.height);
        } else {
          if (rect.width < 100) return;
          resizeByRatio((e.clientX - rect.left) / rect.width);
        }
      });
      const stopDrag = () => {
        if (!dragging) return;
        dragging = false;
        el("stage")?.classList.remove("is-resizing-split");
      };
      handle.addEventListener("pointerup", stopDrag);
      handle.addEventListener("pointercancel", stopDrag);
      handle.addEventListener("dblclick", () => resizeByRatio(window.innerWidth <= 720 ? 0.48 : 0.52));
      handle.addEventListener("keydown", (e) => {
        if (!SP.active) return;
        const delta = e.shiftKey ? 0.08 : 0.03;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") resizeByRatio(SP.splitRatio - delta);
        else if (e.key === "ArrowRight" || e.key === "ArrowDown") resizeByRatio(SP.splitRatio + delta);
        else if (e.key === "Home") resizeByRatio(window.innerWidth <= 720 ? 0.48 : 0.52);
        else return;
        e.preventDefault();
        e.stopPropagation();
      });
    }

    if (typeof ResizeObserver !== "undefined") {
      SP.resizeObserver = new ResizeObserver(() => {
        if (!SP.active) return;
        const prevFit = SP.fitted;
        if (updateSplitMetrics() && prevFit > 0) {
          const ratio = SP.scale / prevFit;
          SP.scale = SP.fitted * ratio;
          scheduleSplit(true);
        }
      });
      SP.resizeObserver.observe(vp);
    }
  }

  function splitHitAt(wx, wy) {
    if (!SP.data) return null;
    const zoomRatio = splitZoom();
    const chart = SP.data.geography?.chart || "land";
    const geom = chart === "timeline" || chart === "genealogy" || chart === "diagram" ? { ...getSplitGeom(), _chart: chart } : null;
    return renderer.hitTest(wx, wy, SP.scale, SP.lastLabelLayout, null, {
      zoomRatio,
      geom,
      data: SP.data,
      settlements: true,
      zoomLandmarks: true,
      networks: true,
    });
  }

  // Bidirectional highlighting: Pane B -> Pane A (supports click-pinning + clean fallback when hit lacks a name)
  function resolvePrimaryPeerForSplitHit(hit) {
    if (!hit || !SP.data || !MR.data) return null;
    const primaryChart = MR.data.geography?.chart || "land";
    const splitChart = SP.data.geography?.chart || "land";
    if (primaryChart === "timeline" && splitChart !== "timeline") {
      const name = (hit.settlement || hit.detail || hit.title || hit.badge)?.name;
      if (!name) return null;
      const peer = MR.resolvePlaceOnTimeline?.(name, SP.data, MR.data);
      return peer?.eventIds?.size ? peer : null;
    }
    if (primaryChart !== "timeline" && splitChart === "timeline" && hit.kind === "tevent" && hit.event) {
      const res = MR.resolveEventOnSheet?.(hit.event, MR.data, MR.routes);
      return res?.places?.length || res?.routeIndices?.size ? res : null;
    }
    return null;
  }

  function syncPrimaryFromSplitHit(hit, clicked) {
    if (!SP.active || !SP.data || !MR.data) return;
    const peer = resolvePrimaryPeerForSplitHit(hit);
    if (clicked) {
      SP.primaryPinnedPeer = peer;
      MR.setPrimaryPeerHighlights?.(SP.primaryPinnedPeer);
      if (peer?.places?.length) {
        const p = peer.places[0];
        MR.panToWorldPoint?.(p.x, p.y);
      }
      return;
    }
    MR.setPrimaryPeerHighlights?.(peer || SP.primaryPinnedPeer || null);
  }

  // Bidirectional highlighting: Pane A -> Pane B
  function syncSplitFromEvent(evOrList, { pin = false, allowSwitch = false } = {}) {
    if (!SP.active || !SP.data || !MR.data) return;
    const events = Array.isArray(evOrList) ? evOrList.filter(Boolean) : evOrList ? [evOrList] : [];
    if (!events.length) {
      if (pin) SP.pinnedPeer = null;
      else SP.hoverPeer = null;
      if (!SP.pinnedPeer) updatePeerNotice([], "");
      drawSplitHover();
      return;
    }
    if (SP.data.geography?.chart === "timeline") return;
    let res = MR.resolveEventOnSheet?.(events, SP.data, []);
    if (allowSwitch && SP.follow && !res?.places?.length && res?.otherSheets?.length) {
      setSplitSheet(res.otherSheets[0].sheet, { keepPeer: true });
      res = MR.resolveEventOnSheet?.(events, SP.data, []);
    }
    const peer = res?.places?.length ? res : null;
    if (pin) SP.pinnedPeer = peer;
    else SP.hoverPeer = peer;
    updatePeerNotice(peer ? [] : res?.otherSheets || [], events.length === 1 ? events[0].name : "");
    drawSplitHover();
    if (pin && SP.follow && peer?.places?.length) {
      panSplitToWorldPoint(peer.places[0].x, peer.places[0].y);
    }
  }

  function syncSplitFromPrimaryHit(hit, { pin = false } = {}) {
    if (!SP.active || !SP.data || !MR.data) return;
    if (!hit) {
      if (pin) SP.pinnedPeer = null;
      else SP.hoverPeer = null;
      if (!SP.pinnedPeer) updatePeerNotice([], "");
      drawSplitHover();
      return;
    }
    const primaryChart = MR.data.geography?.chart || "land";
    const splitChart = SP.data.geography?.chart || "land";
    if (primaryChart === "timeline" && hit.kind === "tevent" && hit.event) {
      syncSplitFromEvent(hit.event, { pin, allowSwitch: pin });
    } else if (primaryChart !== "timeline" && splitChart === "timeline") {
      const name = (hit.settlement || hit.detail || hit.title || hit.badge)?.name;
      const peer = name ? MR.resolvePlaceOnTimeline?.(name, MR.data, SP.data) : null;
      const resolved = peer?.eventIds?.size ? peer : null;
      if (pin) SP.pinnedPeer = resolved;
      else SP.hoverPeer = resolved;
      drawSplitHover();
    }
  }

  function openSplit(partnerId = null, { preservePrimaryCam = false, fromHash = false } = {}) {
    if (!MR.data || (MR.shelfItems || []).length < 2) return false;
    const partner =
      (partnerId && MR.shelfItems.find((w) => w.id === partnerId && w.id !== MR.data.id)) ||
      MR.defaultSplitPartner?.(MR.data, MR.shelfItems);
    if (!partner) return false;
    bindSplitEvents();
    SP.active = true;
    MR.splitActive = true;
    MR.splitSheetId = partner.id;
    if (!SP.userSized) SP.splitRatio = window.innerWidth <= 720 ? 0.48 : 0.52;
    el("stage")?.classList.add("split-active");
    if (el("splitHandle")) el("splitHandle").hidden = false;
    if (el("splitPane")) el("splitPane").hidden = false;
    // Auto-collapse inspector drawer below 1360px so both museum plates get generous width
    if (window.innerWidth < 1360 && !el("drawer")?.classList.contains("collapsed")) {
      MR.setDrawerCollapsed?.(true);
    }
    applySplitRatio();
    setSplitSheet(partner, { syncUrl: !fromHash });
    updateSplitButton();
    requestAnimationFrame(() => {
      MR.updateViewMetrics?.();
      if (!preservePrimaryCam && !MR._initialCam) MR.fit?.(world, false);
      else MR.schedule?.(true);
      updateSplitMetrics();
      fitSplit(world, false);
      if (MR.selectedDiagHit?.event) syncSplitFromEvent(MR.selectedDiagHit.event, { pin: true, allowSwitch: false });
    });
    return true;
  }

  function closeSplit({ fromHash = false } = {}) {
    if (!SP.active) return;
    SP.active = false;
    MR.splitActive = false;
    MR.splitSheetId = null;
    splitReliefGen++;
    if (SP.raf) {
      cancelAnimationFrame(SP.raf);
      SP.raf = 0;
    }
    if (SP.settleTimer) {
      clearTimeout(SP.settleTimer);
      SP.settleTimer = 0;
    }
    SP.anim = null;
    SP.pointers.clear();
    SP.tap = null;
    SP.data = null;
    SP.hoverPeer = null;
    SP.pinnedPeer = null;
    SP.primaryPinnedPeer = null;
    SP.hoveredHit = null;
    closeSplitSheetMenu({ restoreFocus: false });
    updatePeerNotice([], "");
    const splitOv = el("splitOverlayBar");
    if (splitOv) {
      splitOv.hidden = true;
      splitOv.replaceChildren();
    }
    const splitOvNote = el("splitOverlayNoteBar");
    if (splitOvNote) {
      splitOvNote.hidden = true;
      splitOvNote.replaceChildren();
    }
    MR.setPrimaryPeerHighlights?.(null);
    el("stage")?.classList.remove("split-active");
    el("stage")?.classList.remove("is-resizing-split");
    applySplitRatio();
    if (el("splitHandle")) el("splitHandle").hidden = true;
    if (el("splitPane")) el("splitPane").hidden = true;
    updateSplitButton();
    clearSplitPlateCache();
    for (const cid of ["splitBaseCanvas", "splitOverlayCanvas", "splitHoverCanvas"]) {
      const cv = el(cid);
      if (cv) {
        cv.width = 0;
        cv.height = 0;
      }
    }
    if (SP.activeRelief.bitmap) {
      SP.activeRelief.bitmap.close?.();
      SP.activeRelief = { worldId: null, bitmap: null, url: null, isHd: false };
    }
    if (!fromHash) syncSplitHash({ replace: true });
    requestAnimationFrame(() => {
      MR.updateViewMetrics?.();
      MR.fit?.(world, false);
    });
  }

  function swapSplit() {
    if (!SP.active || !SP.data || !MR.data) return;
    const oldPrimary = MR.data;
    const oldSplit = SP.data;
    SP.swapping = true;
    try {
      SP.pinnedPeer = null;
      SP.hoverPeer = null;
      SP.primaryPinnedPeer = null;
      MR.setPrimaryPeerHighlights?.(null);
      MR.onPrimarySelectChange?.(null);
      MR.selectCompanion?.(oldSplit);
      setSplitSheet(oldPrimary, { syncUrl: true });
    } finally {
      SP.swapping = false;
      updateSplitButton();
    }
  }

  function updateSplitButton() {
    const btn = el("splitBtn");
    if (!btn) return;
    const canSplit = Boolean(MR.data && (MR.shelfItems || []).length >= 2);
    btn.hidden = !canSplit;
    btn.setAttribute("aria-pressed", String(SP.active));
    if (canSplit) {
      const isTl = MR.data.geography?.chart === "timeline";
      const text = SP.active ? "Close split" : isTl ? "Side-by-side map" : "Side-by-side timeline";
      const lbl = btn.querySelector(".split-btn-label");
      if (lbl) lbl.textContent = text;
      btn.setAttribute("aria-label", text);
      btn.title = SP.active ? "Close side-by-side view" : "View timeline and map side by side with independent zoom";
    }
    if (SP.swapping) return;
    if (SP.active && (!canSplit || SP.data?.title !== MR.data?.title)) {
      closeSplit({ fromHash: true });
    } else if (SP.active && SP.data?.id === MR.data?.id) {
      const next = MR.defaultSplitPartner?.(MR.data, MR.shelfItems);
      if (next) setSplitSheet(next);
      else closeSplit({ fromHash: true });
    } else if (SP.active) {
      populateSplitPicker();
    }
  }

  el("splitBtn")?.addEventListener("click", () => {
    if (SP.active) closeSplit();
    else openSplit();
  });

  MR.openSplit = openSplit;
  MR.closeSplit = closeSplit;
  MR.swapSplit = swapSplit;
  MR.updateSplitButton = updateSplitButton;
  MR.isSplitSheetMenuOpen = isSplitSheetMenuOpen;
  MR.closeSplitSheetMenu = closeSplitSheetMenu;
  MR.onSplitViewportResize = function onSplitViewportResize() {
    if (!SP.active) return;
    syncHandleOrientation();
    if (!SP.userSized) {
      const targetRatio = window.innerWidth <= 720 ? 0.48 : 0.52;
      if (Math.abs(SP.splitRatio - targetRatio) > 0.001) {
        SP.splitRatio = targetRatio;
        applySplitRatio();
      }
    }
    updateSplitMetrics();
    scheduleSplit(true);
  };
  MR.clearSplitCaches = function clearSplitCaches() {
    clearSplitPlateCache();
    SP.lastGeom = null;
    SP.lastGeomKey = "";
    SP.lastLabelKey = "";
    SP.lastLabelLayout = null;
    if (SP.active && SP.data) scheduleSplit(true);
  };
  MR.syncSplitStyle = function syncSplitStyle(styleId) {
    if (!SP.active || !SP.data) return;
    const next = matchStyleFor(SP.data, styleId);
    if (next && next !== SP.style) {
      SP.style = next;
      clearSplitPlateCache();
      SP.lastLabelKey = "";
      scheduleSplit(true);
    }
  };
  MR.onPrimaryHoverChange = (hit) => syncSplitFromPrimaryHit(hit, { pin: false });
  MR.onPrimarySelectChange = (hit) => syncSplitFromPrimaryHit(hit, { pin: true });
  MR.syncSplitFromPlayhead = (activeEvents) => syncSplitFromEvent(activeEvents, { pin: false, allowSwitch: false });
  MR.setSplitCamera = (scale, x, y) => {
    if (!SP.active || !SP.data) return;
    SP.scale = clamp(scale, SP.fitted * 0.4, SP.fitted * 12);
    SP.x = x;
    SP.y = y;
    scheduleSplit(true);
  };
  MR.getSplitState = () => SP;
  MR._deoverlapPeerBadges = deoverlapPeerBadges;
})(window._MR);
