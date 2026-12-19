// Mythograph v3 Diagram Dispatcher: delegates to registered archetype builders (diagram-01..15)
// via the shared AtlasScene declarative vector stream, with unified dynamic control & caching API.
const AtlasDiagram = ((sceneMod, registry) => {
  const { create, drawPlateChrome, toSVG, theme } = sceneMod;

  // In Node, auto-load all installed archetype modules (diagram-01-*.js .. diagram-15-*.js).
  if (typeof module !== "undefined" && typeof require === "function") {
    const fs = require("node:fs");
    const path = require("node:path");
    const dir = __dirname;
    for (const file of fs.readdirSync(dir).sort()) {
      if (/^diagram-(?:0[1-9]|[1-9]\d).*\.js$/.test(file)) {
        require(path.join(dir, file));
      }
    }
  }

  function titleText(val, fb = "") {
    if (Array.isArray(val)) return val.map((x) => String(x || "").trim()).filter(Boolean).join(" ") || fb;
    if (val === undefined || val === null) return fb;
    const s = String(val).trim();
    return s || fb;
  }

  function cleanLabel(str, fb = "") {
    const s = titleText(str, fb).replace(/\s+/g, " ").trim();
    return s || fb;
  }

  function capWord(s) {
    const t = String(s || "").trim();
    if (!t) return "";
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function formatMinutes(mins) {
    const m = Math.round(Number(mins) || 0);
    const h24 = ((Math.floor(m / 60) % 24) + 24) % 24;
    const mm = ((m % 60) + 60) % 60;
    const suf = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${String(mm).padStart(2, "0")} ${suf}`;
  }

  function deriveControlsFromSpec(geo) {
    const arch = geo?.archetype || "matrix";
    const sp = geo?.spec || {};
    const out = {
      archetype: arch,
      defaultMode: "all",
      modes: [{ id: "all", label: "Full Plate" }],
      scrubber: null,
      lenses: [],
      filterLabel: null,
      filterOptions: [],
      presets: [],
      clickAction: "callout",
      entities: [],
      hasHops: false,
    };

    if (arch === "matrix") {
      const cols = Array.isArray(sp.columns) ? sp.columns : [];
      const groups = Array.isArray(sp.groups) ? sp.groups : [];
      const lanes = Array.isArray(sp.motifs?.lanes) ? sp.motifs.lanes : [];
      const isGam = cols.some((col) => /GAM/i.test(String(col.numeral || "")));
      out.defaultMode = "chronological";
      out.modes = [
        { id: "chronological", label: "Chronological" },
        { id: "density", label: "Motif Density" },
      ];
      if (cols.length) {
        out.scrubber = {
          kind: "episode",
          label: isGam ? "Gam" : "Episode",
          min: 0,
          max: cols.length - 1,
          step: 1,
          nullable: true,
          stops: cols.map((col, idx) => ({
            value: idx,
            id: String(col.id || idx),
            label: cleanLabel((col.roman ? col.roman + " · " : "") + titleText(col.title, col.id)),
            detail: cleanLabel(col.location || col.sublabel || ""),
          })),
        };
      }
      if (groups.length) {
        out.lenses = [
          { id: "all", label: "All Parts", group: "group" },
          ...groups.map((g) => ({
            id: String(g.id),
            label: cleanLabel(String(g.label || g.id).replace(/^PART\s+[IVX0-9]+\s*[·:-]\s*/i, ""), g.id),
            group: "group",
          })),
        ];
      }
      if (lanes.length) {
        out.filterLabel = cleanLabel(sp.motifs?.title || "Motifs");
        out.filterOptions = lanes.map((m) => ({
          id: String(m.id),
          label: cleanLabel(m.label || m.id),
          color: m.color || null,
        }));
      }
      out.entities = cols.map((col, idx) => ({
        id: String(col.id || idx),
        label: cleanLabel((col.roman ? col.roman + " · " : "") + titleText(col.title, col.id)),
        kind: "column",
        step: idx,
        group: col.group || null,
      }));
      out.clickAction = "scrub";
    } else if (arch === "flow") {
      const stages = Array.isArray(sp.stages) ? sp.stages : [];
      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "Full Campaign" },
        { id: "active-only", label: "Hide Future" },
      ];
      if (stages.length) {
        out.scrubber = {
          kind: "stage",
          label: "Campaign Stage",
          min: 0,
          max: stages.length - 1,
          step: 1,
          nullable: true,
          stops: stages.map((st, idx) => ({
            value: idx,
            id: String(st.id || idx),
            label: cleanLabel(st.place || st.id),
            detail: [st.date, Number.isFinite(st.strength) && sp.ribbon?.unit && sp.ribbon.source ? `${st.strength} ${sp.ribbon.unit}` : st.eventLabel].filter(Boolean).join(" · "),
          })),
        };
      }
      const lenses = [
        { id: "all", label: "All Streams", group: "stream" },
        { id: "primary", label: cleanLabel(sp.ribbon?.keyTitle || sp.ribbon?.railTitle || "Primary Column"), group: "stream" },
      ];
      if (sp.secondaryRibbon) {
        lenses.push({
          id: "secondary",
          label: cleanLabel(sp.secondaryRibbon.label || "Secondary Column"),
          group: "stream",
        });
      }
      for (const st of Array.isArray(sp.strands) ? sp.strands : []) {
        if (!st?.id) continue;
        lenses.push({ id: String(st.id), label: cleanLabel(st.title || st.label || st.id), group: "strand" });
      }
      for (const ct of Array.isArray(sp.counterThreads) ? sp.counterThreads : []) {
        if (!ct?.id) continue;
        lenses.push({ id: String(ct.id), label: cleanLabel(ct.label || ct.title || ct.id), group: "counter" });
      }
      for (const art of Array.isArray(sp.artifacts) ? sp.artifacts : []) {
        if (!art?.id) continue;
        lenses.push({ id: String(art.id), label: cleanLabel(art.label || art.title || art.id), group: "artifact" });
      }
      out.lenses = lenses;
      out.entities = stages.map((st, idx) => ({
        id: String(st.id || idx),
        label: cleanLabel(st.place || st.id),
        kind: "stage",
        step: idx,
      }));
      out.clickAction = "scrub";
    } else if (arch === "cosmology") {
      const astro = sp.astrolabe || sp.cosmology || {};
      const core = astro.core || null;
      const rings = Array.isArray(astro.rings) ? astro.rings : [];
      const nodes = Array.isArray(astro.nodes) ? astro.nodes : [];
      const links = Array.isArray(astro.links) ? astro.links : [];
      const mRows = Array.isArray(sp.matrix?.rows) ? sp.matrix.rows : [];
      const fItems = Array.isArray(sp.matrix?.footerStrip?.items) ? sp.matrix.footerStrip.items : [];

      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "Full Trace" },
        { id: "upstream", label: "Upstream Sources" },
        { id: "downstream", label: "Downstream Flow" },
      ];
      const lenses = [{ id: "all", label: "All Realms", group: "realm" }];
      if (core) {
        lenses.push({ id: "core", label: cleanLabel(titleText(core.title || core.name, "Core")), group: "realm" });
      }
      for (const rg of rings) {
        if (!rg?.id) continue;
        lenses.push({
          id: String(rg.id),
          label: cleanLabel(rg.label || rg.topLabel || rg.name || rg.id),
          group: "ring",
        });
      }
      if (nodes.length) {
        lenses.push({ id: "orbitals", label: "Outer Orbitals", group: "realm" });
        const hasAnom = nodes.some((n) => n.kind === "scar" || n.kind === "shard" || n.kind === "anomaly");
        if (hasAnom) lenses.push({ id: "anomalies", label: "Shards & Anomalies", group: "realm" });
      }
      out.lenses = lenses;

      const cTypeSet = new Set();
      for (const n of nodes) {
        for (const cd of n.conduits || []) {
          if (cd?.type) cTypeSet.add(String(cd.type));
        }
      }
      for (const lk of links) {
        if (lk?.type) cTypeSet.add(String(lk.type));
      }
      const typeLabels = {
        derived: "Derived",
        shattered: "Shattered",
        arterial: "Arterial",
        scar: "Scar / Relic",
        kin: "Kin",
        blind: "Blind-Spot",
      };
      if (cTypeSet.size) {
        out.filterLabel = "Conduit Layers";
        out.filterOptions = Array.from(cTypeSet).map((t) => ({
          id: t,
          label: typeLabels[t] || capWord(t),
        }));
      }

      const entities = [];
      if (core) {
        entities.push({ id: String(core.id || "core"), label: cleanLabel(titleText(core.title || core.name, "Core")), kind: "core" });
      }
      for (const rg of rings) {
        for (const sec of rg.sectors || []) {
          if (!sec?.id) continue;
          entities.push({ id: String(sec.id), label: cleanLabel(sec.name || sec.id), kind: "sector", group: rg.id });
        }
      }
      for (const nd of nodes) {
        if (!nd?.id) continue;
        entities.push({ id: String(nd.id), label: cleanLabel(nd.name || nd.id), kind: nd.kind || "node" });
      }
      for (const row of mRows) {
        if (!row?.id) continue;
        entities.push({
          id: String(row.id),
          label: cleanLabel(row.prefix ? `${row.prefix} ${row.name}` : row.name || row.id),
          kind: "matrix-row",
        });
      }
      for (const fi of fItems) {
        if (!fi?.id) continue;
        entities.push({
          id: String(fi.id),
          label: cleanLabel([fi.card, fi.occupant].filter(Boolean).join(" — ") || fi.id),
          kind: "footer-item",
        });
      }
      out.entities = entities;
      out.clickAction = "trace";
    } else if (arch === "epistemic") {
      const zones = Array.isArray(sp.zones) ? sp.zones : [];
      const containers = Array.isArray(sp.containers) ? sp.containers : [];
      const entitiesRaw = Array.isArray(sp.entities) ? sp.entities : [];
      const tiers = Array.isArray(sp.tiers) ? sp.tiers : [];
      const stages = Array.isArray(sp.stages) ? sp.stages : [];

      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "All Layers" },
        { id: "narrator-mask", label: "Narrator Mask" },
        { id: "tier-1", label: "Canonical (I)" },
        { id: "gaps-2-3", label: "Gaps (II–III)" },
      ];
      if (stages.length) {
        out.scrubber = {
          kind: "stage",
          label: "Revelation Stage",
          min: 0,
          max: stages.length - 1,
          step: 1,
          nullable: true,
          stops: stages.map((st, idx) => ({
            value: idx,
            id: String(st.id || idx),
            label: cleanLabel(st.label || st.title || `Stage ${idx + 1}`),
            detail: cleanLabel(st.detail || st.subtitle || ""),
          })),
        };
      }
      if (zones.length) {
        out.lenses = [
          { id: "all", label: "All Zones", group: "zone" },
          ...zones.map((z) => ({ id: String(z.id), label: cleanLabel(z.label || z.id), group: "zone" })),
        ];
      } else {
        const roots = containers.filter((ct) => (ct.depth || 0) === 0);
        if (roots.length > 1) {
          out.lenses = [
            { id: "all", label: "All Domains", group: "container" },
            ...roots.map((ct) => ({ id: String(ct.id), label: cleanLabel(ct.label || ct.id), group: "container" })),
          ];
        }
      }
      const ents = [];
      for (const ct of containers) {
        if (ct?.id) ents.push({ id: String(ct.id), label: cleanLabel(ct.label || ct.id), kind: "container" });
      }
      for (const e of entitiesRaw) {
        if (e?.id) ents.push({ id: String(e.id), label: cleanLabel(e.label || e.id), kind: e.kind || "entity" });
      }
      for (const tr of tiers) {
        for (const it of tr.items || []) {
          const cid = String(it.id || (it.ref != null ? `claim-${it.ref}` : ""));
          if (cid) {
            ents.push({
              id: cid,
              label: cleanLabel(it.ref != null ? `#${it.ref} · ${it.title || it.claim}` : it.title || it.claim || cid),
              kind: "claim",
            });
          }
        }
      }
      out.entities = ents;
      out.clickAction = "isolate";
    } else if (arch === "itinerary") {
      const samples = Array.isArray(sp.samples) ? sp.samples : Array.isArray(sp.stops) ? sp.stops : [];
      const travelers = Array.isArray(sp.travelers) ? sp.travelers : [];
      const stations = Array.isArray(sp.stations) ? sp.stations : [];
      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "Full Itinerary" },
        { id: "verified-only", label: "Verified Stops" },
        { id: "dwells", label: "Confirmed Dwells" },
      ];
      if (samples.length) {
        out.scrubber = {
          kind: "stage",
          label: "Itinerary Step",
          min: 0,
          max: samples.length - 1,
          step: 1,
          nullable: true,
          stops: samples.map((s, idx) => ({
            value: idx,
            id: String(s.id || `s-${idx}`),
            label: cleanLabel(s.label || s.place || `Stop ${idx + 1}`),
            detail: cleanLabel(s.locator || s.clock || ""),
          })),
        };
      }
      out.lenses = [
        { id: "all", label: "All Travelers", group: "traveler" },
        ...travelers.map((t) => ({ id: String(t.id), label: cleanLabel(t.name || t.id), group: "traveler" })),
        ...stations.slice(0, 8).map((st) => ({ id: String(st.id || st.name), label: cleanLabel(st.name || st.id), group: "station" })),
      ];
      out.entities = samples.map((s, idx) => ({ id: String(s.id || `s-${idx}`), label: cleanLabel(s.label || s.place || s.id), kind: "sample" }));
      out.clickAction = "scrub";
    } else if (arch === "ledger") {
      const entries = Array.isArray(sp.entries) ? sp.entries : Array.isArray(sp.transfers) ? sp.transfers : [];
      const accounts = Array.isArray(sp.accounts) ? sp.accounts : Array.isArray(sp.actors) ? sp.actors : [];
      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "Full Ledger" },
        { id: "verified-transfers", label: "Observed Transfers" },
        { id: "claims-only", label: "Offers & Claims" },
        { id: "disputed", label: "Disputed Items" },
      ];
      if (entries.length) {
        out.scrubber = {
          kind: "stage",
          label: "Ledger Entry",
          min: 0,
          max: entries.length - 1,
          step: 1,
          nullable: true,
          stops: entries.map((e, idx) => ({
            value: idx,
            id: String(e.id || `e-${idx}`),
            label: cleanLabel(`${e.asset || "Entry"} · ${e.kind || ""}`),
            detail: cleanLabel(e.locator || ""),
          })),
        };
      }
      out.lenses = [
        { id: "all", label: "All Accounts", group: "account" },
        ...accounts.map((a) => ({ id: String(a.id || a.name), label: cleanLabel(a.name || a.id), group: "account" })),
      ];
      out.entities = entries.map((e, idx) => ({ id: String(e.id || `e-${idx}`), label: cleanLabel(e.asset || e.id), kind: "entry" }));
      out.clickAction = "scrub";
    } else if (arch === "testimony") {
      const actions = Array.isArray(sp.actions) ? sp.actions : Array.isArray(sp.steps) ? sp.steps : [];
      const carriers = Array.isArray(sp.carriers) ? sp.carriers : [];
      const witnesses = Array.isArray(sp.witnesses) ? sp.witnesses : [];
      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "All Testimony" },
        { id: "firsthand-only", label: "Attested Access" },
        { id: "disputed-highlight", label: "Gaps & Disputes" },
        { id: "channel-trace", label: "Carrier Copies" },
      ];
      if (actions.length) {
        out.scrubber = {
          kind: "stage",
          label: "Disclosure Step",
          min: 0,
          max: actions.length - 1,
          step: 1,
          nullable: true,
          stops: actions.map((a, idx) => ({
            value: idx,
            id: String(a.id || `a-${idx}`),
            label: cleanLabel(`${a.actor || "Witness"} · ${a.kind || ""}`),
            detail: cleanLabel(a.locator || ""),
          })),
        };
      }
      out.lenses = [
        { id: "all", label: "All Carriers & Witnesses", group: "carrier" },
        ...carriers.map((cr) => ({ id: String(cr.id), label: cleanLabel(cr.label || cr.id), group: "carrier" })),
        ...witnesses.map((w) => ({ id: String(w.id || w.name), label: cleanLabel(w.name || w.id), group: "witness" })),
      ];
      out.entities = [...carriers.map((cr) => ({ id: String(cr.id), label: cleanLabel(cr.label || cr.id), kind: "carrier" })), ...witnesses.map((w) => ({ id: String(w.id || w.name), label: cleanLabel(w.name || w.id), kind: "witness" }))];
      out.clickAction = "trace";
    } else if (arch === "forks") {
      const states = Array.isArray(sp.states) ? sp.states : Array.isArray(sp.nodes) ? sp.nodes : [];
      const stages = Array.isArray(sp.stages) ? sp.stages : [];
      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "All Branches" },
        { id: "canonical-only", label: "Enacted Only" },
        { id: "counterfactual", label: "Counterfactuals" },
        { id: "flip-assumption", label: "Flip Assumption" },
      ];
      if (stages.length || states.length) {
        const stopCount = stages.length || Math.min(8, states.length);
        out.scrubber = {
          kind: "stage",
          label: "Decision Stage",
          min: 0,
          max: Math.max(0, stopCount - 1),
          step: 1,
          nullable: true,
          stops: stages.length
            ? stages.map((st, idx) => ({ value: idx, id: String(st.id || `st-${idx}`), label: cleanLabel(st.label || `Stage ${idx + 1}`), detail: "" }))
            : states.slice(0, stopCount).map((st, idx) => ({ value: idx, id: String(st.id || `st-${idx}`), label: cleanLabel(st.label || st.id), detail: cleanLabel(st.locator || "") })),
        };
      }
      out.lenses = [
        { id: "all", label: "All Outcomes", group: "mode" },
        { id: "enacted", label: "Enacted", group: "mode" },
        { id: "predicted", label: "Forecast / Predicted", group: "mode" },
        { id: "averted", label: "Averted", group: "mode" },
        { id: "disputed", label: "Disputed / Open", group: "mode" },
      ];
      out.entities = states.map((st) => ({ id: String(st.id), label: cleanLabel(st.label || st.id), kind: "state" }));
      out.clickAction = "trace";
    } else if (arch === "score") {
      const cues = Array.isArray(sp.cues) ? sp.cues : [];
      const staves = Array.isArray(sp.staves) ? sp.staves : [];
      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "Full Score" },
        { id: "cues-only", label: "Stage Cues Only" },
        { id: "voices-only", label: "Spoken Voices" },
        { id: "recollections", label: "Reports & Echoes" },
      ];
      if (cues.length) {
        out.scrubber = {
          kind: "stage",
          label: "Cue Measure",
          min: 0,
          max: cues.length - 1,
          step: 1,
          nullable: true,
          stops: cues.map((q, idx) => ({
            value: idx,
            id: String(q.id || `q-${idx}`),
            label: cleanLabel(q.sound || q.agent || `Cue ${idx + 1}`),
            detail: cleanLabel(q.locator || (q.line != null ? `Line ${q.line}` : "")),
          })),
        };
      }
      out.lenses = [
        { id: "all", label: "All Staves", group: "stave" },
        ...staves.map((st) => ({ id: String(st.id), label: cleanLabel(st.label || st.id), group: "stave" })),
      ];
      out.entities = cues.map((q, idx) => ({ id: String(q.id || `q-${idx}`), label: cleanLabel(q.sound || q.agent || q.id), kind: "cue" }));
      out.clickAction = "scrub";
    } else if (arch === "board") {
      const marks = Array.isArray(sp) ? sp : [];
      const hyps = Array.isArray(geo?.hypotheses) ? geo.hypotheses : [];
      if (hyps.length) {
        const defHyp = hyps.find((h) => h.default);
        out.defaultMode = defHyp ? String(defHyp.id) : "all";
        out.modes = [
          { id: "all", label: "All Readings" },
          ...hyps.map((h) => ({ id: String(h.id), label: cleanLabel(h.label || h.id), ...(h.note ? { note: h.note } : {}) })),
        ];
      }
      const lensIds = [];
      const seenLens = new Set();
      for (const m of marks) {
        const vals = Array.isArray(m?.lens) ? m.lens : typeof m?.lens === "string" ? [m.lens] : [];
        for (const v of vals) {
          if (!v || seenLens.has(v)) continue;
          seenLens.add(v);
          lensIds.push(String(v));
        }
      }
      if (lensIds.length) {
        out.lenses = [
          { id: "all", label: "All Layers", group: "lens" },
          ...lensIds.map((id) => ({ id, label: capWord(id.replace(/[-_]+/g, " ")), group: "lens" })),
        ];
      }
      out.entities = marks.filter(m => m.note).map(m => ({ id: m.id, label: cleanLabel(m.name || m.title || m.label || m.id), kind: m.mark }));
      if (marks.some(m => m.mark === "link") || hyps.length || lensIds.length) out.clickAction = "trace";
    } else if (arch === "concordance") {
      const units = Array.isArray(sp.units) ? sp.units : Array.isArray(sp.rows) ? sp.rows : [];
      const motifs = Array.isArray(sp.motifs) ? sp.motifs : [];
      if (units.length && units.every(u => u.unavailable || u.status === "unavailable")) {
        const entries = sp.inset ? [...units, sp.inset, ...(sp.inset.events || [])] : units;
        out.entities = entries.map(item => ({ id: item.id, label: cleanLabel(item.label || item.id), kind: "scene" }));
        out.modes = [{ id: "all", label: "Scene index" }];
        return out;
      }
      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "All Occurrences" },
        { id: "exact", label: "Exact Tokens" },
        { id: "thematic", label: "Merged & Thematic" },
        { id: "density-sort", label: "Density (‰)" },
      ];
      if (units.length) {
        out.scrubber = {
          kind: "stage",
          label: "Textual Unit",
          min: 0,
          max: units.length - 1,
          step: 1,
          nullable: true,
          stops: units.map((u, idx) => ({
            value: idx,
            id: String(u.id || `u-${idx}`),
            label: cleanLabel(u.shortLabel || u.locator || u.label || `Unit ${idx + 1}`),
            detail: u.tokens ? `${u.tokens} tokens` : "",
          })),
        };
      }
      out.lenses = [
        { id: "all", label: "All Motifs", group: "motif" },
        ...motifs.map((m) => ({ id: String(m.id || m.term), label: cleanLabel(m.label || m.term || m.id), group: "motif" })),
      ];
      out.entities = motifs.map((m) => ({ id: String(m.id || m.term), label: cleanLabel(m.label || m.term || m.id), kind: "motif" }));
      out.clickAction = "isolate";
    } else if (arch === "faction-board") {
      const hub = sp.hub || null;
      const zones = Array.isArray(sp.zones) ? sp.zones : [];
      const edgeTypes = Array.isArray(sp.edgeTypes) ? sp.edgeTypes : [];
      const edges = Array.isArray(sp.edges) ? sp.edges : [];
      const hasHyp = edges.some((e) => e.epistemic === "hypothesis");
      const stepped = edges.filter((e) => Number.isFinite(e.step)).sort((a, b) => a.step - b.step);

      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "Full Network" },
        { id: "chain-only", label: "Master Chain" },
        ...(hasHyp
          ? [
              { id: "confirmed", label: "Confirmed" },
              { id: "hypothesis", label: "Hypotheses" },
            ]
          : []),
      ];
      if (stepped.length) {
        const uniqueSteps = Array.from(new Set(stepped.map((e) => e.step))).sort((a, b) => a - b);
        out.scrubber = {
          kind: "stage",
          label: "Chain Step",
          min: 0,
          max: uniqueSteps.length - 1,
          step: 1,
          nullable: true,
          stops: uniqueSteps.map((sv, idx) => {
            const match = stepped.find((e) => e.step === sv);
            return {
              value: idx,
              id: `step-${sv}`,
              label: cleanLabel(`Step ${sv}${match?.label ? " · " + match.label : ""}`),
              detail: cleanLabel(match?.note || ""),
            };
          }),
        };
      }
      out.lenses = [
        { id: "all", label: "All Quadrants", group: "zone" },
        ...zones.map((z) => ({ id: String(z.id), label: cleanLabel(z.title || z.label || z.id), group: "zone" })),
      ];
      if (edgeTypes.length) {
        out.filterLabel = "Leverage Vectors";
        out.filterOptions = edgeTypes.map((et) => ({
          id: String(et.id),
          label: cleanLabel(et.label || et.id),
          color: et.color || null,
        }));
      }
      const ents = [];
      if (hub?.id) {
        ents.push({ id: String(hub.id), label: cleanLabel(hub.title || hub.name || hub.id), kind: "hub" });
        for (const fc of hub.facets || []) {
          if (fc?.id) ents.push({ id: String(fc.id), label: cleanLabel(fc.name || fc.domain || fc.id), kind: "facet", group: hub.id });
        }
      }
      for (const z of zones) {
        for (const nd of z.nodes || []) {
          if (nd?.id) ents.push({ id: String(nd.id), label: cleanLabel(nd.name || nd.label || nd.id), kind: "actor", group: z.id });
        }
      }
      out.entities = ents;
      out.hasHops = true;
      out.clickAction = "ego";
    } else if (arch === "phase-space") {
      const quads = Array.isArray(sp.quadrants) ? sp.quadrants : [];
      const zones = Array.isArray(sp.zones) ? sp.zones : [];
      const entsRaw = Array.isArray(sp.entities) ? sp.entities : [];

      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "With Frontiers" },
        { id: "raw", label: "Pure Coordinates" },
      ];
      if (entsRaw.length) {
        out.scrubber = {
          kind: "epoch",
          label: "Trajectory",
          min: 0,
          max: entsRaw.length - 1,
          step: 1,
          nullable: true,
          stops: entsRaw.map((e, idx) => ({
            value: idx,
            id: String(e.id || idx),
            label: cleanLabel(e.name || e.label || e.id),
            detail: cleanLabel(e.book || e.era || ""),
          })),
        };
      }
      out.lenses = [
        { id: "all", label: "All Regimes", group: "regime" },
        ...quads.map((q) => ({ id: String(q.pos), label: cleanLabel(q.title || q.pos), group: "quadrant" })),
        ...zones.map((z) => ({
          id: String(z.id),
          label: cleanLabel([z.title, z.title2].filter(Boolean).join(" ") || z.label || z.id),
          group: "zone",
        })),
      ];
      const cohorts = Array.from(new Set(entsRaw.map((e) => e.book || e.era).filter(Boolean)));
      if (cohorts.length > 1) {
        out.filterLabel = entsRaw.some((e) => e.book) ? "Work / Volume" : "Era";
        out.filterOptions = cohorts.map((c) => ({ id: String(c), label: cleanLabel(c) }));
      }
      out.entities = entsRaw.map((e, idx) => ({
        id: String(e.id || idx),
        label: cleanLabel(e.name || e.label || e.id),
        kind: "entity",
        step: idx,
      }));
      out.clickAction = "scrub";
    } else if (arch === "mandala") {
      const dial = sp.dial || {};
      const phases = Array.isArray(dial.phases) ? dial.phases : [];
      const tracks = Array.isArray(sp.tracks) ? sp.tracks : [];
      const nodes = Array.isArray(sp.nodes) ? sp.nodes : [];
      const closed = !!dial.closed;

      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "Full Mandala" },
        { id: "chords", label: "Chords Focus" },
      ];
      if (closed) {
        const sDeg = Number.isFinite(dial.startDeg) ? dial.startDeg : -90;
        out.scrubber = {
          kind: "meridian",
          label: "Cycle Meridian",
          min: sDeg,
          max: sDeg + 360,
          step: 5,
          nullable: true,
          stops: phases.map((p, idx) => {
            const a0 = Number.isFinite(p.startDeg) ? p.startDeg : sDeg + (idx * 360) / Math.max(1, phases.length);
            return {
              value: Math.round(a0),
              id: String(p.id || `p${idx}`),
              label: cleanLabel(p.label || `Epoch ${idx + 1}`),
              detail: cleanLabel(p.note || ""),
            };
          }),
        };
      } else {
        const t0 = Number.isFinite(dial.t0) ? dial.t0 : 600;
        const t1 = Number.isFinite(dial.t1) ? dial.t1 : 1620;
        out.scrubber = {
          kind: "hour",
          label: "Clock Hand",
          min: t0,
          max: t1,
          step: 15,
          nullable: true,
          stops: phases.map((p, idx) => {
            const v = Number.isFinite(p.t0) ? p.t0 : Math.round(t0 + ((t1 - t0) * idx) / Math.max(1, phases.length));
            return {
              value: v,
              id: String(p.id || `p${idx}`),
              label: cleanLabel(`${formatMinutes(v)} · ${p.label || ""}`),
              detail: cleanLabel(p.note || ""),
            };
          }),
        };
      }
      if (phases.length) {
        out.lenses = [
          { id: "all", label: "All Phases", group: "phase" },
          ...phases.map((p, idx) => ({ id: String(p.id || `p${idx}`), label: cleanLabel(p.label || `Phase ${idx + 1}`), group: "phase" })),
        ];
      }
      if (tracks.length) {
        out.filterLabel = "Tracks";
        out.filterOptions = tracks.map((t) => ({
          id: String(t.id),
          label: cleanLabel(t.shortLabel || t.name || t.label || t.id),
          color: t.color || null,
        }));
      }
      out.entities = nodes.map((n) => ({
        id: String(n.id),
        label: cleanLabel(n.label || n.title || n.id),
        kind: "node",
        group: n.track || null,
      }));
      out.clickAction = "scrub";
    } else if (arch === "cast-hierarchy") {
      const groups = Array.isArray(sp.groups) ? sp.groups : [];
      const tiers = Array.isArray(sp.tiers) ? sp.tiers : [];
      const splitCols = Array.isArray(sp.splitPanel?.columns) ? sp.splitPanel.columns : [];

      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "Full Plate" },
        { id: "hierarchy", label: "Official Order" },
        { id: "subversion", label: "Mobility & Arcs" },
        { id: "patronage", label: "Threat & Patronage" },
      ];
      if (tiers.length) {
        out.scrubber = {
          kind: "stage",
          label: "Stratum Rank",
          min: 0,
          max: tiers.length - 1,
          step: 1,
          nullable: true,
          stops: tiers.map((t, idx) => {
            const rank = t.rank ?? idx + 1;
            const label = t.name
              ? t.name
              : Array.isArray(t.cells) && t.cells.length
                ? t.cells.map((cl) => cleanLabel(cl.name || cl.id)).join(" / ")
                : `Tier ${rank}`;
            return {
              value: idx,
              id: String(t.id || `rank:${rank}`),
              label: cleanLabel(label),
              detail: `Rank ${rank}`,
            };
          }),
        };
      }
      out.lenses = [
        { id: "all", label: "All Strata", group: "group" },
        ...groups.map((g) => ({ id: String(g.id), label: cleanLabel(g.label || g.id), group: "group" })),
        ...splitCols.map((col) => ({
          id: `era:${col.id}`,
          label: cleanLabel(col.name || col.title || col.id),
          group: "era",
        })),
        ...(sp.splitPanel?.synthesis
          ? [{ id: "era:synthesis", label: cleanLabel(sp.splitPanel.synthesis.title || "Synthesis"), group: "era" }]
          : []),
      ];
      const ents = [];
      for (const t of tiers) {
        const rank = t.rank ?? ents.length + 1;
        if (Array.isArray(t.cells) && t.cells.length) {
          for (const cl of t.cells) {
            if (cl?.id) ents.push({ id: String(cl.id), label: cleanLabel(cl.name || cl.id), kind: "cell", group: `rank:${rank}` });
          }
        } else {
          ents.push({ id: String(t.id || `rank:${rank}`), label: cleanLabel(t.name || `Rank ${rank}`), kind: "tier" });
        }
      }
      out.entities = ents;
      out.clickAction = "isolate";
    } else if (arch === "itinerary") {
      const samples = Array.isArray(sp.samples) ? sp.samples : Array.isArray(sp.stops) ? sp.stops : [];
      const travelers = Array.isArray(sp.travelers) ? sp.travelers : [];
      const stations = Array.isArray(sp.stations) ? sp.stations : [];
      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "Full Itinerary" },
        { id: "verified-only", label: "Verified Stops" },
        { id: "dwells", label: "Confirmed Dwells" },
      ];
      if (samples.length) {
        out.scrubber = {
          kind: "stage",
          label: "Itinerary Step",
          min: 0,
          max: samples.length - 1,
          step: 1,
          nullable: true,
          stops: samples.map((s, idx) => ({
            value: idx,
            id: String(s.id || `s-${idx}`),
            label: cleanLabel(s.label || s.place || `Stop ${idx + 1}`),
            detail: cleanLabel(s.locator || s.clock || ""),
          })),
        };
      }
      out.lenses = [
        { id: "all", label: "All Travelers", group: "traveler" },
        ...travelers.map((t) => ({ id: String(t.id), label: cleanLabel(t.name || t.id), group: "traveler" })),
        ...stations.slice(0, 8).map((st) => ({ id: String(st.id || st.name), label: cleanLabel(st.name || st.id), group: "station" })),
      ];
      out.entities = samples.map((s, idx) => ({ id: String(s.id || `s-${idx}`), label: cleanLabel(s.label || s.place || s.id), kind: "sample" }));
      out.clickAction = "scrub";
    } else if (arch === "ledger") {
      const entries = Array.isArray(sp.entries) ? sp.entries : Array.isArray(sp.transfers) ? sp.transfers : [];
      const accounts = Array.isArray(sp.accounts) ? sp.accounts : Array.isArray(sp.actors) ? sp.actors : [];
      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "Full Ledger" },
        { id: "verified-transfers", label: "Observed Transfers" },
        { id: "claims-only", label: "Offers & Claims" },
        { id: "disputed", label: "Disputed Items" },
      ];
      if (entries.length) {
        out.scrubber = {
          kind: "stage",
          label: "Ledger Entry",
          min: 0,
          max: entries.length - 1,
          step: 1,
          nullable: true,
          stops: entries.map((e, idx) => ({
            value: idx,
            id: String(e.id || `e-${idx}`),
            label: cleanLabel(`${e.asset || "Entry"} · ${e.kind || ""}`),
            detail: cleanLabel(e.locator || ""),
          })),
        };
      }
      out.lenses = [
        { id: "all", label: "All Accounts", group: "account" },
        ...accounts.map((a) => ({ id: String(a.id || a.name), label: cleanLabel(a.name || a.id), group: "account" })),
      ];
      out.entities = entries.map((e, idx) => ({ id: String(e.id || `e-${idx}`), label: cleanLabel(e.asset || e.id), kind: "entry" }));
      out.clickAction = "scrub";
    } else if (arch === "testimony") {
      const actions = Array.isArray(sp.actions) ? sp.actions : Array.isArray(sp.steps) ? sp.steps : [];
      const carriers = Array.isArray(sp.carriers) ? sp.carriers : [];
      const witnesses = Array.isArray(sp.witnesses) ? sp.witnesses : [];
      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "All Testimony" },
        { id: "firsthand-only", label: "Attested Access" },
        { id: "disputed-highlight", label: "Gaps & Disputes" },
        { id: "channel-trace", label: "Carrier Copies" },
      ];
      if (actions.length) {
        out.scrubber = {
          kind: "stage",
          label: "Disclosure Step",
          min: 0,
          max: actions.length - 1,
          step: 1,
          nullable: true,
          stops: actions.map((a, idx) => ({
            value: idx,
            id: String(a.id || `a-${idx}`),
            label: cleanLabel(`${a.actor || "Witness"} · ${a.kind || ""}`),
            detail: cleanLabel(a.locator || ""),
          })),
        };
      }
      out.lenses = [
        { id: "all", label: "All Carriers & Witnesses", group: "carrier" },
        ...carriers.map((cr) => ({ id: String(cr.id), label: cleanLabel(cr.label || cr.id), group: "carrier" })),
        ...witnesses.map((w) => ({ id: String(w.id || w.name), label: cleanLabel(w.name || w.id), group: "witness" })),
      ];
      out.entities = [...carriers.map((cr) => ({ id: String(cr.id), label: cleanLabel(cr.label || cr.id), kind: "carrier" })), ...witnesses.map((w) => ({ id: String(w.id || w.name), label: cleanLabel(w.name || w.id), kind: "witness" }))];
      out.clickAction = "trace";
    } else if (arch === "forks") {
      const states = Array.isArray(sp.states) ? sp.states : Array.isArray(sp.nodes) ? sp.nodes : [];
      const stages = Array.isArray(sp.stages) ? sp.stages : [];
      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "All Branches" },
        { id: "canonical-only", label: "Enacted Only" },
        { id: "counterfactual", label: "Counterfactuals" },
        { id: "flip-assumption", label: "Flip Assumption" },
      ];
      if (stages.length || states.length) {
        const stopCount = stages.length || Math.min(8, states.length);
        out.scrubber = {
          kind: "stage",
          label: "Decision Stage",
          min: 0,
          max: Math.max(0, stopCount - 1),
          step: 1,
          nullable: true,
          stops: stages.length
            ? stages.map((st, idx) => ({ value: idx, id: String(st.id || `st-${idx}`), label: cleanLabel(st.label || `Stage ${idx + 1}`), detail: "" }))
            : states.slice(0, stopCount).map((st, idx) => ({ value: idx, id: String(st.id || `st-${idx}`), label: cleanLabel(st.label || st.id), detail: cleanLabel(st.locator || "") })),
        };
      }
      out.lenses = [
        { id: "all", label: "All Outcomes", group: "mode" },
        { id: "enacted", label: "Enacted", group: "mode" },
        { id: "predicted", label: "Forecast / Predicted", group: "mode" },
        { id: "averted", label: "Averted", group: "mode" },
        { id: "disputed", label: "Disputed / Open", group: "mode" },
      ];
      out.entities = states.map((st) => ({ id: String(st.id), label: cleanLabel(st.label || st.id), kind: "state" }));
      out.clickAction = "trace";
    } else if (arch === "score") {
      const cues = Array.isArray(sp.cues) ? sp.cues : [];
      const staves = Array.isArray(sp.staves) ? sp.staves : [];
      out.defaultMode = "all";
      out.modes = [
        { id: "all", label: "Full Score" },
        { id: "cues-only", label: "Stage Cues Only" },
        { id: "voices-only", label: "Spoken Voices" },
        { id: "recollections", label: "Reports & Echoes" },
      ];
      if (cues.length) {
        out.scrubber = {
          kind: "stage",
          label: "Cue Measure",
          min: 0,
          max: cues.length - 1,
          step: 1,
          nullable: true,
          stops: cues.map((q, idx) => ({
            value: idx,
            id: String(q.id || `q-${idx}`),
            label: cleanLabel(q.sound || q.agent || `Cue ${idx + 1}`),
            detail: cleanLabel(q.locator || (q.line != null ? `Line ${q.line}` : "")),
          })),
        };
      }
      out.lenses = [
        { id: "all", label: "All Staves", group: "stave" },
        ...staves.map((st) => ({ id: String(st.id), label: cleanLabel(st.label || st.id), group: "stave" })),
      ];
      out.entities = cues.map((q, idx) => ({ id: String(q.id || `q-${idx}`), label: cleanLabel(q.sound || q.agent || q.id), kind: "cue" }));
      out.clickAction = "scrub";
    }

    return out;
  }

  function describeControls(geo) {
    const base = deriveControlsFromSpec(geo);
    const dyn = geo?.dynamic;
    if (!dyn || typeof dyn !== "object") return base;

    const merged = { ...base };
    if (typeof dyn.defaultMode === "string" && dyn.defaultMode.trim()) merged.defaultMode = dyn.defaultMode.trim();
    if (Array.isArray(dyn.modes) && dyn.modes.length) merged.modes = dyn.modes;
    if (dyn.scrubber !== undefined) {
      merged.scrubber = dyn.scrubber ? { ...(base.scrubber || {}), ...dyn.scrubber } : null;
    }
    if (Array.isArray(dyn.lenses) && dyn.lenses.length) merged.lenses = dyn.lenses;
    if (Array.isArray(dyn.filterOptions) && dyn.filterOptions.length) merged.filterOptions = dyn.filterOptions;
    if (typeof dyn.filterLabel === "string" && dyn.filterLabel.trim()) merged.filterLabel = dyn.filterLabel.trim();
    if (Array.isArray(dyn.presets) && dyn.presets.length) merged.presets = dyn.presets;
    if (typeof dyn.clickAction === "string" && dyn.clickAction.trim()) merged.clickAction = dyn.clickAction.trim();
    if (Array.isArray(dyn.entities) && dyn.entities.length) merged.entities = dyn.entities;
    return merged;
  }

  function normalizePlayhead(rawPh) {
    if (rawPh === undefined || rawPh === null) return null;
    if (typeof rawPh === "number") {
      if (!Number.isFinite(rawPh)) return null;
      return { norm: Math.max(0, Math.min(1, rawPh)) };
    }
    if (typeof rawPh !== "object") return null;
    const out = {};
    if (Number.isFinite(rawPh.norm)) out.norm = Math.max(0, Math.min(1, rawPh.norm));
    if (Number.isFinite(rawPh.value)) out.value = rawPh.value;
    if (Number.isFinite(rawPh.angle)) out.angle = rawPh.angle;
    if (Number.isFinite(rawPh.deg)) out.deg = rawPh.deg;
    if (Number.isFinite(rawPh.x)) out.x = rawPh.x;
    if (Number.isFinite(rawPh.y)) out.y = rawPh.y;
    if (Number.isFinite(rawPh.step)) out.step = rawPh.step;
    return Object.keys(out).length ? out : null;
  }

  function normalizeDynamicView(geo, raw) {
    const empty = {
      mode: null,
      lens: null,
      focusId: null,
      hops: 1,
      filterIds: null,
      step: null,
      playhead: null,
    };
    if (!raw || typeof raw !== "object") return empty;

    const controls = geo ? describeControls(geo) : null;
    const defMode = controls?.defaultMode || "all";

    // Resolve canonical mode (supporting clean R4/R5 aliases)
    let rawMode = raw.mode;
    if (rawMode === undefined || rawMode === null) {
      if (raw.epistemicMode !== undefined) rawMode = raw.epistemicMode;
      else if (raw.railLens !== undefined) rawMode = raw.railLens;
      else if (raw.sortBy !== undefined) rawMode = raw.sortBy === "motif-density" ? "density" : raw.sortBy;
      else if (raw.showFrontiers === false) rawMode = "raw";
      else if (raw.projection !== undefined && raw.projection !== "default") rawMode = raw.projection;
    }
    let mode = typeof rawMode === "string" ? rawMode.trim() : null;
    if (!mode || mode === "default" || mode === "all" || mode === defMode) mode = null;

    // Resolve canonical lens
    let rawLens = raw.lens;
    if (rawLens === undefined || rawLens === null) {
      if (raw.isolateStream !== undefined) rawLens = raw.isolateStream;
      else if (raw.realmLens !== undefined) rawLens = raw.realmLens;
      else if (raw.regimeFocus !== undefined) rawLens = raw.regimeFocus;
      else if (raw.tierFocus !== undefined) rawLens = raw.tierFocus;
      else if (raw.eraCompare !== undefined && raw.eraCompare !== "all") rawLens = `era:${raw.eraCompare}`;
      else if (raw.eraId !== undefined) rawLens = raw.eraId;
      else if (raw.trajectoryId !== undefined) rawLens = raw.trajectoryId;
      else if (Array.isArray(raw.filterGroups) && raw.filterGroups.length === 1) rawLens = raw.filterGroups[0];
    }
    let lens = typeof rawLens === "string" ? rawLens.trim() : null;
    if (!lens || lens === "all" || lens === "default") lens = null;

    // Resolve canonical focusId
    let rawFocus = raw.focusId;
    if (rawFocus === undefined || rawFocus === null) {
      if (raw.traceNodeId !== undefined) rawFocus = raw.traceNodeId;
      else if (raw.egoNodeId !== undefined) rawFocus = raw.egoNodeId;
      else if (raw.activeEntityId !== undefined) rawFocus = raw.activeEntityId;
      else if (raw.focusItemId !== undefined) rawFocus = raw.focusItemId;
      else if (raw.activeClaimRef !== undefined && raw.activeClaimRef !== null) rawFocus = `claim-${raw.activeClaimRef}`;
    }
    let focusId = typeof rawFocus === "string" ? rawFocus.trim() : rawFocus != null ? String(rawFocus).trim() : null;
    if (!focusId || focusId === "all") focusId = null;

    // Resolve canonical hops (1 | 2)
    const rawHops = raw.hops !== undefined ? raw.hops : raw.egoHops;
    const hops = Number(rawHops) === 2 ? 2 : 1;

    // Resolve canonical filterIds (deduplicated sorted array or null)
    const rawFilters = [];
    const collect = (arr) => {
      if (!Array.isArray(arr)) return;
      for (const v of arr) {
        const s = String(v ?? "").trim();
        if (s && s !== "all") rawFilters.push(s);
      }
    };
    collect(raw.filterIds);
    collect(raw.filterMotifs);
    collect(raw.conduitKinds);
    collect(raw.edgeKinds);
    collect(raw.isolateTracks);
    if (Array.isArray(raw.filterGroups) && raw.filterGroups.length > 1) collect(raw.filterGroups);
    const filterIds = rawFilters.length ? Array.from(new Set(rawFilters)).sort() : null;

    // Resolve canonical step
    let rawStep = raw.step;
    if (rawStep === undefined || rawStep === null) {
      if (raw.stageIdx !== undefined) rawStep = raw.stageIdx;
      else if (raw.stage !== undefined) rawStep = raw.stage;
      else if (raw.activeCol !== undefined) rawStep = raw.activeCol;
      else if (raw.dialPos !== undefined) rawStep = raw.dialPos;
    }
    let step = null;
    if (rawStep !== undefined && rawStep !== null && rawStep !== "") {
      const scrub = controls?.scrubber || null;
      if (typeof rawStep === "string" && scrub && Array.isArray(scrub.stops)) {
        const hit = scrub.stops.find((st) => st.id === rawStep || st.label === rawStep);
        if (hit && Number.isFinite(hit.value)) step = hit.value;
      }
      if (step === null) {
        const parsed = Number(rawStep);
        if (Number.isFinite(parsed)) step = parsed;
      }
      if (step !== null && scrub) {
        const lo = Number.isFinite(scrub.min) ? scrub.min : 0;
        const hi = Number.isFinite(scrub.max) ? scrub.max : step;
        step = Math.max(lo, Math.min(hi, step));
        if (scrub.step === 1) step = Math.round(step);
      }
    }

    const playhead = normalizePlayhead(raw.playhead);

    const view = { mode, lens, focusId, hops, filterIds, step, playhead };
    if (geo?.archetype === "board" && Array.isArray(raw.activeBooks) && raw.activeBooks.length)
      view.activeBooks = [...new Set(raw.activeBooks)].sort();
    return view;
  }

  function dynamicViewKey(geoOrDv, maybeDv) {
    const hasGeo =
      maybeDv !== undefined ||
      (geoOrDv && typeof geoOrDv === "object" && (geoOrDv.spec || geoOrDv.archetype || geoOrDv.chart));
    const geo = hasGeo ? geoOrDv : null;
    const raw = hasGeo ? maybeDv : geoOrDv;
    if (!raw || typeof raw !== "object") return "";
    const n = normalizeDynamicView(geo, raw);
    const parts = [];
    if (n.mode) parts.push("m=" + n.mode);
    if (n.lens) parts.push("l=" + n.lens);
    if (n.focusId) parts.push("f=" + n.focusId);
    if (n.activeBooks) parts.push("b=" + JSON.stringify(n.activeBooks));
    if (n.hops !== 1) parts.push("h=" + n.hops);
    if (n.filterIds && n.filterIds.length) parts.push("k=" + n.filterIds.join(","));
    if (n.step !== null) parts.push("s=" + n.step);
    return parts.join(";");
  }

  function prepare(geo, dynamicView = null) {
    const diagramStops = new Set();
    if (Array.isArray(geo?.stops)) {
      for (const s of geo.stops) {
        if (s?.name) diagramStops.add(s.name);
      }
    }
    const dvKey = dynamicViewKey(geo, dynamicView);
    const normDv = dvKey ? normalizeDynamicView(geo, dynamicView) : null;
    return {
      _chart: "diagram",
      archetype: geo?.archetype || "matrix",
      diagramStops,
      _dynamicView: normDv,
      _dynamicKey: dvKey,
      controls: describeControls(geo),
      _sceneCache: new Map(),
      hits: [],
      hitById: new Map(),
      meta: null,
      sceneMeta: null,
    };
  }

  function styleCacheKey(c) {
    return [c?.label || "", c?.dark ? 1 : 0, c?.ink ? 1 : 0, c?.paper || "", c?.pen || ""].join("|");
  }

  const SCENE_CACHE_MAX = 12;

  function buildScene(c, geo, geom, data, opts = {}) {
    const g = geom || prepare(geo, opts?.dynamicView || null);
    const rawDv = opts?.dynamicView !== undefined ? opts.dynamicView : g._dynamicView || null;
    const dvKey = dynamicViewKey(geo, rawDv);
    const activeDv = dvKey ? normalizeDynamicView(geo, rawDv) : null;

    const baseKey = styleCacheKey(c);
    const key = dvKey ? baseKey + "|" + dvKey : baseKey;

    let entry = g._sceneCache?.get(key);
    if (entry) {
      // Touch for LRU ordering
      g._sceneCache.delete(key);
      g._sceneCache.set(key, entry);
    } else {
      const scene = create(c, { ...opts, dynamicView: activeDv });
      const arch = geo?.archetype || "matrix";
      const builder = registry.get(arch);
      if (builder) {
        builder(scene, geo?.spec || {}, c, geo, data, activeDv);
      } else {
        const T = theme(c);
        drawPlateChrome(scene, c, {
          title: data?.name || "Diagram Plate",
          subtitle: geo?.subtitle || `Archetype "${arch}"`,
          kicker: geo?.kicker || "MYTHOGRAPH DIAGRAM",
        });
        scene.text(`Diagram archetype "${arch}" is not registered.`, 700, 480, {
          size: 16,
          italic: true,
          fill: T.muted,
          anchor: "middle",
        });
      }
      const hitById = new Map();
      for (const h of scene.hits) hitById.set(h.id, h);
      entry = { scene, hits: scene.hits, hitById, meta: scene.meta };
      if (g._sceneCache) {
        while (g._sceneCache.size >= SCENE_CACHE_MAX) {
          const oldest = g._sceneCache.keys().next().value;
          g._sceneCache.delete(oldest);
        }
        g._sceneCache.set(key, entry);
      }
    }
    g.hits = entry.hits;
    g.hitById = entry.hitById;
    g.meta = entry.meta;
    g.sceneMeta = entry.meta;
    return entry.scene;
  }

  function render(c, geo, geom, data, opts = {}) {
    const scene = buildScene(c, geo, geom, data, opts);
    return toSVG(scene, c, data, opts);
  }

  render.prepare = prepare;
  render.buildScene = buildScene;
  render.normalizeDynamicView = normalizeDynamicView;
  render.dynamicViewKey = dynamicViewKey;
  render.describeControls = describeControls;
  render.controls = describeControls;
  render.ornament = () => "";
  render.registry = registry;
  return render;
})(
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasScene : AtlasScene,
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasDiagramRegistry : AtlasDiagramRegistry,
);
if (typeof module !== "undefined") module.exports = AtlasDiagram;
