// Private, single-edition pilot for docs/the-door.html. The review in
// research/expansion-v6/story-of-an-hour.json pins the story separately
// from the changing page furniture on the Society site.
const DoorPassage = (() => {
  const source = "https://www.katechopin.org/story-hour/";
  const marks = [
    "care", "office", "retreat", "chair", "square", "west", "sob", "gaze", "approach",
    "resist", "whisper", "joy", "funeral", "will", "love", "freedom", "keyhole",
    "answer", "years", "stairs", "return", "late", "doctors",
  ];
  const bodyDigest = "de4c84234b25796f9739d8760bbdb26db6170868722950ad8bb91d3a011bf280";
  const replyDigest = "db49dde07a8050b3baa08eb0f7e49fd6d1e76bc00b6b8416e7aa997725609884";
  const reply = "“Go away. I am not making myself ill.” No; she was drinking in a very elixir of life through that open window.";

  const entries = marks.map((id, i) => {
    const n = i + 1;
    const parts = ["story-of-an-hour", "society", "the-door", "item:" + id, "paragraph:" + n];
    return {
      n, mark: "#" + id, read: "#v1/" + parts.map(encodeURIComponent).join("/"),
      locator: "Society text · ¶ " + n + " · archived HTML line " + (629 + n),
      source,
    };
  });

  // Match whole, canonical addresses. Neither a mark nor a hash can
  // choose a different source, a path or a range of text.
  function resolve(hash) {
    return entries.find(e => e.mark === hash || e.read === hash);
  }

  async function digest(text) {
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
  }

  async function open(n, html = null) {
    const entry = entries.find(e => e.n === n);
    if (!entry) throw new RangeError("Unknown paragraph");
    const unavailable = { ...entry, text: null, status: "changed" };
    if (html === null && n !== 18) return { ...unavailable, status: "reference" };
    if (!globalThis.crypto?.subtle) return { ...unavailable, status: "unverified" };
    if (html === null) {
      if (await digest(reply) !== replyDigest) return unavailable;
      return { ...entry, text: reply, status: "verified" };
    }
    // The reviewed export has one plain paragraph per line, without
    // nested markup or entities. Never import external HTML into the DOM.
    const lines = html.split(/\r?\n/).slice(629, 652);
    const paragraphs = lines.map(line => /^<p style="text-align: justify;">([^<]+)<\/p>$/.exec(line)?.[1]);
    if (paragraphs.length !== entries.length || paragraphs.some(p => !p) ||
        await digest(paragraphs.join("\n")) !== bodyDigest) return unavailable;
    return { ...entry, text: paragraphs[n - 1], status: "verified" };
  }

  return { entries, resolve, open };
})();
if (typeof module !== "undefined") module.exports = DoorPassage;
