// Figures drawn for a particular work. Power follows posts and whoever holds
// them. Lives follows people between two sides of a story. Both are shared by
// the compiler and the reader, and take their drawing helpers from volume-figure.
(() => {
  "use strict";
  const endings = { killed: "Killed", jailed: "Jailed", removed: "Removed", promoted: "Moved up",
    left: "Walked away", closed: "Closed down" };

  // ---- Who holds power -------------------------------------------------
  const episode = (seasons, value) => {
    const [, s, e] = value.match(/^S(\d+)E(\d+)$/).map(Number);
    return { s, e, n: seasons.slice(0, s - 1).flat().length + e - 1, title: seasons[s - 1][e - 1] };
  };
  function powerRows({ seasons, terms }) {
    return terms.map(([seat, holder, from, to, how, result, detail, refs]) => {
      const a = episode(seasons, from), b = to === "end" ? null : episode(seasons, to);
      const span = b ? (from === to ? from : from + "–" + to) : from + " to the end";
      const titles = b && b.n !== a.n ? a.title + " to " + b.title : a.title;
      return { meta: seat + " · " + span, label: holder, form: titles + " · " + result, detail, refs, seat, how, result,
        season: a.s, from: a.n, to: b?.n, until: b?.s };
    });
  }

  // A handover inside one episode puts both bars on the same moment. Several
  // in a row divide the episode evenly.
  function moments(terms) {
    const spans = new Map(terms.map(t => [t, [t.from, t.to === undefined ? Infinity : t.to + 1]]));
    let most = new Map();
    for (const e of new Set(terms.map(t => t.from))) {
      const starts = terms.filter(t => t.from === e), stops = terms.filter(t => t.to === e);
      if (!stops.length) continue;
      const n = Math.max(starts.length, stops.length);
      starts.forEach((t, k) => { spans.get(t)[0] = e + (k + 1) / (n + 1); });
      stops.forEach((t, k) => { spans.get(t)[1] = e + (k + 1) / (n + 1); });
      most.set(e, n + 1);
    }
    return { spans, most };
  }

  function power(kit, { rows, i, w, small, aid }) {
    const { path, rect, dot, text, mid, hit, ink: { pine, teal, copper, rule, light } } = kit;
    const { seasons, seats, short, part } = aid.power;
    const chosen = rows[i], groups = Object.entries(seats);
    const tints = ["#ead7a8", "#c3d2e3", "#bfdcd5", "#ecccbb"];
    const spans = new Map(), slices = new Map();
    for (const seat of groups.flatMap(g => g[1])) {
      const plan = moments(rows.filter(r => r.seat === seat));
      for (const [t, span] of plan.spans) spans.set(t, span);
      for (const [e, n] of plan.most) slices.set(e, Math.max(n, slices.get(e) || 1));
    }

    // Enlarge the season being read. A selection elsewhere enlarges its own.
    const covers = s => chosen.season <= s && (chosen.until ?? seasons.length) >= s;
    const wide = covers(part) ? part : chosen.season;
    const left = small ? 12 : 152, gutter = small ? 12 : 92, gap = small ? 3 : 5;
    const room = w - left - gutter - gap * (seasons.length - 1);
    const total = seasons.flat().length, count = seasons[wide - 1].length;
    const share = small ? .6 : .46;
    const sizes = seasons.flatMap((titles, s) => titles.map(() =>
      s + 1 === wide ? share * room / count : (1 - share) * room / (total - count)));
    for (const [e, n] of slices) if (n > 2) sizes[e] = Math.max(sizes[e], n * (small ? 10 : 17));
    const scale = room / sizes.reduce((a, b) => a + b);
    const starts = [];
    let x = left;
    seasons.forEach((titles, s) => {
      titles.forEach(() => { starts.push(x); x += sizes[starts.length - 1] * scale; });
      if (s < seasons.length - 1) x += gap;
    });
    const right = x;
    const place = (t, closing) => {
      if (t >= total) return right;
      const e = Math.floor(t);
      // A bar that ends with an episode stops short of the gap after it.
      if (closing && e === t) return starts[e - 1] + sizes[e - 1] * scale;
      return starts[e] + (t - e) * sizes[e] * scale;
    };

    let ink = "", first = 0;
    const top = small ? 62 : 64, lane = small ? 22 : 23, bar = small ? 18 : 19;
    let y = top, body = "";
    const line = [];
    groups.forEach(([group, posts], g) => {
      y += small ? 18 : 20;
      body += text(small ? 12 : 14, y - 5, group.toUpperCase(), small ? 10.5 : 11, teal, 200, "start", true);
      for (const seat of posts) {
        const terms = rows.filter(r => r.seat === seat);
        const lanes = [];
        for (const t of terms) {
          const [a, b] = spans.get(t);
          let k = lanes.findIndex(end => end <= a + .01);
          if (k < 0) k = lanes.length;
          lanes[k] = b;
          t.lane = k;
        }
        if (small) y += 15;
        const height = lanes.length * lane, on = chosen.seat === seat;
        const base = y + height / 2 - 1;
        body += small ? text(12, y - 3, seat, 12.5, pine, 220, "start", on)
          : text(14, base + 4, seat, 13, pine, 160, "start", on);
        // The last holder can be too brief to label inside the bar.
        const heir = terms.find(t => t.how === "holds");
        if (small && heir) body += text(w - 12, y - 3, "ends with " + short[heir.label], 11, teal, 190, "end");
        body += path(`M${left} ${y + bar / 2}H${right}`, rule, 1.5, 'stroke-dasharray="1.5 4"');
        for (const t of terms) {
          const [a, b] = spans.get(t), x0 = place(a), x1 = Math.max(x0 + 4, place(b, true));
          const y0 = y + t.lane * lane, picked = t === chosen, same = t.label === chosen.label;
          const badge = t.how === "holds" ? 0 : 8;
          const name = short[t.label], inner = x1 - x0 - badge - 10;
          const size = [small ? 11.5 : 12, 10.5].find(n => name.length * n * .58 <= inner);
          let mark = rect(x0 - 2, y0 - 2, Math.max(14, x1 - x0 + 4), bar + 4, "transparent") +
            rect(x0 + 1, y0, Math.max(3, x1 - x0 - 2), bar, picked ? pine : same ? teal : tints[g], "none", 4);
          if (size) mark += text(x0 + 9, y0 + bar / 2 + 4.2, name, size, picked || same ? light : pine, 200, "start", picked || same);
          else if (!small && t.how === "holds") mark += text(x1 + 6, y0 + bar / 2 + 4.2, name, 12, pine, 120, "start", same);
          body += hit("power", rows, rows.indexOf(t), mark, picked);
          if (badge) line.push([x1 - 1, y0 + bar / 2, t.how, picked]);
          if (picked) first = [x0, x1];
        }
        y += height + (small ? 5 : 6);
      }
    });
    const bottom = y;

    // The grid sits behind the bars and the badges on top of them.
    let s = 0;
    for (const [k, titles] of seasons.entries()) {
      const x0 = starts[s], x1 = starts[s + titles.length - 1] + sizes[s + titles.length - 1] * scale;
      const big = k + 1 === wide;
      ink += rect(x0, top - 4, x1 - x0, bottom - top + 4, big ? "#f1ecdb" : "#f6f2e6") +
        mid((x0 + x1) / 2, top - (big ? 22 : 10), big ? "Season " + (k + 1) : "S" + (k + 1), big ? 13 : 12, big ? pine : teal, 200, big);
      if (big) titles.forEach((_, e) => {
        const c = starts[s + e] + sizes[s + e] * scale / 2;
        ink += mid(c, top - 9, e + 1, small ? 9.5 : 11, teal, 40);
        if (e) ink += path(`M${starts[s + e]} ${top - 4}V${bottom}`, "#e2dcc8", 1);
      });
      s += titles.length;
    }
    for (const edge of chosen.how === "holds" ? [first[0]] : first) ink += path(`M${edge} ${top - 4}V${bottom}`, copper, 1.2, small ? 'opacity=".45"' : "");
    const badge = (cx, cy, how, picked) => dot(cx, cy, 7.5, light) + dot(cx, cy, 6.2, how === "killed" ? copper : picked ? pine : "#3f5f58") + {
      killed: path(`M${cx - 2.6} ${cy - 2.6}l5.2 5.2m0 -5.2l-5.2 5.2`, light, 1.7),
      jailed: path(`M${cx - 2.5} ${cy - 3.2}v6.4m2.5 -6.4v6.4m2.5 -6.4v6.4`, light, 1.2),
      removed: path(`M${cx} ${cy - 3.3}v6.2m-2.7 -2.6l2.7 2.8 2.7 -2.8`, light, 1.4),
      promoted: path(`M${cx} ${cy + 3.3}v-6.2m-2.7 2.6l2.7 -2.8 2.7 2.8`, light, 1.4),
      left: path(`M${cx - 3.3} ${cy}h6.2m-2.6 -2.7l2.8 2.7 -2.8 2.7`, light, 1.4),
      closed: path(`M${cx - 3} ${cy}h6`, light, 1.9),
    }[how];
    const caps = line.sort((a, b) => a[3] - b[3]).map(b => `<g pointer-events="none">${badge(...b)}</g>`).join("");

    let key = "", kx = small ? 20 : 22, ky = bottom + 18;
    for (const [how, label] of Object.entries(endings)) {
      const step = small ? 112 : 112;
      if (kx + step > w + 10) { kx = 20; ky += 21; }
      key += badge(kx, ky, how, false) + text(kx + 12, ky + 4, label, 12, pine, 130);
      kx += step;
    }
    const title = chosen.label + " · " + chosen.seat + (small ? "" : " · " + chosen.result);
    return { ink: text(small ? 12 : 14, 20, title, 14, copper, w - 20, "start", true) + ink + body + caps + key, h: ky + 16,
      legend: small ? "Season " + wide + " enlarged · dots, no holder named"
        : "Season " + wide + " enlarged · a dotted line means the summaries name no holder" };
  }

  // ---- War and home ----------------------------------------------------
  const livesRows = ({ scenes, source }) => scenes.map(([when, date, side, label, people, locator, detail]) =>
    ({ meta: date + " · " + locator, label, detail, refs: [source], when, side, people }));

  const threads = ["#2e9c86", "#2b5fae", "#d19a1e", "#c2451b", "#163f3b"];
  function lives(kit, { rows, i, w, small, aid }) {
    const { path, rect, dot, text, mid, hit, ink: { pine, teal, copper, rule, light } } = kit;
    const { people, died, news } = aid.lives, chosen = rows[i];
    const step = small ? 27 : 20, slot = small ? 6 : 9.5, reach = slot * (people.length - 1);
    const pad = small ? 7 : 12, gap = small ? 9 : 17;
    const zone = small ? 10 : (w - 3 * reach - 2 * pad - 2 * gap) / 2;
    const base = { war: zone + pad, both: zone + pad + reach + gap, home: zone + pad + 2 * (reach + gap) };
    const edge = base.home + reach + pad, centre = side => base[side] + reach / 2;
    const at = (side, name) => base[side] + people.indexOf(name) * slot;
    const hue = name => threads[people.indexOf(name)];

    // A true scale of years, since the rows below are evenly spaced.
    const from = +rows[0].when.slice(0, 4), to = +rows.at(-1).when.slice(0, 4) + 1;
    const year = r => +r.when.slice(0, 4) + (r.when.slice(5) - .5) / 12;
    const along = t => 14 + (t - from) * (w - 28) / (to - from);
    let head = text(14, 20, chosen.label, 14, copper, w + 80, "start", true);
    let kx = 18;
    for (const name of people) {
      head += dot(kx, 41, 5, hue(name)) + text(kx + 9, 45, name, small ? 11.5 : 13, pine, 120, "start", chosen.people.includes(name));
      kx += (small ? 22 : 34) + name.length * (small ? 7.2 : 8.2);
    }
    if (!small) head += text(w - 14, 45, "Scenes on a true scale of years", 12, teal, 300, "end");
    const strip = 78;
    head += path(`M14 ${strip}H${w - 14}`, teal, 1.2);
    for (let t = from; t <= to; t++) {
      head += path(`M${along(t)} ${strip - 3}v6`, teal, 1);
      if (t < to && (small ? [1805, 1809, 1812, 1816, 1820].includes(t) : true))
        head += mid(along(t + .5), strip + 26, t, small ? 10.5 : 11.5, t === +chosen.when.slice(0, 4) ? copper : teal, 60, t === +chosen.when.slice(0, 4));
    }
    rows.forEach((r, j) => {
      const px = along(year(r)), on = j === i;
      const a = r.side === "home" ? strip : strip - 12, b = r.side === "war" ? strip : strip + 12;
      head += hit("lives", rows, j, path(`M${px} ${a}V${b}`, "transparent", 7) +
        path(`M${px} ${a}V${b}`, on ? copper : pine, on ? 3 : 1.1, on ? "" : 'opacity=".6"'), false);
    });

    const top = strip + 66;
    let y = top, seen = 0, rail = "";
    const ys = rows.map(r => {
      const n = +r.when.slice(0, 4);
      if (n > seen) {
        seen = n;
        y += 22;
        rail += path(`M14 ${y - 4}H${w - 14}`, rule, 1) +
          (small ? text(edge + 8, y - 8, n, 13, teal, 60, "start", true) : text(14, y - 8, n, 14, teal, 60, "start", true, true));
      }
      y += step;
      return y - step / 2;
    });
    const bottom = y + 4;
    const bands = rect(zone, top - 4, reach + 2 * pad, bottom - top + 4, "#f4dfd3") +
      rect(base.home - pad, top - 4, reach + 2 * pad, bottom - top + 4, "#deebe4");
    const heads = mid(centre("war"), top - 12, small ? "WAR" : "AT WAR", small ? 10 : 12, copper, 90, true) +
      mid(centre("home"), top - 12, small ? "HOME" : "AT HOME", small ? 10 : 12, teal, 90, true) +
      (small ? "" : mid(centre("both"), top - 12, "BOTH", 12, pine, 90, true));

    // Threads stay put between scenes and cross over just before the next one.
    let strands = "", pins = "", meet = "";
    for (const name of [...people].sort((a, b) => chosen.people.includes(a) - chosen.people.includes(b))) {
      const stops = rows.map((r, j) => ({ ...r, j })).filter(r => r.people.includes(name));
      let d = `M${at(stops[0].side, name)} ${ys[stops[0].j]}`;
      for (let k = 1; k < stops.length; k++) {
        const p = stops[k - 1], q = stops[k], x0 = at(p.side, name), x1 = at(q.side, name), y1 = ys[q.j];
        const turn = Math.max(ys[p.j], y1 - step * 2.4), half = (turn + y1) / 2;
        d += p.side === q.side ? `V${y1}` : `V${turn}C${x0} ${half} ${x1} ${half} ${x1} ${y1}`;
      }
      const on = !chosen.people.length || chosen.people.includes(name);
      strands += `<g pointer-events="none"${on ? "" : ' opacity=".42"'}>` + path(d, light, 4.6) + path(d, hue(name), 2.4, 'stroke-linejoin="round"') + "</g>";
    }
    rows.forEach((r, j) => {
      const xs = r.people.map(p => at(r.side, p));
      if (xs.length > 1) meet += path(`M${Math.min(...xs)} ${ys[j]}H${Math.max(...xs)}`, pine, 2);
      for (const p of r.people) {
        const px = at(r.side, p);
        if (died[p] === r.label) pins += dot(px, ys[j], 6.8, light) +
          path(`M${px - 3.6} ${ys[j] - 3.6}l7.2 7.2m0 -7.2l-7.2 7.2`, hue(p), 2.4);
        else pins += dot(px, ys[j], small ? 4.4 : 5, light) + dot(px, ys[j], small ? 3.2 : 3.7, hue(p));
      }
      if (!xs.length) {
        const c = centre(r.side);
        pins += `<path d="M${c} ${ys[j] - 5}l5 5-5 5-5-5Z" fill="${copper}"/>`;
      }
    });
    let letters = "";
    const row = label => rows.findIndex(r => r.label === label);
    for (const [a, b] of news) {
      const [p, q] = [row(a), row(b)], out = rows[p].side === "war" ? base.war + reach + 6 : base.home - 6;
      const into = rows[q].side === "war" ? base.war + reach + 7 : base.home - 7, lean = Math.sign(into - out);
      const on = i === p || i === q;
      letters += path(`M${out} ${ys[p]}C${(out + into) / 2 + lean * 6} ${ys[p]} ${(out + into) / 2 - lean * 10} ${ys[q]} ${into - lean * 4} ${ys[q]}`,
        on ? copper : pine, on ? 2 : 1.3, 'stroke-dasharray="3 3"') +
        `<path d="M${into} ${ys[q]}l${-lean * 7} -4v8Z" fill="${on ? copper : pine}"/>`;
    }

    let labels = "";
    rows.forEach((r, j) => {
      const on = j === i, war = r.side === "war" && !small, y0 = ys[j] - step / 2 + 1;
      const x0 = small ? edge + 4 : war ? 8 : edge + 6, width = (small ? w : war ? zone - 6 : w - 8) - x0;
      const tone = on ? light : pine;
      const value = text(war ? zone - 14 : x0 + 8, ys[j] + 4.4, r.label, small ? 12 : 12.5, tone, 600, war ? "end" : "start", on);
      const band = rect(0, y0, w, step - 2, "transparent") +
        rect(x0, y0, width, step - 2, on ? pine : "transparent", "none", 4) +
        (small && !on ? rect(x0, y0 + 4, 3, step - 10, r.side === "war" ? copper : r.side === "home" ? teal : "#91672a") : "");
      labels += hit("lives", rows, j, band + (on ? rect(zone, y0, edge - zone, step - 2, "#e9d9a7") : "") + value, on);
    });
    return { h: bottom + 6, tall: true,
      ink: head + heads + bands + rail + labels + meet.replaceAll("<path", '<path pointer-events="none"') +
        `<g pointer-events="none">${letters}</g>` + strands + `<g pointer-events="none">${pins}</g>`,
      legend: small ? "Reading order · dashes are letters" : "In the order of the novel · dashed lines are letters · a cross marks a death" };
  }

  const source = { rows: { power: powerRows, lives: livesRows }, draw: { power, lives } };
  if (typeof _MR !== "undefined") _MR.sourceFigure = source;
  if (typeof module !== "undefined" && module.exports) module.exports = source;
})();
