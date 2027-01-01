const AtlasGenealogy = ((base, scene) => {
  const { circle, esc, group, path, rect, round, text, world } = base;

  const EDGE_META = {
    // Layer 1: Structural Pedigree (always shown when networks enabled)
    parent: { label: "Bloodline", glyph: "", dash: null, width: 1.55, arrow: true, group: "blood", layer: "structural" },
    ancestor: { label: "Ancestor", glyph: "⋮", dash: [4, 2], width: 1.5, arrow: true, group: "blood", layer: "structural" },
    kin: { label: "Kin", glyph: "∼", dash: [2, 3], width: 1.45, arrow: false, group: "blood", layer: "structural" },
    bond: { label: "Bond", glyph: "", dash: [5, 3], width: 1.45, arrow: false, group: "union", layer: "structural" },
    adoptive: { label: "Adoptive", glyph: "◇", dash: [3.2, 2.8], width: 1.35, arrow: true, group: "blood", layer: "structural" },
    foster: { label: "Foster / Ward", glyph: "◇", dash: [2.2, 3.2], width: 1.25, arrow: true, group: "blood", layer: "structural" },
    marriage: { label: "Marriage", glyph: "=", dash: null, width: 1.8, arrow: false, group: "union", layer: "structural" },
    liaison: { label: "Liaison", glyph: "≈", dash: [5, 3], width: 1.4, arrow: false, group: "union", layer: "structural" },
    "secret-parent": { label: "Secret parent", glyph: "?", dash: [6.5, 3, 1.8, 3], width: 1.65, arrow: true, group: "blood", layer: "structural" },
    eugenics: { label: "Eugenics / Breeding", glyph: "◈", dash: [7, 2.5], width: 1.75, arrow: true, group: "special", layer: "structural" },
    clone: { label: "Clone / Ghola", glyph: "◎", dash: [4.5, 2.5], width: 1.65, arrow: true, group: "special", layer: "structural" },
    divine: { label: "Divine descent", glyph: "✶", dash: [5, 2.5, 1.5, 2.5], width: 1.75, arrow: true, group: "divine", layer: "structural" },
    // Layer 2: Ontological & Temporal Overlays (toggleable via displayOpts.genealogyOverlays)
    composite: { label: "Mixture / Fusion", glyph: "⊕", dash: null, width: 2.0, arrow: true, group: "special", layer: "overlay" },
    possession: { label: "Possession / Riding", glyph: "✦", dash: [3.5, 2.5], width: 1.65, arrow: true, group: "special", layer: "overlay" },
    reincarnation: { label: "Reincarnation", glyph: "↻", dash: [7, 3.5], width: 1.75, arrow: true, group: "special", layer: "overlay" },
    identity: { label: "Same person", glyph: "≡", dash: null, width: 2.15, arrow: false, group: "special", layer: "overlay" },
    substitution: { label: "Replaces another", glyph: "⇄", dash: [6, 3], width: 1.7, arrow: true, group: "special", layer: "overlay" },
    "time-loop": { label: "Time loop", glyph: "∞", dash: [8, 3], width: 2.1, arrow: true, group: "loop", layer: "overlay" },
    bootstrap: { label: "Bootstrap paradox", glyph: "∞", dash: null, width: 2.25, arrow: true, group: "loop", layer: "overlay" },
    "world-split": { label: "World split / alt", glyph: "⑂", dash: [5.5, 3], width: 1.75, arrow: false, group: "loop", layer: "overlay" },
    creation: { label: "Created / Engineered", glyph: "✧", dash: [4, 2.5], width: 1.55, arrow: true, group: "divine", layer: "overlay" },
    "recursive-liaison": { label: "Recursive liaison", glyph: "≈", dash: [14, 5], width: 1.65, arrow: false, group: "loop", layer: "overlay" },
    biological: { label: "Biological descent", glyph: "•", dash: null, width: 1.6, arrow: true, group: "blood", layer: "structural" },
    reclone: { label: "Re-cloning", glyph: "◎", dash: [6, 2, 1.5, 2], width: 1.7, arrow: true, group: "special", layer: "structural" },
    "memory-transfer": { label: "Memory transfer", glyph: "◈", dash: [3, 2, 1, 2], width: 1.7, arrow: true, group: "special", layer: "overlay" },
    "blood-imprint": { label: "Blood-imprint", glyph: "◆", dash: [5, 2, 1.5, 2], width: 1.75, arrow: true, group: "special", layer: "overlay" },
    doppelganger: { label: "Doppelganger", glyph: "≡", dash: [6, 2.5], width: 1.75, arrow: false, group: "loop", layer: "overlay" },
    counterpart: { label: "Counterpart", glyph: "⇄", dash: [4, 3], width: 1.65, arrow: false, group: "loop", layer: "overlay" },
    oath: { label: "Oath / Fealty", glyph: "❖", dash: [5, 2.5], width: 1.5, arrow: true, group: "union", layer: "structural" },
    patronage: { label: "Patronage", glyph: "§", dash: [4, 2.5], width: 1.45, arrow: true, group: "union", layer: "structural" },
    professed: { label: "Professed / Vow", glyph: "†", dash: [2.5, 2.5], width: 1.5, arrow: true, group: "divine", layer: "structural" },
    command: { label: "Command", glyph: "♛", dash: null, width: 1.65, arrow: true, group: "union", layer: "structural" },
    service: { label: "Service", glyph: "⛨", dash: [4.5, 2.5], width: 1.45, arrow: true, group: "union", layer: "structural" },
    office: { label: "Office / Aspect", glyph: "▲", dash: [5, 2.2], width: 1.6, arrow: true, group: "divine", layer: "structural" },
    membership: { label: "Membership", glyph: "▪", dash: [2.5, 2.5], width: 1.4, arrow: false, group: "union", layer: "structural" },
    alliance: { label: "Alliance", glyph: "↔", dash: [5.5, 3], width: 1.5, arrow: false, group: "union", layer: "structural" },
    betrayal: { label: "Betrayal", glyph: "⚡", dash: [6, 2.2, 1.8, 2.2], width: 1.75, arrow: true, group: "loop", layer: "structural" },
    enmity: { label: "Enmity", glyph: "✕", dash: [3.5, 2.8], width: 1.6, arrow: false, group: "loop", layer: "structural" },
    killing: { label: "Killing", glyph: "⚔", dash: [5.5, 2.5], width: 1.7, arrow: true, group: "loop", layer: "structural" },
    dealing: { label: "Contract / Wager", glyph: "⇌", dash: [5, 2.5], width: 1.45, arrow: true, group: "union", layer: "structural" },
    rescue: { label: "Rescue", glyph: "✚", dash: null, width: 1.6, arrow: true, group: "union", layer: "structural" },
    disguise: { label: "Disguise", glyph: "◌", dash: [3.5, 2.5], width: 1.5, arrow: true, group: "special", layer: "overlay" },
    sibling: { label: "Sibling", glyph: "‖", dash: [3, 2], width: 1.45, arrow: false, group: "blood", layer: "structural" },
    worship: { label: "Worship", glyph: "☼", dash: [2.5, 3], width: 1.45, arrow: true, group: "divine", layer: "structural" },
    succession: { label: "Succession", glyph: "♕", dash: null, width: 1.6, arrow: true, group: "union", layer: "structural" },
    rebirth: { label: "Rebirth", glyph: "↻", dash: [5, 2.5], width: 1.65, arrow: true, group: "special", layer: "structural" },
  };

  const UNION_GLYPH = {
    marriage: "=",
    liaison: "≈",
    breeding: "◈",
    secret: "?",
    incest: "×",
    crossworld: "⑂",
  };

  const EDGE_LENS_ORDER = ["all", "blood", "political", "ontological"];
  const EDGE_LENS_META = {
    all: { id: "all", label: "All ties", edges: null, unions: null, capsules: true },
    blood: {
      id: "blood",
      label: "Blood & Union",
      edges: new Set(["parent", "biological", "blood-imprint", "ancestor", "kin", "sibling", "secret-parent", "divine", "marriage", "liaison", "recursive-liaison"]),
      unions: new Set(["marriage", "liaison", "secret", "incest", "crossworld"]),
      capsules: false,
    },
    political: {
      id: "political",
      label: "Dynastic & Institutional",
      edges: new Set(["bond", "adoptive", "foster", "oath", "patronage", "professed", "command", "service", "office", "membership", "alliance", "betrayal", "enmity", "killing", "dealing", "rescue", "disguise", "worship", "succession", "marriage", "eugenics", "substitution", "secret-parent"]),
      unions: new Set(["marriage", "breeding", "secret"]),
      capsules: false,
    },
    ontological: {
      id: "ontological",
      label: "Ontological & Paradox",
      edges: new Set([
        "identity", "composite", "possession", "creation", "eugenics", "clone", "reclone",
        "memory-transfer", "blood-imprint", "doppelganger", "counterpart",
        "substitution", "bootstrap", "world-split", "time-loop", "recursive-liaison",
        "reincarnation", "divine",
      ]),
      unions: new Set(["breeding", "crossworld"]),
      capsules: true,
    },
  };

  const FORM_KIND_META = {
    title: { glyph: "♛", dashed: false, tone: "trim" },
    name: { glyph: "·", dashed: false, tone: "pen" },
    alias: { glyph: "≈", dashed: false, tone: "trim" },
    disguise: { glyph: "◌", dashed: true, tone: "trim" },
    transformation: { glyph: "↻", dashed: false, tone: "special" },
    identity: { glyph: "≡", dashed: false, tone: "special" },
    incarnation: { glyph: "✶", dashed: false, tone: "divine" },
  };

  const VALID_MODES = new Set(["atlas", "panel", "cone", "era"]);
  const VALID_DIRS = new Set(["both", "ancestors", "descendants"]);
  const VALID_LENSES = new Set(EDGE_LENS_ORDER);
  const VALID_ERA_MODES = new Set(["cohort", "cumulative", "progressive"]);

  const VERTICAL_EDGE_KINDS = new Set([
    "parent", "biological", "adoptive", "foster", "secret-parent", "eugenics",
    "clone", "reclone", "divine", "creation", "ancestor", "reincarnation",
  ]);
  const PARADOX_EDGE_KINDS = new Set(["bootstrap", "time-loop"]);

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function slugify(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[’']/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "era";
  }

  function isOverlayEdge(e) {
    if (!e) return false;
    if (e.layer === "structural") return false;
    if (e.layer === "overlay") return true;
    return EDGE_META[e.kind]?.layer === "overlay";
  }

  function edgeMatchesLens(e, lens) {
    if (!lens || lens === "all") return true;
    const spec = EDGE_LENS_META[lens];
    if (!spec || !spec.edges) return true;
    return spec.edges.has(e.kind);
  }

  function unionMatchesLens(u, lens) {
    if (!lens || lens === "all") return true;
    const spec = EDGE_LENS_META[lens];
    if (!spec || !spec.unions) return true;
    return spec.unions.has(u.kind);
  }

  function edgeColor(c, kind) {
    if (c.ink) return c.pen;
    const g = EDGE_META[kind]?.group || "blood";
    if (kind === "secret-parent") return c.accent || c.loop;
    if (g === "loop") return c.loop || c.accent;
    if (g === "special") return kind === "clone" || kind === "reclone" || kind === "reincarnation" ? c.water || c.special : c.special || c.accent;
    if (g === "divine") return c.divine || c.trim;
    if (g === "union") return c.union || c.trim;
    return c.blood || c.pen;
  }

  function unionColor(c, kind, color) {
    if (c.ink) return c.pen;
    if (color) return color;
    if (kind === "incest" || kind === "secret") return c.accent || c.loop;
    if (kind === "breeding") return c.special || c.trim;
    if (kind === "crossworld") return c.loop || c.special;
    return c.union || c.trim;
  }

  function estWidth(str, size, weightScale = 1) {
    if (!str) return 0;
    let u = 0;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if ("ilI1|.,:;'!jtfr()[] /·`–-".includes(ch)) u += 0.56;
      else if ("MWmw@#%&QGODÆŒ".includes(ch)) u += 1.28;
      else if (ch >= "A" && ch <= "Z") u += 1.1;
      else u += 0.95;
    }
    return u * size * 0.53 * weightScale;
  }

  function wrapText(str, maxW, fontSize) {
    const words = String(str || "").split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const lines = [];
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      const next = cur + " " + words[i];
      if (estWidth(next, fontSize) <= maxW) cur = next;
      else {
        lines.push(cur);
        cur = words[i];
      }
    }
    lines.push(cur);
    return lines;
  }

  // Clean word-boundary label shortener with ZERO ellipsis ("…" / "...")
  function shortenEraLabel(label, maxChars = 16) {
    let s = String(label || "").trim();
    if (!s) return "Era";
    if (s.includes(" · ")) {
      const parts = s.split(" · ").map((p) => p.trim()).filter(Boolean);
      if (parts.length >= 2 && /generation/i.test(parts[0])) s = parts[1];
      else if (parts[0].length <= maxChars) s = parts[0];
    }
    if (s.length <= maxChars) return s;
    s = s
      .replace(/^The\s+/i, "")
      .replace(/\bFirst generation\b/i, "1st Gen")
      .replace(/\bSecond generation\b/i, "2nd Gen")
      .replace(/\bThird generation\b/i, "3rd Gen")
      .replace(/\bFourth generation\b/i, "4th Gen")
      .replace(/\bFifth generation\b/i, "5th Gen")
      .replace(/\bPrincipal generation\b/i, "Principal")
      .replace(/\bEarliest generations\b/i, "Earliest")
      .replace(/\bMiddle generation\b/i, "Middle Gen")
      .replace(/\bBook of the\s+/i, "")
      .replace(/\bWar of the\s+/i, "")
      .replace(/\bFounders of the\s+/i, "")
      .replace(/\bSettlement of\s+/i, "")
      .replace(/\bVoyage of the\s+/i, "Voyage: ")
      .replace(/\bExodus from the\s+/i, "Exodus: ")
      .replace(/\bSundering of the\s+/i, "Sundering")
      .replace(/\bArk and the\s+/i, "")
      .replace(/\bAge of\s+/i, "")
      .replace(/\bgeneration\b/gi, "Gen");
    if (s.length <= maxChars) return s;
    const words = s.split(/\s+/).filter(Boolean);
    let out = words[0];
    for (let i = 1; i < words.length; i++) {
      if ((out + " " + words[i]).length <= maxChars) out += " " + words[i];
      else break;
    }
    return out;
  }

  function shortenBandLabel(label, maxW, fontSize) {
    let s = String(label || "").trim();
    if (!s) return "";
    if (estWidth(s, fontSize) <= maxW) return s;
    if (s.includes(" · ")) {
      const first = s.split(" · ")[0].trim();
      if (estWidth(first, fontSize) <= maxW) return first;
      s = first;
    }
    s = s.replace(/\s*\([^)]*\)/g, "").trim();
    if (estWidth(s, fontSize) <= maxW) return s;
    const words = s.split(/\s+/).filter(Boolean);
    let out = words[0] || s;
    for (let i = 1; i < words.length; i++) {
      const cand = out + " " + words[i];
      if (estWidth(cand, fontSize) <= maxW) out = cand;
      else break;
    }
    return out;
  }

  // Search can lead to a disputed name or disguise. Only explicitly assigned
  // route names are safe to use when following a person between books.
  function otherNames(node) {
    const names = new Set([...(node.aliases || []), ...(node.routeNames || []), ...(node.forms || []).map((f) => f.name)]);
    names.delete(node.name);
    return [...names];
  }

  function distinctNodeForms(node) {
    const raw = node.forms || [];
    if (!raw.length) return [];
    const seen = new Set([String(node.name || "").trim().toLowerCase()]);
    const out = [];
    for (const f of raw) {
      const nm = String(f?.name || "").trim();
      if (!nm) continue;
      const key = nm.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const fm = FORM_KIND_META[f.kind] || FORM_KIND_META.alias;
      out.push({
        name: nm,
        kind: f.kind || "alias",
        glyph: fm.glyph,
        dashed: fm.dashed,
        tone: fm.tone,
        era: f.era,
        eraOrder: f.eraOrder,
      });
    }
    return out;
  }

  function hostBandId(node, bands) {
    if (!bands || !bands.length || !node?.at) return null;
    const [x, y] = node.at;
    for (let i = 0; i < bands.length; i++) {
      const b = bands[i];
      if (x >= b.left - 1 && x <= b.right + 1 && y >= b.top - 1 && y <= b.bottom + 1) return b.id;
    }
    return null;
  }

  const monochrome = ink => scene.colorMix("#000", "#fff", scene.luminance(ink));

  // Keep fixed illustrations on the atlas only. Enlarged branches rearrange the cards.
  function vignettes(c, geo, geom) {
    if (!geo.vignettes?.length || (geom._dynamic && geom._dynamic.mode !== "atlas")) return null;
    const art = scene.create(c);
    const ink = value => {
      if (!value || value === "none") return value;
      if (["pen", "paper", "trim", "card"].includes(value)) return c[value];
      return c.ink ? monochrome(value) : value;
    };
    for (const v of geo.vignettes) for (const m of v.marks) {
      if (m.text) art.text(m.text, ...m.at, {
        fill: ink(m.fill) || c.pen, size: m.size, italic: m.italic, ls: m.spacing, layer: "hud",
      });
      else art.path(m.path, { fill: ink(m.fill), stroke: ink(m.stroke), sw: m.weight, dash: m.dash, join: "round" });
    }
    return art;
  }

  function cardPaint(c, n, accent) {
    if (!n.solid) return { face: c.card, text: c.pen, sub: !c.dark && !c.ink ? "#633f18" : c.trim };
    const face = c.ink ? monochrome(n._houseObj?.color || c.pen) : accent;
    const text = scene.luminance(face) < 0.5 ? (c.ink ? c.paper : "#fff8e9") : (c.ink ? c.pen : "#281e18");
    return { face, text, sub: text };
  }

  function cardRect(node) {
    const rawSub = [node.dates, node.epithet].filter(Boolean).join(" · ");
    const nameSize = node.size || (node.major ? 10.4 : 9.5);
    const origNameW = estWidth(node.name, node.major ? 10.2 : 9.2, node.major ? 1.05 : 1.02);
    const origSubW = rawSub ? estWidth(rawSub, 7.4, 0.98) : 0;
    const hasBadge =
      node.kind === "god" ||
      node.kind === "composite" ||
      node.kind === "clone" ||
      node.kind === "paradox" ||
      node.kind === "ai" ||
      node.status === "inferred" ||
      node.status === "disputed" ||
      node.status === "erased";
    const origPadX = hasBadge ? 28 : 22;
    const origW = Math.max(78, Math.min(220, Math.max(origNameW, origSubW) + origPadX));
    // Keep outer card footprint tightly aligned with calibrated pedigree coordinates while comfortably fitting 8.6–8.8px subtitles
    const nameW = estWidth(node.name, nameSize, node.major ? 1.04 : 1.01);
    const subW86 = rawSub ? estWidth(rawSub, 8.6, 0.94) : 0;
    const neededW = Math.max(nameW + (hasBadge ? 22 : 15), subW86 + 11);
    const autoW = Math.max(origW, Math.min(226, neededW));
    const minH = node.size ? node.size + (rawSub ? 26 : 14) : rawSub ? (node.major ? 36 : 34) : node.major ? 26 : 24;
    const w = Math.max(node.w ?? 0, round(autoW));
    const h = Math.max(node.h ?? 0, minH);
    const x = round(node.at[0] - w / 2);
    const y = round(node.at[1] - h / 2);
    const subSize = rawSub && estWidth(rawSub, 8.8, 0.94) <= w - 11 ? 8.8 : 8.6;
    return {
      x,
      y,
      w,
      h,
      cx: node.at[0],
      cy: node.at[1],
      displayName: node.name,
      sub: rawSub,
      nameSize,
      ...(node.size && rawSub ? { nameY: round(y + (h - 14) / 2 + nameSize * 0.29), subY: round(y + (h + 14) / 2 + 3) } : {}),
      subSize: node.size ? 11 : subSize,
      hasBadge,
      origW: Math.max(node.w ?? 0, round(origW)),
    };
  }

  function layoutFormPillsInCard(r, forms, opts = {}) {
    if (!forms || !forms.length) return { pills: [], rows: 0, trayH: 0, trayY: 0 };
    const maxRows = opts.maxRows ?? 2;
    const pillH = 13;
    const rowGap = 3;
    const colGap = 4;
    const fontSize = 7.4;
    const padLeft = 8;
    const padRight = 6;
    const availW = Math.max(48, r.w - padLeft - padRight);
    const trayTop = round(r.y + (r.bodyH ?? r.h) + 4);

    // Pack pills greedily into rows; if overflow, reserve space for "+N" overflow pill
    const maxItems = maxRows === 1 ? 2 : 4;
    const rows = [[]];
    let usedCount = 0;

    const measurePill = (f) => {
      let label = f.name;
      const prefix = f.glyph ? f.glyph + " " : "";
      let pw = round(estWidth(prefix + label, fontSize) + 9);
      if (pw > availW) {
        const words = label.split(/\s+/).filter(Boolean);
        let short = words[0] || label;
        for (let wi = 1; wi < words.length; wi++) {
          const cand = short + " " + words[wi];
          if (estWidth(prefix + cand, fontSize) + 9 <= availW) short = cand;
          else break;
        }
        label = short;
        pw = Math.min(availW, round(estWidth(prefix + label, fontSize) + 9));
      }
      return { text: prefix + label, rawName: f.name, kind: f.kind, glyph: f.glyph, dashed: f.dashed, tone: f.tone, w: pw, h: pillH };
    };

    const rowWidths = [0];
    for (let i = 0; i < forms.length && usedCount < maxItems; i++) {
      const m = measurePill(forms[i]);
      let curRow = rows.length - 1;
      const addW = (rows[curRow].length ? colGap : 0) + m.w;
      if (rowWidths[curRow] + addW <= availW) {
        rows[curRow].push(m);
        rowWidths[curRow] += addW;
        usedCount++;
      } else if (rows.length < maxRows) {
        rows.push([m]);
        rowWidths.push(m.w);
        usedCount++;
      } else {
        break;
      }
    }

    const remaining = forms.length - usedCount;
    if (remaining > 0) {
      const overText = `+${remaining}`;
      const overW = round(estWidth(overText, fontSize) + 8);
      let lastRow = rows.length - 1;
      while (rows[lastRow].length > 0 && rowWidths[lastRow] + colGap + overW > availW) {
        const popped = rows[lastRow].pop();
        usedCount--;
        rowWidths[lastRow] = rows[lastRow].reduce((acc, p, idx) => acc + p.w + (idx ? colGap : 0), 0);
      }
      const newRem = forms.length - usedCount;
      const finalOver = `+${newRem}`;
      const finalW = round(estWidth(finalOver, fontSize) + 8);
      rows[lastRow].push({
        text: finalOver,
        rawName: finalOver,
        kind: "overflow",
        glyph: "",
        dashed: false,
        tone: "trim",
        w: Math.min(availW, finalW),
        h: pillH,
      });
      rowWidths[lastRow] += (rows[lastRow].length > 1 ? colGap : 0) + Math.min(availW, finalW);
    }

    const nonEmptyRows = rows.filter((row) => row.length > 0);
    const pills = [];
    for (let ri = 0; ri < nonEmptyRows.length; ri++) {
      const row = nonEmptyRows[ri];
      const totalW = row.reduce((acc, p, idx) => acc + p.w + (idx ? colGap : 0), 0);
      let px = round(r.x + padLeft + Math.max(0, (availW - totalW) / 2));
      const py = round(trayTop + ri * (pillH + rowGap));
      for (const p of row) {
        pills.push({
          text: p.text,
          kind: p.kind,
          glyph: p.glyph,
          dashed: p.dashed,
          tone: p.tone,
          compact: false,
          x: px,
          y: py,
          w: p.w,
          h: p.h,
        });
        px = round(px + p.w + colGap);
      }
    }
    const trayH = nonEmptyRows.length ? nonEmptyRows.length * pillH + (nonEmptyRows.length - 1) * rowGap + 7 : 0;
    return { pills, rows: nonEmptyRows.length, trayH, trayY: trayTop };
  }

  function cardRectDynamic(node, opts = {}) {
    const scale = opts.scale ?? 1;
    const showForms = !!opts.showForms;
    const maxFormRows = opts.maxFormRows ?? 2;
    const rawSub = [node.dates, node.epithet].filter(Boolean).join(" · ");
    const nameSize = round(Math.min(13.6, (node.major ? 10.4 : 9.5) * scale));
    const subSizeBase = round(Math.min(11.0, 8.8 * scale));
    const hasBadge =
      node.kind === "god" ||
      node.kind === "composite" ||
      node.kind === "clone" ||
      node.kind === "paradox" ||
      node.kind === "ai" ||
      node.status === "inferred" ||
      node.status === "disputed" ||
      node.status === "erased";
    const nameW = estWidth(node.name, nameSize, node.major ? 1.04 : 1.01);
    const subW = rawSub ? estWidth(rawSub, subSizeBase, 0.94) : 0;
    const baseOrig = cardRect(node);
    const neededW = Math.max(nameW + (hasBadge ? 26 : 18), subW + 14);
    const maxW = round(Math.min(264, Math.max(226, 220 * scale)));
    const minW = round(Math.max(82, baseOrig.origW * Math.min(scale, 1.15)));
    let w = round(Math.max(minW, Math.min(maxW, neededW)));
    const forms = showForms ? distinctNodeForms(node) : [];
    if (forms.length && w < 118) w = 118;

    const bodyH = round(
      rawSub
        ? Math.max(34, (node.major ? 36 : 34) * Math.min(scale, 1.24))
        : Math.max(24, (node.major ? 26 : 24) * Math.min(scale, 1.24)),
    );

    const tempR = {
      x: round(node.at[0] - w / 2),
      y: 0,
      w,
      h: bodyH,
      bodyH,
      cx: node.at[0],
      cy: node.at[1],
    };
    const tray = forms.length ? layoutFormPillsInCard(tempR, forms, { maxRows: maxFormRows }) : { pills: [], rows: 0, trayH: 0, trayY: 0 };
    const h = round(bodyH + tray.trayH);
    const x = round(node.at[0] - w / 2);
    const y = round(node.at[1] - h / 2);

    const r = {
      x,
      y,
      w,
      h,
      bodyH,
      scale,
      cx: node.at[0],
      cy: node.at[1],
      displayName: node.name,
      sub: rawSub,
      nameSize,
      subSize: subSizeBase,
      hasBadge,
      origW: baseOrig.origW,
    };
    fitCardTypography(r, node);
    const finalTray = forms.length ? layoutFormPillsInCard(r, forms, { maxRows: maxFormRows }) : { pills: [], rows: 0, trayH: 0, trayY: 0 };
    r.nameY = r.sub ? round(r.y + r.nameSize + 5.2) : round(r.y + bodyH / 2 + r.nameSize * 0.35);
    r.subY = round(r.y + bodyH - 5.0);
    return {
      rect: r,
      formPills: finalTray.pills,
      formTrayY: finalTray.pills.length ? finalTray.trayY : 0,
      formItems: forms,
      formCount: forms.length,
    };
  }

  function fitCardTypography(r, node, minName = 8.0, minSub = 7.4) {
    const maxNameW = Math.max(36, r.w - (r.hasBadge ? 22 : 13));
    const nameWt = node.major ? 1.04 : 1.01;
    while (r.nameSize > minName && estWidth(r.displayName, r.nameSize, nameWt) > maxNameW) {
      r.nameSize = round(r.nameSize - 0.25);
    }
    if (r.sub) {
      const maxSubW = Math.max(36, r.w - 10);
      while (r.subSize > 8.6 && estWidth(r.sub, r.subSize, 0.94) > maxSubW) {
        r.subSize = round(r.subSize - 0.15);
      }
      while (r.subSize > minSub && estWidth(r.sub, r.subSize, 0.94) > maxSubW) {
        r.subSize = round(r.subSize - 0.15);
      }
    }
    if (r.scale || r.bodyH) {
      const bodyH = r.bodyH ?? r.h;
      r.nameY = r.sub ? round(r.y + r.nameSize + 5.2) : round(r.y + bodyH / 2 + r.nameSize * 0.35);
      r.subY = round(r.y + bodyH - 5.0);
    }
  }

  function attachCompactFormBadge(node) {
    const forms = distinctNodeForms(node);
    if (!forms.length) {
      node._formPills = [];
      node._formItems = [];
      node._formCount = 0;
      return;
    }
    const r = node._rect;
    const label = `≡${forms.length}`;
    const bw = round(Math.max(18, estWidth(label, 7.0, 1.05) + 7));
    const bh = 11;
    const bx = round(r.x + r.w - bw - 2.5);
    const by = round(r.y + r.h - bh - 2);
    node._formCount = forms.length;
    node._formItems = forms;
    node._formPills = [
      {
        text: label,
        kind: "badge",
        glyph: "≡",
        dashed: false,
        tone: "special",
        compact: true,
        x: bx,
        y: by,
        w: bw,
        h: bh,
        items: forms,
      },
    ];
  }

  function segHitsBox(x1, y1, x2, y2, rx, ry, rw, rh, pad = 1.5) {
    const xmin = rx - pad, xmax = rx + rw + pad, ymin = ry - pad, ymax = ry + rh + pad;
    let t0 = 0, t1 = 1;
    const dx = x2 - x1, dy = y2 - y1;
    const p = [-dx, dx, -dy, dy];
    const q = [x1 - xmin, xmax - x1, y1 - ymin, ymax - y1];
    for (let i = 0; i < 4; i++) {
      if (Math.abs(p[i]) < 1e-9) {
        if (q[i] < 0) return false;
      } else {
        const t = q[i] / p[i];
        if (p[i] < 0) {
          if (t > t1) return false;
          if (t > t0) t0 = t;
        } else {
          if (t < t0) return false;
          if (t < t1) t1 = t;
        }
      }
    }
    return t0 <= t1;
  }

  function distPtToSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    let t = l2 > 1e-6 ? ((px - x1) * dx + (py - y1) * dy) / l2 : 0;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function polyHitsCards(pts, nodes, ignoreIds, pad = 1.5) {
    let hits = 0;
    for (let ni = 0; ni < nodes.length; ni++) {
      const n = nodes[ni];
      if (n._hidden || ignoreIds.has(n.id)) continue;
      const r = n._rect;
      for (let i = 1; i < pts.length; i++) {
        if (segHitsBox(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r.x, r.y, r.w, r.h, pad)) {
          hits++;
          break;
        }
      }
    }
    return hits;
  }

  function polyHitsHeaders(pts, headerRects) {
    let hits = 0;
    for (let hi = 0; hi < headerRects.length; hi++) {
      const hr = headerRects[hi];
      for (let i = 1; i < pts.length; i++) {
        const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
        // Penalize horizontal corridors striking through panel header strips (vertical entries dropping through are allowed)
        if (Math.abs(y1 - y2) <= 2 && Math.abs(x2 - x1) > 8) {
          if (segHitsBox(x1, y1, x2, y2, hr.x, hr.y, hr.w, hr.h, 1)) {
            hits++;
            break;
          }
        }
      }
    }
    return hits;
  }

  function polyHitsUnions(pts, unions, minDist = 11.5) {
    let hits = 0;
    for (let ui = 0; ui < unions.length; ui++) {
      const [ux, uy] = unions[ui].at;
      for (let i = 1; i < pts.length; i++) {
        if (distPtToSeg(ux, uy, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]) < minDist) {
          hits++;
          break;
        }
      }
    }
    return hits;
  }

  function polyHitsRect(pts, box, pad = 2) {
    if (!box) return false;
    for (let i = 1; i < pts.length; i++) {
      if (segHitsBox(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], box.x, box.y, box.w, box.h, pad)) return true;
    }
    return false;
  }

  function isOrthogonalWaypoints(via) {
    if (!via || via.length < 2) return false;
    for (let i = 1; i < via.length; i++) {
      const dx = Math.abs(via[i][0] - via[i - 1][0]);
      const dy = Math.abs(via[i][1] - via[i - 1][1]);
      if (dx > 1.5 && dy > 1.5) return false;
    }
    return true;
  }

  function buildFromVia(fromNode, toNode, via) {
    const firstVia = via[0];
    const lastVia = via[via.length - 1];
    const p0 = anchorOnRect(fromNode._rect, firstVia[0], firstVia[1]);
    const p1 = anchorOnRect(toNode._rect, lastVia[0], lastVia[1]);
    const pts = [p0, ...via, p1];
    return { ...buildRoundedPolyline(pts, 8), _viaPts: via.map((p) => [p[0], p[1]]) };
  }

  function anchorOnRect(r, tx, ty) {
    const dx = tx - r.cx;
    const dy = ty - r.cy;
    if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) return [r.cx, round(r.y + r.h + 1.5)];
    const hw = r.w / 2 + 1.5;
    const hh = r.h / 2 + 1.5;
    const sx = Math.abs(dx) > 1e-4 ? hw / Math.abs(dx) : Infinity;
    const sy = Math.abs(dy) > 1e-4 ? hh / Math.abs(dy) : Infinity;
    const s = Math.min(sx, sy);
    return [round(r.cx + dx * s), round(r.cy + dy * s)];
  }

  function sampleQuad(p0, cp, p1, steps = 16) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      pts.push([
        round(u * u * p0[0] + 2 * u * t * cp[0] + t * t * p1[0]),
        round(u * u * p0[1] + 2 * u * t * cp[1] + t * t * p1[1]),
      ]);
    }
    return pts;
  }

  function buildRoundedPolyline(rawPts, cornerR = 8) {
    const pts = [rawPts[0]];
    for (let i = 1; i < rawPts.length; i++) {
      const prev = pts[pts.length - 1];
      if (Math.hypot(rawPts[i][0] - prev[0], rawPts[i][1] - prev[1]) > 0.8) pts.push(rawPts[i]);
    }
    if (pts.length < 2) {
      const p = pts[0] || [0, 0];
      return { d: "", pts: [p], mid: p, end: p, angle: 0 };
    }
    if (pts.length === 2) {
      const [p0, p1] = pts;
      return {
        d: `M${round(p0[0])} ${round(p0[1])}L${round(p1[0])} ${round(p1[1])}`,
        pts: [p0, p1],
        mid: [round((p0[0] + p1[0]) / 2), round((p0[1] + p1[1]) / 2)],
        end: p1,
        angle: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]),
      };
    }
    let d = `M${round(pts[0][0])} ${round(pts[0][1])}`;
    const sampled = [pts[0]];
    const segMids = [];
    let segOrigin = pts[0];

    for (let i = 1; i < pts.length - 1; i++) {
      const prev = pts[i - 1], cur = pts[i], next = pts[i + 1];
      const dx1 = cur[0] - prev[0], dy1 = cur[1] - prev[1];
      const dx2 = next[0] - cur[0], dy2 = next[1] - cur[1];
      const l1 = Math.hypot(dx1, dy1) || 1;
      const l2 = Math.hypot(dx2, dy2) || 1;
      const r = Math.min(cornerR, l1 * 0.42, l2 * 0.42);
      const b0 = [round(cur[0] - (dx1 / l1) * r), round(cur[1] - (dy1 / l1) * r)];
      const b1 = [round(cur[0] + (dx2 / l2) * r), round(cur[1] + (dy2 / l2) * r)];
      const segLen = Math.hypot(b0[0] - segOrigin[0], b0[1] - segOrigin[1]);
      segMids.push({
        len: segLen,
        interior: i >= 2,
        mid: [round((segOrigin[0] + b0[0]) / 2), round((segOrigin[1] + b0[1]) / 2)],
      });
      d += `L${b0[0]} ${b0[1]}Q${round(cur[0])} ${round(cur[1])} ${b1[0]} ${b1[1]}`;
      sampled.push(b0);
      for (let s = 1; s <= 4; s++) {
        const t = s / 4, u = 1 - t;
        sampled.push([
          round(u * u * b0[0] + 2 * u * t * cur[0] + t * t * b1[0]),
          round(u * u * b0[1] + 2 * u * t * cur[1] + t * t * b1[1]),
        ]);
      }
      segOrigin = b1;
    }

    const last = pts[pts.length - 1];
    const tailLen = Math.hypot(last[0] - segOrigin[0], last[1] - segOrigin[1]);
    segMids.push({
      len: tailLen,
      interior: false,
      mid: [round((segOrigin[0] + last[0]) / 2), round((segOrigin[1] + last[1]) / 2)],
    });
    d += `L${round(last[0])} ${round(last[1])}`;
    sampled.push(last);

    let best = segMids[0];
    let bestScore = -1;
    for (const sm of segMids) {
      const score = sm.len * (sm.interior ? 1.25 : 0.85);
      if (score > bestScore) {
        bestScore = score;
        best = sm;
      }
    }
    const prevPt = pts[pts.length - 2];
    return {
      d,
      pts: sampled,
      mid: best.mid,
      end: last,
      angle: Math.atan2(last[1] - prevPt[1], last[0] - prevPt[0]),
    };
  }

  function computeEdgePath(fromNode, toNode, edge) {
    if (fromNode.id === toNode.id) {
      const r = fromNode._rect;
      const sx = r.cx + r.w * 0.25, sy = r.y;
      const ex = r.cx + r.w * 0.5, ey = r.cy - r.h * 0.15;
      const c1 = [sx + 18, sy - 34], c2 = [ex + 34, ey - 18];
      const d = `M${round(sx)} ${round(sy)}C${round(c1[0])} ${round(c1[1])} ${round(c2[0])} ${round(c2[1])} ${round(ex)} ${round(ey)}`;
      return {
        d,
        pts: [[sx, sy], c1, c2, [ex, ey]],
        mid: [round(r.cx + r.w * 0.5 + 16), round(r.y - 16)],
        end: [ex, ey],
        angle: Math.atan2(ey - c2[1], ex - c2[0]),
      };
    }

    if (edge.via && edge.via.length) {
      const firstVia = edge.via[0];
      const lastVia = edge.via[edge.via.length - 1];
      const p0 = anchorOnRect(fromNode._rect, firstVia[0], firstVia[1]);
      const p1 = anchorOnRect(toNode._rect, lastVia[0], lastVia[1]);
      const pts = [p0, ...edge.via, p1];
      if (pts.length === 3) {
        const d = `M${round(pts[0][0])} ${round(pts[0][1])}Q${round(pts[1][0])} ${round(pts[1][1])} ${round(pts[2][0])} ${round(pts[2][1])}`;
        const mid = [
          round(0.25 * pts[0][0] + 0.5 * pts[1][0] + 0.25 * pts[2][0]),
          round(0.25 * pts[0][1] + 0.5 * pts[1][1] + 0.25 * pts[2][1]),
        ];
        return {
          d,
          pts: sampleQuad(pts[0], pts[1], pts[2]),
          mid,
          end: p1,
          angle: Math.atan2(p1[1] - pts[1][1], p1[0] - pts[1][0]),
        };
      }
      return {
        ...buildRoundedPolyline(pts, 8),
        _viaPts: isOrthogonalWaypoints(edge.via) ? edge.via.map((p) => [p[0], p[1]]) : null,
      };
    }

    const r0 = fromNode._rect, r1 = toNode._rect;
    const meta = EDGE_META[edge.kind] || EDGE_META.parent;
    const isParentish =
      (edge.kind === "parent" || edge.kind === "biological" || edge.kind === "adoptive" || edge.kind === "foster" || edge.kind === "secret-parent" || edge.kind === "eugenics" || edge.kind === "divine") &&
      edge.curve === undefined;
    if (isParentish && r1.cy > r0.cy + 26 && Math.abs(r1.cx - r0.cx) < 260) {
      const sx = r0.cx, sy = round(r0.y + r0.h + 1);
      const ex = r1.cx, ey = round(r1.y - 1.5);
      const my = round((sy + ey) / 2);
      if (Math.abs(ex - sx) < 2) {
        return {
          d: `M${sx} ${sy}L${ex} ${ey}`,
          pts: [[sx, sy], [ex, ey]],
          mid: [sx, my],
          end: [ex, ey],
          angle: Math.PI / 2,
        };
      }
      return {
        ...buildRoundedPolyline([[sx, sy], [sx, my], [ex, my], [ex, ey]], 7),
        _viaPts: [[sx, my], [ex, my]],
      };
    }

    // Smooth curved or straight arc (adjacent horizontal identity edges stay cleanly horizontal)
    const dx = r1.cx - r0.cx, dy = r1.cy - r0.cy;
    const dist = Math.hypot(dx, dy) || 1;
    let curve = edge.curve;
    if (curve === undefined) {
      if (edge.kind === "identity" && Math.abs(dy) < 12 && dist < (r0.w + r1.w) / 2 + 80) {
        curve = 0;
      } else if (meta.group === "loop" || dy < -10) {
        curve = Math.min(90, Math.max(30, dist * 0.2));
      } else if (meta.group === "special" || meta.group === "divine") {
        curve = Math.min(54, Math.max(18, dist * 0.13));
      } else {
        curve = 0;
      }
    }
    const nx = -dy / dist, ny = dx / dist;
    const cp = [round((r0.cx + r1.cx) / 2 + nx * curve), round((r0.cy + r1.cy) / 2 + ny * curve)];
    const p0 = anchorOnRect(r0, cp[0], cp[1]);
    const p1 = anchorOnRect(r1, cp[0], cp[1]);
    if (Math.abs(curve) < 1) {
      const d = `M${p0[0]} ${p0[1]}L${p1[0]} ${p1[1]}`;
      return {
        d,
        pts: [p0, p1],
        mid: [round((p0[0] + p1[0]) / 2), round((p0[1] + p1[1]) / 2)],
        end: p1,
        angle: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]),
      };
    }
    const d = `M${p0[0]} ${p0[1]}Q${cp[0]} ${cp[1]} ${p1[0]} ${p1[1]}`;
    const mid = [
      round(0.25 * p0[0] + 0.5 * cp[0] + 0.25 * p1[0]),
      round(0.25 * p0[1] + 0.5 * cp[1] + 0.25 * p1[1]),
    ];
    return {
      d,
      pts: sampleQuad(p0, cp, p1),
      mid,
      end: p1,
      angle: Math.atan2(p1[1] - cp[1], p1[0] - cp[0]),
    };
  }

  // ── Parameterized Passes A–D Obstacle-Aware Corridor Edge Router (Shared by atlas, panel & cone modes) ──
  function runCorridorRouter(nodes, unions, edges, opts = {}) {
    const headerRects = opts.headerRects || [];
    const cartoucheBox = opts.cartoucheBox ?? null;
    const bounds = opts.bounds || [16, 18, 1384, 922];
    const [bMinX, bMinY, bMaxX, bMaxY] = bounds;
    const cMinX = bMinX + 2, cMaxX = bMaxX - 2, cMinY = bMinY + 2, cMaxY = bMaxY - 4;
    const LANE_SEP = opts.laneSep ?? 6;
    const repairPiercings = !!opts.repairPiercings;

    const evalEdgePenalty = (pts, ignoreIds) => {
      const strictHits = polyHitsCards(pts, nodes, ignoreIds, 1.5);
      const grazeHits = polyHitsCards(pts, nodes, ignoreIds, 6.5);
      const hdrHits = polyHitsHeaders(pts, headerRects);
      const unionHits = polyHitsUnions(pts, unions, 11.5);
      const cartHit = polyHitsRect(pts, cartoucheBox, 2) ? 1 : 0;
      let oob = 0;
      for (const p of pts) {
        if (p[0] < bMinX || p[0] > bMaxX || p[1] < bMinY || p[1] > bMaxY) {
          oob++;
          break;
        }
      }
      return strictHits * 5000 + hdrHits * 140 + unionHits * 90 + grazeHits * 55 + cartHit * 110 + oob * 240;
    };

    // Pass A: Nudge orthogonal edge corridors out of card piercings, panel headers, union medallions & card grazes (2 sweeps)
    for (let sweep = 0; sweep < 2; sweep++) {
      for (const e of edges) {
        if (!e._viaPts || e._viaPts.length < 2) continue;
        const ignore = new Set([e.from, e.to]);
        let curPen = evalEdgePenalty(e.pts, ignore);
        if (curPen === 0) continue;

        const via = e._viaPts.map((p) => [p[0], p[1]]);
        for (let si = 0; si < via.length - 1; si++) {
          const a = via[si], b = via[si + 1];
          const isH = Math.abs(a[1] - b[1]) <= 1.5 && Math.abs(b[0] - a[0]) > 4;
          const isV = Math.abs(a[0] - b[0]) <= 1.5 && Math.abs(b[1] - a[1]) > 4;
          if (isH) {
            const origY = a[1];
            const hitHdr = headerRects.find((hr) =>
              segHitsBox(a[0], origY, b[0], origY, hr.x, hr.y, hr.w, hr.h, 1),
            );
            const candYs = [];
            if (hitHdr) {
              candYs.push(
                hitHdr.bandTop - 9,
                hitHdr.bandTop - 15,
                hitHdr.bandTop - 21,
                hitHdr.bandTop - 6,
                hitHdr.bandTop + 28,
              );
            }
            for (const dy of [-6, 6, -10, 10, -15, 15, -20, 20, -26, 26, -34, 34, 42, -42]) {
              candYs.push(round(origY + dy));
            }
            let bestY = origY, bestPen = curPen, bestGeom = null;
            for (const cy of candYs) {
              if (cy < cMinY || cy > cMaxY) continue;
              const trial = via.map((p) => [p[0], p[1]]);
              trial[si][1] = cy;
              trial[si + 1][1] = cy;
              const g = buildFromVia(e.fromNode, e.toNode, trial);
              const pen = evalEdgePenalty(g.pts, ignore) + Math.abs(cy - origY) * 0.08;
              if (pen < bestPen - 1) {
                bestPen = pen;
                bestY = cy;
                bestGeom = g;
                if (pen < 4) break;
              }
            }
            if (bestGeom) {
              via[si][1] = bestY;
              via[si + 1][1] = bestY;
              Object.assign(e, bestGeom);
              curPen = evalEdgePenalty(e.pts, ignore);
            }
          } else if (isV) {
            const origX = a[0];
            let bestX = origX, bestPen = curPen, bestGeom = null;
            for (const dx of [-6, 6, -10, 10, -15, 15, -20, 20, -26, 26, -34, 34]) {
              const cx = round(origX + dx);
              if (cx < cMinX || cx > cMaxX) continue;
              const trial = via.map((p) => [p[0], p[1]]);
              trial[si][0] = cx;
              trial[si + 1][0] = cx;
              const g = buildFromVia(e.fromNode, e.toNode, trial);
              const pen = evalEdgePenalty(g.pts, ignore) + Math.abs(dx) * 0.08;
              if (pen < bestPen - 1) {
                bestPen = pen;
                bestX = cx;
                bestGeom = g;
                if (pen < 4) break;
              }
            }
            if (bestGeom) {
              via[si][0] = bestX;
              via[si + 1][0] = bestX;
              Object.assign(e, bestGeom);
              curPen = evalEdgePenalty(e.pts, ignore);
            }
          }
        }
        // Also check terminal vertical drops (fromNode -> via[0] or via[last] -> toNode) if they still pierce a card
        if (polyHitsCards(e.pts, nodes, ignore, 1.5) > 0) {
          for (const endIdx of [0, via.length - 1]) {
            const origX = via[endIdx][0];
            let bestX = origX, bestPen = curPen, bestGeom = null;
            for (const dx of [6, -6, 12, -12, 18, -18, 26, -26]) {
              const cx = round(origX + dx);
              if (cx < cMinX || cx > cMaxX) continue;
              const trial = via.map((p) => [p[0], p[1]]);
              trial[endIdx][0] = cx;
              const g = buildFromVia(e.fromNode, e.toNode, trial);
              const pen = evalEdgePenalty(g.pts, ignore) + Math.abs(dx) * 0.1;
              if (pen < bestPen - 1) {
                bestPen = pen;
                bestX = cx;
                bestGeom = g;
                if (polyHitsCards(g.pts, nodes, ignore, 1.5) === 0) break;
              }
            }
            if (bestGeom) {
              via[endIdx][0] = bestX;
              Object.assign(e, bestGeom);
              curPen = evalEdgePenalty(e.pts, ignore);
            }
          }
        }
        e._viaPts = via;
      }
    }

    // Pass B: Separate parallel orthogonal corridor segments by LANE_SEP so multi-way bundles never stack!
    const hOccupied = [];
    const vOccupied = [];
    for (const u of unions) {
      if (u.childSegs.length) {
        const by = u.childSegs[0].pts[1][1];
        const xs = u.childSegs.map((cs) => cs.pts[2][0]);
        hOccupied.push({ y: by, x0: Math.min(u.at[0], ...xs), x1: Math.max(u.at[0], ...xs), owner: "u" + u._idx });
      }
    }
    for (const e of edges) {
      if (!e._viaPts || e._viaPts.length < 2) continue;
      const ignore = new Set([e.from, e.to]);
      const via = e._viaPts;
      let changed = false;
      for (let si = 0; si < via.length - 1; si++) {
        const a = via[si], b = via[si + 1];
        const isH = Math.abs(a[1] - b[1]) <= 1.5 && Math.abs(b[0] - a[0]) > 10;
        const isV = Math.abs(a[0] - b[0]) <= 1.5 && Math.abs(b[1] - a[1]) > 10;
        if (isH) {
          const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]);
          const origY = a[1];
          const conflicts = (ty) =>
            hOccupied.some(
              (o) => Math.abs(o.y - ty) < LANE_SEP - 0.5 && Math.min(x1, o.x1) > Math.max(x0, o.x0) + 4,
            );
          if (conflicts(origY)) {
            const basePen = evalEdgePenalty(e.pts, ignore);
            for (const dy of [-LANE_SEP, LANE_SEP, -LANE_SEP * 2, LANE_SEP * 2, -LANE_SEP * 3, LANE_SEP * 3]) {
              const cy = round(origY + dy);
              if (cy < cMinY || cy > cMaxY || conflicts(cy)) continue;
              const trial = via.map((p) => [p[0], p[1]]);
              trial[si][1] = cy;
              trial[si + 1][1] = cy;
              const g = buildFromVia(e.fromNode, e.toNode, trial);
              if (polyHitsCards(g.pts, nodes, ignore, 1.5) === 0 && evalEdgePenalty(g.pts, ignore) <= basePen + 5) {
                via[si][1] = cy;
                via[si + 1][1] = cy;
                Object.assign(e, g);
                changed = true;
                break;
              }
            }
          }
          hOccupied.push({ y: via[si][1], x0, x1, owner: "e" + e._idx });
        } else if (isV) {
          const y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
          const origX = a[0];
          const conflicts = (tx) =>
            vOccupied.some(
              (o) =>
                o.from !== e.from &&
                Math.abs(o.x - tx) < LANE_SEP - 0.5 &&
                Math.min(y1, o.y1) > Math.max(y0, o.y0) + 4,
            );
          if (conflicts(origX)) {
            const basePen = evalEdgePenalty(e.pts, ignore);
            for (const dx of [-LANE_SEP, LANE_SEP, -LANE_SEP * 2, LANE_SEP * 2, -LANE_SEP * 3, LANE_SEP * 3]) {
              const cx = round(origX + dx);
              if (cx < cMinX || cx > cMaxX || conflicts(cx)) continue;
              const trial = via.map((p) => [p[0], p[1]]);
              trial[si][0] = cx;
              trial[si + 1][0] = cx;
              const g = buildFromVia(e.fromNode, e.toNode, trial);
              if (polyHitsCards(g.pts, nodes, ignore, 1.5) === 0 && evalEdgePenalty(g.pts, ignore) <= basePen + 5) {
                via[si][0] = cx;
                via[si + 1][0] = cx;
                Object.assign(e, g);
                changed = true;
                break;
              }
            }
          }
          vOccupied.push({ x: via[si][0], y0, y1, from: e.from, owner: "e" + e._idx });
        }
      }
      if (changed) e._viaPts = via;
    }

    // Pass C: Heal any curved/straight edge that pierces a card or passes directly through a union medallion
    for (const e of edges) {
      if (e.from === e.to) continue;
      const ignore = new Set([e.from, e.to]);
      const strictHits = polyHitsCards(e.pts, nodes, ignore, 1.5);
      const unionHits = !e._viaPts && !(e.via && e.via.length) && e.kind !== "identity" ? polyHitsUnions(e.pts, unions, 11) : 0;
      if (strictHits === 0 && unionHits === 0) continue;

      const r0 = e.fromNode._rect, r1 = e.toNode._rect;
      const dx = r1.cx - r0.cx, dy = r1.cy - r0.cy;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = -dy / dist, ny = dx / dist;
      const curCurve = e.curve ?? 0;
      const basePen = evalEdgePenalty(e.pts, ignore);
      let bestPen = basePen;
      let bestSpec = null;
      const deltas = strictHits > 0
        ? [10, -10, 20, -20, 32, -32, 46, -46, 62, -62, 80, -80, 100, -100, 125, -125]
        : [26, -26, 40, -40, 56, -56];
      for (const delta of deltas) {
        const bend = curCurve + delta;
        const cp = [round((r0.cx + r1.cx) / 2 + nx * bend), round((r0.cy + r1.cy) / 2 + ny * bend)];
        const p0 = anchorOnRect(r0, cp[0], cp[1]);
        const p1 = anchorOnRect(r1, cp[0], cp[1]);
        const sampled = sampleQuad(p0, cp, p1);
        const pen = evalEdgePenalty(sampled, ignore) + Math.abs(delta) * 0.15;
        if (pen < bestPen - 1) {
          bestPen = pen;
          bestSpec = { p0, cp, p1, sampled };
          if (polyHitsCards(sampled, nodes, ignore, 1.5) === 0 && polyHitsUnions(sampled, unions, 11) === 0 && pen < 40) break;
        }
      }
      if (bestSpec) {
        const { p0, cp, p1, sampled } = bestSpec;
        e.d = `M${p0[0]} ${p0[1]}Q${cp[0]} ${cp[1]} ${p1[0]} ${p1[1]}`;
        e.pts = sampled;
        e.mid = [
          round(0.25 * p0[0] + 0.5 * cp[0] + 0.25 * p1[0]),
          round(0.25 * p0[1] + 0.5 * cp[1] + 0.25 * p1[1]),
        ];
        e.end = p1;
        e.angle = Math.atan2(p1[1] - cp[1], p1[0] - cp[0]);
      }
    }

    // Pass C2 (Dynamic Modes Only): Orthogonal corridor escape search for any edge still piercing a card
    if (repairPiercings) {
      const cardYs = [];
      const cardXs = [];
      for (const n of nodes) {
        if (n._hidden) continue;
        cardYs.push(round(n._rect.y - 10), round(n._rect.y + n._rect.h + 10));
        cardXs.push(round(n._rect.x - 10), round(n._rect.x + n._rect.w + 10));
      }
      const candGutterX = [...new Set([cMinX + 6, cMaxX - 6, cMinX + 16, cMaxX - 16, ...cardXs.filter((x) => x > cMinX && x < cMaxX)])].sort((a, b) => a - b);
      const candGutterY = [...new Set([cMinY + 6, cMaxY - 6, ...cardYs.filter((y) => y > cMinY && y < cMaxY)])].sort((a, b) => a - b);

      for (const e of edges) {
        if (e.from === e.to) continue;
        const ignore = new Set([e.from, e.to]);
        if (polyHitsCards(e.pts, nodes, ignore, 1.5) === 0) continue;
        const r0 = e.fromNode._rect, r1 = e.toNode._rect;
        let bestGeom = null;
        let bestScore = evalEdgePenalty(e.pts, ignore);

        const tryVia = (via) => {
          const g = buildFromVia(e.fromNode, e.toNode, via);
          const hits = polyHitsCards(g.pts, nodes, ignore, 1.5);
          if (hits > 0 && bestScore < 4900) return;
          let len = 0;
          for (let i = 1; i < g.pts.length; i++) len += Math.hypot(g.pts[i][0] - g.pts[i - 1][0], g.pts[i][1] - g.pts[i - 1][1]);
          const sc = evalEdgePenalty(g.pts, ignore) + len * 0.04;
          if (sc < bestScore) {
            bestScore = sc;
            bestGeom = g;
          }
        };

        // 1. Try simple 2-waypoint horizontal corridors (V-H-V)
        for (const my of candGutterY) {
          tryVia([[r0.cx, my], [r1.cx, my]]);
        }
        // 2. Try simple 2-waypoint vertical corridors (H-V-H)
        for (const mx of candGutterX) {
          tryVia([[mx, r0.cy], [mx, r1.cy]]);
        }
        // 3. Try 4-waypoint corridor around cards via outer/inter-block vertical gutter
        if (!bestGeom || polyHitsCards(bestGeom.pts, nodes, ignore, 1.5) > 0) {
          const outYs = [round(r0.y + r0.h + 10), round(r0.y - 10)].filter((y) => y >= cMinY && y <= cMaxY);
          const inYs = [round(r1.y - 10), round(r1.y + r1.h + 10)].filter((y) => y >= cMinY && y <= cMaxY);
          for (const oy of outYs) {
            for (const iy of inYs) {
              for (const gx of candGutterX) {
                tryVia([[r0.cx, oy], [gx, oy], [gx, iy], [r1.cx, iy]]);
                if (bestScore < 120) break;
              }
            }
          }
        }
        // 4. Final fallback: wide perimeter top/bottom/left/right box loop (guaranteed clear)
        if (!bestGeom || polyHitsCards(bestGeom.pts, nodes, ignore, 1.5) > 0) {
          const perimeterX = [cMaxX - 4, cMinX + 4, cMaxX - 12, cMinX + 12];
          const perimeterY = [cMinY + 4, cMaxY - 4];
          for (const px of perimeterX) {
            tryVia([[px, r0.cy], [px, r1.cy]]);
          }
          for (const py of perimeterY) {
            tryVia([[r0.cx, py], [r1.cx, py]]);
          }
        }
        if (bestGeom) Object.assign(e, bestGeom);
      }
    }

    // Pass D: Slide edge glyph medallions cleanly along each edge away from cards, unions & sibling medallions
    const placedMedallions = unions.map((u) => [u.at[0], u.at[1]]);
    for (const e of edges) {
      const meta = EDGE_META[e.kind] || EDGE_META.parent;
      const glyph = e.certainty === "false-belief" ? "×" : meta.glyph;
      if (!glyph || !e.pts || e.pts.length < 2) continue;
      // Compute cumulative arc length along e.pts
      const cum = [0];
      for (let i = 1; i < e.pts.length; i++) {
        cum.push(cum[i - 1] + Math.hypot(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][1] - e.pts[i - 1][1]));
      }
      const totalLen = cum[cum.length - 1];
      if (totalLen < 24) {
        placedMedallions.push([e.mid[0], e.mid[1]]);
        continue;
      }
      const sampleAtFrac = (frac) => {
        const target = frac * totalLen;
        for (let i = 1; i < cum.length; i++) {
          if (cum[i] >= target) {
            const span = cum[i] - cum[i - 1] || 1;
            const u = (target - cum[i - 1]) / span;
            return [
              round(e.pts[i - 1][0] + (e.pts[i][0] - e.pts[i - 1][0]) * u),
              round(e.pts[i - 1][1] + (e.pts[i][1] - e.pts[i - 1][1]) * u),
            ];
          }
        }
        return e.mid;
      };
      const scoreMedallion = (pt, bias) => {
        const [mx, my] = pt;
        let cost = bias;
        for (const n of nodes) {
          if (n._hidden) continue;
          const r = n._rect;
          if (mx >= r.x - 10 && mx <= r.x + r.w + 10 && my >= r.y - 10 && my <= r.y + r.h + 10) cost += 500;
        }
        for (const hr of headerRects) {
          if (mx >= hr.x - 6 && mx <= hr.x + hr.w + 6 && my >= hr.y - 6 && my <= hr.y + hr.h + 6) cost += 220;
        }
        for (const pm of placedMedallions) {
          const d = Math.hypot(mx - pm[0], my - pm[1]);
          if (d < 18) cost += 420 + (18 - d) * 15;
        }
        // Also avoid sitting directly atop any OTHER edge's stroke (prevents overlay strokes crossing through structural medallions!)
        for (const oe of edges) {
          if (oe === e || !oe.pts || oe.pts.length < 2) continue;
          for (let k = 1; k < oe.pts.length; k++) {
            if (distPtToSeg(mx, my, oe.pts[k - 1][0], oe.pts[k - 1][1], oe.pts[k][0], oe.pts[k][1]) < 9.5) {
              cost += 180;
              break;
            }
          }
        }
        return cost;
      };
      let bestPt = e.mid;
      let bestScore = scoreMedallion(e.mid, 0);
      if (bestScore > 0) {
        const fracs = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.2, 0.8];
        for (let fi = 0; fi < fracs.length; fi++) {
          const cand = sampleAtFrac(fracs[fi]);
          const sc = scoreMedallion(cand, Math.abs(fracs[fi] - 0.5) * 18);
          if (sc < bestScore) {
            bestScore = sc;
            bestPt = cand;
            if (sc < 12) break;
          }
        }
      }
      e.mid = bestPt;
      placedMedallions.push([bestPt[0], bestPt[1]]);
    }
  }

  // ── Dynamic Metadata Resolution (works cleanly with OR without authored geo.dynamic!) ──
  function resolveDynamicMeta(geo) {
    const rawNodes = geo?.nodes || [];
    const rawBands = geo?.bands || [];
    const rawUnions = geo?.unions || [];
    const rawEdges = geo?.edges || [];

    const hostBandById = new Map();
    const bandNodeCounts = new Map(rawBands.map((b) => [b.id, 0]));
    for (const n of rawNodes) {
      // On open paper, people can stand next to their rivals. Their allegiance
      // follows the register, even across the middle of the plate.
      const bid = geo.standard === 4 && bandNodeCounts.has(n.faction) ? n.faction : hostBandId(n, rawBands);
      hostBandById.set(n.id, bid);
      if (bid && bandNodeCounts.has(bid)) bandNodeCounts.set(bid, bandNodeCounts.get(bid) + 1);
    }

    // Degree & Hub Ranking
    const degById = new Map(rawNodes.map((n) => [n.id, 0]));
    const incDeg = (id, w = 1) => {
      if (degById.has(id)) degById.set(id, degById.get(id) + w);
    };
    for (const u of rawUnions) {
      for (const p of u.partners || []) incDeg(p, 1 + (u.children?.length || 0));
      for (const c of u.children || []) incDeg(c, 1);
    }
    for (const e of rawEdges) {
      incDeg(e.from, 1);
      if (e.to !== e.from) incDeg(e.to, 1);
    }
    const topHubs = [...rawNodes]
      .sort((a, b) => {
        const sa = (a.major ? 20 : 0) + (degById.get(a.id) || 0) * 5;
        const sb = (b.major ? 20 : 0) + (degById.get(b.id) || 0) * 5;
        if (sb !== sa) return sb - sa;
        return String(a.id).localeCompare(String(b.id));
      })
      .slice(0, 6);

    // Available Edge Lenses (auto-hides ontological on green-bone / middle-earth / zafon!)
    const hasCapsules = (() => {
      const counts = new Map();
      for (const n of rawNodes) {
        if (!n.capsule) continue;
        counts.set(n.capsule, (counts.get(n.capsule) || 0) + 1);
        if (counts.get(n.capsule) >= 2) return true;
      }
      return false;
    })();
    const lensCounts = {};
    for (const id of EDGE_LENS_ORDER) {
      if (id === "all") {
        lensCounts[id] = rawEdges.length + rawUnions.length;
      } else {
        const ec = rawEdges.filter((e) => edgeMatchesLens(e, id)).length;
        const uc = rawUnions.filter((u) => unionMatchesLens(u, id)).length;
        const cc = EDGE_LENS_META[id].capsules && hasCapsules ? 1 : 0;
        lensCounts[id] = ec + uc + cc;
      }
    }
    const authoredLenses = Array.isArray(geo?.dynamic?.lenses) ? geo.dynamic.lenses : null;
    const lenses = EDGE_LENS_ORDER.filter((id) => {
      if (id === "all") return true;
      if (authoredLenses && !authoredLenses.includes(id)) return false;
      return lensCounts[id] > 0;
    }).map((id) => ({ id, label: EDGE_LENS_META[id].label, count: lensCounts[id] }));

    // Ordered Eras Resolution
    let eras = [];
    const nodeEraMap = new Map();
    const authoredEras = Array.isArray(geo?.dynamic?.eras) && geo.dynamic.eras.length ? geo.dynamic.eras : null;

    if (authoredEras) {
      const sorted = [...authoredEras].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      eras = sorted.map((e, idx) => ({
        index: idx,
        id: e.id || slugify(e.label),
        label: e.label || `Era ${idx + 1}`,
        shortLabel: e.shortLabel || shortenEraLabel(e.label || `Era ${idx + 1}`),
        order: e.order ?? idx,
        dates: e.dates || "",
        note: e.note || "",
      }));
      const orderToIdx = new Map(eras.map((e) => [e.order, e.index]));
      const idToIdx = new Map(eras.map((e) => [e.id, e.index]));
      const lblToIdx = new Map(eras.map((e) => [e.label.toLowerCase(), e.index]));
      for (const n of rawNodes) {
        let indices = [];
        if (Array.isArray(n.eraOrders) && n.eraOrders.length) {
          indices = n.eraOrders.map((o) => orderToIdx.get(o)).filter((x) => x !== undefined);
        } else if (Array.isArray(n.eraSpan) && n.eraSpan.length === 2) {
          const [s0, s1] = n.eraSpan;
          indices = eras.filter((e) => e.order >= s0 && e.order <= s1).map((e) => e.index);
        } else if (typeof n.eraOrder === "number" && orderToIdx.has(n.eraOrder)) {
          indices = [orderToIdx.get(n.eraOrder)];
        } else if (n.era) {
          const low = String(n.era).toLowerCase();
          if (lblToIdx.has(low)) indices = [lblToIdx.get(low)];
          else if (idToIdx.has(slugify(low))) indices = [idToIdx.get(slugify(low))];
        }
        if (indices.length) nodeEraMap.set(n.id, [...new Set(indices)].sort((a, b) => a - b));
      }
    } else {
      const byEraStr = new Map();
      for (const n of rawNodes) {
        if (!n.era) continue;
        if (!byEraStr.has(n.era)) byEraStr.set(n.era, []);
        byEraStr.get(n.era).push(n.at[1]);
      }
      if (byEraStr.size > 0) {
        const ranked = [...byEraStr.entries()]
          .map(([label, ys]) => {
            ys.sort((a, b) => a - b);
            const med = ys[Math.floor(ys.length / 2)];
            const mean = ys.reduce((s, v) => s + v, 0) / ys.length;
            return { label, med, mean };
          })
          .sort((a, b) => a.med - b.med || a.mean - b.mean);
        eras = ranked.map((r, idx) => ({
          index: idx,
          id: slugify(r.label),
          label: r.label,
          shortLabel: shortenEraLabel(r.label),
          order: idx,
          dates: "",
          note: "",
          _medY: r.med,
        }));
        const lblToIdx = new Map(eras.map((e) => [e.label, e.index]));
        for (const n of rawNodes) {
          if (n.era && lblToIdx.has(n.era)) nodeEraMap.set(n.id, [lblToIdx.get(n.era)]);
        }
      } else {
        // Zero node.era strings (e.g. dark-genealogy): extract chronological year buckets from node.dates + Origin World
        const yearMatches = [];
        for (const n of rawNodes) {
          const ms = String(n.dates || "").match(/\b(18\d\d|19\d\d|20\d\d)\b/g);
          if (ms) yearMatches.push(...ms.map(Number));
        }
        if (yearMatches.length >= 4) {
          const hasOrigin = rawBands.some((b) => b.id === "worldO" || b.id === "survivors");
          const buckets = [
            { id: "1888-1921", label: "1888–1921 · Sic Mundus", shortLabel: "1888–1921", min: 0, max: 1930 },
            { id: "1953-1954", label: "1953–1954", shortLabel: "1953–54", min: 1931, max: 1965 },
            { id: "1986-1987", label: "1986–1987", shortLabel: "1986–87", min: 1966, max: 2000 },
            { id: "2019-2020", label: "2019–2020", shortLabel: "2019–20", min: 2001, max: 2035 },
            { id: "2052-2053", label: "2052–2053", shortLabel: "2052–53", min: 2036, max: 9999 },
          ];
          if (hasOrigin) {
            buckets.push({ id: "origin-world", label: "Origin World · Restored", shortLabel: "Origin World", origin: true });
          }
          eras = buckets.map((b, idx) => ({
            index: idx,
            id: b.id,
            label: b.label,
            shortLabel: b.shortLabel,
            order: idx,
            dates: b.shortLabel,
            note: "",
          }));
          const originIdx = hasOrigin ? eras.length - 1 : -1;
          for (const n of rawNodes) {
            const bid = hostBandById.get(n.id);
            const dStr = String(n.dates || "");
            const idxs = new Set();
            if (hasOrigin && (bid === "worldO" || bid === "survivors" || /final dinner/i.test(dStr))) {
              idxs.add(originIdx);
            }
            const yrs = (dStr.match(/\b(18\d\d|19\d\d|20\d\d)\b/g) || []).map(Number);
            for (const y of yrs) {
              for (let bi = 0; bi < buckets.length; bi++) {
                const bk = buckets[bi];
                if (bk.origin) continue;
                if (y >= bk.min && y <= bk.max) {
                  // Pure 1971 Origin World figures stay in Origin World unless they also touch 1986+
                  if (bid === "worldO" && y === 1971 && yrs.length === 1) continue;
                  idxs.add(bi);
                }
              }
            }
            if (!idxs.size) {
              if (/sic mundus/i.test(dStr)) idxs.add(0);
              else if (/plant founder|sheep farmer|watchmaker/i.test(dStr)) idxs.add(1);
              else if (/stranger|adam|eva|erit lux|three ages/i.test(dStr)) idxs.add(3);
            }
            if (idxs.size) nodeEraMap.set(n.id, [...idxs].sort((a, b) => a - b));
          }
        } else {
          // Generic Y-quantile fallback for any custom genealogy lacking both era and year dates
          const ys = rawNodes.map((n) => n.at[1]).sort((a, b) => a - b);
          const nBuckets = Math.min(4, Math.max(1, Math.ceil(rawNodes.length / 8)));
          const roman = ["I", "II", "III", "IV"];
          eras = Array.from({ length: nBuckets }, (_, idx) => ({
            index: idx,
            id: `cohort-${idx + 1}`,
            label: `Generation ${roman[idx] || idx + 1}`,
            shortLabel: `Gen ${roman[idx] || idx + 1}`,
            order: idx,
            dates: "",
            note: "",
          }));
          const minY = ys[0] ?? 0, maxY = ys[ys.length - 1] ?? 100;
          const span = Math.max(1, maxY - minY);
          for (const n of rawNodes) {
            const idx = clamp(Math.floor(((n.at[1] - minY) / span) * nBuckets), 0, nBuckets - 1);
            nodeEraMap.set(n.id, [idx]);
          }
        }
      }
    }

    // Infer missing node era memberships from connected parents/children/partners or nearest Y-median
    if (eras.length && nodeEraMap.size < rawNodes.length) {
      const parentOf = new Map(), childOf = new Map(), partnerOf = new Map();
      const addRel = (m, k, v) => {
        if (!m.has(k)) m.set(k, []);
        m.get(k).push(v);
      };
      for (const u of rawUnions) {
        for (const p of u.partners || []) {
          for (const q of u.partners || []) if (p !== q) addRel(partnerOf, p, q);
          for (const c of u.children || []) {
            addRel(childOf, p, c);
            addRel(parentOf, c, p);
          }
        }
      }
      for (const e of rawEdges) {
        if (VERTICAL_EDGE_KINDS.has(e.kind)) {
          addRel(childOf, e.from, e.to);
          addRel(parentOf, e.to, e.from);
        } else {
          addRel(partnerOf, e.from, e.to);
          addRel(partnerOf, e.to, e.from);
        }
      }
      for (let pass = 0; pass < 3; pass++) {
        for (const n of rawNodes) {
          if (nodeEraMap.has(n.id)) continue;
          const cands = [];
          for (const pid of parentOf.get(n.id) || []) {
            const pe = nodeEraMap.get(pid);
            if (pe) cands.push(clamp(pe[pe.length - 1] + 1, 0, eras.length - 1));
          }
          for (const cid of childOf.get(n.id) || []) {
            const ce = nodeEraMap.get(cid);
            if (ce) cands.push(clamp(ce[0] - 1, 0, eras.length - 1));
          }
          for (const pr of partnerOf.get(n.id) || []) {
            const pe = nodeEraMap.get(pr);
            if (pe) cands.push(pe[0]);
          }
          if (cands.length) {
            cands.sort((a, b) => a - b);
            nodeEraMap.set(n.id, [cands[Math.floor(cands.length / 2)]]);
          }
        }
      }
      // Final fallback by nearest Y-median
      const eraYs = eras.map((e, idx) => {
        const ys = rawNodes.filter((n) => nodeEraMap.get(n.id)?.includes(idx)).map((n) => n.at[1]);
        ys.sort((a, b) => a - b);
        return ys.length ? ys[Math.floor(ys.length / 2)] : e._medY ?? (idx / Math.max(1, eras.length - 1)) * 800 + 80;
      });
      for (const n of rawNodes) {
        if (nodeEraMap.has(n.id)) continue;
        let bestIdx = 0, bestDist = Infinity;
        for (let i = 0; i < eraYs.length; i++) {
          const d = Math.abs(n.at[1] - eraYs[i]);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
        nodeEraMap.set(n.id, [bestIdx]);
      }
    }

    // Count active nodes per era (prune empty fallback buckets only when not explicitly authored)
    let eraCounts = new Array(eras.length).fill(0);
    for (const idxs of nodeEraMap.values()) {
      for (const i of idxs) if (i >= 0 && i < eraCounts.length) eraCounts[i]++;
    }
    if (!authoredEras && eras.length > 1 && eraCounts.some((c) => c === 0)) {
      const keep = eras.filter((_, i) => eraCounts[i] > 0);
      if (keep.length) {
        const remap = new Map(keep.map((e, newIdx) => [e.index, newIdx]));
        eras = keep.map((e, newIdx) => ({ ...e, index: newIdx, order: newIdx }));
        for (const [nid, idxs] of nodeEraMap.entries()) {
          const mapped = idxs.map((i) => remap.get(i)).filter((x) => x !== undefined);
          nodeEraMap.set(nid, mapped.length ? mapped : [0]);
        }
        eraCounts = new Array(eras.length).fill(0);
        for (const idxs of nodeEraMap.values()) {
          for (const i of idxs) if (i >= 0 && i < eraCounts.length) eraCounts[i]++;
        }
      }
    }

    const hasForms = rawNodes.some((n) => Array.isArray(n.forms) && n.forms.length > 0);
    const hasErased = rawNodes.some((n) => n.status === "erased");

    return {
      eras,
      nodeEraMap,
      eraCounts,
      lenses,
      lensCounts,
      bandNodeCounts,
      topHubs,
      hasForms,
      hasErased,
      hostBandById,
    };
  }

  function pickDefaultFocusId(geo, meta) {
    const m = meta || resolveDynamicMeta(geo);
    return m.topHubs[0]?.id || geo?.nodes?.[0]?.id || null;
  }

  function describeControls(geo) {
    const meta = resolveDynamicMeta(geo), open = geo?.standard === 4;
    // Several printed headings can belong to the same panel.
    const bands = (geo?.bands || []).filter(b => !b.faction);
    const modes = [
      { id: "atlas", label: "Full Plate" },
      { id: "panel", label: "Panel" },
      { id: "cone", label: open ? "Connections" : "Lineage Cone" },
      { id: "era", label: "Era Scrubber" },
    ];
    const panels = bands.map((b) => ({
      id: b.id,
      label: b.label,
      kind: b.kind || "house",
      count: meta.bandNodeCounts.get(b.id) || 0,
    }));
    const eras = meta.eras.map((e) => ({
      index: e.index,
      id: e.id,
      label: e.label,
      shortLabel: e.shortLabel,
      order: e.order,
      dates: e.dates || "",
      note: e.note || "",
      count: meta.eraCounts[e.index] || 0,
    }));

    let presets = [];
    if (Array.isArray(geo?.dynamic?.presets) && geo.dynamic.presets.length) {
      presets = geo.dynamic.presets.map((p) => {
        let eraIndex = p.eraIndex;
        if (eraIndex === undefined && typeof p.era === "string") {
          const found = meta.eras.find((e) => e.id === p.era);
          if (found) eraIndex = found.index;
        }
        return {
          ...p,
          mode: VALID_MODES.has(p.mode) ? p.mode : "atlas",
          edgeLens: VALID_LENSES.has(p.edgeLens) ? p.edgeLens : "all",
          eraIndex: eraIndex !== undefined ? eraIndex : null,
          showForms: !!p.showForms,
          dissolveErased: !!p.dissolveErased,
        };
      });
    } else {
      // Deterministic zero-config presets across all 18 genealogies
      const hub = meta.topHubs[0];
      if (hub) {
        presets.push({
          id: `cone-${hub.id}`,
          label: open ? hub.name : `${hub.name} Lineage Cone`,
          note: open ? `Shows the ties of ${hub.name}.` : `Traces ${hub.name} ancestors and descendants.`,
          mode: "cone",
          focusId: hub.id,
          direction: "both",
          depth: 2,
          edgeLens: "all",
          showForms: meta.hasForms,
        });
      }
      for (const b of bands.slice(0, 2)) {
        presets.push({
          id: `panel-${b.id}`,
          label: shortenBandLabel(b.label, 190, 9),
          note: open ? `Highlights ${b.label}.` : `Expands ${b.label} across the full plate.`,
          mode: "panel",
          panelId: b.id,
          edgeLens: "all",
          showForms: false,
        });
      }
      if (eras.length >= 2) {
        const midIdx = Math.min(eras.length - 1, Math.max(1, Math.floor(eras.length / 2)));
        presets.push({
          id: `era-${eras[midIdx].id}`,
          label: `${eras[midIdx].label} Cohort`,
          note: `Highlights figures active during ${eras[midIdx].label}.`,
          mode: "era",
          eraIndex: midIdx,
          eraMode: "cumulative",
          edgeLens: "all",
          showForms: meta.hasForms,
        });
      }
      if (meta.hasErased) {
        presets.push({
          id: "dissolve-erased",
          label: "Origin Survivors (Dissolve Erased)",
          note: "Dims erased paradox figures to isolate Origin survivors.",
          mode: "atlas",
          edgeLens: "all",
          showForms: false,
          dissolveErased: true,
        });
      } else if (meta.lenses.some((l) => l.id === "ontological")) {
        presets.push({
          id: "lens-ontological",
          label: "Ontological & Paradox Ties",
          note: "Isolates identities, fusions, clones, and cosmic links.",
          mode: "atlas",
          edgeLens: "ontological",
          showForms: meta.hasForms,
        });
      }
    }

    return {
      modes,
      panels,
      eras,
      lenses: meta.lenses,
      presets,
      hasForms: meta.hasForms,
      hasErased: meta.hasErased,
      defaultFocusId: pickDefaultFocusId(geo, meta),
    };
  }

  function normalizeDynamicView(geo, raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const mode = VALID_MODES.has(src.mode) ? src.mode : "atlas";
    const edgeLens = VALID_LENSES.has(src.edgeLens) ? src.edgeLens : "all";
    const direction = VALID_DIRS.has(src.direction) ? src.direction : "both";
    const rawDepth = src.depth !== undefined && src.depth !== null && Number.isFinite(Number(src.depth))
      ? Math.round(Number(src.depth))
      : 2;
    const depth = clamp(rawDepth, 1, 4);
    const includeSiblings = src.includeSiblings !== false;
    const rawEraMode = src.eraMode || src.eraScope || "cumulative";
    const eraMode = VALID_ERA_MODES.has(rawEraMode) ? rawEraMode : "cumulative";
    const showForms = !!src.showForms;
    const dissolveErased = !!src.dissolveErased;
    const presetId = typeof src.presetId === "string" && src.presetId ? src.presetId : null;

    const bands = geo?.bands || [];
    const nodes = geo?.nodes || [];

    let panelId = typeof src.panelId === "string" && src.panelId ? src.panelId : null;
    if (panelId && geo?.standard === 4) panelId = bands.find(b => b.id === panelId)?.faction || panelId;
    if (mode === "panel") {
      if (!panelId || (bands.length && !bands.some((b) => b.id === panelId))) {
        panelId = bands[0]?.id || null;
      }
    } else if (panelId && bands.length && !bands.some((b) => b.id === panelId)) {
      panelId = null;
    }

    let focusId = typeof src.focusId === "string" && src.focusId ? src.focusId : null;
    if (mode === "cone") {
      if (!focusId || (nodes.length && !nodes.some((n) => n.id === focusId))) {
        focusId = geo ? pickDefaultFocusId(geo) : nodes[0]?.id || null;
      }
    } else if (focusId && nodes.length && !nodes.some((n) => n.id === focusId)) {
      focusId = null;
    }

    let eraIndex =
      src.eraIndex !== undefined && src.eraIndex !== null && Number.isFinite(Number(src.eraIndex))
        ? Math.max(0, Math.round(Number(src.eraIndex)))
        : null;
    if (mode === "era") {
      const meta = geo ? resolveDynamicMeta(geo) : null;
      const maxIdx = meta && meta.eras.length ? meta.eras.length - 1 : 0;
      if (eraIndex === null && typeof src.era === "string" && meta) {
        const match = meta.eras.find((e) => e.id === src.era);
        eraIndex = match ? match.index : 0;
      }
      eraIndex = eraIndex === null ? 0 : clamp(eraIndex, 0, maxIdx);
    }

    return {
      mode,
      panelId,
      focusId,
      direction,
      depth,
      includeSiblings,
      edgeLens,
      eraIndex,
      eraMode,
      eraScope: eraMode,
      showForms,
      dissolveErased,
      presetId,
    };
  }

  function isCanonicalAtlas(dv) {
    if (!dv) return true;
    const mode = dv.mode || "atlas";
    const lens = dv.edgeLens || "all";
    return mode === "atlas" && lens === "all" && !dv.showForms && !dv.dissolveErased;
  }

  function dynamicViewKey(geoOrDv, maybeDv) {
    let geo = null;
    let raw = null;
    if (arguments.length === 1 && geoOrDv && typeof geoOrDv === "object" && !Array.isArray(geoOrDv.nodes)) {
      raw = geoOrDv;
    } else {
      geo = geoOrDv;
      raw = maybeDv;
    }
    if (!raw || typeof raw !== "object") return "";
    const dv = normalizeDynamicView(geo, raw);
    if (isCanonicalAtlas(dv)) return "";
    const parts = [dv.mode, dv.edgeLens, dv.showForms ? "F1" : "F0", dv.dissolveErased ? "D1" : "D0"];
    if (dv.mode === "panel") parts.push(dv.panelId || "");
    else if (dv.mode === "cone") parts.push(dv.focusId || "", dv.direction, dv.depth, dv.includeSiblings ? "S1" : "S0");
    else if (dv.mode === "era") parts.push(dv.eraIndex ?? 0, dv.eraMode, dv.panelId || "");
    return parts.join(":");
  }

  // ── Helper: Rebuild adjById & Capsules for Any Prepared Subgraph ──
  function rebuildAdjacency(nodes, unions, edges, capsules) {
    const adjById = new Map(
      nodes.map((n) => [
        n.id,
        { edges: [], unions: [], capsulePeers: [], partners: new Set(), parents: new Set(), children: new Set() },
      ]),
    );
    for (const cap of capsules) {
      for (const m of cap.members) {
        const adj = adjById.get(m.id);
        if (adj) adj.capsulePeers = cap.members.filter((o) => o.id !== m.id);
      }
    }
    for (const item of unions) {
      for (const pn of item.partnerNodes) {
        const a = adjById.get(pn.id);
        if (!a) continue;
        a.unions.push(item);
        for (const other of item.partnerNodes) if (other.id !== pn.id) a.partners.add(other.id);
        for (const cn of item.childNodes) a.children.add(cn.id);
      }
      for (const cn of item.childNodes) {
        const a = adjById.get(cn.id);
        if (!a) continue;
        a.unions.push(item);
        for (const pn of item.partnerNodes) a.parents.add(pn.id);
      }
    }
    for (const item of edges) {
      adjById.get(item.fromNode.id)?.edges.push(item);
      if (item.toNode.id !== item.fromNode.id) adjById.get(item.toNode.id)?.edges.push(item);
    }
    return adjById;
  }

  function buildCapsules(nodes) {
    const capsuleMap = new Map();
    for (const n of nodes) {
      if (!n.capsule || n._hidden) continue;
      if (!capsuleMap.has(n.capsule)) capsuleMap.set(n.capsule, []);
      capsuleMap.get(n.capsule).push(n);
    }
    const capsules = [];
    for (const [id, members] of capsuleMap) {
      if (members.length < 2) continue;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const m of members) {
        minX = Math.min(minX, m._rect.x);
        minY = Math.min(minY, m._rect.y);
        maxX = Math.max(maxX, m._rect.x + m._rect.w);
        maxY = Math.max(maxY, m._rect.y + m._rect.h);
      }
      capsules.push({
        id,
        members,
        x: round(minX - 6),
        y: round(minY - 6),
        w: round(maxX - minX + 12),
        h: round(maxY - minY + 12),
      });
    }
    return capsules;
  }

  // ── Canonical Full-Plate Pipeline (100% Byte-Identical Backwards Compatibility!) ──
  function prepareCanonicalAtlas(geo) {
    if (geo.standard >= 3) return preparePlate(geo);
    const houses = geo.houses || [];
    const houseById = new Map(houses.map((h) => [h.id, h]));
    const bands = geo.bands || [];
    const nodes = (geo.nodes || []).map((n) => {
      const r = cardRect(n);
      const houseObj = n.house ? houseById.get(n.house) : null;
      return { ...n, _rect: r, _houseObj: houseObj };
    });

    // Adaptive Card Fit Pass: keep lifted typography (8.6–8.8px subtitles) cleanly inside panels with >= 8px gaps
    for (const n of nodes) {
      const r = n._rect;
      const host = bands.find((b) => r.cx >= b.left - 1 && r.cx <= b.right + 1 && r.cy >= b.top - 1 && r.cy <= b.bottom + 1);
      if (host) {
        const maxHalf = Math.min(r.cx - (host.left + 3), host.right - 3 - r.cx);
        if (maxHalf > 20 && r.w > maxHalf * 2) {
          r.w = round(maxHalf * 2);
          r.x = round(r.cx - r.w / 2);
        }
      }
    }
    const MIN_CARD_GAP = 8;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i]._rect;
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j]._rect;
        if (!(a.y < b.y + b.h + 2 && a.y + a.h + 2 > b.y)) continue;
        const distX = Math.abs(b.cx - a.cx);
        const need = (a.w + b.w) / 2 + MIN_CARD_GAP;
        if (need > distX && distX > 40) {
          const excess = need - distX;
          const totalW = a.w + b.w;
          a.w = Math.max(64, round(a.w - excess * (a.w / totalW) - 0.5));
          b.w = Math.max(64, round(b.w - excess * (b.w / totalW) - 0.5));
          a.x = round(a.cx - a.w / 2);
          b.x = round(b.cx - b.w / 2);
        }
      }
    }
    const resolveUnionAt = (u, pNodes) => {
      if (Array.isArray(u.at) && u.at.length >= 2) return u.at;
      if (!pNodes.length) return [700, 470];
      let sx = 0,
        sy = 0;
      for (const pn of pNodes) {
        sx += pn._rect ? pn._rect.cx : pn.at[0];
        sy += pn._rect ? pn._rect.cy : pn.at[1];
      }
      return [round(sx / pNodes.length), round(sy / pNodes.length)];
    };
    // Check if any card's slight widening causes a union segment piercing; if so, revert that card to calibrated origW
    const rawUnions = geo.unions || [];
    const nodeByIdPre = new Map(nodes.map((n) => [n.id, n]));
    for (const u of rawUnions) {
      const rel = new Set([...(u.partners || []), ...(u.children || [])]);
      const pNodes = (u.partners || []).map((id) => nodeByIdPre.get(id)).filter(Boolean);
      const cNodes = (u.children || []).map((id) => nodeByIdPre.get(id)).filter(Boolean);
      const [ux, uy] = resolveUnionAt(u, pNodes);
      const segs = [];
      for (const pn of pNodes) segs.push([anchorOnRect(pn._rect, ux, uy), [ux, uy]]);
      if (cNodes.length) {
        const minChildTop = Math.min(...cNodes.map((cn) => cn._rect.y));
        const busY = u.busY !== undefined ? round(u.busY) : minChildTop > uy + 14 ? round(uy + (minChildTop - uy) * 0.52) : round(uy + 16);
        for (const cn of cNodes) {
          const ex = cn._rect.cx;
          const ey = cn._rect.y > busY ? round(cn._rect.y - 1.5) : round(cn._rect.y + cn._rect.h + 1.5);
          segs.push([[ux, uy], [ux, busY]], [[ux, busY], [ex, busY]], [[ex, busY], [ex, ey]]);
        }
      }
      for (const n of nodes) {
        if (rel.has(n.id)) continue;
        const r = n._rect;
        if (r.w <= r.origW) continue;
        const hit = segs.some(([a, b]) => segHitsBox(a[0], a[1], b[0], b[1], r.x, r.y, r.w, r.h, 1.5));
        if (hit) {
          r.w = r.origW;
          r.x = round(r.cx - r.w / 2);
        }
      }
    }
    // Fit card font sizes cleanly inside final card widths (preserving >= 8.6px subtitle floor whenever width fits)
    for (const n of nodes) {
      const r = n._rect;
      const maxNameW = r.w - (r.hasBadge ? 20 : 12);
      const nameWt = n.major ? 1.04 : 1.01;
      while (r.nameSize > 8.6 && estWidth(r.displayName, r.nameSize, nameWt) > maxNameW) {
        r.nameSize = round(r.nameSize - 0.25);
      }
      if (r.sub) {
        const maxSubW = r.w - 9;
        while (r.subSize > 8.6 && estWidth(r.sub, r.subSize, 0.94) > maxSubW) {
          r.subSize = round(r.subSize - 0.1);
        }
        while (r.subSize > 8.0 && estWidth(r.sub, r.subSize, 0.94) > maxSubW) {
          r.subSize = round(r.subSize - 0.15);
        }
      }
    }

    const nodeById = new Map(nodes.map((n) => [n.id, n]));
    const diagramStops = new Set(nodes.map((n) => n.name));
    const capsules = buildCapsules(nodes);

    const unions = (geo.unions || []).map((u, idx) => {
      const partnerNodes = (u.partners || []).map((pid) => nodeById.get(pid)).filter(Boolean);
      const childNodes = (u.children || []).map((cid) => nodeById.get(cid)).filter(Boolean);
      const uAt = resolveUnionAt(u, partnerNodes);
      const [ux, uy] = uAt;
      const partnerSegs = partnerNodes.map((pn) => {
        if (u.bridge) {
          // Approach the inner half of each card, clear of the centred descent arrow.
          const r = pn._rect;
          const x = round(r.cx + Math.sign(ux - r.cx) * r.w / 4);
          const y = round(uy < r.cy ? r.y - 1.5 : r.y + r.h + 1.5);
          return { node: pn, pts: [[x, y], [x, uy], [ux, uy]], d: `M${x} ${y}V${uy}H${ux}` };
        }
        const p0 = anchorOnRect(pn._rect, ux, uy);
        return { node: pn, pts: [p0, [ux, uy]], d: `M${p0[0]} ${p0[1]}L${round(ux)} ${round(uy)}` };
      });
      let childDropD = "";
      const childSegs = [];
      if (childNodes.length) {
        const minChildTop = Math.min(...childNodes.map((cn) => cn._rect.y));
        const busY =
          u.busY !== undefined
            ? round(u.busY)
            : minChildTop > uy + 14
              ? round(uy + (minChildTop - uy) * 0.52)
              : round(uy + 16);
        const xs = childNodes.map((cn) => cn._rect.cx);
        const minX = Math.min(ux, ...xs);
        const maxX = Math.max(ux, ...xs);
        childDropD += `M${round(ux)} ${round(uy)}V${busY}`;
        if (maxX - minX > 1) childDropD += `M${round(minX)} ${busY}H${round(maxX)}`;
        for (const cn of childNodes) {
          const ex = cn._rect.cx;
          const ey = cn._rect.y > busY ? round(cn._rect.y - 1.5) : round(cn._rect.y + cn._rect.h + 1.5);
          childDropD += `M${round(ex)} ${busY}V${ey}`;
          childSegs.push({
            node: cn,
            pts: [[ux, uy], [ux, busY], [ex, busY], [ex, ey]],
            end: [ex, ey],
            down: cn._rect.y > busY,
          });
        }
      }
      return { ...u, at: uAt, _idx: idx, partnerNodes, childNodes, partnerSegs, childDropD, childSegs };
    });

    const edges = (geo.edges || [])
      .map((e, idx) => {
        const fromNode = nodeById.get(e.from);
        const toNode = nodeById.get(e.to);
        if (!fromNode || !toNode) return null;
        const geom = computeEdgePath(fromNode, toNode, e);
        const overlay = isOverlayEdge(e);
        return { ...e, _idx: idx, _overlay: overlay, fromNode, toNode, ...geom };
      })
      .filter(Boolean);

    const adjById = rebuildAdjacency(nodes, unions, edges, capsules);

    const headerRects = bands.map((b) => ({
      id: b.id,
      x: b.left + 2,
      y: b.top - 1,
      w: b.right - b.left - 4,
      h: 27,
      bandTop: b.top,
      bandBot: b.bottom,
    }));
    const cartoucheBox = geo.cartouche
      ? { x: geo.cartouche[0] - 250, y: geo.cartouche[1] - 24, w: 500, h: 48 }
      : null;

    runCorridorRouter(nodes, unions, edges, {
      headerRects,
      cartoucheBox,
      bounds: [16, 18, 1384, 922],
      laneSep: 6,
      repairPiercings: false,
    });

    const hasOverlays = edges.some((e) => e._overlay) || capsules.length > 0;

    const annotations = (geo.annotations || []).map((a) => {
      const width = a.width ?? 190;
      const lines = wrapText(a.text, width - 16, 8.2);
      const h = (a.title ? 16 : 6) + lines.length * 10.5 + 8;
      return { ...a, width, h, lines };
    });

    return {
      cartouche: geo.cartouche || null,
      houses,
      houseById,
      bands,
      capsules,
      nodes,
      nodeById,
      unions,
      edges,
      hasOverlays,
      annotations,
      diagramStops,
      adjById,
      _dynamic: null,
      axisRuler: null,
      eraRail: null,
      portals: [],
      activeEras: null,
      roadGeoms: [],
      laneGeoms: [],
      lineGeoms: [],
      peaks: [],
      trees: [],
    };
  }

  // ── Lens Filtering & Dissolve-Erased Post-Processors ──
  function applyEdgeLens(geom, dv) {
    if (!dv.edgeLens || dv.edgeLens === "all") return;
    const lensSpec = EDGE_LENS_META[dv.edgeLens];
    if (!lensSpec) return;

    geom.edges = geom.edges.filter((e) => edgeMatchesLens(e, dv.edgeLens));
    geom.unions = geom.unions.filter((u) => unionMatchesLens(u, dv.edgeLens));
    if (!lensSpec.capsules) geom.capsules = [];
    geom.adjById = rebuildAdjacency(geom.nodes, geom.unions, geom.edges, geom.capsules);

    const activeIds = new Set();
    for (const e of geom.edges) {
      activeIds.add(e.from);
      activeIds.add(e.to);
    }
    for (const u of geom.unions) {
      for (const pn of u.partnerNodes) activeIds.add(pn.id);
      for (const cn of u.childNodes) activeIds.add(cn.id);
    }
    for (const cap of geom.capsules) {
      for (const m of cap.members) activeIds.add(m.id);
    }
    const dimAlpha = dv.edgeLens === "ontological" ? 0.22 : 0.24;
    for (const n of geom.nodes) {
      if (!activeIds.has(n.id) && !n._isFocus) {
        n._opacity = Math.min(n._opacity ?? 1, dimAlpha);
        n._lensDimmed = true;
      }
    }
    geom.hasOverlays = geom.edges.some((e) => e._overlay) || geom.capsules.length > 0;
  }

  function applyDissolveErased(geom) {
    const erasedIds = new Set(geom.nodes.filter((n) => n.status === "erased").map((n) => n.id));
    if (!erasedIds.size) return;
    for (const n of geom.nodes) {
      if (erasedIds.has(n.id)) {
        n._dissolved = true;
        n._opacity = Math.min(n._opacity ?? 1, 0.12);
      }
    }
    for (const e of geom.edges) {
      if (erasedIds.has(e.from) || erasedIds.has(e.to)) {
        e._dissolved = true;
        e._opacity = Math.min(e._opacity ?? 1, 0.08);
      }
    }
    for (const u of geom.unions) {
      const pErased = u.partnerNodes.some((pn) => erasedIds.has(pn.id));
      const allCErased = u.childNodes.length > 0 && u.childNodes.every((cn) => erasedIds.has(cn.id));
      if (pErased || allCErased) {
        u._dissolved = true;
        u._opacity = Math.min(u._opacity ?? 1, 0.08);
      }
    }
    geom.capsules = geom.capsules.filter((cap) => !cap.members.every((m) => erasedIds.has(m.id)));
  }

  // ── Helper: Safe Union Geometry Builder for Dynamic Layouts (panel & cone) ──
  function buildDynamicUnion(u, idx, nodeById, allNodes, usedBusYs, laneSep = 7, opts = {}) {
    const partnerNodes = u.partners.map((pid) => nodeById.get(pid)).filter(Boolean);
    const childNodes = (u.children || []).map((cid) => nodeById.get(cid)).filter(Boolean);
    if (!partnerNodes.length) return null;

    const rel = new Set([...partnerNodes.map((p) => p.id), ...childNodes.map((c) => c.id)]);
    const minXBound = opts.minX ?? 24;
    const maxXBound = opts.maxX ?? 1376;
    const minYBound = opts.minY ?? 76;
    const maxYBound = opts.maxY ?? 904;

    const gutterXs = [];
    for (const n of allNodes) {
      if (n._hidden) continue;
      gutterXs.push(round(n._rect.x - 11), round(n._rect.x + n._rect.w + 11));
    }
    const uniqueGutters = [...new Set([minXBound + 6, maxXBound - 6, ...gutterXs])]
      .filter((x) => x > minXBound && x < maxXBound)
      .sort((a, b) => a - b);

    const ptHitsAnyCard = (tx, ty, pad = 9) =>
      allNodes.some((n) => !n._hidden && tx >= n._rect.x - pad && tx <= n._rect.x + n._rect.w + pad && ty >= n._rect.y - pad && ty <= n._rect.y + n._rect.h + pad);

    const buildPartnerSegsFor = (tx, ty) =>
      partnerNodes.map((pn) => {
        const p0 = anchorOnRect(pn._rect, tx, ty);
        const directPts = [p0, [tx, ty]];
        if (polyHitsCards(directPts, allNodes, rel, 1.5) === 0) {
          return { node: pn, pts: directPts, d: `M${p0[0]} ${p0[1]}L${round(tx)} ${round(ty)}` };
        }
        // Orthogonal L-route clear of intermediate cards (e.g. drop out of partner vertically to ty, then horizontal to tx)
        const r = pn._rect;
        const pVert = ty >= r.cy ? [r.cx, round(r.y + r.h + 1.5)] : [r.cx, round(r.y - 1.5)];
        const lPts = [pVert, [r.cx, ty], [tx, ty]];
        if (polyHitsCards(lPts, allNodes, rel, 1.5) === 0) {
          const g = buildRoundedPolyline(lPts, 6);
          return { node: pn, pts: g.pts, d: g.d };
        }
        // Try stepping out slightly above/below partner row first
        const midYs = [round(r.y + r.h + 11), round(r.y - 11), round(r.y + r.h + 18), round(r.y - 18)];
        for (const my of midYs) {
          if (my < minYBound - 6 || my > maxYBound + 6) continue;
          const stepPts = [anchorOnRect(r, r.cx, my), [r.cx, my], [tx, my], [tx, ty]];
          if (polyHitsCards(stepPts, allNodes, rel, 1.5) === 0) {
            const g = buildRoundedPolyline(stepPts, 6);
            return { node: pn, pts: g.pts, d: g.d };
          }
        }
        // Try clear vertical gutter detour for cross-layer partner unions (e.g. time-traveling couples in Dark!)
        let bestGutterPts = null;
        let bestGutterLen = Infinity;
        for (const my of midYs) {
          if (my < minYBound - 6 || my > maxYBound + 6) continue;
          const pOut = anchorOnRect(r, r.cx, my);
          for (const gx of uniqueGutters) {
            const gPts = [pOut, [r.cx, my], [gx, my], [gx, ty], [tx, ty]];
            if (polyHitsCards(gPts, allNodes, rel, 1.5) === 0) {
              let len = 0;
              for (let k = 1; k < gPts.length; k++) len += Math.hypot(gPts[k][0] - gPts[k - 1][0], gPts[k][1] - gPts[k - 1][1]);
              if (len < bestGutterLen) {
                bestGutterLen = len;
                bestGutterPts = gPts;
              }
            }
          }
        }
        if (bestGutterPts) {
          const g = buildRoundedPolyline(bestGutterPts, 6);
          return { node: pn, pts: g.pts, d: g.d };
        }
        return { node: pn, pts: directPts, d: `M${p0[0]} ${p0[1]}L${round(tx)} ${round(ty)}` };
      });

    const evalUnionPos = (tx, ty) => {
      const segs = buildPartnerSegsFor(tx, ty);
      let hits = ptHitsAnyCard(tx, ty, 8) ? 2 : 0;
      for (const s of segs) hits += polyHitsCards(s.pts, allNodes, rel, 1.5) * 10;
      return { hits, segs };
    };

    const candPos = [];
    if (partnerNodes.length >= 2) {
      const sortedP = [...partnerNodes].sort((a, b) => a._rect.cx - b._rect.cx);
      const leftP = sortedP[0]._rect;
      const rightP = sortedP[sortedP.length - 1]._rect;
      const midX = Math.abs(leftP.cy - rightP.cy) <= 40 && rightP.x > leftP.x + leftP.w + 4
        ? round((leftP.x + leftP.w + rightP.x) / 2)
        : round(partnerNodes.reduce((s, p) => s + p._rect.cx, 0) / partnerNodes.length);
      const midY = round(partnerNodes.reduce((s, p) => s + p._rect.cy, 0) / partnerNodes.length);
      const maxPBot = Math.max(...partnerNodes.map((p) => p._rect.y + p._rect.h));
      const minPTop = Math.min(...partnerNodes.map((p) => p._rect.y));
      candPos.push([midX, midY]);
      if (u._projAt) candPos.push([round(u._projAt[0]), round(u._projAt[1])]);
      candPos.push(
        [midX, round(maxPBot + 13)],
        [midX, round(minPTop - 13)],
        [midX, round(maxPBot + 22)],
        [midX, round(minPTop - 22)],
        [round(leftP.cx), round(maxPBot + 14)],
        [round(rightP.cx), round(maxPBot + 14)],
      );
    } else if (u._projAt) {
      candPos.push([round(u._projAt[0]), round(u._projAt[1])]);
      candPos.push([round(partnerNodes[0]._rect.cx), round(partnerNodes[0]._rect.y + partnerNodes[0]._rect.h + 14)]);
    } else {
      candPos.push([round(partnerNodes[0]._rect.cx), round(partnerNodes[0]._rect.y + partnerNodes[0]._rect.h + 14)]);
    }

    let ux = candPos[0][0], uy = candPos[0][1];
    let bestEval = evalUnionPos(ux, uy);
    if (bestEval.hits > 0) {
      for (let ci = 1; ci < candPos.length; ci++) {
        const [cx, cy] = candPos[ci];
        if (cy < minYBound - 6 || cy > maxYBound + 6) continue;
        const ev = evalUnionPos(cx, cy);
        if (ev.hits < bestEval.hits) {
          ux = cx;
          uy = cy;
          bestEval = ev;
          if (ev.hits === 0) break;
        }
      }
    }
    const partnerSegs = bestEval.segs;

    let childDropD = "";
    const childSegs = [];
    if (childNodes.length) {
      const minChildTop = Math.min(...childNodes.map((cn) => cn._rect.y));
      const maxPBot = Math.max(...partnerNodes.map((pn) => pn._rect.y + pn._rect.h));
      const baseBusY =
        minChildTop > Math.max(uy, maxPBot) + 12
          ? round(Math.max(uy + 10, maxPBot + (minChildTop - maxPBot) * 0.48))
          : round(uy + 16);

      const xs = childNodes.map((cn) => cn._rect.cx);
      const minX = Math.min(ux, ...xs);
      const maxX = Math.max(ux, ...xs);

      const stemAndBusHits = (by) => {
        let hits = 0;
        for (const n of allNodes) {
          if (n._hidden || rel.has(n.id)) continue;
          const r = n._rect;
          if (segHitsBox(ux, uy, ux, by, r.x, r.y, r.w, r.h, 1.5)) hits += 2;
          if (maxX - minX > 1 && segHitsBox(minX, by, maxX, by, r.x, r.y, r.w, r.h, 1.5)) hits += 2;
          for (const cn of childNodes) {
            const ex = cn._rect.cx;
            const ey = cn._rect.y > by ? round(cn._rect.y - 1.5) : round(cn._rect.y + cn._rect.h + 1.5);
            if (segHitsBox(ex, by, ex, ey, r.x, r.y, r.w, r.h, 1.5)) hits += 1;
          }
        }
        return hits;
      };
      const busConflicts = (by) =>
        usedBusYs.some((o) => Math.abs(o.y - by) < laneSep - 0.5 && Math.min(maxX, o.x1) > Math.max(minX, o.x0) + 4);

      let busY = baseBusY;
      let bestBusScore = stemAndBusHits(busY) * 100 + (busConflicts(busY) ? 20 : 0);
      if (bestBusScore > 0) {
        const offsets = [
          -laneSep, laneSep, -laneSep * 2, laneSep * 2, -laneSep * 3, laneSep * 3,
          10, -10, 18, -18, 26, -26, 36, -36, 48, -48,
        ];
        for (const dy of offsets) {
          const cand = round(baseBusY + dy);
          if (cand < minYBound || cand > maxYBound) continue;
          const sc = stemAndBusHits(cand) * 100 + (busConflicts(cand) ? 20 : 0) + Math.abs(dy) * 0.05;
          if (sc < bestBusScore) {
            bestBusScore = sc;
            busY = cand;
            if (sc < 1) break;
          }
        }
      }
      usedBusYs.push({ y: busY, x0: minX, x1: maxX });

      const directDrops = [];
      for (const cn of childNodes) {
        const ex = cn._rect.cx;
        const ey = cn._rect.y > busY ? round(cn._rect.y - 1.5) : round(cn._rect.y + cn._rect.h + 1.5);
        const directPts = [[ux, uy], [ux, busY], [ex, busY], [ex, ey]];
        if (polyHitsCards(directPts, allNodes, rel, 1.5) === 0) {
          directDrops.push({ cn, ex, ey, pts: directPts, down: cn._rect.y > busY });
        } else {
          // Route this child individually around obstacles via clear vertical gutter + child entry corridor
          const entryY = cn._rect.y > busY ? round(cn._rect.y - 10) : round(cn._rect.y + cn._rect.h + 10);
          let bestPts = null;
          let bestLen = Infinity;
          const tryCand = (cpts) => {
            if (polyHitsCards(cpts, allNodes, rel, 3.2) > 0) return;
            const g = buildRoundedPolyline(cpts, 6);
            if (polyHitsCards(g.pts, allNodes, rel, 1.5) > 0) return;
            let l = 0;
            for (let k = 1; k < g.pts.length; k++) l += Math.hypot(g.pts[k][0] - g.pts[k - 1][0], g.pts[k][1] - g.pts[k - 1][1]);
            if (l < bestLen) {
              bestLen = l;
              bestPts = g;
            }
          };
          const candBusYs = [busY, round(maxPBot + 14), round(minChildTop - 16)].filter((y) => y >= minYBound && y <= maxYBound);
          for (const cy of candBusYs) {
            for (const gx of uniqueGutters) {
              tryCand([[ux, uy], [ux, cy], [gx, cy], [gx, entryY], [ex, entryY], [ex, ey]]);
            }
          }
          for (const gx of uniqueGutters) {
            tryCand([[ux, uy], [gx, uy], [gx, entryY], [ex, entryY], [ex, ey]]);
          }
          if (bestPts) {
            childDropD += bestPts.d;
            childSegs.push({ node: cn, pts: bestPts.pts, end: [ex, ey], down: cn._rect.y > busY });
          } else {
            directDrops.push({ cn, ex, ey, pts: directPts, down: cn._rect.y > busY });
          }
        }
      }

      if (directDrops.length) {
        const dxs = directDrops.map((d) => d.ex);
        const dMinX = Math.min(ux, ...dxs);
        const dMaxX = Math.max(ux, ...dxs);
        childDropD += `M${round(ux)} ${round(uy)}V${busY}`;
        if (dMaxX - dMinX > 1) childDropD += `M${round(dMinX)} ${busY}H${round(dMaxX)}`;
        for (const d of directDrops) {
          childDropD += `M${round(d.ex)} ${busY}V${d.ey}`;
          childSegs.push({ node: d.cn, pts: d.pts, end: [d.ex, d.ey], down: d.down });
        }
      }
    }

    return {
      ...u,
      _idx: idx,
      at: [ux, uy],
      partnerNodes,
      childNodes,
      partnerSegs,
      childDropD,
      childSegs,
    };
  }

  // ── Mode "panel": Bounded Anisotropic Subgraph Expansion + 2-Pass Collision Guard + External Portal Pills ──
  function preparePanelMode(geo, dv, meta) {
    const rawBands = geo.bands || [];
    const targetBand = rawBands.find((b) => b.id === dv.panelId) || rawBands[0];
    if (!targetBand) {
      const g = prepareCanonicalAtlas(geo);
      g._dynamic = { ...dv, isCanonical: false, availableLenses: meta.lenses.map((l) => l.id), eras: meta.eras, subtitleOverride: "Panel View" };
      return g;
    }

    const houses = geo.houses || [];
    const houseById = new Map(houses.map((h) => [h.id, h]));
    const bandById = new Map(rawBands.map((b) => [b.id, b]));
    const rawNodeById = new Map((geo.nodes || []).map((n) => [n.id, n]));

    const inBandRaw = (geo.nodes || []).filter((n) => meta.hostBandById.get(n.id) === targetBand.id);
    const inBandIds = new Set(inBandRaw.map((n) => n.id));
    if (geo.standard === 4) return selectRelations(geo, dv, meta, inBandIds, targetBand.label);

    // Discover all cross-band links (both cross-band edges and cross-band unions) -> External Portal descriptors
    const rawPortals = [];
    const portalKeySet = new Set();
    const classifySide = (extNode) => {
      if (extNode.at[0] < targetBand.left - 1) return "left";
      if (extNode.at[0] > targetBand.right + 1) return "right";
      if (extNode.at[1] < targetBand.top - 1) return "top";
      return "bottom";
    };
    const pushPortal = (fromNodeId, extNode, kind, direction, label, certainty) => {
      if (!extNode || !inBandIds.has(fromNodeId)) return;
      const pk = `${fromNodeId}::${extNode.id}::${kind}`;
      if (portalKeySet.has(pk)) return;
      portalKeySet.add(pk);
      const extBandId = meta.hostBandById.get(extNode.id);
      const extBand = extBandId ? bandById.get(extBandId) : null;
      rawPortals.push({
        fromNodeId,
        targetNode: extNode,
        targetBand: extBand,
        kind: EDGE_META[kind] ? kind : kind === "breeding" ? "eugenics" : kind === "secret" ? "secret-parent" : kind === "crossworld" ? "world-split" : "marriage",
        rawKind: kind,
        direction,
        label: label || "",
        certainty: certainty || "canonical",
        side: classifySide(extNode),
      });
    };

    for (const e of geo.edges || []) {
      if (!edgeMatchesLens(e, dv.edgeLens)) continue;
      const fIn = inBandIds.has(e.from);
      const tIn = inBandIds.has(e.to);
      if (fIn && !tIn) {
        pushPortal(e.from, rawNodeById.get(e.to), e.kind, "out", e.label, e.certainty);
      } else if (!fIn && tIn) {
        pushPortal(e.to, rawNodeById.get(e.from), e.kind, "in", e.label, e.certainty);
      }
    }
    for (const u of geo.unions || []) {
      if (!unionMatchesLens(u, dv.edgeLens)) continue;
      const inP = (u.partners || []).filter((id) => inBandIds.has(id));
      const outP = (u.partners || []).filter((id) => !inBandIds.has(id));
      const inC = (u.children || []).filter((id) => inBandIds.has(id));
      const outC = (u.children || []).filter((id) => !inBandIds.has(id));
      if (inP.length && outP.length) {
        for (const op of outP) pushPortal(inP[0], rawNodeById.get(op), u.kind, "union", u.label, u.certainty);
      }
      if (inP.length && outC.length) {
        for (const oc of outC) pushPortal(inP[0], rawNodeById.get(oc), "parent", "out", u.label, u.certainty);
      }
      if (!inP.length && inC.length && outP.length) {
        for (const op of outP) pushPortal(inC[0], rawNodeById.get(op), "parent", "in", u.label, u.certainty);
      }
    }

    const hasSide = {
      left: rawPortals.some((p) => p.side === "left"),
      right: rawPortals.some((p) => p.side === "right"),
      top: rawPortals.some((p) => p.side === "top"),
      bottom: rawPortals.some((p) => p.side === "bottom"),
    };

    const frameLeft = 24, frameTop = 68, frameRight = 1376, frameBottom = 912;
    const padLeft = hasSide.left ? 186 : 36;
    const padRight = hasSide.right ? 186 : 36;
    const padTop = hasSide.top ? 68 : 42;
    const padBottom = hasSide.bottom ? 54 : 24;
    const vLeft = frameLeft + padLeft;
    const vRight = frameRight - padRight;
    const vTop = frameTop + padTop;
    const vBottom = frameBottom - padBottom;
    const innerW = Math.max(240, vRight - vLeft);
    const innerH = Math.max(180, vBottom - vTop);

    // Bounded Anisotropic Viewport Projection
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const n of inBandRaw) {
      if (n.at[0] < minX) minX = n.at[0];
      if (n.at[0] > maxX) maxX = n.at[0];
      if (n.at[1] < minY) minY = n.at[1];
      if (n.at[1] > maxY) maxY = n.at[1];
    }
    if (!inBandRaw.length) {
      minX = 0; maxX = 100; minY = 0; maxY = 100;
    }
    const rawSpanX = maxX - minX;
    const rawSpanY = maxY - minY;
    const spanX = Math.max(120, rawSpanX);
    const spanY = Math.max(80, rawSpanY);
    const usableW = Math.max(120, innerW - 180);
    const usableH = Math.max(80, innerH - 96);
    const fitSx = usableW / spanX;
    const fitSy = usableH / spanY;

    let sx = rawSpanX < 60 ? 1.0 : clamp(fitSx, Math.min(0.82, fitSx), 3.0);
    let sy = rawSpanY < 50 ? 1.0 : clamp(fitSy, Math.min(0.82, fitSy), 2.6);
    if (rawSpanX >= 60 && rawSpanY >= 50) {
      if (sx > sy * 2.35) sx = Math.max(Math.min(1.0, fitSx), sy * 2.35);
      if (sy > sx * 2.15) sy = Math.max(Math.min(1.0, fitSy), sx * 2.15);
    }

    const projW = rawSpanX * sx;
    const projH = rawSpanY * sy;
    const ox = vLeft + (innerW - projW) / 2;
    const oy = vTop + (innerH - projH) / 2;
    const projectPt = (x, y) => [round(ox + (x - minX) * sx), round(oy + (y - minY) * sy)];

    // Card scale (1.08–1.38x; scaled gently for dense wide panels so nothing collides)
    let cardScale = clamp(Math.sqrt(sx * sy), 1.08, 1.38);
    if (inBandRaw.length > 24 && sx < 1.08) cardScale = clamp(Math.min(cardScale, sx * 1.12), 0.96, 1.16);
    if (dv.showForms && inBandRaw.length > 20) cardScale = Math.min(cardScale, 1.14);

    const maxFormRows = dv.showForms && inBandRaw.length > 24 ? 1 : 2;

    const nodes = inBandRaw.map((n) => {
      const pAt = projectPt(n.at[0], n.at[1]);
      const cloneN = { ...n, at: pAt };
      const built = cardRectDynamic(cloneN, { scale: cardScale, showForms: dv.showForms, maxFormRows });
      const houseObj = n.house ? houseById.get(n.house) : null;
      return {
        ...cloneN,
        _rect: built.rect,
        _houseObj: houseObj,
        _formPills: built.formPills,
        _formTrayY: built.formTrayY,
        _formItems: built.formItems,
        _formCount: built.formCount,
      };
    });

    const clampCardToViewport = (n) => {
      const r = n._rect;
      const halfW = r.w / 2, halfH = r.h / 2;
      r.cx = round(clamp(r.cx, vLeft + halfW + 4, vRight - halfW - 4));
      r.cy = round(clamp(r.cy, vTop + halfH + 2, vBottom - halfH - 4));
      r.x = round(r.cx - halfW);
      r.y = round(r.cy - halfH);
      n.at = [r.cx, r.cy];
    };
    for (const n of nodes) clampCardToViewport(n);

    // 2-Pass Symmetric Collision Guard (H + V) ensuring strict 0 overlaps across all 54 bands (even with showForms: true!)
    const MIN_GAP_X = 12;
    const MIN_GAP_Y = 10;
    const syncNodeForms = (n, formRowsLimit = maxFormRows) => {
      fitCardTypography(n._rect, n, 7.8, 7.2);
      if (dv.showForms && n._formItems?.length) {
        const tray = layoutFormPillsInCard(n._rect, n._formItems, { maxRows: formRowsLimit });
        n._formPills = tray.pills;
        n._formTrayY = tray.pills.length ? tray.trayY : 0;
        const newH = round(n._rect.bodyH + tray.trayH);
        if (newH !== n._rect.h) {
          n._rect.h = newH;
          n._rect.y = round(n._rect.cy - newH / 2);
          const tray2 = layoutFormPillsInCard(n._rect, n._formItems, { maxRows: formRowsLimit });
          n._formPills = tray2.pills;
          n._formTrayY = tray2.pills.length ? tray2.trayY : 0;
          fitCardTypography(n._rect, n, 7.8, 7.2);
        }
      }
    };

    for (let sweep = 0; sweep < 4; sweep++) {
      // Horizontal sweep
      const byX = [...nodes].sort((a, b) => a._rect.cx - b._rect.cx || a._rect.cy - b._rect.cy);
      for (let i = 0; i < byX.length; i++) {
        const na = byX[i], a = na._rect;
        for (let j = i + 1; j < byX.length; j++) {
          const nb = byX[j], b = nb._rect;
          if (!(a.y < b.y + b.h + MIN_GAP_Y && a.y + a.h + MIN_GAP_Y > b.y)) continue;
          const distX = b.cx - a.cx;
          const needX = (a.w + b.w) / 2 + MIN_GAP_X;
          if (distX < needX) {
            let excess = needX - distX;
            // First: shrink widened widths down to minimum legible width
            const minWA = Math.max(66, round(a.origW * 0.94));
            const minWB = Math.max(66, round(b.origW * 0.94));
            const availShrink = Math.max(0, a.w - minWA) + Math.max(0, b.w - minWB);
            if (availShrink > 0) {
              const take = Math.min(excess, availShrink);
              const sa = Math.min(Math.max(0, a.w - minWA), take * (Math.max(0, a.w - minWA) / availShrink));
              const sb = Math.min(Math.max(0, b.w - minWB), take - sa);
              a.w = round(a.w - sa);
              b.w = round(b.w - sb);
              a.x = round(a.cx - a.w / 2);
              b.x = round(b.cx - b.w / 2);
              excess -= (sa + sb);
            }
            if (excess > 0.2) {
              const push = excess / 2 + 0.5;
              a.cx = round(a.cx - push);
              b.cx = round(b.cx + push);
              clampCardToViewport(na);
              clampCardToViewport(nb);
            }
          }
        }
      }

      // Vertical sweep (handles showForms expanded heights and tightly stacked rows)
      const byY = [...nodes].sort((a, b) => a._rect.cy - b._rect.cy || a._rect.cx - b._rect.cx);
      for (let i = 0; i < byY.length; i++) {
        const na = byY[i], a = na._rect;
        for (let j = i + 1; j < byY.length; j++) {
          const nb = byY[j], b = nb._rect;
          if (!(a.x < b.x + b.w + 6 && a.x + a.w + 6 > b.x)) continue;
          const distY = b.cy - a.cy;
          const needY = (a.h + b.h) / 2 + MIN_GAP_Y;
          if (distY < needY) {
            // If colliding vertically on sweep >= 2 and showForms added 2 rows, compact tray to 1 row first
            if (sweep >= 2 && dv.showForms) {
              if (na._formPills?.length) syncNodeForms(na, 1);
              if (nb._formPills?.length) syncNodeForms(nb, 1);
            }
            const curNeedY = (a.h + b.h) / 2 + MIN_GAP_Y;
            const curDistY = b.cy - a.cy;
            if (curDistY < curNeedY) {
              const push = (curNeedY - curDistY) / 2 + 0.5;
              a.cy = round(a.cy - push);
              b.cy = round(b.cy + push);
              clampCardToViewport(na);
              clampCardToViewport(nb);
            }
          }
        }
      }
    }

    for (const n of nodes) {
      clampCardToViewport(n);
      syncNodeForms(n);
    }

    const nodeById = new Map(nodes.map((n) => [n.id, n]));
    const diagramStops = new Set(nodes.map((n) => n.name));
    const capsules = EDGE_LENS_META[dv.edgeLens]?.capsules ? buildCapsules(nodes) : [];

    // Internal Unions
    const usedBusYs = [];
    const laneSep = round(6 * clamp(cardScale, 1, 1.35));
    const unions = [];
    for (let ui = 0; ui < (geo.unions || []).length; ui++) {
      const u = geo.unions[ui];
      if (!unionMatchesLens(u, dv.edgeLens)) continue;
      const inP = (u.partners || []).filter((id) => inBandIds.has(id));
      const inC = (u.children || []).filter((id) => inBandIds.has(id));
      if (!inP.length) continue;
      if (inP.length < 2 && !inC.length) continue; // purely external partner link handled by portal
      const rawAt =
        Array.isArray(u.at) && u.at.length >= 2
          ? u.at
          : (() => {
              const pts = (u.partners || []).map((id) => rawNodeById.get(id)?.at).filter(Boolean);
              if (!pts.length) return [700, 470];
              return [
                round(pts.reduce((s, p) => s + p[0], 0) / pts.length),
                round(pts.reduce((s, p) => s + p[1], 0) / pts.length),
              ];
            })();
      const built = buildDynamicUnion(
        { ...u, at: rawAt, partners: inP, children: inC, _projAt: projectPt(rawAt[0], rawAt[1]) },
        ui,
        nodeById,
        nodes,
        usedBusYs,
        laneSep,
        { minX: vLeft - 10, maxX: vRight + 10, minY: vTop - 6, maxY: vBottom + 6 },
      );
      if (built) unions.push(built);
    }

    // Internal Edges
    const scaleSqrt = Math.sqrt(sx * sy);
    const edges = [];
    for (let ei = 0; ei < (geo.edges || []).length; ei++) {
      const e = geo.edges[ei];
      if (!edgeMatchesLens(e, dv.edgeLens)) continue;
      if (!inBandIds.has(e.from) || !inBandIds.has(e.to)) continue;
      const fromNode = nodeById.get(e.from);
      const toNode = nodeById.get(e.to);
      if (!fromNode || !toNode) continue;
      const projEdge = {
        ...e,
        via: e.via ? e.via.map((p) => projectPt(p[0], p[1])) : undefined,
        curve: e.curve !== undefined ? round(e.curve * scaleSqrt) : undefined,
      };
      const eg = computeEdgePath(fromNode, toNode, projEdge);
      edges.push({ ...projEdge, _idx: ei, _overlay: isOverlayEdge(e), fromNode, toNode, ...eg });
    }

    // Expanded full-plate single band backdrop
    const expandedBand = {
      ...targetBand,
      left: frameLeft,
      top: frameTop,
      right: frameRight,
      bottom: frameBottom,
    };
    const panelHdr = {
      id: expandedBand.id,
      x: expandedBand.left + 2,
      y: expandedBand.top - 1,
      w: expandedBand.right - expandedBand.left - 4,
      h: 27,
      bandTop: expandedBand.top,
      bandBot: expandedBand.bottom,
    };

    runCorridorRouter(nodes, unions, edges, {
      headerRects: [panelHdr],
      cartoucheBox: null,
      bounds: [vLeft - 12, vTop - 8, vRight + 12, vBottom + 6],
      laneSep,
      repairPiercings: true,
    });

    // Place Clickable External Portal Pills along margins with strict non-overlap
    const portals = placePanelPortals(rawPortals, nodeById, nodes, {
      frameLeft,
      frameTop,
      frameRight,
      frameBottom,
    });

    const adjById = rebuildAdjacency(nodes, unions, edges, capsules);

    // Filter annotations inside targetBand
    const annotations = (geo.annotations || [])
      .filter((a) => a.at && a.at[0] >= targetBand.left && a.at[0] <= targetBand.right && a.at[1] >= targetBand.top && a.at[1] <= targetBand.bottom)
      .map((a) => {
        const width = a.width ?? 190;
        const lines = wrapText(a.text, width - 16, 8.2);
        const h = (a.title ? 16 : 6) + lines.length * 10.5 + 8;
        const pAt = projectPt(a.at[0], a.at[1]);
        const ax = round(clamp(pAt[0], vLeft, vRight - width));
        const ay = round(clamp(pAt[1], vTop, vBottom - h));
        return { ...a, at: [ax, ay], width, h, lines };
      });

    const activeHouseIds = new Set(nodes.map((n) => n.house).filter(Boolean));
    const filteredHouses = houses.filter((h) => activeHouseIds.has(h.id));

    const geom = {
      cartouche: geo.cartouche || null,
      houses: filteredHouses.length ? filteredHouses : houses,
      houseById,
      bands: [expandedBand],
      capsules,
      nodes,
      nodeById,
      unions,
      edges,
      hasOverlays: edges.some((e) => e._overlay) || capsules.length > 0,
      annotations,
      diagramStops,
      adjById,
      _dynamic: {
        ...dv,
        isCanonical: false,
        availableLenses: meta.lenses.map((l) => l.id),
        eras: meta.eras,
        subtitleOverride: `Panel · ${shortenBandLabel(targetBand.label, 280, 8.2)}`,
      },
      axisRuler: null,
      eraRail: null,
      portals,
      activeEras: meta.eras,
      roadGeoms: [],
      laneGeoms: [],
      lineGeoms: [],
      peaks: [],
      trees: [],
    };

    if (dv.edgeLens !== "all") {
      // Dim isolated nodes inside panel when lens is narrowed
      const activeIds = new Set();
      for (const e of geom.edges) { activeIds.add(e.from); activeIds.add(e.to); }
      for (const u of geom.unions) {
        for (const pn of u.partnerNodes) activeIds.add(pn.id);
        for (const cn of u.childNodes) activeIds.add(cn.id);
      }
      for (const p of geom.portals) activeIds.add(p.fromNodeId);
      const dimAlpha = dv.edgeLens === "ontological" ? 0.22 : 0.24;
      for (const n of geom.nodes) {
        if (!activeIds.has(n.id)) {
          n._opacity = dimAlpha;
          n._lensDimmed = true;
        }
      }
    }
    if (dv.dissolveErased) applyDissolveErased(geom);
    return geom;
  }

  function placePanelPortals(rawPortals, nodeById, nodes, frame) {
    if (!rawPortals.length) return [];
    const { frameLeft, frameTop, frameRight, frameBottom } = frame;
    const bySide = { left: [], right: [], top: [], bottom: [] };
    for (let i = 0; i < rawPortals.length; i++) {
      const rp = rawPortals[i];
      const anchor = nodeById.get(rp.fromNodeId);
      if (!anchor) continue;
      bySide[rp.side].push({ ...rp, anchor, _order: i });
    }

    const portals = [];
    let pidx = 0;

    // Left & Right Vertical Margin Portals
    for (const side of ["left", "right"]) {
      const list = bySide[side];
      if (!list.length) continue;
      list.sort((a, b) => a.anchor._rect.cy - b.anchor._rect.cy || a._order - b._order);
      const ph = 26;
      const minY = frameTop + 34;
      const maxY = frameBottom - ph - 8;
      const pitch = Math.min(34, Math.max(ph + 4, (maxY - minY) / Math.max(1, list.length - 1 || 1)));
      const ys = list.map((item) => clamp(round(item.anchor._rect.cy - ph / 2), minY, maxY));
      for (let i = 1; i < ys.length; i++) {
        if (ys[i] < ys[i - 1] + pitch) ys[i] = round(ys[i - 1] + pitch);
      }
      if (ys[ys.length - 1] > maxY) {
        ys[ys.length - 1] = maxY;
        for (let i = ys.length - 2; i >= 0; i--) {
          if (ys[i] > ys[i + 1] - pitch) ys[i] = round(ys[i + 1] - pitch);
        }
      }
      for (let i = 0; i < ys.length; i++) ys[i] = round(clamp(ys[i], minY, maxY));

      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const arrow = side === "left" ? "← " : " →";
        const nameTxt = side === "left" ? arrow + item.targetNode.name : item.targetNode.name + arrow;
        const bandTitle = item.targetBand ? shortenBandLabel(item.targetBand.label, 146, 7.0) : "";
        const pw = round(clamp(Math.max(estWidth(nameTxt, 8.2, 1.04), estWidth(bandTitle, 7.0)) + 18, 114, 170));
        const px = side === "left" ? frameLeft + 6 : round(frameRight - pw - 6);
        const py = ys[i];
        const pillRect = { x: px, y: py, w: pw, h: ph, cx: round(px + pw / 2), cy: round(py + ph / 2) };
        const leader = buildPortalLeader(item.anchor._rect, pillRect, side);
        portals.push({
          id: `portal-${pidx++}`,
          side,
          x: px,
          y: py,
          w: pw,
          h: ph,
          cx: pillRect.cx,
          cy: pillRect.cy,
          fromNodeId: item.fromNodeId,
          targetId: item.targetNode.id,
          targetNodeId: item.targetNode.id,
          targetName: item.targetNode.name,
          targetBandId: item.targetBand?.id || "",
          targetBandTitle: bandTitle,
          targetBandLabel: bandTitle,
          kind: item.kind,
          edgeKind: item.kind,
          edgeLabel: item.label,
          direction: item.direction,
          certainty: item.certainty,
          pathGeom: leader,
        });
      }
    }

    // Top & Bottom Horizontal Margin Portals
    for (const side of ["top", "bottom"]) {
      const list = bySide[side];
      if (!list.length) continue;
      list.sort((a, b) => a.anchor._rect.cx - b.anchor._rect.cx || a._order - b._order);
      const ph = 24;
      const py = side === "top" ? frameTop + 26 : frameBottom - ph - 6;
      const minX = frameLeft + 18;
      const maxX = frameRight - 18;
      const items = list.map((item) => {
        const arrow = side === "top" ? "↑ " : "↓ ";
        const nameTxt = arrow + item.targetNode.name;
        const bandTitle = item.targetBand ? shortenBandLabel(item.targetBand.label, 136, 6.8) : "";
        const pw = round(clamp(Math.max(estWidth(nameTxt, 8.0, 1.04), estWidth(bandTitle, 6.8)) + 16, 108, 166));
        return { item, bandTitle, pw, x: clamp(round(item.anchor._rect.cx - pw / 2), minX, maxX - pw) };
      });
      const gap = 8;
      for (let i = 1; i < items.length; i++) {
        const prevEnd = items[i - 1].x + items[i - 1].pw + gap;
        if (items[i].x < prevEnd) items[i].x = round(prevEnd);
      }
      const last = items[items.length - 1];
      if (last.x + last.pw > maxX) {
        last.x = round(maxX - last.pw);
        for (let i = items.length - 2; i >= 0; i--) {
          const maxCur = items[i + 1].x - items[i].pw - gap;
          if (items[i].x > maxCur) items[i].x = round(maxCur);
        }
      }
      for (const it of items) {
        it.x = round(clamp(it.x, minX, maxX - it.pw));
        const pillRect = { x: it.x, y: py, w: it.pw, h: ph, cx: round(it.x + it.pw / 2), cy: round(py + ph / 2) };
        const leader = buildPortalLeader(it.item.anchor._rect, pillRect, side);
        portals.push({
          id: `portal-${pidx++}`,
          side,
          x: it.x,
          y: py,
          w: it.pw,
          h: ph,
          cx: pillRect.cx,
          cy: pillRect.cy,
          fromNodeId: it.item.fromNodeId,
          targetId: it.item.targetNode.id,
          targetNodeId: it.item.targetNode.id,
          targetName: it.item.targetNode.name,
          targetBandId: it.item.targetBand?.id || "",
          targetBandTitle: it.bandTitle,
          targetBandLabel: it.bandTitle,
          kind: it.item.kind,
          edgeKind: it.item.kind,
          edgeLabel: it.item.label,
          direction: it.item.direction,
          certainty: it.item.certainty,
          pathGeom: leader,
        });
      }
    }

    return portals;
  }

  function buildPortalLeader(anchorRect, pillRect, side) {
    let p0, p1;
    if (side === "left") {
      p0 = [round(anchorRect.x - 1.5), round(anchorRect.cy)];
      p1 = [round(pillRect.x + pillRect.w + 1.5), round(pillRect.cy)];
    } else if (side === "right") {
      p0 = [round(anchorRect.x + anchorRect.w + 1.5), round(anchorRect.cy)];
      p1 = [round(pillRect.x - 1.5), round(pillRect.cy)];
    } else if (side === "top") {
      p0 = [round(anchorRect.cx), round(anchorRect.y - 1.5)];
      p1 = [round(pillRect.cx), round(pillRect.y + pillRect.h + 1.5)];
    } else {
      p0 = [round(anchorRect.cx), round(anchorRect.y + anchorRect.h + 1.5)];
      p1 = [round(pillRect.cx), round(pillRect.y - 1.5)];
    }
    const mx = round((p0[0] + p1[0]) / 2);
    const my = round((p0[1] + p1[1]) / 2);
    const pts =
      side === "left" || side === "right"
        ? [p0, [mx, p0[1]], [mx, p1[1]], p1]
        : [p0, [p0[0], my], [p1[0], my], p1];
    return buildRoundedPolyline(pts, 7);
  }

  // ── Mode "cone": Direction/Lens BFS + Tarjan SCC Layering + Barycenter + Sub-Row Packing + Generation Axis Ruler ──
  function computeTarjanSCC(nodeIds, adjOut) {
    let index = 0;
    const idxMap = new Map();
    const lowMap = new Map();
    const onStack = new Set();
    const stack = [];
    const sccId = new Map();
    const sccSizes = [];

    function strongConnect(v) {
      idxMap.set(v, index);
      lowMap.set(v, index);
      index++;
      stack.push(v);
      onStack.add(v);

      for (const w of adjOut.get(v) || []) {
        if (!idxMap.has(w)) {
          strongConnect(w);
          lowMap.set(v, Math.min(lowMap.get(v), lowMap.get(w)));
        } else if (onStack.has(w)) {
          lowMap.set(v, Math.min(lowMap.get(v), idxMap.get(w)));
        }
      }

      if (lowMap.get(v) === idxMap.get(v)) {
        const comp = [];
        let w;
        do {
          w = stack.pop();
          onStack.delete(w);
          comp.push(w);
        } while (w !== v);
        const cid = sccSizes.length;
        sccSizes.push(comp.length);
        for (const m of comp) sccId.set(m, cid);
      }
    }

    for (const id of nodeIds) {
      if (!idxMap.has(id)) strongConnect(id);
    }
    return { sccId, sccSizes };
  }

  function generationLabel(gen, edgeLens) {
    if (gen === 0) return "Focus Generation";
    if (edgeLens === "ontological") {
      if (gen === -1) return "Origin / Precursors";
      if (gen === 1) return "Successors / Forms";
    }
    if (gen <= -4) return "Deep Ancestors";
    if (gen === -3) return "Great-Grandparents";
    if (gen === -2) return "Grandparents";
    if (gen === -1) return "Parents";
    if (gen === 1) return "Children";
    if (gen === 2) return "Grandchildren";
    if (gen === 3) return "Great-Grandchildren";
    return "Descendants";
  }

  function prepareConeMode(geo, dv, meta) {
    const rawNodes = geo.nodes || [];
    const rawUnions = geo.unions || [];
    const rawEdges = geo.edges || [];
    const houses = geo.houses || [];
    const houseById = new Map(houses.map((h) => [h.id, h]));
    const rawById = new Map(rawNodes.map((n) => [n.id, n]));

    const focusRaw = rawById.get(dv.focusId) || rawById.get(pickDefaultFocusId(geo, meta)) || rawNodes[0];
    if (!focusRaw) {
      return prepareCanonicalAtlas(geo);
    }
    const focusId = focusRaw.id;
    const focusIsErased = focusRaw.status === "erased";
    const skipNode = (id) => {
      if (!dv.dissolveErased || focusIsErased) return false;
      return rawById.get(id)?.status === "erased";
    };

    // 1. Build lens-filtered Vertical, Lateral & Paradox adjacencies
    const parentsOf = new Map();
    const childrenOf = new Map();
    const lateralOf = new Map();
    const paradoxOf = new Map();
    const addAdj = (m, a, b) => {
      if (!a || !b || a === b || skipNode(a) || skipNode(b)) return;
      if (!m.has(a)) m.set(a, new Set());
      m.get(a).add(b);
    };

    const mutualPairs = new Set();
    for (const e of rawEdges) {
      if (!edgeMatchesLens(e, dv.edgeLens)) continue;
      mutualPairs.add(`${e.from}->${e.to}`);
    }

    const lensUnions = rawUnions.filter((u) => unionMatchesLens(u, dv.edgeLens));
    const lensEdges = rawEdges.filter((e) => edgeMatchesLens(e, dv.edgeLens));

    for (const u of lensUnions) {
      const ps = (u.partners || []).filter((id) => rawById.has(id) && !skipNode(id));
      const cs = (u.children || []).filter((id) => rawById.has(id) && !skipNode(id));
      for (const p of ps) for (const q of ps) if (p !== q) addAdj(lateralOf, p, q);
      if (u.certainty === "false-belief") continue;
      for (const p of ps) {
        for (const c of cs) {
          addAdj(childrenOf, p, c);
          addAdj(parentsOf, c, p);
        }
      }
    }

    const isVerticalEdge = (e) => {
      if (e.certainty === "false-belief") return false;
      if (VERTICAL_EDGE_KINDS.has(e.kind)) return true;
      if (e.kind === "composite") {
        const a = rawById.get(e.from), b = rawById.get(e.to);
        const isMutual = mutualPairs.has(`${e.to}->${e.from}`);
        if (a && b && !isMutual && b.at[1] - a.at[1] > 24) return true;
      }
      return false;
    };

    for (const e of lensEdges) {
      if (!rawById.has(e.from) || !rawById.has(e.to) || skipNode(e.from) || skipNode(e.to)) continue;
      if (isVerticalEdge(e)) {
        addAdj(childrenOf, e.from, e.to);
        addAdj(parentsOf, e.to, e.from);
      } else if (PARADOX_EDGE_KINDS.has(e.kind) || (e.kind === "identity" && e.crossRow)) {
        addAdj(paradoxOf, e.from, e.to);
        addAdj(paradoxOf, e.to, e.from);
      } else if (e.certainty !== "false-belief") {
        addAdj(lateralOf, e.from, e.to);
        addAdj(lateralOf, e.to, e.from);
      }
    }

    // Capsule lateral peers
    if (EDGE_LENS_META[dv.edgeLens]?.capsules) {
      const capGroups = new Map();
      for (const n of rawNodes) {
        if (!n.capsule || skipNode(n.id)) continue;
        if (!capGroups.has(n.capsule)) capGroups.set(n.capsule, []);
        capGroups.get(n.capsule).push(n.id);
      }
      for (const ids of capGroups.values()) {
        for (const a of ids) for (const b of ids) if (a !== b) addAdj(lateralOf, a, b);
      }
    }

    // 2. Direction- & Lens-Filtered Cone BFS
    const visited = new Map([[focusId, { hops: 0, dir: "focus" }]]);
    const depth = dv.depth;

    if (dv.direction === "both" || dv.direction === "ancestors") {
      const q = [[focusId, 0]];
      const seenUp = new Set([focusId]);
      while (q.length) {
        const [u, d] = q.shift();
        if (d >= depth) continue;
        for (const p of parentsOf.get(u) || []) {
          if (!seenUp.has(p)) {
            seenUp.add(p);
            if (!visited.has(p)) visited.set(p, { hops: d + 1, dir: "up" });
            q.push([p, d + 1]);
          }
        }
        for (const px of paradoxOf.get(u) || []) {
          if (!seenUp.has(px)) {
            seenUp.add(px);
            if (!visited.has(px)) visited.set(px, { hops: d + 1, dir: "paradox" });
            q.push([px, d + 1]);
          }
        }
      }
    }
    if (dv.direction === "both" || dv.direction === "descendants") {
      const q = [[focusId, 0]];
      const seenDown = new Set([focusId]);
      while (q.length) {
        const [u, d] = q.shift();
        if (d >= depth) continue;
        for (const ch of childrenOf.get(u) || []) {
          if (!seenDown.has(ch)) {
            seenDown.add(ch);
            if (!visited.has(ch)) visited.set(ch, { hops: d + 1, dir: "down" });
            q.push([ch, d + 1]);
          }
        }
        for (const px of paradoxOf.get(u) || []) {
          if (!seenDown.has(px)) {
            seenDown.add(px);
            if (!visited.has(px)) visited.set(px, { hops: d + 1, dir: "paradox" });
            q.push([px, d + 1]);
          }
        }
      }
    }

    // Lateral identity / capsule / paradox / spouse closure
    const baseVisited = [...visited.entries()];
    for (const [vid, info] of baseVisited) {
      const vn = rawById.get(vid);
      if (vn?.capsule && EDGE_LENS_META[dv.edgeLens]?.capsules) {
        for (const n of rawNodes) {
          if (n.capsule === vn.capsule && !visited.has(n.id) && !skipNode(n.id)) {
            visited.set(n.id, { hops: info.hops, dir: "lateral" });
          }
        }
      }
      if (info.hops < depth || vid === focusId) {
        for (const px of paradoxOf.get(vid) || []) {
          if (!visited.has(px)) visited.set(px, { hops: info.hops + 1, dir: "paradox" });
        }
      }
      if (vid === focusId || (dv.direction === "both" && info.hops < depth)) {
        for (const lat of lateralOf.get(vid) || []) {
          if (!visited.has(lat)) visited.set(lat, { hops: info.hops, dir: "lateral" });
        }
      }
    }

    // Partner Integrity Closure: any union with >=1 visited child & >=1 visited partner includes ALL partners
    for (const u of lensUnions) {
      const ps = (u.partners || []).filter((id) => rawById.has(id) && !skipNode(id));
      const cs = (u.children || []).filter((id) => rawById.has(id) && !skipNode(id));
      const anyP = ps.some((id) => visited.has(id));
      const anyC = cs.some((id) => visited.has(id));
      const focusPartner = ps.includes(focusId);
      if (focusPartner || (anyP && anyC)) {
        for (const p of ps) {
          if (!visited.has(p)) visited.set(p, { hops: 1, dir: "partner" });
        }
      }
    }

    // Sibling Cohort Rule (direction === "both" && includeSiblings)
    const siblingIds = new Set();
    if (dv.direction === "both" && dv.includeSiblings) {
      const focusParents = parentsOf.get(focusId) || new Set();
      for (const u of lensUnions) {
        if ((u.children || []).includes(focusId)) {
          for (const ch of u.children || []) {
            if (ch !== focusId && rawById.has(ch) && !skipNode(ch)) {
              siblingIds.add(ch);
              if (!visited.has(ch)) visited.set(ch, { hops: 1, dir: "sibling" });
            }
          }
        }
      }
      for (const fp of focusParents) {
        for (const ch of childrenOf.get(fp) || []) {
          if (ch !== focusId && rawById.has(ch) && !skipNode(ch)) {
            siblingIds.add(ch);
            if (!visited.has(ch)) visited.set(ch, { hops: 1, dir: "sibling" });
          }
        }
      }
    }

    const coneIds = [...visited.keys()];
    const coneIdSet = new Set(coneIds);
    if (geo.standard === 4) return selectRelations(geo, dv, meta, coneIdSet, focusRaw.name);
    const coneUnionsRaw = lensUnions
      .filter((u) => {
        const ps = (u.partners || []).filter((id) => coneIdSet.has(id));
        const cs = (u.children || []).filter((id) => coneIdSet.has(id));
        return ps.length === (u.partners || []).length && ps.length > 0 && ((u.children || []).length === 0 || cs.length > 0 || ps.length >= 2);
      })
      .map((u) => ({
        ...u,
        partners: (u.partners || []).filter((id) => coneIdSet.has(id)),
        children: (u.children || []).filter((id) => coneIdSet.has(id)),
      }));
    const coneEdgesRaw = lensEdges.filter((e) => coneIdSet.has(e.from) && coneIdSet.has(e.to));

    // 3. Cycle-Safe, Paradox-Aware Generation Layering (Tarjan SCC + Signed BFS + Longest-Path Relaxation)
    const inducedOut = new Map(coneIds.map((id) => [id, new Set()]));
    const inducedIn = new Map(coneIds.map((id) => [id, new Set()]));
    const inducedVertEdges = [];
    for (const u of coneUnionsRaw) {
      if (u.certainty === "false-belief") continue;
      for (const p of u.partners) {
        for (const c of u.children) {
          if (p !== c) {
            inducedOut.get(p).add(c);
            inducedIn.get(c).add(p);
            inducedVertEdges.push([p, c]);
          }
        }
      }
    }
    for (const e of coneEdgesRaw) {
      if (e.from === e.to) continue;
      if (isVerticalEdge(e)) {
        inducedOut.get(e.from).add(e.to);
        inducedIn.get(e.to).add(e.from);
        inducedVertEdges.push([e.from, e.to]);
      } else if (PARADOX_EDGE_KINDS.has(e.kind)) {
        inducedOut.get(e.from).add(e.to);
      }
    }

    const { sccId, sccSizes } = computeTarjanSCC(coneIds, inducedOut);
    const inSameCycleScc = (a, b) => sccId.get(a) === sccId.get(b) && (sccSizes[sccId.get(a)] || 0) > 1;
    // Signed-path rank consistency check (g(child) - g(parent) = 1 across direct-descent paths)
    const DIRECT_DESCENT_KINDS = new Set(["parent", "biological", "secret-parent"]);
    const directAdj = new Map(coneIds.map((id) => [id, []]));
    for (const u of coneUnionsRaw) {
      if (u.certainty === "false-belief") continue;
      for (const p of u.partners) {
        for (const c of u.children) {
          if (p !== c && directAdj.has(p) && directAdj.has(c)) {
            directAdj.get(p).push([c, 1]);
            directAdj.get(c).push([p, -1]);
          }
        }
      }
    }
    for (const e of coneEdgesRaw) {
      if (e.from === e.to || e.certainty === "false-belief") continue;
      if (DIRECT_DESCENT_KINDS.has(e.kind) && directAdj.has(e.from) && directAdj.has(e.to)) {
        directAdj.get(e.from).push([e.to, 1]);
        directAdj.get(e.to).push([e.from, -1]);
      }
    }
    const signedRank = new Map();
    const rankConflicts = [];
    for (const startId of coneIds) {
      if (signedRank.has(startId)) continue;
      signedRank.set(startId, 0);
      const q = [startId];
      while (q.length) {
        const cur = q.shift();
        const rCur = signedRank.get(cur);
        for (const [nxt, delta] of directAdj.get(cur) || []) {
          const expected = rCur + delta;
          if (!signedRank.has(nxt)) {
            signedRank.set(nxt, expected);
            q.push(nxt);
          } else if (signedRank.get(nxt) !== expected) {
            rankConflicts.push({ from: cur, to: nxt, expected, actual: signedRank.get(nxt) });
          }
        }
      }
    }
    const rankConsistent = rankConflicts.length === 0;

    const layer = new Map();
    const allHaveAuthoredGen = coneIds.every((id) => Number.isInteger(rawById.get(id)?.generation));

    if (allHaveAuthoredGen) {
      const baseGen = rawById.get(focusId).generation;
      for (const id of coneIds) layer.set(id, rawById.get(id).generation - baseGen);
    } else {
      layer.set(focusId, 0);
      // Siblings of focus sit on layer 0 unless they are strictly parent/child in a non-SCC edge
      for (const sid of siblingIds) {
        if (!layer.has(sid) && !inducedOut.get(focusId).has(sid) && !inducedIn.get(focusId).has(sid)) {
          layer.set(sid, 0);
        }
      }
      // Direct partners/capsule peers of focus on layer 0
      for (const lat of lateralOf.get(focusId) || []) {
        if (coneIdSet.has(lat) && !layer.has(lat)) layer.set(lat, 0);
      }

      // Signed BFS expanding downward first then upward (so in 2-cycles like Charlotte <-> Elisabeth, Elisabeth lands cleanly at +1!)
      const bfsQ = [...layer.keys()];
      while (bfsQ.length) {
        const cur = bfsQ.shift();
        const curL = layer.get(cur);
        // Downward children
        for (const ch of inducedOut.get(cur) || []) {
          if (!coneIdSet.has(ch) || layer.has(ch)) continue;
          // Only follow real vertical edges in primary BFS
          const isVert = inducedVertEdges.some(([a, b]) => a === cur && b === ch);
          if (!isVert) continue;
          layer.set(ch, curL + 1);
          bfsQ.push(ch);
        }
        // Upward parents
        for (const pr of inducedIn.get(cur) || []) {
          if (!coneIdSet.has(pr) || layer.has(pr)) continue;
          layer.set(pr, curL - 1);
          bfsQ.push(pr);
        }
        // Lateral peers (partners, non-crossRow identity, capsules)
        for (const lat of lateralOf.get(cur) || []) {
          if (!coneIdSet.has(lat) || layer.has(lat)) continue;
          layer.set(lat, curL);
          bfsQ.push(lat);
        }
      }

      // Handle any nodes reachable only through paradox/crossRow links
      let progress = true;
      while (progress && layer.size < coneIds.length) {
        progress = false;
        for (const e of coneEdgesRaw) {
          const aHas = layer.has(e.from), bHas = layer.has(e.to);
          if (aHas && !bHas) {
            const dy = rawById.get(e.to).at[1] - rawById.get(e.from).at[1];
            layer.set(e.to, layer.get(e.from) + (Math.abs(dy) <= 24 ? 0 : dy > 0 ? 1 : -1));
            progress = true;
          } else if (!aHas && bHas) {
            const dy = rawById.get(e.from).at[1] - rawById.get(e.to).at[1];
            layer.set(e.from, layer.get(e.to) + (Math.abs(dy) <= 24 ? 0 : dy > 0 ? 1 : -1));
            progress = true;
          }
        }
      }
      for (const id of coneIds) {
        if (!layer.has(id)) {
          layer.set(id, Math.round((rawById.get(id).at[1] - focusRaw.at[1]) / 95));
        }
      }

      // DAG Longest-Path Consistency Relaxation (ignoring intra-SCC edges so cycles terminate cleanly!)
      const maxPasses = Math.min(coneIds.length + 2, 24);
      for (let pass = 0; pass < maxPasses; pass++) {
        let changed = false;
        for (const [u, v] of inducedVertEdges) {
          if (inSameCycleScc(u, v)) continue;
          const lu = layer.get(u), lv = layer.get(v);
          if (lv <= lu) {
            if (v === focusId) {
              layer.set(u, lv - 1);
            } else {
              layer.set(v, lu + 1);
            }
            changed = true;
          }
        }
        // Align non-conflicting union partner pairs onto same row
        for (const u of coneUnionsRaw) {
          if (u.partners.length < 2) continue;
          const p0 = u.partners[0], p1 = u.partners[1];
          if (inSameCycleScc(p0, p1) || inducedOut.get(p0).has(p1) || inducedOut.get(p1).has(p0)) continue;
          const l0 = layer.get(p0), l1 = layer.get(p1);
          if (l0 !== l1) {
            const target = p0 === focusId ? l0 : p1 === focusId ? l1 : Math.max(l0, l1);
            // Only align if it does not push a partner onto/past one of its own non-SCC children
            const canMove = (pid, tgt) => {
              for (const ch of inducedOut.get(pid) || []) {
                if (!inSameCycleScc(pid, ch) && layer.get(ch) <= tgt) return false;
              }
              return true;
            };
            if (canMove(p0, target) && canMove(p1, target)) {
              layer.set(p0, target);
              layer.set(p1, target);
              changed = true;
            }
          }
        }
        if (!changed) break;
      }

      // Re-anchor focusId strictly at layer 0
      const focusShift = layer.get(focusId) || 0;
      if (focusShift !== 0) {
        for (const id of coneIds) layer.set(id, layer.get(id) - focusShift);
      }
    }

    // Tag paradox back-edges
    const paradoxEdgeSet = new Set();
    for (let i = 0; i < coneEdgesRaw.length; i++) {
      const e = coneEdgesRaw[i];
      const lf = layer.get(e.from), lt = layer.get(e.to);
      if (
        (isVerticalEdge(e) && lt <= lf) ||
        (PARADOX_EDGE_KINDS.has(e.kind) && (lt <= lf || inSameCycleScc(e.from, e.to))) ||
        (e.kind === "identity" && e.crossRow && lt < lf)
      ) {
        paradoxEdgeSet.add(i);
      }
    }
    // Check if any union has a paradox back-child (layer[c] <= max(partnerLayer))
    let hasUnionBackChild = false;
    for (const u of coneUnionsRaw) {
      const maxPL = Math.max(...u.partners.map((p) => layer.get(p)));
      for (const c of u.children) {
        if (layer.get(c) <= maxPL) hasUnionBackChild = true;
      }
    }
    const hasParadoxLoops = paradoxEdgeSet.size > 0 || hasUnionBackChild;

    // 4. Paired-Union Barycenter Horizontal Ordering
    const layerNums = [...new Set(coneIds.map((id) => layer.get(id)))].sort((a, b) => a - b);
    const blocksByLayer = new Map();

    for (const L of layerNums) {
      const members = coneIds.filter((id) => layer.get(id) === L);
      const memberSet = new Set(members);
      // Union-find atomic blocks: same-layer union partners & same-layer capsules
      const parentUF = new Map(members.map((id) => [id, id]));
      const findUF = (x) => {
        while (parentUF.get(x) !== x) {
          parentUF.set(x, parentUF.get(parentUF.get(x)));
          x = parentUF.get(x);
        }
        return x;
      };
      const unionUF = (a, b) => {
        const ra = findUF(a), rb = findUF(b);
        if (ra !== rb) parentUF.set(rb, ra);
      };
      for (const u of coneUnionsRaw) {
        const sameP = u.partners.filter((p) => memberSet.has(p));
        for (let i = 1; i < sameP.length; i++) unionUF(sameP[0], sameP[i]);
      }
      if (EDGE_LENS_META[dv.edgeLens]?.capsules) {
        const caps = new Map();
        for (const id of members) {
          const cap = rawById.get(id)?.capsule;
          if (!cap) continue;
          if (!caps.has(cap)) caps.set(cap, []);
          caps.get(cap).push(id);
        }
        for (const ids of caps.values()) {
          for (let i = 1; i < ids.length; i++) unionUF(ids[0], ids[i]);
        }
      }

      const compMap = new Map();
      for (const id of members) {
        const r = findUF(id);
        if (!compMap.has(r)) compMap.set(r, []);
        compMap.get(r).push(id);
      }
      const blocks = [...compMap.values()].map((ids) => {
        if (ids.length >= 3) {
          // Order multi-union chains (e.g. Jaime-Cersei-Robert) so shared hub partners sit adjacent to all their partners!
          const idSet = new Set(ids);
          const pairAdj = new Map(ids.map((id) => [id, new Set()]));
          for (const u of coneUnionsRaw) {
            const sp = u.partners.filter((p) => idSet.has(p));
            for (const a of sp) for (const b of sp) if (a !== b) pairAdj.get(a).add(b);
          }
          const starts = [...ids].sort((a, b) => pairAdj.get(a).size - pairAdj.get(b).size || rawById.get(a).at[0] - rawById.get(b).at[0]);
          const ordered = [];
          const used = new Set();
          const walk = (start) => {
            const q = [start];
            used.add(start);
            while (q.length) {
              const cur = q.shift();
              ordered.push(cur);
              const nbs = [...pairAdj.get(cur)].filter((x) => !used.has(x)).sort((a, b) => rawById.get(a).at[0] - rawById.get(b).at[0]);
              for (const nb of nbs) {
                used.add(nb);
                q.push(nb);
              }
            }
          };
          for (const st of starts) if (!used.has(st)) walk(st);
          ids = ordered;
        } else {
          ids.sort((a, b) => rawById.get(a).at[0] - rawById.get(b).at[0]);
        }
        const meanX = ids.reduce((s, id) => s + rawById.get(id).at[0], 0) / ids.length;
        return { ids, meanX, containsFocus: ids.includes(focusId) };
      });
      blocks.sort((a, b) => a.meanX - b.meanX);
      blocksByLayer.set(L, blocks);
    }

    // Helper: map nodeId -> normalized horizontal rank [0..1] on its layer
    const computePosMap = () => {
      const pos = new Map();
      for (const L of layerNums) {
        const blks = blocksByLayer.get(L);
        let flat = [];
        for (const b of blks) flat.push(...b.ids);
        const denom = Math.max(1, flat.length - 1);
        for (let i = 0; i < flat.length; i++) pos.set(flat[i], flat.length === 1 ? 0.5 : i / denom);
      }
      return pos;
    };

    // 2-Sweep Barycenter (Top-down, then Bottom-up)
    for (let sweep = 0; sweep < 2; sweep++) {
      const pos = computePosMap();
      const order = sweep === 0 ? layerNums.slice(1) : [...layerNums].reverse().slice(1);
      for (const L of order) {
        const blks = blocksByLayer.get(L);
        for (const blk of blks) {
          let sum = 0, cnt = 0;
          for (const id of blk.ids) {
            const neighbors = sweep === 0 ? inducedIn.get(id) : inducedOut.get(id);
            for (const nb of neighbors || []) {
              const nl = layer.get(nb);
              if (sweep === 0 ? nl < L : nl > L) {
                if (pos.has(nb)) { sum += pos.get(nb); cnt++; }
              }
            }
          }
          blk._bary = cnt > 0 ? sum / cnt : blk.containsFocus ? 0.5 : 0.5 + (blk.meanX - 700) * 0.0004;
        }
        blks.sort((a, b) => a._bary - b._bary || a.meanX - b.meanX);
      }
      // Keep focus block near horizontal center of layer 0 if layer 0 has >= 3 blocks
      const zBlks = blocksByLayer.get(0);
      if (zBlks && zBlks.length >= 3) {
        const fIdx = zBlks.findIndex((b) => b.containsFocus);
        const midIdx = Math.floor(zBlks.length / 2);
        if (fIdx >= 0 && fIdx !== midIdx) {
          const [fb] = zBlks.splice(fIdx, 1);
          zBlks.splice(midIdx, 0, fb);
        }
      }
    }

    // 5. Viewport Allocation, Multi-Tier Staggered Sub-Row Packing & Axis Ruler
    const plotLeft = 158;
    const plotRight = hasParadoxLoops ? 1334 : 1368;
    const plotW = plotRight - plotLeft;
    const plotTop = 82;
    const plotBottom = 898;
    const plotH = plotBottom - plotTop;
    const plotMidX = round((plotLeft + plotRight) / 2);

    const layerCount = layerNums.length;
    let baseCardScale = clamp(1.36 - Math.max(0, layerCount - 3) * 0.06, 1.04, 1.34);
    if (coneIds.length > 26) baseCardScale = Math.min(baseCardScale, 1.06);
    if (coneIds.length > 34) baseCardScale = Math.min(baseCardScale, 0.96);
    if (dv.showForms) baseCardScale = Math.min(baseCardScale, coneIds.length > 24 ? 1.0 : 1.18);

    const packAllLayers = (scaleFactor, maxFormRows) => {
      const packedLayers = [];
      const builtNodeMap = new Map();
      const partnerGap = 30;
      const capsuleGap = 14;

      for (const L of layerNums) {
        const blks = blocksByLayer.get(L);
        let layerScale = scaleFactor;
        const measureBlock = (blk, sc) => {
          const items = blk.ids.map((id) => {
            const rn = rawById.get(id);
            const built = cardRectDynamic(rn, { scale: sc, showForms: dv.showForms, maxFormRows });
            return { id, raw: rn, built };
          });
          let bw = 0, bh = 0;
          for (let i = 0; i < items.length; i++) {
            bw += items[i].built.rect.w;
            if (items[i].built.rect.h > bh) bh = items[i].built.rect.h;
            if (i > 0) {
              const prev = items[i - 1].raw, cur = items[i].raw;
              const isCap = prev.capsule && prev.capsule === cur.capsule;
              bw += isCap ? capsuleGap : partnerGap;
            }
          }
          return { blk, items, w: round(bw), h: round(bh) };
        };

        let mBlocks = blks.map((blk) => measureBlock(blk, layerScale));
        let blockGap = 24;
        let rowW = mBlocks.reduce((s, b, i) => s + b.w + (i ? blockGap : 0), 0);

        // Compaction pass if moderately wide
        if (rowW > plotW - 12 && rowW <= (plotW - 12) * 1.32) {
          blockGap = 12;
          rowW = mBlocks.reduce((s, b, i) => s + b.w + (i ? blockGap : 0), 0);
          if (rowW > plotW - 12) {
            layerScale = Math.max(0.84, round(layerScale * ((plotW - 16) / rowW)));
            mBlocks = blks.map((blk) => measureBlock(blk, layerScale));
            rowW = mBlocks.reduce((s, b, i) => s + b.w + (i ? blockGap : 0), 0);
          }
        }

        // Sub-row packing (1, 2, or more staggered tiers if high-fanout like odyssey/zeus depth=4!)
        let subRows = [];
        if (rowW <= plotW - 12 || mBlocks.length === 1) {
          subRows = [mBlocks];
        } else {
          blockGap = 16;
          const targetRowW = Math.max(plotW - 24, Math.ceil(rowW / Math.max(2, Math.ceil(rowW / (plotW - 36)))));
          let curRow = [];
          let curW = 0;
          for (const mb of mBlocks) {
            const addW = (curRow.length ? blockGap : 0) + mb.w;
            if (curRow.length > 0 && curW + addW > Math.min(plotW - 12, targetRowW + 40)) {
              subRows.push(curRow);
              curRow = [mb];
              curW = mb.w;
            } else {
              curRow.push(mb);
              curW += addW;
            }
          }
          if (curRow.length) subRows.push(curRow);
        }

        // Per sub-row strict width fit guarantee (guarantees 0 horizontal overlaps & strict bounds!)
        const placedSubRows = subRows.map((sBlks) => {
          let gap = sBlks.length > 1 ? blockGap : 0;
          let totW = sBlks.reduce((s, b, i) => s + b.w + (i ? gap : 0), 0);
          if (totW > plotW - 12) {
            gap = 10;
            totW = sBlks.reduce((s, b, i) => s + b.w + (i ? gap : 0), 0);
          }
          if (totW > plotW - 12) {
            // Proportionally shrink card widths in this sub-row
            const cardTotal = sBlks.reduce((s, b) => s + b.items.reduce((cs, it) => cs + it.built.rect.w, 0), 0);
            const overhead = totW - cardTotal;
            const shrinkRatio = Math.max(0.65, (plotW - 14 - overhead) / Math.max(1, cardTotal));
            for (const mb of sBlks) {
              let nw = 0;
              for (let i = 0; i < mb.items.length; i++) {
                const it = mb.items[i];
                it.built.rect.w = Math.max(64, round(it.built.rect.w * shrinkRatio));
                fitCardTypography(it.built.rect, it.raw, 7.6, 7.0);
                if (dv.showForms && it.built.formItems.length) {
                  const t2 = layoutFormPillsInCard(it.built.rect, it.built.formItems, { maxRows: maxFormRows });
                  it.built.formPills = t2.pills;
                  it.built.formTrayY = t2.pills.length ? t2.trayY : 0;
                  it.built.rect.h = round(it.built.rect.bodyH + t2.trayH);
                }
                nw += it.built.rect.w;
                if (i > 0) {
                  const isCap = mb.items[i - 1].raw.capsule && mb.items[i - 1].raw.capsule === it.raw.capsule;
                  nw += isCap ? capsuleGap : partnerGap;
                }
              }
              mb.w = round(nw);
              mb.h = Math.max(...mb.items.map((it) => it.built.rect.h));
            }
            totW = sBlks.reduce((s, b, i) => s + b.w + (i ? gap : 0), 0);
          }
          const maxH = Math.max(...sBlks.map((b) => b.h), 26);
          return { blocks: sBlks, gap, totalW: totW, maxH };
        });

        for (const sr of placedSubRows) {
          for (const mb of sr.blocks) {
            for (const it of mb.items) builtNodeMap.set(it.id, it);
          }
        }
        packedLayers.push({ gen: L, subRows: placedSubRows });
      }
      return { packedLayers, builtNodeMap };
    };

    // Pack layers and ensure total vertical height fits inside plotH with zero overlap!
    let curScale = baseCardScale;
    let curFormRows = dv.showForms && coneIds.length > 22 ? 1 : 2;
    let packed = packAllLayers(curScale, curFormRows);

    const calcMinHeight = (pLayers, subGap, interGap) => {
      let h = 0;
      for (let li = 0; li < pLayers.length; li++) {
        const srs = pLayers[li].subRows;
        for (let si = 0; si < srs.length; si++) {
          h += srs[si].maxH;
          if (si > 0) h += subGap;
        }
        if (li > 0) h += interGap;
      }
      return h;
    };

    let subRowGap = 24;
    let minInterGap = 44;
    if (calcMinHeight(packed.packedLayers, subRowGap, minInterGap) > plotH) {
      subRowGap = 16;
      minInterGap = 28;
    }
    if (calcMinHeight(packed.packedLayers, subRowGap, minInterGap) > plotH && curFormRows > 1) {
      curFormRows = 1;
      packed = packAllLayers(curScale, curFormRows);
    }
    while (calcMinHeight(packed.packedLayers, subRowGap, minInterGap) > plotH && curScale > 0.78) {
      curScale = round(curScale - 0.08);
      packed = packAllLayers(curScale, curFormRows);
      subRowGap = 12;
      minInterGap = 20;
    }

    // Distribute vertical slack evenly across inter-layer corridors
    const minReqH = calcMinHeight(packed.packedLayers, subRowGap, minInterGap);
    const slack = Math.max(0, plotH - minReqH);
    const interLayerGaps = Math.max(1, packed.packedLayers.length - 1);
    const extraPerCorridor = packed.packedLayers.length > 1 ? Math.min(84, slack / interLayerGaps) : 0;
    const actualInterGap = round(minInterGap + extraPerCorridor);
    const totalUsedH = calcMinHeight(packed.packedLayers, subRowGap, actualInterGap);
    let curY = round(plotTop + Math.max(0, (plotH - totalUsedH) / 2));

    const nodes = [];
    const axisLayers = [];
    const partnerGap = 30;
    const capsuleGap = 14;

    for (const pl of packed.packedLayers) {
      const layerYTop = curY;
      let layerNodeCount = 0;
      for (let si = 0; si < pl.subRows.length; si++) {
        const sr = pl.subRows[si];
        const rowCy = round(curY + sr.maxH / 2);
        let curX = round(clamp(plotMidX - sr.totalW / 2, plotLeft + 6, plotRight - 6 - sr.totalW));
        for (let bi = 0; bi < sr.blocks.length; bi++) {
          const mb = sr.blocks[bi];
          for (let ii = 0; ii < mb.items.length; ii++) {
            const it = mb.items[ii];
            const r = it.built.rect;
            const cx = round(curX + r.w / 2);
            const cy = rowCy;
            r.cx = cx;
            r.cy = cy;
            r.x = round(cx - r.w / 2);
            r.y = round(cy - r.h / 2);
            fitCardTypography(r, it.raw, 7.6, 7.0);
            let finalPills = [];
            let finalTrayY = 0;
            if (dv.showForms && it.built.formItems.length) {
              const tray = layoutFormPillsInCard(r, it.built.formItems, { maxRows: curFormRows });
              finalPills = tray.pills;
              finalTrayY = tray.pills.length ? tray.trayY : 0;
            }
            const houseObj = it.raw.house ? houseById.get(it.raw.house) : null;
            nodes.push({
              ...it.raw,
              at: [cx, cy],
              _rect: r,
              _houseObj: houseObj,
              _layer: pl.gen,
              _isFocus: it.id === focusId,
              _formPills: finalPills,
              _formTrayY: finalTrayY,
              _formItems: it.built.formItems,
              _formCount: it.built.formCount,
            });
            layerNodeCount++;
            curX = round(curX + r.w);
            if (ii < mb.items.length - 1) {
              const nextRaw = mb.items[ii + 1].raw;
              const isCap = it.raw.capsule && it.raw.capsule === nextRaw.capsule;
              curX = round(curX + (isCap ? capsuleGap : partnerGap));
            }
          }
          if (bi < sr.blocks.length - 1) curX = round(curX + sr.gap);
        }
        curY = round(curY + sr.maxH + (si < pl.subRows.length - 1 ? subRowGap : 0));
      }
      const layerYBot = curY;
      axisLayers.push({
        gen: pl.gen,
        tag: pl.gen === 0 ? "FOCUS" : rankConsistent ? (pl.gen < 0 ? `GEN −${Math.abs(pl.gen)}` : `GEN +${pl.gen}`) : "LEVEL",
        label: rankConsistent ? generationLabel(pl.gen, dv.edgeLens) : (pl.gen === 0 ? "Focus" : "Layout level"),
        count: layerNodeCount,
        yTop: round(layerYTop - 8),
        yBottom: round(layerYBot + 8),
        yMid: round((layerYTop + layerYBot) / 2),
        isFocus: pl.gen === 0,
      });
      curY = round(curY + actualInterGap);
    }

    const nodeById = new Map(nodes.map((n) => [n.id, n]));
    const diagramStops = new Set(nodes.map((n) => n.name));
    const capsules = EDGE_LENS_META[dv.edgeLens]?.capsules ? buildCapsules(nodes) : [];

    // 6. Build Cone Unions & Synthetic Paradox Back-Edges for Back-Children
    const usedBusYs = [];
    const unions = [];
    const extraParadoxEdges = [];
    const existingPairKeys = new Set(coneEdgesRaw.map((e) => `${e.from}->${e.to}`));

    for (let ui = 0; ui < coneUnionsRaw.length; ui++) {
      const u = coneUnionsRaw[ui];
      const maxPL = Math.max(...u.partners.map((p) => layer.get(p)));
      const downChildren = u.children.filter((c) => layer.get(c) > maxPL);
      const backChildren = u.children.filter((c) => layer.get(c) <= maxPL);
      for (const bc of backChildren) {
        const alreadyLinked = u.partners.some((p) => existingPairKeys.has(`${p}->${bc}`));
        if (!alreadyLinked && u.partners[0]) {
          extraParadoxEdges.push({
            from: u.partners[0],
            to: bc,
            kind: "bootstrap",
            label: u.label || "Paradox descent",
            certainty: u.certainty || "canonical",
            _paradoxLoop: true,
          });
          existingPairKeys.add(`${u.partners[0]}->${bc}`);
        }
      }
      const built = buildDynamicUnion(
        { ...u, children: downChildren },
        ui,
        nodeById,
        nodes,
        usedBusYs,
        7,
        { minX: plotLeft - 4, maxX: plotRight + 4, minY: plotTop - 8, maxY: plotBottom + 8 },
      );
      if (built) unions.push(built);
    }

    // 7. Build Cone Edges (Dedicated Outer Return Rails for Paradox Loops + Skip-Layer Gutters)
    const edges = [];
    let paradoxRailIdx = 0;
    const allConeEdges = [
      ...coneEdgesRaw.map((e, idx) => ({ ...e, _paradoxLoop: paradoxEdgeSet.has(idx) })),
      ...extraParadoxEdges,
    ];

    for (let ei = 0; ei < allConeEdges.length; ei++) {
      const e = allConeEdges[ei];
      const fromNode = nodeById.get(e.from);
      const toNode = nodeById.get(e.to);
      if (!fromNode || !toNode) continue;
      const lf = fromNode._layer, lt = toNode._layer;
      let eg;
      if (e._paradoxLoop && fromNode.id !== toNode.id) {
        // Dedicated outer right return rail so bootstrap/time loops are crystal clear!
        const railX = round(Math.min(1372, 1344 + (paradoxRailIdx % 4) * 8));
        paradoxRailIdx++;
        const r0 = fromNode._rect, r1 = toNode._rect;
        const outY = round(clamp(r0.y + r0.h + 10 + (paradoxRailIdx % 3) * 5, plotTop - 6, plotBottom + 6));
        const inY = round(clamp(r1.y - 10 - (paradoxRailIdx % 3) * 5, plotTop - 6, plotBottom + 6));
        const via = [[r0.cx, outY], [railX, outY], [railX, inY], [r1.cx, inY]];
        eg = buildFromVia(fromNode, toNode, via);
      } else if (Math.abs(lt - lf) >= 2) {
        // Skip-layer edge: route along left or right open gutter rather than slicing intermediate rows!
        const r0 = fromNode._rect, r1 = toNode._rect;
        const goRight = (r0.cx + r1.cx) / 2 >= plotMidX;
        const gutterX = goRight ? round(plotRight - 4) : round(plotLeft + 4);
        const outY = lt > lf ? round(r0.y + r0.h + 9) : round(r0.y - 9);
        const inY = lt > lf ? round(r1.y - 9) : round(r1.y + r1.h + 9);
        const via = [[r0.cx, outY], [gutterX, outY], [gutterX, inY], [r1.cx, inY]];
        eg = buildFromVia(fromNode, toNode, via);
      } else if (lt === lf + 1 && Math.abs(toNode._rect.cx - fromNode._rect.cx) < 420) {
        // Clean adjacent-layer orthogonal step
        const r0 = fromNode._rect, r1 = toNode._rect;
        const sy = round(r0.y + r0.h + 1);
        const ey = round(r1.y - 1.5);
        const my = round((sy + ey) / 2);
        if (Math.abs(r1.cx - r0.cx) < 2) {
          eg = { d: `M${r0.cx} ${sy}L${r1.cx} ${ey}`, pts: [[r0.cx, sy], [r1.cx, ey]], mid: [r0.cx, my], end: [r1.cx, ey], angle: Math.PI / 2 };
        } else {
          eg = buildFromVia(fromNode, toNode, [[r0.cx, my], [r1.cx, my]]);
        }
      } else {
        // Same-layer or short lateral edge (strip stale atlas via/curve coordinates)
        const cleanEdge = { ...e, via: undefined, curve: undefined };
        eg = computeEdgePath(fromNode, toNode, cleanEdge);
      }
      edges.push({
        ...e,
        via: undefined,
        _idx: ei,
        _overlay: isOverlayEdge(e),
        _paradoxLoop: !!e._paradoxLoop,
        fromNode,
        toNode,
        ...eg,
      });
    }

    runCorridorRouter(nodes, unions, edges, {
      headerRects: [],
      cartoucheBox: null,
      bounds: [154, 74, 1376, 908],
      laneSep: 7,
      repairPiercings: true,
    });

    const adjById = rebuildAdjacency(nodes, unions, edges, capsules);
    const activeHouseIds = new Set(nodes.map((n) => n.house).filter(Boolean));
    const filteredHouses = houses.filter((h) => activeHouseIds.has(h.id));

    const dirLabel = dv.direction === "ancestors" ? `−${dv.depth} gen` : dv.direction === "descendants" ? `+${dv.depth} gen` : `±${dv.depth} gen`;
    const axisRuler = {
      x: 18,
      y: 74,
      w: 128,
      h: 834,
      spineX: 144,
      hasParadoxLoops,
      rankConsistent,
      ...(rankConflicts.length ? { rankConflicts } : {}),
      layers: axisLayers,
    };

    const geom = {
      cartouche: geo.cartouche || null,
      houses: filteredHouses.length ? filteredHouses : houses,
      houseById,
      bands: [],
      capsules,
      nodes,
      nodeById,
      unions,
      edges,
      hasOverlays: edges.some((e) => e._overlay) || capsules.length > 0,
      annotations: [],
      diagramStops,
      adjById,
      _dynamic: {
        ...dv,
        focusId,
        isCanonical: false,
        availableLenses: meta.lenses.map((l) => l.id),
        eras: meta.eras,
        subtitleOverride: `Lineage Cone · ${focusRaw.name} (${dirLabel})`,
      },
      axisRuler,
      eraRail: null,
      portals: [],
      activeEras: meta.eras,
      roadGeoms: [],
      laneGeoms: [],
      lineGeoms: [],
      peaks: [],
      trees: [],
    };
    if (dv.dissolveErased) applyDissolveErased(geom);
    return geom;
  }

  // ── Mode "era": Cohort Stratification, Active Form Swapping & Top-Right Horizontal Era Axis Rail ──
  function resolveActiveForm(node, eraObj, meta) {
    if (!node || !eraObj) return null;
    const forms = Array.isArray(node.forms) ? node.forms : [];

    // 1. Explicit authored node.activeForms mapping (supports keys by era.id, String(era.order), or String(era.index))
    if (node.activeForms && typeof node.activeForms === "object") {
      const keys = [eraObj.id, String(eraObj.order), String(eraObj.index)];
      for (const k of keys) {
        if (Object.prototype.hasOwnProperty.call(node.activeForms, k)) {
          const val = node.activeForms[k];
          let f = null;
          if (typeof val === "number" && forms[val]) f = forms[val];
          else if (typeof val === "string") f = forms.find((x) => x.name === val) || { name: val, kind: "name" };
          if (f && f.name) return { form: f, swapTitle: f.kind !== "title" && f.kind !== "alias" && f.name !== node.name };
        }
      }
    }

    // 2. Inline form era binding (form.era === eraObj.id || form.eraOrder === eraObj.order)
    if (forms.length) {
      const direct = forms.find(
        (f) => (f.era && f.era === eraObj.id) || (typeof f.eraOrder === "number" && f.eraOrder === eraObj.order),
      );
      if (direct && direct.name) {
        return { form: direct, swapTitle: direct.kind !== "title" && direct.kind !== "alias" && direct.name !== node.name };
      }
    }

    // 3. Safe monotonic span fallback (only for nodes spanning >= 2 eras with >= 2 non-disguise chronological forms)
    const eraIndices = meta?.nodeEraMap?.get(node.id);
    if (forms.length >= 2 && eraIndices && eraIndices.length >= 2) {
      const e0 = eraIndices[0];
      const e1 = eraIndices[eraIndices.length - 1];
      if (e1 > e0 && eraObj.index >= e0 && eraObj.index <= e1) {
        const chronForms = forms.filter((f) => ["name", "title", "transformation", "incarnation"].includes(f.kind));
        if (chronForms.length >= 2) {
          const frac = (eraObj.index - e0) / (e1 - e0);
          const idx = clamp(Math.round(frac * (chronForms.length - 1)), 0, chronForms.length - 1);
          const chosen = chronForms[idx];
          if (chosen && chosen.name) {
            return { form: chosen, swapTitle: chosen.kind !== "title" && chosen.kind !== "alias" && chosen.name !== node.name };
          }
        }
      }
    }

    return null;
  }

  function prepareEraMode(geo, dv, meta) {
    // Spatially stable base: canonical atlas (or expanded panel if panelId explicitly combined)
    const baseGeom = dv.panelId
      ? preparePanelMode(geo, { ...dv, mode: "panel" }, meta)
      : prepareCanonicalAtlas(geo);

    if (!dv.panelId) {
      applyEdgeLens(baseGeom, dv);
      if (dv.dissolveErased) applyDissolveErased(baseGeom);
    }

    const eras = meta.eras.length
      ? meta.eras
      : [{ index: 0, id: "era-0", label: "All Figures", shortLabel: "All", order: 0, dates: "", note: "" }];
    const k = clamp(dv.eraIndex ?? 0, 0, eras.length - 1);
    const eraObj = eras[k];
    const eraMode = dv.eraMode || "cumulative";

    let activeCount = 0;
    let formSwapCount = 0;

    for (const n of baseGeom.nodes) {
      const indices = meta.nodeEraMap.get(n.id) || [0];
      const minE = indices[0];
      const maxE = indices[indices.length - 1];
      let state = "active";
      if (indices.includes(k)) {
        state = "active";
        activeCount++;
      } else if (maxE < k) {
        state = "past";
        n._opacity = Math.min(n._opacity ?? 1, eraMode === "cohort" ? 0.38 : 0.78);
      } else if (minE > k) {
        state = "future";
        if (eraMode === "progressive") {
          n._hidden = true;
          n._opacity = 0;
        } else {
          n._opacity = Math.min(n._opacity ?? 1, 0.13);
        }
      } else {
        // Non-contiguous time-traveler between earlier and later appearances
        state = "past";
        n._opacity = Math.min(n._opacity ?? 1, eraMode === "cohort" ? 0.34 : 0.72);
      }
      n._eraState = state;

      // Apply era-appropriate active form display WITHOUT mutating raw n.name!
      if (state === "active" || (state === "past" && eraMode !== "cohort")) {
        const resolved = resolveActiveForm(n, eraObj, meta);
        if (resolved && resolved.form) {
          const f = resolved.form;
          const r = n._rect;
          if (f.name === n.name) {
            const alternate = n.forms?.find((form) => form.name && form.name !== n.name);
            r.displayName = n.name;
            if (alternate) r.sub = `${alternate.name} · ${alternate.kind || "name"}`;
          } else if (f.kind === "title" || f.kind === "alias") {
            r.displayName = n.name;
            r.sub = `${f.name} · ${f.kind}`;
          } else {
            r.displayName = f.name;
            r.sub = `${n.name} · ${f.kind}`;
          }
          if ((geo.standard ?? 0) < 3) fitCardTypography(r, n, 7.6, 7.2);
          n._activeForm = {
            name: f.name,
            kind: f.kind || "name",
            canonicalName: n.name,
            eraLabel: eraObj.label,
          };
          if (state === "active") formSwapCount++;
        }
      }

      if (dv.showForms && !dv.panelId) {
        attachCompactFormBadge(n);
      }
    }

    // Stratify edges & unions cleanly by endpoint era states
    for (const e of baseGeom.edges) {
      if (e.fromNode._hidden || e.toNode._hidden) {
        e._hidden = true;
        e._opacity = 0;
        continue;
      }
      const sa = e.fromNode._eraState;
      const sb = e.toNode._eraState;
      if (sa === "future" || sb === "future") {
        e._opacity = Math.min(e._opacity ?? 1, 0.10);
      } else if (sa === "active" || sb === "active") {
        e._opacity = Math.min(e._opacity ?? 1, 0.95);
      } else {
        e._opacity = Math.min(e._opacity ?? 1, eraMode === "cohort" ? 0.32 : 0.70);
      }
    }
    for (const u of baseGeom.unions) {
      if (u.partnerNodes.some((pn) => pn._hidden)) {
        u._hidden = true;
        u._opacity = 0;
        continue;
      }
      const visChildren = (u.childNodes || []).filter((cn) => !cn._hidden);
      if (eraMode === "progressive" && u.childNodes?.length) {
        if (geo.standard >= 3) {
          u.childSegs = u.childSegs.filter((s) => !s.node._hidden);
          u.childDropD = u.childSegs.map((s) => lineD(s.pts)).join("");
        } else if (!visChildren.length) {
          u.childDropD = "";
          u.childSegs = [];
        } else if (visChildren.length < u.childNodes.length) {
          const [ux, uy] = u.at;
          const minChildTop = Math.min(...visChildren.map((cn) => cn._rect.y));
          const busY =
            u.busY !== undefined
              ? round(u.busY)
              : minChildTop > uy + 14
                ? round(uy + (minChildTop - uy) * 0.52)
                : round(uy + 16);
          const xs = visChildren.map((cn) => cn._rect.cx);
          const minX = Math.min(ux, ...xs);
          const maxX = Math.max(ux, ...xs);
          let dropD = `M${round(ux)} ${round(uy)}V${busY}`;
          if (maxX - minX > 1) dropD += `M${round(minX)} ${busY}H${round(maxX)}`;
          const segs = [];
          for (const cn of visChildren) {
            const ex = cn._rect.cx;
            const ey = cn._rect.y > busY ? round(cn._rect.y - 1.5) : round(cn._rect.y + cn._rect.h + 1.5);
            dropD += `M${round(ex)} ${busY}V${ey}`;
            segs.push({
              node: cn,
              pts: [[ux, uy], [ux, busY], [ex, busY], [ex, ey]],
              end: [ex, ey],
              down: cn._rect.y > busY,
            });
          }
          u.childDropD = dropD;
          u.childSegs = segs;
        }
      }
      const states = [...u.partnerNodes, ...visChildren].map((m) => m._eraState);
      if (states.every((s) => s === "future")) {
        u._opacity = Math.min(u._opacity ?? 1, 0.10);
      } else if (states.some((s) => s === "active")) {
        u._opacity = Math.min(u._opacity ?? 1, 0.95);
      } else if (states.every((s) => s === "past")) {
        u._opacity = Math.min(u._opacity ?? 1, eraMode === "cohort" ? 0.32 : 0.70);
      } else {
        u._opacity = Math.min(u._opacity ?? 1, 0.20);
      }
    }

    // Build Top-Right Horizontal Era Axis Rail (verified empty header strip on all 18 plates!)
    const cartoucheRight = geo.cartouche ? geo.cartouche[0] + 260 : 516;
    const railLeft = geo.standard >= 3 ? 60 : Math.max(544, round(cartoucheRight + 20));
    const railRight = geo.standard >= 3 ? 1340 : 1372;
    const railCy = geo.cartouche ? geo.cartouche[1] : 36;
    const railW = round(railRight - railLeft);
    const railH = 36;
    // The engraved plate keeps its title in the middle, so the rail takes the key's place.
    const railY = geo.standard >= 3 ? 902 : round(railCy - railH / 2);

    const telemetryText = formSwapCount > 0 ? `${activeCount} active · ${formSwapCount} forms` : `${activeCount} active`;
    const telemetryW = round(Math.max(82, estWidth(telemetryText, 7.6, 1.02) + 14));
    const trackX0 = round(railLeft + 38);
    const trackX1 = round(railRight - telemetryW - 38);
    const trackY = round(railY + 13);
    const stopSlotW = eras.length > 1 ? round((trackX1 - trackX0) / (eras.length - 1)) : round(trackX1 - trackX0);

    const stops = eras.map((e, i) => {
      const sx = eras.length === 1 ? round((trackX0 + trackX1) / 2) : round(trackX0 + (i / (eras.length - 1)) * (trackX1 - trackX0));
      const slotW = Math.max(46, Math.min(130, stopSlotW - 4));
      return {
        index: i,
        id: e.id,
        label: e.label,
        shortLabel: shortenEraLabel(e.shortLabel || e.label, slotW < 76 ? 11 : 15),
        dates: e.dates || "",
        x: sx,
        y: trackY,
        w: slotW,
        h: 32,
        count: meta.eraCounts[i] || 0,
        active: i === k,
        past: i < k,
      };
    });

    baseGeom.eraRail = {
      x: railLeft,
      y: railY,
      w: railW,
      h: railH,
      trackX0,
      trackX1,
      trackY,
      activeIndex: k,
      eraMode,
      activeCount,
      formSwapCount,
      telemetryText,
      telemetryW,
      stops,
    };
    baseGeom.activeEras = eras;
    baseGeom._dynamic = {
      ...dv,
      eraIndex: k,
      isCanonical: false,
      availableLenses: meta.lenses.map((l) => l.id),
      eras,
      subtitleOverride: `Era · ${eraObj.label}`,
    };

    return baseGeom;
  }

  // ── Standard 3: the engraved plate ──────────────────────────────────────────
  // A sheet that declares "standard": 3 is drawn as one display list, so the
  // page, the reader's canvas and the reviewer all see the same marks. A line is
  // solid when the book states the tie, dashed when it is inferred and dotted
  // when it is disputed. What the tie is, is told by the sign that breaks it.
  const PLATE = { floor: 11, name: 12.5, major: 14, signR: 8.5, left: 34, right: 1366, top: 82, bottom: 948, keyRow: 19 };

  // Kinds that say the same thing to a reader share one sign and one key entry.
  const PLATE_KIND = {
    biological: "parent", foster: "adoptive", reclone: "clone", bootstrap: "time-loop", "recursive-liaison": "liaison",
    doppelganger: "counterpart", breeding: "eugenics", secret: "secret-parent", crossworld: "world-split",
  };
  const plateKind = (kind) => PLATE_KIND[kind] || kind;

  const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
  // Each sign is drawn about its own centre inside a circle of radius 6. `s` is
  // stroked, `f` filled, `t` set as a letter. The glyph is the same sign in type,
  // for the key a screen reader hears and for the reviewer.
  const PLATE_SIGN = {
    parent: { glyph: "│", label: "child of" },
    marriage: { glyph: "=", label: "married" },
    liaison: { glyph: "≈", label: "lovers", s: "M-5-1.8q2.5-3.4 5 0t5 0M-5 2.6q2.5-3.4 5 0t5 0" },
    ancestor: { glyph: "⋮", label: "line of descent", f: dot(0, -4.4, 1.35) + dot(0, 0, 1.35) + dot(0, 4.4, 1.35) },
    kin: { glyph: "∼", label: "kin", s: "M-5 .8q2.5-4.6 5 0t5 0" },
    adoptive: { glyph: "◇", label: "adopted or fostered", s: "M0-5.4L4.6 0L0 5.4L-4.6 0Z" },
    "secret-parent": { glyph: "?", label: "secret parent", t: "?" },
    eugenics: { glyph: "◈", label: "bred", s: "M0-5.6L5 0L0 5.6L-5 0Z", f: "M0-2.4L2.2 0L0 2.4L-2.2 0Z" },
    clone: { glyph: "◎", label: "copy", s: dot(0, 0, 5) + dot(0, 0, 2.1) },
    divine: { glyph: "✶", label: "divine descent", f: "M0-6L1.3-2.2L5.2-3L2.6 0L5.2 3L1.3 2.2L0 6L-1.3 2.2L-5.2 3L-2.6 0L-5.2-3L-1.3-2.2Z" },
    composite: { glyph: "⊕", label: "joined in one", s: dot(0, 0, 5) + "M-5 0H5M0-5V5" },
    possession: { glyph: "✦", label: "ridden", s: "M-5.6 0Q0-6.4 5.6 0Q0 6.4-5.6 0Z", f: dot(0, 0, 1.7) },
    reincarnation: { glyph: "↻", label: "reborn", s: "M4.5-1.5A4.8 4.8 0 1 0 4.5 1.5M2.1-3.3L4.9-1.5 2.7 1.1", f: "M6.6-3.8L4.9 1L1.9-2.6Z" },
    identity: { glyph: "≡", label: "the same person", s: "M-4.8-3.4H4.8M-4.8 0H4.8M-4.8 3.4H4.8" },
    substitution: { glyph: "⇄", label: "takes the place of", s: "M-5-2.2H4.6M2-4.8L4.8-2.2M5 2.2H-4.6M-2 4.8L-4.8 2.2" },
    "time-loop": { glyph: "∞", label: "returns through time", s: "M0 0C2.2-4.4 6-3.6 6 0S2.2 4.4 0 0S-6-3.6-6 0S-2.2 4.4 0 0" },
    "world-split": { glyph: "⑂", label: "split between worlds", s: "M0 5.4V0L-4.4-5M0 0L4.4-5" },
    creation: { glyph: "✧", label: "made by", s: "M0-5.8Q.9-.9 5.8 0Q.9 .9 0 5.8Q-.9 .9-5.8 0Q-.9-.9 0-5.8Z" },
    "memory-transfer": { glyph: "◐", label: "memory passed on", s: dot(0, 0, 5), f: "M0-5A5 5 0 0 0 0 5Z" },
    "blood-imprint": { glyph: "◆", label: "blood shared", f: "M0-6Q4.4-.4 4.4 1.8A4.4 4.4 0 0 1-4.4 1.8Q-4.4-.4 0-6Z" },
    counterpart: { glyph: "⚭", label: "double", s: dot(-2.4, 0, 3.4) + dot(2.4, 0, 3.4) },
    oath: { glyph: "❖", label: "oath", f: "M0-6L2-4L0-2L-2-4ZM0 2L2 4L0 6L-2 4ZM-6 0L-4-2L-2 0L-4 2ZM2 0L4-2L6 0L4 2Z" },
    patronage: { glyph: "§", label: "patron", t: "§" },
    professed: { glyph: "†", label: "vow", t: "†" },
    command: { glyph: "♛", label: "commands", f: "M-4.8 4H4.8L5.2-2.6L2 0.4L0-4.2L-2 0.4L-5.2-2.6Z" },
    service: { glyph: "⛨", label: "serves", s: "M-3.8-4.4H3.8V0.2Q3.8 4 0 5.2Q-3.8 4-3.8 0.2Z" },
    office: { glyph: "▲", label: "holds office", f: "M0-5.4L5 4.4H-5Z" },
    membership: { glyph: "▪", label: "member of", f: "M-3.6-3.6H3.6V3.6H-3.6Z" },
    alliance: { glyph: "↔", label: "allied with", s: "M-5 0H5M-2.4-2.8L-5 0L-2.4 2.8M2.4-2.8L5 0L2.4 2.8" },
    betrayal: { glyph: "⚡", label: "betrays", f: "M1.2-5.8L-4.2 0.4H0.4L-1.2 5.8L4.2-0.4H-0.4Z" },
    enmity: { glyph: "✕", label: "enemy of", s: "M-4.2-4.2L4.2 4.2M4.2-4.2L-4.2 4.2" },
    killing: { glyph: "⚔", label: "kills", s: "M0-5.4V5.4M-3.6-1.6H3.6" },
    dealing: { glyph: "⇌", label: "contracts with", s: "M-4.4-2.2H4.4M-4.4 2.2H4.4", f: dot(-4.4, -2.2, 1.2) + dot(4.4, 2.2, 1.2) },
    rescue: { glyph: "✚", label: "rescues", s: "M0-4.6V4.6M-4.6 0H4.6" },
    disguise: { glyph: "◌", label: "disguised as", s: dot(0, 0, 4.6) + "M-3.2 3.2L3.2-3.2" },
    sibling: { glyph: "‖", label: "sibling of", s: "M-2.2-4.6V4.6M2.2-4.6V4.6" },
    worship: { glyph: "☼", label: "worships", s: dot(0, 0, 2.8) + "M0-5.6V-3.6M0 3.6V5.6M-5.6 0H-3.6M3.6 0H5.6" },
    succession: { glyph: "♕", label: "succeeds to office", s: "M-4.6 3.6H4.6L5-2.6L2 0.4L0-4L-2 0.4L-5-2.6Z" },
    rebirth: { glyph: "↻", label: "reborn into", s: "M4.6-1.6A4.9 4.9 0 1 0 4.7 1.6", f: "M6.6-3.8L4.9 1L1.9-2.6Z" },
    bond: { glyph: "•", label: "bond", f: dot(0, 0, 2.6) },
    incest: { glyph: "×", label: "married within the blood", s: "M-3.6-3.6L3.6 3.6M3.6-3.6L-3.6 3.6" },
    "false-belief": { glyph: "≠", label: "believed, but false", s: "M-4.6-1.9H4.6M-4.6 1.9H4.6M2.6-5L-2.6 5" },
  };
  // Descent and marriage are told by the line alone.
  const bare = (kind) => !(PLATE_SIGN[kind]?.s || PLATE_SIGN[kind]?.f || PLATE_SIGN[kind]?.t);
  // Marks a card can carry in its corner, and the sign each one borrows.
  const PLATE_MARK = { composite: "composite", clone: "clone", paradox: "time-loop" };
  // Two kinds that the sheet calls by one word are one kind to a reader, so they share
  // one sign and one entry in the key. The kind whose own word it is lends the sign.
  function kindsOf(labels) {
    const said = Object.entries(labels || {}).map(([raw, word]) => [plateKind(raw), word.trim().toLowerCase()]), named = new Set(said.map(([k]) => k));
    const owner = new Map(Object.entries(PLATE_SIGN).filter(([k]) => !named.has(k)).map(([k, s]) => [s.label, k])), to = {};
    for (const [kind, word] of said) {
      if (to[kind]) continue;
      if (!owner.has(word)) owner.set(word, kind);
      to[kind] = owner.get(word);
    }
    return (raw) => to[plateKind(raw)] || plateKind(raw);
  }
  const PLATE_DASH = { inferred: [6, 3.2], disputed: [1.4, 3.2], "false-belief": [6, 3.2] };
  const restsOnPlate = (e) => (e.minZoom ?? 1) <= 1 && !e._hidden;

  // Advance widths of the plate's two faces, in hundredths of the size, from
  // space to tilde. Cards are cut to their words, so a guess is not good enough.
  const ADVANCE = {
    bold: "23 26 30 53 42 57 72 15 31 31 45 40 22 32 21 35 48 33 40 39 46 41 46 43 49 46 21 23 41 47 41 34 73 72 60 68 70 55 52 73 76 34 34 66 54 86 74 77 55 77 70 52 64 70 66 91 65 62 60 27 35 27 39 40 21 42 52 42 51 42 30 45 51 26 26 49 27 78 53 49 51 50 38 34 34 50 44 68 44 43 40 29 17 28 44".split(" ").map(Number),
    italic: "23 22 33 44 39 53 76 14 29 29 45 40 23 30 20 30 44 29 37 35 43 37 42 39 44 42 20 22 41 47 41 30 73 60 55 59 63 52 48 63 67 33 30 62 50 74 65 65 52 65 63 47 55 62 60 83 58 53 55 25 30 25 35 36 17 44 44 35 45 35 27 38 45 25 25 41 24 68 47 40 41 42 35 31 30 47 44 62 43 45 34 26 15 26 44".split(" ").map(Number),
  };
  const WIDE = { "’": 19, "‘": 19, "“": 36, "”": 36, "–": 52, "—": 83, "·": 21, "…": 68, "æ": 59, "œ": 50, "Æ": 89, "Œ": 80 };
  function plateWidth(str, size, { italic = false, ls = 0 } = {}) {
    const table = italic ? ADVANCE.italic : ADVANCE.bold;
    let u = 0, n = 0;
    for (const ch of String(str ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")) {
      u += WIDE[ch] ?? table[ch.charCodeAt(0) - 32] ?? 52;
      n++;
    }
    return (u * size) / 100 + n * ls;
  }
  function plateWrap(str, maxW, size, opts) {
    const lines = [];
    for (const word of String(str || "").split(/\s+/).filter(Boolean)) {
      const next = lines.length ? lines.at(-1) + " " + word : word;
      if (lines.length && plateWidth(next, size, opts) <= maxW) lines[lines.length - 1] = next;
      else lines.push(word);
    }
    return lines;
  }
  // The narrowest measure that still sets the words in so many lines.
  function plateMeasure(str, count, size, opts) {
    const words = String(str || "").split(/\s+/).filter(Boolean);
    let lo = Math.max(0, ...words.map((w) => plateWidth(w, size, opts))), hi = Math.max(lo, plateWidth(str, size, opts));
    while (hi - lo > 1) {
      const mid = (lo + hi) / 2;
      if (plateWrap(str, mid, size, opts).length <= count) hi = mid;
      else lo = mid;
    }
    return hi;
  }

  const plateMark = (n) => PLATE_MARK[n.kind] || null;
  // The card of one person: as wide and as tall as its words, never a type size
  // below the floor. A long epithet takes a second line before the card grows, and a
  // narrow card, which stands in a column, takes a third.
  function plateCard(n) {
    const nameSize = Math.max(PLATE.name, n.size || (n.major ? PLATE.major : PLATE.name));
    const subSize = round(Math.min(13, Math.max(PLATE.floor, nameSize * 0.82)));
    const sub = [n.dates, n.epithet].filter(Boolean).join(" · ");
    const side = (n.house ? 16 : 0), mark = plateMark(n) ? 15 : 0;
    const pad = 20 + side + mark;
    const nameW = Math.min(plateWidth(n.name, nameSize), Math.max(n.narrow ? 0 : 150, plateMeasure(n.name, 2, nameSize)));
    const oneLine = plateWidth(sub, subSize, { italic: true });
    const subW = !sub ? 0 : n.narrow ? plateMeasure(sub, 3, subSize, { italic: true }) : n.broad || oneLine <= Math.max(nameW * 1.12, 92) ? oneLine : Math.max(plateMeasure(sub, 2, subSize, { italic: true }), Math.min(nameW, oneLine));
    const w = n.w ?? Math.max(66, Math.ceil(Math.max(nameW, subW) + pad));
    const names = plateWrap(n.name, w - pad + 1.5, nameSize), subs = plateWrap(sub, w - pad + 1.5, subSize, { italic: true });
    const h = n.h ?? Math.ceil(11 + names.length * nameSize * 0.98 + subs.length * subSize * 1.06);
    const x = round(n.at[0] - w / 2), y = round(n.at[1] - h / 2);
    const block = names.length * nameSize * 0.98 + subs.length * subSize * 1.06;
    const top = y + (h - block) / 2;
    const textX = round(x + side + (w - side - mark) / 2);
    return {
      x, y, w, h, cx: n.at[0], cy: n.at[1], displayName: n.name, sub, nameSize, subSize, hasBadge: mark > 0, origW: w, textX,
      names: names.map((line, i) => [line, round(top + nameSize * (0.76 + i * 0.98))]),
      subs: subs.map((line, i) => [line, round(top + names.length * nameSize * 0.98 + subSize * (0.78 + i * 1.06))]),
      nameY: round(top + nameSize * 0.76), subY: round(top + names.length * nameSize * 0.98 + subSize * 0.78), _words: n.name + "\n" + sub,
    };
  }

  const near = (a, b, d = 0.6) => Math.abs(a - b) < d;
  const OFFICE_ZOOM = 2.4, EVIDENCE_ZOOM = 6;

  // On open paper the bounds of a name are also its hit target and the
  // stopping place for a tie. Reserve the office even while it is invisible.
  function nameRect(n) {
    const [cx, cy] = n.at, nameSize = n.size ?? (n.major ? 18 : 14);
    const italic = n.kind === "lineage" || n.kind === "group", ls = italic ? 0.6 : 0;
    const subSize = 7.5, sub = [n.dates, n.epithet].filter(Boolean).join(" · ") ||
      n.forms?.find(f => f.name !== n.name)?.name || n.aliases?.find(a => a !== n.name) || "";
    const nameW = plateWidth(n.name, nameSize, { italic, ls });
    const subW = plateWidth(sub, subSize, { italic: true });
    const w = n.w ?? Math.ceil(Math.max(48, Math.min(235, nameW + 12), Math.min(110, subW + 12)));
    const names = plateWrap(n.name, w - 10, nameSize, { italic, ls });
    const subs = plateWrap(sub, w - 10, subSize, { italic: true });
    const h = n.h ?? Math.ceil(8 + names.length * nameSize + subs.length * (subSize + 1.5));
    const nameY = cy - (names.length - 1) * nameSize / 2 + 0.3 * nameSize;
    return { x: cx - w / 2, y: cy - h / 2, w, h, cx, cy, displayName: n.name, sub, nameSize, subSize,
      names, subs, italic, ls, nameY, textX: cx, _words: n.name + "\n" + sub };
  }

  // Use a common normal for both directions. Two different ties between
  // the same people get separate lines, clipped to the same pair of names.
  function directLines(edges) {
    const direct = edges.filter(e => !e.via?.length && e.from !== e.to);
    const pairs = Map.groupBy(direct, e => JSON.stringify([e.from, e.to].sort()));
    const slots = new Map();
    for (const pair of pairs.values()) {
      const steps = Math.max(1, pair.length - 1);
      pair.forEach((e, i) => slots.set(e, (i - (pair.length - 1) / 2) / steps * (e.from < e.to ? 1 : -1)));
    }
    return (e, a, b) => {
      const dx = b.cx - a.cx, dy = b.cy - a.cy, length = Math.hypot(dx, dy);
      if (!length) return plateEdge(a, b);
      const offset = slots.get(e) * Math.min(20, 0.9 * a.h, 0.9 * b.h);
      const nx = -offset * dy / length, ny = offset * dx / length;
      const end = (r, vx, vy) => {
        const side = (half, delta, v) => v ? (half + 1.5 - Math.sign(v) * delta) / Math.abs(v) : Infinity;
        const t = Math.min(side(r.w / 2, nx, vx), side(r.h / 2, ny, vy));
        return [round(r.cx + nx + vx * t), round(r.cy + ny + vy * t)];
      };
      return [end(a, dx, dy), end(b, -dx, -dy)];
    };
  }

  function tidyLine(pts) {
    const out = [];
    for (const p of pts) {
      const a = out.at(-1), b = out.at(-2);
      if (a && near(a[0], p[0]) && near(a[1], p[1])) continue;
      if (a && b && ((near(a[0], b[0]) && near(a[0], p[0])) || (near(a[1], b[1]) && near(a[1], p[1])))) out.pop();
      out.push([round(p[0]), round(p[1])]);
    }
    return out;
  }
  const lineD = (pts) => "M" + pts.map((p) => p.join(" ")).join("L");
  // The line leaves the card square to its edge, at the place the next bend asks for.
  function platePort(r, [x, y]) {
    if (x >= r.x + 1 && x <= r.x + r.w - 1) return [x, y < r.cy ? r.y : round(r.y + r.h)];
    if (y >= r.y + 1 && y <= r.y + r.h - 1) return [x < r.cx ? r.x : round(r.x + r.w), y];
    return anchorOnRect(r, x, y);
  }
  function plateEdge(a, b, via) {
    if (via?.length) return tidyLine([platePort(a, via[0]), ...via, platePort(b, via.at(-1))]);
    const lap = [Math.max(a.x, b.x) + 8, Math.min(a.x + a.w, b.x + b.w) - 8];
    if (Math.max(a.y, b.y) < Math.min(a.y + a.h, b.y + b.h) - 4) {
      const y = round((Math.max(a.y, b.y) + Math.min(a.y + a.h, b.y + b.h)) / 2), right = b.cx > a.cx;
      return [[right ? round(a.x + a.w) : a.x, y], [right ? b.x : round(b.x + b.w), y]];
    }
    const down = b.cy > a.cy, y0 = down ? round(a.y + a.h) : a.y, y1 = down ? b.y : round(b.y + b.h);
    if (lap[1] >= lap[0]) {
      const x = round(Math.min(lap[1], Math.max(lap[0], b.cx)));
      return [[x, y0], [x, y1]];
    }
    return tidyLine([[a.cx, y0], [a.cx, (y0 + y1) / 2], [b.cx, (y0 + y1) / 2], [b.cx, y1]]);
  }

  // A tie that waits for the reader is a light arc, so that company can never be
  // taken for descent. It bows away from the straight way and stops at each card.
  function plateArc(a, b, bow) {
    const dx = b.cx - a.cx, dy = b.cy - a.cy, far = Math.hypot(dx, dy) || 1, lift = Math.min(90, 22 + far * 0.13) * 2 * bow;
    const [mx, my] = [(a.cx + b.cx) / 2 + (-dy / far) * lift, (a.cy + b.cy) / 2 + (dx / far) * lift], pts = [];
    const inside = ([x, y], r, d) => x > r.x - d && x < r.x + r.w + d && y > r.y - d && y < r.y + r.h + d;
    for (let i = 0; i <= 48; i++) {
      const t = i / 48, u = 1 - t, p = [u * u * a.cx + 2 * u * t * mx + t * t * b.cx, u * u * a.cy + 2 * u * t * my + t * t * b.cy];
      if (!inside(p, a, 1) && !inside(p, b, 2)) pts.push([round(p[0]), round(p[1])]);
    }
    return pts.length > 1 ? pts : plateEdge(a, b);
  }

  const boxGap = ([x, y], r) => Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h));
  // Links of one kind from one person share a trunk, as the children of a couple do.
  // What makes one figure is said here once, for the painter, the builder and the review:
  // links that leave one person, or reach one person, as the same kind of tie.
  const figureOf = (e) => {
    const sort = [e._kind || plateKind(e.kind), e.certainty || "canonical"].join("|");
    return { trunk: e.from + "|" + sort, to: sort + "|" + e.to };
  };
  const oneFigure = (a, b) => { const p = figureOf(a), q = figureOf(b); return p.trunk === q.trunk || p.to === q.to; };
  const trunkOf = (e) => figureOf(e).trunk;
  const runsOf = (pts) => pts.slice(1).map((p, i) => [pts[i], p]);
  const onLine = ([x, y], pts, d = 0.7) => runsOf(pts).some(([[ax, ay], [bx, by]]) => distPtToSeg(x, y, ax, ay, bx, by) < d);

  // Slide each sign along its own line to the place farthest from everything else.
  // Links that share a trunk take one sign where all of them still run together. When
  // that stretch is too short, each arm takes its own after it has left the others, for
  // an arm without a sign would read as plain descent.
  function placeSigns(geom, lines) {
    const taken = geom.unions.filter((u) => u._sign).map((u) => u.at);
    // A link straight across to a neighbour leaves by the side, not by the trunk.
    const aside = (e) => e.pts.length === 2 && e.pts[0][1] === e.pts[1][1];
    const groups = Map.groupBy(geom.standard === 4 ? geom.edges : geom.edges.filter(restsOnPlate),
      (e, i) => trunkOf(e) + (geom.standard === 4 || aside(e) ? "|" + i : ""));
    for (const group of groups.values()) {
      const key = trunkOf(group[0]);
      if (!group[0]._sign) continue;
      const others = geom.standard === 4 ? lines.filter(l => l.key !== group[0]) : lines.filter((l) => l.key !== key);
      const spot = (pts, fits) => {
        let best = null;
        for (const own of runsOf(pts)) {
          const long = Math.hypot(own[1][0] - own[0][0], own[1][1] - own[0][1]);
          for (let s = 3; s <= long - 3; s += 3) {
            const p = [own[0][0] + ((own[1][0] - own[0][0]) * s) / long, own[0][1] + ((own[1][1] - own[0][1]) * s) / long];
            if (!fits(p)) continue;
            let clear = 16;
            for (const n of geom.nodes) clear = Math.min(clear, boxGap(p, n._rect) + 1);
            for (const l of others) if (clear > 0) clear = Math.min(clear, distPtToSeg(p[0], p[1], ...l.seg[0], ...l.seg[1]));
            for (const t of taken) clear = Math.min(clear, Math.hypot(t[0] - p[0], t[1] - p[1]) - 6);
            const score = Math.min(clear, 13) * 10 - Math.abs(s - long / 2) / 12 - Math.max(0, 14 - Math.min(s, long - s)) * 3;
            if (!best || score > best.score) best = { p, score, clear };
          }
        }
        return best;
      };
      const set = (e, best) => {
        e.mid = best ? [round(best.p[0]), round(best.p[1])] : e.pts[e.pts.length >> 1];
        e._clear = best?.clear ?? 0;
        taken.push(e.mid);
      };
      const trunk = spot(group[0].pts, (p) => group.every((e) => onLine(p, e.pts)));
      if (group.length === 1 || trunk?.clear >= 9) {
        set(group[0], trunk);
        for (const e of group) { e.mid = group[0].mid; e._clear = group[0]._clear; }
        continue;
      }
      for (const e of group) {
        const rest = group.filter((o) => o !== e);
        set(e, spot(e.pts, (p) => !rest.some((o) => onLine(p, o.pts, 11))) || spot(e.pts, (p) => !rest.some((o) => onLine(p, o.pts))));
      }
      // One sign in a narrow place is still better than arms that have none.
      const least = Math.min(...group.map((e) => e._clear));
      if (trunk && trunk.clear > least) {
        taken.splice(-group.length);
        set(group[0], trunk);
        for (const e of group) { e.mid = group[0].mid; e._clear = group[0]._clear; }
      }
    }
  }

  // Ties at rest that no sign tells from descent, or whose sign has no clear place:
  // the sign must stand on the line itself. The builder refuses them.
  function unsigned(geom) {
    const rest = geom.edges.filter((e) => restsOnPlate(e) && e._sign);
    return rest.filter((e) => e._clear < 6 || !rest.some((o) => trunkOf(o) === trunkOf(e) && onLine(o.mid, e.pts, 1.2)));
  }

  // Set each band's title on its rule in the first stretch no line comes through.
  function placeBandTitles(geom, lines) {
    for (const b of geom.bands) {
      const size = geom.standard === 4 ? 14.5 : PLATE.floor + 0.5, words = b.label.toUpperCase(), y = b.top + 9;
      const struck = lines.map((l) => l.seg)
        .filter(([p, q]) => Math.max(p[1], q[1]) > y - 9 && Math.min(p[1], q[1]) < y + 9)
        .map(([p, q]) => {
          if (geom.standard !== 4 || p[1] === q[1]) return [Math.min(p[0], q[0]) - 9, Math.max(p[0], q[0]) + 9];
          // A long sloping tie only occupies its local sweep at the heading.
          const xAt = h => p[0] + (q[0] - p[0]) * Math.max(0, Math.min(1, (h - p[1]) / (q[1] - p[1])));
          const a = xAt(y - 10), b = xAt(y + 10);
          return [Math.min(a, b) - 9, Math.max(a, b) + 9];
        });
      // Loosely spaced capitals look best; closer ones are better than a struck title.
      for (const [ls, air] of [[1.9, 36], [1.2, 33], [0.6, 30]]) {
        const w = plateWidth(words, size, { ls }), pad = b.bounded ? 10 : 30;
        const from = b.left + pad, to = b.right - pad - w, gap = b.bounded ? 6 : air;
        let x = b.bounded && !struck.length ? (from + to) / 2 : from;
        while (x <= to && !struck.every(([a, z]) => z < x - gap || a > x + w + gap)) x += 6;
        b._title = { x: round(x <= to ? x : from), y: round(y), w: round(w), size, ls, words, clear: x <= to };
        if (b._title.clear) break;
      }
      if (b.bounded) {
        b._brackets = [[b.left, 1], [b.right, -1]].map(([x, dir]) =>
          [[x + dir * 8, y + 8], [x, y + 8], [x, b.bottom], [x + dir * 8, b.bottom]]);
      }
    }
  }

  function preparePlate(geo) {
    const kindOf = kindsOf(geo.keyLabels);
    const houses = (geo.houses || []).map((h, i) => ({ ...h, _device: i }));
    const houseById = new Map(houses.map((h) => [h.id, h]));
    const open = geo.standard === 4;
    const nodes = (geo.nodes || []).map((n) => ({ ...n, _rect: open ? nameRect(n) : plateCard(n), _houseObj: n.house ? houseById.get(n.house) : null }));
    const nodeById = new Map(nodes.map((n) => [n.id, n]));
    const lines = [];
    const trace = (key, pts) => pts.slice(1).forEach((p, i) => lines.push({ key, seg: [pts[i], p] }));

    const unions = (geo.unions || []).map((u, idx) => {
      const partnerNodes = u.partners.map((id) => nodeById.get(id)).filter(Boolean);
      const childNodes = (u.children || []).map((id) => nodeById.get(id)).filter(Boolean);
      const [ux, uy] = u.at, key = "union|" + idx;
      const partnerSegs = partnerNodes.map((pn, i) => {
        const r = pn._rect, leg = u.legs?.[i];
        const pts = leg ? tidyLine([platePort(r, leg[0]), ...leg, u.at])
          : uy > r.y && uy < r.y + r.h ? [[ux > r.cx ? round(r.x + r.w) : r.x, uy], [ux, uy]]
          : tidyLine([[r.cx, uy < r.cy ? r.y : round(r.y + r.h)], [r.cx, uy], [ux, uy]]);
        trace(key, pts);
        return { node: pn, pts, d: lineD(pts) };
      });
      const busY = u.busY ?? round(uy + (Math.min(...childNodes.map((n) => n._rect.y)) - uy) * 0.6);
      const childSegs = childNodes.map((cn, i) => {
        const r = cn._rect, drop = u.drops?.[i] || [[ux, busY], [r.cx, busY]];
        const pts = tidyLine([[ux, uy], ...drop, platePort(r, drop.at(-1))]), end = pts.at(-1), last = pts.at(-2) || pts[0];
        trace(key, pts);
        return { node: cn, pts, end, down: end[1] <= r.cy && near(end[0], last[0]), angle: Math.atan2(end[1] - last[1], end[0] - last[0]) };
      });
      const kind = kindOf(u.kind || "marriage");
      return {
        ...u, _idx: idx, _key: key, _kind: kind, partnerNodes, childNodes, partnerSegs, childSegs, childDropD: childSegs.map((s) => lineD(s.pts)).join(""),
        _sign: u.certainty === "false-belief" ? "false-belief" : bare(kind) ? null : kind,
      };
    });

    // Of the two sides an arc can bow to, the one that runs behind fewer cards.
    const clearArc = (a, b) => [1, -1].map((bow) => {
      const pts = plateArc(a._rect, b._rect, bow);
      return { pts, hits: nodes.filter((n) => n !== a && n !== b && pts.some((p) => boxGap(p, n._rect) < 3)).length };
    }).sort((p, q) => p.hits - q.hits)[0].pts;
    const direct = open && directLines(geo.edges || []);
    const edges = (geo.edges || []).map((e, idx) => {
      const fromNode = nodeById.get(e.from), toNode = nodeById.get(e.to);
      if (!fromNode || !toNode) return null;
      const kind = kindOf(e.kind);
      const pts = fromNode === toNode ? computeEdgePath(fromNode, toNode, e).pts
        : open && !e.via?.length ? direct(e, fromNode._rect, toNode._rect)
        : !e.via && (e.minZoom ?? 1) > 1 ? clearArc(fromNode, toNode) : plateEdge(fromNode._rect, toNode._rect, e.via);
      const end = pts.at(-1), last = pts.at(-2) || pts[0];
      const edge = {
        ...e, _idx: idx, _kind: kind, _overlay: isOverlayEdge(e), fromNode, toNode, pts, end, d: roundedD(pts, 4), mid: pts[pts.length >> 1],
        angle: Math.atan2(end[1] - last[1], end[0] - last[0]), _sign: e.certainty === "false-belief" ? "false-belief" : bare(kind) ? null : kind,
      };
      if (open) {
        edge.minZoom = Math.max(e.minZoom ?? 1, fromNode.minZoom ?? 1, toNode.minZoom ?? 1);
        trace(edge, pts);
      } else if (restsOnPlate(edge)) trace(trunkOf(edge), pts);
      return edge;
    }).filter(Boolean);

    const capsules = buildCapsules(nodes);
    const geom = {
      standard: geo.standard, keyLabels: geo.keyLabels, form: geo.form, cartouche: geo.cartouche || null, houses, houseById, bands: (geo.bands || []).map((b) => ({ ...b })), capsules, nodes, nodeById, unions, edges,
      hasOverlays: edges.some((e) => e._overlay) || capsules.length > 0, diagramStops: new Set(nodes.map((n) => n.name)),
      adjById: rebuildAdjacency(nodes, unions, edges, capsules),
      annotations: (geo.annotations || []).map((a) => ({ ...a, ...plateNote(a, open ? MARGIN : NOTE) })),
      _dynamic: null, axisRuler: null, eraRail: null, portals: [], activeEras: null, roadGeoms: [], laneGeoms: [], lineGeoms: [], peaks: [], trees: [],
    };
    placeBandTitles(geom, lines);
    for (const b of geom.bands) for (const side of b._brackets || []) trace(b, side);
    placeSigns(geom, lines);
    return geom;
  }

  function roundedD(pts, r) {
    if (pts.length < 3) return lineD(pts);
    let d = `M${pts[0].join(" ")}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
      const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, k = Math.min(r, l1 / 2, l2 / 2);
      d += `L${round(b[0] + ((a[0] - b[0]) * k) / l1)} ${round(b[1] + ((a[1] - b[1]) * k) / l1)}Q${b.join(" ")} ${round(b[0] + ((c[0] - b[0]) * k) / l2)} ${round(b[1] + ((c[1] - b[1]) * k) / l2)}`;
    }
    return d + `L${pts.at(-1).join(" ")}`;
  }

  const NOTE = { title: 11, text: 11.5, lead: 13.6 };
  const MARGIN = { title: 14.5, text: 14.5, lead: 17 };
  function plateNote(a, type = NOTE) {
    const width = a.width ?? 230;
    const lines = plateWrap(a.text, width - 20, type.text, { italic: true });
    return { width, lines, h: Math.ceil((a.title ? type.title + 8 : 6) + lines.length * type.lead + 9) };
  }

  // ── The painter ──
  const paperGrain = (c, data) =>
    `<defs><pattern id="gGrain" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${data.assets.grain}" width="256" height="256" opacity=".32"/></pattern>` +
    `<radialGradient id="gFade"><stop offset="72%" stop-color="${c.fade}" stop-opacity="0"/><stop offset="100%" stop-color="${c.fade}" stop-opacity=".16"/></radialGradient></defs>` +
    rect(0, 0, world[2], world[3], 'fill="url(#gGrain)"') + rect(0, 0, world[2], world[3], 'fill="url(#gFade)"');
  function drawSign(art, kind, [x, y], col, scale = 1) {
    const sign = PLATE_SIGN[kind];
    if (!sign) return;
    if (sign.t) return art.text(sign.t, x, y + 4.6 * scale, { size: 14 * scale, fill: col, weight: 700, layer: "hud" });
    art.place(x, y, scale, false, () => {
      if (sign.f) art.path(sign.f, { fill: col });
      if (sign.s) art.path(sign.s, { stroke: col, sw: 1.25, cap: "round", join: "round" });
    });
  }
  // A shield for each house, told apart by its device as well as its colour.
  const SHIELD = "M0 0H10V6.4C10 9.6 7.2 11.6 5 12.8C2.8 11.6 0 9.6 0 6.4Z";
  const DEVICES = [
    "", "M5 0H10V6.4C10 9.6 7.2 11.6 5 12.8Z", "M0 0H10V5H0Z", "M0 9.4L5 4.6L10 9.4V6.2L5 1.4L0 6.2Z", "M0 0H3.4L10 7.4C9.8 8.8 9.2 9.8 8.4 10.6L0 1.8Z",
    "M3.8 0H6.2V4.2H10V6.6H6.2V12.1L5 12.8L3.8 12.1V6.6H0V4.2H3.8Z", "M0 0H5V5.6H0ZM5 5.6H10V6.4C10 9.6 7.2 11.6 5 12.8Z", "M0 4.2H10V7.4H0Z",
  ];
  function drawShield(art, c, house, x, y, col) {
    art.place(x, y, 1, false, () => {
      art.path(SHIELD, { fill: col, stroke: c.pen, sw: 0.7, join: "round" });
      const device = DEVICES[(house?._device ?? 0) % DEVICES.length];
      if (device) art.path(device, { fill: c.card, fillOp: 0.86 });
    });
  }
  const plateTint = (c, house) => (!house?.color ? c.trim : !c.ink ? house.color : monochrome(house.color));
  // Octagon for a god, square-cut for everyone else.
  const cardD = (r, m, cut) => {
    const x0 = round(r.x + m), y0 = round(r.y + m), x1 = round(r.x + r.w - m), y1 = round(r.y + r.h - m);
    return cut ? `M${x0 + cut} ${y0}H${x1 - cut}L${x1} ${y0 + cut}V${y1 - cut}L${x1 - cut} ${y1}H${x0 + cut}L${x0} ${y1 - cut}V${y0 + cut}Z` : `M${x0} ${y0}H${x1}V${y1}H${x0}Z`;
  };

  function drawPlateCard(art, c, n) {
    let r = n._rect;
    const words = r.displayName + "\n" + (r.sub || "");
    // The era lens may show another name of the same person on the same card.
    if (words !== r._words) {
      // The card keeps its size, so the words give way: first the kind of name, then the name.
      const other = (name, sub) => plateCard({ ...n, name, dates: undefined, epithet: sub, w: r.w, h: r.h });
      const fits = (o) => o.names[0][1] - o.nameSize * 0.72 > o.y + 1 && [...o.names, ...o.subs].every(([line], i) => plateWidth(line, i < o.names.length ? o.nameSize : o.subSize, { italic: i >= o.names.length }) <= o.w - 24);
      r = [other(r.displayName, r.sub), other(r.displayName, String(r.sub || "").split(" · ")[0]), other(r.displayName, ""), other(n.name, n.epithet)].find(fits) || other(n.name, "");
    }
    const tint = plateTint(c, n._houseObj), paint = n.solid ? cardPaint(c, n, tint) : { face: c.card, text: c.pen, sub: !c.dark && !c.ink ? "#59391a" : c.trim };
    const cut = n.kind === "god" ? 6 : 0;
    const dash = n._dissolved || n.status === "erased" ? [1.4, 3.2] : PLATE_DASH[n.status];
    const strong = n.major || n.solid;
    art.path(cardD(r, 0, cut), { fill: paint.face, stroke: n.solid || strong ? c.pen : c.cardBorder, sw: strong ? 1.15 : 0.8, dash });
    if (n.solid) art.path(cardD(r, 3, cut), { stroke: paint.text, sw: 0.6, strokeOp: 0.75 });
    else if (cut) art.path(cardD(r, 2.6, cut - 1), { stroke: c.divine, sw: 0.55, strokeOp: 0.9 });
    else if (strong) art.path(cardD(r, 2.6, 0), { stroke: c.trim, sw: 0.45, strokeOp: 0.75 });
    if (n._houseObj) {
      if (n.solid) drawShield(art, c, n._houseObj, r.x + 8, r.cy - 6.4, scene.colorMix(tint, paint.text, 0.18));
      else drawShield(art, c, n._houseObj, r.x + 8, r.cy - 6.4, tint);
    }
    const mark = plateMark(n);
    if (mark) drawSign(art, mark, [r.x + r.w - 12, r.cy], n.solid ? paint.text : edgeColor(c, mark), 0.92);
    for (const [line, y] of r.names) art.text(line, r.textX, y, { size: r.nameSize, fill: paint.text, weight: 700, layer: "hud" });
    for (const [line, y] of r.subs) art.text(line, r.textX, y, { size: r.subSize, fill: paint.sub, italic: true, layer: "hud" });
    if (n._formPills?.length) {
      const label = `+${n._formCount} ${n._formCount === 1 ? "name" : "names"}`;
      art.text(label, r.x + r.w - 2, r.y + r.h + 10.5, { size: PLATE.floor, italic: true, anchor: "end", fill: c.trim, halo: c.paper, haloW: 3, layer: "hud" });
    }
  }

  const plateInk = (c, kind) => {
    if (c.ink) return c.pen;
    if (kind === "marriage" || kind === "liaison" || kind === "incest") return unionColor(c, kind);
    if (kind === "false-belief") return c.accent;
    return edgeColor(c, kind);
  };
  function drawUnionLines(art, c, u, boost = 0) {
    const kind = u._kind, col = u.color && !c.ink ? u.color : plateInk(c, kind), dash = PLATE_DASH[u.certainty];
    const halo = (d) => art.path(d, { stroke: c.paper, sw: 5.4 + boost, join: "round" });
    u.partnerSegs.forEach((s) => halo(s.d));
    u.childSegs.forEach((s) => halo(lineD(s.pts)));
    for (const s of u.partnerSegs) {
      if (kind === "marriage") {
        art.path(s.d, { stroke: col, sw: 3 + boost, dash });
        art.path(s.d, { stroke: c.paper, sw: 1.3 });
      } else art.path(s.d, { stroke: col, sw: 1.2 + boost, dash });
    }
    const blood = c.ink ? c.pen : c.blood;
    if (u.childDropD) art.path(u.childDropD, { stroke: blood, sw: 1.25 + boost, dash, join: "miter" });
    for (const s of u.childSegs) if (!s.down) art.arrow(...s.end, s.angle, { len: 7, halfW: 2.8, fill: blood });
  }
  function drawUnionSign(art, c, u) {
    const col = u.color && !c.ink ? u.color : plateInk(c, u._kind);
    if (u._sign) {
      art.circle(...u.at, PLATE.signR, { fill: c.paper });
      drawSign(art, u._sign, u.at, u._sign === "false-belief" ? plateInk(c, "false-belief") : col);
    } else if (u.childNodes.length) art.path(`M${u.at[0]} ${round(u.at[1] - 4)}l4 4l-4 4l-4-4Z`, { fill: col, stroke: c.paper, sw: 0.8 });
  }
  // A relationship stays on the base. A selected layer traces it with a
  // second pen along the very same bends.
  function edgePens(c, geo, opts) {
    if (geo.standard !== 4 || !geo.overlays?.length) return null;
    const layers = typeof module !== "undefined" ? require("./overlays") : AtlasOverlays;
    const pens = new Map(), samples = [];
    for (const overlay of layers.filterOverlays(geo.overlays, opts)) {
      const { stroke, width, dash } = layers.resolveStyle(c, overlay);
      const pen = { stroke, sw: round(width + 0.8), dash };
      for (const id of overlay.edge_ids) pens.set(id, pen);
      samples.push({ pen, label: overlay.label });
    }
    return { pens, samples };
  }

  function drawPenKey(art, c, samples) {
    const size = 14.5, widths = samples.map(s => 50 + plateWidth(s.label, size));
    const gap = 32, width = widths.reduce((a, b) => a + b, 0) + (samples.length - 1) * gap;
    let x = 700 - width / 2;
    samples.forEach(({ pen, label }, i) => {
      const d = `M${x} 883h42`;
      art.path(d, { stroke: c.pen, sw: 0.7 });
      art.path(d, pen);
      art.text(label, x + 50, 887, { size, anchor: "start", fill: c.pen, layer: "hud" });
      x += widths[i] + gap;
    });
  }

  function drawEdgeLines(art, c, group, boost = 0) {
    for (const e of group) art.path(e.d, { stroke: c.paper, sw: 5 + boost, join: "round" });
    for (const e of group) {
      const kind = e._kind, col = plateInk(c, e.certainty === "false-belief" ? "false-belief" : kind), kindDash = kind === "betrayal" ? [7, 2.5, 1.8, 2.5] : kind === "enmity" ? [3.2, 2.8] : null, dash = PLATE_DASH[e.certainty] || kindDash;
      if (kind === "marriage" || kind === "identity") {
        art.path(e.d, { stroke: col, sw: 3 + boost, dash });
        art.path(e.d, { stroke: c.paper, sw: 1.3 });
      } else art.path(e.d, { stroke: col, sw: 1.25 + boost, dash });
      // Down the page is the way descent runs; only other directions need an arrow.
      const falls = near(e.angle, Math.PI / 2, 0.1) && VERTICAL_EDGE_KINDS.has(e.kind);
      if (EDGE_META[e.kind]?.arrow && !falls) art.arrow(...e.end, e.angle, { len: 7.5, halfW: 2.9, fill: col });
    }
  }
  function drawEdgeSign(art, c, e) {
    if (!e._sign) return;
    art.circle(...e.mid, PLATE.signR, { fill: c.paper });
    drawSign(art, e._sign, e.mid, plateInk(c, e._sign));
  }

  // On an open plate roman and italic separate people from parties. Only
  // the second line changes the position of the name, never its centre.
  function drawName(art, c, n, zoom) {
    let r = n._rect;
    if (r.displayName + "\n" + r.sub !== r._words) r = nameRect({ ...n, name: r.displayName, epithet: r.sub, dates: null });
    const subs = zoom >= OFFICE_ZOOM || n._formPills?.length ? r.subs : [];
    const y = r.nameY - subs.length * (r.subSize + 1.5) / 2;
    const weight = n.major ? 700 : 400;
    r.names.forEach((word, i) => art.text(word, r.cx, y + i * r.nameSize, {
      size: r.nameSize, italic: r.italic, ls: r.ls, weight, fill: c.pen, layer: "hud",
    }));
    const foot = y + (r.names.length - 1) * r.nameSize + r.nameSize * 0.27 + r.subSize;
    subs.forEach((word, i) => art.text(word, r.cx, foot + i * (r.subSize + 1.5), {
      size: r.subSize, italic: !r.italic, weight: 400, fill: c.pen, layer: "hud",
    }));
  }

  // The same letters and strokes serve for the key and for the lines it reads.
  const INITIAL = { command: "c", service: "s", oath: "o", dealing: "d", betrayal: "b", possession: "p", rescue: "r" };
  function drawInitial(art, c, kind, point, scale) {
    const [x, y] = point;
    art.circle(x, y, 6.2 * scale, { fill: c.paper });
    if (INITIAL[kind]) art.text(INITIAL[kind], x, y + 3 * scale, {
      size: 14.5 * scale, fill: c.pen, italic: true, weight: 400, layer: "hud",
    });
    else drawSign(art, kind, point, c.pen, scale * 0.8);
  }

  function tieLine(art, c, kind, d, dash, pen) {
    const double = kind === "marriage" || kind === "identity";
    const width = double ? 3.8 : kind === "command" ? 1.1 : kind === "parent" ? 0.95 : 0.7;
    art.path(d, { stroke: c.pen, sw: width, dash, join: "round" });
    if (double) art.path(d, { stroke: c.paper, sw: 1.9 });
    if (pen) art.path(d, pen);
  }

  // Strict interior intersections. A fork or a change of bearing leaves
  // the line unbroken.
  function crossing([[x, y], [u, v]], [[a, b], [c, d]]) {
    const dx = u - x, dy = v - y, da = c - a, db = d - b;
    const det = dx * db - dy * da;
    if (!det) return null;
    const t = ((a - x) * db - (b - y) * da) / det, f = ((a - x) * dy - (b - y) * dx) / det;
    return t > 0 && t < 1 && f > 0 && f < 1 ? [x + t * dx, y + t * dy] : null;
  }

  const bracketLines = geom => geom.bands.flatMap(b => (b._brackets || []).flatMap(runsOf));

  // Favour positions beside the sign, then try farther along the same
  // bearing. Leave room for the short pointer as well as the account.
  function placeEvidence(geom) {
    const ties = [...geom.edges, ...geom.unions];
    const runs = t => t.pts ? runsOf(t.pts) : [...t.partnerSegs, ...t.childSegs].flatMap(s => runsOf(s.pts));
    const spans = [...ties.flatMap(runs), ...bracketLines(geom)];
    const lengths = new Map(ties.map(t => [t, runs(t).reduce((l, [[x, y], [u, v]]) => l + Math.hypot(x - u, y - v), 0)]));
    // Longer bearings have more room to spare.
    ties.sort((a, b) => lengths.get(a) - lengths.get(b));
    const occupied = [
      ...geom.nodes.map(n => n._rect),
      ...geom.bands.map(({ _title: t }) => ({ x: t.x, y: t.y - 10, w: t.w, h: 22 })),
      ...geom.annotations.map(a => ({ x: a.at[0], y: a.at[1], w: a.width, h: a.h })),
      ...ties.map(t => { const [x, y] = t.mid || t.at; return { tie: t, x: x - 4, y: y - 4, w: 8, h: 8 }; }),
    ];
    const free = (x, y, w, h) => x > 20 && x + w < 1380 && y > 64 && y + h < 888 &&
      !occupied.some(b => x < b.x + b.w + 2 && b.x < x + w + 2 && y < b.y + b.h + 2 && b.y < y + h + 2) &&
      !spans.some(([a, b]) => segHitsBox(...a, ...b, x, y, w, h, 1.5));
    const notes = new Map();
    for (const t of ties) {
      const heading = [t.label || geom.keyLabels?.[t._kind] || PLATE_SIGN[t._kind]?.label, t.locator].filter(Boolean).join(" · ");
      if (!heading && !t.note) continue;
      const sign = t.mid || t.at, anchors = [sign];
      for (const [[x, y], [u, v]] of runs(t)) {
        for (const f of [0.5, 0.25, 0.75, 0.1, 0.9]) anchors.push([x + (u - x) * f, y + (v - y) * f]);
      }
      const measures = [72, 54, 40, 96, 30, 24].map(width => {
        const lines = plateWrap(t.note, width, 3.2);
        const w = Math.max(plateWidth(heading, 3.8), ...lines.map(l => plateWidth(l, 3.2))) + 3;
        return { w, h: 6 + 4 * lines.length, lines };
      });
      const fit = () => {
        for (const gap of [6, 12, 20, 30]) for (const at of anchors) for (const { w, h, lines } of measures) {
          const [a, b] = at;
          for (const f of [0.5, 0.15, 0.85]) {
            const candidates = [
              [a + gap, b - f * h], [a - w - gap, b - f * h],
              [a - f * w, b - h - gap], [a - f * w, b + gap],
            ];
            // A corner can approach a sloping line most closely.
            if (f === 0.5) candidates.push([a + gap, b + gap], [a - w - gap, b - h - gap], [a + gap, b - h - gap], [a - w - gap, b + gap]);
            for (const [x, y] of candidates) {
              if (!free(x, y, w, h)) continue;
              const dx = Math.max(x + 2, Math.min(x + w - 2, a)) - a;
              const dy = Math.max(y + 2, Math.min(y + h - 2, b)) - b;
              const len = Math.hypot(dx, dy);
              const offset = k => [a + k * dx / len, b + k * dy / len];
              const pointer = [offset(sign === at && t._sign ? 3.5 : 0.6), offset(len - 2.5)];
              if (spans.some(s => crossing(s, pointer))) continue;
              if (occupied.some(r => r.tie !== t && segHitsBox(...pointer[0], ...pointer[1], r.x, r.y, r.w, r.h, 0.5))) continue;
              return { x, y, w, h, heading, lines, pointer };
            }
          }
        }
      };
      const note = fit();
      if (note) {
        notes.set(t, note);
        occupied.push(note);
        spans.push(note.pointer);
      }
    }
    return notes;
  }

  function drawRelations(art, c, geom, edges, unions, nodes, zoom, pens, labels) {
    const scale = zoom >= EVIDENCE_ZOOM ? 0.48 : zoom >= OFFICE_ZOOM ? 0.75 : 1;
    // At a true crossing, interrupt the lower stroke alone. Never lose
    // the junction where a child descends from the marriage line.
    const earlier = bracketLines(geom);
    const bridge = (pts, radius) => {
      const spans = runsOf(pts);
      for (const s of spans) for (const lower of earlier) {
        const point = crossing(s, lower);
        if (point) art.circle(...point, radius, { fill: c.paper });
      }
      earlier.push(...spans);
    };
    for (const e of edges) art.withAlpha(e._opacity ?? 1, () => {
      const pen = pens?.get(e.id);
      bridge(e.pts, pen ? pen.sw / 2 + 1.4 : 1.9);
      const dash = PLATE_DASH[e.certainty] || (e._kind === "enmity" ? [3.2, 2.8] : null);
      tieLine(art, c, e._kind, e.d, dash, pen);
      if (EDGE_META[e.kind]?.arrow && !VERTICAL_EDGE_KINDS.has(e.kind)) {
        // A dash as wide as the head would turn the point into a square.
        // Lift just its last few units and let a fine stem meet the head.
        if (pen) {
          const [x, y] = e.end, [u, v] = e.pts.at(-2);
          const reach = Math.min(10, Math.hypot(x - u, y - v));
          const d = `M${round(x - reach * Math.cos(e.angle))} ${round(y - reach * Math.sin(e.angle))}L${x} ${y}`;
          art.path(d, { stroke: c.paper, sw: pen.sw + 0.8, cap: "butt" });
          art.path(d, { stroke: c.pen, sw: 0.7 });
        }
        art.arrow(...e.end, e.angle, { len: pen ? 7 : 6, halfW: pen ? 3.25 : 2.3, fill: c.pen });
      }
    });
    for (const u of unions) art.withAlpha(u._opacity ?? 1, () => {
      for (const s of u.partnerSegs) {
        bridge(s.pts, 3);
        tieLine(art, c, u._kind, s.d, PLATE_DASH[u.certainty]);
      }
      for (const s of u.childSegs) bridge(s.pts, 1.9);
      if (u.childDropD) tieLine(art, c, "parent", u.childDropD);
      if (u.childNodes.length) art.circle(...u.at, 1.4, { fill: c.pen });
    });
    const evidence = zoom >= EVIDENCE_ZOOM && (geom.evidence ??= placeEvidence(geom));
    for (const tie of [...edges, ...unions]) art.withAlpha(tie._opacity ?? 1, () => {
      const point = tie.mid || tie.at;
      if (tie._sign) drawInitial(art, c, tie._sign, point, scale);
      const note = evidence && evidence.get(tie);
      if (note) {
        const { x, y, w, heading, lines } = note;
        art.path(lineD(note.pointer), { stroke: c.pen, sw: 0.18 });
        art.text(heading, x + w / 2, y + 3.5, { size: 3.8, fill: c.pen, weight: 700, layer: "hud" });
        lines.forEach((line, i) => art.text(line, x + w / 2, y + 8 + 4 * i, { size: 3.2, fill: c.pen, weight: 400, layer: "hud" }));
      } else if (tie.label && (labels || tie.pinLabel)) {
        art.text(tie.label, point[0], point[1] - 9 * scale, { size: 11 * scale, fill: c.pen, italic: true, layer: "hud" });
      }
    });
    for (const n of nodes) art.withAlpha(n._opacity ?? 1, () => drawName(art, c, n, zoom));
  }

  const FLEURON = "M0-4.2L4.2 0L0 4.2L-4.2 0ZM7.4 0a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0ZM-9.8 0a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0Z";
  function drawBandRule(art, c, b) {
    const { x, y, w, size, ls, words } = b._title, ink = b.tint && !c.ink && !c.dark ? b.tint : c.trim;
    const rule = (x0, x1) => {
      if (x1 - x0 < 24) return;
      art.path(`M${x0} ${y - 1.3}H${x1}`, { stroke: ink, sw: 0.95 });
      art.path(`M${x0} ${y + 1.3}H${x1}`, { stroke: ink, sw: 0.4 });
    };
    const a = round(x - 24), z = round(x + w + 24);
    rule(b.left, round(a - 14));
    rule(round(z + 14), b.right);
    for (const at of [a, z]) art.place(at, y, 1, false, () => art.path(FLEURON, { fill: ink }));
    art.text(words, x, y + size * 0.33, { size, ls, anchor: "start", fill: c.ink ? c.pen : ink, weight: 700, layer: "hud" });
  }

  function drawPlateNote(art, c, a, type) {
    const [x, y] = a.at, col = a.kind === "paradox" ? c.loop : a.kind === "warning" ? c.accent : c.trim, mid = round(x + a.width / 2);
    // A margin note: no box, a hairline above and below.
    art.path(`M${x} ${y}H${round(x + a.width)}M${x} ${round(y + a.h)}H${round(x + a.width)}`, { stroke: col, sw: 0.7 });
    let ty = y + type.title + 4;
    if (a.title) {
      art.text(a.title.toUpperCase(), mid, ty, { size: type.title, ls: 1.1, fill: col, weight: 700, layer: "hud" });
      ty += type.title + 3.5;
    }
    for (const line of a.lines) {
      art.text(line, mid, round(ty), { size: type.text, italic: true, fill: c.pen, layer: "hud" });
      ty += type.lead;
    }
  }

  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
  function drawPlateRail(art, c, rail) {
    const ink = c.ink ? c.pen : c.accent;
    art.path(`M${rail.trackX0} ${rail.trackY}H${rail.trackX1}`, { stroke: c.trim, sw: 0.9 });
    for (const s of rail.stops) {
      art.circle(s.x, s.y, s.active ? 5 : 3, { fill: s.active ? ink : s.past ? c.trim : c.card, stroke: s.active ? ink : c.trim, sw: 1 });
      if (!s.active) art.text(ROMAN[s.index] || String(s.index + 1), s.x, s.y - 8, { size: PLATE.floor, fill: c.trim, layer: "hud" });
    }
    const on = rail.stops[rail.activeIndex];
    if (on) art.text(on.label, Math.min(rail.trackX1, Math.max(rail.trackX0, on.x)), rail.trackY + 20, { size: 12, italic: true, fill: c.pen, layer: "hud" });
  }

  // The whole plate but its frame, title and key. Links of one trunk are laid
  // together so that the paper edge that lifts a crossing never cuts a fork.
  function buildPlate(c, geo, geom, opts = {}) {
    const disp = opts.displayOpts || null, zoom = opts.zoomRatio ?? 1;
    const art = scene.create(c);
    const layer = (name, ...off) => c.layers[name] && (!disp || off.every((k) => disp[k] !== false));
    const overlays = geom._dynamic?.edgeLens === "ontological" || !disp || disp.genealogyOverlays !== false;
    art.rect(0, 0, world[2], world[3], { fill: c.paper });
    if (layer("bands", "boundaries")) for (const b of geom.bands) {
      if (geom.standard === 4) {
        const { x, y, w, size, ls, words } = b._title;
        art.text(words, x, y + size * 0.3, { size, ls, anchor: "start", weight: 700, fill: c.pen, layer: "hud" });
        art.path(`M${x} ${y + 8}h${w}`, { stroke: c.pen, sw: 0.4 });
        for (const side of b._brackets || []) art.path(lineD(side), { stroke: c.pen, sw: 0.4, opacity: 0.72 });
        continue;
      }
      // The colour of its house, no stronger than a wash of tea.
      if (b.tint && !c.ink) art.rect(b.left, b._title.y, round(b.right - b.left), round(b.bottom - b.top - 9), { fill: b.tint, opacity: 0.055 });
      drawBandRule(art, c, b);
    }
    // The circles of a fan: how far each person stands from the one in the middle.
    if (layer("bands", "boundaries")) for (const [x, y, rx, ry] of geom.form?.rings || []) {
      if (!c.ink) art.ellipse(x, y, rx, ry, { fill: c.trim, opacity: 0.04 });
      art.ellipse(x, y, rx, ry, { fill: "none", stroke: c.trim, sw: 0.8, opacity: 0.5 });
      art.ellipse(x, y, rx - 4, ry - 4, { fill: "none", stroke: c.trim, sw: 0.4, opacity: 0.4 });
    }
    const notes = layer("annotations", "titles");
    if (notes) {
      const emblems = vignettes(c, geo, geom);
      if (emblems) art.cmds.push(...emblems.cmds);
    }
    const shown = !layer("edges", "networks") ? [] : geom.edges.filter((e) => !e._hidden && (e.minZoom ?? 1) <= zoom && (overlays || !e._overlay));
    const unions = layer("unions", "networks") ? geom.unions.filter((u) => !u._hidden) : [];
    if (geom.standard === 4) {
      const { pens, samples } = edgePens(c, geo, opts) || {};
      const people = layer("nodes", "settlements") ? geom.nodes.filter(n => !n._hidden && (n.minZoom ?? 1) <= zoom) : [];
      drawRelations(art, c, geom, shown, unions, people, zoom, pens, disp?.edgeLabels === true);
      if (shown.length && samples?.length && c.layers.frame) drawPenKey(art, c, samples);
    } else drawCards(art, c, geom, shown, unions, layer("nodes", "settlements"), zoom, disp);
    if (notes) for (const a of geom.annotations) if ((a.minZoom ?? 1) <= zoom) drawPlateNote(art, c, a, geom.standard === 4 ? MARGIN : NOTE);
    if (geom.eraRail) drawPlateRail(art, c, geom.eraRail);
    return art;
  }

  function drawCards(art, c, geom, shown, unions, people, zoom, disp) {
    const groups = [...Map.groupBy(shown, trunkOf).values()].sort((a, b) => (a[0]._sign ? 0 : 1) - (b[0]._sign ? 0 : 1));
    for (const g of groups) art.withAlpha(Math.max(...g.map((e) => e._opacity ?? 1)), () => drawEdgeLines(art, c, g));
    for (const u of unions) art.withAlpha(u._opacity ?? 1, () => drawUnionLines(art, c, u));
    const showLabels = disp?.edgeLabels === true;
    const caption = (text, [x, y], col) => art.text(text, x, y - 11, { size: PLATE.floor, italic: true, fill: col, halo: c.paper, haloW: 3.2, layer: "hud" });
    for (const g of groups) art.withAlpha(Math.max(...g.map((e) => e._opacity ?? 1)), () => {
      for (const e of new Map(g.map((e) => [String(e.mid), e])).values()) drawEdgeSign(art, c, e);
      for (const e of g) if (e.label && (showLabels || e.pinLabel)) caption(e.label, e.mid, plateInk(c, e._kind));
    });
    for (const u of unions) art.withAlpha(u._opacity ?? 1, () => {
      drawUnionSign(art, c, u);
      if (u.label && (showLabels || u.pinLabel)) caption(u.label, u.at, plateInk(c, u._kind));
    });
    if (people) for (const n of geom.nodes) {
      if (!n._hidden && (n.minZoom ?? 1) <= zoom) art.withAlpha(n._opacity ?? 1, () => drawPlateCard(art, c, n));
    }
  }

  // Everything that rests on the sheet and nothing else: one entry for each kind
  // of tie, for each sort of card, and for a line that is not certain.
  function plateLegend(c, geo, opts = {}) {
    const disp = opts.displayOpts || null, kl = geo.keyLabels || {}, kindOf = kindsOf(kl);
    const overlays = geo._dynamic?.edgeLens === "ontological" || !disp || disp.genealogyOverlays !== false;
    const open = geo.standard === 4;
    const edges = (geo.edges || []).filter((e) => !e._hidden && (open || restsOnPlate(e)) && (overlays || !isOverlayEdge(e)));
    const unions = (geo.unions || []).filter((u) => !u._hidden), nodes = (geo.nodes || []).filter((n) => !n._hidden && (n.minZoom ?? 1) <= 1);
    const words = new Map();
    const saw = (raw, kind = kindOf(raw)) => words.set(kind, words.get(kind) || kl[kind] || kl[raw]);
    for (const u of unions) {
      if (u.certainty !== "false-belief") saw(u.kind);
      if (u.children?.length) saw("parent");
    }
    for (const e of edges) if (e.certainty !== "false-belief") saw(e.kind);
    for (const n of nodes) if (plateMark(n)) saw(plateMark(n));
    const all = [...unions, ...edges];
    if (all.some((l) => l.certainty === "false-belief")) saw("false-belief");
    const items = Object.keys(PLATE_SIGN).filter((k) => words.has(k)).map((kind) => ({
      kind, glyph: PLATE_SIGN[kind].glyph, label: words.get(kind) || PLATE_SIGN[kind].label, color: plateInk(c, kind), line: kind === "marriage" || kind === "identity" ? "double" : "single", dash: kind === "betrayal" ? [7, 2.5, 1.8, 2.5] : kind === "enmity" ? [3.2, 2.8] : undefined,
    }));
    if (open) for (const item of items) {
      item.glyph = INITIAL[item.kind] || item.glyph;
      item.color = c.pen;
      if (item.kind === "betrayal") delete item.dash;
    }
    else if (nodes.some((n) => n.kind === "god")) items.push({ kind: "god", glyph: "⬡", label: kl.god || "a god", color: c.divine, line: "card" });
    for (const [certainty, label] of [["inferred", "inferred"], ["disputed", "disputed"]]) {
      if ([...all, ...nodes.map((n) => ({ certainty: n.status }))].some((l) => l.certainty === certainty))
        items.push({ kind: certainty, glyph: certainty === "inferred" ? "╌" : "┈", label, color: c.pen, line: "plain", dash: PLATE_DASH[certainty] });
    }
    return items;
  }

  // Where the key's entries stand: houses first, then signs, in as few rows as hold them.
  const KEY = { size: 11.5, sample: 30, gap: 20 };
  function plateKey(items, houses, size = KEY.size) {
    const entries = [
      ...houses.map((house) => ({ house, w: 16 + plateWidth(house.name, size) })),
      ...items.map((item) => ({ item, w: KEY.sample + 6 + plateWidth(item.label, size) })),
    ];
    const rows = [], room = PLATE.right - PLATE.left - 40;
    const wide = (list) => list.reduce((sum, e) => sum + e.w + KEY.gap, -KEY.gap);
    for (const list of [entries.filter((e) => e.house), entries.filter((e) => e.item)]) {
      // As few rows as will hold them, and then as even as can be.
      let count = Math.ceil(wide(list) / room), split = null;
      for (; list.length && !split; count++) for (let most = wide(list) / count; most <= room + 8 && !split; most += 8) {
        const cut = [[]];
        for (const e of list) {
          if (cut.at(-1).length && wide([...cut.at(-1), e]) > Math.min(room, most)) cut.push([]);
          cut.at(-1).push(e);
        }
        if (cut.length <= count) split = cut;
      }
      for (const row of split || []) rows.push({ entries: row, w: wide(row) });
    }
    // Two short rows read better as one.
    if (rows.length === 2 && rows[0].w + rows[1].w + KEY.gap * 2 <= room) rows.splice(0, 2, { entries: rows.flatMap((r) => r.entries), w: rows[0].w + rows[1].w + KEY.gap });
    return { rows, top: PLATE.bottom - 14 - rows.length * PLATE.keyRow };
  }

  function drawPlateFrame(c, data, opts = {}) {
    const disp = opts.displayOpts || null;
    if (disp && (disp.ornament === false || disp.ornaments === false)) return null;
    const art = scene.create(c), geo = data.geography, geom = opts.geom || null;
    const dyn = geom?._dynamic && !geom._dynamic.isCanonical ? geom._dynamic : null;
    const open = geo.standard === 4;
    if (open && c.layers.frame) art.rect(13, 13, 1374, 934, { stroke: c.pen, sw: 0.65 });
    else if (c.layers.frame) {
      art.path("M0 0H1400V960H0ZM9 9V951H1391V9Z", { fill: c.paper, fillRule: "evenodd" });
      art.rect(9, 9, 1382, 942, { stroke: c.pen, sw: 1.7 });
      art.rect(13.5, 13.5, 1373, 933, { stroke: c.trim, sw: 0.5 });
      // A quarter-round cut into each corner, with a stud in it.
      for (const [x, y, sx, sy] of [[13.5, 13.5, 1, 1], [1386.5, 13.5, -1, 1], [13.5, 946.5, 1, -1], [1386.5, 946.5, -1, -1]])
        art.place(x, y, [sx, sy], false, () => {
          art.path("M0 13A13 13 0 0 0 13 0", { stroke: c.trim, sw: 0.7 });
          art.path(dot(4.2, 4.2, 1.5), { fill: c.trim });
        });
    }
    if (c.layers.cartouche && geo?.cartouche) {
      const [cx, cy] = geo.cartouche, sub = dyn?.subtitleOverride || geo.subtitle || [data.title, data.author].filter(Boolean).join(" · ");
      let size = open ? 28 : 25;
      while (size > 15 && plateWidth(data.name, size) > 640) size -= 0.5;
      art.text(data.name, cx, round(cy + 1), { size, fill: c.pen, weight: 700, layer: "hud" });
      const small = open ? 14.5 : 11.5, ls = 1.7, w = plateWidth(sub.toUpperCase(), small, { ls }), y = round(cy + 20);
      art.text(sub.toUpperCase(), cx, y, { size: small, ls, fill: c.trim, weight: 700, layer: "hud" });
      if (!open) for (const side of [-1, 1]) {
        const x = round(cx + side * (w / 2 + 16));
        art.path(`M${x} ${y - 4}h${side * 46}`, { stroke: c.trim, sw: 0.8 });
        art.path(dot(x, y - 4, 1.7), { fill: c.trim });
      }
    }
    if (c.layers.frame && !geom?.eraRail) {
      const source = dyn && geom ? { ...geom, keyLabels: geo.keyLabels } : geo;
      const houses = open ? [] : (geo.houses || []).map((h, i) => ({ ...h, _device: i }));
      const size = open ? 14.5 : KEY.size;
      const { rows, top } = plateKey(plateLegend(c, source, opts), houses, size);
      art.path(`M${PLATE.left} ${round(top - 6)}H${PLATE.right}`, { stroke: c.trim, sw: 0.5 });
      rows.forEach((row, i) => {
        let x = round(700 - row.w / 2);
        const y = round(top + (i + 0.5) * PLATE.keyRow), base = round(y + 3.9);
        for (const { house, item, w } of row.entries) {
          if (house) {
            drawShield(art, c, house, x, round(y - 6.4), plateTint(c, house));
            art.text(house.name, x + 16, base, { size: KEY.size, anchor: "start", fill: c.pen, layer: "hud" });
          } else {
            const hasArrowOnPlate = (source.edges || []).some((e) => (e._kind || kindsOf(source.keyLabels)(e.kind)) === item.kind && EDGE_META[e.kind]?.arrow);
            const arrowed = Boolean(geo.keyArrows) && Boolean(EDGE_META[item.kind]?.arrow) && !VERTICAL_EDGE_KINDS.has(item.kind) && hasArrowOnPlate;
            const mid = arrowed ? x + (KEY.sample - 5) / 2 : x + KEY.sample / 2;
            const d = `M${x} ${y}H${arrowed ? x + KEY.sample - 3 : x + KEY.sample}`, sign = PLATE_SIGN[item.kind];
            if (open) {
              tieLine(art, c, item.kind, d, item.dash);
              if (arrowed) art.arrow(x + KEY.sample + 1, y, 0, { len: 6, halfW: 2.3, fill: c.pen });
              if (!bare(item.kind)) drawInitial(art, c, item.kind, [mid, y], 1);
            } else if (item.line === "card") art.path(cardD({ x: x + 5, y: y - 6, w: 20, h: 12 }, 0, 4), { fill: c.card, stroke: item.color, sw: 0.9 });
            else {
              art.path(d, { stroke: item.color, sw: item.line === "double" ? 3 : 1.25, dash: item.dash });
              if (item.line === "double") art.path(d, { stroke: c.paper, sw: 1.3 });
              if (arrowed) art.arrow(x + KEY.sample + 1, y, 0, { len: 6.2, halfW: 2.5, fill: item.color });
              if (sign?.s || sign?.f || sign?.t) {
                art.circle(mid, y, arrowed ? PLATE.signR - 1.2 : PLATE.signR - 0.5, { fill: c.paper });
                drawSign(art, item.kind, [mid, y], item.color);
              }
            }
            art.text(item.label, x + KEY.sample + 6, base, { size, anchor: "start", fill: c.pen, layer: "hud" });
          }
          x = round(x + w + KEY.gap);
        }
      });
    }
    return art;
  }

  // The reader's spotlight: the sheet falls back and one person's ties stand
  // out, the weak ones that do not rest on the plate among them.
  function buildPlateFocus(c, hit, unit = 1, opts = {}) {
    const geom = hit?.geom, art = scene.create(c), overlays = opts.displayOpts?.genealogyOverlays !== false;
    if (!geom) return art;
    const nodes = new Set(), edges = new Set(), unions = new Set();
    const addUnion = (u) => { if (!u._hidden) { unions.add(u); [...u.partnerNodes, ...u.childNodes].forEach((n) => nodes.add(n)); } };
    const addEdge = (e) => { if (!e._hidden && (overlays || !e._overlay)) { edges.add(e); nodes.add(e.fromNode).add(e.toNode); } };
    if (hit.node) {
      nodes.add(hit.node);
      const adj = geom.adjById.get(hit.node.id);
      adj?.unions.forEach(addUnion);
      adj?.edges.forEach(addEdge);
    } else if (hit.edge) addEdge(hit.edge);
    else if (hit.union) addUnion(hit.union);
    if (!nodes.size) return art;
    const ring = c.dark ? "#ffca64" : "#b8650f";
    art.rect(14, 14, 1372, 932, { fill: c.paper, opacity: 0.84 });
    if (geom.standard === 4) {
      const people = [...nodes].filter(n => !n._hidden);
      drawRelations(art, c, geom, edges, unions, people, opts.zoomRatio ?? 1, null, false);
      if (hit.node) {
        const r = hit.node._rect;
        art.path(`M${r.x} ${r.y + r.h}h${r.w}`, { stroke: ring, sw: 1.4 * unit });
      }
      return art;
    }
    const groups = [...Map.groupBy(edges, trunkOf).values()];
    for (const g of groups) drawEdgeLines(art, c, g, 0.7);
    for (const u of unions) drawUnionLines(art, c, u, 0.7);
    for (const g of groups) for (const e of g) drawEdgeSign(art, c, e);
    for (const u of unions) drawUnionSign(art, c, u);
    for (const n of nodes) if (!n._hidden) {
      drawPlateCard(art, c, { ...n, _opacity: 1 });
      art.path(cardD(n._rect, -3, n.kind === "god" ? 7 : 0), { stroke: ring, sw: (n === hit.node ? 2.4 : 1.2) * unit });
    }
    // Say in words what each tie is, clear of the cards and of one another.
    const taken = [...nodes].map((n) => [n._rect.x - 2, n._rect.y - 2, n._rect.x + n._rect.w + 2, n._rect.y + n._rect.h + 2]);
    const say = (words, [x, y], col) => {
      const w = plateWidth(words, 12, { italic: true }) + 14;
      for (const [dx, dy] of [[0, -20], [0, 20], [0, -40], [0, 40], [w / 2 + 14, 0], [-w / 2 - 14, 0], [0, -60], [0, 60]]) {
        const cx = Math.min(1380 - w / 2, Math.max(20 + w / 2, x + dx)), cy = Math.min(934, Math.max(26, y + dy)), box = [cx - w / 2, cy - 9, cx + w / 2, cy + 9];
        if (taken.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) continue;
        taken.push(box);
        art.rect(box[0], box[1], w, 18, { fill: c.card, stroke: col, sw: 0.9 });
        art.text(words, cx, cy + 4, { size: 12, italic: true, fill: c.pen, layer: "hud" });
        return;
      }
    };
    const word = (e) => geom.keyLabels?.[e.kind] || geom.keyLabels?.[e._kind] || PLATE_SIGN[e._kind].label;
    for (const u of unions) if (u.label) say(u.label, u.at, plateInk(c, u._kind));
    for (const e of edges) say([e.label || word(e), e.certainty && e.certainty !== "canonical" && e.certainty].filter(Boolean).join(" · "), e.mid, plateInk(c, e._kind));
    return art;
  }

  // ── Unified Prepare Entrypoint ──
  // A company is not arranged in generations. Highlight the selected
  // circle in place, leaving its neighbours and cross-party ties in view.
  function selectRelations(geo, dv, meta, ids, title) {
    const geom = preparePlate(geo);
    applyEdgeLens(geom, dv);
    if (dv.dissolveErased) applyDissolveErased(geom);
    for (const n of geom.nodes) {
      if (!ids.has(n.id)) n._opacity = 0.17;
      if (dv.showForms) attachCompactFormBadge(n);
    }
    for (const e of geom.edges) {
      const count = Number(ids.has(e.from)) + Number(ids.has(e.to));
      if (count < 2) e._opacity = count ? 0.42 : 0.12;
    }
    for (const u of geom.unions) {
      const group = [...u.partnerNodes, ...u.childNodes];
      if (group.some(n => !ids.has(n.id))) u._opacity = group.some(n => ids.has(n.id)) ? 0.42 : 0.12;
    }
    geom.activeEras = meta.eras;
    geom._dynamic = { ...dv, isCanonical: false, availableLenses: meta.lenses.map(l => l.id), eras: meta.eras, subtitleOverride: title };
    return geom;
  }

  function prepare(geo, dynamicView = null) {
    if (!dynamicView) return prepareCanonicalAtlas(geo);
    const dv = normalizeDynamicView(geo, dynamicView);
    if (isCanonicalAtlas(dv)) return prepareCanonicalAtlas(geo);

    const meta = resolveDynamicMeta(geo);
    if (dv.mode === "panel") return preparePanelMode(geo, dv, meta);
    if (dv.mode === "cone") return prepareConeMode(geo, dv, meta);
    if (dv.mode === "era") return prepareEraMode(geo, dv, meta);

    // Non-canonical "atlas" (active edgeLens, showForms, or dissolveErased)
    const geom = prepareCanonicalAtlas(geo);
    applyEdgeLens(geom, dv);
    if (dv.dissolveErased) applyDissolveErased(geom);
    if (dv.showForms) {
      for (const n of geom.nodes) attachCompactFormBadge(n);
    }
    const subParts = [];
    if (dv.edgeLens !== "all") subParts.push(EDGE_LENS_META[dv.edgeLens]?.label || dv.edgeLens);
    if (dv.dissolveErased) subParts.push("Origin Survivors");
    if (dv.showForms) subParts.push("Names & Forms");
    geom.activeEras = meta.eras;
    geom._dynamic = {
      ...dv,
      isCanonical: false,
      availableLenses: meta.lenses.map((l) => l.id),
      eras: meta.eras,
      subtitleOverride: subParts.length ? subParts.join(" · ") : null,
    };
    return geom;
  }

  // ── SVG Dynamic Painters (100% Visual Parity with atlas/canvas/genealogy.js) ──
  function arrowSVG(end, angle, color, size = 5.4) {
    const a1 = angle + Math.PI * 0.82;
    const a2 = angle - Math.PI * 0.82;
    const p1 = `${round(end[0] + Math.cos(a1) * size)},${round(end[1] + Math.sin(a1) * size)}`;
    const p2 = `${round(end[0] + Math.cos(a2) * size)},${round(end[1] + Math.sin(a2) * size)}`;
    return path(`M${round(end[0])},${round(end[1])}L${p1}L${p2}Z`, `fill="${color}" stroke="none"`);
  }

  function formToneColor(c, tone) {
    if (c.ink) return c.pen;
    if (tone === "special") return c.special || c.accent;
    if (tone === "divine") return c.divine || c.trim;
    if (tone === "pen") return c.pen;
    return c.trim;
  }

  function renderGenerationAxisSVG(c, axisRuler) {
    if (!axisRuler || !axisRuler.layers?.length) return "";
    let svg = "";
    const focusCol = c.ink ? c.pen : c.accent || c.trim;
    // Alternating subtle generation tint bands across the plot
    for (let i = 0; i < axisRuler.layers.length; i++) {
      const l = axisRuler.layers[i];
      const lh = Math.max(20, round(l.yBottom - l.yTop));
      if (l.isFocus) {
        svg += rect(152, l.yTop, 1222, lh, `rx="4" fill="${focusCol}" opacity="${c.dark ? ".12" : ".07"}"`);
        svg += rect(152, l.yTop, 3, lh, `rx="1.5" fill="${focusCol}" opacity=".78"`);
      } else {
        svg += rect(152, l.yTop, 1222, lh, `rx="4" fill="${i % 2 ? c.bandAlt : c.band}" opacity="${c.dark ? ".28" : ".22"}"`);
      }
    }
    // Left ruler plaque & vertical spine
    svg += rect(axisRuler.x, axisRuler.y, axisRuler.w, axisRuler.h, `rx="5" fill="${c.card}" fill-opacity="${c.dark ? ".55" : ".62"}" stroke="${c.grid}" stroke-width=".75"`);
    svg += path(`M${axisRuler.spineX} ${axisRuler.y + 8}V${axisRuler.y + axisRuler.h - 8}`, `fill="none" stroke="${c.trim}" stroke-width="1.2" opacity=".75"`);

    for (const l of axisRuler.layers) {
      const col = l.isFocus ? focusCol : c.trim;
      const y0 = round(clamp(l.yTop + 4, axisRuler.y + 6, axisRuler.y + axisRuler.h - 6));
      const y1 = round(clamp(l.yBottom - 4, axisRuler.y + 6, axisRuler.y + axisRuler.h - 6));
      const ym = round(clamp(l.yMid, axisRuler.y + 18, axisRuler.y + axisRuler.h - 18));
      // Bracket ticks on spine
      svg += path(`M${axisRuler.spineX - 5} ${y0}H${axisRuler.spineX}V${y1}H${axisRuler.spineX - 5}`, `fill="none" stroke="${col}" stroke-width="${l.isFocus ? "1.4" : ".9"}" opacity=".75"`);
      if (l.isFocus) {
        svg += circle(axisRuler.spineX, ym, 5.2, `fill="${c.paper}" stroke="${focusCol}" stroke-width="1.3"`);
        svg += circle(axisRuler.spineX, ym, 2.6, `fill="${focusCol}"`);
      } else {
        svg += circle(axisRuler.spineX, ym, 2.8, `fill="${c.card}" stroke="${col}" stroke-width="1.1"`);
      }
      svg += text(l.tag, axisRuler.spineX - 11, ym - 3, 8.2, `text-anchor="end" fill="${col}" font-weight="700" letter-spacing=".8"`);
      svg += text(l.label, axisRuler.spineX - 11, ym + 7.5, 7.8, `text-anchor="end" fill="${c.pen}" font-style="italic" opacity=".88"`);
      svg += text(`${l.count} fig.`, axisRuler.spineX - 11, ym + 16.5, 7.0, `text-anchor="end" fill="${c.trim}" opacity=".75"`);
    }
    if (axisRuler.hasParadoxLoops || axisRuler.rankConsistent === false) {
      const loopCol = c.ink ? c.pen : c.loop || c.accent;
      const by = axisRuler.y + axisRuler.h - 24;
      const note = axisRuler.hasParadoxLoops ? "∞ Paradox return" : "Rank inconsistent";
      svg += rect(axisRuler.x + 8, by, axisRuler.w - 18, 17, `rx="3" fill="${c.paper}" stroke="${loopCol}" stroke-width=".85" stroke-dasharray="3 2"`);
      svg += text(note, axisRuler.x + 8 + (axisRuler.w - 18) / 2, by + 11.4, 7.4, `fill="${loopCol}" font-weight="700"`);
    }
    return group("", svg);
  }

  function renderEraAxisRailSVG(c, eraRail) {
    if (!eraRail || !eraRail.stops?.length) return "";
    const activeCol = c.ink ? c.pen : c.accent || c.trim;
    let svg = "";
    svg += rect(eraRail.x, eraRail.y, eraRail.w, eraRail.h, `rx="4" fill="${c.card}" fill-opacity=".94" stroke="${c.trim}" stroke-width=".85" stroke-opacity=".7"`);
    // Track line
    svg += path(`M${eraRail.trackX0} ${eraRail.trackY}H${eraRail.trackX1}`, `fill="none" stroke="${c.grid}" stroke-width="1.3" opacity=".8"`);
    const activeStop = eraRail.stops[eraRail.activeIndex];
    if (activeStop && eraRail.eraMode !== "cohort" && activeStop.x > eraRail.trackX0) {
      svg += path(`M${eraRail.trackX0} ${eraRail.trackY}H${activeStop.x}`, `fill="none" stroke="${activeCol}" stroke-width="2.1" opacity=".82"`);
    }
    for (const s of eraRail.stops) {
      if (s.active) {
        svg += circle(s.x, s.y, 6.4, `fill="${c.paper}" stroke="${activeCol}" stroke-width="1.25"`);
        svg += circle(s.x, s.y, 3.6, `fill="${activeCol}"`);
      } else if (s.past) {
        svg += circle(s.x, s.y, 3.2, `fill="${c.trim}" stroke="${c.paper}" stroke-width=".8" opacity=".82"`);
      } else {
        svg += circle(s.x, s.y, 3.0, `fill="${c.card}" stroke="${c.grid}" stroke-width="1.1"`);
      }
      let fs = 7.4;
      while (fs > 6.3 && estWidth(s.shortLabel, fs, s.active ? 1.05 : 1) > s.w) fs = round(fs - 0.25);
      const stopLabelCol = s.active ? c.pen : !c.dark && !c.ink ? "#5c3a16" : c.trim;
      svg += text(
        s.shortLabel,
        s.x,
        eraRail.y + eraRail.h - 5.2,
        fs,
        `fill="${stopLabelCol}" font-weight="${s.active ? 700 : 600}" opacity="${s.active ? "1" : ".96"}"`,
      );
    }
    // Right-aligned telemetry chip
    const tx = round(eraRail.x + eraRail.w - eraRail.telemetryW - 7);
    const ty = round(eraRail.y + 8);
    svg += rect(tx, ty, eraRail.telemetryW, 20, `rx="3" fill="${c.paper}" stroke="${activeCol}" stroke-width=".75" stroke-opacity=".65"`);
    svg += text(eraRail.telemetryText, tx + eraRail.telemetryW / 2, ty + 12.6, 7.5, `fill="${c.pen}" font-weight="600"`);
    return group("", svg);
  }

  function renderPortalAnchorsSVG(c, portals) {
    if (!portals || !portals.length) return "";
    let svg = "";
    for (const p of portals) {
      const col = edgeColor(c, p.kind);
      const meta = EDGE_META[p.kind] || EDGE_META.parent;
      const glyph = p.certainty === "false-belief" ? "×" : meta.glyph || (p.direction === "union" ? "=" : "→");
      if (p.pathGeom?.d) {
        svg += path(p.pathGeom.d, `fill="none" stroke="${c.paper}" stroke-width="3.6" opacity=".72"`);
        svg += path(p.pathGeom.d, `fill="none" stroke="${col}" stroke-width="1.35" stroke-dasharray="4.5 2.5" opacity=".88"`);
        if (p.pathGeom.mid && p.pathGeom.pts?.length >= 2) {
          const p0 = p.pathGeom.pts[0], p1 = p.pathGeom.pts[p.pathGeom.pts.length - 1];
          if (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 34) {
            svg += circle(p.pathGeom.mid[0], p.pathGeom.mid[1], 7.4, `fill="${c.paper}" stroke="none" opacity=".88"`);
            svg += circle(p.pathGeom.mid[0], p.pathGeom.mid[1], 6.4, `fill="${c.card}" stroke="${col}" stroke-width="1.1"`);
            svg += text(glyph, p.pathGeom.mid[0], p.pathGeom.mid[1] + 2.8, 8.4, `fill="${col}" font-weight="700"`);
          }
        }
      }
      const dashAttr = p.certainty !== "canonical" ? ' stroke-dasharray="3.5 2"' : "";
      svg += rect(p.x, p.y, p.w, p.h, `rx="5" fill="${c.card}" fill-opacity=".96" stroke="${col}" stroke-width="1.2"${dashAttr}`);
      const tabX = p.side === "right" ? p.x + p.w - 4 : p.x + 1;
      svg += rect(tabX, p.y + 1, 3, p.h - 2, `rx="1.2" fill="${col}" opacity=".9"`);
      const arrowPrefix = p.side === "left" ? "← " : p.side === "top" ? "↑ " : p.side === "bottom" ? "↓ " : "";
      const arrowSuffix = p.side === "right" ? " →" : "";
      const line1 = `${arrowPrefix}${p.targetName}${arrowSuffix}`;
      let fs1 = 8.1;
      while (fs1 > 6.8 && estWidth(line1, fs1, 1.04) > p.w - 14) fs1 = round(fs1 - 0.25);
      const y1 = p.targetBandTitle ? p.y + 11.2 : p.cy + 2.8;
      svg += text(line1, p.cx, y1, fs1, `fill="${c.pen}" font-weight="600"`);
      if (p.targetBandTitle) {
        let fs2 = 6.9;
        while (fs2 > 6.0 && estWidth(p.targetBandTitle, fs2) > p.w - 14) fs2 = round(fs2 - 0.25);
        svg += text(p.targetBandTitle, p.cx, p.y + p.h - 4.2, fs2, `fill="${c.trim}" font-style="italic" opacity=".9"`);
      }
    }
    return group("", svg);
  }

  function renderCardFormTraySVG(c, n, accent) {
    if (!n._formPills || !n._formPills.length) return "";
    let svg = "";
    const first = n._formPills[0];
    if (first.compact) {
      svg += rect(first.x, first.y, first.w, first.h, `rx="3" fill="${c.paper}" stroke="${accent}" stroke-width=".85"`);
      svg += text(first.text, first.x + first.w / 2, first.y + first.h - 2.6, 7.0, `fill="${accent}" font-weight="700"`);
      return svg;
    }
    const r = n._rect;
    if (n._formTrayY) {
      svg += path(`M${round(r.x + 7)} ${round(n._formTrayY - 2.5)}H${round(r.x + r.w - 6)}`, `fill="none" stroke="${c.grid}" stroke-width=".6" opacity=".6"`);
    }
    for (const pill of n._formPills) {
      const col = formToneColor(c, pill.tone);
      const dash = pill.dashed ? ' stroke-dasharray="2.5 1.8"' : "";
      svg += rect(pill.x, pill.y, pill.w, pill.h, `rx="3" fill="${c.paper}" stroke="${col}" stroke-width=".75"${dash}`);
      svg += text(pill.text, pill.x + pill.w / 2, pill.y + pill.h - 3.2, 7.3, `fill="${c.pen}" font-weight="500"`);
    }
    return svg;
  }

  function render(c, geo, geom, dataOrOpts, maybeOpts) {
    let data = dataOrOpts;
    let opts = maybeOpts;
    if (
      opts === undefined &&
      dataOrOpts &&
      typeof dataOrOpts === "object" &&
      !("assets" in dataOrOpts) &&
      !("geography" in dataOrOpts) &&
      !("styles" in dataOrOpts)
    ) {
      opts = dataOrOpts;
      data = null;
    }
    opts = opts || {};

    const disp = opts.displayOpts || null;
    const zoomRatio = opts.zoomRatio ?? 1;
    const showBands = c.layers.bands && (!disp || disp.boundaries !== false);
    const showGrid = c.layers.grid && (!disp || disp.terrain !== false);
    const showEdges = c.layers.edges && (!disp || disp.networks !== false);
    const showUnions = c.layers.unions && (!disp || disp.networks !== false);
    const forceOnto = geom._dynamic?.edgeLens === "ontological";
    const showOverlays = showEdges && (forceOnto || !disp || disp.genealogyOverlays !== false);
    const showEdgeLabels = !!(disp && disp.edgeLabels === true);
    const showNodes = c.layers.nodes && (!disp || disp.settlements !== false);
    const showAnns = c.layers.annotations && (!disp || disp.titles !== false);

    let defs = "";
    if (geom.standard >= 3) {
      const grain = geom.standard !== 4 && c.layers.texture && (!disp || disp.terrain !== false) && data?.assets?.grain ? paperGrain(c, data) : "";
      return scene.toSVG(buildPlate(c, geo, geom, opts), c, null, opts) + grain;
    }
    let out = rect(0, 0, world[2], world[3], `fill="${c.paper}"`);

    if (showGrid) {
      let lines = "";
      for (let x = 70; x < world[2]; x += 70) lines += `M${x} 14V${world[3] - 14}`;
      for (let y = 60; y < world[3]; y += 60) lines += `M14 ${y}H${world[2] - 14}`;
      out += path(lines, `fill="none" stroke="${c.grid}" stroke-width=".4" opacity="${c.dark ? ".15" : ".13"}"`);
    }

    if (geom.axisRuler) {
      out += renderGenerationAxisSVG(c, geom.axisRuler);
    }

    if (showBands && geom.bands.length) {
      let bandSvg = "";
      for (let i = 0; i < geom.bands.length; i++) {
        const b = geom.bands[i];
        const w = b.right - b.left, h = b.bottom - b.top;
        const fill = b.tint || (i % 2 ? c.bandAlt : c.band);
        const op = b.tint ? (c.dark ? ".14" : ".12") : c.ink ? ".32" : c.dark ? ".52" : ".40";
        const accentCol = b.tint && !c.ink ? b.tint : c.trim;
        bandSvg += rect(b.left, b.top, w, h, `rx="6" fill="${fill}" opacity="${op}"`);
        bandSvg += rect(b.left, b.top, w, 2.6, `rx="1.3" fill="${accentCol}" opacity="${c.ink ? ".65" : ".8"}"`);
        bandSvg += rect(
          b.left,
          b.top,
          w,
          h,
          `rx="6" fill="none" stroke="${b.tint || c.grid}" stroke-width="${b.kind === "world" ? "1.05" : ".75"}" stroke-dasharray="${b.kind === "program" ? "5 3" : "none"}" opacity="${c.dark ? ".48" : ".42"}"`,
        );
        const lblUpper = b.label.toUpperCase();
        const hdrSize = estWidth(lblUpper, 9.0) + lblUpper.length * 1.1 > w - 20 ? 7.8 : 9.0;
        const track = hdrSize > 8.2 ? 1.2 : 0.7;
        const bandLabelCol =
          c.ink
            ? c.pen
            : !c.dark
              ? scene.luminance(accentCol) > 0.24
                ? scene.colorMix(accentCol, c.pen, 0.42)
                : accentCol
              : scene.luminance(accentCol) < 0.36
                ? scene.colorMix(accentCol, c.pen, 0.38)
                : accentCol;
        bandSvg += text(
          lblUpper,
          b.left + 10,
          b.top + 16,
          hdrSize,
          `text-anchor="start" fill="${bandLabelCol}" font-weight="700" letter-spacing="${track}" opacity="1"`,
        );
      }
      out += group("", bandSvg);
    }

    const art = showAnns && vignettes(c, geo, geom);
    if (art) out += scene.toSVG(art, c, null, opts);

    // Identity capsules behind edges & cards
    if (showOverlays && geom.capsules?.length) {
      let capSvg = "";
      const capCol = c.ink ? c.pen : c.special || c.accent;
      for (const cap of geom.capsules) {
        capSvg += rect(cap.x, cap.y, cap.w, cap.h, `rx="8" fill="${capCol}" fill-opacity="${c.ink ? ".06" : c.dark ? ".14" : ".09"}" stroke="${capCol}" stroke-width="1" stroke-dasharray="4 2.5" stroke-opacity=".55"`);
      }
      out += group("", capSvg);
    }

    if (showUnions && geom.unions.length) {
      let unionSvg = "";
      for (const u of geom.unions) {
        if (u._hidden) continue;
        const col = unionColor(c, u.kind, u.color);
        const baseOp = u.certainty === "false-belief" ? 0.45 : u.certainty === "disputed" ? 0.65 : u.certainty === "inferred" ? 0.76 : 0.92;
        const uScale = u._opacity !== undefined ? u._opacity : 1;
        const op = u._opacity !== undefined ? String(round(baseOp * uScale * 10) / 10) : u.certainty === "false-belief" ? ".45" : u.certainty === "disputed" ? ".65" : u.certainty === "inferred" ? ".76" : ".92";
        const pDash = u.kind === "liaison" || u.kind === "secret" || u.certainty !== "canonical" ? ' stroke-dasharray="4.5 2.5"' : "";
        let itemSvg = "";
        for (const seg of u.partnerSegs) {
          if (u.bridge) itemSvg += path(seg.d, `fill="none" stroke="${c.paper}" stroke-width="${(u.weight ?? 2.6) + 3}"`);
          if (u.kind === "marriage" && u.certainty === "canonical") {
            itemSvg += path(seg.d, `fill="none" stroke="${col}" stroke-width="${u.weight ?? 2.6}" opacity="${op}"`);
            itemSvg += path(seg.d, `fill="none" stroke="${c.paper}" stroke-width=".9" opacity="${uScale < 0.99 ? op : ".95"}"`);
          } else {
            itemSvg += path(seg.d, `fill="none" stroke="${col}" stroke-width="${u.weight ?? 1.6}" opacity="${op}"${pDash}`);
          }
        }
        if (u.childDropD) {
          const dropCol = c.ink ? c.pen : u.kind === "breeding" ? c.special : u.kind === "secret" ? c.accent : c.blood;
          const dropDash = u.certainty === "canonical" && u.kind !== "secret" ? "" : ' stroke-dasharray="5 3"';
          itemSvg += path(u.childDropD, `fill="none" stroke="${dropCol}" stroke-width="1.45" opacity="${op}"${dropDash}`);
          for (const cs of u.childSegs) {
            itemSvg += arrowSVG(cs.end, cs.down ? Math.PI / 2 : -Math.PI / 2, dropCol, 4.4);
          }
        }
        const [ux, uy] = u.at;
        const gCh = u.certainty === "false-belief" ? "×" : UNION_GLYPH[u.kind] || "=";
        itemSvg += circle(ux, uy, 8.9, `fill="${c.paper}" stroke="none" opacity="${uScale < 0.99 ? op : ".86"}"`);
        itemSvg += circle(ux, uy, 7.6, `fill="${c.card}" stroke="${col}" stroke-width="1.35" opacity="${op}"`);
        itemSvg += text(gCh, ux, uy + 3.4, 9.8, `fill="${col}" font-weight="700" opacity="${op}"`);
        if (u.label && (showEdgeLabels || u.pinLabel)) {
          itemSvg += text(
            u.label,
            ux,
            uy - 10.5,
            7.8,
            `fill="${col}" font-style="italic" paint-order="stroke" stroke="${c.paper}" stroke-width="2.6" opacity=".9"`,
          );
        }
        unionSvg += uScale < 0.99 ? group(`opacity="${round(uScale * 10) / 10}"`, itemSvg) : itemSvg;
      }
      out += group("", unionSvg);
    }

    if (showEdges && geom.edges.length) {
      let edgeSvg = "";
      // Draw structural edges first, then overlays on top with subtle crossing halos
      const ordered = [...geom.edges].sort((a, b) => (a._overlay ? 1 : 0) - (b._overlay ? 1 : 0));
      for (const e of ordered) {
        if (e._hidden) continue;
        if ((e.minZoom ?? 1) > zoomRatio) continue;
        if (e._overlay && !showOverlays) continue;
        const meta = EDGE_META[e.kind] || EDGE_META.parent;
        const col = edgeColor(c, e.kind);
        const eScale = e._opacity !== undefined ? e._opacity : 1;
        const op = e.certainty === "false-belief" ? ".48" : e.certainty === "disputed" ? ".66" : e.certainty === "inferred" ? ".78" : ".92";
        const dashArr = e.certainty === "disputed" ? [3, 3] : e.dotted ? [1.5, 3] : meta.dash;
        const dashAttr = dashArr ? ` stroke-dasharray="${dashArr.join(" ")}"` : "";
        const widthBump = e._paradoxLoop ? 0.35 : 0;
        let itemSvg = "";
        // Subtle paper bridge halo on overlays, routed corridors & paradox loops so crossings read cleanly
        if (e._overlay || e._paradoxLoop || (e.via && e.via.length >= 2)) {
          itemSvg += path(e.d, `fill="none" stroke="${c.paper}" stroke-width="${round(meta.width + widthBump + 2.6)}" opacity=".72"`);
        }
        if (e.kind === "bootstrap" || e.kind === "identity") {
          itemSvg += path(e.d, `fill="none" stroke="${col}" stroke-width="${round(meta.width + widthBump + 1.4)}" opacity="${op}"${dashAttr}`);
          itemSvg += path(e.d, `fill="none" stroke="${c.paper}" stroke-width="1.0" opacity=".92"`);
        } else {
          itemSvg += path(e.d, `fill="none" stroke="${col}" stroke-width="${round(meta.width + widthBump)}" opacity="${op}"${dashAttr}`);
        }
        if (meta.arrow) {
          itemSvg += arrowSVG(e.end, e.angle, col, e.kind === "bootstrap" || e.kind === "time-loop" ? 5.8 : 4.8);
        }
        const glyph = e.certainty === "false-belief" ? "×" : meta.glyph;
        if (glyph) {
          itemSvg += circle(e.mid[0], e.mid[1], 8.8, `fill="${c.paper}" stroke="none" opacity=".86"`);
          itemSvg += circle(e.mid[0], e.mid[1], 7.5, `fill="${c.card}" stroke="${col}" stroke-width="1.3" opacity="${op}"`);
          itemSvg += text(glyph, e.mid[0], e.mid[1] + 3.3, 9.6, `fill="${col}" font-weight="700" opacity="${op}"`);
        }
        if (showEdgeLabels || e.pinLabel) {
          const lbl = e.label || (e.certainty === "inferred" ? "inferred" : e.certainty === "disputed" ? "disputed" : "");
          if (lbl) {
            const ly = glyph ? e.mid[1] - 10.5 : e.mid[1] - 5;
            itemSvg += text(
              lbl,
              e.mid[0],
              ly,
              7.8,
              `fill="${col}" font-style="italic" paint-order="stroke" stroke="${c.paper}" stroke-width="2.6" opacity=".92"`,
            );
          }
        }
        edgeSvg += eScale < 0.99 ? group(`opacity="${round(eScale * 10) / 10}"`, itemSvg) : itemSvg;
      }
      out += group("", edgeSvg);
    }

    if (geom.portals?.length) {
      out += renderPortalAnchorsSVG(c, geom.portals);
    }

    if (showNodes && geom.nodes.length) {
      let nodeSvg = "";
      for (const n of geom.nodes) {
        if (n._hidden) continue;
        if ((n.minZoom ?? 1) > zoomRatio) continue;
        const r = n._rect;
        const accent = !c.ink && n._houseObj?.color ? n._houseObj.color : n.kind === "god" ? c.divine : n.kind === "paradox" ? c.loop : n.kind === "composite" ? c.special : c.trim;
        const isErased = n.status === "erased";
        const isUncertain = n.status === "inferred" || n.status === "disputed";
        const cardOp =
          n._opacity !== undefined
            ? String(round(n._opacity * 100) / 100)
            : isErased
              ? ".68"
              : "1";
        const dashedFuture = n._eraState === "future" || n._dissolved;
        const borderDash = isErased || dashedFuture ? ' stroke-dasharray="4 2.5"' : isUncertain ? ' stroke-dasharray="2.5 2"' : "";
        const strokeCol = n.kind === "god" ? c.divine : n.kind === "paradox" ? c.loop : n.major ? c.pen : c.cardBorder;
        const sw = n.major ? 1.55 : 1.05;
        const rx = n.kind === "god" || n.kind === "ai" ? 2 : n.kind === "paradox" ? 9 : 4.5;

        let card = "";
        if (!c.ink) {
          card += rect(r.x + 1.4, r.y + 1.8, r.w, r.h, `rx="${rx}" fill="${c.fade}" opacity="${c.dark ? ".35" : ".12"}"`);
        }
        if (n._isFocus) {
          const focusCol = c.ink ? c.pen : c.accent || c.trim;
          card += rect(r.x - 3.4, r.y - 3.4, r.w + 6.8, r.h + 6.8, `rx="${rx + 2.5}" fill="none" stroke="${focusCol}" stroke-width="2" opacity=".92"`);
        } else if (n._eraState === "active") {
          card += rect(r.x - 2.2, r.y - 2.2, r.w + 4.4, r.h + 4.4, `rx="${rx + 1.8}" fill="none" stroke="${accent}" stroke-width="1.35" opacity=".76"`);
        }
        const paint = cardPaint(c, n, accent);
        card += rect(r.x, r.y, r.w, r.h, `rx="${rx}" fill="${paint.face}" stroke="${strokeCol}" stroke-width="${sw}"${borderDash}`);
        if (n.kind === "god" || n.kind === "paradox" || n.kind === "clone") {
          card += rect(
            r.x - 2.2,
            r.y - 2.2,
            r.w + 4.4,
            r.h + 4.4,
            `rx="${rx + 1.5}" fill="none" stroke="${accent}" stroke-width=".75" stroke-dasharray="${n.kind === "clone" ? "3 2" : "none"}" opacity=".75"`,
          );
        }
        const barFill = n.solid ? paint.text : accent;
        const barOp = n.solid ? ".38" : c.ink ? ".7" : ".9";
        card += rect(r.x + 1, r.y + 1, 3.8, r.h - 2, `rx="1.5" fill="${barFill}" opacity="${barOp}"`);
        if (n.kind === "composite") {
          card += rect(r.x + r.w - 4.8, r.y + 1, 3.8, r.h - 2, `rx="1.5" fill="${n.solid ? paint.text : c.ink ? c.pen : c.water}" opacity="${n.solid ? ".42" : ".85"}"`);
        }
        const badgeGlyph =
          n.kind === "god"
            ? "✶"
            : n.kind === "composite"
              ? "⊕"
              : n.kind === "clone"
                ? "◎"
                : n.kind === "paradox"
                  ? "∞"
                  : n.kind === "ai"
                    ? "◈"
                    : isUncertain
                      ? "?"
                      : isErased
                        ? "◌"
                        : "";
        if (badgeGlyph) {
          const badgeFill = n.solid ? paint.text : accent;
          card += text(badgeGlyph, r.x + r.w - 9, r.y + 10.5, 9.2, `fill="${badgeFill}" font-weight="700" opacity=".96"`);
        }

        const nameY = r.nameY ?? (r.sub ? r.y + (n.major ? 14.8 : 13.8) : r.cy + 3.6);
        const subY = r.subY ?? (r.y + r.h - 5.6);
        const nameSize = r.nameSize || (n.major ? 10.4 : 9.5);
        const subSize = r.subSize || 8.8;
        const subCol = paint.sub;
        card += text(r.displayName || n.name, r.cx + 1.5, nameY, nameSize, `fill="${paint.text}" font-weight="${n.major ? 700 : 600}"`);
        if (r.sub) {
          card += text(r.sub, r.cx + 1.5, subY, subSize, `fill="${subCol}" font-style="italic" opacity=".96"`);
        }
        if (n._formPills?.length) {
          card += renderCardFormTraySVG(c, n, accent);
        }
        nodeSvg += group(`opacity="${cardOp}"`, card);
      }
      out += group("", nodeSvg);
    }

    if (showAnns && geom.annotations.length) {
      let annSvg = "";
      for (const a of geom.annotations) {
        if ((a.minZoom ?? 1) > zoomRatio) continue;
        const [ax, ay] = a.at;
        const col = a.kind === "paradox" ? c.loop : a.kind === "warning" ? c.accent : c.trim;
        annSvg += rect(ax, ay, a.width, a.h, `rx="4" fill="${c.card}" fill-opacity=".92" stroke="${col}" stroke-width=".95" stroke-dasharray="${a.kind === "paradox" ? "4 2" : "none"}"`);
        let ty = ay + 12;
        if (a.title) {
          annSvg += text(a.title.toUpperCase(), ax + 8, ty, 7.8, `text-anchor="start" fill="${col}" letter-spacing=".8"`);
          ty += 11;
        }
        for (const line of a.lines) {
          annSvg += text(line, ax + 8, ty, 7.8, `text-anchor="start" fill="${c.pen}" font-style="italic" opacity=".88"`);
          ty += 10.5;
        }
      }
      out += group("", annSvg);
    }

    if (geom.eraRail) {
      out += renderEraAxisRailSVG(c, geom.eraRail);
    }

    if (c.layers.texture && (!disp || disp.terrain !== false) && data?.assets?.grain) {
      defs +=
        `<pattern id="gGrain" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${data.assets.grain}" width="256" height="256" opacity=".32"/></pattern>` +
        `<radialGradient id="gFade"><stop offset="72%" stop-color="${c.fade}" stop-opacity="0"/><stop offset="100%" stop-color="${c.fade}" stop-opacity=".16"/></radialGradient>`;
      out += rect(0, 0, world[2], world[3], 'fill="url(#gGrain)"') + rect(0, 0, world[2], world[3], 'fill="url(#gFade)"');
    }

    return (defs ? `<defs>${defs}</defs>` : "") + out;
  }

  function activeLegendItems(c, geo, opts = {}) {
    if (!geo) return [];
    if (geo.standard >= 3) return plateLegend(c, geo, opts);
    const disp = opts.displayOpts || null;
    const forceOnto = geo._dynamic?.edgeLens === "ontological";
    const showOverlays = forceOnto || !disp || disp.genealogyOverlays !== false;
    const seen = new Set();
    const items = [];
    const kl = geo.keyLabels || {};
    const push = (kind, glyph, label, col) => {
      if (!glyph || seen.has(kind)) return;
      seen.add(kind);
      items.push({ kind, glyph, label, color: col });
    };
    const uList = (geo.unions || []).filter((u) => !u._hidden);
    const eList = (geo.edges || []).filter((e) => !e._hidden);
    const nList = (geo.nodes || []).filter((n) => !n._hidden);
    const hasUnion = (k) => uList.some((u) => u.kind === k);
    const hasEdge = (k) => eList.some((e) => e.kind === k && (showOverlays || !isOverlayEdge(e)));

    if (hasUnion("marriage") || hasEdge("marriage")) push("marriage", "=", kl.marriage || "union", unionColor(c, "marriage"));
    if (hasUnion("liaison") || hasEdge("liaison") || hasEdge("recursive-liaison")) push("liaison", "≈", kl.liaison || kl["recursive-liaison"] || "liaison", unionColor(c, "liaison"));
    if (hasEdge("biological")) push("biological", "•", kl.biological || "biological", edgeColor(c, "biological"));
    if (hasEdge("secret-parent") || hasUnion("secret")) push("secret-parent", "?", kl["secret-parent"] || kl.secret || "secret", edgeColor(c, "secret-parent"));
    if (hasEdge("identity")) push("identity", "≡", kl.identity || "identity", edgeColor(c, "identity"));
    if (hasEdge("substitution")) push("substitution", "⇄", kl.substitution || "takes the place of", edgeColor(c, "substitution"));
    if (hasEdge("composite") || nList.some((n) => n.kind === "composite")) push("composite", "⊕", kl.composite || "fusion", edgeColor(c, "composite"));
    if (hasEdge("possession")) push("possession", "✦", kl.possession || "possession", edgeColor(c, "possession"));
    if (hasEdge("bootstrap") || hasEdge("time-loop") || nList.some((n) => n.kind === "paradox")) push("paradox", "∞", kl.bootstrap || kl["time-loop"] || "paradox", edgeColor(c, "bootstrap"));
    if (hasEdge("reincarnation")) push("reincarnation", "↻", kl.reincarnation || "reincarnation", edgeColor(c, "reincarnation"));
    if (hasEdge("world-split") || hasUnion("crossworld")) push("world-split", "⑂", kl["world-split"] || kl.crossworld || "split", edgeColor(c, "world-split"));
    if (hasEdge("eugenics") || hasUnion("breeding")) push("eugenics", "◈", kl.eugenics || kl.breeding || "eugenics", edgeColor(c, "eugenics"));
    if (hasEdge("clone") || nList.some((n) => n.kind === "clone")) push("clone", "◎", kl.clone || "clone", edgeColor(c, "clone"));
    if (hasEdge("divine") || nList.some((n) => n.kind === "god")) push("divine", "✶", kl.divine || "divine", edgeColor(c, "divine"));
    if (hasEdge("adoptive") || hasEdge("foster")) push("adoptive", "◇", kl.adoptive || kl.foster || "adoptive", edgeColor(c, "adoptive"));
    if (hasEdge("ancestor")) push("ancestor", "⋮", kl.ancestor || "ancestor", edgeColor(c, "ancestor"));
    if (hasEdge("kin")) push("kin", "∼", kl.kin || "kin", edgeColor(c, "kin"));
    if (hasEdge("creation")) push("creation", "✧", kl.creation || "created", edgeColor(c, "creation"));
    if (hasEdge("reclone")) push("reclone", "◎", kl.reclone || "re-cloning", edgeColor(c, "reclone"));
    if (hasEdge("memory-transfer")) push("memory-transfer", "◈", kl["memory-transfer"] || "memory transfer", edgeColor(c, "memory-transfer"));
    if (hasEdge("blood-imprint")) push("blood-imprint", "◆", kl["blood-imprint"] || "blood-imprint", edgeColor(c, "blood-imprint"));
    if (hasEdge("doppelganger")) push("doppelganger", "≡", kl.doppelganger || "doppelganger", edgeColor(c, "doppelganger"));
    if (hasEdge("counterpart")) push("counterpart", "⇄", kl.counterpart || "counterpart", edgeColor(c, "counterpart"));
    if (hasEdge("oath")) push("oath", "❖", kl.oath || "oath", edgeColor(c, "oath"));
    if (hasEdge("patronage")) push("patronage", "§", kl.patronage || "patronage", edgeColor(c, "patronage"));
    if (hasEdge("professed")) push("professed", "†", kl.professed || "professed", edgeColor(c, "professed"));
    if (hasEdge("command")) push("command", "♛", kl.command || "command", edgeColor(c, "command"));
    if (hasEdge("service")) push("service", "⛨", kl.service || "service", edgeColor(c, "service"));
    if (hasEdge("office")) push("office", "▲", kl.office || "office", edgeColor(c, "office"));
    if (hasEdge("membership")) push("membership", "▪", kl.membership || "membership", edgeColor(c, "membership"));
    if (hasEdge("alliance")) push("alliance", "↔", kl.alliance || "alliance", edgeColor(c, "alliance"));
    if (hasEdge("betrayal")) push("betrayal", "⚡", kl.betrayal || "betrayal", edgeColor(c, "betrayal"));
    if (hasEdge("enmity")) push("enmity", "✕", kl.enmity || "enmity", edgeColor(c, "enmity"));
    if (hasEdge("killing")) push("killing", "⚔", kl.killing || "killing", edgeColor(c, "killing"));
    if (hasEdge("dealing")) push("dealing", "⇌", kl.dealing || "dealing", edgeColor(c, "dealing"));
    if (hasEdge("rescue")) push("rescue", "✚", kl.rescue || "rescue", edgeColor(c, "rescue"));
    if (hasEdge("disguise")) push("disguise", "◌", kl.disguise || "disguise", edgeColor(c, "disguise"));
    if (hasEdge("sibling")) push("sibling", "∼", kl.sibling || "sibling", edgeColor(c, "sibling"));
    if (hasEdge("worship")) push("worship", "☼", kl.worship || "worship", edgeColor(c, "worship"));
    if (hasEdge("succession")) push("succession", "♕", kl.succession || "succeeds to office", edgeColor(c, "succession"));
    if (hasEdge("rebirth")) push("rebirth", "↻", kl.rebirth || "reborn into", edgeColor(c, "rebirth"));
    const incest = hasUnion("incest");
    const believed = eList.some((e) => e.certainty === "false-belief") || uList.some((u) => u.certainty === "false-belief");
    if (incest || believed) push("incest", "×", kl.incest || (incest && believed ? "incest or false belief" : incest ? "incest" : "false belief"), unionColor(c, "incest"));
    return items;
  }

  function ornament(c, data, opts = {}) {
    const disp = opts.displayOpts || null;
    if (disp && (disp.ornament === false || disp.ornaments === false)) return "";
    const geom = opts.geom || null;
    if (data.geography?.standard >= 3 && (!geom || geom.standard >= 3)) return scene.toSVG(drawPlateFrame(c, data, opts), c, null, opts);
    const dyn = geom && geom._dynamic && !geom._dynamic.isCanonical ? geom._dynamic : null;
    let out = "";
    if (c.layers.frame) {
      out +=
        path("M0 0H1400V960H0ZM7 7V953H1393V7Z", `fill="${c.paper}" fill-rule="evenodd" stroke="none"`) +
        rect(7, 7, 1386, 946, `fill="none" stroke="${c.pen}" stroke-width="${c.modern ? "1.3" : "1.8"}"`) +
        rect(12, 12, 1376, 936, `fill="none" stroke="${c.trim}" stroke-width=".7" opacity=".75"`);
    }
    if (c.layers.cartouche && data.geography?.cartouche) {
      const [cx, cy] = data.geography.cartouche;
      const title = data.name;
      const rawSub = (data.title && data.title !== data.name ? data.title + " · " : "") + "Genealogy";
      const baseSub =
        rawSub.toLowerCase() === String(title || "").toLowerCase()
          ? data.author
            ? `${data.author} · Lineage & Pedigree`
            : "Lineage & Pedigree"
          : rawSub;
      const sub = dyn?.subtitleOverride || data.geography.subtitle || baseSub;
      const subW = estWidth(sub.toUpperCase(), 8.0) + sub.length * 1.4;
      const boxW = Math.min(540, Math.max(210, Math.max(estWidth(title, 15, 1.05), subW) + 38));
      const boxH = 44;
      const x = round(cx - boxW / 2), y = round(cy - boxH / 2);
      out += group(
        "",
        rect(x, y, boxW, boxH, `rx="4" fill="${c.card}" fill-opacity=".96" stroke="${c.pen}" stroke-width="1.3"`) +
          rect(x + 3.5, y + 3.5, boxW - 7, boxH - 7, `rx="2.5" fill="none" stroke="${c.trim}" stroke-width=".65"`) +
          text(title, cx, y + 20, 14.2, `fill="${c.pen}" font-weight="700"`) +
          text(sub.toUpperCase(), cx, y + 34.5, 8.0, `fill="${c.trim}" letter-spacing="1.35"`),
      );
    }
    // Compact House / Lineage bar (left) + Auto-Generated Active Edge-Glyph Legend (right) inside bottom neatline.
    // Wraps edge-glyph pills cleanly onto a stacked row when houses + active edge kinds exceed one line.
    const houses = dyn && geom?.houses ? geom.houses : data.geography?.houses || [];
    if (c.layers.frame) {
      const keySource = dyn && geom ? geom : data.geography;
      const keyItems = activeLegendItems(c, keySource, opts);
      const houseEntries = houses.map((h) => ({
        h,
        w: round(estWidth(h.name, 7.9) + 21),
      }));
      const keyEntries = keyItems.map((it) => ({
        it,
        w: round(estWidth(it.label, 7.7) + 23),
      }));
      const houseSingleW = houseEntries.reduce((sum, e, i) => sum + e.w + (i ? 5.5 : 0), 0);
      const keySingleW = keyEntries.reduce((sum, e, i) => sum + e.w + (i ? 4.5 : 0), 0);
      const fitsSingleRow =
        24 + houseSingleW <= 1376 &&
        (!keyEntries.length || (houses.length ? 24 + houseSingleW + 10 : 24) + keySingleW <= 1376);

      let pills = "";
      const drawHousePill = (x, y, h, w, pillH, fontSize) => {
        const col = !c.ink && h.color ? h.color : c.trim;
        const top = round(y - pillH + 4);
        const cy = round(top + pillH / 2);
        return (
          rect(x, top, w, pillH, `rx="3" fill="${c.card}" fill-opacity=".94" stroke="${c.grid}" stroke-width=".65"`) +
          circle(x + 7.5, cy, 3.1, `fill="${col}"`) +
          text(h.name, x + 14.5, round(cy + fontSize * 0.34), fontSize, `text-anchor="start" fill="${c.pen}"`)
        );
      };
      const drawKeyPill = (x, y, it, w, pillH, fontSize) => {
        const top = round(y - pillH + 4);
        const cy = round(top + pillH / 2);
        const badgeR = pillH >= 15 ? 5.1 : 4.7;
        return (
          rect(x, top, w, pillH, `rx="3" fill="${c.card}" fill-opacity=".94" stroke="${it.color}" stroke-opacity=".55" stroke-width=".7"`) +
          circle(x + 8.5, cy, badgeR, `fill="${c.paper}" stroke="${it.color}" stroke-width=".95"`) +
          text(it.glyph, x + 8.5, round(cy + 2.4), pillH >= 15 ? 7.3 : 7.0, `fill="${it.color}" font-weight="700"`) +
          text(it.label, x + 16.5, round(cy + fontSize * 0.34), fontSize, `text-anchor="start" fill="${c.pen}"`)
        );
      };

      if (fitsSingleRow) {
        let hx = 24;
        const y = 937;
        for (const { h, w } of houseEntries) {
          pills += drawHousePill(hx, y, h, w, 15, 7.9);
          hx += w + 5.5;
        }
        if (keyEntries.length) {
          let kx = round(1376 - keySingleW);
          for (const { it, w } of keyEntries) {
            pills += drawKeyPill(kx, y, it, w, 15, 7.7);
            kx += w + 4.5;
          }
        }
      } else {
        const pillH = 14;
        const rowGap = 3.5;
        const packRows = (entries, gap, maxW) => {
          const rows = [];
          let cur = [], curW = 0;
          for (const entry of entries) {
            const nextW = curW + (cur.length ? gap : 0) + entry.w;
            if (cur.length && nextW > maxW) {
              rows.push({ items: cur, totalW: curW });
              cur = [entry];
              curW = entry.w;
            } else {
              cur.push(entry);
              curW = nextW;
            }
          }
          if (cur.length) rows.push({ items: cur, totalW: curW });
          return rows;
        };
        const houseRows = packRows(houseEntries, 5.0, 1352);
        const keyRows = packRows(keyEntries, 4.5, 1352);
        // Bottom-most row(s): houses left-aligned; directly above: edge-glyph legend right-aligned.
        let curY = 939;
        for (let r = houseRows.length - 1; r >= 0; r--) {
          let hx = 24;
          for (const { h, w } of houseRows[r].items) {
            pills += drawHousePill(hx, curY, h, w, pillH, 7.7);
            hx += w + 5.0;
          }
          curY = round(curY - pillH - rowGap);
        }
        for (let r = keyRows.length - 1; r >= 0; r--) {
          let kx = round(1376 - keyRows[r].totalW);
          for (const { it, w } of keyRows[r].items) {
            pills += drawKeyPill(kx, curY, it, w, pillH, 7.5);
            kx += w + 4.5;
          }
          curY = round(curY - pillH - rowGap);
        }
      }
      if (pills) out += group("", pills);
    }
    return out;
  }

  return Object.assign(render, {
    render,
    prepare,
    ornament,
    activeLegendItems,
    normalizeDynamicView,
    dynamicViewKey,
    describeControls,
    resolveDynamicMeta,
    resolveActiveForm,
    runCorridorRouter,
    edgeMatchesLens,
    unionMatchesLens,
    EDGE_META,
    EDGE_LENS_META,
    FORM_KIND_META,
    UNION_GLYPH,
    isOverlayEdge,
    edgeColor,
    unionColor,
    cardRect,
    plateCard,
    nameRect,
    placeEvidence,
    plateWidth,
    plateNote,
    plateKey,
    plateKind,
    kindsOf,
    figureOf,
    oneFigure,
    unsigned,
    plateMark,
    plateArc,
    platePort,
    buildPlate,
    buildPlateFocus,
    drawPlateFrame,
    PLATE,
    PLATE_SIGN,
    vignettes,
    cardPaint,
    otherNames,
    estWidth,
  });
})(
  typeof module !== "undefined" ? require("./base") : AtlasBase,
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasScene : AtlasScene,
);
if (typeof module !== "undefined") module.exports = AtlasGenealogy;
