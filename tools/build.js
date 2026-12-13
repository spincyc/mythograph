// An offline file has no fetch, server, CDN or module-loader dependency.
const fs=require("node:fs");
const data=require("./data");
const read=name=>fs.readFileSync("atlas/"+name,"utf8");
const scripts=["cartography.js","journeys.js","reader.js"].map(read).join("\n");
const html=read("index.html")
  .replace("/* STYLES */",()=>data.assets.font+"\n"+read("reader.css"))
  .replace("/* DATA */",()=>JSON.stringify(data).replaceAll("<","\\u003c"))
  .replace("/* LOGIC */",()=>scripts);
fs.writeFileSync("atlas.html",html);
