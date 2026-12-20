const blockedDomains = [
  "supersummary.com", "litcharts.com", "sparknotes.com", "shmoop.com",
  "gradesaver.com", "en.wikipedia.org", "reddit.com",
  "libris.ro", "pdfcoffee.com", "oceanofpdf.com", "dokumen.pub",
  "scribd.com", "anyflip.com",
];
function weakDomain(url) {
  if (typeof url !== "string") return null;
  if (url.startsWith("//")) url = "https:" + url;
  else if (/^[\w.-]+\.[a-z]{2,}\b/i.test(url)) url = "https://" + url;
  url = url.replace(/[,;:)\]}]+$/, "");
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
  // Consume each complete URL so a hostname mentioned only in a query
  // string cannot be mistaken for a second citation. Printed references
  // sometimes omit the scheme or put the link in parentheses.
  const links = typeof source === "string" && source.match(/(?:https?:)?\/\/[^\s<>"\x60]+|(?<![\w.@-])[\w.-]+\.[a-z]{2,}\b(?:[/?#][^\s<>"\x60]*)?/gi);
  return (links || [source]).filter(weakDomain);
}

module.exports = { weakDomain, weakLinks };
