const blockedDomains = ["supersummary.com", "litcharts.com", "sparknotes.com", "shmoop.com",
  "gradesaver.com", "en.wikipedia.org", "reddit.com"];
function weakDomain(url) {
  if (!URL.canParse(url)) return null;
  const { hostname, pathname } = new URL(url);
  const host = hostname.replace(/\.$/, "");
  const matches = domain => host === domain || host.endsWith("." + domain);
  // Goodreads also hosts primary sources, including authors’ own blog posts.
  if (matches("goodreads.com") && /\/book\/show(?:\/|$)/i.test(pathname.replace(/%([0-9a-f]{2})/gi,
    (_, n) => String.fromCharCode(parseInt(n, 16))))) return "goodreads.com/book/show/";
  return blockedDomains.find(matches) || null;
}

// A printed locator can include a link, and some legacy records carry a
// second address after an editorial note. Inspect each separately.
function weakLinks(source) {
  const links = typeof source === "string" && source.match(/https?:\/\/[^\s<>"\x60]+/gi);
  return (links || [source]).filter(weakDomain);
}

module.exports = { weakDomain, weakLinks };
