(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const fold = (s) => String(s).toLowerCase().replace(/[’']/g, "").trim();
  const count = (n) => n.toLocaleString("en-US");
  const narrow = matchMedia("(max-width:800px)");
  const { books, entities, kin, terrain, comparisons } = JSON.parse($("corpus").textContent);
  $("corpus").remove();
  const byCode = new Map(books.map((b) => [b.code, b]));
  const verses = [];
  const colors = {
    account: "#276863",
    memory: "#886153",
    vision: "#675587",
    speech: "#a3482a",
    law: "#876624",
    song: "#337e90",
    list: "#72834a",
    letter: "#3e6796",
    wisdom: "#774453",
    parable: "#9f7456",
  };
  let current = 0,
    mode = "Timeline",
    person = null,
    place = null,
    route = -1;
  let indexMode = "Family";
  const active = () => verses[current];
  const reference = (i) => verses[i].book.name + " " + verses[i].cv;
  const anchor = (i, text = reference(i)) => `<button class="link" data-verse="${i}">${esc(text)}</button>`;
  const options = (n, selected) =>
    Array.from({ length: n }, (_, i) => `<option${i + 1 === selected ? " selected" : ""}>${i + 1}</option>`).join("");
  const names = (e) => [e.name, ...e.aliases].join(" · ");
  const linked = (e) => !e.place && e.kin.length;
  const inBook = (e, b) => e.refs.filter((i) => verses[i].book === b);
  const range = (s) =>
    verses[s.at].cv +
    (s.last === s.at ? "" : "–" + (verses[s.last].c === verses[s.at].c ? verses[s.last].v : verses[s.last].cv));
  const jump = (label, ref, attrs = "") => `<button class="chip" ${attrs} data-verse="${ref}">${esc(label)}</button>`;

  for (const book of books) {
    book.loc = {};
    book.chapters.forEach((chapter, ci) =>
      chapter.forEach((text, vi) => {
        const cv = `${ci + 1}:${vi + 1}`;
        book.loc[cv] = verses.length;
        verses.push({ text, folded: fold(text), book, cv, c: ci + 1, v: vi + 1, tags: [] });
      }),
    );
    book.end = verses.length - 1;
    book.number = book.end - book.start + 1;
    book.steps = book.sections.map(([cv, name, note, kind], i) => ({
      at: book.loc[cv],
      name,
      note,
      kind,
      last: book.sections[i + 1] ? book.loc[book.sections[i + 1][0]] - 1 : book.end,
    }));
    for (const step of book.steps) {
      for (let i = step.at; i <= step.last; i++) verses[i].step = step;
    }
    book.people = new Map();
    book.places = new Map();
  }
  entities.forEach((e, id) => {
    e.id = id;
    e.kin = [];
    e.stops = new Map();
    e.folded = fold(names(e));
    for (const i of e.refs) {
      verses[i].tags.push(e);
      const book = verses[i].book;
      const list = e.place ? book.places : book.people;
      list.set(e, (list.get(e) || 0) + 1);
    }
  });
  for (const [a, b, kind, proof] of kin) {
    entities[a].kin.push({ id: b, kind, proof, out: true });
    entities[b].kin.push({ id: a, kind, proof, out: false });
  }
  for (const book of books) {
    // A proposed route stop and a textual occurrence are distinct evidence.
    book.stations.forEach((ids, j) =>
      ids.forEach((id, k) => {
        if (id == null) return;
        const e = entities[id];
        const [cv, label] = book.journeys[j][2][k];
        const i = book.loc[cv];
        e.stops.set(i, label);
        if (!verses[i].tags.includes(e)) verses[i].tags.push(e);
        if (!book.places.has(e)) book.places.set(e, 0);
      }),
    );
    for (const which of ["places", "people"]) {
      book[which] = [...book[which]].sort((a, b) => b[1] - a[1] || a[0].id - b[0].id).map((pair) => pair[0]);
    }
  }

  for (const e of entities) {
    e.links = [...new Set([...e.refs, ...e.stops.keys()])].sort((a, b) => a - b);
    if (e.stops.size) e.folded += " " + fold([...new Set(e.stops.values())].join(" · "));
  }
  const firstHere = (e, b) => e.links.find((i) => verses[i].book === b);
  function showDialog(heading, html) {
    $("heading").textContent = heading;
    $("dialogBody").innerHTML = html;
    $("dialogBody").scrollTop = 0;
    if (!$("dialog").open) $("dialog").showModal();
  }
  function chooseBook() {
    const book = active().book;
    showDialog(
      "The 73 books",
      [...new Set(books.map((b) => b.part))]
        .map(
          (part) =>
            `<h3>${esc(part)}</h3><div class="choose">${books
              .filter((b) => b.part === part)
              .map(
                (b) =>
                  `<button data-book="${b.code}" class="${b === book ? "sel" : ""}">${esc(b.name)}
        <small>${esc(b.title === b.name ? `${b.chapters.length} chapter${b.chapters.length === 1 ? "" : "s"}` : b.title + " in eBible")}</small></button>`,
              )
              .join("")}</div>`,
        )
        .join(""),
    );
  }
  function sourceNotes() {
    showDialog(
      "Sources & reading notes",
      `<h3>Douay-Rheims, 1899</h3>
      <p>The <a href="https://ebible.org/engDRA/" target="_blank" rel="noopener">public-domain American Edition</a> provides the 35,811 numbered verses. The book menu puts traditional names beside the publisher’s modern index. First and Second Kings correspond to 1 and 2 Samuel. Third and Fourth Kings correspond to 1 and 2 Kings. Use the Psalm numbers of this edition.</p><p>The text preserves the transcription as supplied, including apparent errors such as “captiveof” in Tobias 7:4 and “tile priest” in Leviticus 27:8. Section headings and guide notes are editorial.</p>
      <h3>How the guides work</h3><p>Timeline entries follow the passage order of each book. A section extends to the next heading. Select a reference to read the verse in context. The notes distinguish speeches, memories and visions. The charts count verses and index matches, which need not indicate elapsed time or how often a person actually acts.</p>
      <h3>Names and kinship</h3>
      <p>The name index adapts the <a href="https://github.com/STEPBible/STEPBible-Data/tree/5de0a47f35f0fc13dfe1430d104e5db8a4285f9c/Proper%20Nouns" target="_blank" rel="noopener">TIPNR data from STEPBible.org and Tyndale House, Cambridge</a> under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. We match selected spellings to this edition, adapt verse numbers and omit unmatched occurrences. That source covers a shorter canon. Supplemental records include people in Tobias and the Machabees.</p>
      <p>Kinship from that index is a proposed reading. “?” marks a further doubt in the source. A name can also refer to a tribe, a region or another person. A shared verse alone does not establish kinship. Compare the Relationships panel and cited passages. Search the complete text to find unindexed occurrences.</p>
      <h3>Geography</h3>
      <p><a href="https://www.openbible.info/geo/" target="_blank" rel="noopener">OpenBible.info</a> via STEP supplies candidate locations under CC BY 4.0. We round these points and use one proposal per site. A single point can represent a region. Geographic context uses simplified public-domain land, lakes and rivers from <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>. Modern shorelines differ from ancient ones.</p>
      <p>Dashed segments connect successive located stops. They show sequence only. Unknown stops break the line. In <a href="https://bible.usccb.org/bible/acts/27" target="_blank" rel="noopener">Acts 27:5</a> Myra is the location proposed for this edition’s Lystra in Lycia.</p>`,
    );
  }

  function find(query = "") {
    showDialog(
      "Search the Bible",
      `<input id="find" type="search" aria-label="Search all verses, people and places" placeholder="Book, verse, person, place or phrase…" value="${esc(query)}">
      <div class="row"><small>Search across all 73 books</small><button class="link" id="switchScope">Only ${esc(active().book.name)}</button></div><div id="results"></div>`,
    );
    let local = false;
    function filter(page = 0, group = 0) {
      const q = fold($("find").value);
      const restrict = (v) => !local || v.book === active().book;
      if (!q) {
        $("results").innerHTML =
          '<p class="caption">Try a name such as Abram or Cephas, a phrase, or a passage such as John 1:1.</p>';
        return;
      }
      const refs = [];
      const match = q.match(/^(.+?)\s+(\d+)(?::(\d+))?$/);
      for (const b of books) {
        if (local && b !== active().book) continue;
        const terms = [b.name, b.code, b.web, b.title].map(fold);
        if (b.code === "PSA") terms.push("psalm");
        const at =
          match && terms.includes(match[1])
            ? b.loc[match[2] + ":" + (match[3] || "1")]
            : !match && terms.some((t) => t.startsWith(q))
              ? b.start
              : null;
        if (at != null) refs.push(jump(reference(at) + (b.title !== b.name ? " · " + b.title : ""), at));
      }
      const people = entities
        .filter((e) => e.folded.includes(q) && e.links.length && (!local || e.links.some((i) => restrict(verses[i]))))
        .sort((a, b) => Number(fold(b.name) === q) - Number(fold(a.name) === q) || b.refs.length - a.refs.length);
      let total = 0;
      const hits = [];
      for (let i = 0; i < verses.length; i++) {
        const v = verses[i];
        if (!restrict(v) || !v.folded.includes(q)) continue;
        total++;
        if (total > page * 100 && hits.length < 100) {
          const start = Math.max(0, v.folded.indexOf(q) - 30);
          hits.push(
            `<button class="entry" data-verse="${i}"><span class="r">${esc(reference(i))}</span><span>${start ? "…" : ""}${esc(v.text.slice(start, start + 155))}${v.text.length > start + 155 ? "…" : ""}</span></button>`,
          );
        }
      }
      const pager = (kind, p, n, size) =>
        n <= size
          ? ""
          : `<div class="row">
        <button class="link" data-page="${kind}" value="${p - 1}" ${p === 0 ? "disabled" : ""}>← Previous</button>
        <small>${count(1 + p * size)}–${count(Math.min(n, (p + 1) * size))} of ${count(n)}</small>
        <button class="link" data-page="${kind}" value="${p + 1}" ${n <= (p + 1) * size ? "disabled" : ""}>Next →</button></div>`;
      $("results").innerHTML = `<div class="chips">${refs.join("")}</div>
        ${
          people.length
            ? `<h3>Index · ${people.length}</h3><div class="chips">${people
                .slice(group * 18, group * 18 + 18)
                .map((e) => entityChip(e, true))
                .join("")}</div>${pager("names", group, people.length, 18)}`
            : ""
        }
        <h3>${count(total)} matching verses</h3>${pager("verses", page, total, 100)}<div class="list">${hits.join("")}</div>${pager("verses", page, total, 100)}`;
      $("results").onclick = (event) => {
        const btn = event.target.closest("[data-page]");
        if (!btn) return;
        const names = btn.dataset.page === "names";
        filter(names ? page : +btn.value, names ? +btn.value : group);
        if (names) $("dialogBody").scrollTop = 0;
        else $("results").querySelector(".list")?.previousElementSibling?.scrollIntoView({ block: "start" });
      };
    }
    $("switchScope").onclick = () => {
      local = !local;
      $("switchScope").textContent = local ? "All books" : "Only " + active().book.name;
      $("switchScope").previousElementSibling.textContent = local ? active().book.name : "Search across all 73 books";
      filter();
    };
    $("find").oninput = () => filter();
    $("find").focus();
    filter();
  }
  function entityChip(e, withRef = false) {
    const target = withRef ? (firstHere(e, active().book) ?? e.links[0]) : null;
    const suffix = target != null ? " · " + reference(target) : "";
    return `<button class="chip" data-${e.place ? "place" : "person"}="${e.id}" ${target != null ? `data-target="${target}"` : ""}>${e.place ? "⌖ " : ""}${esc(e.name + suffix)}</button>`;
  }
  function mentions(e) {
    const b = active().book;
    const local = inBook(e, b);
    const stops = [...e.stops].filter(([i]) => verses[i].book === b);
    const first = local.length || stops.length ? local : e.refs;
    const noun = e.local ? "Douay-Rheims register" : "STEP index";
    const sample = first
      .slice(0, 8)
      .map((i) => jump(reference(i), i))
      .join("");
    return `<h3>${esc(e.name)}</h3>
      ${e.aliases.length ? `<p class="caption">Other index forms · ${esc(e.aliases.join(", "))}</p>` : ""}
      ${stops.length ? `<p class="caption">Journey references · proposed sites</p><div class="chips">${stops.map(([i, label]) => jump(label + " · " + verses[i].cv, i)).join("")}</div>` : ""}
      ${sample ? `<div class="chips">${sample}</div>` : ""}
      <p class="caption">${noun} · ${local.length} matches here · ${count(e.refs.length)} across the Bible${e.mixed ? " · This record may name both a place and a person." : ""}</p>
      ${e.refs.length > 8 || local.length !== e.refs.length ? `<button class="link" data-index="${e.id}">See all matched verses →</button>` : ""}`;
  }
  function openMentions(e) {
    showDialog(
      e.name,
      `<p>${count(e.refs.length)} matches in the index. A form can also name a group or a place.</p>` +
        books
          .map((b) => {
            const here = inBook(e, b);
            return here.length
              ? `<h3>${esc(b.name)}</h3><div class="chips">${here.map((i) => jump(verses[i].cv, i)).join("")}</div>`
              : "";
          })
          .join(""),
    );
  }

  function band(steps, book) {
    const grouped = new Map();
    for (const s of steps) grouped.set(s.kind, (grouped.get(s.kind) || 0) + s.last - s.at + 1);
    return (
      `<div class="bar" aria-label="Sections by verse count">${steps
        .map(
          (s) =>
            `<button style="flex-grow:${s.last - s.at + 1};--hue:${colors[s.kind]}" class="${s.at <= current && current <= s.last ? "sel" : ""}" data-at="${s.at}" aria-label="${esc(range(s) + " " + s.name)}" title="${esc(range(s) + " · " + s.name)}"></button>`,
        )
        .join("")}</div>` +
      `<div class="keys">${[...grouped].map(([k, n]) => `<span><i style="--hue:${colors[k]}"></i>${esc(k)} · ${n}</span>`).join("")}</div>`
    );
  }

  const atSection = (refs) => refs.some((i) => verses[i].step === active().step);
  function parallel(scope) {
    const b = active().book;
    const local = comparisons.filter(([, , refs]) => refs.some((i) => verses[i].book === b));
    const all = scope === "all" || local.length === 0;
    const list = all ? comparisons : local;
    const rank = ([, , refs]) => (atSection(refs) ? -1 : (refs.find((i) => verses[i].book === b) ?? verses.length));
    const rows = [...list]
      .sort((a, b) => rank(a) - rank(b))
      .map(
        ([name, note, refs]) =>
          `<details ${atSection(refs) ? "open" : ""} class="comparison">
        <summary>${esc(name)}<small>${esc(refs.map(reference).join("  ·  "))}</small></summary>
        <p>${esc(note)}</p>
        ${refs.map((i) => `<blockquote>${anchor(i)}<br>${esc(verses[i].text)}</blockquote>`).join("")}
      </details>`,
      );
    showDialog(
      "Parallel passages",
      `<div class="row">
      <button class="tool ${!all ? "sel" : ""}" data-parallel="book" ${!local.length ? "disabled" : ""}>${esc(b.name)} · ${local.length}</button>
      <button class="tool ${all ? "sel" : ""}" data-parallel="all">All books · ${comparisons.length}</button></div>
      <p>Open a comparison to read the verses together. Each reference leads to its chapter. These are selected readings in this edition.</p>
      ${rows.join("")}`,
    );
  }

  function timeline(b) {
    return `<div class="eyebrow">Reading order · ${b.steps.length} sections</div>
      <h2>${esc(b.name)}${b.title !== b.name ? " · " + esc(b.title) : ""}</h2><p class="lead">${esc(b.basis)}</p>
      <details><summary>Questions of order &amp; interpretation</summary><p>${esc(b.uncertainty)}</p></details>
      <button class="link" data-parallel="book">Compare passages across books ↗</button>
      ${band(b.steps, b)}
      <div class="row"><input type="search" id="filter" aria-label="Filter sections" placeholder="Filter sections by person, event or form…">
      <button class="link" data-current>Go to ${esc(active().cv)} ↓</button></div>
      <div class="list timeline">${b.steps
        .map(
          (
            s,
          ) => `<button class="entry ${s === active().step ? "sel" : ""}" data-verse="${s.at}" style="--hue:${colors[s.kind]}">
        <span class="r">${esc(range(s))}<small>${s.kind}</small></span><span><b>${esc(s.name)}</b>${esc(s.note)}</span></button>`,
        )
        .join("")}</div>`;
  }

  function relationships(b) {
    const rows = b.relations;
    return `<div class="eyebrow">Passage guide · ${rows.length} connections</div>
      <h2>Relationships in ${esc(b.name)}</h2><p class="lead">Read each connection where the text introduces it. The verse opens in its chapter.</p>
      ${rows.length ? `<div class="row"><input id="filter" type="search" aria-label="Filter relationships" placeholder="Filter names and relationships…"></div>` : "<p>This book has no separately annotated relationships.</p>"}
      <div class="list">${rows
        .map(
          ([cv, a, rel, c, n]) =>
            `<button class="relation" data-verse="${b.loc[cv]}"><span><b>${esc(a)} <small>${esc(rel)}</small> ${esc(c)}</b>${esc(n)}</span><span class="link">${esc(cv)} ↗</span></button>`,
        )
        .join("")}</div>`;
  }

  function choices(list, selected, attr, prompt) {
    return `<select aria-label="${esc(prompt)}" id="${attr}"><option value="">${esc(prompt)}</option>${list
      .map(
        (e) =>
          `<option value="${e.id}" ${e === selected ? "selected" : ""}>${esc(e.name + (e.links.length ? " · " + reference(firstHere(e, active().book) ?? e.links[0]) : ""))}</option>`,
      )
      .join("")}</select>`;
  }

  function lineages() {
    const matthew = [
      "Abraham Isaac Jacob Judas",
      "Phares Esron Aram",
      "Aminadab Naasson Salmon",
      "Booz Obed Jesse",
      "David Solomon",
      "Roboam Abia Asa",
      "Josaphat Joram Ozias",
      "Joatham Achaz Ezechias",
      "Manasses Amon Josias",
      "Jechonias",
      "Salathiel Zorobabel",
      "Abiud Eliacim Azor",
      "Sadoc Achim Eliud",
      "Eleazar Mathan Jacob",
      "Joseph_&_Mary Jesus",
    ];
    const matt = byCode.get("MAT"),
      luke = byCode.get("LUK");
    const branch = (i, n) =>
      `<button class="${["Jesus", "Joseph", "Heli", "Nathan", "David", "Solomon", "Jacob", "Joseph & Mary"].includes(n) ? "sel" : ""}" data-verse="${i}">${esc(n)} · ${esc(verses[i].cv)}</button>`;
    const down = matthew.flatMap((names, j) =>
      names.split(" ").map((n) => branch(matt.loc["1:" + (j + 2)], n.replaceAll("_", " "))),
    );
    const up = [];
    for (let j = 23; j <= 38; j++) {
      const i = luke.loc["3:" + j],
        t = verses[i].text;
      if (j === 23) up.push(branch(i, "Jesus"), branch(i, "Joseph"));
      for (const m of t.matchAll(/was of ([A-Z][a-z]+)/g)) up.push(branch(i, m[1]));
    }
    return `<h3>Two Gospel lines</h3><p>Both lists below run from Jesus back toward earlier generations for comparison. Matthew writes in the opposite direction and groups generations in fourteens. Luke names Joseph as the supposed father. Highlighting draws attention to repeated names and points of divergence.</p>
      <p>${anchor(matt.loc["1:16"])} calls Joseph the husband of Mary and names her as the mother of Jesus. ${anchor(luke.loc["3:23"])} follows Joseph with Heli. The rows preserve each account’s sequence. Read each column independently.</p>
      <div class="pair"><div><h3>Matthew</h3><div class="list">${down.reverse().join("")}</div></div>
      <div><h3>Luke</h3><div class="list">${up.join("")}</div></div></div>`;
  }

  function genealogy(b) {
    const list = b.people;
    const all = `<div class="row">
      <button data-switch="Family" class="tool ${indexMode === "Family" ? "sel" : ""}">Family</button>
      <button data-switch="Gospels" class="tool ${indexMode === "Gospels" ? "sel" : ""}">Matthew &amp; Luke</button>
      <button class="link" data-find>Find a name ↗</button></div>`;
    if (indexMode === "Gospels") return all + lineages();
    const focus = person || active().tags.find(linked) || list.find(linked) || list[0];
    const selected = list.includes(focus) ? list : [focus, ...list].filter(Boolean);
    let html =
      all + `<div class="row">${choices(selected, focus, "people", `${list.length} names in ${b.name}`)}</div>`;
    if (!focus)
      return (
        html +
        `<p>This book has no individually resolved names in the index. Explore its voices in Relationships, search the full text, or compare the Gospel lines.</p>`
      );
    person = focus;
    const family = { earlier: [], peers: [], later: [] };
    const proofs = [];
    const display = (e, rel, main = false) => `<button class="relative ${main ? "sel" : ""}" data-person="${e.id}">
      <b>${esc(e.name)}</b>${rel ? `<i>${esc(rel)}</i>` : ""}
      <small>${e.refs.length ? esc(reference(e.refs[0])) : "Index only"}</small></button>`;
    for (const edge of focus.kin) {
      const e = entities[edge.id];
      const vertical = !["partners", "siblings", "cousins", "kin"].includes(edge.kind);
      const col = vertical ? (edge.out ? "later" : "earlier") : "peers";
      const title =
        {
          parent: edge.out ? "child" : "parent",
          partners: "partner",
          siblings: "sibling",
          cousins: "cousin",
          grandmother: edge.out ? "grandchild" : "grandmother",
          ancestor: edge.out ? "descendant" : "ancestor",
        }[edge.kind] || edge.kind;
      family[col].push(display(e, title + (edge.proof === "?" ? " ?" : "")));
      if (typeof edge.proof === "number") proofs.push(jump(`${e.name} · ${reference(edge.proof)}`, edge.proof));
    }
    const tier = (key, title) =>
      family[key].length ? `<div class="tier" data-label="${title}">${family[key].join("")}</div>` : "";
    html += `<p class="caption">Choose a relative to follow a different branch. STEP proposes the family links unless a passage is listed below. Card references locate names. A question mark flags further uncertainty.</p>
      <div class="family">${tier("earlier", "Earlier generation")}<div class="tier" data-label="In focus">${display(focus, "", true)}</div>${tier("peers", "Partners & relatives")}${tier("later", "Later generation")}</div>`;
    if (!focus.kin.length) html += "<p>No family links recorded here.</p>";
    if (proofs.length)
      html += `<div class="eyebrow">Passages for these relationships</div><div class="chips">${proofs.join("")}</div>`;
    return (
      html +
      mentions(focus) +
      `<div class="row"><button class="link" data-related="${esc(focus.name.split(",")[0])}">Find in relationships →</button></div>`
    );
  }

  function mapView(b) {
    const selected = b.journeys[route];
    const points = b.stations[route]?.map((id) => (id == null ? null : entities[id]));
    const local = b.places;
    const list = place && !local.includes(place) ? [place, ...local] : local;
    const mapped = local.filter((e) => e.at);
    const field = selected
      ? "Journey · " + points.filter(Boolean).length + " of " + points.length + " stops located"
      : "Place index · " + mapped.length + " mapped · " + (local.length - mapped.length) + " unplaced";
    const intro = selected
      ? selected[1]
      : "The map shows places named in this book, including mentions in speeches and recollections. Regional markers are approximate.";
    let html = `<div class="eyebrow">${field}</div>
      <div class="row"><select id="journey" aria-label="Choose a journey">
        <option value="-1">All places in ${esc(b.name)}</option>
        ${b.journeys.map(([name, , stops], i) => `<option value="${i}" ${i === route ? "selected" : ""}>${i + 1} · ${esc(name)} · ${stops[0][0]}</option>`).join("")}
        </select></div>
      <p>${esc(intro)}</p><div id="mapbox"></div>
      <div class="caption">Proposed sites · modern coastline · drag to move${selected ? " · dashed lines show stop order only" : ""}</div>
      <div class="row">${choices(list, place, "places", "Inspect a place")}<button class="link" data-find>Search</button></div>`;
    if (!local.length) html += `<p>No individually located sites for this book. The map gives regional context.</p>`;
    if (place)
      html +=
        mentions(place) +
        (place.key === "Myra@Act.27.5"
          ? `<p class="caption">The text reads “Lystra” in Lycia. Myra is a proposal from the parallel reading. See Sources.</p>`
          : "");
    if (selected) {
      html +=
        '<div class="list">' +
        selected[2]
          .map(
            ([cv, name], i) =>
              `<div class="entry"><span class="r">${i + 1} · ${anchor(b.loc[cv], cv)}</span><span>${
                points[i]
                  ? `<button class="link" data-place="${points[i].id}" data-target="${b.loc[cv]}">${esc(name)}${name !== points[i].name ? " · " + esc(points[i].name) : ""}</button>`
                  : esc(name) + " · unplaced"
              }</span></div>`,
          )
          .join("") +
        "</div>";
    } else if (b.journeys.length)
      html += `<h3>${b.journeys.length} journeys</h3><div class="list">${b.journeys.map(([name, , stops], i) => `<button class="entry" data-route="${i}"><span class="r">${stops[0][0]}</span><span><b>${esc(name)}</b>${esc(stops[0][1] + " → " + stops.at(-1)[1])} · ${stops.length} stops</span></button>`).join("")}</div>`;
    return { html, points, list };
  }

  function charts(b) {
    const stats = [
      [b.number, "verses"],
      [b.steps.length, "sections"],
      [b.people.length, "names"],
      [b.places.length, "places"],
      [b.journeys.length, "journeys"],
    ];
    const max = Math.max(...b.chapters.map((ch) => ch.length));
    const ch = active().c;
    const first = b.loc[ch + ":1"],
      last = first + b.chapters[ch - 1].length - 1;
    const sub = b.steps
      .filter((s) => s.at <= last && s.last >= first)
      .map((s) => ({ ...s, at: Math.max(first, s.at), last: Math.min(last, s.last) }));
    const peaks = (list, label) => {
      if (!list.length) return "";
      list = list.filter((e) => inBook(e, b).length);
      if (!list.length) return "";
      const top = inBook(list[0], b).length;
      return (
        `<h3>${label} in ${esc(b.name)}</h3>` +
        list
          .slice(0, 10)
          .map((e) => {
            const refs = inBook(e, b);
            const n = refs.length;
            const name = list.some((other) => other !== e && other.name === e.name)
              ? e.name + " · " + verses[refs[0]].cv
              : e.name;
            return `<button class="chartrow" data-${e.place ? "place" : "person"}="${e.id}"><span>${esc(name)}</span><span class="bar"><i style="background:${e.place ? "#427777" : "#98694d"};width:${(100 * n) / top}%"></i></span><span>${n}</span></button>`;
          })
          .join("")
      );
    };
    return `<div class="eyebrow">Composition · ${esc(b.name)}</div><div class="stats">${stats.map(([n, label]) => `<div><b>${count(n)}</b><small>${label}</small></div>`).join("")}</div>
      <h3>Verses by chapter</h3><div class="strip">${b.chapters.map((c, i) => `<button aria-label="Chapter ${i + 1}, ${c.length} verses" title="Chapter ${i + 1} · ${c.length} verses" data-at="${b.loc[i + 1 + ":1"]}" class="${i + 1 === ch ? "sel" : ""}" style="height:${(100 * c.length) / max}%"></button>`).join("")}</div>
      <div class="row"><small>1</small><strong>Chapter ${ch} · ${last - first + 1} verses</strong><small>${b.chapters.length}</small></div>
      ${band(sub, b)}<p class="caption">Select a chapter to see its forms. Each segment’s width follows the number of verses in that section.</p>
      ${peaks(b.people, "Name matches")}${peaks(b.places, "Place matches")}
      <p class="caption">Bars count verses matched by the index. One name can include several forms, and one verse can name several people. Coverage varies by book.</p>`;
  }

  function passage(b) {
    const { c, v, cv } = active();
    $("reference").textContent = reference(current);
    $("external").href =
      `https://ebible.org/engDRA/${b.web}${String(c).padStart(b.code === "PSA" ? 3 : 2, "0")}.htm#V${v}`;
    const first = b.loc[`${c}:1`];
    $("passage").innerHTML = b.chapters[c - 1]
      .map((text, j) => {
        const i = first + j,
          { step, tags } = verses[i];
        return (
          `${i === step.at ? `<h3>${esc(step.name)}</h3>` : ""}<button data-read="${i}" class="verse${current === i ? " sel" : ""}" aria-label="${esc(reference(i) + " " + text)}"><sup>${j + 1}</sup>${esc(text)}</button>` +
          (current === i
            ? `<div class="tags"><button data-mode="Timeline">Section ↗</button>${comparisons.some(([, , refs]) => atSection(refs)) ? '<button data-parallel="book">Compare ↗</button>' : ""}${tags.map((e) => entityChip(e)).join("")}</div>`
            : "")
        );
      })
      .join("");
    $("passage").innerHTML +=
      `<div class="row">${c > 1 ? anchor(b.loc[c - 1 + ":1"], "← Previous chapter") : ""}${c < b.chapters.length ? anchor(b.loc[c + 1 + ":1"], "Next chapter →") : ""}</div>`;
    const target = $("passage").querySelector(".sel");
    if (target) $("reading").scrollTop = v === 1 ? 0 : target.offsetTop - $("reading").offsetTop - 75;
    $("group").textContent = b.part;
    $("book").textContent = b.name;
    $("chapter").innerHTML = options(b.chapters.length, c);
    $("verse").innerHTML = options(b.chapters[c - 1].length, v);
    $("prev").disabled = b.start + v - 1 === current && b.start === 0;
    $("next").disabled = b.end === verses.length - 1 && c === b.chapters.length;
    $("status").textContent = `${b.name} ${cv}, ${mode}`;
  }
  function filterList(value) {
    const q = fold(value);
    const rows = $("detail").querySelectorAll(".list > button");
    let matches = 0;
    for (const row of rows) {
      row.hidden = !fold(row.textContent).includes(q);
      if (!row.hidden) matches++;
    }
    $("empty").hidden = matches > 0;
  }
  function render({ reset = true, focus = false, filter = "" } = {}) {
    const b = active().book;
    if (!narrow.matches && mode === "Text") mode = "Timeline";
    document.querySelector("main").classList.toggle("text", mode === "Text");
    $("modes").innerHTML = ["Text", "Timeline", "Map", "Genealogy", "Relationships", "Charts"]
      .map((m) => `<button data-mode="${m}" aria-pressed="${mode === m}">${m}</button>`)
      .join("");
    const selected = $("modes").querySelector('[aria-pressed="true"]');
    if (
      selected.offsetLeft < $("modes").scrollLeft ||
      selected.offsetLeft + selected.offsetWidth > $("modes").scrollLeft + $("modes").clientWidth
    )
      $("modes").scrollLeft = selected.offsetLeft - 30;
    const oldTop = $("study").scrollTop;
    if (mode === "Map") {
      const result = mapView(b);
      $("detail").innerHTML = result.html;
      drawBibleMap($("mapbox"), terrain, result.list, result.points, place, esc);
    } else if (mode !== "Text") {
      $("detail").innerHTML = {
        Timeline: timeline,
        Genealogy: genealogy,
        Relationships: relationships,
        Charts: charts,
      }[mode](b);
    }
    if ((mode === "Timeline" || mode === "Relationships") && $("filter")) {
      $("detail").insertAdjacentHTML("beforeend", '<p id="empty" class="caption" hidden>No matching entries.</p>');
      $("filter").oninput = (e) => filterList(e.target.value);
      if (filter) {
        $("filter").value = filter;
        filterList(filter);
      }
    }
    $("study").scrollTop = reset ? 0 : oldTop;
    passage(b);
    if (focus && mode === "Timeline") $("detail").querySelector(".entry.sel")?.scrollIntoView({ block: "nearest" });
    if (window === window.top) {
      const fragment = [b.code, active().cv, mode];
      if (mode === "Map") fragment.push(route, place?.id ?? "");
      if (mode === "Genealogy") fragment.push(indexMode, person?.id ?? "");
      try {
        history.replaceState(null, "", "#" + fragment.join("/"));
      } catch {}
    }
  }
  function go(i, { showText = false, reset = true, focus = true } = {}) {
    if (!Number.isInteger(i) || !verses[i]) return;
    if (active().book !== verses[i].book) {
      route = -1;
      person = place = null;
      if (mode !== "Genealogy" || indexMode !== "Gospels") mode = "Timeline";
    }
    current = i;
    if (narrow.matches && showText) mode = "Text";
    render({ reset, focus });
  }
  function goChapter(delta) {
    const { book, c } = active();
    if (book.chapters[c + delta - 1]) return go(book.loc[c + delta + ":1"]);
    const other = books[books.indexOf(book) + delta];
    if (other) go(other.loc[(delta > 0 ? 1 : other.chapters.length) + ":1"]);
  }
  function entity(id, target) {
    const e = entities[id];
    if (!e) return;
    if (e.place) {
      mode = "Map";
      if (!active().book.places.includes(e) && e.links.length) {
        current = e.links[0];
        route = -1;
      }
      place = e;
    } else {
      mode = "Genealogy";
      indexMode = "Family";
      person = e;
      if (!active().book.people.includes(e) && e.refs.length) {
        current = e.links[0];
        route = -1;
        place = null;
      }
    }
    const stop = active().book.stations[route]?.indexOf(id);
    const ref =
      stop >= 0 ? active().book.loc[active().book.journeys[route][2][stop][0]] : firstHere(e, active().book);
    if (target != null && verses[target]) current = +target;
    else if (ref != null && !e.links.includes(current)) current = ref;
    render();
  }
  function resumeLocation() {
    const [code, cv, m, sub, id] = (document.body.dataset.start || location.hash.slice(1)).split("/");
    const book = byCode.get(code);
    if (!book) return render();
    current = Object.hasOwn(book.loc, cv) ? book.loc[cv] : book.start;
    person = place = null;
    route = -1;
    mode = !m && narrow.matches && cv && cv !== "1:1" ? "Text" : "Timeline";
    if (["Timeline", "Map", "Genealogy", "Relationships", "Charts", "Text"].includes(m)) mode = m;
    if (mode === "Map") {
      route = book.journeys[+sub] ? +sub : -1;
      place = entities[id]?.place ? entities[id] : null;
    }
    if (mode === "Genealogy") {
      indexMode = sub === "Gospels" ? "Gospels" : "Family";
      person = entities[id] && !entities[id].place ? entities[id] : null;
    }
    render({ focus: current > book.start });
    if (cv && !Object.hasOwn(book.loc, cv)) {
      showDialog(
        "Verse outside this edition",
        `<p>${esc(book.name)} ${esc(cv)} does not exist in this transcription. The reader opened the start of the book. Use its chapter and verse menus to choose a passage.</p>`,
      );
    }
  }

  $("openBooks").onclick = chooseBook;
  $("openSearch").onclick = () => find();
  $("openSources").onclick = sourceNotes;
  $("close").onclick = () => $("dialog").close();
  $("prev").onclick = () => goChapter(-1);
  $("next").onclick = () => goChapter(1);
  $("chapter").onchange = (e) => go(active().book.loc[e.target.value + ":1"]);
  $("verse").onchange = (e) => go(active().book.loc[active().c + ":" + e.target.value], { showText: true });
  function chooseRoute(i) {
    route = i;
    place = null;
    const stops = active().book.journeys[i]?.[2];
    if (stops) current = active().book.loc[stops[0][0]];
    render();
  }
  document.addEventListener("change", (e) => {
    if (e.target.id === "journey") {
      chooseRoute(+e.target.value);
    } else if (["places", "people"].includes(e.target.id) && e.target.value !== "") {
      entity(+e.target.value);
    }
  });
  document.addEventListener("click", (event) => {
    const el = event.target.closest("button,[data-place]");
    if (!el) return;
    const d = el.dataset;
    const result = $("dialog").open;
    if (d.book || d.verse != null || d.person != null || d.place != null) $("dialog").close();
    if (result && (d.verse != null || d.person != null || d.place != null)) {
      person = place = null;
      route = -1;
      if (d.verse != null) mode = "Timeline";
    }
    if (d.book) {
      indexMode = "Family";
      person = place = null;
      route = -1;
      mode = "Timeline";
      go(byCode.get(d.book).start, { focus: false });
    } else if (d.mode) {
      mode = d.mode;
      render({ focus: mode === "Timeline" && active().book.start !== current });
      $("modes").querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    } else if (d.read != null) {
      const old = $("reading").scrollTop;
      go(+d.read, { reset: false });
      $("reading").scrollTop = old;
      $("passage").querySelector(".sel")?.focus({ preventScroll: true });
    } else if (d.at != null) go(+d.at, { reset: false });
    else if (d.verse != null) go(+d.verse, { showText: true, reset: false });
    else if (d.route != null) chooseRoute(+d.route);
    else if (d.parallel) parallel(d.parallel);
    else if (d.index != null) openMentions(entities[+d.index]);
    else if (d.person != null || d.place != null) entity(+(d.person ?? d.place), d.target);
    else if (d.switch) {
      indexMode = d.switch;
      render();
    } else if (d.find != null) find();
    else if (d.current != null) render({ focus: true });
    else if (d.related != null) {
      mode = "Relationships";
      render({ filter: d.related });
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !$("dialog").open && !event.target.matches("input,select")) {
      event.preventDefault();
      find();
    }
  });
  if (window !== window.top) {
    $("home").onclick = (e) => {
      e.preventDefault();
      parent.postMessage("close-bible", "*");
    };
  }
  narrow.addEventListener("change", () => render({ reset: false }));
  window.addEventListener("hashchange", resumeLocation);
  resumeLocation();
})();
