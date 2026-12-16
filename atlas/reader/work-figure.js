// A portable plate for the work reader. Only the order of the supplied marks
// and their evidence classes are encoded. Distances, durations, kinship edges
// and changes of speaker cannot be recovered from short labels.
(() => {
  "use strict";

  const paper = "#f9f6ee", pine = "#142f30", teal = "#1e5b53", russet = "#a04d33";
  const gold = "#c6a363", light = "#f3d698", rule = "#bfcbc0", wash = "#edf0e7";
  const serif = "Georgia, serif", sans = "system-ui, sans-serif";
  const esc = s => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
  const line = (d, color = rule, width = 1, fill = "none") =>
    `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="${fill}"/>`;
  const box = (x, y, w, h, fill, border = "none") =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${border}"/>`;
  const dot = (x, y, r, fill, border = "none") =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${border}"/>`;

  // Deterministic line fitting for standalone downloads and server rendering.
  // Use the SVG length constraint only for a single unbreakable, oversize word.
  function span(s, size) {
    let em = 0;
    for (const c of s) {
      if (/\p{M}/u.test(c)) continue;
      if (/[ .·:,'’|ijl!]/.test(c)) em += 0.37;
      else if (/[frtI()\/]/.test(c)) em += 0.51;
      else if (/[a-z0-9]/.test(c) && !/[mw]/.test(c)) em += 0.69;
      else if (/[mwMW]|[^\u0000-\u024f]/u.test(c)) em += 1.08;
      else em += 0.85;
    }
    return em * size;
  }

  function typeset(s, width, size, family = sans, weight = 400) {
    const rows = [];
    const measure = family === serif ? size * 0.91 : size;
    for (const word of s.split(/\s+/u)) {
      const next = (rows.at(-1) || "") + " " + word;
      if (rows.length && span(next, measure) <= width) rows[rows.length - 1] = next;
      else rows.push(word);
    }
    const leading = size + 4;
    return {
      height: rows.length * leading,
      at(x, y, color, anchor = "start") {
        return rows.map((row, i) => {
          const base = y + (i - (rows.length - 1) / 2) * leading + size * 0.34;
          const fit = span(row, measure) > width ? ` textLength="${width}" lengthAdjust="spacingAndGlyphs"` : "";
          return `<text x="${x}" y="${base}" text-anchor="${anchor}" fill="${color}" font-family="${family}" font-size="${size}" font-weight="${weight}"${fit}>${esc(row)}</text>`;
        }).join("");
      },
    };
  }

  const small = (s, x, y, color, anchor = "start") =>
    typeset(s, 300, 12, sans, 600).at(x, y, color, anchor);

  function workFigure(work, selectedIndex = 0, { compact = false } = {}) {
    const { marks, form, heading } = work;
    const n = marks.length, w = compact ? 300 : 680, pad = compact ? 10 : 18;
    const mid = w / 2, right = w - pad, inner = right - pad;
    const headingText = typeset(heading, inner, compact ? 19 : 24, serif);
    let y = 32 + headingText.height + 12;
    let ink = small(form.toUpperCase(), pad, 17, russet) +
      line(`M${pad + 105} 17H${right - 123}`, gold) +
      small("Reading order", right, 17, teal, "end") +
      headingText.at(pad, 32 + headingText.height / 2, pine);
    const items = marks.map(([cue, subject, note, evidence], i) => {
      const active = i === selectedIndex;
      const bg = active ? teal : paper, fg = active ? paper : pine;
      const accent = active ? light : russet;
      const proof = evidence[0].toUpperCase() + evidence.slice(1);
      return {
        i, cue, subject, proof, active, bg, fg, accent,
        number(x, cy, square = false) {
          const badge = active ? russet : paper;
          const edge = active ? light : teal;
          return (square ? box(x - 12, cy - 12, 24, 24, badge, edge) : dot(x, cy, 12, badge, edge)) +
            small(String(i + 1), x, cy, active ? paper : teal, "middle");
        },
        draw(content) {
          const label = `${i + 1}. ${cue} · ${subject} · ${proof}`;
          ink += `<g data-mark="${i}" role="button" tabindex="0" aria-pressed="${active}" aria-label="${esc(label)}" cursor="pointer">` +
            `<title>${esc(note)}</title>${content}</g>`;
        },
      };
    });

    // Alternate the labels across a single reading axis. Numbered stations
    // remain equally spaced even when the locators contain years or distances.
    function sequence() {
      const step = inner / (n + 1);
      const slots = items.map(m => {
        const width = 2 * step - 24;
        const cue = typeset(m.cue, width, 13), subject = typeset(m.subject, width, 17, serif);
        return { m, cue, subject, height: cue.height + subject.height + 40 };
      });
      const above = Math.max(...slots.filter(s => !(s.m.i % 2)).map(s => s.height));
      const cy = y + above + 22;
      ink += line(`M${pad} ${cy}H${right}`, teal, 1.5);
      for (const { m, cue, subject, height } of slots) {
        const x = pad + (m.i + 1) * step, below = m.i % 2;
        const top = below ? cy + 22 : cy - 22 - height;
        const end = below ? top : top + height;
        m.draw(box(x - step + 3, top, 2 * step - 6, height, m.bg) +
          line(`M${x - step + 3} ${end}h${2 * step - 6} M${x} ${end}V${cy}`, m.active ? russet : gold, 1.5) +
          m.number(x, cy) +
          cue.at(x, top + 7 + cue.height / 2, m.fg, "middle") +
          subject.at(x, top + 10 + cue.height + subject.height / 2, m.fg, "middle") +
          small(m.proof, x, top + height - 15, m.accent, "middle"));
      }
      y = cy + 22 + Math.max(...slots.filter(s => s.m.i % 2).map(s => s.height));
    }

    // A matrix compares testimony by kind of evidence, including single-class
    // readings. The compact arrangement spells out each row's class in place.
    function witness() {
      const types = [...new Set(items.map(m => m.proof))];
      const col = Math.min(132, 400 / types.length), split = right - col * types.length;
      ink += small("Subject and cue", pad + 5, y + 10, teal);
      types.forEach((proof, i) => {
        ink += small(proof, split + (i + 0.5) * col, y + 10, teal, "middle");
      });
      y += 24;
      for (const m of items) {
        const width = split - pad - 55;
        const subject = typeset(m.subject, width, 17, serif), cue = typeset(m.cue, width, 13);
        const h = subject.height + cue.height + 14, cy = y + h / 2;
        let row = box(pad, y, inner, h, m.bg) + line(`M${pad} ${y}H${right}`) +
          m.number(pad + 19, cy) +
          subject.at(pad + 42, y + 6 + subject.height / 2, m.fg) +
          cue.at(pad + 42, y + h - 6 - cue.height / 2, m.active ? paper : teal);
        types.forEach((type, i) => {
          const x = split + col * (i + 0.5);
          row += line(`M${split + col * i} ${y}v${h}`, m.active ? "#538278" : rule);
          if (type === m.proof) row += line(`M${x - 15} ${cy}q15 -16 30 0q-15 16 -30 0Z`, m.accent, 1.5) +
            dot(x, cy, 4.5, m.accent);
          else row += dot(x, cy, 1.5, rule);
        });
        m.draw(row);
        y += h;
      }
    }

    // Independent viewfinders avoid inventing a floor plan or a shared scale.
    function setting() {
      const columns = compact ? 1 : n === 3 || n === 6 ? 3 : 2;
      for (let i = 0; i < n; i += columns) {
        const group = items.slice(i, i + columns);
        const cell = (inner + 8) / group.length, width = cell - 8;
        const frames = group.map(m => {
          const cue = typeset(m.cue, width - 38, 13), subject = typeset(m.subject, width - 32, 18, serif);
          return { m, cue, subject };
        });
        const h = Math.max(...frames.map(f => f.cue.height + f.subject.height)) + 54;
        frames.forEach(({ m, cue, subject }, j) => {
          const x = pad + cell * j, cx = x + width / 2, cy = y + h / 2 - 11;
          m.draw(box(x, y, width, h, m.active ? teal : wash) +
            line(`M${x} ${y + 15}v-15h15 M${x + width - 15} ${y}h15v15 M${x} ${y + h - 15}v15h15 M${x + width - 15} ${y + h}h15v-15`, m.accent, 2) +
            cue.at(cx, cy - subject.height / 2, m.fg, "middle") +
            subject.at(cx, cy + cue.height / 2 + 3, m.fg, "middle") +
            m.number(x + 24, y + h - 22, true) +
            small(m.proof, x + width - 15, y + h - 22, m.accent, "end"));
        });
        y += h + 8;
      }
      y -= 8;
    }

    // Cue and subject face each other across a common gutter. Each pair
    // belongs to one row. Pairing adjacent rows would invent alternatives.
    function comparison() {
      for (const m of items) {
        const width = mid - pad - 44;
        const cue = typeset(m.cue, width, 15), subject = typeset(m.subject, width, 18, serif);
        const h = Math.max(cue.height, subject.height + 17) + 16, cy = y + h / 2;
        m.draw(box(pad, y, inner, h, m.bg) +
          line(`M${pad} ${y}H${right} M${mid - 2} ${y}v${h} M${mid + 2} ${y}v${h}`, gold) +
          m.number(mid, cy) + cue.at(mid - 30, cy, m.fg, "end") +
          subject.at(mid + 30, cy - 9, m.fg) +
          small(m.proof, mid + 30, cy + subject.height / 2, m.accent));
        y += h;
      }
    }

    function catalogue() {
      ink += small("No.", pad + 8, y + 10, teal) + small("Reference", pad + 50, y + 10, teal) +
        small("Entry", 315, y + 10, teal) + small("Evidence", right - 10, y + 10, teal, "end");
      y += 25;
      for (const m of items) {
        const cue = typeset(m.cue, 225, 14), subject = typeset(m.subject, 224, 17, serif);
        const h = Math.max(46, cue.height + 16, subject.height + 16), cy = y + h / 2;
        m.draw(box(pad, y, inner, h, m.active ? teal : m.i % 2 ? wash : paper) +
          line(`M${pad} ${y}H${right} M${pad + 38} ${y}v${h}`, gold) +
          small(String(m.i + 1).padStart(2, "0"), pad + 18, cy, m.accent, "middle") +
          cue.at(pad + 50, cy, m.fg) + subject.at(315, cy, m.fg) +
          small(m.proof, right - 10, cy, m.accent, "end"));
        y += h;
      }
    }

    // A field notebook with labels facing out from a numbered stem.
    // Each short branch terminates at one observation.
    function ecology() {
      const width = inner / 2 - 44;
      const first = y;
      const notes = items.map(m => {
        const cue = typeset(m.cue, width, 13), subject = typeset(m.subject, width, 18, serif);
        const height = cue.height + subject.height + 34;
        const top = y;
        y += height - 26;
        return { m, top, height, cue, subject };
      });
      y += 26;
      ink += line(`M${mid} ${first}V${y}`, teal, 2);
      for (const { m, top, height, cue, subject } of notes) {
        const cy = top + height / 2, side = m.i % 2 ? 1 : -1;
        const x = mid + side * 34, anchor = side > 0 ? "start" : "end";
        const left = side > 0 ? mid + 22 : pad;
        m.draw(box(left, top, width + 22, height, m.bg) +
          line(`M${left} ${top}h${width + 22} M${mid} ${cy}h${side * 22}`, gold) +
          m.number(mid, cy) + subject.at(x, top + 5 + subject.height / 2, m.fg, anchor) +
          cue.at(x, top + 6 + subject.height + cue.height / 2, m.fg, anchor) +
          small(m.proof, x, top + height - 13, m.accent, anchor));
      }
    }

    // Keep the cue outside each speech panel. The panels have a single
    // orientation so that a sequence of entries needn't imply two speakers.
    function exchange() {
      const split = 275;
      for (const m of items) {
        const cue = typeset(m.cue, split - pad - 40, 14);
        const subject = typeset(m.subject, right - split - 62, 18, serif);
        const h = Math.max(55, cue.height + 14, subject.height + 33), cy = y + h / 2;
        m.draw(box(pad, y, inner, h, "transparent") +
          cue.at(split - 40, cy, pine, "end") +
          line(`M${split} ${y}H${right}v${h}H${split}V${cy + 10}l-14 -10 14 -10Z`, m.active ? teal : rule, 1, m.active ? teal : wash) +
          m.number(split + 25, cy) +
          subject.at(split + 48, cy - 9, m.fg) +
          small(m.proof, split + 48, cy + subject.height / 2, m.accent));
        y += h + 5;
      }
      y -= 5;
    }

    function stage() {
      const rail = pad + 242;
      ink += small("Cue", rail - 32, y + 10, teal, "end") +
        small("In focus", rail + 32, y + 10, teal) +
        small("Evidence", right - 8, y + 10, teal, "end");
      y += 24;
      for (const m of items) {
        const cue = typeset(m.cue, 196, 13), subject = typeset(m.subject, 235, 18, serif);
        const h = Math.max(46, cue.height + 14, subject.height + 14), cy = y + h / 2;
        m.draw(box(pad, y, inner, h, m.active ? teal : m.i % 2 ? wash : paper) +
          line(`M${rail} ${y}v${h} M${pad} ${y}H${right}`, rule) +
          line(`M${rail - 26} ${cy - 3}h52 M${rail - 26} ${cy + 3}h52`, gold) +
          m.number(rail, cy, true) + cue.at(rail - 32, cy, m.fg, "end") +
          subject.at(rail + 32, cy, m.fg) + small(m.proof, right - 8, cy, m.accent, "end"));
        y += h;
      }
    }

    // The narrow gutter carries the form-specific notation. Connectors stay
    // within this margin, leaving the same uninterrupted text area on a phone.
    function register() {
      const left = pad + (compact ? 46 : 82);
      const width = right - left - (compact ? 10 : 145);
      const rows = items.map(m => {
        const subject = typeset(m.subject, width, compact ? 16 : 18, serif);
        const cue = typeset(m.cue, width, 13);
        const h = subject.height + cue.height + (compact ? 31 : 15);
        const top = y;
        y += h;
        return { m, subject, cue, h, top, cy: top + h / 2 };
      });
      const x = pad + (compact ? 22 : 39);
      const start = rows[0].cy, end = rows.at(-1).cy;
      if (form === "kinship") ink += line(`M${x + 7} ${start}h-15V${end}h15`, teal, 1.5);
      if (form === "ecology" || form === "sequence") ink += line(`M${x} ${start}V${end}`, teal, 2);
      for (const { m, subject, cue, h, top, cy } of rows) {
        const { i, fg, accent } = m;
        const sign = i % 2 ? -1 : 1;
        let symbol;
        if (form === "journey") {
          const dx = (compact ? 7 : 17) * sign;
          const next = rows[i + 1];
          if (next) ink += line(`M${x + dx} ${cy}C${x + dx} ${top + h + 12} ${x - dx} ${top + h - 12} ${x - dx} ${next.cy}`, teal, 2);
          symbol = m.number(x + dx, cy);
        } else if (form === "kinship") {
          symbol = line(`M${x - 8} ${cy}H${left - 5}`, teal) + m.number(x + 6, cy, true);
        } else if (form === "ecology") {
          const dx = (compact ? 7 : 17) * sign;
          symbol = line(`M${x} ${cy + 22}Q${x + 2 * dx} ${cy + 14} ${x + dx} ${cy - 15}Q${x - dx} ${cy} ${x} ${cy + 22}Z`, teal, 1, wash) + m.number(x + dx, cy);
        } else if (form === "witness") {
          symbol = line(`M${x - 20} ${cy}q20 -29 40 0q-20 29 -40 0Z`, teal, 1.5, paper) +
            m.number(x, cy);
        } else if (form === "comparison") {
          symbol = line(`M${x - 2} ${top}v${h} M${x + 2} ${top}v${h}`, gold) + m.number(x, cy);
        } else if (form === "stage") {
          symbol = line(`M${pad + 4} ${cy - 4}H${left} M${pad + 4} ${cy + 4}H${left}`, gold) +
            m.number(x, cy, true);
        } else if (form === "exchange") {
          symbol = line(`M${x - 16} ${cy - 14}h32v26h-17l-8 7v-7h-7Z`, teal, 1.5, m.active ? russet : paper) +
            small(String(i + 1), x, cy - 1, m.active ? paper : teal, "middle");
        } else {
          symbol = m.number(x, cy, form === "catalogue");
        }
        const bg = m.active ? teal : (form === "stage" || form === "catalogue") && i % 2 ? wash : paper;
        m.draw(box(pad, top, inner, h, "transparent") +
          box(left - 3, top, right - left + 3, h, bg) +
          line(`M${left - 3} ${top}H${right}`, rule) + symbol +
          subject.at(left + 5, top + 6 + subject.height / 2, fg) +
          cue.at(left + 5, top + 7 + subject.height + cue.height / 2, fg) +
          small(m.proof, compact ? left + 5 : right - 12, compact ? top + h - 12 : cy, accent, compact ? "start" : "end"));
      }
    }

    if (form === "setting") setting();
    else if (compact) register();
    else if (form === "stage") stage();
    else if (form === "exchange") exchange();
    else if (form === "ecology") ecology();
    else if (form === "sequence") sequence();
    else if (form === "witness") witness();
    else if (form === "comparison") comparison();
    else if (form === "catalogue") catalogue();
    else register();
    const height = y + 16;
    const title = esc(work.title ? work.title + " · " + heading : heading);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${height}" viewBox="0 0 ${w} ${height}" role="group" aria-label="${title}">` +
      `<title>${title}</title><desc>${esc(work.limit)}</desc>` +
      box(0, 0, w, height, paper) + ink + line(`M${pad} ${y + 3}H${right}`, gold) + "</svg>";
  }

  if (typeof _MR !== "undefined") _MR.workFigure = workFigure;
  if (typeof module !== "undefined" && module.exports) module.exports = workFigure;
})();
