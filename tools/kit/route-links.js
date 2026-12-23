// Draws the lines of a family tree square, in the gutters between its rows.
//
// A line leaves a card by its foot or its head, runs along one lane of the gutter
// and goes on to the next row, through a gap kept for it where it must pass one.
// Lanes and ports keep a fixed distance, so no line can lie on another and none
// can touch a card. Within a gutter the lanes are put in the order that crosses
// least.
const PORT = 13, LANE = 13, NEAR = 9;

const span = (net) => [Math.min(...net.pins.map((p) => p.x)), Math.max(...net.pins.map((p) => p.x))];
const isStraight = (net) => net.pins.length === 2 && net.pins[0].side !== net.pins[1].side && Math.abs(net.pins[0].x - net.pins[1].x) < 0.5;

// Crossings when a's lane lies above b's: what a sends down cuts b's lane, and
// what comes down to b cuts a's.
function over(a, b) {
  const [a0, a1] = span(a), [b0, b1] = span(b);
  let n = 0;
  for (const p of a.pins) if (p.side === "head" && p.x > b0 && p.x < b1) n++;
  for (const p of b.pins) if (p.side === "foot" && p.x > a0 && p.x < a1) n++;
  return n;
}
// Two uprights in one place, unless the one from above stops short of the other.
function clash(a, b) {
  let n = 0;
  for (const p of a.pins) if (p.side === "head") for (const q of b.pins) if (q.side === "foot" && Math.abs(p.x - q.x) < NEAR) n++;
  return n;
}

// The order of lanes in one gutter: put each net where it costs least, until
// nothing improves. Costs are pairwise, so this is quick and gives the same
// answer every time.
function orderLanes(nets) {
  const cost = nets.map((a) => nets.map((b) => (a === b ? 0 : over(a, b) + clash(a, b) * 40)));
  let order = nets.map((_, i) => i).sort((i, j) => cost[i][j] - cost[j][i] || span(nets[i])[0] - span(nets[j])[0]);
  const total = (list) => list.reduce((sum, a, i) => sum + list.slice(i + 1).reduce((s, b) => s + cost[a][b], 0), 0);
  let best = total(order);
  for (let moved = true; moved; ) {
    moved = false;
    for (const k of nets.keys()) {
      const rest = order.filter((i) => i !== k);
      for (let at = 0; at <= rest.length; at++) {
        const next = rest.toSpliced(at, 0, k), t = total(next);
        if (t < best) { best = t; order = next; moved = true; }
      }
    }
  }
  // Nets that do not overlap may share a lane.
  const lane = new Map();
  for (const i of order) {
    const [a0, a1] = span(nets[i]);
    let k = 0;
    for (const [j, at] of lane) {
      const [b0, b1] = span(nets[j]);
      if (a0 < b1 + 16 && b0 < a1 + 16) k = Math.max(k, at + 1);
    }
    lane.set(i, k);
  }
  return { lanes: nets.map((_, i) => lane.get(i)), count: lane.size ? Math.max(...lane.values()) + 1 : 0, crossings: best % 40, clashes: Math.floor(best / 40) };
}

// Gives every pin its x. A pin on a card may slide along the edge, but keeps its
// order and its distance from the next. A line that can run straight does.
function setPorts(nets) {
  const sides = Map.groupBy(nets.flatMap((n) => n.pins.map((p) => ({ net: n, p }))).filter(({ p }) => p.card), ({ p }) => p.card.id + "|" + p.side);
  const far = (net, p) => {
    const others = net.pins.filter((q) => q !== p);
    return others.reduce((s, q) => s + q.x, 0) / others.length;
  };
  const place = (list) => {
    const { card } = list[0].p, half = card.w / 2 - 12, step = Math.min(PORT, list.length > 1 ? (half * 2) / (list.length - 1) : PORT);
    list.sort((a, b) => far(a.net, a.p) - far(b.net, b.p) || (a.net.id < b.net.id ? -1 : 1));
    // Where each would like to be: over its other end if the card reaches that far.
    const want = list.map(({ net, p }) => {
      const t = far(net, p), two = net.pins.length === 2 && net.pins[0].side !== net.pins[1].side;
      return two && Math.abs(t - card.x) <= half ? t : card.x + (list.length > 1 ? Math.sign(t - card.x) * Math.min(half, step) * 0.5 : 0);
    });
    let x = want.map((t, i) => Math.min(card.x + half - (list.length - 1 - i) * step, Math.max(card.x - half + i * step, t)));
    for (let i = 1; i < x.length; i++) x[i] = Math.max(x[i], x[i - 1] + step);
    for (let i = x.length - 1, max = card.x + half; i >= 0; i--) { x[i] = Math.min(x[i], max); max = x[i] - step; }
    list.forEach(({ p }, i) => { p.x = Math.round(x[i] * 10) / 10; });
  };
  const lists = [...sides.values()];
  for (let round = 0; round < 6; round++) for (const list of round % 2 ? lists : lists.toReversed()) place(list);
  // Straighten a pair whose cards overlap: both ends take the same x.
  const ends = new Map(lists.flatMap((list) => list.map(({ p }) => [p, list])));
  const room = (p, x) => !p.card ? Math.abs(x - p.x) < 0.5
    : Math.abs(x - p.card.x) <= p.card.w / 2 - 9 && ends.get(p).every((o) => o.p === p || Math.abs(o.p.x - x) >= PORT - 2 && (o.p.x < p.x) === (o.p.x < x));
  for (const net of nets) {
    if (net.pins.length !== 2 || net.pins[0].side === net.pins[1].side || isStraight(net)) continue;
    const [p, q] = net.pins;
    for (const x of [q.x, p.x, ...(p.card && q.card ? [(Math.max(p.card.x - p.card.w / 2, q.card.x - q.card.w / 2) + Math.min(p.card.x + p.card.w / 2, q.card.x + q.card.w / 2)) / 2] : [])]) {
      if (room(p, x) && room(q, x)) { p.x = q.x = Math.round(x * 10) / 10; break; }
    }
  }
  // Part two uprights of different nets that would stand in one place.
  for (let round = 0; round < 8; round++) {
    let moved = false;
    for (const a of nets) for (const b of nets) {
      if (a === b) continue;
      for (const p of a.pins) for (const q of b.pins) {
        if (p.side !== "foot" || q.side !== "head" || Math.abs(p.x - q.x) >= NEAR) continue;
        for (const [r, o, own] of [[q, p, b], [p, q, a]]) {
          if (!r.card || isStraight(own)) continue;
          const to = [o.x + PORT, o.x - PORT, o.x + PORT * 2, o.x - PORT * 2].find((x) => room(r, x) && nets.every((n) => n === own || n.pins.every((s) => s.side === r.side || Math.abs(s.x - x) >= NEAR)));
          if (to !== undefined) { r.x = Math.round(to * 10) / 10; moved = true; break; }
        }
      }
    }
    if (!moved) break;
  }
}

// nets: [{ id, pins: [{ side: "foot" | "head", x, card? }] }]. A foot pin comes
// down from the row above, a head pin goes to the row below. A pin with a card
// { id, x, w } may slide along it. Returns, for the gutter, how many lanes it
// needs, and for each net its lane, or null for a line that runs straight.
function routeGutter(nets) {
  setPorts(nets);
  const bent = nets.filter((n) => !isStraight(n)), found = orderLanes(bent);
  nets.forEach((n) => { n.lane = null; });
  bent.forEach((n, i) => { n.lane = found.lanes[i]; });
  let crossings = found.crossings;
  for (const s of nets) if (s.lane === null) for (const n of bent) {
    const [a, b] = span(n);
    if (s.pins[0].x > a && s.pins[0].x < b) crossings++;
  }
  return { lanes: found.count, crossings, clashes: found.clashes };
}

// What is wrong with a finished set of lines. lines: [{ key, name, own: [ids],
// pts }], boxes: [{ id, name, x, y, w, h }]. Lines with one key are one figure,
// such as a couple and their children, and may share a stem.
function auditLinks(lines, boxes = []) {
  const out = { crossings: [], overlaps: [], pierced: [] };
  const segs = lines.flatMap((l) => l.pts.slice(1).map((p, i) => ({ l, a: l.pts[i], b: p })));
  const flat = (s) => Math.abs(s.a[1] - s.b[1]) < 0.5;
  const range = (s, k) => [Math.min(s.a[k], s.b[k]), Math.max(s.a[k], s.b[k])];
  segs.forEach((s, i) => {
    for (const t of segs.slice(i + 1)) {
      if (s.l.key === t.l.key) continue;
      const says = `${s.l.name} and ${t.l.name}`;
      if (flat(s) === flat(t)) {
        const k = flat(s) ? 0 : 1, [a0, a1] = range(s, k), [b0, b1] = range(t, k);
        if (Math.abs(s.a[1 - k] - t.a[1 - k]) < 2.5 && Math.min(a1, b1) - Math.max(a0, b0) > 12) out.overlaps.push(`${says} run together near ${s.a.map(Math.round)}`);
      } else {
        const [h, v] = flat(s) ? [s, t] : [t, s], [x0, x1] = range(h, 0), [y0, y1] = range(v, 1);
        if (v.a[0] > x0 + 0.5 && v.a[0] < x1 - 0.5 && h.a[1] > y0 + 0.5 && h.a[1] < y1 - 0.5) out.crossings.push(`${says} at ${Math.round(v.a[0])},${Math.round(h.a[1])}`);
      }
    }
    const [x0, x1] = range(s, 0), [y0, y1] = range(s, 1);
    for (const b of boxes) {
      if (!s.l.own.includes(b.id) && x1 > b.x - 2 && x0 < b.x + b.w + 2 && y1 > b.y - 2 && y0 < b.y + b.h + 2) out.pierced.push(`${s.l.name} runs through ${b.name}`);
    }
  });
  for (const k of Object.keys(out)) out[k] = [...new Set(out[k])];
  return out;
}

module.exports = { routeGutter, orderLanes, auditLinks, PORT, LANE };
