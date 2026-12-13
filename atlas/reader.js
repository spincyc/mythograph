(() => {
  const { worlds, shared } = atlasData,
    map = Cartography,
    trips = Journeys;
  let data,
    cycles = [],
    series = "",
    kind = "all",
    previousName = "";
  const { esc, world } = map;
  const $ = (id) => document.getElementById(id);
  const view = $("viewport"),
    stage = $("surface");
  const cache = new Map(),
    urls = new Map();
  let style = "parchment",
    book = null,
    routes = [],
    current = -1,
    frame = world,
    activeRoute = 0;
  let focused = world;
  let x = 0,
    y = 0,
    scale = 1,
    fitted = 1,
    raf = 0,
    last = "";
  const urlFor = (svg) => URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const plate = () => cache.get(style);
  const option = (value, name) => `<option value="${esc(value)}">${esc(name)}</option>`;
  function display() {
    raf = 0;
    const width = 1400 * scale,
      height = 960 * scale;
    // Keep at least a strip of map on screen, including after a pinch.
    x = clamp(x, Math.min(0, view.clientWidth * 0.22 - width), view.clientWidth * 0.78);
    y = clamp(y, Math.min(0, view.clientHeight * 0.22 - height), view.clientHeight * 0.78);
    Object.assign(stage.style, {
      transform: "translate3d(" + x + "px," + y + "px,0)",
      width: width + "px",
      height: height + "px",
    });
    $("percent").value = Math.round((100 * scale) / fitted) + "%";
    const factor = clamp(Math.round(16 / scale) / 16, 0.12, 1.55);
    const labelScale = clamp(
      Math.round(((data.id === "malazan" ? 0.09 : 0.23) + factor * 0.84) * 12) / 12,
      0.18,
      1,
    );
    const key = [style, factor, labelScale, routes.map((r) => r.name), current, activeRoute].join("|");
    if (last !== key) {
      const p = plate();
      const shown = routes.map((r, i) =>
        current >= 0 && activeRoute === i ? { ...r, stops: r.stops.slice(0, current + 1) } : r,
      );
      const { linework, badges } = trips.overlay(
        data,
        shown,
        p.c,
        factor,
        current,
        activeRoute,
        trips.keys(routes),
      );
      $("overlay").innerHTML =
        "<defs>" + p.symbols + "</defs>" + linework + p.labelsAt(world, labelScale) + badges;
      const names = trips.keys(shown);
      $("overlay")
        .lastElementChild.querySelectorAll("text")
        .forEach((letter, i) => {
          const badge = letter.previousElementSibling;
          badge.dataset.stop = names[i];
          const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
          title.textContent = names[i];
          badge.append(title);
        });
      last = key;
    }
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(display);
  }
  function fit(box = frame) {
    $("callout").hidden = true;
    focused = box;
    const pad = view.clientWidth < 620 ? 10 : 21;
    const w = view.clientWidth - 2 * pad,
      h = view.clientHeight - 2 * pad - 42;
    fitted = Math.min(w / 1400, h / 960);
    scale = Math.min(w / box[2], h / box[3], 32 * fitted);
    x = pad + w / 2 - (box[0] + box[2] / 2) * scale;
    y = pad + h / 2 - (box[1] + box[3] / 2) * scale;
    schedule();
  }
  function zoom(factor, u = view.clientWidth / 2, v = view.clientHeight / 2) {
    $("callout").hidden = true;
    const s = clamp(scale * factor, fitted * 0.65, fitted * 44);
    x = u - ((u - x) * s) / scale;
    y = v - ((v - y) * s) / scale;
    scale = s;
    schedule();
  }
  function setStyle(next) {
    style = next;
    $("base").src = urls.get(style);
    $("base").alt = map.stylesFor(data)[style] + " map · " + data.name;
    for (const button of $("styles").children)
      button.setAttribute("aria-pressed", button.dataset.id === next);
    const stars = data.geography.chart === "stars";
    $("key").querySelector(".keep").textContent = stars || next === "relief" ? "◉" : "♜";
    $("major").textContent = stars ? "Charted system" : "Major stronghold";
    $("minor").textContent = stars ? "Inferred placement" : "Settlement or landmark";
    $("key").classList.toggle("ink", next === "ink");
    renderNotes();
    schedule();
  }
  const header = document.querySelector("header"),
    main = document.querySelector("main");
  function library() {
    $("library").hidden = false;
    header.hidden = main.hidden = true;
    document.title = "The Fantasy Atlas";
    document.querySelector("aside").scrollTop = 0;
  }
  function link(source, index) {
    const url = new URL(source);
    let title = url.pathname.split("/").filter(Boolean).pop() || "";
    try {
      title = decodeURIComponent(title);
    } catch {}
    title = title
      .replace(/\.html?$/, "")
      .replace(/[-_]+/g, " ")
      .trim();
    if (title.length > 74) title = title.slice(0, 70) + "…";
    const host = url.hostname.replace("www.", "");
    return (
      '<a target="_blank" rel="noopener" href="' +
      esc(url.href) +
      '">' +
      (index + 1) +
      ". " +
      esc(host) +
      (title ? "<span>" + esc(title) + "</span>" : "") +
      "</a>"
    );
  }
  function selectWorld(item) {
    data = { ...item, assets: shared };
    for (const url of urls.values()) URL.revokeObjectURL(url);
    cache.clear();
    urls.clear();
    last = "";
    $("styles").replaceChildren();
    $("library").hidden = true;
    header.hidden = main.hidden = false;
    $("realm").textContent = data.name;
    $("stage").classList.toggle("stellar", data.geography.chart === "stars");
    $("stage").classList.toggle("diagram", !!data.geography.panels);
    document.title = data.name + " · The Fantasy Atlas";
    document.querySelector(".series").textContent = data.title;
    $("geoNote").textContent = data.geography.note;
    $("geoLinks").innerHTML = data.geography.sources.map(link).join("");
    for (const [id, label] of Object.entries(map.stylesFor(data))) {
      const p = map.plate(data, id);
      cache.set(id, p);
      urls.set(id, urlFor(map.svg(p.ground, world, p.font, 8400, data.name)));
      const thumb = urlFor(map.svg(p.terrainLayer, data.preview, p.font, 270, data.name));
      urls.set(id + "-sample", thumb);
      const button = document.createElement("button");
      button.dataset.id = id;
      button.innerHTML = `<img alt="" src="${thumb}">${label}`;
      button.onclick = () => setStyle(id);
      $("styles").append(button);
    }
    const areas = Object.keys(data.places.regions);
    $("area").innerHTML =
      option("", "All regions") +
      areas
        .sort()
        .map((name) => option(name, name))
        .join("");
  }
  function selectSeries(value) {
    if (value !== series) previousName = "";
    series = value;
    const item = worlds.find((w) => w.books.some((b) => b.series === value));
    if (item.id !== data?.id || main.hidden) selectWorld(item);
    cycles = item.books.filter((b) => b.series === value);
    $("books").replaceChildren();
    if (item.id === "banished") {
      cycles.forEach((b, i) => {
        const button = document.createElement("button");
        button.innerHTML = "<b>" + ["I", "II", "III", "IV"][i] + "</b>" + esc(b.title);
        button.onclick = () => setBook(book === b ? null : b);
        $("books").append(button);
      });
    } else {
      $("books").innerHTML =
        '<select id="volume" aria-label="Book">' +
        option("", "Choose a volume…") +
        cycles.map((b, i) => option(i, i + 1 + " · " + b.title)).join("") +
        "</select>";
      $("volume").onchange = () => setBook(cycles[$("volume").value] || null);
    }
    book = null;
    routes = [];
    setStyle(style);
    setBook(null);
    document.querySelector("aside").scrollTop = 0;
  }
  function openShelf(title) {
    const books = worlds.filter((w) => w.title === title).flatMap((w) => w.books);
    const seriesList = [...new Set(books.map((b) => b.series))];
    $("saga").innerHTML = seriesList.map((s) => option(s, s)).join("");
    $("sequence").hidden = seriesList.length === 1;
    $("saga").onchange = () => selectSeries($("saga").value);
    selectSeries(seriesList[0]);
  }
  function shelves() {
    const titles = [...new Set(worlds.map((w) => w.title))];
    const count = worlds.flatMap((w) => w.books);
    $("total").textContent =
      count.length + " volumes  ·  " + count.flatMap((b) => b.routes).length.toLocaleString() + " entries";
    titles.forEach((title) => {
      const matches = worlds.filter((w) => w.title === title);
      const item = matches[0],
        books = matches.flatMap((w) => w.books);
      const plate = map.plate({ ...item, assets: shared }, "parchment");
      const img = urlFor(
        map.svg(
          plate.terrainLayer + plate.labelsAt(item.preview, 0.92),
          item.preview,
          plate.font,
          1300,
          item.name,
        ),
      );
      const card = document.createElement("button");
      card.className = "folio";
      card.dataset.category = item.category || "Fantasy";
      card.innerHTML = `<div class="cover"><img alt="" src="${img}"><span class="book-count">${books.length} volumes</span></div>
        <div class="folio-details"><div><strong>${esc(title)}</strong><small>${esc(item.author)}</small></div><span class="go" aria-hidden="true">→</span></div>`;
      card.onclick = () => openShelf(title);
      $("shelves").append(card);
    });
  }
  $("categories").onclick = (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    for (const b of $("categories").children) b.setAttribute("aria-pressed", b === button);
    for (const card of $("shelves").children)
      card.hidden =
        button !== $("categories").firstElementChild && card.dataset.category !== button.textContent;
  };
  $("back").onclick = library;
  $("area").onchange = () => {
    frame = data.places.regions[$("area").value] || world;
    fit();
  };
  function populate(select, omit = "") {
    const list = book.routes.filter(
      (r) =>
        r.name !== omit && (select.id === "other" || kind === "all" || (kind === "groups") === !!r.members),
    );
    const options = (items) =>
      items
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((r) => option(r.name, r.name + (r.stops.length === 1 ? "  ·  1 pin" : "")))
        .join("");
    select.innerHTML =
      '<optgroup label="Individuals">' +
      options(list.filter((r) => !r.members)) +
      '</optgroup><optgroup label="Groups">' +
      options(list.filter((r) => r.members)) +
      "</optgroup>";
  }
  function setBook(next) {
    const name = routes[0]?.name || previousName,
      second = routes[1]?.name;
    kind = "all";
    book = next;
    const lookup = (name) => book.routes.find((r) => r.name === name);
    routes = book ? [lookup(name) || book.routes[0]] : [];
    if ($("volume")) $("volume").value = book ? cycles.indexOf(book) : "";
    if (book && second && lookup(second) && routes[0].name !== second) routes.push(lookup(second));
    for (const [i, button] of [...$("books").children].entries())
      button.setAttribute("aria-pressed", cycles[i] === book);
    $("picker").hidden = $("record").hidden = $("clear").hidden = !book;
    $("warning").hidden = $("key").hidden = !!book;
    $("limits").innerHTML = book ? "<h4>" + esc(book.title) + "</h4><p>" + esc(book.limits) + "</p>" : "";
    if (book) {
      $("types").hidden = !book.routes.some((r) => r.members);
      $("compare").hidden = book.routes.length < 2;
      populate($("person"));
      $("person").value = routes[0].name;
    }
    refresh();
  }
  function refresh() {
    current = -1;
    activeRoute = 0;
    last = "";
    if (routes[0]) previousName = routes[0].name;
    for (const b of $("types").children) b.setAttribute("aria-pressed", b.dataset.kind === kind);
    $("area").value = "";
    $("extra").hidden = routes.length < 2;
    $("compare").textContent = routes.length < 2 ? "+ Compare" : "Remove comparison";
    if (routes[1]) {
      populate($("other"), routes[0].name);
      $("other").value = routes[1].name;
    }
    renderNotes();
    progress();
    const follow = routes.length ? cycles.filter((b) => b.routes.some((r) => r.name === routes[0].name)) : [];
    $("follow").hidden = follow.length < 2;
    $("follow").innerHTML =
      follow.length < 2
        ? ""
        : `<details><summary>Follow ${esc(routes[0].name)} across books</summary>` +
          follow
            .map(
              (b) =>
                `<button data-index="${cycles.indexOf(b)}" aria-pressed="${b === book}">${esc(b.title)}</button>`,
            )
            .join("") +
          "</details>";
    frame = trips.bounds(data, routes);
    fit();
  }
  $("follow").onclick = (e) => {
    if (e.target.dataset.index === undefined) return;
    setBook(cycles[Number(e.target.dataset.index)]);
    $("follow").querySelector("details").open = true;
  };
  function renderNotes() {
    const names = trips.keys(routes);
    const css = (i) => `style="--route:${trips.color(i, plate().c)}"`;
    $("legend").innerHTML = routes
      .map((r, i) => `<span class="legend-item" ${css(i)}>${esc(r.name)}</span>`)
      .join("");
    $("record").innerHTML = routes
      .map((r, i) => {
        const stops = r.stops
          .map((s, j) => {
            const approx = trips.estimated(data, s);
            return `<button data-route="${i}" data-index="${j}" class="${activeRoute === i && current === j ? "selected" : ""}">
          <b class="${approx ? "approx" : ""}">${trips.letter(names.indexOf(s))}</b>${esc(s)}${approx ? "<small>est.</small>" : ""}</button>`;
          })
          .join("");
        const refs = r.refs.map((idx) => link(book.sources[idx], idx)).join("");
        return `<article class="entry" ${css(i)}>
        <h3><span class="line"></span>${esc(r.name)}</h3>
        ${r.members?.length ? "<p class='members'>" + r.members.map((n) => (book.routes.some((t) => t.name === n) ? '<button data-member="' + esc(n) + '">' + esc(n) + "</button>" : esc(n))).join(", ") + "</p>" : ""}
        ${r.time ? `<p class="time-note">${esc(r.time)}</p>` : ""}
        <p>${esc(r.note)}</p>
        <p>${r.stops.length > 1 ? "Estimated path · " + r.stops.length + " stops" : "One documented location"}</p>
        <div class="stops">${stops}</div>
        <details><summary>Sources &amp; coverage</summary><p>${esc(book.limits)}</p>${refs}</details>
      </article>`;
      })
      .join("");
  }
  function progress() {
    const route = routes[activeRoute];
    $("progress").hidden = !route || route.stops.length < 2;
    if (!route) return;
    $("step").max = route.stops.length;
    $("step").value = current < 0 ? route.stops.length : current + 1;
    $("currentStop").textContent =
      current < 0 ? "Journey progress" : "Stop " + (current + 1) + " of " + route.stops.length;
    $("place").textContent = current < 0 ? "All " + route.stops.length + " stops" : route.stops[current];
    $("record").querySelector(".selected")?.classList.remove("selected");
    $("record")
      .querySelector(`[data-route="${activeRoute}"][data-index="${current}"]`)
      ?.classList.add("selected");
  }
  function showStop(index) {
    const route = routes[activeRoute];
    if (index < 0 || index >= route.stops.length) {
      current = -1;
      fit();
    } else {
      current = index;
      const [a, b] = trips.position(data, route.stops[index]);
      const segment = { ...route, stops: route.stops.slice(Math.max(0, index - 1), index + 1) };
      fit(index ? trips.bounds(data, [segment]) : [a - 85, b - 57, 170, 114]);
    }
    progress();
  }
  $("step").oninput = () => showStop(+$("step").value - 1);
  $("next").onclick = () => showStop(current + 1);
  $("prev").onclick = () => showStop(current < 0 ? routes[activeRoute].stops.length - 1 : current - 1);
  $("whole").onclick = () => {
    $("area").value = "";
    frame = trips.bounds(data, routes);
    showStop(-1);
  };
  $("types").onclick = (e) => {
    if (!e.target.dataset.kind) return;
    kind = e.target.dataset.kind;
    const before = routes[0].name;
    populate($("person"));
    if ([...$("person").options].some((o) => o.value === before)) $("person").value = before;
    $("person").onchange();
  };
  $("record").onclick = (e) => {
    const member = e.target.dataset.member;
    if (member) {
      kind = "all";
      populate($("person"));
      $("person").value = member;
      $("person").onchange();
      $("picker").scrollIntoView({ block: "nearest" });
      return;
    }
    const btn = e.target.closest("[data-index]");
    if (!btn) return;
    activeRoute = Number(btn.dataset.route);
    showStop(Number(btn.dataset.index));
  };
  $("person").onchange = () => {
    const next = book.routes.find((r) => r.name === $("person").value);
    if (next === routes[1]) routes[1] = routes[0];
    routes[0] = next;
    refresh();
  };
  $("other").onchange = () => {
    routes[1] = book.routes.find((r) => r.name === $("other").value);
    refresh();
  };
  $("compare").onclick = () => {
    if (routes.length === 2) routes.pop();
    else
      routes.push(
        book.routes.find((r) => r !== routes[0] && r.stops.length > 1) ||
          book.routes.find((r) => r !== routes[0]),
      );
    refresh();
  };
  $("clear").onclick = () => setBook(null);

  function visits(name) {
    const list = routes
      .flatMap((r, i) =>
        r.stops.map((stop, j) =>
          stop === name && (i !== activeRoute || current < 0 || j <= current)
            ? '<button data-route="' +
              i +
              '" data-index="' +
              j +
              '">' +
              esc(r.name) +
              " · Stop " +
              (j + 1) +
              " →</button>"
            : "",
        ),
      )
      .join("");
    $("visitName").textContent = name + (trips.estimated(data, name) ? " · est." : "");
    $("visits").innerHTML = list;
    $("callout").hidden = false;
  }
  $("hideVisit").onclick = () => ($("callout").hidden = true);
  $("visits").onclick = (e) => {
    if (e.target.dataset.route === undefined) return;
    activeRoute = Number(e.target.dataset.route);
    showStop(Number(e.target.dataset.index));
    $("record").querySelector(".selected")?.scrollIntoView({ block: "nearest" });
  };
  let tap;
  const pointers = new Map();
  const distance = ([a, b]) => Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
  const center = (ps, k) => (ps[0][k] + ps.at(-1)[k]) / 2;
  const pointer = (e) => ({
    x: e.clientX - view.getBoundingClientRect().left,
    y: e.clientY - view.getBoundingClientRect().top,
  });
  view.onpointerdown = (e) => {
    if (e.button !== 0 || pointers.size >= 2) return;
    $("callout").hidden = true;
    tap = !pointers.size && e.target.dataset.stop ? { ...pointer(e), name: e.target.dataset.stop } : null;
    view.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, pointer(e));
  };
  view.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return;
    if (tap && distance([tap, pointer(e)]) > 6) tap = null;
    const before = [...pointers.values()];
    pointers.set(e.pointerId, pointer(e));
    const after = [...pointers.values()];
    const u = center(before, "x"),
      v = center(before, "y");
    if (before.length === 2) zoom(distance(after) / distance(before), u, v);
    x += center(after, "x") - u;
    y += center(after, "y") - v;
    schedule();
  };
  view.onpointerup = (e) => {
    if (tap && pointers.has(e.pointerId)) visits(tap.name);
    tap = null;
    pointers.delete(e.pointerId);
  };
  view.onlostpointercapture = view.onpointercancel = (e) => {
    tap = null;
    pointers.delete(e.pointerId);
  };
  view.ondblclick = (e) => zoom(1.8, pointer(e).x, pointer(e).y);
  view.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const p = pointer(e);
      zoom(Math.exp(clamp(-e.deltaY * (e.deltaMode ? 0.04 : 0.002), -0.8, 0.8)), p.x, p.y);
    },
    { passive: false },
  );
  $("in").onclick = () => zoom(1.5);
  $("out").onclick = () => zoom(1 / 1.5);
  $("reset").onclick = () => fit();
  view.onkeydown = (e) => {
    const f = {
      ArrowRight: () => (x -= 48),
      ArrowLeft: () => (x += 48),
      ArrowUp: () => (y += 48),
      ArrowDown: () => (y -= 48),
      "+": () => zoom(1.5),
      "=": () => zoom(1.5),
      "-": () => zoom(1 / 1.5),
      Escape: () => ($("callout").hidden = true),
      Home: () => fit(),
    }[e.key];
    if (f) {
      e.preventDefault();
      f();
      schedule();
    }
  };
  const observer = new ResizeObserver(() => {
    if (!main.hidden) fit(focused);
  });
  observer.observe(view);
  $("guide").onclick = () => $("info").showModal();
  document.querySelectorAll(".close").forEach((b) => (b.onclick = () => b.closest("dialog").close()));
  $("export").onclick = () => {
    $("status").textContent = "";
    $("partial").hidden = current < 0;
    $("scope").value = "part";
    $("description").textContent = [map.stylesFor(data)[style], book?.title, ...routes.map((r) => r.name)]
      .filter(Boolean)
      .join(" · ");
    $("framing").innerHTML =
      ($("area").value ? option("region", $("area").value) : "") +
      (routes.length ? option("journey", "Full journey") : "") +
      option("world", "All regions") +
      option("view", "Current view");
    $("save").showModal();
  };
  function crop() {
    const w = 1400,
      h = 960;
    const a = clamp(-x / scale, 0, w),
      b = clamp(-y / scale, 0, h);
    return [
      a,
      b,
      clamp((view.clientWidth - x) / scale, 0, w) - a,
      clamp((view.clientHeight - y) / scale, 0, h) - b,
    ];
  }
  async function png(svg) {
    const url = urlFor(svg),
      img = new Image();
    try {
      img.src = url;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext("2d").drawImage(img, 0, 0);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw Error("No PNG produced");
      return URL.createObjectURL(blob);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  $("saveFile").onclick = async () => {
    const format = $("format").value,
      mode = $("framing").value;
    const partial = current >= 0 && $("scope").value === "part";
    const selected = routes.map((r, i) =>
      partial && activeRoute === i ? { ...r, stops: r.stops.slice(0, current + 1) } : r,
    );
    const box = { region: frame, journey: trips.bounds(data, selected), world, view: crop() }[mode];
    const subject = mode === "region" ? $("area").value : mode === "view" ? "Detail" : "";
    const title =
      [book?.title, subject, partial ? "Stop " + (current + 1) : ""].filter(Boolean).join(" · ") || data.name;
    const filename = [title, ...routes.map((r) => r.name), map.stylesFor(data)[style]]
      .join("-")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    $("saveFile").disabled = true;
    $("status").textContent = "Rendering map…";
    try {
      const svg = trips.sheet(data, plate(), box, title, selected, Number(format) || 8400);
      const a = document.createElement("a");
      a.href = format === "svg" ? urlFor(svg) : await png(svg);
      a.download = filename + "." + (format === "svg" ? "svg" : "png");
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      $("status").textContent = "Download started.";
    } catch (error) {
      console.error(error);
      $("status").textContent = "This browser could not render the image. Try SVG or a smaller PNG.";
    } finally {
      $("saveFile").disabled = false;
    }
  };
  // Index a place once per itinerary. Selecting it opens the first visit.
  const fold = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f'’]/g, "")
      .replace(/[-.\s]+/g, " ")
      .trim();
  const index = [];
  function add(item, label, type, b = null, r = null, stop = null) {
    index.push({ item, label, type, b, r, stop, term: fold(label) });
  }
  for (const item of worlds) {
    for (const area of Object.keys(item.places.regions)) add(item, area, "Region");
    const visited = new Set();
    for (const b of item.books) {
      add(item, b.title, "Book", b);
      for (const r of b.routes) {
        add(item, r.name, r.members ? "Group" : "Traveler", b, r);
        for (const stop of new Set(r.stops)) {
          add(item, stop, "Visit", b, r, stop);
          visited.add(stop);
        }
      }
    }
    for (const name of Object.keys(item.places.settlements)) {
      if (!visited.has(name)) add(item, name, "Landmark");
    }
  }
  let matches = [],
    filterTitle = "";
  function search() {
    const q = fold($("query").value);
    const score = (hit) => (hit.term === q ? 0 : hit.term.startsWith(q) ? 2 : 4) + (hit.stop ? 1 : 0);
    matches = index
      .filter(
        (hit) =>
          (!filterTitle || hit.item.title === filterTitle) &&
          (q ? hit.term.includes(q) : hit.type === "Book"),
      )
      .sort((a, b) => score(a) - score(b));
    listMatches(0);
  }
  function listMatches(start) {
    const end = start + 40;
    $("matches").innerHTML =
      matches
        .slice(start, end)
        .map(({ item, label, type, b, r, stop }, i) => {
          const context = [type, stop ? r.name : null, b && type !== "Book" ? b.title : null, item.name]
            .filter(Boolean)
            .join(" · ");
          return (
            '<button data-hit="' +
            (start + i) +
            '"><strong>' +
            esc(label) +
            "</strong><small>" +
            esc(context) +
            "</small></button>"
          );
        })
        .join("") || "<p>No matches. Try a shorter name.</p>";
    if (matches.length > 40) {
      $("matches").insertAdjacentHTML(
        "beforeend",
        '<div class="row">' +
          (start ? '<button data-page="' + (start - 40) + '">← Previous</button>' : "") +
          "<small>" +
          (start + 1) +
          "–" +
          Math.min(end, matches.length) +
          " of " +
          matches.length +
          "</small>" +
          (end < matches.length ? '<button data-page="' + end + '">Next →</button>' : "") +
          "</div>",
      );
    }
    $("matches").scrollTop = 0;
  }
  function find() {
    filterTitle = main.hidden ? "" : data.title;
    $("findNote").textContent = (filterTitle || "All worlds") + " · Results may contain spoilers.";
    $("query").value = "";
    search();
    $("finder").showModal();
    $("query").focus();
  }
  $("query").oninput = search;
  $("query").onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      $("matches").querySelector("[data-hit]")?.click();
    }
  };
  $("matches").onclick = (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    if (button.dataset.page !== undefined) return listMatches(+button.dataset.page);
    const { item, b, r, stop, type, label } = matches[button.dataset.hit];
    $("finder").close();
    if (main.hidden || item.title !== data.title) openShelf(item.title);
    const target = b?.series || item.books[0].series;
    $("saga").value = target;
    selectSeries(target);
    if (type === "Region") {
      $("area").value = label;
      $("area").onchange();
    } else if (type === "Landmark") {
      const [a, b] = trips.position(data, label);
      frame = [a - 90, b - 65, 180, 130];
      fit();
    } else {
      previousName = r?.name || "";
      setBook(b);
      if (stop) showStop(r.stops.indexOf(stop));
      $("travel").scrollIntoView({ block: "nearest" });
    }
  };
  $("searchAll").onclick = $("searchWorld").onclick = find;
  shelves();
})();
