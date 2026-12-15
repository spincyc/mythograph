function drawBibleMap(box, terrain, { esc, icon, onVisits, onPlace, onFit }) {
  // Keep the earth mounted when moving between verses. The camera and label
  // placement work in screen pixels, independent of the text's reading order.
  const project = ([lon, lat]) => [lon * 0.834, -lat];
  const point = (p) => project(p.at);
  const path = (lines, close = "") => lines.map((line) => "M" + line.join(" ") + close).join("");
  const [west, south, east, north] = terrain.bounds;
  const land = path(terrain.land, "Z");
  const shape = (kind, d) => `<path class="${kind}" vector-effect="non-scaling-stroke" d="${d}"/>`;
  box.innerHTML = `<svg role="group" aria-label="Map of proposed sites. The itinerary also lists each visit.">
    <defs>
      <clipPath id="coast"><path d="${land}"/></clipPath>
    </defs>

    <g class="earth">
      <rect class="ocean" x="${west}" y="${south}" width="${east - west}" height="${north - south}"/>
      ${shape("shore", land)}
      <g clip-path="url(#coast)"><image href="${bibleRelief}" x="${west}" y="${-north}" width="${east - west}" height="${north - south}" transform="scale(1 -1)" preserveAspectRatio="none"/></g>
      ${shape("coast", land)}${shape("lakes", path(terrain.lakes, "Z"))}${shape("rivers", path(terrain.rivers))}
    </g><g class="gridlines"></g><g class="marks"></g>
    </svg>
    <div class="tools"><button title="Zoom out" aria-label="Zoom out" data-zoom=".625">${icon("minus")}</button>
    <button data-zoom="0" title="Fit journey">Fit</button>
    <button title="Zoom in" aria-label="Zoom in" data-zoom="1.6">${icon("plus")}</button></div>`;
  const svg = box.querySelector("svg"),
    earth = svg.querySelector(".earth"),
    marks = svg.querySelector(".marks");
  let w,
    h,
    left,
    top,
    right,
    bottom,
    center,
    x,
    y,
    scale,
    view,
    clusters,
    manual = false;
  const ctx = document.createElement("canvas").getContext("2d");
  const stamp = (s) => s && s.site;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  function measure() {
    w = box.clientWidth;
    h = box.clientHeight;
    const rail = box.parentNode.querySelector("#itinerary");
    const phone = w <= 760;
    left = rail && rail.offsetWidth && !phone ? rail.offsetWidth + 27 : 12;
    top = phone ? 67 : 22;
    right = w - 12;
    const dock = box.parentNode.querySelector("#tripDock");
    bottom = h - (dock ? dock.offsetHeight + 28 : 55);
    center = [(left + right) / 2, (top + bottom) / 2];
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  }
  function visibleStop(i) {
    return !view.section || (i >= view.section.from && i < view.section.to);
  }
  function fit() {
    let sites = view.stops
      .filter((s, i) => visibleStop(i))
      .map(stamp)
      .filter(Boolean);
    if (!sites.length && !view.stops.length) sites = view.places.filter((p) => p.at);
    const focus = view.focus;
    if (focus?.at && view.follow) {
      sites = [focus];
      // A moving local window keeps a dense last mile legible on long routes.
      for (const adj of [view.index - 1, view.index + 1]) {
        const near = view.stops[adj];
        if (!visibleStop(adj) || !near?.site || view.stops[Math.max(adj, view.index)].gap) continue;
        if (Math.hypot(...point(near.site).map((v, i) => v - point(focus)[i])) < 4) sites.push(near.site);
      }
    } else if (focus?.at) sites.push(focus);
    const points = sites.map(point);
    if (!points.length) points.push(project([28, 27]), project([46, 39]));
    const xs = points.map((p) => p[0]),
      ys = points.map((p) => p[1]);
    const a = Math.min(...xs),
      b = Math.min(...ys),
      c = Math.max(...xs),
      d = Math.max(...ys);
    const min = view.follow ? 0.55 : 0.7;
    scale = Math.max(
      1,
      Math.min(((right - left) * 0.78) / Math.max(min, c - a), ((bottom - top) * 0.76) / Math.max(min, d - b)),
    );
    x = (a + c) / 2;
    y = (b + d) / 2;
    manual = false;
  }
  function redraw(motion = false) {
    if (!view || !w || !h) return;
    const ox = center[0] - x * scale,
      oy = center[1] - y * scale;
    const pos = (p) => [ox + p.at[0] * 0.834 * scale, oy - p.at[1] * scale];
    earth.setAttribute("transform", `translate(${ox} ${oy}) scale(${scale * 0.834} ${-scale})`);
    const grid =
      [0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 20, 50, 100, 200].find((d) => d * scale >= 120) || 400;
    let rule = "";
    for (let a = ox % (grid * scale * 0.834); a < w; a += grid * scale * 0.834) rule += `M${a} 0V${h}`;
    for (let b = oy % (grid * scale); b < h; b += grid * scale) rule += `M0 ${b}H${w}`;
    svg.querySelector(".gridlines").innerHTML =
      `<path d="${rule}" fill="none" stroke="currentColor" stroke-width=".65" opacity=".12" stroke-dasharray="3 4"/>`;
    let ink = "",
      hot = "",
      cursor = "";
    const stops = view.stops;
    const lanes = new Map();
    const obstacles = [],
      threads = [];
    // Preserve every visit. An outward leg and its return bend on opposite sides.
    for (let i = 1; i < stops.length; i++) {
      const p = stops[i - 1].site,
        q = stops[i].site;
      if (!visibleStop(i - 1) || !visibleStop(i) || !p || !q || stops[i].gap) continue;
      const [a, b] = pos(p),
        [c, d] = pos(q);
      const len = Math.hypot(c - a, d - b);
      if (len < 1) continue;
      const pair = p.at + "→" + q.at;
      const lane = lanes.get(pair) || 0;
      lanes.set(pair, lane + 1);
      const lift = Math.min(58, len * (0.115 + 0.065 * (lane % 3)));
      const mx = (a + c) / 2 + (lift * (d - b)) / len,
        my = (b + d) / 2 - (lift * (c - a)) / len;
      const first = view.section?.from || 0;
      const strong = i === view.index || (view.index === first && i === first + 1);
      const route = `M${a} ${b}Q${mx} ${my} ${c} ${d}`;
      // Prefer labels that leave the path visible. A dense cluster can
      // still use the next free label slot when every option crosses a line.
      const parts = Math.min(100, Math.ceil(len / 13));
      for (let t = 1; t < parts; t++) {
        const v = t / parts,
          u = 1 - v;
        const px = a * u * u + 2 * mx * v * u + c * v * v,
          py = b * u * u + 2 * my * v * u + d * v * v;
        if (px > left && px < right && py > 0 && py < h) threads.push([px, py]);
      }
      const midX = (a + 2 * mx + c) / 4,
        midY = (b + 2 * my + d) / 4;
      const arrow =
        len > 44
          ? `<path class="arrow" transform="translate(${midX} ${midY}) rotate(${(Math.atan2(d - b, c - a) * 180) / Math.PI})" d="M-6 -4.5L5 0L-6 4.5L-3 0Z"/>`
          : "";
      if (arrow) obstacles.push([midX - 6, midY - 6, midX + 6, midY + 6]);
      const segment = `<g data-leg="${i}" class="leg ${strong ? "now" : i < view.index ? "past" : "later"}">
        <path class="halo" d="${route}"/><path class="thread" d="${route}" ${strong || i < view.index ? "" : 'stroke-dasharray="6 4"'}/>${arrow}</g>`;
      if (strong) hot += segment;
      else ink += segment;
      if (motion && i === view.index && len > 28) {
        cursor = `<circle class="traveler" r="6" fill="var(--current)" stroke="#fff6d7" stroke-width="2.5" opacity="0">
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.09;.91;1" begin="indefinite" dur="1s"/>
          <animateMotion begin="indefinite" path="${route}" dur="1s" fill="freeze"/></circle>`;
      }
    }
    const spots = stops.length
      ? stops.map(({ site, label }, i) => ({ site, i, label })).filter((p) => visibleStop(p.i))
      : view.places.map((site) => ({ site, label: site.name }));
    if (!stops.length && view.focus) spots.unshift({ site: view.focus, label: view.focus.name });
    const rank = (p) =>
      p.i === view.index || (!stops.length && p.site === view.focus)
        ? 0
        : p.i === 0 || p.i === stops.length - 1
          ? 1
          : 2;
    clusters = [];
    for (const p of spots.filter((p) => p.site?.at).sort((a, b) => rank(a) - rank(b))) {
      const [a, b] = pos(p.site);
      if (a < -10 || b < -10 || a > w + 10 || b > h + 10) continue;
      let group = clusters.find((g) => Math.hypot(a - g.a, b - g.b) < (stops.length ? 24 : 14));
      if (!group) {
        group = { a, b, first: p, items: [] };
        clusters.push(group);
      }
      if (stops.length || !group.items.some((x) => x.site === p.site)) group.items.push(p);
    }
    const compact = w <= 760;
    const boxes = [
      [0, 0, left - 8, h],
      [w - 153, h - 58, w, h],
      [w - 64, 0, w, 88],
      [0, 0, w, compact ? 54 : 5],
      [left - 10, h - 35, left + 110, h],
      ...obstacles,
    ];
    if (stops.length) boxes.push([left, bottom + 12, w, h]);
    const meets = (a, b, c, d) => boxes.some(([e, f, g, h]) => c > e && a < g && b < h && d > f);
    let labels = "",
      pins = "";
    for (const g of clusters) {
      const r = (g.radius = stops.length || rank(g.first) === 0 ? 11 : g.items.length > 1 ? 9 : 4);
      boxes.push([g.a - r - 2, g.b - r - 2, g.a + r + 2, g.b + r + 2]);
    }
    for (const [id, { a, b, items, first: p, radius: r }] of clusters.entries()) {
      const active = rank(p) === 0,
        multi = items.length > 1;
      const name = stops.length
        ? p.label
        : p.site.key === "Antioch@Act.13.14-2Ti"
          ? "Antioch, Pisidia"
          : p.site.key === "Antioch@Act.6.5-Gal"
            ? "Antioch, Syria"
            : p.site.name;
      const num = stops.length ? p.i + 1 : multi ? items.length : "";
      const title = multi
        ? items.map((e) => `${stops.length ? e.i + 1 + ". " : ""}${e.label}`).join(" · ")
        : name;
      pins += `<g data-cluster="${id}" class="visit${active ? " focus" : ""}${stops.length ? "" : " context"}" transform="translate(${a} ${b})"><title>${esc(title)}</title><circle r="15" fill="transparent"/>
        ${active ? `<circle class="aura" r="${r + 4}"/>` : ""}
        <circle class="bead" r="${r}"/><text class="number" y="3.7">${num}</text>
        ${multi && stops.length ? `<g transform="translate(9 -9)"><circle r="5.6" class="extra"/><path d="M-3 0H3M0 -3V3" stroke="white" stroke-width="1.4"/></g>` : ""}</g>`;
      const size = active ? 16 : stops.length ? 14 : 13;
      ctx.font = `bold ${size}px Georgia,serif`;
      const length = Math.ceil(ctx.measureText(name).width) + 3;
      const offset = r + 8;
      const centered = clamp(a - length / 2, left + 3, right - length - 3);
      const slots = [
        [a + offset, b + 5],
        [a - offset - length, b + 5],
        [centered, b - offset + 1],
        [centered, b + offset + 10],
        [a + offset, b + 24],
        [a - offset - length, b - 15],
      ];
      if (stops.length || active)
        for (const dy of [-38, 48, -60, 70, -82, 92]) {
          slots.push([centered, b + dy], [a + 18, b + dy], [a - 18 - length, b + dy]);
        }
      const valid = slots.filter(
        ([u, v]) =>
          u > left - 5 &&
          u + length < right + 5 &&
          v > size &&
          v < h - 5 &&
          !meets(u - 4, v - size, u + length + 4, v + 6),
      );
      const slot =
        valid.find(
          ([u, v]) => !threads.some(([x, y]) => x > u - 4 && x < u + length + 4 && y > v - size && y < v + 6),
        ) || valid[0];
      if (!slot) continue;
      const [u, v] = slot;
      boxes.push([u - 4, v - size, u + length + 4, v + 6]);
      if (Math.abs(v - b) > 30)
        labels += `<path class="leader" d="M${a} ${b}L${clamp(a, u, u + length)} ${v - 5}"/>`;
      labels += `<text class="label${active ? " focus" : ""}" data-cluster="${id}" x="${u}" y="${v}" font-size="${size}">${esc(name)}</text>`;
    }
    let context = "";
    const regions = [
      [26, 33, "Mediterranean Sea", 14, 85],
      [33.05, 32.15, "Mediterranean Sea", 85, 255],
      [32.8, 34.99, "Cyprus", 70, 275],
      [39.5, 33.1, "Syrian Desert", 18, 85],
      [31.8, 30.1, "Egypt", 12, 60],
      [41, 37.1, "Mesopotamia", 20, 57],
      [34.15, 29.7, "Sinai", 50, 155],
      [35.8, 31.5, "Moab", 120, 500],
      [35.04, 32.9, "Galilee", 120, 500],
      [34.94, 31.52, "Judea", 110, 500],
      [23.6, 36.4, "Aegean Sea", 24, 95],
      [32.7, 38.7, "Asia Minor", 9, 65],
      [37.7, 30, "Arabia", 9, 55],
      [35.49, 31.5, "Dead Sea", 420, 3100],
      [35.57, 32.81, "Sea of Galilee", 640, 4200],
    ];
    for (const [lon, lat, title, min, max] of regions) {
      if (scale < min || scale > max) continue;
      const [a, b] = pos({ at: [lon, lat] }),
        half = title.length * 6;
      if (
        a - half < left ||
        a + half > right ||
        b < top ||
        b > bottom ||
        meets(a - half, b - 12, a + half, b + 5)
      )
        continue;
      boxes.push([a - half, b - 12, a + half, b + 5]);
      context += `<text class="region" x="${a}" y="${b}">${title.toUpperCase()}</text>`;
    }
    const units = (111.2 * Math.cos((y * Math.PI) / 180)) / (0.834 * scale);
    const km = [0.1, 0.2, 0.5, 1, 2, 5, 10, 25, 50, 100, 250, 500, 1000, 2000]
      .filter((n) => n / units <= 72)
      .at(-1);
    if (km && h > 375 && (!stops.length || (w > 1070 && left > 80)))
      context += `<g class="scale" transform="translate(${left + 9} ${h - 13})"><path d="M0 -5V0H${km / units}V-5" fill="none" stroke="currentColor"/><text y="-6">≈ ${km} km</text></g>`;
    marks.innerHTML =
      context +
      ink +
      hot +
      labels +
      pins +
      cursor +
      `<g class="north" transform="translate(${w - 36} ${compact ? 84 : 47})"><text y="-21">N</text><use href="#compass" x="-20" y="-20" width="40" height="40"/></g>`;
    if (cursor) for (const node of marks.querySelectorAll(".traveler>*")) node.beginElement?.();
  }
  function zoom(k, px = center[0], py = center[1]) {
    if (!k) {
      onFit();
      return;
    }
    const next = clamp(scale * k, Math.max(2, (right - left) / 78), Math.max(6000, scale > 6000 ? scale : 0));
    x += (px - center[0]) * (1 / scale - 1 / next);
    y += (py - center[1]) * (1 / scale - 1 / next);
    scale = next;
    manual = true;
    redraw();
  }
  const pointers = new Map();
  let moved = false;
  const gesture = () => {
    const [[a, b], [c, d] = [a, b]] = [...pointers.values()];
    return [(a + c) / 2, (b + d) / 2, Math.hypot(a - c, b - d)];
  };
  svg.onpointerdown = (e) => {
    if (!pointers.size) moved = false;
    if (e.button === 0) pointers.set(e.pointerId, [e.clientX, e.clientY]);
  };
  svg.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return;
    const [a, b, dist] = gesture();
    const [px, py] = pointers.get(e.pointerId);
    if (!moved && Math.hypot(px - e.clientX, py - e.clientY) < 4) return;
    moved = true;
    svg.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    const [cx, cy, span] = gesture(),
      rect = svg.getBoundingClientRect();
    x = clamp(x - (cx - a) / scale, west * 0.834, east * 0.834);
    y = clamp(y - (cy - b) / scale, -north, -south);
    manual = true;
    if (span && dist) zoom(span / dist, cx - rect.left, cy - rect.top);
    else redraw();
  };
  svg.onpointerup = svg.onpointercancel = (e) => pointers.delete(e.pointerId);
  svg.onwheel = (e) => {
    e.preventDefault();
    const rect = svg.getBoundingClientRect();
    zoom(Math.exp(-clamp(e.deltaY, -240, 240) * 0.002), e.clientX - rect.left, e.clientY - rect.top);
  };
  svg.onclick = (e) => {
    if (moved) return;
    const tag = e.target.closest("[data-cluster]");
    if (!tag) return;
    const items = clusters[+tag.dataset.cluster].items;
    if (view.stops.length || items.length > 1) onVisits(items);
    else onPlace(items[0].site);
  };
  box.querySelector(".tools").onclick = (e) => {
    const btn = e.target.closest("[data-zoom]");
    if (btn) zoom(+btn.dataset.zoom);
  };
  const resize = new ResizeObserver(() => {
    if (!box.isConnected || !view) return;
    measure();
    if (!manual) fit();
    redraw();
  });
  resize.observe(box);
  return {
    update(next, reset = false) {
      const moved = view?.stops === next.stops && next.index !== view.index;
      const motion =
        moved && next.index === view.index + 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      view = next;
      measure();
      if (reset || !manual || view.follow) fit();
      else if (moved && view.focus?.at) {
        const [a, b] = point(view.focus);
        if (
          Math.abs(x - a) * scale > (right - left) * 0.45 ||
          Math.abs(y - b) * scale > (bottom - top) * 0.45
        ) {
          x = a;
          y = b;
        }
      }
      redraw(motion);
    },
    destroy() {
      resize.disconnect();
    },
  };
}
