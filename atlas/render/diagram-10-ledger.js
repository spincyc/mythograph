// Mythograph v3 Diagram Archetype 10: "ledger" (Transfer & Consequence Ledger)
// Pure AtlasScene declarative vector renderer with 100% SVG/Canvas2D parity across Folio, Obsidian & Ink themes.
// Strictly separates valuations/offers/claims from verified custody transfers and never manufactures
// false numeric totals when values are qualitative or opening balances are unknown.
((sceneMod, registry) => {
  "use strict";
  if (!sceneMod || !registry) return;

  const S = sceneMod;
  const { W, H, num, r1, r2, luminance, estWidth, wrapText, fitText, truncate, drawPlateChrome } = S;

  const ACCOUNT_PALETTE = [
    "#1f5a7a", // archival sapphire
    "#2b6144", // deep viridian
    "#9c2f24", // cinnabar red
    "#7c4d1a", // burnt umber
    "#6a3a7a", // royal plum
    "#3a5f6b", // maritime teal
  ];

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, num(v, lo)));
  }

  function upperWidth(str, size, ls = 0) {
    return estWidth(str, size, { ls }) * 1.13;
  }

  function cleanStr(v, fb = "") {
    if (v === undefined || v === null) return fb;
    const s = String(v).trim();
    return s || fb;
  }

  function slugId(str, fb = "acct") {
    const s = cleanStr(str, fb)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return s || fb;
  }

  function normKind(raw) {
    const k = cleanStr(raw, "transfer").toLowerCase().replace(/[\s_]+/g, "-");
    if (k === "transfer" || k === "payment" || k === "custody" || k === "settlement" || k === "delivery") return "transfer";
    if (k === "seized" || k === "confiscated" || k === "plundered" || k === "taken") return "seized";
    if (k === "forfeited" || k === "surrendered" || k === "lost" || k === "penalty") return "forfeited";
    if (k === "offer" || k === "promise" || k === "pledge" || k === "reward" || k === "bounty") return "offer";
    if (k === "valuation" || k === "price" || k === "appraisal" || k === "quote") return "valuation";
    if (k === "claim" || k === "entitlement" || k === "debt" || k === "disputed" || k === "contested") return "claim";
    if (k === "observation" || k === "audit" || k === "inspection" || k === "sighting") return "observation";
    if (k === "consequence" || k === "outcome" || k === "effect" || k === "action") return "consequence";
    return "transfer";
  }

  function normEvidence(raw) {
    const e = cleanStr(raw, "primary").toLowerCase();
    if (e === "secondary" || e === "inferred" || e === "disputed") return e;
    return "primary";
  }

  function isCustodyTransfer(e) {
    return e.kind === "transfer" || e.kind === "seized" || e.kind === "forfeited";
  }

  function isClaimOrOffer(e) {
    return e.kind === "offer" || e.kind === "valuation" || e.kind === "claim" || e.disputed;
  }

  function isDisputedKind(e) {
    return e.kind === "claim" || e.kind === "seized" || e.kind === "forfeited" || e.disputed || e.evidence === "disputed";
  }

  function kindSpec(kind, T) {
    const map = {
      transfer: { label: "TRANSFER", code: "DR/CR", color: T.accent3, glyph: "pair", dash: null },
      seized: { label: "SEIZED", code: "SEIZE", color: T.accent, glyph: "barb", dash: null },
      forfeited: { label: "FORFEITED", code: "FORF", color: T.accent, glyph: "barb", dash: [5, 2.5] },
      offer: { label: "OFFER", code: "OPEN", color: T.highlight, glyph: "bracket", dash: [4.5, 3] },
      valuation: { label: "VALUATION", code: "VAL", color: T.trim, glyph: "bracket", dash: [3.5, 2.5] },
      claim: { label: "CLAIM", code: "CLAIM", color: T.accent4, glyph: "claim", dash: [4, 2.2] },
      observation: { label: "OBSERVATION", code: "OBS", color: T.accent2, glyph: "eye", dash: [2.2, 2.6] },
      consequence: { label: "CONSEQUENCE", code: "SEQ", color: T.accent2, glyph: "step", dash: null },
    };
    const info = map[kind] || map.transfer;
    const stroke = T.ink ? "#181818" : T.stroke(info.color);
    const fill = T.ink ? (kind === "transfer" ? "#e4e4e4" : "#f7f7f7") : T.fill(info.color);
    const text = T.ink ? "#141414" : T.text(info.color);
    return { ...info, stroke, fill, text };
  }

  function formatAmount(amount, unit, qualitative) {
    if (amount === null || amount === undefined || !Number.isFinite(amount)) {
      return qualitative ? String(qualitative) : "Qualitative";
    }
    const nStr = Math.abs(amount - Math.round(amount)) < 0.001 ? String(Math.round(amount)) : String(r2(amount));
    const u = cleanStr(unit, "");
    if (!u) return nStr;
    const plural =
      Math.abs(amount - 1) > 0.001 && !u.endsWith("s") && !/\s/.test(u) ? `${u}s` : u;
    return `${nStr} ${plural}`;
  }

  // Pure inline vector glyphs for ledger states
  function drawLedgerGlyph(scene, glyph, cx, cy, r, col, bg, layer = "nodes") {
    const x = r2(cx);
    const y = r2(cy);
    const rad = Math.max(2.6, num(r, 4.0));
    if (glyph === "pair") {
      // Closed double-entry pair [●]
      scene.path(
        `M${r2(x - rad * 0.45)} ${r2(y - rad)} H${r2(x - rad)} V${r2(y + rad)} H${r2(x - rad * 0.45)} ` +
          `M${r2(x + rad * 0.45)} ${r2(y - rad)} H${r2(x + rad)} V${r2(y + rad)} H${r2(x + rad * 0.45)}`,
        { fill: "none", stroke: col, sw: 1.25, layer },
      );
      scene.circle(x, y, rad * 0.44, { fill: col, stroke: "none", layer });
      return;
    }
    if (glyph === "bracket") {
      // Open left bracket [ for outstanding offer / stated valuation
      scene.path(
        `M${r2(x + rad * 0.45)} ${r2(y - rad)} H${r2(x - rad * 0.65)} V${r2(y + rad)} H${r2(x + rad * 0.45)}`,
        { fill: "none", stroke: col, sw: 1.45, cap: "square", layer },
      );
      scene.circle(x + rad * 0.35, y, rad * 0.32, { fill: bg, stroke: col, sw: 1.0, layer });
      return;
    }
    if (glyph === "eye") {
      // Vector observation eye
      const rx = rad * 1.25;
      const ry = rad * 0.78;
      scene.path(
        `M${r2(x - rx)} ${y} Q${x} ${r2(y - ry * 1.65)} ${r2(x + rx)} ${y} Q${x} ${r2(y + ry * 1.65)} ${r2(x - rx)} ${y} Z`,
        { fill: bg, stroke: col, sw: 1.2, layer },
      );
      scene.circle(x, y, rad * 0.38, { fill: col, stroke: "none", layer });
      return;
    }
    if (glyph === "claim") {
      // Named claim diamond seal
      scene.path(
        `M${x} ${r2(y - rad)} L${r2(x + rad)} ${y} L${x} ${r2(y + rad)} L${r2(x - rad)} ${y} Z`,
        { fill: bg, stroke: col, sw: 1.35, layer },
      );
      scene.circle(x, y, rad * 0.34, { fill: col, stroke: "none", layer });
      return;
    }
    if (glyph === "barb") {
      // Seized / forfeited crossed diamond
      scene.path(
        `M${r2(x - rad * 0.8)} ${r2(y - rad * 0.8)} L${r2(x + rad * 0.8)} ${r2(y + rad * 0.8)} ` +
          `M${r2(x + rad * 0.8)} ${r2(y - rad * 0.8)} L${r2(x - rad * 0.8)} ${r2(y + rad * 0.8)}`,
        { fill: "none", stroke: col, sw: 1.45, cap: "round", layer },
      );
      return;
    }
    if (glyph === "step") {
      // Consequence elbow arrow
      scene.path(
        `M${r2(x - rad * 0.75)} ${r2(y - rad * 0.75)} V${r2(y + rad * 0.25)} H${r2(x + rad * 0.7)} ` +
          `M${r2(x + rad * 0.2)} ${r2(y - rad * 0.25)} L${r2(x + rad * 0.75)} ${r2(y + rad * 0.25)} L${r2(x + rad * 0.2)} ${r2(y + rad * 0.75)}`,
        { fill: "none", stroke: col, sw: 1.3, cap: "round", join: "round", layer },
      );
      return;
    }
    scene.circle(x, y, rad * 0.65, { fill: col, stroke: "none", layer });
  }

  function drawEvidencePip(scene, evidence, cx, cy, r, T, layer = "nodes") {
    const ev = normEvidence(evidence);
    const fg = T.ink
      ? "#181818"
      : ev === "primary"
        ? T.accent3
        : ev === "inferred"
          ? T.highlight
          : ev === "disputed"
            ? T.accent
            : T.accent2;
    if (ev === "primary") {
      scene.circle(cx, cy, r, { fill: fg, stroke: fg, sw: 0.75, layer });
    } else if (ev === "inferred" || ev === "secondary") {
      scene.circle(cx, cy, r, { fill: T.panel, stroke: fg, sw: 1.05, layer });
      scene.path(`M${r2(cx)} ${r2(cy - r)} A${r2(r)} ${r2(r)} 0 0 0 ${r2(cx)} ${r2(cy + r)} Z`, {
        fill: fg,
        stroke: "none",
        layer,
      });
    } else {
      scene.circle(cx, cy, r, { fill: T.panel, stroke: fg, sw: 1.25, layer });
      scene.circle(cx, cy, r * 0.35, { fill: fg, stroke: "none", layer });
    }
  }

  function normalizeSpec(spec, geo, data) {
    const s = spec && typeof spec === "object" ? spec : {};
    const rawEntries = Array.isArray(s.entries)
      ? s.entries
      : Array.isArray(s.transfers)
        ? s.transfers
        : Array.isArray(s.transactions)
          ? s.transactions
          : [];

    // 1. Normalize entries in chronological order
    const entries = rawEntries
      .filter((e) => e && typeof e === "object")
      .map((e, idx) => {
        const kind = normKind(e.kind || e.type || e.state);
        const actor = cleanStr(e.actor || e.from || e.source, "Actor");
        const object = cleanStr(e.object || e.to || e.target || e.recipient, actor);
        const amount =
          e.amount !== undefined && e.amount !== null && Number.isFinite(Number(e.amount))
            ? Math.max(0, Number(e.amount))
            : null;
        return {
          id: cleanStr(e.id, `e_${idx + 1}`),
          order: Number.isFinite(e.order) ? e.order : Number.isFinite(e.step) ? e.step : idx + 1,
          _rawIdx: idx,
          asset: cleanStr(e.asset || e.item || e.resource, "Asset"),
          kind,
          actor,
          object,
          amount,
          unit: cleanStr(e.unit, ""),
          qualitative: cleanStr(e.qualitative, ""),
          predecessor: cleanStr(e.predecessor || e.trigger || e.parent, "") || null,
          condition: cleanStr(e.condition || e.terms, ""),
          locator: cleanStr(e.locator || e.passage || e.sourceRef, ""),
          note: cleanStr(e.note || e.commentary, ""),
          evidence: normEvidence(e.evidence),
          disputed: Boolean(e.disputed || e.contested || normEvidence(e.evidence) === "disputed"),
          refs: Array.isArray(e.refs) ? e.refs : [],
          color: e.color || null,
        };
      })
      .sort((a, b) => a.order - b.order || a._rawIdx - b._rawIdx);

    // 2. Build accounts / actor swimlanes
    const accounts = [];
    const acctById = new Map();
    const acctByName = new Map();
    const addAccount = (obj) => {
      const name = cleanStr(obj.name || obj.label, `Account ${accounts.length + 1}`);
      const id = cleanStr(obj.id, slugId(name, `acct_${accounts.length + 1}`));
      if (acctById.has(id)) return acctById.get(id);
      if (acctByName.has(name.toLowerCase())) return acctByName.get(name.toLowerCase());
      const idx = accounts.length;
      const acct = {
        id,
        name,
        role: cleanStr(obj.role, ""),
        color: obj.color || ACCOUNT_PALETTE[idx % ACCOUNT_PALETTE.length],
        opening: obj.opening ?? null,
        note: cleanStr(obj.note, ""),
        idx,
      };
      accounts.push(acct);
      acctById.set(acct.id, acct);
      acctByName.set(acct.name.toLowerCase(), acct);
      return acct;
    };

    const rawAccts = Array.isArray(s.accounts) ? s.accounts : Array.isArray(s.actors) ? s.actors : [];
    rawAccts.forEach((a) => {
      if (!a) return;
      if (typeof a === "string") addAccount({ name: a });
      else addAccount(a);
    });

    // Derive accounts from entries: always include every actor, plus transfer/offer/claim/observation objects
    // (Keep valuations of inanimate things & consequence outcomes cleanly on the actor lane unless already an account!)
    const actorNamesLower = new Set(entries.map((e) => e.actor.toLowerCase()));
    entries.forEach((e) => {
      addAccount({ name: e.actor });
      const objLo = e.object.toLowerCase();
      const shouldBeLane =
        acctByName.has(objLo) ||
        actorNamesLower.has(objLo) ||
        isCustodyTransfer(e) ||
        e.kind === "offer" ||
        e.kind === "claim" ||
        e.kind === "observation";
      if (shouldBeLane && e.object && e.object !== e.actor) {
        addAccount({ name: e.object });
      }
    });
    if (!accounts.length) {
      addAccount({ id: "actor-1", name: "Primary Account" });
    }

    // Bind account IDs onto entries
    const entryById = new Map();
    entries.forEach((e, idx) => {
      e.idx = idx;
      const fromAcct = acctById.get(e.actor) || acctByName.get(e.actor.toLowerCase()) || accounts[0];
      const toAcct = acctById.get(e.object) || acctByName.get(e.object.toLowerCase()) || null;
      e.fromAcctId = fromAcct.id;
      e.toAcctId = toAcct ? toAcct.id : fromAcct.id;
      e.hasDistinctTargetLane = Boolean(toAcct && toAcct.id !== fromAcct.id);
      entryById.set(e.id, e);
    });

    // Collect distinct assets
    const assets = Array.from(new Set(entries.map((e) => e.asset)));

    const opening = cleanStr(s.opening, "unknown").toLowerCase() === "specified" ? "specified" : "unknown";
    const openingBalances = s.openingBalances && typeof s.openingBalances === "object" ? s.openingBalances : null;

    return {
      title: cleanStr(s.title || s.work || data?.title || data?.name, "Transfer & Consequence Ledger"),
      subtitle: cleanStr(
        geo?.subtitle || s.subtitle,
        s.work ? `${s.work} — Custody Transfers, Commitments & Consequence Audit` : "",
      ),
      kicker: cleanStr(geo?.kicker || s.kicker, "MYTHOGRAPH · TRANSFER & CONSEQUENCE LEDGER"),
      edition: cleanStr(geo?.edition || s.edition, ""),
      colophon: cleanStr(s.colophon || geo?.note, ""),
      work: cleanStr(s.work || data?.name, ""),
      opening,
      openingBalances,
      anchors: Array.isArray(s.anchors) ? s.anchors.map(String) : [],
      notes: Array.isArray(s.notes) ? s.notes.map(String) : Array.isArray(s.commentary) ? s.commentary.map(String) : [],
      accounts,
      acctById,
      acctByName,
      entries,
      entryById,
      assets,
    };
  }

  // Strictly enforce Resource Ledger invariants:
  // 1. Only transfer/seized/forfeited rows create observed double-entry postings.
  // 2. Never add a valuation, offer, or multiplier into observed transfers.
  // 3. Keep qualitative custody transfers separate from numeric totals.
  function computeAudit(entries, opening, openingBalances) {
    const numericMap = new Map();
    const qualitativeTransfers = [];
    const commitments = [];
    const observations = [];
    const consequences = [];
    const accountStats = new Map();

    const bumpAcct = (name, field) => {
      const rec = accountStats.get(name) || { name, outflows: 0, inflows: 0, offers: 0, claims: 0 };
      rec[field]++;
      accountStats.set(name, rec);
    };

    for (const e of entries) {
      if (isCustodyTransfer(e)) {
        bumpAcct(e.actor, "outflows");
        if (e.object && e.object !== e.actor) bumpAcct(e.object, "inflows");
        if (e.amount !== null && Number.isFinite(e.amount)) {
          const unitKey = e.unit || "unit";
          const k = `${e.asset.toLowerCase()}||${unitKey.toLowerCase()}`;
          const cur = numericMap.get(k) || {
            asset: e.asset,
            unit: e.unit,
            totalMoved: 0,
            count: 0,
            flows: [],
            netByActor: new Map(),
          };
          cur.totalMoved += e.amount;
          cur.count += 1;
          cur.flows.push(`${e.actor} → ${e.object} (${formatAmount(e.amount, e.unit)})`);
          cur.netByActor.set(e.actor, (cur.netByActor.get(e.actor) || 0) - e.amount);
          if (e.object && e.object !== e.actor) {
            cur.netByActor.set(e.object, (cur.netByActor.get(e.object) || 0) + e.amount);
          }
          numericMap.set(k, cur);
        } else {
          qualitativeTransfers.push(e);
        }
      } else if (e.kind === "offer" || e.kind === "valuation" || e.kind === "claim") {
        commitments.push(e);
        bumpAcct(e.actor, e.kind === "claim" ? "claims" : "offers");
      } else if (e.kind === "observation") {
        observations.push(e);
      } else if (e.kind === "consequence") {
        consequences.push(e);
      }
    }

    return {
      openingKnown: opening === "specified" && Boolean(openingBalances),
      numericTransfers: Array.from(numericMap.values()),
      qualitativeTransfers,
      verifiedTransferCount: entries.filter(isCustodyTransfer).length,
      commitments,
      observations,
      consequences,
      accountStats,
    };
  }

  function buildLedger(scene, spec, c, geo, data, dv = null) {
    const T = S.theme(c);
    const M = normalizeSpec(spec, geo, data);

    // Dynamic state resolution (null / empty / default = 100% resting full plate!)
    const rawMode = cleanStr(dv?.mode, "").toLowerCase();
    const dynMode =
      rawMode === "verified-transfers" || rawMode === "transfers" || rawMode === "verified"
        ? "verified-transfers"
        : rawMode === "claims-only" || rawMode === "claims" || rawMode === "commitments"
          ? "claims-only"
          : rawMode === "disputed" || rawMode === "contested"
            ? "disputed"
            : null;
    const dynLens = cleanStr(dv?.lens, "") || null;
    const dynFocusId = cleanStr(dv?.focusId, "") || null;
    const dynStep = dv?.step !== undefined && dv?.step !== null && Number.isFinite(dv.step) ? Math.round(dv.step) : null;
    const dynPlayhead = dv?.playhead && typeof dv.playhead === "object" ? dv.playhead : null;
    const isDynamic = Boolean(dynMode || dynLens || dynFocusId || dynStep !== null || dynPlayhead);

    let focusAcctId = null;
    let focusAsset = null;
    let focusEntryId = null;

    const matchToken = (tok) => {
      if (!tok || tok === "all") return;
      const lo = tok.toLowerCase();
      const ac = M.accounts.find((a) => a.id === tok || a.name.toLowerCase() === lo);
      if (ac) {
        focusAcctId = ac.id;
        return;
      }
      const en = M.entries.find((e) => e.id === tok);
      if (en) {
        focusEntryId = en.id;
        return;
      }
      const as = M.assets.find((a) => a.toLowerCase() === lo || slugId(a) === lo);
      if (as) focusAsset = as;
    };
    if (isDynamic) {
      if (dynLens) matchToken(dynLens);
      if (dynFocusId) matchToken(dynFocusId);
    }

    // Build dependency chain set when focusing an entry (traces predecessors upstream + consequences downstream)
    const focusChainIds = new Set();
    if (focusEntryId && M.entryById.has(focusEntryId)) {
      focusChainIds.add(focusEntryId);
      // Upstream predecessors
      let cur = M.entryById.get(focusEntryId);
      let guard = 0;
      while (cur && cur.predecessor && M.entryById.has(cur.predecessor) && guard++ < 64) {
        focusChainIds.add(cur.predecessor);
        cur = M.entryById.get(cur.predecessor);
      }
      // Downstream dependents (BFS)
      const q = [focusEntryId];
      while (q.length) {
        const pid = q.shift();
        for (const e of M.entries) {
          if (e.predecessor === pid && !focusChainIds.has(e.id)) {
            focusChainIds.add(e.id);
            q.push(e.id);
          }
        }
      }
    }

    const activeStepIdx =
      isDynamic && dynStep !== null && M.entries.length
        ? clamp(dynStep, 0, M.entries.length - 1)
        : null;

    const entryAlpha = (e, ignoreTime = false) => {
      if (!isDynamic) return 1;
      let a = 1;
      if (!ignoreTime && activeStepIdx !== null && e.idx > activeStepIdx) a = Math.min(a, 0.16);
      if (dynMode === "verified-transfers" && !isCustodyTransfer(e)) a = Math.min(a, 0.16);
      if (dynMode === "claims-only" && !isClaimOrOffer(e)) a = Math.min(a, 0.2);
      if (dynMode === "disputed" && !isDisputedKind(e)) a = Math.min(a, 0.18);
      if (focusAcctId && e.fromAcctId !== focusAcctId && e.toAcctId !== focusAcctId) a = Math.min(a, 0.16);
      if (focusAsset && e.asset.toLowerCase() !== focusAsset.toLowerCase()) a = Math.min(a, 0.16);
      if (focusChainIds.size && !focusChainIds.has(e.id)) a = Math.min(a, 0.18);
      return a;
    };

    // Cumulative entries active up to current step (for right-hand transfer audit)
    const auditEntries = M.entries.filter((e) => {
      if (activeStepIdx !== null && e.idx > activeStepIdx) return false;
      if (focusAcctId && e.fromAcctId !== focusAcctId && e.toAcctId !== focusAcctId) return false;
      if (focusAsset && e.asset.toLowerCase() !== focusAsset.toLowerCase()) return false;
      return true;
    });
    const audit = computeAudit(auditEntries, M.opening, M.openingBalances);

    // -------------------------------------------------------------------------
    // 1. PLATE CHROME & MASTER LAYOUT GEOMETRY
    // -------------------------------------------------------------------------
    const chrome = drawPlateChrome(scene, c, {
      compactHeader: true,
      kicker: M.kicker,
      title: M.title,
      subtitle: M.subtitle,
      edition: M.edition,
      footerLeft:
        M.colophon ||
        "Only verified transfer rows post equal-and-opposite custody entries; valuations, offers, and multipliers never inflate observed totals.",
      footerRight: M.work ? `${M.work.toUpperCase()} · DOUBLE-ENTRY LEDGER` : "MYTHOGRAPH · LEDGER PLATE",
    });

    const keyY = chrome.topY - 2; // 88
    const keyH = 26;
    const footerH = 82;
    const bodyY = keyY + keyH + 8; // 122
    const bodyH = chrome.bottomY - bodyY - footerH - 8;
    const footerY = bodyY + bodyH + 8;

    const rightW = 362;
    const gutter = 12;
    const leftW = chrome.width - rightW - gutter;
    const upperH = Math.round(bodyH * 0.475);
    const lowerH = bodyH - upperH - 10;

    const swimPanel = { x: chrome.leftX, y: bodyY, w: leftW, h: upperH };
    const tablePanel = { x: chrome.leftX, y: bodyY + upperH + 10, w: leftW, h: lowerH };
    const railPanel = { x: chrome.leftX + leftW + gutter, y: bodyY, w: rightW, h: bodyH };
    const panelHdrH = 26;

    // -------------------------------------------------------------------------
    // 2. TOP COMPACT VISUAL GRAMMAR KEY BAR
    // -------------------------------------------------------------------------
    scene.rect(chrome.leftX, keyY, chrome.width, keyH, {
      rx: 3,
      fill: T.panel,
      stroke: T.border,
      sw: 0.9,
      layer: "legend",
    });
    const kMid = r2(keyY + keyH * 0.5);
    let kx = chrome.leftX + 12;

    const keyTag = "LEDGER STATES";
    scene.text(keyTag, kx, kMid + 3, { size: 8.2, ls: 1.0, fill: T.trim, anchor: "start", layer: "legend" });
    kx += upperWidth(keyTag, 8.2, 1.0) + 12;

    const keyKinds = ["transfer", "offer", "valuation", "claim", "observation", "consequence"];
    if (M.entries.some((e) => e.kind === "seized" || e.kind === "forfeited")) {
      keyKinds.push("seized");
    }
    for (const kk of keyKinds) {
      const ks = kindSpec(kk, T);
      const pw = Math.ceil(upperWidth(ks.label, 7.2, 0.35) + 22);
      if (kx + pw > chrome.rightX - 245) break;
      scene.rect(kx, kMid - 8, pw, 16, {
        rx: 8,
        fill: ks.fill,
        stroke: ks.stroke,
        sw: 0.8,
        dash: ks.dash,
        layer: "legend",
      });
      drawLedgerGlyph(scene, ks.glyph, kx + 9.5, kMid, 3.1, ks.stroke, ks.fill, "legend");
      scene.text(ks.label, kx + 17, kMid + 2.6, {
        size: 7.2,
        ls: 0.35,
        fill: ks.text,
        anchor: "start",
        layer: "legend",
      });
      kx += pw + 6;
    }

    // Right-aligned Opening Balance Invariant Badge
    const openTxt = audit.openingKnown ? "OPENING BALANCES SPECIFIED" : "OPENING UNKNOWN · EVIDENCED CHANGE ONLY";
    const openCol = audit.openingKnown ? T.accent3 : T.highlight;
    const openW = Math.ceil(upperWidth(openTxt, 7.4, 0.45) + 16);
    scene.rect(chrome.rightX - 10 - openW, kMid - 8.5, openW, 17, {
      rx: 8.5,
      fill: T.ink ? "#efefef" : T.fill(openCol),
      stroke: T.ink ? "#222222" : T.stroke(openCol),
      sw: 0.85,
      layer: "legend",
    });
    scene.text(openTxt, chrome.rightX - 10 - openW * 0.5, kMid + 2.6, {
      size: 7.4,
      ls: 0.45,
      fill: T.ink ? "#141414" : T.text(openCol),
      anchor: "middle",
      layer: "legend",
    });

    // -------------------------------------------------------------------------
    // 3. OUTER PANEL CHROME (SWIMLANES + LEDGER TABLE + RIGHT COMMENTARY RAIL)
    // -------------------------------------------------------------------------
    for (const pan of [swimPanel, tablePanel, railPanel]) {
      scene.rect(pan.x, pan.y, pan.w, pan.h, {
        rx: 4,
        fill: T.panel,
        fillOp: T.ink ? 1 : 0.94,
        stroke: T.border,
        sw: 1.1,
        layer: "bg",
      });
      scene.rect(pan.x + 0.6, pan.y + 0.6, pan.w - 1.2, panelHdrH, {
        rx: 3.5,
        fill: T.panelAlt,
        stroke: "none",
        layer: "bg",
      });
      scene.line(pan.x, pan.y + panelHdrH, pan.x + pan.w, pan.y + panelHdrH, {
        stroke: T.border,
        sw: 0.9,
        layer: "ornaments",
      });
    }

    scene.text("ACCOUNT SWIMLANES & CUSTODY-TRANSFER RISERS", swimPanel.x + 12, swimPanel.y + 17, {
      size: 9.2,
      ls: 1.25,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    scene.text(
      `${M.accounts.length} account${M.accounts.length === 1 ? "" : "s"} · ${M.entries.length} chronological step${M.entries.length === 1 ? "" : "s"}`,
      swimPanel.x + swimPanel.w - 12,
      swimPanel.y + 17,
      { size: 8.6, italic: true, fill: T.muted, anchor: "end", layer: "titles" },
    );

    scene.text("DOUBLE-ENTRY ANALYTICAL REGISTER", tablePanel.x + 12, tablePanel.y + 17, {
      size: 9.2,
      ls: 1.25,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    scene.text("Valuations, offers & claims strictly segregated from transfers", tablePanel.x + tablePanel.w - 12, tablePanel.y + 17, {
      size: 8.5,
      italic: true,
      fill: T.muted,
      anchor: "end",
      layer: "titles",
    });

    scene.text("CUSTODY AUDIT & EVIDENCE RAIL", railPanel.x + 12, railPanel.y + 17, {
      size: 9.2,
      ls: 1.25,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });

    // -------------------------------------------------------------------------
    // 4. UPPER BAND: ACCOUNT SWIMLANES & CHRONOLOGICAL CUSTODY RISERS
    // -------------------------------------------------------------------------
    const acctRailW = 148;
    const stepHdrH = 30;
    const laneX0 = r2(swimPanel.x + acctRailW + 6);
    const laneX1 = r2(swimPanel.x + swimPanel.w - 14);
    const laneW = Math.max(120, laneX1 - laneX0);
    const laneY0 = r2(swimPanel.y + panelHdrH + stepHdrH + 6);
    const laneY1 = r2(swimPanel.y + swimPanel.h - 14);
    const laneH = Math.max(80, laneY1 - laneY0);

    // Account vertical positions
    const acctPad = Math.min(28, laneH * 0.16);
    const acctUsableH = Math.max(20, laneH - acctPad * 2);
    const acctY = new Map();
    const acctLayouts = M.accounts.map((ac, idx) => {
      const frac = M.accounts.length === 1 ? 0.5 : idx / (M.accounts.length - 1);
      const y = r2(laneY0 + acctPad + frac * acctUsableH);
      acctY.set(ac.id, y);
      return { ...ac, y };
    });

    const laneBandHalfH =
      acctLayouts.length > 1
        ? Math.min(26, (acctLayouts[1].y - acctLayouts[0].y) * 0.44)
        : Math.min(34, laneH * 0.36);

    // Step horizontal positions
    const nSteps = Math.max(1, M.entries.length);
    const stepPadX = Math.min(62, Math.max(30, laneW / (nSteps * 2 + 1)));
    const stepSpanW = Math.max(40, laneW - stepPadX * 2);
    const entryX = new Map();
    const entryLayouts = M.entries.map((e, idx) => {
      const frac = M.entries.length <= 1 ? 0.5 : idx / (M.entries.length - 1);
      const x = r2(laneX0 + stepPadX + frac * stepSpanW);
      const yFrom = acctY.get(e.fromAcctId) ?? r2((laneY0 + laneY1) * 0.5);
      const yTo = acctY.get(e.toAcctId) ?? yFrom;
      entryX.set(e.id, x);
      return { ...e, x, yFrom, yTo };
    });
    const entryLayoutById = new Map(entryLayouts.map((el) => [el.id, el]));

    // Account left rail box
    scene.rect(swimPanel.x + 6, laneY0 - 4, acctRailW - 6, laneH + 8, {
      rx: 3,
      fill: T.panelAlt,
      fillOp: T.ink ? 0.5 : 0.44,
      stroke: T.border,
      sw: 0.7,
      layer: "bands",
    });
    scene.line(laneX0 - 3, swimPanel.y + panelHdrH + 4, laneX0 - 3, swimPanel.y + swimPanel.h - 6, {
      stroke: T.border,
      sw: 0.9,
      layer: "grid",
    });
    scene.text("ACCOUNTS / ACTORS", swimPanel.x + acctRailW * 0.5, swimPanel.y + panelHdrH + 19, {
      size: 8.1,
      ls: 1.0,
      fill: T.trim,
      anchor: "middle",
      layer: "titles",
    });

    // Draw Account Swimlanes & Left Plaques
    acctLayouts.forEach((ac, idx) => {
      const isAcFocus = focusAcctId === ac.id;
      const acAlpha = focusAcctId && !isAcFocus ? 0.25 : 1;
      const acStroke = T.ink ? "#181818" : T.stroke(ac.color);
      scene.withAlpha(acAlpha, () => {
        if (idx % 2 === 0 || isAcFocus) {
          scene.rect(laneX0, ac.y - laneBandHalfH, laneW, laneBandHalfH * 2, {
            fill: isAcFocus ? (T.ink ? "#e6e6e6" : T.fill(T.highlight)) : T.panelAlt,
            fillOp: isAcFocus ? 0.45 : T.ink ? 0.25 : 0.34,
            stroke: "none",
            layer: "bands",
          });
        }
        scene.line(laneX0, ac.y, laneX1, ac.y, {
          stroke: isAcFocus ? (T.ink ? T.pen : T.highlight) : T.grid,
          sw: isAcFocus ? 1.45 : 0.9,
          dash: isAcFocus ? null : [3, 3],
          opacity: isAcFocus ? 0.95 : 0.72,
          layer: "grid",
        });

        // Account swatch bar + name
        scene.rect(swimPanel.x + 12, ac.y - 10, 4, 20, {
          rx: 1.5,
          fill: acStroke,
          stroke: "none",
          layer: "nodes",
        });
        const nmFit = fitText(ac.name, acctRailW - 28, 10.6, 8.2);
        scene.text(nmFit.text, swimPanel.x + 22, ac.y + (ac.role ? -0.5 : 3.4), {
          size: nmFit.size,
          weight: 700,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });
        if (ac.role) {
          const rFit = fitText(ac.role, acctRailW - 28, 7.9, 6.8, { italic: true });
          scene.text(rFit.text, swimPanel.x + 22, ac.y + 10.5, {
            size: rFit.size,
            italic: true,
            fill: T.muted,
            anchor: "start",
            layer: "labels",
          });
        }
      });

      const touched = entryLayouts.filter((e) => e.fromAcctId === ac.id || e.toAcctId === ac.id);
      scene.hit({
        id: ac.id,
        shape: "rect",
        x: swimPanel.x + 8,
        y: ac.y - Math.max(14, laneBandHalfH * 0.72),
        w: acctRailW - 10,
        h: Math.max(28, laneBandHalfH * 1.44),
        title: ac.name,
        subtitle: ac.role || `Account / Actor Swimlane · ${touched.length} ledger posting${touched.length === 1 ? "" : "s"}`,
        badges: [
          `${touched.filter(isCustodyTransfer).length} transfer${touched.filter(isCustodyTransfer).length === 1 ? "" : "s"}`,
          `${touched.filter(isClaimOrOffer).length} offer/claim`,
        ],
        note: ac.note || touched.map((e) => `#${e.order} ${e.kind}: ${e.asset}`).join(" | "),
        color: ac.color,
        relatedIds: touched.map((e) => e.id),
        meta: { kind: "account", action: "isolate", entityId: ac.id, clickPatch: { focusId: ac.id } },
      });
    });

    // Step header bar along top of swimlane field
    const stepHdrY = swimPanel.y + panelHdrH + 4;
    entryLayouts.forEach((el, idx) => {
      const isStepCur = activeStepIdx === idx || focusEntryId === el.id;
      const ks = kindSpec(el.kind, T);
      const colW = Math.min(120, Math.max(54, laneW / nSteps - 8));
      scene.withAlpha(entryAlpha(el), () => {
        // Subtle vertical step guide hairline
        scene.line(el.x, laneY0 - 2, el.x, laneY1 + 2, {
          stroke: isStepCur ? (T.ink ? T.pen : T.highlight) : T.grid,
          sw: isStepCur ? 1.2 : 0.65,
          opacity: isStepCur ? 0.82 : 0.38,
          layer: "grid",
        });
        // Step header plaque
        scene.rect(r2(el.x - colW * 0.5), stepHdrY, colW, stepHdrH - 4, {
          rx: 3,
          fill: isStepCur ? (T.ink ? "#e8e8e8" : T.fill(T.highlight)) : T.panelAlt,
          stroke: isStepCur ? (T.ink ? T.pen : T.highlight) : T.border,
          sw: isStepCur ? 1.25 : 0.75,
          layer: "bands",
        });
        const topLbl = fitText(`#${el.order} · ${ks.label}`, colW - 8, 7.6, 6.6, { ls: 0.35 });
        scene.text(topLbl.text, el.x, stepHdrY + 11.2, {
          size: topLbl.size,
          ls: 0.35,
          fill: ks.text,
          anchor: "middle",
          layer: "titles",
        });
        const subLbl = fitText(el.locator || el.asset, colW - 8, 7.4, 6.4, { italic: true });
        scene.text(subLbl.text, el.x, stepHdrY + 21.8, {
          size: subLbl.size,
          italic: true,
          fill: T.muted,
          anchor: "middle",
          layer: "labels",
        });
      });
    });

    // Helper: draw all custody-transfer risers, offers, claims, observations, and predecessor threads.
    // Supports clean withClip active-vs-ghost progression when dv.step is active!
    function drawSwimlanePostings(ghostPass) {
      // 4A. Predecessor dependency threads along top rim
      entryLayouts.forEach((el) => {
        if (!el.predecessor || !entryLayoutById.has(el.predecessor)) return;
        const pred = entryLayoutById.get(el.predecessor);
        const alpha = ghostPass ? 1 : Math.min(entryAlpha(pred, true), entryAlpha(el, true));
        const arcTop = r2(laneY0 - 2);
        const midX = r2((pred.x + el.x) * 0.5);
        const lift = Math.min(18, Math.max(8, Math.abs(el.x - pred.x) * 0.08));
        scene.withAlpha(alpha, () => {
          scene.path(`M${pred.x} ${arcTop + 4} Q${midX} ${r2(arcTop - lift)} ${r2(el.x - 3)} ${arcTop + 4}`, {
            fill: "none",
            stroke: T.ink ? "#3a3a3a" : T.trim,
            sw: 0.95,
            dash: [2.5, 2],
            opacity: 0.72,
            layer: "links",
          });
          scene.arrow(el.x - 2, arcTop + 4.5, Math.PI * 0.36, {
            len: 5.2,
            halfW: 2.3,
            fill: T.ink ? "#222222" : T.trim,
            layer: "links",
          });
        });
      });

      // 4B. Vertical Risers, Open Offer Brackets, Claims, Observations & Consequences
      entryLayouts.forEach((el, idx) => {
        const ks = kindSpec(el.kind, T);
        const alpha = ghostPass ? 1 : entryAlpha(el, true);
        const isFocus = focusEntryId === el.id || activeStepIdx === idx;
        const x = el.x;
        const y0 = el.yFrom;
        const y1 = el.yTo;
        const goingDown = y1 >= y0;
        const dir = goingDown ? 1 : -1;

        scene.withAlpha(alpha, () => {
          if (isCustodyTransfer(el) && el.hasDistinctTargetLane) {
            // CLOSED DOUBLE-ENTRY VERTICAL CUSTODY-TRANSFER RISER
            const shaftY0 = r2(y0 + dir * 9);
            const shaftY1 = r2(y1 - dir * 11);
            // White/paper halo + solid transfer riser
            scene.line(x, shaftY0, x, shaftY1, { stroke: T.paper, sw: 5.2, opacity: 0.75, layer: "links" });
            scene.line(x, shaftY0, x, shaftY1, {
              stroke: ks.stroke,
              sw: isFocus ? 3.1 : 2.35,
              dash: ks.dash,
              cap: "round",
              layer: "links",
            });
            // Arrowhead into destination lane
            scene.arrow(x, r2(y1 - dir * 8.5), goingDown ? Math.PI * 0.5 : -Math.PI * 0.5, {
              len: 8.5,
              halfW: 3.9,
              fill: ks.stroke,
              layer: "links",
            });
            // Seized/Forfeited diagonal barb tick
            if (el.kind === "seized" || el.kind === "forfeited") {
              const my = r2((y0 + y1) * 0.5);
              scene.line(x - 6, my - 4, x + 6, my + 4, { stroke: ks.stroke, sw: 1.5, layer: "links" });
            }
            // Source Debit (−) Medallion
            scene.circle(x, y0, 7.6, { fill: T.panel, stroke: ks.stroke, sw: 1.45, layer: "nodes" });
            scene.line(x - 3.6, y0, x + 3.6, y0, { stroke: ks.stroke, sw: 1.55, cap: "round", layer: "nodes" });
            // Target Credit (+) Medallion
            scene.circle(x, y1, 7.6, { fill: ks.stroke, stroke: T.panel, sw: 1.2, layer: "nodes" });
            const plusFg = T.ink ? "#ffffff" : luminance(ks.stroke) < 0.5 ? "#fbf6ea" : "#1f150c";
            scene.line(x - 3.6, y1, x + 3.6, y1, { stroke: plusFg, sw: 1.5, cap: "round", layer: "nodes" });
            scene.line(x, y1 - 3.6, x, y1 + 3.6, { stroke: plusFg, sw: 1.5, cap: "round", layer: "nodes" });

            // Centered asset & amount pill on the riser
            const valLabel = el.amount !== null ? formatAmount(el.amount, el.unit) : truncate(el.asset, 16, 8.0);
            const pillTxt = fitText(valLabel, 114, 8.2, 7.0);
            const pw = Math.max(46, Math.ceil(estWidth(pillTxt.text, pillTxt.size) + 14));
            const my = r2((y0 + y1) * 0.5);
            scene.rect(r2(x - pw * 0.5), r2(my - 8.5), pw, 17, {
              rx: 8.5,
              fill: T.panel,
              fillOp: 0.96,
              stroke: isFocus ? (T.ink ? T.pen : T.highlight) : ks.stroke,
              sw: isFocus ? 1.5 : 1.0,
              layer: "annotations",
            });
            scene.text(pillTxt.text, x, my + 2.9, {
              size: pillTxt.size,
              weight: 700,
              fill: ks.text,
              anchor: "middle",
              layer: "annotations",
            });
          } else if (el.kind === "offer" || el.kind === "valuation") {
            // OPEN-BRACKET OFFER / VALUATION (stops short of target — no custody change!)
            if (el.hasDistinctTargetLane) {
              const stopY = r2(y1 - dir * 16);
              scene.line(x, r2(y0 + dir * 9), x, stopY, {
                stroke: ks.stroke,
                sw: 1.75,
                dash: [4.5, 3],
                layer: "links",
              });
              // Open square bracket cap stopping short of destination
              scene.path(`M${r2(x - 7)} ${r2(stopY - dir * 4)} V${stopY} H${r2(x + 7)} V${r2(stopY - dir * 4)}`, {
                fill: "none",
                stroke: ks.stroke,
                sw: 1.45,
                layer: "links",
              });
            }
            // Origin open-bracket badge on promisor/valuer lane
            scene.circle(x, y0, 8.2, { fill: ks.fill, stroke: ks.stroke, sw: 1.35, dash: [3, 2], layer: "nodes" });
            drawLedgerGlyph(scene, "bracket", x, y0, 3.6, ks.stroke, ks.fill, "nodes");

            const tagStr =
              el.amount !== null
                ? `${el.kind === "valuation" ? "Val" : "Offer"}: ${formatAmount(el.amount, el.unit)}`
                : `${ks.label}: ${truncate(el.asset, 14, 7.8)}`;
            const pFit = fitText(tagStr, 126, 7.9, 6.8, { italic: true });
            const pw = Math.max(50, Math.ceil(estWidth(pFit.text, pFit.size, { italic: true }) + 12));
            const labelY = el.hasDistinctTargetLane ? r2((y0 + y1) * 0.5) : r2(y0 + (y0 > (laneY0 + laneY1) * 0.5 ? -21 : 21));
            scene.rect(r2(x - pw * 0.5), r2(labelY - 8), pw, 16, {
              rx: 3,
              fill: T.panel,
              fillOp: 0.95,
              stroke: ks.stroke,
              sw: 0.9,
              dash: [3.5, 2],
              layer: "annotations",
            });
            scene.text(pFit.text, x, labelY + 2.8, {
              size: pFit.size,
              italic: true,
              fill: ks.text,
              anchor: "middle",
              layer: "annotations",
            });
          } else if (el.kind === "claim") {
            // CLAIM / ENTITLEMENT (self-loop if actor === object, else double-dashed vector)
            if (el.hasDistinctTargetLane) {
              scene.line(x, r2(y0 + dir * 9), x, r2(y1 - dir * 9), {
                stroke: ks.stroke,
                sw: 1.7,
                dash: [5, 2.5, 1.5, 2.5],
                layer: "links",
              });
              scene.circle(x, y1, 5.2, { fill: T.panel, stroke: ks.stroke, sw: 1.35, layer: "nodes" });
            } else {
              // Engraved loop-back arc on actor's own swimlane (e.g., Ahab claiming coin for himself)
              scene.path(`M${r2(x - 10)} ${r2(y0 - 4)} C${r2(x - 20)} ${r2(y0 - 28)} ${r2(x + 20)} ${r2(y0 - 28)} ${r2(x + 10)} ${r2(y0 - 4)}`, {
                fill: "none",
                stroke: ks.stroke,
                sw: 1.5,
                dash: [4, 2.2],
                layer: "links",
              });
            }
            scene.circle(x, y0, 8.6, { fill: ks.fill, stroke: ks.stroke, sw: 1.4, layer: "nodes" });
            drawLedgerGlyph(scene, "claim", x, y0, 4.1, ks.stroke, ks.fill, "nodes");

            const cTag = fitText(`Claim · ${truncate(el.asset, 14, 7.8)}`, 114, 7.9, 6.8);
            const cw = Math.max(48, Math.ceil(estWidth(cTag.text, cTag.size) + 12));
            const cy = el.hasDistinctTargetLane ? r2((y0 + y1) * 0.5) : r2(y0 + 19);
            scene.rect(r2(x - cw * 0.5), r2(cy - 8), cw, 16, {
              rx: 8,
              fill: ks.fill,
              stroke: ks.stroke,
              sw: 0.9,
              layer: "annotations",
            });
            scene.text(cTag.text, x, cy + 2.8, {
              size: cTag.size,
              fill: ks.text,
              anchor: "middle",
              layer: "annotations",
            });
          } else if (el.kind === "observation") {
            // VECTOR EYE OBSERVATION (reads location without custody movement)
            if (el.hasDistinctTargetLane) {
              scene.line(x, r2(y0 + dir * 9), x, r2(y1 - dir * 7), {
                stroke: ks.stroke,
                sw: 1.35,
                dash: [2, 2.6],
                layer: "links",
              });
              scene.circle(x, y1, 4.5, { fill: T.panel, stroke: ks.stroke, sw: 1.2, dash: [2, 1.5], layer: "nodes" });
            }
            scene.circle(x, y0, 8.8, { fill: T.panel, stroke: ks.stroke, sw: 1.35, layer: "nodes" });
            drawLedgerGlyph(scene, "eye", x, y0, 4.2, ks.stroke, T.panel, "nodes");
            const oTag = fitText(`Observed · ${truncate(el.asset, 14, 7.8)}`, 118, 7.9, 6.8, { italic: true });
            const ow = Math.max(50, Math.ceil(estWidth(oTag.text, oTag.size, { italic: true }) + 12));
            const oy = el.hasDistinctTargetLane ? r2((y0 + y1) * 0.5) : r2(y0 + 19);
            scene.rect(r2(x - ow * 0.5), r2(oy - 8), ow, 16, {
              rx: 3,
              fill: T.panel,
              fillOp: 0.94,
              stroke: ks.stroke,
              sw: 0.8,
              layer: "annotations",
            });
            scene.text(oTag.text, x, oy + 2.8, { size: oTag.size, italic: true, fill: ks.text, anchor: "middle", layer: "annotations" });
          } else {
            // CONSEQUENCE (stepped branch from predecessor into outcome medallion)
            const pred = el.predecessor ? entryLayoutById.get(el.predecessor) : null;
            if (pred) {
              const px = pred.x;
              const py = pred.yTo;
              const midY = r2(Math.min(laneY1 - 6, Math.max(py, y0) + 18));
              scene.path(`M${px} ${r2(py + 7)} V${midY} H${x} V${r2(y0 + 9)}`, {
                fill: "none",
                stroke: ks.stroke,
                sw: 1.45,
                layer: "links",
              });
            }
            scene.rect(r2(x - 9), r2(y0 - 9), 18, 18, {
              rx: 3.5,
              fill: ks.fill,
              stroke: ks.stroke,
              sw: 1.4,
              layer: "nodes",
            });
            drawLedgerGlyph(scene, "step", x, y0, 4.2, ks.stroke, ks.fill, "nodes");
            const qTag = fitText(el.object || el.asset, 118, 7.9, 6.8);
            const qw = Math.max(52, Math.ceil(estWidth(qTag.text, qTag.size) + 12));
            const qy = r2(y0 - 20);
            scene.rect(r2(x - qw * 0.5), r2(qy - 8), qw, 16, {
              rx: 3,
              fill: T.panel,
              fillOp: 0.95,
              stroke: ks.stroke,
              sw: 0.85,
              layer: "annotations",
            });
            scene.text(qTag.text, x, qy + 2.8, { size: qTag.size, fill: ks.text, anchor: "middle", layer: "annotations" });
          }
        });
      });
    }

    // Apply balanced withClip active-vs-ghost progression ONLY when scrubbing step!
    if (activeStepIdx !== null && entryLayouts[activeStepIdx]) {
      const splitX = r2(entryLayouts[activeStepIdx].x + 28);
      if (splitX < laneX1 + 6) {
        scene.withClip(
          { kind: "rect", x: splitX, y: swimPanel.y + panelHdrH + 1, w: r2(Math.max(1, laneX1 + 12 - splitX)), h: r2(swimPanel.h - panelHdrH - 2) },
          () => scene.withAlpha(0.16, () => drawSwimlanePostings(true)),
        );
      }
      scene.withClip(
        { kind: "rect", x: r2(laneX0 - 10), y: swimPanel.y + panelHdrH + 1, w: r2(Math.max(1, splitX - (laneX0 - 10))), h: r2(swimPanel.h - panelHdrH - 2) },
        () => drawSwimlanePostings(false),
      );
    } else {
      drawSwimlanePostings(false);
    }

    // Register hit targets for every riser / step on the swimlane field
    entryLayouts.forEach((el, idx) => {
      const ks = kindSpec(el.kind, T);
      const yMin = Math.min(el.yFrom, el.yTo) - 14;
      const yMax = Math.max(el.yFrom, el.yTo) + 14;
      scene.hit({
        id: el.id,
        shape: "rect",
        x: el.x - 24,
        y: yMin,
        w: 48,
        h: Math.max(28, yMax - yMin),
        title: `#${el.order} · ${ks.label} — ${el.asset}`,
        subtitle: `${el.actor} → ${el.object} · ${formatAmount(el.amount, el.unit, el.qualitative)}`,
        badges: [
          ks.label,
          isCustodyTransfer(el) ? "Double-Entry Custody" : "Non-Transfer Record",
          `Evidence: ${el.evidence}`,
        ],
        note: [el.condition ? `Condition: ${el.condition}` : "", el.locator, el.note].filter(Boolean).join(" · "),
        color: ks.stroke,
        relatedIds: [el.fromAcctId, el.toAcctId, ...(el.predecessor ? [el.predecessor] : [])],
        meta: { kind: "entry", action: "scrub", step: idx, entityId: el.id, clickPatch: { step: idx } },
      });
    });

    // -------------------------------------------------------------------------
    // 5. LOWER BAND: STRUCTURED DOUBLE-ENTRY ANALYTICAL LEDGER TABLE
    // -------------------------------------------------------------------------
    const tX = tablePanel.x + 10;
    const tW = tablePanel.w - 20;
    const tHdrY = tablePanel.y + panelHdrH + 4;
    const tHdrH = 22;

    // Column proportions inside tW (~946px)
    const cols = {
      ord: { x: tX, w: 38, label: "#" },
      state: { x: tX + 38, w: 112, label: "STATE / POST" },
      asset: { x: tX + 150, w: 148, label: "ASSET" },
      qty: { x: tX + 298, w: 132, label: "QTY / UNIT" },
      parties: { x: tX + 430, w: 196, label: "ACTOR → OBJECT" },
      cond: { x: tX + 626, w: tW - 626, label: "CONDITION / LOCATOR" },
    };

    scene.rect(tX, tHdrY, tW, tHdrH, {
      rx: 2.5,
      fill: T.panelAlt,
      stroke: T.border,
      sw: 0.75,
      layer: "bands",
    });
    for (const cDef of Object.values(cols)) {
      scene.text(cDef.label, cDef.x + 6, tHdrY + 14.5, {
        size: 7.9,
        ls: 0.85,
        fill: T.trim,
        anchor: "start",
        layer: "titles",
      });
    }

    const rowsTop = tHdrY + tHdrH + 5;
    const rowsAvailH = tablePanel.y + tablePanel.h - rowsTop - 8;
    const rowGap = 5;
    const nRows = Math.max(1, entryLayouts.length);
    const maxVisRows = Math.min(entryLayouts.length, Math.max(1, Math.floor(rowsAvailH / 34)));
    const rowH = Math.min(54, Math.max(30, Math.floor((rowsAvailH - (maxVisRows - 1) * rowGap) / maxVisRows)));

    let startRowIdx = 0;
    if (activeStepIdx !== null && activeStepIdx >= maxVisRows) {
      startRowIdx = Math.min(entryLayouts.length - maxVisRows, activeStepIdx - maxVisRows + 1);
    }

    for (let ri = 0; ri < maxVisRows; ri++) {
      const idx = startRowIdx + ri;
      const el = entryLayouts[idx];
      if (!el) break;
      const ks = kindSpec(el.kind, T);
      const isRowFocus = activeStepIdx === idx || focusEntryId === el.id || focusChainIds.has(el.id);
      const ry = r2(rowsTop + ri * (rowH + rowGap));
      const rMid = r2(ry + rowH * 0.5);

      scene.withAlpha(entryAlpha(el), () => {
        scene.rect(tX, ry, tW, rowH, {
          rx: 3,
          fill: isRowFocus
            ? T.ink
              ? "#ececec"
              : T.mix(T.panel, T.highlight, T.dark ? 0.2 : 0.13)
            : ri % 2 === 0
              ? T.panel
              : T.panelAlt,
          fillOp: ri % 2 === 0 || isRowFocus ? 0.96 : 0.45,
          stroke: isRowFocus ? (T.ink ? T.pen : T.highlight) : T.border,
          sw: isRowFocus ? 1.35 : 0.75,
          layer: "nodes",
        });
        // Left state accent strip
        scene.rect(tX, ry, 3.2, rowH, { rx: 1.4, fill: ks.stroke, stroke: "none", layer: "nodes" });

        // Column 1: Order + predecessor indicator
        scene.text(String(el.order).padStart(2, "0"), cols.ord.x + 12, rMid + 3.2, {
          size: 9.2,
          weight: 700,
          fill: T.trim,
          anchor: "start",
          layer: "labels",
        });
        if (el.predecessor) {
          const pEnt = M.entryById.get(el.predecessor);
          if (pEnt) {
            scene.text(`↳#${pEnt.order}`, cols.ord.x + 8, ry + rowH - 5, {
              size: 7.0,
              italic: true,
              fill: T.muted,
              anchor: "start",
              layer: "annotations",
            });
          }
        }

        // Column 2: Color/glyph-coded state pill + double-entry code
        const pillW = Math.min(cols.state.w - 10, 102);
        scene.rect(cols.state.x + 4, rMid - 9, pillW, 18, {
          rx: 9,
          fill: ks.fill,
          stroke: ks.stroke,
          sw: 0.85,
          dash: ks.dash,
          layer: "nodes",
        });
        drawLedgerGlyph(scene, ks.glyph, cols.state.x + 14, rMid, 3.2, ks.stroke, ks.fill, "nodes");
        const stTxt = fitText(ks.label, pillW - 22, 7.5, 6.4, { ls: 0.35 });
        scene.text(stTxt.text, cols.state.x + 22, rMid + 2.7, {
          size: stTxt.size,
          ls: 0.35,
          fill: ks.text,
          anchor: "start",
          layer: "labels",
        });

        // Column 3: Asset
        const asFit = fitText(el.asset, cols.asset.w - 12, 9.6, 7.8);
        scene.text(asFit.text, cols.asset.x + 6, rMid + 3.2, {
          size: asFit.size,
          weight: 700,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });

        // Column 4: Amount / Unit (strictly qualitative if null — never fake 0!)
        const qtyStr = formatAmount(el.amount, el.unit, el.qualitative);
        const qtyIsQual = el.amount === null;
        const qFit = fitText(qtyStr, cols.qty.w - 12, 9.2, 7.4, { italic: qtyIsQual });
        scene.text(qFit.text, cols.qty.x + 6, rMid + 3.2, {
          size: qFit.size,
          weight: qtyIsQual ? 400 : 700,
          italic: qtyIsQual,
          fill: qtyIsQual ? T.muted : isCustodyTransfer(el) ? (T.ink ? T.pen : T.text(T.accent3)) : T.pen,
          anchor: "start",
          layer: "labels",
        });

        // Column 5: Parties (Actor → Object)
        const partyStr = el.object && el.object !== el.actor ? `${el.actor} → ${el.object}` : `${el.actor} (self)`;
        const ptFit = fitText(partyStr, cols.parties.w - 12, 9.0, 7.4);
        scene.text(ptFit.text, cols.parties.x + 6, rMid + 3.2, {
          size: ptFit.size,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });

        // Column 6: Condition & Locator + Evidence pip
        const condMain = el.condition || el.locator || el.note || "";
        const condSub = el.condition && el.locator ? el.locator : el.note && el.note !== condMain ? el.note : "";
        const cW = cols.cond.w - 24;
        if (condSub && rowH >= 38) {
          const c1 = fitText(condMain, cW, 8.6, 7.2);
          const c2 = fitText(condSub, cW, 7.9, 6.9, { italic: true });
          scene.text(c1.text, cols.cond.x + 6, rMid - 2.5, { size: c1.size, fill: T.pen, anchor: "start", layer: "labels" });
          scene.text(c2.text, cols.cond.x + 6, rMid + 10, { size: c2.size, italic: true, fill: T.muted, anchor: "start", layer: "annotations" });
        } else {
          const c1 = fitText(condMain, cW, 8.5, 7.2, { italic: !el.condition });
          scene.text(c1.text, cols.cond.x + 6, rMid + 3, {
            size: c1.size,
            italic: !el.condition,
            fill: el.condition ? T.pen : T.muted,
            anchor: "start",
            layer: "labels",
          });
        }
        drawEvidencePip(scene, el.evidence, tX + tW - 10, rMid, 3.3, T, "nodes");
      });

      scene.hit({
        id: `row_${el.id}`,
        shape: "rect",
        x: tX,
        y: ry,
        w: tW,
        h: rowH,
        title: `#${el.order} · ${ks.label} — ${el.asset}`,
        subtitle: `${el.actor} → ${el.object} · ${formatAmount(el.amount, el.unit, el.qualitative)}`,
        badges: [ks.label, ks.code, `Evidence: ${el.evidence}`],
        note: [el.condition, el.locator, el.note].filter(Boolean).join(" · "),
        color: ks.stroke,
        relatedIds: [el.id, el.fromAcctId, el.toAcctId],
        meta: { kind: "entry", action: "scrub", step: idx, entityId: el.id, clickPatch: { step: idx } },
      });
    }

    // -------------------------------------------------------------------------
    // 6. RIGHT RAIL: OBSERVED TRANSFERS VS COMMITMENTS & EVIDENCE COMMENTARY
    // -------------------------------------------------------------------------
    const rX = railPanel.x + 10;
    const rW = railPanel.w - 20;
    let rY = railPanel.y + panelHdrH + 10;

    // Card 1: Verified Custody Transfers (strictly NEVER includes valuations/offers/claims!)
    const trItemsCount = Math.max(1, audit.numericTransfers.length + audit.qualitativeTransfers.length);
    const card1H = Math.min(230, 74 + Math.min(5, trItemsCount) * 30);
    scene.rect(rX, rY, rW, card1H, {
      rx: 3.5,
      fill: T.panelAlt,
      fillOp: T.ink ? 0.72 : 0.82,
      stroke: T.border,
      sw: 0.9,
      layer: "bands",
    });
    scene.rect(rX, rY, 3.5, card1H, {
      rx: 1.5,
      fill: audit.verifiedTransferCount > 0 ? (T.ink ? "#181818" : T.accent3) : (T.ink ? "#4a4a4a" : T.accent),
      stroke: "none",
      layer: "bands",
    });
    scene.text("OBSERVED CUSTODY TRANSFERS", rX + 12, rY + 16, {
      size: 8.5,
      ls: 1.1,
      fill: audit.verifiedTransferCount > 0 ? (T.ink ? T.pen : T.text(T.accent3)) : (T.ink ? T.pen : T.text(T.accent)),
      anchor: "start",
      layer: "titles",
    });
    scene.text(
      activeStepIdx !== null ? `UP TO STEP #${entryLayouts[activeStepIdx].order}` : "PASSAGE TOTAL",
      rX + rW - 8,
      rY + 16,
      { size: 7.4, ls: 0.5, fill: T.muted, anchor: "end", layer: "labels" },
    );
    scene.text(
      audit.openingKnown
        ? "Opening balances known — net holdings computed per asset & unit."
        : "Opening balances unknown — net holdings suppressed; evidenced change only.",
      rX + 12,
      rY + 29,
      { size: 7.9, italic: true, fill: T.muted, anchor: "start", layer: "annotations" },
    );
    scene.line(rX + 10, rY + 36, rX + rW - 8, rY + 36, { stroke: T.border, sw: 0.65, opacity: 0.65, layer: "grid" });

    let ty = rY + 51;
    if (audit.verifiedTransferCount === 0) {
      scene.rect(rX + 12, ty - 10, rW - 24, 34, {
        rx: 3,
        fill: T.panel,
        stroke: T.ink ? "#222222" : T.stroke(T.accent),
        sw: 0.9,
        dash: [3.5, 2.5],
        layer: "nodes",
      });
      scene.text("NO ATTESTED PAYOUT OR TRANSFER", r2(rX + rW * 0.5), ty + 5, {
        size: 8.6,
        ls: 0.75,
        fill: T.ink ? T.pen : T.text(T.accent),
        anchor: "middle",
        layer: "titles",
      });
      scene.text("Offers & claims remain unsettled commitments below.", r2(rX + rW * 0.5), ty + 18, {
        size: 8.0,
        italic: true,
        fill: T.muted,
        anchor: "middle",
        layer: "annotations",
      });
    } else {
      let printed = 0;
      for (const nt of audit.numericTransfers) {
        if (printed >= 3) break;
        const head = fitText(`${nt.asset} (${nt.count} posting${nt.count === 1 ? "" : "s"})`, rW - 110, 9.2, 7.6);
        scene.text(head.text, rX + 12, ty, { size: head.size, weight: 700, fill: T.pen, anchor: "start", layer: "labels" });
        scene.text(formatAmount(nt.totalMoved, nt.unit), rX + rW - 10, ty, {
          size: 9.4,
          weight: 700,
          fill: T.ink ? T.pen : T.text(T.accent3),
          anchor: "end",
          layer: "labels",
        });
        const flowSub = fitText(nt.flows.join("; "), rW - 24, 7.9, 6.8, { italic: true });
        scene.text(flowSub.text, rX + 12, ty + 12.5, { size: flowSub.size, italic: true, fill: T.muted, anchor: "start", layer: "annotations" });
        ty += 29;
        printed++;
      }
      for (const qt of audit.qualitativeTransfers) {
        if (printed >= 5) break;
        const head = fitText(`${qt.asset}`, rW - 105, 9.0, 7.5);
        scene.text(head.text, rX + 12, ty, { size: head.size, weight: 700, fill: T.pen, anchor: "start", layer: "labels" });
        scene.text("QUALITATIVE", rX + rW - 10, ty, {
          size: 7.4,
          ls: 0.6,
          fill: T.trim,
          anchor: "end",
          layer: "labels",
        });
        const sub = fitText(`${qt.actor} → ${qt.object} (${qt.locator || "attested custody"})`, rW - 24, 7.9, 6.8, { italic: true });
        scene.text(sub.text, rX + 12, ty + 12.5, { size: sub.size, italic: true, fill: T.muted, anchor: "start", layer: "annotations" });
        ty += 29;
        printed++;
      }
    }

    rY += card1H + 10;

    // Card 2: Outstanding Offers, Valuations & Claims (Non-Transfer Commitments)
    const card2H = Math.min(220, 48 + Math.max(1, Math.min(5, audit.commitments.length)) * 32);
    scene.rect(rX, rY, rW, card2H, {
      rx: 3.5,
      fill: T.panel,
      stroke: T.border,
      sw: 0.9,
      layer: "bands",
    });
    scene.rect(rX, rY, 3.5, card2H, {
      rx: 1.5,
      fill: T.ink ? "#3a3a3a" : T.highlight,
      stroke: "none",
      layer: "bands",
    });
    scene.text("OFFERS, VALUATIONS & CLAIMS", rX + 12, rY + 16, {
      size: 8.4,
      ls: 1.05,
      fill: T.ink ? T.pen : T.text(T.highlight),
      anchor: "start",
      layer: "titles",
    });
    scene.text("EXCLUDED FROM TRANSFERS", rX + rW - 8, rY + 16, {
      size: 7.2,
      ls: 0.45,
      fill: T.muted,
      anchor: "end",
      layer: "labels",
    });
    scene.line(rX + 10, rY + 23, rX + rW - 8, rY + 23, { stroke: T.border, sw: 0.6, opacity: 0.65, layer: "grid" });

    let cy2 = rY + 38;
    if (!audit.commitments.length) {
      scene.text("No unfulfilled offers or disputed claims in current scope.", rX + 12, cy2, {
        size: 8.4,
        italic: true,
        fill: T.muted,
        anchor: "start",
        layer: "annotations",
      });
    } else {
      audit.commitments.slice(0, 5).forEach((cm) => {
        const ks = kindSpec(cm.kind, T);
        const amtStr = cm.amount !== null ? formatAmount(cm.amount, cm.unit) : "Unquantified";
        const cTitle = fitText(`#${cm.order} ${ks.label}: ${cm.asset}`, rW - 104, 8.7, 7.4);
        scene.text(cTitle.text, rX + 12, cy2, { size: cTitle.size, weight: 700, fill: ks.text, anchor: "start", layer: "labels" });
        const aFit = fitText(amtStr, 86, 8.3, 7.0, { italic: cm.amount === null });
        scene.text(aFit.text, rX + rW - 10, cy2, { size: aFit.size, italic: cm.amount === null, fill: T.pen, anchor: "end", layer: "labels" });
        const condTxt = cm.condition || `${cm.actor} → ${cm.object} (${cm.locator})`;
        const cSub = fitText(condTxt, rW - 24, 7.9, 6.8, { italic: true });
        scene.text(cSub.text, rX + 12, cy2 + 12, { size: cSub.size, italic: true, fill: T.muted, anchor: "start", layer: "annotations" });
        cy2 += 31;
      });
    }

    rY += card2H + 10;

    // Card 3: Active Entry / Evidence Commentary Box (fills remaining railPanel cleanly)
    const card3H = Math.max(88, railPanel.y + railPanel.h - rY - 8);
    scene.rect(rX, rY, rW, card3H, {
      rx: 3.5,
      fill: T.panelAlt,
      fillOp: T.ink ? 0.65 : 0.72,
      stroke: T.border,
      sw: 0.85,
      layer: "bands",
    });
    const focusEnt =
      (focusEntryId && M.entryById.get(focusEntryId)) ||
      (activeStepIdx !== null && entryLayouts[activeStepIdx]) ||
      entryLayouts[entryLayouts.length - 1] ||
      null;

    scene.text(
      focusEnt && (focusEntryId || activeStepIdx !== null) ? `ACTIVE ENTRY #${focusEnt.order} DOSSIER` : "EVIDENCE & COMMENTARY",
      rX + 12,
      rY + 16,
      { size: 8.4, ls: 1.05, fill: T.trim, anchor: "start", layer: "titles" },
    );
    scene.line(rX + 10, rY + 23, rX + rW - 8, rY + 23, { stroke: T.border, sw: 0.6, opacity: 0.65, layer: "grid" });

    let ey3 = rY + 37;
    if (focusEnt && (focusEntryId || activeStepIdx !== null)) {
      const ks = kindSpec(focusEnt.kind, T);
      const hFit = fitText(`${ks.label} · ${focusEnt.asset} (${formatAmount(focusEnt.amount, focusEnt.unit, focusEnt.qualitative)})`, rW - 24, 9.1, 7.6);
      scene.text(hFit.text, rX + 12, ey3, { size: hFit.size, weight: 700, fill: T.pen, anchor: "start", layer: "labels" });
      ey3 += 15;
      const pFit = fitText(`Parties: ${focusEnt.actor} → ${focusEnt.object}  |  Locator: ${focusEnt.locator || "—"}`, rW - 24, 8.2, 7.0);
      scene.text(pFit.text, rX + 12, ey3, { size: pFit.size, fill: T.trim, anchor: "start", layer: "labels" });
      ey3 += 14;
      const detailTxt = [
        focusEnt.condition ? `Condition: ${focusEnt.condition}` : "",
        focusEnt.predecessor ? `Triggered by: #${M.entryById.get(focusEnt.predecessor)?.order || focusEnt.predecessor}` : "",
        focusEnt.note,
      ]
        .filter(Boolean)
        .join(" · ");
      const dLines = wrapText(detailTxt || "Primary passage record in the ledger.", rW - 24, 8.3, {
        italic: true,
        maxLines: Math.max(2, Math.floor((rY + card3H - ey3 - 6) / 12)),
      });
      dLines.forEach((ln, li) => {
        scene.text(ln, rX + 12, ey3 + li * 12.2, { size: 8.3, italic: true, fill: T.muted, anchor: "start", layer: "annotations" });
      });
    } else {
      const summaryBody =
        M.notes.join(" ") ||
        `${M.entries.length} ledger postings across ${M.accounts.length} accounts (${audit.verifiedTransferCount} verified transfer${audit.verifiedTransferCount === 1 ? "" : "s"}, ${audit.commitments.length} offer/valuation/claim, ${audit.observations.length} observation${audit.observations.length === 1 ? "" : "s"}, ${audit.consequences.length} consequence${audit.consequences.length === 1 ? "" : "s"}).`;
      const sLines = wrapText(summaryBody, rW - 24, 8.4, {
        italic: true,
        maxLines: Math.max(2, Math.floor((card3H - 36) / 12.8)),
      });
      sLines.forEach((ln, li) => {
        scene.text(ln, rX + 12, ey3 + li * 12.8, { size: 8.4, italic: true, fill: T.muted, anchor: "start", layer: "annotations" });
      });
    }

    // -------------------------------------------------------------------------
    // 7. BOTTOM ACCOUNT SUMMARY & ANCHOR FOOTER STRIP
    // -------------------------------------------------------------------------
    scene.rect(chrome.leftX, footerY, chrome.width, footerH, {
      rx: 4,
      fill: T.panel,
      fillOp: T.ink ? 1 : 0.94,
      stroke: T.border,
      sw: 1.0,
      layer: "bg",
    });
    const fSplit = r2(chrome.leftX + chrome.width * 0.62);
    scene.line(fSplit, footerY + 8, fSplit, footerY + footerH - 8, {
      stroke: T.border,
      sw: 0.8,
      dash: [3, 2.5],
      layer: "grid",
    });

    scene.text("ACCOUNT POSTING SUMMARY", chrome.leftX + 12, footerY + 15.5, {
      size: 8.2,
      ls: 1.1,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    const maxAcChips = Math.min(acctLayouts.length, 5);
    const acGap = 8;
    const acW = r2((fSplit - chrome.leftX - 24 - (maxAcChips - 1) * acGap) / Math.max(1, maxAcChips));
    for (let ai = 0; ai < maxAcChips; ai++) {
      const ac = acctLayouts[ai];
      const st = audit.accountStats.get(ac.name) || { outflows: 0, inflows: 0, offers: 0, claims: 0 };
      const ax = r2(chrome.leftX + 12 + ai * (acW + acGap));
      const ay = footerY + 23;
      const ah = footerH - 31;
      scene.rect(ax, ay, acW, ah, {
        rx: 3,
        fill: T.panelAlt,
        fillOp: T.ink ? 0.72 : 0.82,
        stroke: T.border,
        sw: 0.75,
        layer: "bands",
      });
      const nFit = fitText(ac.name, acW - 12, 8.6, 7.2);
      scene.text(nFit.text, ax + 6, ay + 14.5, { size: nFit.size, weight: 700, fill: T.pen, anchor: "start", layer: "labels" });
      const trSummary = fitText(`Transfers: −${st.outflows} / +${st.inflows}`, acW - 12, 7.8, 6.8);
      scene.text(trSummary.text, ax + 6, ay + 27.5, { size: trSummary.size, fill: T.ink ? T.pen : T.text(T.accent3), anchor: "start", layer: "labels" });
      const cmSummary = fitText(`Offers: ${st.offers} · Claims: ${st.claims}`, acW - 12, 7.7, 6.7, { italic: true });
      scene.text(cmSummary.text, ax + 6, ay + 40, { size: cmSummary.size, italic: true, fill: T.muted, anchor: "start", layer: "annotations" });
    }

    scene.text("SOURCE PASSAGES & LEDGER INVARIANTS", fSplit + 12, footerY + 15.5, {
      size: 8.2,
      ls: 1.1,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    const ancStr = M.anchors.length
      ? `${M.anchors.join(" · ")} — Multipliers treated as conditions on value, never observed coin counts.`
      : "Valuations, offers, and conditional multipliers are never summed into verified custody transfers.";
    const fLines = wrapText(ancStr, Math.round((chrome.rightX - fSplit - 28) * 0.88), 8.2, { italic: true, maxLines: 3 });
    fLines.forEach((ln, li) => {
      scene.text(ln, fSplit + 12, footerY + 31 + li * 13, {
        size: 8.2,
        italic: true,
        fill: T.muted,
        anchor: "start",
        layer: "annotations",
      });
    });

    // -------------------------------------------------------------------------
    // 8. DYNAMIC PLAYHEAD / HUD TELEMETRY (ZERO-OP IN DEFAULT RESTING STATE!)
    // -------------------------------------------------------------------------
    let readout = null;
    if (isDynamic) {
      if (activeStepIdx !== null && entryLayouts[activeStepIdx]) {
        const el = entryLayouts[activeStepIdx];
        const ks = kindSpec(el.kind, T);
        const pips = [{ y: el.yFrom, color: ks.stroke, r: 4.0 }];
        if (el.hasDistinctTargetLane) pips.push({ y: el.yTo, color: ks.stroke, r: 4.0 });

        const headTitle = `#${el.order} · ${ks.label} — ${el.asset}`;
        const subLbl = `${el.actor} → ${el.object} · ${formatAmount(el.amount, el.unit, el.qualitative)}`;
        scene.drawPlayheadLine(el.x, laneY0 - 4, laneY1 + 4, T.highlight, headTitle, {
          sublabel: subLbl,
          pips,
          minX: laneX0,
          maxX: laneX1,
          labelY: laneY0 + 16,
          layer: "hud",
        });

        readout = {
          title: headTitle,
          subtitle: subLbl,
          summary: `${headTitle} · ${audit.verifiedTransferCount} observed transfer${audit.verifiedTransferCount === 1 ? "" : "s"}`,
          metrics: [
            { label: "Step", value: `${activeStepIdx + 1}/${entryLayouts.length}` },
            { label: "Verified Transfers", value: String(audit.verifiedTransferCount) },
            { label: "Open Commitments", value: String(audit.commitments.length) },
          ],
          note: el.condition || el.locator || "",
        };
      } else {
        const modeTitle =
          dynMode === "verified-transfers"
            ? "VERIFIED CUSTODY TRANSFERS ONLY"
            : dynMode === "claims-only"
              ? "OFFERS, VALUATIONS & CLAIMS"
              : dynMode === "disputed"
                ? "DISPUTED & COERCIVE POSTINGS"
                : focusAcctId
                  ? `ACCOUNT · ${M.acctById.get(focusAcctId)?.name || focusAcctId}`
                  : focusAsset
                    ? `ASSET · ${focusAsset}`
                    : focusEntryId && M.entryById.has(focusEntryId)
                      ? `CHAIN · #${M.entryById.get(focusEntryId).order} ${M.entryById.get(focusEntryId).asset}`
                      : "LEDGER FILTER";
        const subLbl = `${audit.verifiedTransferCount} observed transfer${audit.verifiedTransferCount === 1 ? "" : "s"} · ${audit.commitments.length} offer/claim`;
        scene.drawReadoutChip(r2((laneX0 + laneX1) * 0.5), laneY0 + 16, modeTitle, subLbl, c, {
          color: dynMode === "verified-transfers" ? T.accent3 : dynMode === "disputed" ? T.accent : T.highlight,
          minX: laneX0 + 6,
          maxX: laneX1 - 6,
          maxW: Math.min(360, laneW - 20),
          layer: "hud",
        });
        readout = {
          title: modeTitle,
          subtitle: subLbl,
          summary: `${modeTitle} · ${subLbl}`,
          metrics: [
            { label: "Verified Transfers", value: String(audit.verifiedTransferCount) },
            { label: "Offers & Claims", value: String(audit.commitments.length) },
            { label: "Accounts", value: String(M.accounts.length) },
          ],
        };
      }
    }

    scene.setMeta({
      dynamicActive: isDynamic,
      readout,
      geometry: {
        kind: "flow",
        archetype: "flow",
        grammar: "ledger",
        spineLeft: laneX0,
        spineRight: laneX1,
        band1Top: laneY0,
        band3Bottom: laneY1,
        xs: entryLayouts.map((e) => e.x),
        stages: entryLayouts.map((e, idx) => ({
          id: e.id,
          idx,
          x: e.x,
          place: `#${e.order} ${e.asset}`,
          date: `${e.kind} · ${formatAmount(e.amount, e.unit, e.qualitative)}`,
          kind: e.kind,
          isTransfer: isCustodyTransfer(e),
        })),
        accounts: acctLayouts.map((a) => ({ id: a.id, name: a.name, y: a.y })),
      },
    });
  }

  registry.register("ledger", buildLedger);

  if (typeof module !== "undefined") {
    module.exports = { buildLedger, normalizeSpec, computeAudit };
  }
})(
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasScene : typeof AtlasScene !== "undefined" ? AtlasScene : null,
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasDiagramRegistry : typeof AtlasDiagramRegistry !== "undefined" ? AtlasDiagramRegistry : null,
);
