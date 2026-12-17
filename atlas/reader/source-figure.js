// Figures drawn for a particular work. Power follows posts and whoever holds
// them. Lives follows people between two sides of a story. Feud sets killings
// against their price in silver, war shows who is left on each day, and house
// draws a line of descent. All are shared by the compiler and the reader,
// and take their drawing helpers from volume-figure.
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
    const share = small ? .6 : .34;
    // Reserve enough width for consecutive badges in a single episode.
    // Spread the other episodes over what remains of their share.
    const sizes = Array(total).fill(0);
    for (const [e, n] of slices) if (n > 2) sizes[e] = n * 17;
    const start = seasons.slice(0, wide - 1).flat().length;
    const enlarged = e => e >= start && e < start + count;
    for (const big of [true, false]) {
      const group = sizes.filter((_, e) => enlarged(e) === big);
      const free = room * (big ? share : 1 - share) - group.reduce((a, b) => a + b, 0);
      const step = free / group.filter(n => !n).length;
      sizes.forEach((n, e) => { if (!n && enlarged(e) === big) sizes[e] = step; });
    }
    const starts = [];
    let x = left;
    seasons.forEach((titles, s) => {
      titles.forEach(() => { starts.push(x); x += sizes[starts.length - 1]; });
      if (s < seasons.length - 1) x += gap;
    });
    const right = x;
    const place = (t, closing) => {
      if (t >= total) return right;
      const e = Math.floor(t);
      // A bar that ends with an episode stops short of the gap after it.
      if (closing && e === t) return starts[e - 1] + sizes[e - 1];
      return starts[e] + (t - e) * sizes[e];
    };

    let ink = "", first = 0;
    const top = small ? 62 : 64, laneHeight = small ? 22 : 23, bar = small ? 18 : 19;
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
          let lane = lanes.find(l => l.at(-1).end <= a + .01);
          if (!lane) { lane = []; lanes.push(lane); }
          const x0 = place(a), x1 = Math.max(x0 + 4, place(b, true));
          const name = short[t.label], badge = t.how !== "holds";
          const inner = x1 - x0 - (badge ? 18 : 10);
          const size = [small ? 11.5 : 12, 10.5].find(n => name.length * n * .61 <= inner);
          lane.push({ t, end: b, x0, x1, name, badge, size });
        }

        // Try the space after the badge. At a handover reserve a line above
        // this lane, packing its names from the right so the finale still fits.
        if (small) y += 15;
        let height = 0;
        for (const track of lanes) {
          let edge = w - 6;
          for (let j = track.length - 1; j >= 0; --j) {
            const m = track[j];
            if (m.size) continue;
            const width = m.name.length * 7, after = m.x1 + (m.badge ? 10 : 5);
            if (after + width <= (track[j + 1]?.x0 ?? w) - 4) m.after = after;
            else {
              m.centre = (m.x0 + m.x1) / 2;
              m.above = Math.min(m.centre, edge - width / 2);
              edge = m.above - width / 2 - 3;
            }
          }
          const above = track.filter(m => m.above !== undefined);
          if (above.length) height += 18;
          edge = left;
          for (const m of above) {
            const half = m.name.length * 3.5;
            m.above = Math.max(edge + half, m.above);
            edge = m.above + half + 3;
          }
          const badges = track.filter(m => m.badge);
          for (const m of track) m.y = y + height;
          // In compressed seasons the ends of two short terms can be
          // closer than the diameter of a badge. Keep both symbols visible.
          badges.forEach((m, j) => {
            const before = badges[j - 1]?.x1 ?? -Infinity, next = badges[j + 1]?.x1 ?? Infinity;
            line.push([m.x1 - 1, m.y + bar / 2, m.t.how, m.t === chosen, Math.min(1, (m.x1 - before) / 15, (next - m.x1) / 15)]);
          });
          height += laneHeight;
        }
        const on = chosen.seat === seat;
        const base = (lanes[0][0].y + lanes.at(-1)[0].y + bar) / 2;
        body += small ? text(12, y - 3, seat, 12.5, pine, 220, "start", on)
          : text(14, base + 4, seat, 13, pine, 160, "start", on);
        body += path(`M${left} ${lanes[0][0].y + bar / 2}H${right}`, rule, 1.5, 'stroke-dasharray="1.5 4"');
        for (const { t, x0, x1, y: y0, name, size, after, above, centre } of lanes.flat()) {
          const picked = t === chosen, same = t.label === chosen.label;
          let mark = rect(x0 - 2, y0 - 2, Math.max(14, x1 - x0 + 4), bar + 4, "transparent") +
            rect(x0 + 1, y0, Math.max(3, x1 - x0 - 2), bar, picked ? pine : same ? teal : tints[g], "none", 4);
          if (size) mark += text(x0 + 9, y0 + bar / 2 + 4.2, name, size, same ? light : pine, 200, "start", same);
          else if (after) mark += rect(after - 1, y0, name.length * 7, bar, light) +
            text(after, y0 + bar / 2 + 4, name, 10.5, pine, 120, "start", same);
          else mark += rect(above - name.length * 3.5, y0 - 17, name.length * 7, 12, light) +
            path(`M${above} ${y0 - 6}L${centre} ${y0}`, teal, .8) +
            mid(above, y0 - 8, name, 10.5, pine, 120, same);
          body += hit("power", rows, rows.indexOf(t), mark, picked);
          if (picked) first = [x0, x1];
        }
        y += height + (small ? 5 : 6);
      }
    });
    const bottom = y;

    // The grid sits behind the bars and the badges on top of them.
    let s = 0;
    for (const [k, titles] of seasons.entries()) {
      const x0 = starts[s], x1 = starts[s + titles.length - 1] + sizes[s + titles.length - 1];
      const big = k + 1 === wide;
      ink += rect(x0, top - 4, x1 - x0, bottom - top + 4, big ? "#f1ecdb" : "#f6f2e6") +
        mid((x0 + x1) / 2, top - (big ? 22 : 10), big ? "Season " + (k + 1) : "S" + (k + 1), big ? 13 : 12, big ? pine : teal, 200, big);
      if (big) titles.forEach((_, e) => {
        const c = starts[s + e] + sizes[s + e] / 2;
        ink += mid(c, top - 9, e + 1, Math.min(small ? 9.5 : 11, sizes[s + e] * .78), teal, 40);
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
    const caps = line.map(([x, y, how, picked, scale]) =>
      `<g pointer-events="none" transform="translate(${x} ${y}) scale(${scale})">${badge(0, 0, how, picked)}</g>`).join("");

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

  // ---- Killings and silver ---------------------------------------------
  const feudRows = ({ quarrels, source }) => quarrels.flatMap(([title, left, right, rows], q) =>
    rows.map(([chapter, side, killer, slain, how, silver, price, answers, detail, aside]) => ({
      meta: title + " · ch. " + chapter, label: how === "peace" ? killer + " make peace" : killer + " → " + slain,
      form: price, detail, refs: [source], q, chapter, side, killer, slain, how, silver, price, answers, aside })));

  function feud(kit, { rows, i, w, small, aid }) {
    const { path, rect, dot, text, mid, hit, ink: { pine, teal, copper, rule, light } } = kit;
    const { quarrels } = aid.feud, chosen = rows[i];
    const c = w / 2, bead = small ? 11 : 13, off = bead + (small ? 7 : 9);
    const full = c - off - (small ? 8 : 12), per = full / Math.max(...rows.map(r => r.silver || 0));
    const step = small ? 66 : 48, bar = 9, silver = "#93a6a6";
    const row = name => rows.findIndex(r => r.slain === name);
    // The selected killing lights up with the one it answers and its answers.
    const linked = j => j === i || rows[j].slain === chosen.answers || rows[j].answers === chosen.slain;

    let y = 30, heads = "", last = -1;
    const ys = rows.map(r => {
      if (r.q !== last) {
        last = r.q;
        const [title, left, right] = quarrels[r.q];
        y += r.q ? 26 : 0;
        heads += rect(c - title.length * 5.2, y - 10, title.length * 10.4, 24, light) + text(c, y + 8, title, small ? 17 : 19, pine, w - 20, "middle", true, true) +
          text(c - off, y + 30, left.toUpperCase(), small ? 9.5 : 11, teal, c - off - 4, "end", true) +
          text(c + off, y + 30, right.toUpperCase(), small ? 9.5 : 11, teal, c - off - 4, "start", true) +
          path(`M14 ${y + 38}H${w - 14}`, rule, 1);
        y += 44;
      }
      y += step;
      return y - step + (small ? 30 : 21);
    });

    // Labels shrink a little before they are cut. Real type runs narrower
    // than the cautious estimate in the kit.
    const line = (x, y, value, size, tone, anchor, bold, serif) => {
      const room = c - off - 5, em = serif ? .47 : bold ? .63 : .57;
      const fit = Math.max(10, Math.min(size, room / (value.length * em)));
      return text(x, y, value, Math.floor(fit * 10) / 10, tone, room * .7 / em, anchor, bold, serif);
    };
    let links = "", body = "";
    rows.forEach((r, j) => {
      if (!r.answers) return;
      const a = row(r.answers), on = linked(j) && linked(a) && (j === i || a === i);
      // Neighbours join straight down the spine. Later answers bow out.
      const reach = j - a === 1 ? 0 : Math.min(small ? 13 : 17, 6 + (j - a) * 1.5) * (r.side === "left" ? -1 : 1);
      const d = reach ? `M${c} ${ys[a]}C${c + reach * 1.6} ${ys[a] + 26} ${c + reach * 1.6} ${ys[j] - 26} ${c} ${ys[j]}` : `M${c} ${ys[a]}V${ys[j]}`;
      links += on || reach ? "" : path(d, "#b9ac86", 1.6);
      if (on) body += path(d, copper, 2.6, 'pointer-events="none"');
    });
    rows.forEach((r, j) => {
      const on = j === i, near = linked(j), y0 = ys[j], sign = r.side === "right" ? 1 : -1;
      const x = c + sign * off, anchor = sign > 0 ? "start" : "end", room = c - off - 6;
      let mark = rect(6, y0 - (small ? 26 : 19), w - 12, step - 4, on ? "#efe2b8" : "transparent", "none", 6);
      if (r.how === "peace") {
        mark += `<path d="M${c} ${y0 - bead - 1}l${bead + 1} ${bead + 1}-${bead + 1} ${bead + 1}-${bead + 1} -${bead + 1}Z" fill="${teal}"/>` +
          mid(c, y0 + 4, r.chapter, small ? 9 : 10.5, light, 40, true) +
          text(c - off, y0 + 4, small ? "Peace" : r.killer + " make peace", 13, pine, room, "end", true) +
          text(c + off, y0 + 4, r.price, small ? 12 : 13, teal, room, "start");
        body += hit("feud", rows, j, mark, on);
        return;
      }
      const verb = /\band\b|sons|burners|band/.test(r.killer) ? " kill " : " kills ";
      if (small) mark += line(x, y0 - 13, r.killer + verb.trimEnd(), 11.5, teal, anchor) + line(x, y0 + 2, r.slain, 12.5, pine, anchor, true);
      else {
        // Names run outwards from the spine on both sides.
        const gap = 13 * .55, a = r.killer + verb, names = `<tspan fill="${teal}">${kit.esc(a)}</tspan><tspan font-weight="700">${kit.esc(r.slain)}</tspan>`;
        mark += `<text x="${x}" y="${y0 - 2}" font-family="system-ui,sans-serif" font-size="13" fill="${pine}" text-anchor="${anchor}"${
          (a.length + r.slain.length) * gap > room ? ` textLength="${room}" lengthAdjust="spacingAndGlyphs"` : ""}>${names}</text>`;
      }
      const by = y0 + (small ? 9 : 5), tone = near ? (on ? pine : copper) : silver;
      let end = x;
      if (r.silver) {
        const length = Math.max(3, r.silver * per);
        const bx = sign > 0 ? x : x - length;
        mark += r.how === "refused" ? rect(bx, by, length, bar, "#f7e3d6", copper, 2) : rect(bx, by, length, bar, tone, "none", 2);
        for (let n = 100; n < r.silver; n += 100) mark += path(`M${x + sign * n * per} ${by}v${bar}`, r.how === "refused" ? copper : light, 1);
        if (r.how === "refused") mark += path(`M${bx + 4} ${by + bar + 3}L${bx + length - 4} ${by - 3}`, copper, 1.6);
        end = x + sign * length;
      } else {
        const gx = x + sign * 5, gy = by + bar / 2;
        mark += { none: path(`M${gx - 4} ${gy - 4}l8 8m0 -8l-8 8`, copper, 2),
          offset: path(`M${gx - 5} ${gy - 2.5}h10m-10 5h10`, teal, 2),
          sum: `<circle cx="${gx}" cy="${gy}" r="4.6" fill="none" stroke="${teal}" stroke-width="1.8"/>` }[r.how];
        end = gx + sign * 5;
      }
      // A long bar has no room beside it, so its price goes underneath.
      const size = small ? 11 : 12, fits = Math.abs(end - x) + 6 + r.price.length * size * .55 <= room;
      mark += fits ? text(end + sign * 6, by + bar - .5, r.price, size, r.how === "refused" || r.how === "none" ? copper : teal, 400, anchor)
        : line(x, by + bar + 11, r.price, size, r.how === "refused" ? copper : teal, anchor);
      if (r.aside) mark += line(c - sign * off, y0 + 4, r.aside, small ? 11.5 : 13.5, near ? copper : "#7b6a3c", sign > 0 ? "end" : "start", false, true);
      mark += dot(c, y0, bead + 2, light) + dot(c, y0, bead, on ? pine : near ? copper : "#eadfbb", on || near ? "none" : "#b9ac86") +
        mid(c, y0 + 4, r.chapter, small ? 10 : 11.5, on || near ? light : pine, 40, true);
      body += hit("feud", rows, j, mark, on);
    });

    // One glyph each for the settlements that have no length.
    let key = "", kx = small ? 14 : 20, ky = y + 22;
    const step2 = per * 100;
    for (const [glyph, label, width] of [
      [(x, k) => rect(x, k - 8, step2, bar, silver, "none", 2), "100 ounces", step2 + 6],
      [(x, k) => `<circle cx="${x + 5}" cy="${k - 4}" r="4.6" fill="none" stroke="${teal}" stroke-width="1.8"/>`, "paid, sum not given", 16],
      [(x, k) => path(`M${x} ${k - 6.5}h10m-10 5h10`, teal, 2), "set against another", 16],
      [(x, k) => path(`M${x + 1} ${k - 8}l8 8m0 -8l-8 8`, copper, 2), "no price", 16]]) {
      const need = width + label.length * 6.1 + 22;
      if (kx + need > w) { kx = small ? 14 : 20; ky += 20; }
      key += glyph(kx, ky) + text(kx + width, ky, label, 12, pine, 170);
      kx += need;
    }
    return { h: ky + 12, tall: true, ink: `<g pointer-events="none">${links}</g>` + heads + body + key,
      legend: small ? "Numbers on the spine are chapters" : "Numbers on the spine are chapters · a link joins a killing to the one it answers" };
  }

  const fill = (d, color) => `<path d="${d}" fill="${color}"/>`;

  // ---- Who is left -------------------------------------------------------
  const days = Array.from({ length: 18 }, (_, i) => String(i + 1)).flatMap(d => ["14", "18"].includes(d) ? [d, d + "n"] : [d]);
  const place = (locator, volumes) => {
    const [book, section] = locator.split(".");
    return { at: "Book " + book + " · " + section, refs: [volumes[book]] };
  };
  const dayName = day => !day ? "Outlives the war" : day.endsWith("n") ? "Night of day " + day.slice(0, -1) : "Day " + day;
  const warRows = ({ hosts, volumes }) => hosts.flatMap(([host, , rows], h) => rows.map(([name, day, by, locator, detail]) => {
    const { at, refs } = place(locator, volumes);
    return { meta: dayName(day) + " · " + at, label: name, form: day ? "killed by " + by : host, detail, refs, h, day, by };
  }));

  function war(kit, { rows, i, w, small, aid }) {
    const { path, rect, dot, text, mid, hit, ink: { pine, teal, copper, rule, light } } = kit;
    const { hosts, command, late } = aid.war, chosen = rows[i], n = days.length;
    const left = small ? 112 : 150, slot = (w - left - (small ? 82 : 112)) / n, step = small ? 23 : 19;
    const start = day => left + days.indexOf(day) * slot;
    // Deaths on one day keep the order in which the book tells them.
    const ends = rows.map(r => {
      if (!r.day) return left + n * slot;
      const same = rows.filter(o => o.h === r.h && o.day === r.day);
      return start(r.day) + slot * (same.indexOf(r) + 1) / (same.length + 1);
    });
    const size = small ? 11 : 12;
    const moon = (x, y) => fill(`M${x + 2} ${y - 8}a4 4 0 1 0 0 8a5.4 5.4 0 0 1 0 -8Z`, pine);
    let y = 30, ground = "", body = "";
    hosts.forEach(([title, divisions], h) => {
      const own = rows.flatMap((r, j) => r.h === h ? [j] : []), top = y;
      ground += text(small ? 10 : 14, y + 14, title, small ? 15 : 18, pine, w - 24, "start", true, true);
      y += small ? 30 : 34;
      // The army shrinks by whole divisions, each drawn at one height.
      const unit = small ? 2.6 : 3.2, base = y + 11 * unit;
      divisions.forEach(([day, count], k) => {
        const x = start(day), to = divisions[k + 1] ? start(divisions[k + 1][0]) : left + n * slot;
        ground += rect(x, base - count * unit, to - x - 1, count * unit, "#d9dfd2", "none", 0) +
          text(x + 3, base - count * unit - 3, count, small ? 10 : 11, teal, 40, "start", true);
      });
      ground += text(left - 8, base - 2, "divisions", small ? 10.5 : 12, teal, left - 10, "end");
      y = base + 18;
      const foot = y + 6 + own.length * step;
      days.forEach((day, d) => {
        const x = left + d * slot;
        if (day.endsWith("n")) ground += rect(x, base + 1, slot, foot - base, "#dfe3e6", "none", 0);
        else ground += path(`M${x} ${base + 1}V${foot}`, rule, .7);
        if (day.endsWith("n")) ground += moon(x + slot / 2, y - 3);
        else if (!small || ["1", "5", "10", "13", "17"].includes(day)) ground += mid(x + slot / 2, y - 3, day, small ? 9 : 10, pine, 40);
      });
      y += 6;
      own.forEach((j, k) => {
        const r = rows[j], cy = y + k * step + step / 2, on = j === i;
        const victim = chosen.by && r.by === chosen.by, slain = r.by === chosen.label, killer = r.label === chosen.by;
        const near = !on && (slain || killer || victim);
        const tone = on ? pine : slain || killer ? copper : victim ? "#c98a6d" : r.day ? "#a9b5ac" : "#7fa19a";
        let mark = rect(4, cy - step / 2 + .5, w - 8, step - 1, on ? "#efe2b8" : "transparent", "none", 4);
        mark += text(left - 8, cy + 4, r.label, small && r.label.length > 15 ? 10 : size, on ? pine : near ? copper : pine, (left - 10) * 1.3, "end", on || killer);
        const from = late[r.label] ? start(late[r.label]) : left;
        if (from > left) mark += path(`M${left} ${cy}H${from}`, tone, 1, 'stroke-dasharray="1 4"');
        mark += path(`M${from} ${cy}H${ends[j]}`, tone, on ? 2.6 : 1.7);
        for (const [name, a, b] of command) if (name === r.label && h === 0) {
          const x = start(a);
          mark += rect(x, cy - 4, Math.min(start(b) + slot, Math.max(ends[j], x + 6)) - x, 8, on ? pine : near ? copper : "#5f7f78", "none", 2);
        }
        if (r.day) mark += path(`M${ends[j] - 3.5} ${cy - 3.5}l7 7m0 -7l-7 7`, on ? pine : near ? copper : "#8c4a35", 1.8) +
          text(ends[j] + 8, cy + 4, r.by, small ? 10.5 : 11.5, on || near ? copper : teal, 150, "start", on);
        else mark += fill(`M${ends[j]} ${cy - 4}l7 4-7 4Z`, tone) + text(ends[j] + 11, cy + 4, "lives", small ? 10.5 : 11.5, teal, 60);
        body += hit("war", rows, j, mark, on);
      });
      y = foot + 24;
    });
    const item = (x, k, draw, label) => draw(x, k) + text(x + 30, k, label, small ? 11 : 12, pine, 260);
    const keys = [[(x, k) => rect(x, k - 8, 24, 8, "#5f7f78", "none", 2), "in command"],
      [(x, k) => path(`M${x + 8} ${k - 8}l7 7m0 -7l-7 7`, "#8c4a35", 1.8), "killed, and by whom"],
      [(x, k) => rect(x, k - 10, 24, 12, "#dfe3e6", "none", 0) + moon(x + 12, k), "night fighting"]];
    let x = small ? 12 : 20;
    keys.forEach(([draw, label]) => {
      const need = 30 + label.length * 6.4 + 22;
      if (x + need > w) { x = 12; y += 20; }
      ground += item(x, y, draw, label);
      x += need;
    });
    return { h: y + 14, ink: ground + body, legend: small ? "Days run left to right" : "Days run left to right · every line starts alive" };
  }

  // ---- A royal house ----------------------------------------------------
  const bonds = { field: "begotten by ", before: "son of " };
  const houseRows = ({ people, volumes }) => people.map(([label, parent, bond, mother, begetter, king, fate, locator, detail]) => {
    const { at, refs } = place(locator, volumes);
    return { meta: at + (king ? " · king" : "") + (fate ? " · killed in the war" : ""), label,
      form: [mother && "mother " + mother, begetter && bonds[bond] + begetter].filter(Boolean).join(" · "), detail, refs, parent, bond, mother, begetter, king, fate };
  });
  const crown = (x, y, color) => fill(`M${x - 6.5} ${y + 5}l-1.5 -10 4.5 3.5 3.5 -6 3.5 6 4.5 -3.5 -1.5 10Z`, color);

  function house(kit, { rows, i, w, small }) {
    const { path, rect, dot, text, hit, ink: { pine, teal, copper, rule, light } } = kit;
    const at = name => rows.findIndex(r => r.label === name);
    const line = j => { const up = []; for (let k = j; k >= 0; k = at(rows[k].parent)) up.push(k); return up; };
    const depth = rows.map((_, j) => line(j).length - 1);
    const heir = new Set(line(depth.indexOf(Math.max(...depth)))), chosen = new Set(line(i));
    const x0 = small ? 18 : 26, indent = small ? 23 : 50, step = small ? 35 : 25, top = 34;
    const xs = depth.map(d => x0 + d * indent), ys = rows.map((_, j) => top + j * step + step / 2);
    let branches = "", bright = "", body = "";
    rows.forEach((r, j) => {
      const p = at(r.parent);
      if (p < 0) return;
      const d = `M${xs[p]} ${ys[p] + 9}V${ys[j]}H${xs[j] - 10}`, dash = r.bond === "before" ? 'stroke-dasharray="3 4"' : "";
      if (chosen.has(j)) bright += path(d, copper, 2.4, dash);
      else if (heir.has(j)) bright = path(d, pine, 2.4, dash) + bright;
      else branches += path(d, "#b9ac86", 1.3, dash);
    });
    rows.forEach((r, j) => {
      const on = j === i, x = xs[j], y = ys[j], tone = on || chosen.has(j) ? copper : r.king ? "#a87f1f" : teal;
      let mark = rect(x - 12, y - step / 2 + 1, w - x + 6, step - 2, on ? "#efe2b8" : "transparent", "none", 5);
      mark += dot(x, y, 9.5, on ? "#efe2b8" : light, "none");
      mark += r.king ? crown(x, y + 1, tone) : r.fate ? path(`M${x - 4.5} ${y - 4.5}l9 9m0 -9l-9 9`, "#8c4a35", 2) : dot(x, y, 4.2, tone, "none");
      const main = r.fate && !r.king ? "#6b4a3f" : pine, tx = x + 14, size = small ? 12.5 : 13.5;
      const ly = small && (r.mother || r.begetter) ? y - 2 : y + 4.5;
      mark += text(tx, ly, r.label, size, main, w - tx, "start", true);
      const sub = r.mother ? "by " + r.mother : "", sx = small ? tx : tx + r.label.length * size * .66 + 14, sy = small ? y + 12 : ly;
      if (sub) mark += text(sx, sy, sub, small ? 10.5 : 12, teal, 220);
      if (r.begetter) {
        const gx = sx + (sub ? sub.length * (small ? 5.9 : 6.6) + 14 : 4);
        mark += fill(`M${gx} ${sy - 9}l4.5 5-4.5 5-4.5 -5Z`, copper) + text(gx + 9, sy, r.begetter, small ? 10.5 : 12, copper, 150, "start", true);
      }
      body += hit("house", rows, j, mark, on);
    });
    let y = top + rows.length * step + 22, x = small ? 18 : 24, key = "";
    for (const [draw, label] of [[(x, k) => crown(x, k - 3, "#a87f1f"), "king"], [(x, k) => path(`M${x - 4.5} ${k - 8.5}l9 9m0 -9l-9 9`, "#8c4a35", 2), "killed in the war"],
      [(x, k) => fill(`M${x} ${k - 9}l4.5 5-4.5 5-4.5 -5Z`, copper), "begotten by someone else"],
      [(x, k) => path(`M${x - 8} ${k - 4}h18`, "#8f8360", 1.6, 'stroke-dasharray="3 4"'), "born before the marriage"],
      [(x, k) => path(`M${x - 8} ${k - 4}h18`, pine, 2.4), "the line that survives"]]) {
      const need = 16 + label.length * 6.2 + 26;
      if (x + need > w) { x = small ? 18 : 24; y += 20; }
      key += draw(x, y) + text(x + 16, y, label, small ? 11 : 12, pine, 250);
      x += need;
    }
    return { h: y + 14, ink: branches + bright + body + key, legend: "Each step to the right is a generation" };
  }

  // Where a reader can go next from an entry, as its row and a caption.
  const links = {
    power(rows, row) {
      const seat = rows.filter(r => r.seat === row.seat), k = seat.indexOf(row), found = [];
      if (seat[k - 1]) found.push([rows.indexOf(seat[k - 1]), "Before · " + seat[k - 1].label]);
      if (seat[k + 1]) found.push([rows.indexOf(seat[k + 1]), "Next · " + seat[k + 1].label]);
      rows.forEach((r, j) => { if (r !== row && r.label === row.label && r.seat !== row.seat) found.push([j, "Also · " + r.meta]); });
      return found;
    },
    lives(rows, row, { news }) {
      const find = label => rows.findIndex(r => r.label === label), found = [];
      for (const [a, b, means] of news) {
        if (a === row.label) found.push([find(b), "Carried by " + means + " · " + b]);
        if (b === row.label) found.push([find(a), "News of · " + a]);
      }
      const next = new Map();
      for (const name of row.people) {
        const j = rows.findIndex((r, k) => k > rows.indexOf(row) && r.people.includes(name));
        if (j > 0) next.set(j, [...next.get(j) || [], name]);
      }
      return [...found, ...[...next].map(([j, names]) => [j, names.join(", ") + " next · " + rows[j].label])];
    },
    feud: (rows, row) => rows.flatMap((r, j) => r.slain === row.answers ? [[j, "Answers · " + r.label]]
      : r.answers === row.slain ? [[j, "Answered by · " + r.label]] : []),
    war: (rows, row) => rows.flatMap((r, j) => r.label === row.by ? [[j, "Killed by · " + r.label]]
      : r.by === row.label ? [[j, "Kills · " + r.label]] : []),
    house: (rows, row) => rows.flatMap((r, j) => r.label === row.parent ? [[j, (row.bond === "before" ? "Household of · " : "Parent · ") + r.label]]
      : r.label === row.begetter ? [[j, "Begotten by · " + r.label]]
      : r.begetter === row.label ? [[j, "Begets · " + r.label]]
      : r.parent === row.label && r.bond !== "before" ? [[j, "Child · " + r.label]] : []),
  };
  const hints = {
    power: "Select a bar to see how the post changed hands.",
    lives: "Select a scene to follow the people in it.",
    feud: "Select a killing to see what it answers and what it costs.",
    war: "Select a fighter to see who killed them and whom they killed.",
    house: "Select a name to follow its descent.",
  };

  const source = { rows: { power: powerRows, lives: livesRows, feud: feudRows, war: warRows, house: houseRows },
    draw: { power, lives, feud, war, house },
    links, hints, tall: new Set(["lives", "feud", "war", "house"]) };
  if (typeof _MR !== "undefined") _MR.sourceFigure = source;
  if (typeof module !== "undefined" && module.exports) module.exports = source;
})();
