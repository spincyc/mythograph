const fs = require("node:fs");
const zlib = require("node:zlib");
const read = (path,enc) => fs.readFileSync(path,enc);
const load = name => JSON.parse(read("data/"+name+".json","utf8"));
const uri = (mime, buffer) => "data:"+mime+";base64,"+buffer.toString("base64");

// Periodic value noise on four spatial scales. The exported SVG embeds the tile.
function grain() {
  const size=512, stride=1+size*2, bytes=Buffer.alloc(stride*size);
  let seed=3425;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)-.5;
  function octave(n) {
    const field=Array.from({length:n*n},rand);
    const f=(x,y)=>field[(x%n)+n*(y%n)];
    return (x,y)=>{
      const a=Math.floor(x*=n/size), b=Math.floor(y*=n/size);
      const u=x-a, v=y-b;
      return (1-v)*((1-u)*f(a,b)+u*f(a+1,b))+v*((1-u)*f(a,b+1)+u*f(a+1,b+1));
    };
  }
  const layers=[6,24,64,200].map(octave);
  for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
    const n=layers.reduce((s,f)=>s+f(x,y),rand()*2.7);
    const pos=stride*y+1+2*x;
    bytes[pos]=n>0?255:38; bytes[pos+1]=Math.round(Math.abs(n)*18);
  }
  function chunk(type,payload) {
    const buf=Buffer.alloc(payload.length+12);
    buf.writeUInt32BE(payload.length); buf.write(type,4); payload.copy(buf,8);
    buf.writeUInt32BE(zlib.crc32(buf.subarray(4,-4)),buf.length-4);
    return buf;
  }
  const header=Buffer.alloc(13);
  header.writeUInt32BE(size);header.writeUInt32BE(size,4);header[8]=8;header[9]=4;
  return uri("image/png",Buffer.concat([Buffer.from("89504e470d0a1a0a","hex"),chunk("IHDR",header),
    chunk("IDAT",zlib.deflateSync(bytes)),chunk("IEND",Buffer.alloc(0))]));
}

const font = ["Bold","SemiBoldItalic"].map((face,i)=>
  `@font-face{font-family:Cartographer;src:url(${uri("font/woff2",read("assets/"+face+".woff2"))}) format("woff2");font-weight:700;font-style:${i?"italic":"normal"}}`
).join("")+"/* "+read("assets/OFL.txt","utf8")+" */";
module.exports = {
  places: load("places"),land:load("land"),passages:load("passages"),
  books:["malice","valour","ruin","wrath"].map(load),
  assets:{font, grain:grain(),relief:uri("image/jpeg",read("assets/relief.jpg"))}
};
