// Write complete, self-contained SVGs so sheets remain usable outside the reader.
const fs=require("node:fs");
const path=require("node:path");
const data=require("./data");
const map=require("../atlas/cartography");
const journeys=require("../atlas/journeys");
const folder=process.argv[2]||"maps";
const slug=s=>s.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const seen=new Set();
function save(file,content) {
  if (seen.has(file)) throw Error("Duplicate output "+file);
  seen.add(file);
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,content);
}
for(const style of Object.keys(map.styles)) {
  const p=map.plate(data,style);
  const draw=(box,name,routes)=>journeys.sheet(data,p,box,name,routes);
  const root=folder+"/"+style+"/";
  save(root+"banished-lands.svg",draw(map.world,"The Banished Lands"));
  for (const [name,box] of Object.entries(data.places.regions)) {
    save(root+"regions/"+slug(name)+".svg",draw(box,name));
  }
  data.books.forEach((book,i)=>{
    const prefix=root+(i+1)+"-"+slug(book.title)+"/";
    for(const r of book.routes) {
      const file=prefix+(r.members?"groups/":"individuals/")+slug(r.name)+".svg";
      save(file,draw(journeys.bounds(data,[r]),book.title,[r]));
    }
  });
  console.log("Completed "+style);
}
console.log(seen.size+" sheets written to "+folder);
