// SVG & high-resolution PNG export modal with displayOpts parity, HD relief upgrade, and WebKit-safe tiling.
((MR) => {
  const { map, trips, renderer, world, $, clamp, number, option, urlFor } = MR;

  function initExportFormats() {
    const sizes = MR.sizes || [8400];
    $("format").innerHTML =
      option("svg", "SVG · scalable, " + number(sizes[0]) + " px long edge") +
      sizes.map((size) => option(size, "PNG · " + number(size) + " px long edge")).join("");
  }

  function crop() {
    const [, , w, h] = world;
    const leftPx = MR.drawerInsetLeft();
    const a = clamp((leftPx - MR.x) / MR.scale, 0, w);
    const b = clamp(-MR.y / MR.scale, 0, h);
    const right = clamp((MR.viewW - MR.x) / MR.scale, 0, w);
    const bottom = clamp((MR.viewH - MR.y) / MR.scale, 0, h);
    return [a, b, Math.max(1, right - a), Math.max(1, bottom - b)];
  }

  async function pngFromSVG(svg) {
    const url = urlFor(svg);
    const img = new Image();
    let canvas = null;
    try {
      img.src = url;
      await img.decode();
      canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas 2D context unavailable");
      ctx.drawImage(img, 0, 0);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("No PNG produced");
      return URL.createObjectURL(blob);
    } finally {
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
      URL.revokeObjectURL(url);
    }
  }

  async function fetchBlobAsDataURI(url) {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error("Relief fetch HTTP " + resp.status);
    const blob = await resp.blob();
    return await new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = () => reject(fr.error || new Error("Could not read relief blob"));
      fr.readAsDataURL(blob);
    });
  }

  async function resolveReliefDataURI(worldObj, { preferHd = false } = {}) {
    if (preferHd && worldObj._reliefHdUrl) {
      try {
        return await fetchBlobAsDataURI(worldObj._reliefHdUrl);
      } catch {
        // Gracefully fall back to standard relief if HD asset is unavailable/offline
      }
    }
    if (worldObj.relief) return worldObj.relief;
    if (!worldObj._reliefUrl) return null;
    try {
      return await fetchBlobAsDataURI(worldObj._reliefUrl);
    } catch {
      return null;
    }
  }

  async function runTiledPng(exportData, styleId, opts) {
    const res = await renderer.exportTiledPNG(exportData, styleId, opts);
    if (!res) throw new Error("Tiled PNG produced no output");
    if (typeof res === "string") return { href: res, capped: false };
    if (res instanceof Blob) return { href: URL.createObjectURL(res), capped: false };
    if (res.blob instanceof Blob) {
      return { href: URL.createObjectURL(res.blob), capped: Boolean(res.capped), width: res.width, height: res.height };
    }
    if (typeof res.toBlob === "function") {
      try {
        const blob = await new Promise((resolve) => res.toBlob(resolve, "image/png"));
        if (!blob) throw new Error("No PNG produced");
        return { href: URL.createObjectURL(blob), capped: false };
      } finally {
        res.width = 0;
        res.height = 0;
      }
    }
    throw new Error("Unsupported tiled PNG result");
  }

  function isSafariOrIOS() {
    const ua = navigator.userAgent || "";
    return /iP(ad|hone|od)/.test(ua) || (/AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|Firefox/.test(ua));
  }

  function exportGrainDataURI() {
    if (MR.shared.grain) return MR.shared.grain;
    if (typeof renderer.getGrainDataURL === "function") {
      try {
        return renderer.getGrainDataURL() || "";
      } catch {}
    }
    if (typeof renderer.getGrainCanvas === "function") {
      try {
        return renderer.getGrainCanvas().toDataURL("image/png") || "";
      } catch {}
    }
    return "";
  }

  async function copyCitation(record, format = "BibTeX") {
    try {
      const { revision, publicLinks } = MR.atlasData;
      const citation = MR.cite({ ...record, revision, publicLinks, contentDigest: true });
      const text = format === "BibTeX" ? citation.bibtex : JSON.stringify(citation.csl, null, 2);
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Offline and non-secure readers may lack the Clipboard API.
        const button = document.activeElement;
        const field = document.createElement("textarea");
        field.readOnly = true;
        field.value = text;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.querySelector("dialog[open]").appendChild(field);
        try {
          field.select();
          if (!document.execCommand("copy")) throw new Error("Copy denied");
        } finally {
          field.remove();
          button?.focus({ preventScroll: true });
        }
      }
      MR.showToast(format + " copied.");
    } catch {
      MR.showToast("Could not copy " + format + ".");
    }
  }

  function bindExportEvents() {
    $("guide").onclick = () => {
      MR.closePopovers(false);
      $("infoDialog").showModal();
    };
    const copySheet = (format) => {
      const { id, name, title } = MR.data;
      const visit = MR.routes[MR.activeRoute]?.visits?.[MR.current];
      const locator = visit ? [visit.place, visit.label, visit.locator].join(" · ") : name;
      const route = MR.formatHashRoute(id, visit && { visit: visit.id });
      return copyCitation({ id, title, locator, route }, format);
    };
    $("copyBibtex").onclick = () => copySheet("BibTeX");
    $("copyCsl").onclick = () => copySheet("CSL-JSON");
    document.querySelectorAll(".close").forEach((b) => (b.onclick = () => b.closest("dialog").close()));

    $("export").onclick = () => {
      MR.closePopovers(false);
      $("status").textContent = "";
      const isDyn = Boolean(MR.isDynamicChart?.());
      const useOverlay = MR.usesJourneyOverlay ? MR.usesJourneyOverlay() : true;
      $("partial").hidden = isDyn || MR.current < 0;
      $("scope").value = "part";
      const visRoutes = useOverlay ? MR.visibleRoutes(true) : [];
      const dynSummary = isDyn ? MR.getDynamicSummary?.() || "" : "";
      $("description").textContent = [
        map.stylesFor(MR.data)[MR.style],
        MR.activeLayerSet?.()?.label,
        dynSummary || (!isDyn ? MR.mergedCatalog?.title : ""),
        ...visRoutes.map((r) => r.name),
      ]
        .filter(Boolean)
        .join(" · ");
      $("framing").innerHTML =
        (MR.activeRegion ? option("region", MR.activeRegion) : "") +
        (visRoutes.length ? option("journey", "Full journey") : "") +
        option(
          "world",
          isDyn
            ? MR.dynamicViewKey?.()
              ? "Current dynamic plate"
              : "Full plate"
            : $("regions").hidden
              ? "Full map"
              : "All regions",
        ) +
        option("view", "Current view");
      $("save").showModal();
    };

    $("saveFile").onclick = async () => {
      const format = $("format").value;
      const mode = $("framing").value;
      const isDyn = Boolean(MR.isDynamicChart?.());
      const useOverlay = MR.usesJourneyOverlay ? MR.usesJourneyOverlay() : true;
      const partial = !isDyn && MR.current >= 0 && $("scope").value === "part";
      // Capture the resolved reading before relief I/O. Toolbar settings,
      // playback and the active relief bitmap can all change during the wait.
      const style = MR.style;
      const displayOpts = { ...MR.displayOpts };
      const active = MR.activeOverlaysFor?.(MR.data);
      const exportOverlays = active && { ...active };
      const selected = useOverlay ? MR.visibleRoutes(!partial).map(r => ({ ...r, stops: [...r.stops] })) : [];
      const selectedKeys = trips.keys(selected);
      const exportDynamicView = isDyn && MR.dynamicView ? structuredClone(MR.dynamicView) : null;
      const exportDynamicKey = isDyn ? MR.dynamicViewKey?.(exportDynamicView) || "" : "";
      const exportPlayhead = exportDynamicView?.playhead || null;
      const exportActiveBooks =
        MR.data?.geography?.chart === "timeline" && MR.displayOpts.focusActiveBooks !== false && MR.selectedBooks?.length
          ? new Set(MR.selectedBooks.map((b) => b.title))
          : null;
      const dynSummary = isDyn ? MR.getDynamicSummary?.() || "" : "";
      const box = {
        region: [...MR.frame],
        journey: selected.length ? trips.bounds(MR.data, selected) : world,
        world,
        view: crop(),
      }[mode];
      // A narrow or partly off-sheet crop can hide most of the width without
      // changing the depth. Capture the camera before waiting for relief.
      const viewZoom = mode !== "view" ? 1 : MR.data.geography?.standard === 4
        ? MR.viewZoom()
        : Math.max(1, Math.min(world[2] / Math.max(1, box[2]), world[3] / Math.max(1, box[3])));
      const subject = mode === "region" ? MR.activeRegion : mode === "view" ? "Detail" : "";
      const title =
        [dynSummary || (!isDyn ? MR.mergedCatalog?.title : ""), subject, partial ? "Stop " + (MR.current + 1) : "",
          partial ? MR.routes[MR.activeRoute]?.visits?.[MR.current]?.label : ""]
          .filter(Boolean)
          .join(" · ") || MR.data.name;
      const filename = [
        MR.atlasData.title,
        MR.data.name,
        MR.activeLayerSet?.()?.id,
        dynSummary,
        !isDyn ? title : subject,
        ...selected.map((r) => r.name),
        map.stylesFor(MR.data)[MR.style],
      ]
        .filter(Boolean)
        .join("-")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-");
      const targetSize = Number(format) || MR.sizes[0];
      const wantsHd = format === "svg" || targetSize >= 4800;

      $("saveFile").disabled = true;
      $("status").textContent = "Rendering map…";
      try {
        const grain = exportGrainDataURI();
        const exportData = { ...MR.data, assets: { ...MR.shared, grain } };
        const styleObj = MR.data.styles[style];
        if (styleObj.usesRelief && displayOpts.terrain && (exportData._reliefHdUrl || (!exportData.relief && exportData._reliefUrl))) {
          if (wantsHd && exportData._reliefHdUrl) $("status").textContent = "Loading high-resolution relief…";
          const relUri = await resolveReliefDataURI(exportData, { preferHd: wantsHd });
          if (relUri) exportData.relief = relUri;
          $("status").textContent = "Rendering map…";
        }

        let href;
        let tiledMeta = null;
        const canTiled = typeof renderer.exportTiledPNG === "function";
        const preferTiled = format !== "svg" && canTiled && isSafariOrIOS() && targetSize > 4096;

        const chosen =
          exportData.geography?.standard >= 3 && selected.length
            ? trips.lit(selected, MR.activeRoute, partial ? MR.current : -1)
            : [];
        const plateOpts = {
          displayOpts,
          ...(exportOverlays ? { activeOverlays: exportOverlays } : {}),
          ...(mode === "view" ? { zoomRatio: viewZoom, viewBox: box } : {}),
          activeBooks: exportActiveBooks,
          dynamicView: exportDynamicView,
          dynamicKey: exportDynamicKey,
          playhead: exportPlayhead,
          ...(chosen.length ? { chosen } : {}),
        };
        const tiledOptions = {
          box: styleObj.timeline && mode === "region" ? world : box,
          size: targetSize,
          longEdge: targetSize,
          title,
          routes: selected,
          allNames: selectedKeys,
          badgeMode: (styleObj.genealogy || styleObj.timeline) && selected.length === 1 ? "numbers" : "letters",
          ...plateOpts,
        };
        const tiled = async () => {
          if (styleObj.usesRelief && displayOpts.terrain && exportData.relief) {
            const img = new Image();
            img.src = exportData.relief;
            await img.decode();
            tiledOptions.reliefImg = img;
          }
          return runTiledPng(exportData, style, tiledOptions);
        };
        const svg = () => trips.sheet(exportData, map.plate(exportData, style, plateOpts),
          box, title, selected, targetSize, selectedKeys, { displayOpts, preserveCrop: mode === "view", chosen, zoomRatio: plateOpts.zoomRatio });
        if (format === "svg") href = urlFor(svg());
        else if (preferTiled) {
          try {
            tiledMeta = await tiled();
            href = tiledMeta.href;
          } catch {
            href = await pngFromSVG(svg());
          }
        } else {
          try {
            href = await pngFromSVG(svg());
          } catch (error) {
            if (!canTiled) throw error;
            tiledMeta = await tiled();
            href = tiledMeta.href;
          }
        }

        const a = document.createElement("a");
        a.href = href;
        a.download = filename + "." + (format === "svg" ? "svg" : "png");
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
        $("status").textContent =
          tiledMeta?.capped && tiledMeta.width && tiledMeta.height
            ? `Download started (adjusted to ${tiledMeta.width}×${tiledMeta.height} px for this device).`
            : "Download started.";
      } catch (error) {
        console.error(error);
        $("status").textContent = "This browser could not render the image. Try SVG or a smaller PNG.";
      } finally {
        $("saveFile").disabled = false;
      }
    };
  }

  MR.initExportFormats = initExportFormats;
  MR.copyCitation = copyCitation;
  MR.crop = crop;
  MR.resolveReliefDataURI = resolveReliefDataURI;
  MR.bindExportEvents = bindExportEvents;
})(_MR);
