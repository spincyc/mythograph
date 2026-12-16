// Supply public metadata only. The formatter has no dependency on the current
// location, reader state, storage, clock or network.
(() => {
  "use strict";

  const base = "https://spincyc.github.io/mythograph/";
  // Reader view fields in canonical order. Keep selections after their view.
  const fields = [
    "preset", "proj", "actor", "phase", "loop", "links", "alt", "trace", "books", "tracks", "domain", "fit",
    "mode", "panel", "focus", "dir", "depth", "era", "eramode", "forms", "dissolve",
    "step", "lens", "hops", "filters", "event", "node", "item", "visit",
  ];

  function text(value, field) {
    if (typeof value !== "string" || !value.trim() || /[\p{Cc}\p{Cs}\u2028\u2029]/u.test(value)) {
      throw new TypeError("Invalid citation " + field);
    }
    return value;
  }

  function publicText(value, field) {
    text(value, field);
    const url = /\b(?:file:|javascript:|data:|[a-z]+:\/\/)/i;
    const path = /[a-z]:[\\/]|(?:^|[\s("'=])(?:~|\.{0,2})\/\S|\\\\|[\w.-]+[\\/][\w.-]+(?:[\\/]|\.\w+\b)/i;
    if (url.test(value) || path.test(value)) {
      throw new TypeError("Path or URL in citation " + field);
    }
    return value;
  }

  function validSelector(key, value) {
    if (key === "books") {
      return value.split("|").every(name => /^[\p{L}\p{N}][\p{L}\p{N}\p{M} ,.:’'()–·&-]*$/u.test(name));
    }
    if (key === "domain") return /^-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?$/.test(value);
    if (key === "visit") return /^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(value);
    if (key === "step") return /^-?\d+$/.test(value);
    if (key === "depth") return /^[1-4]$/.test(value);
    if (key === "hops") return /^[12]$/.test(value);
    if (key === "era") return /^\d+$/.test(value);
    if (["fit", "alt", "forms", "dissolve"].includes(key)) return /^[01]$/.test(value);
    return /^[\p{L}\p{N}_-][\p{L}\p{N}\p{M}_.: ,-]*$/u.test(value) && !value.includes("..");
  }

  function permalink(route, bible) {
    text(route, "route");
    const path = route.startsWith(base) ? route.slice(base.length) : route;
    if (/^#work\/[a-z][a-z0-9-]*(?:\?(?:mark=[a-z0-9-]+|view=(?:power|lives|feud|war|house|timeline|chronology|atlas|routes|genealogy|network|words)&point=[a-z0-9-]+|view=paths&point=[a-z0-9-]+(?:&stop=[1-9][0-9]*)?))?$/.test(path)) return base + path;
    if (/^#compare\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path)) return base + path;
    const verse = /^(?:bible\.html#|#bible\/)([A-Z1-3]{3})\/([1-9]\d*):([1-9]\d*)$/.exec(path);
    if (verse) {
      const [, code, chapter, number] = verse;
      const lengths = bible?.find(([id]) => id === code)?.[4];
      if (!(Number(number) <= lengths?.[chapter - 1])) throw new RangeError("Unknown Douay-Rheims verse");
      return base + "bible.html#" + code + "/" + chapter + ":" + number;
    }

    const sheet = /^#([a-z0-9]+(?:-[a-z0-9]+)*)(?:\?([^?#]+))?$/.exec(path);
    if (!sheet) throw new TypeError("Unsupported citation route");
    const params = new Map();
    for (const pair of sheet[2]?.split("&") ?? []) {
      const [key, raw, extra] = pair.split("=");
      if (!fields.includes(key) || params.has(key) || !raw || extra !== undefined) {
        throw new TypeError("Invalid citation parameter");
      }
      // Decode once, check decoded IDs, and re-encode for TeX's url package.
      const value = publicText(decodeURIComponent(raw), "selector");
      if (!validSelector(key, value)) {
        throw new TypeError("Invalid citation selector");
      }
      params.set(key, encodeURIComponent(value));
    }
    if (["node", "event", "item", "visit"].filter(key => params.has(key)).length > 1) {
      throw new TypeError("Conflicting citation targets");
    }
    const query = fields.filter(k => params.has(k)).map(k => k + "=" + params.get(k)).join("&");
    return base + "#" + sheet[1] + (query ? "?" + query : "");
  }

  const escapes = { "\\": "\\textbackslash{}", "~": "\\textasciitilde{}", "^": "\\textasciicircum{}" };
  const tex = value => value.replace(/[\\{}$&#%_^~]/g, ch => escapes[ch] ?? "\\" + ch);

  // cite({id, revision, title, locator, route}, bible)
  // For verses pass the public 73-book index (MR.atlasData.bible or bibleIndex()).
  // A tour stop can provide deepLinkHash and source.locator directly.
  function cite(record, bible) {
    const { id, revision, title, locator = record.source?.locator, route = record.deepLinkHash } = record;
    if (!/^[a-z0-9][a-z0-9_-]*$/i.test(text(id, "id"))) throw new TypeError("Invalid citation ID");
    if (!/^[0-9a-f]{40}$/i.test(text(revision, "revision"))) throw new TypeError("Invalid atlas revision");
    publicText(title, "title");
    publicText(locator, "locator");

    const key = "mythograph-" + id.toLowerCase() + "-" + revision.slice(0, 7).toLowerCase();
    const url = record.publicLinks === false ? null : permalink(route, bible);
    // Historical fixtures carry a Git revision. Built readers supply a digest.
    const version = record.contentDigest ? "Content digest (SHA-256, first 160 bits)" : "Atlas revision";
    const note = "Witness " + locator + ". " + version + " " + revision + ".";
    const csl = [{ type: "webpage", id: key, title, author: [{ literal: "Mythograph" }], ...(url ? { URL: url } : {}), note }];
    const bibtex = [
      "@misc{" + key + ",",
      "  author = {{Mythograph}},",
      "  title = {{" + tex(title) + "}},",
      ...(url ? ["  howpublished = {\\url{" + url + "}},"] : []),
      "  note = {" + tex(note) + "}",
      "}",
    ].join("\n");
    return { id: key, permalink: url, bibtex, csl };
  }

  if (typeof module !== "undefined" && module.exports) module.exports = cite;
  else _MR.cite = cite;
})();
