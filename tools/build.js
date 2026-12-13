// An offline file has no fetch, server, CDN or module-loader dependency.
const fs = require("node:fs");
const data = require("./data").library(process.argv.length > 2 ? process.argv.slice(2) : undefined);
const read = (name) => fs.readFileSync("atlas/" + name, "utf8");
const scripts = ["cartography.js", "journeys.js", "reader.js"].map(read).join("\n");
const html = read("index.html")
  .replace("/* STYLES */", () => data.shared.font + "\n" + read("reader.css"))
  .replace("/* DATA */", () => JSON.stringify(data).replaceAll("<", "\\u003c"))
  .replace("/* LOGIC */", () => scripts);
fs.writeFileSync("atlas.html", html);
