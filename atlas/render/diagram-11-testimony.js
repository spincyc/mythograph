// Mythograph v3 Diagram Archetype 11: "testimony" (Testimony & Transmission Graph)
// Pure AtlasScene declarative vector renderer with 100% SVG/Canvas2D parity across Folio, Obsidian & Ink themes.
// Separates Origin Propositions, Material Carriers/Copies, Witness Access/Disclosure (PROV-O), and Competing
// Attributions — preserving explicit epistemic gaps between dispatch, carriage, inferred receipt, and attested access.
((sceneMod, registry) => {
  "use strict";
  if (!sceneMod || !registry) return;

  const S = sceneMod;
  const { W, H, num, r1, r2, luminance, estWidth, wrapText, fitText, truncate, drawPlateChrome } = S;

  const CARRIER_PALETTE = [
    "#1f5a7a", // archival sapphire
    "#2b6144", // deep viridian
    "#7c4d1a", // umber ochre
    "#6a3a7a", // royal plum
    "#9c2f24", // cinnabar red
    "#3a5f6b", // slate teal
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

  function slugId(str, fb = "node") {
    const s = cleanStr(str, fb)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return s || fb;
  }

  function humanizeKey(str) {
    return cleanStr(str, "")
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  function normEvidence(raw) {
    const e = cleanStr(raw, "primary").toLowerCase();
    if (e === "secondary" || e === "inferred" || e === "disputed") return e;
    return "primary";
  }

  function normActionKind(raw) {
    const k = cleanStr(raw, "report").toLowerCase().replace(/[\s_]+/g, "-");
    const known = new Set([
      "compose",
      "dispatch",
      "carry",
      "receive",
      "hear",
      "read",
      "transcribe",
      "report",
      "act",
      "copy",
      "hearsay",
      "forged",
      "intercepted",
      "delayed",
    ]);
    if (known.has(k)) return k;
    if (k === "write" || k === "record" || k === "author") return "compose";
    if (k === "send" || k === "mail" || k === "post") return "dispatch";
    if (k === "bear" || k === "deliver") return "carry";
    if (k === "listen") return "hear";
    if (k === "forge" || k === "falsify") return "forged";
    if (k === "intercept" || k === "steal") return "intercepted";
    if (k === "delay") return "delayed";
    return "report";
  }

  // Classify every action / edge into canonical transmission arrow grammar:
  // "direct" | "copy" | "dispatch" | "hearsay" | "forged" | "intercepted" | "delayed"
  function classifyTransmission(act) {
    const exp = cleanStr(act.transmission || act.type, "").toLowerCase();
    if (["direct", "copy", "dispatch", "hearsay", "forged", "intercepted", "delayed"].includes(exp)) return exp;
    if (act.evidence === "disputed") return "forged";
    if (act.kind === "forged") return "forged";
    if (act.kind === "intercepted") return "intercepted";
    if (act.kind === "delayed") return "delayed";
    if (act.kind === "transcribe" || act.kind === "copy" || act.output) return "copy";
    if (act.kind === "dispatch" || act.kind === "carry") return "dispatch";
    if (act.evidence === "inferred" || act.kind === "hearsay") return "hearsay";
    if (act.kind === "report" && act.evidence !== "primary") return "hearsay";
    return "direct";
  }

  function isFirsthandAttested(act) {
    const tx = act.txType;
    if (act.evidence === "inferred" || act.evidence === "disputed") return false;
    if (tx === "hearsay" || tx === "forged" || tx === "intercepted" || tx === "dispatch" || tx === "delayed") return false;
    return ["compose", "hear", "read", "transcribe", "copy", "report", "act"].includes(act.kind);
  }

  function isDisputedOrGap(act) {
    return (
      act.evidence === "inferred" ||
      act.evidence === "disputed" ||
      act.txType === "hearsay" ||
      act.txType === "forged" ||
      act.txType === "intercepted" ||
      act.txType === "delayed" ||
      act.kind === "carry" ||
      act.kind === "dispatch"
    );
  }

  function txStyle(txType, T) {
    const map = {
      direct: { label: "DIRECT / ATTESTED", short: "Direct", color: T.accent3, dash: null, open: false, gap: false, barb: false },
      copy: { label: "COPY / DERIVATION", short: "Copy Fork", color: T.accent2, dash: null, open: false, gap: false, barb: false, dbl: true },
      dispatch: { label: "DISPATCH / CARRY", short: "Dispatch", color: T.trim, dash: [5, 3], open: true, gap: false, barb: false },
      hearsay: { label: "HEARSAY / INFERRED", short: "Inferred", color: T.highlight, dash: [3.2, 3.0], open: true, gap: true, barb: false },
      delayed: { label: "DELAYED CHANNEL", short: "Delayed", color: T.accent4, dash: [6, 3, 1.5, 3], open: true, gap: true, barb: false },
      forged: { label: "FORGED / DISPUTED", short: "Forged", color: T.accent, dash: [4, 2.2], open: false, gap: false, barb: true },
      intercepted: { label: "INTERCEPTED", short: "Intercepted", color: T.accent, dash: [5, 2, 2, 2], open: false, gap: false, barb: true },
    };
    const info = map[txType] || map.direct;
    return {
      ...info,
      stroke: T.ink ? "#181818" : T.stroke(info.color),
      fill: T.ink ? (txType === "direct" || txType === "copy" ? "#e5e5e5" : "#f7f7f7") : T.fill(info.color),
      text: T.ink ? "#141414" : T.text(info.color),
    };
  }

  function chamferRectPath(x, y, w, h, ch = 6) {
    const c = Math.max(2, Math.min(ch, w * 0.25, h * 0.25));
    return (
      `M${r2(x + c)} ${r2(y)} H${r2(x + w - c)} L${r2(x + w)} ${r2(y + c)} ` +
      `V${r2(y + h - c)} L${r2(x + w - c)} ${r2(y + h)} H${r2(x + c)} ` +
      `L${r2(x)} ${r2(y + h - c)} V${r2(y + c)} Z`
    );
  }

  function drawOpenArrow(scene, x, y, angleRad, col, bg, len = 7.5, halfW = 3.6, layer = "links") {
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);
    const bx = x - cos * len;
    const by = y - sin * len;
    const lx = bx - sin * halfW;
    const ly = by + cos * halfW;
    const rx = bx + sin * halfW;
    const ry = by - cos * halfW;
    scene.path(`M${r2(lx)} ${r2(ly)} L${r2(x)} ${r2(y)} L${r2(rx)} ${r2(ry)}`, {
      fill: bg || "none",
      stroke: col,
      sw: 1.5,
      cap: "round",
      join: "round",
      layer,
    });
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
      scene.circle(cx, cy, r * 0.36, { fill: fg, stroke: "none", layer });
    }
  }

  // Pure inline vector glyph for PROV-O activities / media
  function drawActivityGlyph(scene, kind, cx, cy, r, col, bg, layer = "nodes") {
    const x = r2(cx);
    const y = r2(cy);
    const rad = Math.max(2.6, num(r, 4.0));
    if (kind === "compose") {
      // Quill nib diamond + spine
      scene.path(`M${x} ${r2(y - rad)} L${r2(x + rad * 0.72)} ${y} L${x} ${r2(y + rad)} L${r2(x - rad * 0.72)} ${y} Z`, {
        fill: col,
        stroke: "none",
        layer,
      });
      scene.line(x, y - rad * 0.3, x, y + rad * 0.75, { stroke: bg, sw: 0.9, layer });
      return;
    }
    if (kind === "hear") {
      // Soundwave concentric arcs
      scene.circle(x - rad * 0.35, y, rad * 0.28, { fill: col, stroke: "none", layer });
      scene.path(`M${r2(x + rad * 0.05)} ${r2(y - rad * 0.55)} Q${r2(x + rad * 0.55)} ${y} ${r2(x + rad * 0.05)} ${r2(y + rad * 0.55)}`, {
        fill: "none",
        stroke: col,
        sw: 1.15,
        cap: "round",
        layer,
      });
      scene.path(`M${r2(x + rad * 0.45)} ${r2(y - rad * 0.85)} Q${r2(x + rad * 1.05)} ${y} ${r2(x + rad * 0.45)} ${r2(y + rad * 0.85)}`, {
        fill: "none",
        stroke: col,
        sw: 1.05,
        cap: "round",
        layer,
      });
      return;
    }
    if (kind === "read") {
      // Open folio book glyph
      scene.path(
        `M${r2(x - rad * 0.9)} ${r2(y - rad * 0.55)} Q${r2(x - rad * 0.4)} ${r2(y - rad * 0.8)} ${x} ${r2(y - rad * 0.45)} ` +
          `Q${r2(x + rad * 0.4)} ${r2(y - rad * 0.8)} ${r2(x + rad * 0.9)} ${r2(y - rad * 0.55)} ` +
          `V${r2(y + rad * 0.6)} Q${r2(x + rad * 0.4)} ${r2(y + rad * 0.35)} ${x} ${r2(y + rad * 0.65)} ` +
          `Q${r2(x - rad * 0.4)} ${r2(y + rad * 0.35)} ${r2(x - rad * 0.9)} ${r2(y + rad * 0.6)} Z`,
        { fill: bg, stroke: col, sw: 1.1, layer },
      );
      scene.line(x, y - rad * 0.45, x, y + rad * 0.65, { stroke: col, sw: 0.9, layer });
      return;
    }
    if (kind === "transcribe" || kind === "copy") {
      // Derivation fork Y
      scene.path(
        `M${r2(x - rad * 0.8)} ${y} H${r2(x - rad * 0.1)} ` +
          `M${r2(x - rad * 0.1)} ${y} L${r2(x + rad * 0.8)} ${r2(y - rad * 0.68)} ` +
          `M${r2(x - rad * 0.1)} ${y} L${r2(x + rad * 0.8)} ${r2(y + rad * 0.68)}`,
        { fill: "none", stroke: col, sw: 1.35, cap: "round", layer },
      );
      scene.circle(x + rad * 0.8, y + rad * 0.68, 1.5, { fill: col, stroke: "none", layer });
      return;
    }
    if (kind === "dispatch" || kind === "carry") {
      // Open envelope / transit chevron
      scene.path(
        `M${r2(x - rad * 0.85)} ${r2(y - rad * 0.55)} H${r2(x + rad * 0.85)} V${r2(y + rad * 0.55)} H${r2(x - rad * 0.85)} Z ` +
          `M${r2(x - rad * 0.85)} ${r2(y - rad * 0.55)} L${x} ${r2(y + rad * 0.12)} L${r2(x + rad * 0.85)} ${r2(y - rad * 0.55)}`,
        { fill: bg, stroke: col, sw: 1.15, join: "round", layer },
      );
      return;
    }
    if (kind === "forged" || kind === "intercepted") {
      // Seal fracture X
      scene.path(
        `M${r2(x - rad * 0.72)} ${r2(y - rad * 0.72)} L${r2(x + rad * 0.72)} ${r2(y + rad * 0.72)} ` +
          `M${r2(x + rad * 0.72)} ${r2(y - rad * 0.72)} L${r2(x - rad * 0.72)} ${r2(y + rad * 0.72)}`,
        { fill: "none", stroke: col, sw: 1.45, cap: "round", layer },
      );
      return;
    }
    // Default (receive / report / act): ringed bullseye
    scene.circle(x, y, rad * 0.75, { fill: bg, stroke: col, sw: 1.2, layer });
    scene.circle(x, y, rad * 0.34, { fill: col, stroke: "none", layer });
  }

  // Normalize BOTH research dossier transmission specs AND rich generalized Mythograph plates
  function normalizeSpec(spec, geo, data) {
    const s = spec && typeof spec === "object" ? spec : {};

    // 1. Carriers / physical copies / channels
    const rawCarriers = Array.isArray(s.carriers)
      ? s.carriers
      : Array.isArray(s.documents)
        ? s.documents
        : Array.isArray(s.channels)
          ? s.channels
          : [];
    const carriers = [];
    const carrierById = new Map();
    rawCarriers.forEach((cr, idx) => {
      if (!cr || typeof cr !== "object") return;
      const id = cleanStr(cr.id, `carrier_${idx + 1}`);
      const contentKey = cleanStr(cr.contentKey || cr.originId || cr.proposition, "origin-content");
      const obj = {
        id,
        label: cleanStr(cr.label || cr.name || humanizeKey(id), id),
        medium: cleanStr(cr.medium || cr.channel, "document"),
        contentKey,
        derivedFrom: cleanStr(cr.derivedFrom || cr.parent, "") || null,
        locator: cleanStr(cr.locator, ""),
        evidence: normEvidence(cr.evidence),
        note: cleanStr(cr.note, ""),
        color: cr.color || CARRIER_PALETTE[idx % CARRIER_PALETTE.length],
        idx,
      };
      carriers.push(obj);
      carrierById.set(obj.id, obj);
    });
    if (!carriers.length) {
      const def = {
        id: "primary-record",
        label: "Primary Record",
        medium: "testimony",
        contentKey: "origin-event",
        derivedFrom: null,
        locator: "",
        evidence: "primary",
        note: "",
        color: CARRIER_PALETTE[0],
        idx: 0,
      };
      carriers.push(def);
      carrierById.set(def.id, def);
    }

    // 2. Origin Propositions / Content Keys (Stratum I)
    const rawProps = Array.isArray(s.propositions)
      ? s.propositions
      : Array.isArray(s.origins)
        ? s.origins
        : Array.isArray(s.contents)
          ? s.contents
          : [];
    const propositions = [];
    const propByKey = new Map();
    const addProp = (pObj) => {
      const key = cleanStr(pObj.key || pObj.id, `prop_${propositions.length + 1}`);
      if (propByKey.has(key)) return propByKey.get(key);
      const prop = {
        id: cleanStr(pObj.id, `prop:${key}`),
        key,
        label: cleanStr(pObj.label || pObj.title, humanizeKey(key)),
        summary: cleanStr(pObj.summary || pObj.note, ""),
        locator: cleanStr(pObj.locator, ""),
        evidence: normEvidence(pObj.evidence),
      };
      propositions.push(prop);
      propByKey.set(key, prop);
      propByKey.set(prop.id, prop);
      return prop;
    };
    rawProps.forEach((p) => {
      if (!p) return;
      if (typeof p === "string") addProp({ key: p });
      else addProp(p);
    });
    carriers.forEach((cr) => {
      if (!propByKey.has(cr.contentKey)) {
        addProp({ key: cr.contentKey, locator: cr.locator, evidence: cr.evidence });
      }
    });

    // 3. Actions / Transmission Steps (sorted chronologically by order)
    const rawActions = Array.isArray(s.actions)
      ? s.actions
      : Array.isArray(s.steps)
        ? s.steps
        : Array.isArray(s.transmissions)
          ? s.transmissions
          : Array.isArray(s.edges)
            ? s.edges
            : [];

    const actions = rawActions
      .filter((a) => a && typeof a === "object")
      .map((a, idx) => {
        const id = cleanStr(a.id, `act_${idx + 1}`);
        const kind = normActionKind(a.kind || a.type);
        const carrierId = cleanStr(a.carrier || a.carrierId || a.document, carriers[0].id);
        const resolvedCarrier = carrierById.has(carrierId) ? carrierId : carriers[0].id;
        const outputId = cleanStr(a.output || a.outputCarrier, "") || null;
        const actor = cleanStr(a.actor || a.from || a.source || a.witness, "Witness");
        const recipient = cleanStr(a.recipient || a.to || a.target, "") || null;
        const evidence = normEvidence(a.evidence);
        const actObj = {
          id,
          order: Number.isFinite(a.order) ? a.order : Number.isFinite(a.step) ? a.step : idx + 1,
          _rawIdx: idx,
          actor,
          recipient,
          kind,
          carrier: resolvedCarrier,
          output: outputId && carrierById.has(outputId) ? outputId : null,
          claim: cleanStr(a.claim || a.label || a.summary, `${humanizeKey(kind)} (${resolvedCarrier})`),
          locator: cleanStr(a.locator || a.passage, ""),
          evidence,
          transmission: cleanStr(a.transmission || a.type, ""),
          modality: cleanStr(a.modality, ""),
          note: cleanStr(a.note, ""),
          refs: Array.isArray(a.refs) ? a.refs : [],
        };
        actObj.txType = classifyTransmission(actObj);
        return actObj;
      })
      .sort((a, b) => a.order - b.order || a._rawIdx - b._rawIdx);

    actions.forEach((a, idx) => {
      a.idx = idx;
    });

    // Ensure any carrier referenced in action.output links its derivedFrom if missing
    actions.forEach((a) => {
      if (a.output && carrierById.has(a.output)) {
        const outCr = carrierById.get(a.output);
        if (!outCr.derivedFrom) outCr.derivedFrom = a.carrier;
      }
    });

    // 4. Witnesses / Participants (Stratum III)
    const witnesses = [];
    const witnessById = new Map();
    const witnessByName = new Map();
    const addWitness = (wObj) => {
      const name = cleanStr(wObj.name || wObj.label, `Witness ${witnesses.length + 1}`);
      const id = cleanStr(wObj.id, `w:${slugId(name, `w_${witnesses.length + 1}`)}`);
      if (witnessById.has(id)) return witnessById.get(id);
      if (witnessByName.has(name.toLowerCase())) return witnessByName.get(name.toLowerCase());
      const w = {
        id,
        name,
        role: cleanStr(wObj.role, ""),
        color: wObj.color || null,
        note: cleanStr(wObj.note, ""),
        rolesObserved: [],
        attestedAccess: false,
        carriedOnly: false,
        inferredOnly: false,
        addressedOnly: false,
        idx: witnesses.length,
      };
      witnesses.push(w);
      witnessById.set(w.id, w);
      witnessByName.set(w.name.toLowerCase(), w);
      return w;
    };

    const rawWitnesses = Array.isArray(s.witnesses)
      ? s.witnesses
      : Array.isArray(s.participants)
        ? s.participants
        : Array.isArray(s.agents)
          ? s.agents
          : [];
    rawWitnesses.forEach((w) => {
      if (!w) return;
      if (typeof w === "string") addWitness({ name: w });
      else addWitness(w);
    });
    actions.forEach((a) => {
      const wActor = addWitness({ name: a.actor });
      a.actorId = wActor.id;
      if (a.recipient) {
        const wRec = addWitness({ name: a.recipient });
        a.recipientId = wRec.id;
      } else {
        a.recipientId = null;
      }
    });
    if (!witnesses.length) {
      addWitness({ id: "w:witness-1", name: "Primary Witness" });
    }

    // Compute strict PROV-O witness access classification (separating carried / addressed / inferred / attested!)
    witnesses.forEach((w) => {
      const roles = new Set();
      let hasAttestedReadHearCompose = false;
      let hasCarry = false;
      let hasInferred = false;
      let hasAddressed = false;

      for (const a of actions) {
        if (a.actorId === w.id) {
          if (a.kind === "compose") {
            roles.add("COMPOSED");
            hasAttestedReadHearCompose = true;
          } else if (a.kind === "hear") {
            roles.add("HEARD");
            if (a.evidence === "primary") hasAttestedReadHearCompose = true;
          } else if (a.kind === "read") {
            roles.add("READ");
            if (a.evidence === "primary") hasAttestedReadHearCompose = true;
          } else if (a.kind === "transcribe" || a.kind === "copy") {
            roles.add("TRANSCRIBED");
            if (a.evidence === "primary") hasAttestedReadHearCompose = true;
          } else if (a.kind === "carry") {
            roles.add("CARRIED");
            hasCarry = true;
          } else if (a.kind === "dispatch") {
            roles.add("DISPATCHED");
          } else if (a.kind === "receive") {
            if (a.evidence === "inferred") {
              roles.add("INFERRED RECEIPT");
              hasInferred = true;
            } else {
              roles.add("RECEIVED");
              hasAttestedReadHearCompose = true;
            }
          } else if (a.kind === "report") {
            roles.add("REPORTED");
            if (a.evidence === "primary") hasAttestedReadHearCompose = true;
          } else if (a.kind === "forged" || a.kind === "intercepted") {
            roles.add(a.kind.toUpperCase());
          } else {
            roles.add(a.kind.toUpperCase());
          }
        }
        if (a.recipientId === w.id) {
          roles.add("ADDRESSED");
          hasAddressed = true;
        }
      }
      w.rolesObserved = Array.from(roles);
      w.attestedAccess = hasAttestedReadHearCompose;
      w.carriedOnly = hasCarry && !hasAttestedReadHearCompose;
      w.inferredOnly = hasInferred && !hasAttestedReadHearCompose;
      w.addressedOnly = hasAddressed && !hasAttestedReadHearCompose && !hasCarry && !hasInferred;
    });

    // 5. Competing Attributions & Epistemic Modality Audits (Stratum IV)
    const rawAttrs = Array.isArray(s.attributions) ? s.attributions : Array.isArray(s.competing) ? s.competing : [];
    const attributions = [];
    rawAttrs.forEach((at, idx) => {
      if (!at || typeof at !== "object") return;
      attributions.push({
        id: cleanStr(at.id, `attr_${idx + 1}`),
        label: cleanStr(at.label || at.claim, `Attribution ${idx + 1}`),
        speaker: cleanStr(at.speaker || at.witness, ""),
        carrier: cleanStr(at.carrier, "") || null,
        status: cleanStr(at.status || at.evidence, "disputed").toLowerCase(),
        locator: cleanStr(at.locator, ""),
        note: cleanStr(at.note, ""),
      });
    });

    // Auto-synthesize strict epistemic modality & gap callouts if spec didn't supply explicit attributions
    if (!attributions.length) {
      // 1. Flag derived carrier modality transformations (e.g., wax voice vs typescript text)
      for (const cr of carriers) {
        if (cr.derivedFrom && carrierById.has(cr.derivedFrom)) {
          const par = carrierById.get(cr.derivedFrom);
          attributions.push({
            id: `attr_mod_${cr.id}`,
            label: `Medium shift: ${par.medium} → ${cr.medium}`,
            speaker: "Modality boundary",
            carrier: cr.id,
            status: "excluded",
            locator: cr.locator,
            note: `Selecting "${cr.label}" (${cr.medium}) traces text derivation while excluding sensory qualities unique to "${par.label}".`,
          });
        }
      }
      // 2. Flag carriage without attested read edge (e.g., Urias carrying David's sealed letter!)
      for (const w of witnesses) {
        if (w.carriedOnly) {
          const cAct = actions.find((a) => a.actorId === w.id && a.kind === "carry");
          attributions.push({
            id: `attr_carry_${w.id}`,
            label: `${w.name}: carried only — no attested read edge`,
            speaker: "Custody vs Access",
            carrier: cAct?.carrier || null,
            status: "disputed",
            locator: cAct?.locator || "",
            note: `Carriage establishes physical custody by ${w.name} without attesting that ${w.name} read the contents.`,
          });
        }
      }
      // 3. Flag inferred receipts / epistemic gaps (e.g., Joab's inferred receipt!)
      for (const a of actions) {
        if (a.evidence === "inferred" || a.evidence === "disputed" || a.txType === "forged" || a.txType === "intercepted") {
          attributions.push({
            id: `attr_gap_${a.id}`,
            label: `${a.actor}: ${a.evidence === "inferred" ? "inferred" : a.txType} ${a.kind}`,
            speaker: "Epistemic Gap",
            carrier: a.carrier,
            status: a.evidence === "inferred" ? "inferred" : "disputed",
            locator: a.locator,
            note: a.claim,
          });
        }
      }
      // 4. Flag attested direct access summary if still short
      if (attributions.length < 2) {
        const directReaders = witnesses.filter((w) => w.attestedAccess).map((w) => w.name);
        attributions.push({
          id: "attr_direct_summary",
          label: directReaders.length ? `Attested direct access: ${directReaders.join(", ")}` : "No directly attested reader in passage",
          speaker: "Witness Audit",
          carrier: carriers[0]?.id || null,
          status: directReaders.length ? "attested" : "inferred",
          locator: carriers[0]?.locator || "",
          note: directReaders.length
            ? "Primary witnesses with directly narrated composition, hearing, reading, or transcription."
            : "Dispatches and carriage alone do not create an attested reading edge.",
        });
      }
    }

    return {
      title: cleanStr(s.title || s.work || data?.title || data?.name, "Testimony & Transmission Graph"),
      subtitle: cleanStr(
        geo?.subtitle || s.subtitle,
        s.work ? `${s.work} — Carriers, Witness Access & Provenance Audit` : "",
      ),
      kicker: cleanStr(geo?.kicker || s.kicker, "MYTHOGRAPH · TESTIMONY & TRANSMISSION GRAPH"),
      edition: cleanStr(geo?.edition || s.edition, ""),
      colophon: cleanStr(s.colophon || geo?.note, ""),
      work: cleanStr(s.work || data?.name, ""),
      anchors: Array.isArray(s.anchors) ? s.anchors.map(String) : [],
      propositions,
      propByKey,
      carriers,
      carrierById,
      actions,
      witnesses,
      witnessById,
      witnessByName,
      attributions,
    };
  }

  // Directed PROV-O provenance BFS (returns upstream sources + downstream recipients + reachable set).
  // Preserves carrier-isolation invariant: agent attributions on compose/transcribe are included as
  // provenance leaves without traversing sideways through unrelated sensory activities (e.g. hearing
  // voice emotion on wax cylinders when inspecting a derived typescript!).
  function computeChainBFS(M, focusId) {
    const outAdj = new Map();
    const inAdj = new Map();
    const witnessIds = new Set(M.witnesses.map((w) => w.id));
    const addEdge = (u, v) => {
      if (!u || !v || u === v) return;
      if (!outAdj.has(u)) outAdj.set(u, new Set());
      if (!inAdj.has(v)) inAdj.set(v, new Set());
      outAdj.get(u).add(v);
      inAdj.get(v).add(u);
    };

    // Build directed entity/activity provenance graph
    for (const cr of M.carriers) {
      const prop = M.propByKey.get(cr.contentKey);
      if (prop && !cr.derivedFrom) addEdge(prop.id, cr.id);
      if (cr.derivedFrom && M.carrierById.has(cr.derivedFrom)) {
        addEdge(cr.derivedFrom, cr.id);
      }
    }
    for (const a of M.actions) {
      if (a.kind === "compose") {
        addEdge(a.actorId, a.id);
        addEdge(a.id, a.carrier);
      } else if (a.kind === "transcribe" || a.kind === "copy" || a.output) {
        addEdge(a.carrier, a.id);
        addEdge(a.actorId, a.id);
        if (a.output) addEdge(a.id, a.output);
      } else if (a.kind === "dispatch") {
        addEdge(a.actorId, a.id);
        addEdge(a.carrier, a.id);
        if (a.recipientId) addEdge(a.id, a.recipientId);
      } else {
        // hear, read, carry, receive, report, act, forged, intercepted
        addEdge(a.carrier, a.id);
        addEdge(a.id, a.actorId);
        if (a.recipientId) addEdge(a.id, a.recipientId);
      }
    }
    for (const at of M.attributions) {
      if (at.carrier) addEdge(at.carrier, at.id);
    }

    const upstream = new Set();
    const downstream = new Set();

    // Upstream BFS (do NOT expand further upstream through a witness node unless witness is the focus itself)
    const qUp = [focusId];
    const seenUp = new Set([focusId]);
    while (qUp.length) {
      const cur = qUp.shift();
      if (cur !== focusId && witnessIds.has(cur)) continue;
      for (const prev of inAdj.get(cur) || []) {
        if (!seenUp.has(prev)) {
          seenUp.add(prev);
          upstream.add(prev);
          qUp.push(prev);
        }
      }
    }

    // Downstream BFS (do NOT expand further downstream through a witness node unless witness is the focus itself)
    const qDn = [focusId];
    const seenDn = new Set([focusId]);
    while (qDn.length) {
      const cur = qDn.shift();
      if (cur !== focusId && witnessIds.has(cur)) continue;
      for (const nxt of outAdj.get(cur) || []) {
        if (!seenDn.has(nxt)) {
          seenDn.add(nxt);
          downstream.add(nxt);
          qDn.push(nxt);
        }
      }
    }

    const all = new Set([focusId, ...upstream, ...downstream]);
    return { focusId, upstream, downstream, all };
  }

  function buildTestimony(scene, spec, c, geo, data, dv = null) {
    const T = S.theme(c);
    const M = normalizeSpec(spec, geo, data);

    // Dynamic state resolution (null / empty / default = 100% resting full plate!)
    const rawMode = cleanStr(dv?.mode, "").toLowerCase();
    const dynMode =
      rawMode === "firsthand-only" || rawMode === "access-only" || rawMode === "attested" || rawMode === "direct"
        ? "firsthand-only"
        : rawMode === "disputed-highlight" || rawMode === "disputed" || rawMode === "gaps"
          ? "disputed-highlight"
          : rawMode === "channel-trace" || rawMode === "carriers" || rawMode === "copies"
            ? "channel-trace"
            : null;
    const dynLens = cleanStr(dv?.lens, "") || null;
    const dynFocusId = cleanStr(dv?.focusId, "") || null;
    const dynStep = dv?.step !== undefined && dv?.step !== null && Number.isFinite(dv.step) ? Math.round(dv.step) : null;
    const dynPlayhead = dv?.playhead && typeof dv.playhead === "object" ? dv.playhead : null;
    const isDynamic = Boolean(dynMode || dynLens || dynFocusId || dynStep !== null || dynPlayhead);

    // Resolve focus node ID across propositions, carriers, actions, witnesses, and attributions
    let resolvedFocusId = null;
    let focusDisplayName = "";
    const matchNode = (tok) => {
      if (!tok || tok === "all") return;
      const lo = tok.toLowerCase();
      const cr = M.carriers.find((x) => x.id === tok || x.label.toLowerCase() === lo);
      if (cr) {
        resolvedFocusId = cr.id;
        focusDisplayName = `${cr.label} (${cr.medium})`;
        return;
      }
      const w = M.witnesses.find((x) => x.id === tok || x.name.toLowerCase() === lo || slugId(x.name) === lo);
      if (w) {
        resolvedFocusId = w.id;
        focusDisplayName = w.name;
        return;
      }
      const a = M.actions.find((x) => x.id === tok);
      if (a) {
        resolvedFocusId = a.id;
        focusDisplayName = `#${a.order} ${a.actor} (${a.kind})`;
        return;
      }
      const p = M.propositions.find((x) => x.id === tok || x.key === tok || x.label.toLowerCase() === lo);
      if (p) {
        resolvedFocusId = p.id;
        focusDisplayName = p.label;
        return;
      }
      const at = M.attributions.find((x) => x.id === tok);
      if (at) {
        resolvedFocusId = at.id;
        focusDisplayName = at.label;
      }
    };
    if (isDynamic) {
      if (dynLens) matchNode(dynLens);
      if (dynFocusId) matchNode(dynFocusId);
    }

    const chain = resolvedFocusId ? computeChainBFS(M, resolvedFocusId) : null;
    const activeStepIdx =
      isDynamic && dynStep !== null && M.actions.length
        ? clamp(dynStep, 0, M.actions.length - 1)
        : null;

    // Opacity helpers for dynamic modes, BFS chain tracing & disclosure stage scrubber
    const actionAlpha = (a) => {
      if (!isDynamic) return 1;
      let al = 1;
      if (activeStepIdx !== null && a.idx > activeStepIdx) al = Math.min(al, 0.14);
      if (dynMode === "firsthand-only" && !isFirsthandAttested(a)) al = Math.min(al, 0.14);
      if (dynMode === "disputed-highlight" && !isDisputedOrGap(a)) al = Math.min(al, 0.22);
      if (dynMode === "channel-trace" && a.txType !== "copy" && a.kind !== "compose") al = Math.min(al, 0.24);
      if (chain && !chain.all.has(a.id)) al = Math.min(al, 0.14);
      return al;
    };

    const nodeAlpha = (id, kind = "generic") => {
      if (!isDynamic) return 1;
      let al = 1;
      if (chain && !chain.all.has(id)) al = Math.min(al, 0.65);
      if (dynMode === "channel-trace" && kind === "witness") al = Math.min(al, 0.34);
      if (dynMode === "firsthand-only" && kind === "witness") {
        const w = M.witnessById.get(id);
        if (w && !w.attestedAccess) al = Math.min(al, 0.22);
      }
      if (dynMode === "disputed-highlight" && kind === "witness") {
        const w = M.witnessById.get(id);
        if (w && w.attestedAccess && !w.inferredOnly && !w.carriedOnly) al = Math.min(al, 0.32);
      }
      return al;
    };

    const bfsHighlightColor = (id) => {
      if (!chain) return null;
      if (id === chain.focusId) return T.ink ? T.pen : T.highlight;
      if (chain.upstream.has(id)) return T.ink ? "#222222" : T.accent2;
      if (chain.downstream.has(id)) return T.ink ? "#222222" : T.accent3;
      return null;
    };

    // -------------------------------------------------------------------------
    // 1. PLATE CHROME & MASTER LAYERED LAYOUT
    // -------------------------------------------------------------------------
    const chrome = drawPlateChrome(scene, c, {
      compactHeader: true,
      kicker: M.kicker,
      title: M.title,
      subtitle: M.subtitle,
      edition: M.edition,
      footerLeft:
        M.colophon ||
        "PROV-O provenance separation: an open arrow denotes sending/carriage without implying reading; inferred receipt retains an explicit gap.",
      footerRight: M.work ? `${M.work.toUpperCase()} · TRANSMISSION GRAPH` : "MYTHOGRAPH · TESTIMONY PLATE",
    });

    const keyY = chrome.topY - 2; // 88
    const keyH = 26;
    const bottomLedgerH = 194;
    const mainY = keyY + keyH + 8; // 122
    const mainH = chrome.bottomY - mainY - bottomLedgerH - 8;
    const bottomLedgerY = mainY + mainH + 8;

    const rightW = 294;
    const gutter = 12;
    const graphPanel = { x: chrome.leftX, y: mainY, w: chrome.width - rightW - gutter, h: mainH };
    const matrixPanel = { x: graphPanel.x + graphPanel.w + gutter, y: mainY, w: rightW, h: mainH };
    const ledgerPanel = { x: chrome.leftX, y: bottomLedgerY, w: chrome.width, h: bottomLedgerH };
    const panelHdrH = 25;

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

    const txTag = "TRANSMISSION GRAMMAR";
    scene.text(txTag, kx, kMid + 3, { size: 8.1, ls: 1.0, fill: T.trim, anchor: "start", layer: "legend" });
    kx += upperWidth(txTag, 8.1, 1.0) + 12;

    const legendEdges = [
      { key: "direct", label: "Direct / Attested" },
      { key: "copy", label: "Copy / Fork" },
      { key: "dispatch", label: "Dispatch / Carry (open)" },
      { key: "hearsay", label: "Inferred / Hearsay (gap)" },
      { key: "forged", label: "Forged / Intercepted" },
    ];
    for (const le of legendEdges) {
      const st = txStyle(le.key, T);
      if (kx + 120 > chrome.rightX - 180) break;
      if (st.dbl) {
        scene.line(kx, kMid - 1.5, kx + 18, kMid - 1.5, { stroke: st.stroke, sw: 1.15, layer: "legend" });
        scene.line(kx, kMid + 1.5, kx + 18, kMid + 1.5, { stroke: st.stroke, sw: 1.15, layer: "legend" });
        scene.arrow(kx + 22, kMid, 0, { len: 5.5, halfW: 2.6, fill: st.stroke, layer: "legend" });
      } else if (st.gap) {
        scene.line(kx, kMid, kx + 7, kMid, { stroke: st.stroke, sw: 1.4, dash: [2.5, 2], layer: "legend" });
        scene.line(kx + 13, kMid, kx + 20, kMid, { stroke: st.stroke, sw: 1.4, dash: [2.5, 2], layer: "legend" });
        scene.circle(kx + 10, kMid, 2.2, { fill: T.panel, stroke: st.stroke, sw: 0.9, layer: "legend" });
        drawOpenArrow(scene, kx + 22, kMid, 0, st.stroke, T.panel, 5.2, 2.6, "legend");
      } else if (st.open) {
        scene.line(kx, kMid, kx + 19, kMid, { stroke: st.stroke, sw: 1.4, dash: st.dash, layer: "legend" });
        drawOpenArrow(scene, kx + 22, kMid, 0, st.stroke, T.panel, 5.5, 2.8, "legend");
      } else if (st.barb) {
        scene.line(kx, kMid, kx + 19, kMid, { stroke: st.stroke, sw: 1.45, dash: st.dash, layer: "legend" });
        scene.path(`M${kx + 7} ${kMid - 3.2} L${kx + 12} ${kMid + 3.2} M${kx + 12} ${kMid - 3.2} L${kx + 7} ${kMid + 3.2}`, {
          fill: "none",
          stroke: st.stroke,
          sw: 1.2,
          layer: "legend",
        });
        scene.arrow(kx + 22, kMid, 0, { len: 5.5, halfW: 2.6, fill: st.stroke, layer: "legend" });
      } else {
        scene.line(kx, kMid, kx + 19, kMid, { stroke: st.stroke, sw: 1.75, layer: "legend" });
        scene.circle(kx + 20.5, kMid, 3.0, { fill: st.stroke, stroke: T.panel, sw: 0.8, layer: "legend" });
      }
      kx += 27;
      scene.text(le.label, kx, kMid + 3, { size: 8.3, fill: T.pen, anchor: "start", layer: "legend" });
      kx += estWidth(le.label, 8.3) * 1.06 + 10;
    }

    // Optional world-authored legend pill (legacy PROV-O jargon banner retired)
    if (spec.badge) {
      const provTxt = String(spec.badge).toUpperCase();
      const provW = Math.ceil(upperWidth(provTxt, 7.2, 0.5) + 16);
      if (chrome.rightX - 10 - provW > kx + 10) {
        scene.rect(chrome.rightX - 10 - provW, kMid - 8, provW, 16, {
          rx: 8,
          fill: T.panelAlt,
          stroke: T.border,
          sw: 0.8,
          layer: "legend",
        });
        scene.text(provTxt, chrome.rightX - 10 - provW * 0.5, kMid + 2.5, {
          size: 7.2,
          ls: 0.5,
          fill: T.trim,
          anchor: "middle",
          layer: "legend",
        });
      }
    }

    // -------------------------------------------------------------------------
    // 3. OUTER PANEL CHROME (LAYERED GRAPH + ATTRIBUTIONS + EVIDENCE LEDGER)
    // -------------------------------------------------------------------------
    for (const pan of [graphPanel, matrixPanel, ledgerPanel]) {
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

    scene.text("LAYERED TRANSMISSION & WITNESS ACCESS GRAPH", graphPanel.x + 12, graphPanel.y + 16.5, {
      size: 9.1,
      ls: 1.25,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    scene.text(
      `${M.propositions.length} content key${M.propositions.length === 1 ? "" : "s"} · ${M.carriers.length} carrier${M.carriers.length === 1 ? "" : "s"} · ${M.witnesses.length} witness${M.witnesses.length === 1 ? "" : "es"}`,
      graphPanel.x + graphPanel.w - 12,
      graphPanel.y + 16.5,
      { size: 8.5, italic: true, fill: T.muted, anchor: "end", layer: "titles" },
    );

    scene.text("ATTRIBUTIONS & ACCESS", matrixPanel.x + 12, matrixPanel.y + 16.5, {
      size: 9.1,
      ls: 1.2,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });

    scene.text(spec.ledgerTitle || "DISCLOSURE SEQUENCE", ledgerPanel.x + 12, ledgerPanel.y + 16.5, {
      size: 9.1,
      ls: 1.2,
      fill: T.trim,
      anchor: "start",
      layer: "titles",
    });
    scene.text(
      `${M.actions.length} recorded transmission step${M.actions.length === 1 ? "" : "s"}`,
      ledgerPanel.x + ledgerPanel.w - 12,
      ledgerPanel.y + 16.5,
      { size: 8.5, italic: true, fill: T.muted, anchor: "end", layer: "titles" },
    );

    // -------------------------------------------------------------------------
    // 4. THREE STRATA GEOMETRY INSIDE MAIN GRAPH FIELD
    // -------------------------------------------------------------------------
    const railW = 94;
    const fieldX0 = r2(graphPanel.x + railW + 8);
    const fieldX1 = r2(graphPanel.x + graphPanel.w - 14);
    const fieldW = Math.max(160, fieldX1 - fieldX0);
    const fieldY0 = r2(graphPanel.y + panelHdrH + 6);
    const fieldH = Math.max(200, graphPanel.h - panelHdrH - 12);

    // Reserve the outer rows first. All carriers share the remaining height.
    const s1H = 62;
    const s3H = 100;
    const s2H = fieldH - s1H - s3H - 12;

    const strata = [
      { id: "origin", num: "I", title: "ORIGIN CONTENT", sub: "Proposition key", y: fieldY0, h: s1H },
      { id: "carriers", num: "II", title: "CARRIERS", sub: "Copies & channels", y: fieldY0 + s1H + 6, h: s2H },
      { id: "witnesses", num: "III", title: "WITNESSES", sub: "Access & custody", y: fieldY0 + s1H + s2H + 12, h: s3H },
    ];

    // Draw stratum rails & subtle horizontal field bands
    strata.forEach((st, idx) => {
      scene.rect(graphPanel.x + 6, st.y, railW - 4, st.h, {
        rx: 3,
        fill: T.panelAlt,
        fillOp: T.ink ? 0.65 : 0.72,
        stroke: T.border,
        sw: 0.75,
        layer: "bands",
      });
      scene.text(st.num, r2(graphPanel.x + 6 + (railW - 4) * 0.5), r2(st.y + st.h * 0.5 - 11), {
        size: 7.4,
        ls: 1.15,
        fill: T.trim,
        anchor: "middle",
        layer: "titles",
      });
      const tFit = fitText(st.title, railW - 14, 8.5, 7.2, { ls: 0.55 });
      scene.text(tFit.text, r2(graphPanel.x + 6 + (railW - 4) * 0.5), r2(st.y + st.h * 0.5 + 2.5), {
        size: tFit.size,
        ls: 0.55,
        fill: T.pen,
        anchor: "middle",
        layer: "titles",
      });
      const subFit = fitText(st.sub, railW - 14, 7.6, 6.6, { italic: true });
      scene.text(subFit.text, r2(graphPanel.x + 6 + (railW - 4) * 0.5), r2(st.y + st.h * 0.5 + 14.5), {
        size: subFit.size,
        italic: true,
        fill: T.muted,
        anchor: "middle",
        layer: "labels",
      });

      // Right stratum lane backdrop
      scene.rect(fieldX0, st.y, fieldW, st.h, {
        rx: 3,
        fill: idx % 2 === 1 ? T.panelAlt : T.panel,
        fillOp: idx % 2 === 1 ? (T.ink ? 0.25 : 0.36) : 0.4,
        stroke: T.border,
        strokeOp: 0.55,
        sw: 0.7,
        layer: "bands",
      });
    });

    const stOrigin = strata[0];
    const stCarriers = strata[1];
    const stWitnesses = strata[2];

    // -------------------------------------------------------------------------
    // 5. COMPUTE POSITIONS FOR PROPOSITIONS, CARRIERS, ACTIONS, WITNESSES, ATTRS
    // -------------------------------------------------------------------------
    // 5A. Propositions (Stratum I)
    const propCards = M.propositions.map((p, idx) => {
      const gap = 8;
      const cw = Math.min(280, Math.max(0, (fieldW - 24 - (M.propositions.length - 1) * gap) / Math.max(1, M.propositions.length)));
      const totalW = M.propositions.length * cw + (M.propositions.length - 1) * gap;
      const startX = fieldX0 + (fieldW - totalW) * 0.5;
      const x = r2(startX + idx * (cw + gap));
      const h = Math.min(46, stOrigin.h - 16);
      const y = r2(stOrigin.y + (stOrigin.h - h) * 0.5);
      return { ...p, x, y, w: r2(cw), h, cx: r2(x + cw * 0.5), cy: r2(y + h * 0.5) };
    });
    const propCardByKey = new Map();
    propCards.forEach((pc) => {
      propCardByKey.set(pc.key, pc);
      propCardByKey.set(pc.id, pc);
    });

    // 5B. Carriers (Stratum II horizontal tracks) + Action X positions
    const carrierPlaqueW = Math.ceil(Math.max(174, ...M.carriers.map(cr =>
      30 + Math.max(upperWidth(cr.label, 10), upperWidth(cr.medium, 8.6)))));
    const plaqueRight = fieldX0 + 14 + carrierPlaqueW;
    const trackX0 = r2(plaqueRight + 28);
    const trackX1 = r2(fieldX1 - 18);
    // Leave a turn below the last plaque for links to the leftmost witnesses.
    const pitch = (stCarriers.h - 24) / M.carriers.length;
    const plaqueH = r2(Math.min(36, pitch - 5));
    const carrierLayouts = M.carriers.map((cr, idx) => {
      const y = r2(stCarriers.y + 3 + (idx + 0.5) * pitch);
      const plaque = { x: fieldX0 + 14, y: r2(y - plaqueH / 2), w: carrierPlaqueW, h: plaqueH };
      return { ...cr, y, plaque, trackX0, trackX1 };
    });
    const carrierLayoutById = new Map(carrierLayouts.map((cl) => [cl.id, cl]));

    // Place complete activity labels in order. Consecutive steps on the
    // same carrier need extra room, even when other tracks are nearly empty.
    const lastRight = new Map();
    let lastX = trackX0;
    const actionLayouts = M.actions.map((a) => {
      const cr = carrierLayoutById.get(a.carrier) || carrierLayouts[0];
      const w = Math.ceil(Math.max(34, upperWidth(a.kind, 9) + 12));
      const x = Math.max(lastX + 6, (lastRight.get(cr.id) || trackX0) + w / 2 + 4);
      lastRight.set(cr.id, x + w / 2);
      lastX = x;
      return { ...a, x, y: cr.y, w, carrierObj: cr };
    });
    const spare = trackX1 - Math.max(trackX0, ...lastRight.values());
    actionLayouts.forEach((a, i) => {
      a.x = r2(a.x + spare * (i + 0.5) / actionLayouts.length);
      a.box = { x: r2(a.x - a.w / 2), y: r2(a.y - 12), w: a.w, h: 24 };
    });

    // 5C. Witnesses / Participants (Stratum III)
    const wGap = 7;
    const wCount = M.witnesses.length;
    const wCardW = Math.min(188, (fieldW - 16 - (wCount - 1) * wGap) / wCount);
    const wTotalW = wCount * wCardW + (wCount - 1) * wGap;
    const wStartX = fieldX0 + (fieldW - wTotalW) * 0.5;
    const witnessLayouts = M.witnesses.map((w, idx) => {
      const x = r2(wStartX + idx * (wCardW + wGap));
      const y = stWitnesses.y + 10;
      const h = stWitnesses.h - 16;
      const names = wrapText(w.name, (wCardW - 12) / 1.13, 10.2);
      const roles = wrapText(w.rolesObserved.join(", ").toLowerCase() || "Participant", (wCardW - 12) / 1.13, 9, { italic: true });
      const verdict = w.attestedAccess ? "Attested access" : w.carriedOnly ? "Carried only"
        : w.inferredOnly ? "Inferred receipt" : w.addressedOnly ? "Addressed only" : "Access unknown";
      return { ...w, x, y, w: r2(wCardW), h, cx: r2(x + wCardW / 2), cy: y + h / 2, names, roles, verdict };
    });
    // Give links distinct ports, in the same order as the actions above.
    let turn = 0;
    for (const w of witnessLayouts) {
      const contacts = [];
      for (const a of actionLayouts) {
        if (a.actorId === w.id) contacts.push([a, "actorPort"]);
        if (a.recipientId === w.id) contacts.push([a, "recipientPort"]);
      }
      contacts.forEach(([a, key], i) => {
        const x = r2(w.cx + (i - (contacts.length - 1) / 2) * Math.min(24, (w.w - 12) / contacts.length));
        a[key] = { x, y: w.y - 2, turn: x < trackX0 ? turn++ : null };
      });
    }

    // 5D. The margin holds the attributions, instead of repeating just
    // the first five witnesses. The inspector and step label follow them.
    const mX = matrixPanel.x + 10;
    const mW = matrixPanel.w - 20;
    let mY = matrixPanel.y + panelHdrH + 10;
    const attrLayouts = M.attributions.map((at) => {
      const width = (mW - 18) / 1.13;
      const heading = wrapText(at.label, width, 10.4);
      const lines = wrapText(at.note || at.locator, width, 9.4, { italic: true });
      const h = 26 + (heading.length + lines.length) * 13;
      const card = { ...at, x: mX, y: mY, w: mW, h, heading, lines };
      mY += card.h + 6;
      return card;
    });
    mY += 4;

    // -------------------------------------------------------------------------
    // 6. DRAW LINKS & TRANSMISSION ARROWS (ORIGIN → CARRIERS → ACTIONS ↔ WITNESSES)
    // -------------------------------------------------------------------------
    // 6A. Origin Proposition -> Root Carrier binding lines
    carrierLayouts.forEach((cr) => {
      if (cr.derivedFrom) return;
      const pc = propCardByKey.get(cr.contentKey);
      if (!pc) return;
      const al = Math.min(nodeAlpha(pc.id, "prop"), nodeAlpha(cr.id, "carrier"));
      const x0 = pc.cx;
      const y0 = r2(pc.y + pc.h);
      const x1 = cr.plaque.x + cr.plaque.w;
      const y1 = cr.y;
      // One lane per proposition. Shared origins fork at their carriers.
      const i = propCards.indexOf(pc);
      const lane = r2(x1 + 6 + i * Math.min(5, 21 / propCards.length));
      const bend = r2(y0 + 5 + i * Math.min(3, 14 / propCards.length));
      const radius = clamp((lane - x0) / 2, -5, 5);
      const d = `M${x0} ${y0} Q${x0} ${bend} ${r2(x0 + radius)} ${bend} H${r2(lane - radius)}` +
        ` Q${lane} ${bend} ${lane} ${r2(bend + 4)} V${r2(y1 - 5)} Q${lane} ${y1} ${x1} ${y1}`;
      scene.withAlpha(al, () => {
        scene.path(d, {
          fill: "none",
          stroke: T.ink ? "#242424" : T.trim,
          sw: 1.25,
          dash: [3, 2.5],
          layer: "links",
        });
        scene.circle(x1, y1, 2.8, { fill: T.ink ? "#242424" : T.trim, stroke: "none", layer: "links" });
      });
    });

    // 6B. Material Carrier Derivation Forks (parentCarrier -> childCarrier)
    carrierLayouts.forEach((cr) => {
      if (!cr.derivedFrom || !carrierLayoutById.has(cr.derivedFrom)) return;
      const par = carrierLayoutById.get(cr.derivedFrom);
      const txAct = actionLayouts.find((a) => a.carrier === par.id && a.output === cr.id) || null;
      const al = txAct ? actionAlpha(txAct) : Math.min(nodeAlpha(par.id, "carrier"), nodeAlpha(cr.id, "carrier"));
      const col = T.ink ? "#181818" : T.accent2;
      scene.withAlpha(al, () => {
        if (txAct) {
          // Double-line forked derivation from transcription action medallion down to derived carrier rail
          const fx = txAct.x;
          const fy0 = r2(par.y + 12);
          const fy1 = r2(cr.y - 4);
          scene.line(fx - 1.6, fy0, fx - 1.6, fy1, { stroke: col, sw: 1.15, layer: "links" });
          scene.line(fx + 1.6, fy0, fx + 1.6, fy1, { stroke: col, sw: 1.15, layer: "links" });
          scene.arrow(fx, cr.y - 1, Math.PI * 0.5, { len: 7.2, halfW: 3.4, fill: col, layer: "links" });
        }
        const px = cr.plaque.x - 8;
        scene.path(`M${par.plaque.x} ${par.y} H${px} V${cr.y} H${cr.plaque.x}`, {
          fill: "none", stroke: col, sw: 1.2, dash: txAct ? [2.5, 2] : null, layer: "links",
        });
        scene.arrow(cr.plaque.x, cr.y, 0, { len: 6.5, halfW: 3.0, fill: col, layer: "links" });
      });
    });

    // Between rows the cubic advances linearly in y. Its horizontal
    // extent across a row follows from its x at the two row boundaries.
    const atX = (a, b, t) => a.x + (b.x - a.x) * t * t * (3 - 2 * t);
    const rows = carrierLayouts.map(({ y }) => {
      const blocked = [];
      for (const a of actionLayouts.filter(a => a.y === y)) {
        const left = a.box.x - 5, right = a.box.x + a.box.w + 5;
        if (blocked.length && blocked.at(-1).right >= left) blocked.at(-1).right = right;
        else blocked.push({ left, right });
      }
      return { top: y - 14, bottom: y + 14, blocked };
    });
    function route(start, port) {
      const points = [start];
      function connect(a, b) {
        for (const row of rows) {
          if (row.top <= a.y || row.bottom >= b.y) continue;
          const x0 = atX(a, b, (row.top - a.y) / (b.y - a.y));
          const x1 = atX(a, b, (row.bottom - a.y) / (b.y - a.y));
          const block = row.blocked.find(r => Math.min(x0, x1) < r.right && Math.max(x0, x1) > r.left);
          if (!block) continue;
          const x = x0 + x1 < block.left + block.right ? block.left : block.right;
          connect(a, { x, y: row.top });
          const exit = { x, y: row.bottom };
          points.push(exit);
          connect(exit, b);
          return;
        }
        points.push(b);
      }
      if (port.turn === null) connect(start, port);
      else {
        const last = carrierLayouts.at(-1).plaque;
        const top = last.y + last.h + 4;
        const dy = Math.min(2, (port.y - top - 10) / turn);
        connect(start, { x: trackX0 + port.turn * 12, y: top + port.turn * dy });
        points.push(port);
      }
      return points;
    }
    function curvePath(points, offset = 0) {
      let d = `M${r2(points[0].x + offset)} ${r2(points[0].y)}`;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i], dy = (b.y - a.y) / 3;
        const x = r2(b.x + offset);
        d += a.x === b.x ? ` V${r2(b.y)}`
          : ` C${r2(a.x + offset)} ${r2(a.y + dy)} ${x} ${r2(b.y - dy)} ${x} ${r2(b.y)}`;
      }
      return d;
    }

    // Search the routed line from its midpoint outwards. A badge and its
    // hit must agree even when the line detours around another action.
    const occupied = [...actionLayouts.map(a => a.box), ...carrierLayouts.map(c => c.plaque), ...witnessLayouts];
    function edgeTarget(points) {
      const r = 8;
      let fallback;
      for (let i = 0; i < 39; i++) {
        const t = 0.5 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) / 40;
        const y = r2(points[0].y + (points.at(-1).y - points[0].y) * t);
        const j = points.findIndex(pt => pt.y >= y);
        const a = points[j - 1], b = points[j];
        const x = r2(atX(a, b, (y - a.y) / (b.y - a.y)));
        if (!i) fallback = { cx: x, cy: y, r };
        if (occupied.some(b => x + r > b.x && x - r < b.x + b.w && y + r > b.y && y - r < b.y + b.h)) continue;
        occupied.push({ x: x - r, y: y - r, w: 2 * r, h: 2 * r });
        return { cx: x, cy: y, r };
      }
      return fallback;
    }

    // 6C. Typed Witness-Access Ribbons connecting Actions (Stratum II) ↔ Witnesses (Stratum III)
    const badges = [];
    actionLayouts.forEach((a, idx) => {
      const ts = txStyle(a.txType, T);
      const al = actionAlpha(a);

      const drawTypedRibbon = (hitId, port, ax, upDir, styleObj, ribbonLabel, related) => {
        if (!port) return;
        const points = route({ x: ax, y: r2(a.y + 12) }, port);
        const target = edgeTarget(points);
        if (styleObj.gap || styleObj.barb) badges.push({ ...target, styleObj, al });
        if (upDir) points.reverse();
        const { x: xEnd, y: yEnd } = points.at(-1);
        const curveD = curvePath(points);

        scene.withAlpha(al, () => {
          // Paper halo for crisp crossing legibility
          scene.path(curveD, { fill: "none", stroke: T.paper, sw: 4.0, opacity: 0.72, layer: "links" });
          if (styleObj.dbl) {
            for (const offset of [-1.5, 1.5]) {
              scene.path(curvePath(points, offset), {
                fill: "none", stroke: styleObj.stroke, sw: 1.15, layer: "links",
              });
            }
          } else {
            scene.path(curveD, {
              fill: "none",
              stroke: styleObj.stroke,
              sw: styleObj.open ? 1.55 : 1.9,
              dash: styleObj.dash,
              cap: "round",
              layer: "links",
            });
          }

          // Endpoint glyph: open hollow arrow for dispatch/carry/inferred, marked filled bullseye for attested receipt/access!
          if (styleObj.open) {
            drawOpenArrow(scene, xEnd, yEnd, upDir ? -Math.PI * 0.5 : Math.PI * 0.5, styleObj.stroke, T.panel, 7.2, 3.6, "links");
          } else {
            scene.arrow(xEnd, yEnd, upDir ? -Math.PI * 0.5 : Math.PI * 0.5, {
              len: 6.8,
              halfW: 3.1,
              fill: styleObj.stroke,
              layer: "links",
            });
            scene.circle(xEnd, yEnd, 3.0, { fill: styleObj.stroke, stroke: T.panel, sw: 0.85, layer: "links" });
          }
        });

        // Interactive hit for every transmission arrow
        scene.hit({
          id: hitId,
          shape: "circle",
          ...target,
          title: ribbonLabel,
          subtitle: `#${a.order} · ${styleObj.label} · Evidence: ${a.evidence}`,
          badges: [styleObj.short, a.kind.toUpperCase(), a.carrier],
          note: [a.claim, a.locator].filter(Boolean).join(" — "),
          color: styleObj.stroke,
          relatedIds: related,
          meta: { kind: "edge", action: "scrub", step: idx, entityId: a.id, clickPatch: { step: idx } },
        });
      };

      const up = a.kind === "compose" || a.kind === "dispatch";
      const offset = a.recipientPort?.x < a.actorPort?.x ? -8 : 8;
      drawTypedRibbon(`edge_${a.id}_a`, a.actorPort, a.output ? a.x - offset : a.x, up, ts,
        up ? `${a.actor} → ${a.carrier} (${a.kind})` : `${a.carrier} → ${a.actor} (${a.kind})`,
        [a.id, a.actorId, a.carrier]);
      if (a.recipientPort) {
        drawTypedRibbon(`edge_${a.id}_r`, a.recipientPort, a.x + offset, false, txStyle("dispatch", T),
          `${a.actor} dispatches ${a.carrier} → ${a.recipient} (intended addressee — no read edge)`,
          [a.id, a.recipientId, a.carrier]);
      }
    });

    // -------------------------------------------------------------------------
    // 7. DRAW STRATUM I (ORIGIN PROPOSITIONS), II (CARRIERS & ACTIONS), III (WITNESSES), IV (ATTRIBUTIONS)
    // -------------------------------------------------------------------------
    // 7A. Stratum I — Origin Proposition Cards
    propCards.forEach((pc) => {
      const al = nodeAlpha(pc.id, "prop");
      const bfsCol = bfsHighlightColor(pc.id);
      scene.withAlpha(al, () => {
        scene.path(chamferRectPath(pc.x, pc.y, pc.w, pc.h, 7), {
          fill: T.panel,
          stroke: bfsCol || (T.ink ? "#181818" : T.trim),
          sw: bfsCol ? 1.9 : 1.2,
          layer: "nodes",
        });
        scene.text("CONTENT KEY", pc.cx, pc.y + 13, {
          size: 7.2,
          ls: 1.0,
          fill: T.trim,
          anchor: "middle",
          layer: "titles",
        });
        const lFit = fitText(pc.label, pc.w - 20, 10.6, 8.2);
        scene.text(lFit.text, pc.cx, pc.y + 28, {
          size: lFit.size,
          weight: 700,
          fill: T.pen,
          anchor: "middle",
          layer: "labels",
        });
        const keySub = fitText(`key: ${pc.key}`, pc.w - 24, 7.8, 6.8, { italic: true });
        scene.text(keySub.text, pc.cx, pc.y + pc.h - 6.5, {
          size: keySub.size,
          italic: true,
          fill: T.muted,
          anchor: "middle",
          layer: "annotations",
        });
      });

      scene.hit({
        id: pc.id,
        shape: "rect",
        x: pc.x,
        y: pc.y,
        w: pc.w,
        h: pc.h,
        title: pc.label,
        subtitle: `Content Key: ${pc.key}`,
        badges: ["Origin Proposition", `Evidence: ${pc.evidence}`],
        note: pc.summary || pc.locator || "Shared proposition tracked across physical carriers.",
        color: T.trim,
        relatedIds: M.carriers.filter((c2) => c2.contentKey === pc.key).map((c2) => c2.id),
        meta: { kind: "proposition", action: "trace", entityId: pc.id, clickPatch: { focusId: pc.id } },
      });
    });

    // 7B. Stratum II — Physical Carrier Tracks & Action Medallions
    // An output links two tracks. Only an attested transcription or copy
    // identifies a copyist. A report can draw on more than one source.
    function carrierProvenance(cr, includeNote = false) {
      const incoming = M.actions.filter(a => a.output === cr.id);
      const result = [];
      if (cr.evidence !== "primary") {
        if (incoming.some(a => a.kind === "compose" && a.evidence === "disputed")) {
          result.push("Authorship disputed");
        } else if (incoming.length) {
          result.push(`${humanizeKey(cr.evidence)} connection`);
        }
        if (includeNote && incoming.length && cr.note) result.push(cr.note);
        return result;
      }
      const primary = incoming.filter(a => a.evidence === "primary");
      function sources(actions, sourcePrefix, actorPrefix) {
        const ids = new Set(actions.map(a => a.carrier));
        for (const id of ids) result.push(`${sourcePrefix} ${M.carrierById.get(id).label}`);
        if (ids.size) result.push(`${actorPrefix} ${[...new Set(actions.map(a => a.actor))].join(", ")}`);
      }
      sources(primary.filter(a => a.kind === "report"), "Includes", "Report by");
      sources(primary.filter(a => a.txType === "copy" && (a.kind === "transcribe" || a.kind === "copy")),
        "Copied from", "Copy made by");
      return result;
    }

    carrierLayouts.forEach((cr) => {
      const al = nodeAlpha(cr.id, "carrier");
      const bfsCol = bfsHighlightColor(cr.id);
      const crStroke = bfsCol || (T.ink ? "#181818" : T.stroke(cr.color));
      const { x: px, y: py, w: pw, h: ph } = cr.plaque;

      scene.withAlpha(al, () => {
        // Horizontal carrier timeline track rail
        scene.line(cr.trackX0 - 8, cr.y, cr.trackX1, cr.y, {
          stroke: crStroke,
          sw: bfsCol ? 2.4 : 1.75,
          opacity: 0.78,
          layer: "links",
        });
        // Subtle carrier terminal arrow
        scene.arrow(cr.trackX1 + 2, cr.y, 0, { len: 6, halfW: 2.7, fill: crStroke, layer: "links" });

        // Left Carrier Identity Plaque
        scene.rect(px, py, pw, ph, {
          rx: 3.5,
          fill: T.panel,
          stroke: crStroke,
          sw: bfsCol ? 1.85 : 1.15,
          layer: "nodes",
        });
        scene.rect(px, py, 4, ph, { rx: 1.5, fill: crStroke, stroke: "none", layer: "nodes" });
        scene.text(cr.label, px + 10, cr.y - 2, {
          size: 10,
          weight: 700,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });
        scene.text(cr.medium, px + 10, cr.y + 9, {
          size: 8.6,
          italic: true,
          fill: T.ink ? "#333333" : T.text(cr.color),
          anchor: "start",
          layer: "annotations",
        });
        drawEvidencePip(scene, cr.evidence, px + pw - 9, cr.y - 5, 3.0, T, "nodes");
      });

      scene.hit({
        id: cr.id,
        shape: "rect",
        ...cr.plaque,
        rx: 3.5,
        title: `${cr.label} (${cr.medium})`,
        subtitle: [...carrierProvenance(cr), `Key: ${cr.contentKey}`].join(" · "),
        badges: [cr.medium, `Evidence: ${cr.evidence}`],
        note: [cr.locator, cr.note].filter(Boolean).join(" — "),
        color: cr.color,
        relatedIds: [propCardByKey.get(cr.contentKey)?.id, cr.derivedFrom,
          ...actionLayouts.filter(a => a.carrier === cr.id || a.output === cr.id).map(a => a.id)].filter(Boolean),
        meta: { kind: "carrier", action: "trace", entityId: cr.id, clickPatch: { focusId: cr.id } },
      });
    });

    // Keep the gap and dispute symbols above every ribbon and carrier rail.
    for (const { cx: mx, cy: my, styleObj, al } of badges) {
      scene.withAlpha(al, () => {
        if (styleObj.gap) {
          scene.circle(mx, my, 6.2, { fill: T.panel, stroke: styleObj.stroke, sw: 1.1, dash: [2, 1.5], layer: "annotations" });
          scene.text("?", mx, my + 2.8, { size: 8.2, weight: 700, fill: styleObj.text, anchor: "middle", layer: "annotations" });
        } else {
          scene.circle(mx, my, 5.8, { fill: T.panel, stroke: styleObj.stroke, sw: 1.15, layer: "annotations" });
          scene.path(`M${r2(mx - 2.8)} ${r2(my - 2.8)} L${r2(mx + 2.8)} ${r2(my + 2.8)} M${r2(mx + 2.8)} ${r2(my - 2.8)} L${r2(mx - 2.8)} ${r2(my + 2.8)}`, {
            fill: "none",
            stroke: styleObj.stroke,
            sw: 1.2,
            layer: "annotations",
          });
        }
      });
    }

    // Action medallions on their carrier tracks
    actionLayouts.forEach((a, idx) => {
      const ts = txStyle(a.txType, T);
      const al = actionAlpha(a);
      const bfsCol = bfsHighlightColor(a.id);
      const isStepHit = activeStepIdx === idx || resolvedFocusId === a.id;
      const stroke = bfsCol || ts.stroke;

      scene.withAlpha(al, () => {
        const { x, y, w, h } = a.box;
        scene.rect(x, y, w, h, {
          rx: 5, fill: T.panel, stroke: isStepHit && !T.ink ? T.highlight : stroke,
          sw: isStepHit ? 2.1 : 1.2, dash: ts.gap ? [2.8, 1.8] : null, layer: "nodes",
        });
        drawActivityGlyph(scene, a.kind, a.x - 8, a.y - 5.5, 3.8, stroke, T.panel, "nodes");
        scene.text(String(a.order), a.x + 5, a.y - 3.5, {
          size: 8.6, fill: ts.text, anchor: "middle", layer: "labels",
        });
        scene.text(a.kind, a.x, a.y + 8.5, {
          size: 8.6, fill: ts.text, anchor: "middle", layer: "labels",
        });
      });

      scene.hit({
        id: a.id,
        shape: "rect",
        ...a.box,
        rx: 5,
        title: `#${a.order} · ${a.actor} — ${a.kind}`,
        subtitle: `Carrier: ${a.carrierObj.label} (${a.carrierObj.medium}) · ${ts.label}`,
        badges: [ts.short, a.kind.toUpperCase(), `Evidence: ${a.evidence}`],
        note: [a.claim, a.locator].filter(Boolean).join(" — "),
        color: stroke,
        relatedIds: [a.carrier, a.actorId, ...(a.output ? [a.output] : []), ...(a.recipientId ? [a.recipientId] : [])],
        meta: { kind: "action", action: "trace", step: idx, entityId: a.id, clickPatch: { focusId: a.id, step: idx } },
      });
    });

    // 7C. Stratum III — Witness / Participant Cards
    witnessLayouts.forEach((w) => {
      const al = nodeAlpha(w.id, "witness");
      const bfsCol = bfsHighlightColor(w.id);
      const statusCol = w.attestedAccess
        ? T.accent3
        : w.carriedOnly
          ? T.trim
          : w.inferredOnly
            ? T.highlight
            : T.accent4;
      const stroke = bfsCol || (T.ink ? "#181818" : T.stroke(statusCol));
      const fillTop = T.ink ? "#ececec" : T.fill(statusCol);

      scene.withAlpha(al, () => {
        scene.rect(w.x, w.y, w.w, w.h, {
          rx: 4,
          fill: T.panel,
          stroke,
          sw: bfsCol ? 1.9 : 1.15,
          dash: w.inferredOnly || w.addressedOnly ? [4, 2.5] : null,
          layer: "nodes",
        });
        scene.rect(w.x + 0.6, w.y + 0.6, w.w - 1.2, 29, {
          rx: 3.5, fill: fillTop, stroke: "none", layer: "nodes",
        });
        w.names.forEach((line, i) => {
          scene.text(line, w.cx, w.y + 18 + (i - (w.names.length - 1) / 2) * 12, {
            size: 10.2, weight: 700, fill: T.pen, anchor: "middle", layer: "labels",
          });
        });
        scene.text(w.verdict, w.cx, w.y + 43, {
          size: 9, fill: T.ink ? "#141414" : T.text(statusCol), anchor: "middle", layer: "titles",
        });
        w.roles.forEach((line, i) => {
          scene.text(line, w.cx, w.y + 56 + i * 11, {
            size: 9, italic: true, fill: T.muted, anchor: "middle", layer: "annotations",
          });
        });
      });

      const wActs = M.actions.filter((a) => a.actorId === w.id || a.recipientId === w.id);
      scene.hit({
        id: w.id,
        shape: "rect",
        x: w.x,
        y: w.y,
        w: w.w,
        h: w.h,
        title: w.name,
        subtitle: w.verdict,
        badges: w.rolesObserved,
        note: w.note || wActs.map((a) => `#${a.order} ${a.kind}: ${a.claim}`).join(" | "),
        color: stroke,
        relatedIds: wActs.map((a) => a.id),
        meta: { kind: "witness", action: "trace", entityId: w.id, clickPatch: { focusId: w.id } },
      });
    });

    // 7D. Margin — Competing Attributions & Modality Diff Cards
    attrLayouts.forEach((at) => {
      const al = isDynamic && chain && !chain.all.has(at.id) && (!at.carrier || !chain.all.has(at.carrier)) ? 0.65 : 1;
      const aCol =
        at.status === "attested"
          ? T.accent3
          : at.status === "excluded"
            ? T.accent2
            : at.status === "inferred"
              ? T.highlight
              : T.accent;
      const stroke = T.ink ? "#222222" : T.stroke(aCol);
      scene.withAlpha(al, () => {
        scene.rect(at.x, at.y, at.w, at.h, {
          rx: 3,
          fill: T.panel,
          stroke,
          sw: 0.95,
          dash: at.status === "inferred" || at.status === "disputed" ? [3.5, 2.2] : null,
          layer: "nodes",
        });
        scene.rect(at.x, at.y, 3.2, at.h, { rx: 1.4, fill: stroke, stroke: "none", layer: "nodes" });
        let y = at.y + 14;
        for (const line of at.heading) {
          scene.text(line, at.x + 9, y, {
            size: 10.4, fill: T.ink ? T.pen : T.text(aCol), anchor: "start", layer: "labels",
          });
          y += 13;
        }
        for (const line of at.lines) {
          scene.text(line, at.x + 9, y, {
            size: 9.4, italic: true, fill: T.muted, anchor: "start", layer: "annotations",
          });
          y += 13;
        }
        scene.text([at.status.toUpperCase(), at.locator].filter(Boolean).join(" · "), at.x + 9, y + 2, {
          size: 8.6, fill: T.trim, anchor: "start", layer: "annotations",
        });
      });

      scene.hit({
        id: at.id,
        shape: "rect",
        x: at.x,
        y: at.y,
        w: at.w,
        h: at.h,
        title: at.label,
        subtitle: `${at.speaker || "Attribution"} · Status: ${at.status.toUpperCase()}`,
        badges: [at.status.toUpperCase(), ...(at.carrier ? [at.carrier] : [])],
        note: [at.note, at.locator].filter(Boolean).join(" · "),
        color: stroke,
        relatedIds: at.carrier ? [at.carrier] : [],
        meta: { kind: "attribution", action: "trace", entityId: at.id, clickPatch: { focusId: at.id } },
      });
    });

    // -------------------------------------------------------------------------
    // 8. PROVENANCE INSPECTOR
    // -------------------------------------------------------------------------
    const inspH = matrixPanel.y + matrixPanel.h - mY - 8;
    scene.rect(mX, mY, mW, inspH, {
      rx: 3.5,
      fill: T.panel,
      stroke: T.border,
      sw: 0.9,
      layer: "bands",
    });
    scene.rect(mX, mY, 3.5, inspH, {
      rx: 1.5,
      fill: chain ? (T.ink ? T.pen : T.highlight) : T.trim,
      stroke: "none",
      layer: "bands",
    });

    scene.text(chain ? "PROVENANCE TRACE" : "ACCESS AND CUSTODY", mX + 11, mY + 15.5, {
      size: 8.3,
      ls: 1.05,
      fill: chain ? (T.ink ? T.pen : T.text(T.highlight)) : T.trim,
      anchor: "start",
      layer: "titles",
    });
    scene.line(mX + 10, mY + 22, mX + mW - 8, mY + 22, { stroke: T.border, sw: 0.6, opacity: 0.65, layer: "grid" });

    const carrier = carrierLayoutById.get(resolvedFocusId);
    // A witness may have read one copy but only carried another. Limit
    // access statements to primary actions on the selected medium.
    const steps = M.actions.filter(a => !carrier || a.carrier === carrier.id);
    const actors = (kind) => [...new Set(steps.filter(a => a.kind === kind && a.evidence === "primary").map(a => a.actor))].join(", ");
    const lines = [];
    if (chain) {
      lines.push(focusDisplayName);
      if (carrier) {
        lines.push(...carrierProvenance(carrier, true));
        if (actors("carry")) lines.push(`Carried by ${actors("carry")}`);
        if (actors("dispatch")) lines.push(`Sent by ${actors("dispatch")}`);
        if (actors("receive")) lines.push(`Received by ${actors("receive")}`);
      } else {
        for (const a of M.actions.filter(a => chain.all.has(a.id)).slice(0, 5)) {
          lines.push(`#${a.order} ${a.actor} · ${a.kind} · ${M.carrierById.get(a.carrier)?.label || a.carrier}`);
        }
      }
    } else {
      lines.push(`Directly attested steps: ${steps.filter(isFirsthandAttested).length} of ${steps.length}`);
      lines.push(`Disputed steps and gaps: ${steps.filter(isDisputedOrGap).length}`);
    }
    if (carrier || !chain) {
      if (actors("read")) lines.push(`Read by ${actors("read")}`);
      if (actors("hear")) lines.push(`Heard by ${actors("hear")}`);
      if (!actors("read") && !actors("hear")) lines.push("No reading or hearing attested here.");
    }
    if (!chain) lines.push("Select a carrier to trace its copies and check who could read or hear it.");
    let iy = mY + 40;
    for (const text of lines) {
      for (const line of wrapText(text, (mW - 22) / 1.13, 10)) {
        scene.text(line, mX + 11, iy, { size: 10, fill: T.pen, anchor: "start", layer: "labels" });
        iy += 14;
      }
      iy += 4;
    }

    // -------------------------------------------------------------------------
    // 9. BOTTOM EVIDENCE & CHRONOLOGICAL TRANSMISSION LEDGER
    // -------------------------------------------------------------------------
    const lX = ledgerPanel.x + 10;
    const lW = ledgerPanel.w - 20;
    const lHdrY = ledgerPanel.y + panelHdrH + 4;
    const lHdrH = 20;

    const lCols = {
      ord: { x: lX, w: 36, label: "#" },
      actor: { x: lX + 36, w: 136, label: "WITNESS / AGENT" },
      kind: { x: lX + 172, w: 124, label: "TRANSMISSION" },
      carrier: { x: lX + 296, w: 156, label: "CARRIER / OUTPUT" },
      claim: { x: lX + 452, w: 540, label: "CLAIM / PROPOSITIONAL CONTENT" },
      loc: { x: lX + 992, w: lW - 992, label: "LOCATOR & EVIDENCE" },
    };

    scene.rect(lX, lHdrY, lW, lHdrH, {
      rx: 2.5,
      fill: T.panelAlt,
      stroke: T.border,
      sw: 0.75,
      layer: "bands",
    });
    for (const cDef of Object.values(lCols)) {
      scene.text(cDef.label, cDef.x + 6, lHdrY + 13.5, {
        size: 7.7,
        ls: 0.85,
        fill: T.trim,
        anchor: "start",
        layer: "titles",
      });
    }

    const lRowsTop = lHdrY + lHdrH + 4;
    const lAvailH = ledgerPanel.y + ledgerPanel.h - lRowsTop - 6;
    const lGap = 4;
    const maxVisRows = Math.min(actionLayouts.length, Math.max(1, Math.floor(lAvailH / 28)));
    const lRowH = Math.min(34, Math.max(24, Math.floor((lAvailH - (maxVisRows - 1) * lGap) / maxVisRows)));

    let startLIdx = 0;
    if (activeStepIdx !== null && activeStepIdx >= maxVisRows) {
      startLIdx = Math.min(actionLayouts.length - maxVisRows, activeStepIdx - maxVisRows + 1);
    }

    for (let ri = 0; ri < maxVisRows; ri++) {
      const idx = startLIdx + ri;
      const a = actionLayouts[idx];
      if (!a) break;
      const ts = txStyle(a.txType, T);
      const ry = r2(lRowsTop + ri * (lRowH + lGap));
      const rMid = r2(ry + lRowH * 0.5);
      const isRowFocus = activeStepIdx === idx || resolvedFocusId === a.id || (chain && chain.all.has(a.id));

      scene.withAlpha(actionAlpha(a), () => {
        scene.rect(lX, ry, lW, lRowH, {
          rx: 2.5,
          fill: isRowFocus
            ? T.ink
              ? "#ececec"
              : T.mix(T.panel, T.highlight, T.dark ? 0.18 : 0.12)
            : ri % 2 === 0
              ? T.panel
              : T.panelAlt,
          fillOp: ri % 2 === 0 || isRowFocus ? 0.96 : 0.42,
          stroke: isRowFocus ? (T.ink ? T.pen : T.highlight) : T.border,
          sw: isRowFocus ? 1.25 : 0.7,
          layer: "nodes",
        });
        scene.rect(lX, ry, 3, lRowH, { rx: 1.2, fill: ts.stroke, stroke: "none", layer: "nodes" });

        scene.text(String(a.order).padStart(2, "0"), lCols.ord.x + 12, rMid + 3, {
          size: 8.8,
          weight: 700,
          fill: T.trim,
          anchor: "start",
          layer: "labels",
        });

        const actStr = a.recipient ? `${a.actor} → ${a.recipient}` : a.actor;
        const aFit = fitText(actStr, lCols.actor.w - 10, 9.0, 7.4);
        scene.text(aFit.text, lCols.actor.x + 6, rMid + 3, {
          size: aFit.size,
          weight: 700,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });

        // Transmission kind pill
        const pw = Math.min(lCols.kind.w - 10, 112);
        scene.rect(lCols.kind.x + 4, rMid - 8, pw, 16, {
          rx: 8,
          fill: ts.fill,
          stroke: ts.stroke,
          sw: 0.75,
          dash: ts.dash,
          layer: "nodes",
        });
        const pTxt = fitText(`${a.kind.toUpperCase()} · ${ts.short}`, pw - 10, 7.1, 6.2, { ls: 0.25 });
        scene.text(pTxt.text, lCols.kind.x + 4 + pw * 0.5, rMid + 2.5, {
          size: pTxt.size,
          ls: 0.25,
          fill: ts.text,
          anchor: "middle",
          layer: "labels",
        });

        const crStr = a.output ? `${a.carrier} ⇒ ${a.output}` : a.carrierObj.label;
        const cFit = fitText(crStr, lCols.carrier.w - 10, 8.6, 7.2);
        scene.text(cFit.text, lCols.carrier.x + 6, rMid + 3, {
          size: cFit.size,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });

        const clFit = fitText(a.claim, lCols.claim.w - 14, 8.6, 7.3);
        scene.text(clFit.text, lCols.claim.x + 6, rMid + 3, {
          size: clFit.size,
          fill: T.pen,
          anchor: "start",
          layer: "labels",
        });

        const locFit = fitText(a.locator || a.evidence, lCols.loc.w - 26, 8.0, 6.9, { italic: true });
        scene.text(locFit.text, lCols.loc.x + 6, rMid + 3, {
          size: locFit.size,
          italic: true,
          fill: T.muted,
          anchor: "start",
          layer: "annotations",
        });
        drawEvidencePip(scene, a.evidence, lX + lW - 10, rMid, 3.1, T, "nodes");
      });

      scene.hit({
        id: `evrow_${a.id}`,
        shape: "rect",
        x: lX,
        y: ry,
        w: lW,
        h: lRowH,
        title: `#${a.order} · ${a.actor} (${a.kind})`,
        subtitle: `${ts.label} · Carrier: ${a.carrierObj.label}`,
        badges: [ts.short, `Evidence: ${a.evidence}`],
        note: [a.claim, a.locator].filter(Boolean).join(" — "),
        color: ts.stroke,
        relatedIds: [a.id, a.carrier, a.actorId],
        meta: { kind: "action", action: "trace", step: idx, entityId: a.id, clickPatch: { focusId: a.id, step: idx } },
      });
    }

    // -------------------------------------------------------------------------
    // 10. DYNAMIC HUD PLAYHEAD, ASSUMPTION FLIP & BFS TELEMETRY (ZERO-OP DEFAULT)
    // -------------------------------------------------------------------------
    let readout = null;
    if (isDynamic) {
      if (activeStepIdx !== null && actionLayouts[activeStepIdx]) {
        const a = actionLayouts[activeStepIdx];
        const ts = txStyle(a.txType, T);
        const title = `STEP #${a.order} · ${a.actor} (${a.kind})`;
        const sub = `${ts.label} · ${a.carrierObj.label}`;
        scene.drawReadoutChip(mX + mW / 2, mY + inspH - 24, title, sub, c, {
          maxW: mW - 16,
          layer: "hud",
        });
        readout = {
          title,
          subtitle: sub,
          summary: `${title} · ${a.claim}`,
          metrics: [
            { label: "Disclosure Step", value: `${activeStepIdx + 1}/${actionLayouts.length}` },
            { label: "Transmission", value: ts.short },
            { label: "Evidence", value: a.evidence },
          ],
          note: a.locator || "",
        };
      } else {
        const modeTitles = {
          "firsthand-only": "FIRSTHAND ATTESTED ACCESS ONLY",
          "disputed-highlight": "INFERRED GAPS & DISPUTED LINKS",
          "channel-trace": "CARRIER & DERIVATION FORK TRACE",
        };
        const title = chain
          ? `PROVENANCE TRACE · ${focusDisplayName}`
          : modeTitles[dynMode] || "TRANSMISSION FILTER";
        const sub = chain
          ? `${chain.upstream.size} upstream · ${chain.downstream.size} downstream`
          : dynMode === "firsthand-only"
            ? `${M.actions.filter(isFirsthandAttested).length}/${M.actions.length} steps directly attested · unattested dispatches dimmed`
            : `${M.actions.filter(isDisputedOrGap).length} gap/disputed · ${M.carriers.length} carriers`;

        scene.drawReadoutChip(mX + mW / 2, mY + inspH - 24, chain ? "TRACE" : title, sub, c, {
          color: dynMode === "disputed-highlight" ? T.accent : dynMode === "firsthand-only" ? T.accent3 : T.highlight,
          maxW: mW - 16,
          layer: "hud",
        });

        readout = {
          title,
          subtitle: sub,
          summary: `${title} · ${sub}`,
          metrics: chain
            ? [
                { label: "Upstream", value: String(chain.upstream.size) },
                { label: "Downstream", value: String(chain.downstream.size) },
                { label: "Reachable", value: String(chain.all.size) },
              ]
            : [
                { label: "Attested Steps", value: String(M.actions.filter(isFirsthandAttested).length) },
                { label: "Inferred / Gaps", value: String(M.actions.filter(isDisputedOrGap).length) },
                { label: "Carriers", value: String(M.carriers.length) },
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
        grammar: "testimony",
        spineLeft: trackX0,
        spineRight: trackX1,
        band1Top: stCarriers.y,
        band3Bottom: stWitnesses.y,
        xs: actionLayouts.map((a) => a.x),
        stages: actionLayouts.map((a, idx) => ({
          id: a.id,
          idx,
          x: a.x,
          y: a.y,
          place: `${a.actor} (${a.kind})`,
          date: `${a.carrierObj.label} · ${a.evidence}`,
          txType: a.txType,
        })),
        carriers: carrierLayouts.map((cr) => ({ id: cr.id, label: cr.label, y: cr.y })),
        witnesses: witnessLayouts.map((w) => ({ id: w.id, name: w.name, cx: w.cx, cy: w.cy })),
      },
    });
  }

  registry.register("testimony", buildTestimony);

  if (typeof module !== "undefined") {
    module.exports = { buildTestimony, normalizeSpec, computeChainBFS };
  }
})(
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasScene : typeof AtlasScene !== "undefined" ? AtlasScene : null,
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasDiagramRegistry : typeof AtlasDiagramRegistry !== "undefined" ? AtlasDiagramRegistry : null,
);
