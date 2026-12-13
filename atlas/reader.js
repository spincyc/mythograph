(() => {
  const data=atlasData, map=Cartography, trips=Journeys;
  const {esc,world}=map;
  const $=id=>document.getElementById(id);
  const view=$("viewport"), stage=$("surface");
  const cache=new Map(), urls=new Map();
  let style="parchment", book=null, routes=[], current=-1, frame=world, activeRoute=0;
  let x=0,y=0,scale=1,fitted=1,raf=0,last="";
  const urlFor=svg=>URL.createObjectURL(new Blob([svg],{type:"image/svg+xml;charset=utf-8"}));
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const plate=()=>cache.get(style);
  const option=(value,name)=>`<option value="${esc(value)}">${esc(name)}</option>`;
  function display() {
    raf=0;
    const width=1400*scale,height=960*scale;
    // Keep at least a strip of map on screen, including after a pinch.
    x=clamp(x,Math.min(0,view.clientWidth*.22-width),view.clientWidth*.78);
    y=clamp(y,Math.min(0,view.clientHeight*.22-height),view.clientHeight*.78);
    Object.assign(stage.style,{left:x+"px",top:y+"px",width:width+"px",height:height+"px"});
    $("percent").value=Math.round(100*scale/fitted)+"%";
    const factor=clamp(Math.round(16/scale)/16,.12,1.55);
    const labelScale=clamp(Math.round((.32+factor*.68)*12)/12,.4,1);
    const key=[style,factor,labelScale,routes.map(r=>r.name),current,activeRoute].join("|");
    if(last!==key) {
      const p=plate();
      const {linework,badges}=trips.overlay(data,routes,p.c,factor,current,activeRoute);
      $("overlay").innerHTML="<defs>"+p.symbols+"</defs>"+linework+p.labelsAt(world,labelScale)+badges;
      last=key;
    }
  }
  function schedule() {
    if(!raf) raf=requestAnimationFrame(display);
  }
  function fit(box=frame) {
    const pad=view.clientWidth<620?10:21;
    const w=view.clientWidth-2*pad, h=view.clientHeight-2*pad-42;
    fitted=Math.min(w/1400,h/960);
    scale=Math.min(w/box[2],h/box[3],32*fitted);
    x=pad+w/2-(box[0]+box[2]/2)*scale;
    y=pad+h/2-(box[1]+box[3]/2)*scale;
    schedule();
  }
  function zoom(factor,u=view.clientWidth/2,v=view.clientHeight/2) {
    const s=clamp(scale*factor,fitted*.65,fitted*44);
    x=u-(u-x)*s/scale; y=v-(v-y)*s/scale;scale=s;schedule();
  }
  function setStyle(next) {
    style=next;
    $("base").src=urls.get(style);
    $("base").alt=map.styles[style]+" map of the Banished Lands";
    for (const button of $("styles").children) button.setAttribute("aria-pressed",button.dataset.id===next);
    $("key").querySelector(".keep").textContent=next==="relief"?"◉":"♜";
    renderNotes();
    schedule();
  }
  for(const [id,label] of Object.entries(map.styles)) {
    const p=map.plate(data,id);
    cache.set(id,p);
    urls.set(id,urlFor(map.svg(p.ground,world,p.font)));
    const thumb=urlFor(map.svg(p.terrainLayer,[250,518,204,120],p.font,260));
    const button=document.createElement("button");
    button.dataset.id=id;
    button.innerHTML=`<img alt="" src="${thumb}">${label}`;
    button.onclick=()=>setStyle(id);
    $("styles").append(button);
  }
  const areas=Object.keys(data.places.regions);
  $("area").innerHTML=option("","All regions")+
    areas.sort().map(name=>option(name,name)).join("");
  $("area").onchange=()=>{
    frame=data.places.regions[$("area").value]||world;
    fit();
  };
  function populate(select,omit="") {
    const list=book.routes.filter(r=>r.name!==omit);
    const options=items=>items.sort((a,b)=>a.name.localeCompare(b.name))
      .map(r=>option(r.name,r.name+(r.stops.length===1?"  ·  1 pin":""))).join("");
    select.innerHTML='<optgroup label="Individuals">'+options(list.filter(r=>!r.members))+
      '</optgroup><optgroup label="Groups">'+options(list.filter(r=>r.members))+'</optgroup>';
  }
  function setBook(next) {
    const name=routes[0]?.name,second=routes[1]?.name;
    book=next;
    const lookup=name=>book.routes.find(r=>r.name===name);
    routes=book?[lookup(name)||book.routes[0]]:[];
    if (book&&second&&lookup(second)&&routes[0].name!==second) routes.push(lookup(second));
    for (const [i,button] of [...$("books").children].entries())
      button.setAttribute("aria-pressed",data.books[i]===book);
    $("picker").hidden=$("record").hidden=$("clear").hidden=!book;
    $("warning").hidden=$("key").hidden=!!book;
    $("limits").innerHTML=book?"<h4>"+esc(book.title)+"</h4><p>"+esc(book.limits)+"</p>":"";
    if(book) {
      populate($("person"));
      $("person").value=routes[0].name;
    }
    refresh();
  }
  function refresh(){
    current=-1;activeRoute=0;last="";
    $("area").value="";
    $("extra").hidden=routes.length<2;
    $("compare").textContent=routes.length<2?"+ Compare":"Remove comparison";
    if(routes[1]) {
      populate($("other"),routes[0].name);
      $("other").value=routes[1].name;
    }
    renderNotes();
    frame=trips.bounds(data,routes);
    fit();
  }
  function renderNotes(){
    const names=trips.keys(routes);
    const css=i=>`style="--route:${trips.color(i,plate().c)}"`;
    $("legend").innerHTML=routes.map((r,i)=>`<span class="legend-item" ${css(i)}>${esc(r.name)}</span>`).join("");
    $("record").innerHTML=routes.map((r,i)=>{
      const stops=r.stops.map((s,j)=>{
        const approx=s in data.places.estimates;
        return `<button data-route="${i}" data-index="${j}" class="${activeRoute===i&&current===j?"selected":""}">
          <b class="${approx?"approx":""}">${trips.letter(names.indexOf(s))}</b>${esc(s)}${approx?"<small>est.</small>":""}</button>`;
      }).join("");
      const refs=r.refs.map(idx=>{
        const url=new URL(book.sources[idx]);
        return `<a target="_blank" rel="noopener" href="${esc(url.href)}">${idx+1}. ${esc(url.hostname.replace("www.",""))}</a>`;
      }).join("");
      return `<article class="entry" ${css(i)}>
        <h3><span class="line"></span>${esc(r.name)}</h3>
        ${r.members?"<p class='members'>"+esc(r.members.join(", "))+"</p>":""}
        <p>${esc(r.note)}</p>
        <p>${r.stops.length>1?"Estimated path · "+r.stops.length+" stops":"One documented location"}</p>
        <div class="stops">${stops}</div>
        <details><summary>Sources &amp; coverage</summary><p>${esc(book.limits)}</p>${refs}</details>
      </article>`;
    }).join("");
  }
  $("record").onclick=e=>{
    const btn=e.target.closest("[data-index]");
    if(!btn) return;
    $("record").querySelector(".selected")?.classList.remove("selected");
    btn.classList.add("selected");
    current=Number(btn.dataset.index);activeRoute=Number(btn.dataset.route);
    const stop=routes[activeRoute].stops[current];
    const [a,b]=trips.position(data,stop);
    fit([a-85,b-57,170,114]);
  };
  for(const [i,b] of data.books.entries()) {
    const button=document.createElement("button");
    button.innerHTML="<b>"+["I","II","III","IV"][i]+"</b>"+esc(b.title);
    button.onclick=()=>setBook(book===b?null:b);
    $("books").append(button);
  }
  $("person").onchange=()=>{
    const next=book.routes.find(r=>r.name===$("person").value);
    if(next===routes[1]) routes[1]=routes[0];
    routes[0]=next;refresh();
  };
  $("other").onchange=()=>{
    routes[1]=book.routes.find(r=>r.name===$("other").value);refresh();
  };
  $("compare").onclick=()=>{
    if(routes.length===2) routes.pop();
    else routes.push(book.routes.find(r=>r!==routes[0]&&r.stops.length>1));
    refresh();
  };
  $("clear").onclick=()=>setBook(null);

  const pointers=new Map();
  const distance=([a,b])=>Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  const center=(ps,k)=>(ps[0][k]+ps.at(-1)[k])/2;
  const pointer=e=>({x:e.clientX-view.getBoundingClientRect().left,y:e.clientY-view.getBoundingClientRect().top});
  view.onpointerdown=e=>{
    if(e.button!==0||pointers.size>=2) return;
    view.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,pointer(e));
  };
  view.onpointermove=e=>{
    if(!pointers.has(e.pointerId)) return;
    const before=[...pointers.values()];
    pointers.set(e.pointerId,pointer(e));
    const after=[...pointers.values()];
    const u=center(before,"x"),v=center(before,"y");
    if(before.length===2) zoom(distance(after)/distance(before),u,v);
    x+=center(after,"x")-u;y+=center(after,"y")-v;schedule();
  };
  view.onlostpointercapture=view.onpointercancel=view.onpointerup=e=>pointers.delete(e.pointerId);
  view.ondblclick=e=>zoom(1.8,pointer(e).x,pointer(e).y);
  view.addEventListener("wheel",e=>{
    e.preventDefault();
    const p=pointer(e);
    zoom(Math.exp(clamp(-e.deltaY*(e.deltaMode?.04:.002),-.8,.8)),p.x,p.y);
  },{passive:false});
  $("in").onclick=()=>zoom(1.5);
  $("out").onclick=()=>zoom(1/1.5);
  $("reset").onclick=()=>fit();
  view.onkeydown=e=>{
    const f={ArrowRight:()=>x-=48,ArrowLeft:()=>x+=48,ArrowUp:()=>y+=48,ArrowDown:()=>y-=48,
      "+":()=>zoom(1.5),"=":()=>zoom(1.5),"-":()=>zoom(1/1.5),Home:()=>fit()}[e.key];
    if(f){e.preventDefault();f();schedule();}
  };
  const observer=new ResizeObserver(()=>fit());
  observer.observe(view);
  $("guide").onclick=()=>$("info").showModal();
  document.querySelectorAll(".close").forEach(b=>b.onclick=()=>b.closest("dialog").close());
  $("export").onclick=()=>{
    $("status").textContent="";
    $("description").textContent=[map.styles[style],book?.title,...routes.map(r=>r.name)].filter(Boolean).join(" · ");
    $("framing").innerHTML=($("area").value?option("region",$("area").value):"")+
      (routes.length?option("journey","Full journey"):"")+option("world","All regions")+option("view","Current view");
    $("save").showModal();
  };
  function crop() {
    const w=1400,h=960;
    const a=clamp(-x/scale,0,w), b=clamp(-y/scale,0,h);
    return [a,b,clamp((view.clientWidth-x)/scale,0,w)-a,clamp((view.clientHeight-y)/scale,0,h)-b];
  }
  async function png(svg) {
    const url=urlFor(svg), img=new Image();
    try {
      img.src=url;await img.decode();
      const canvas=document.createElement("canvas");
      canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
      canvas.getContext("2d").drawImage(img,0,0);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
      if(!blob) throw Error("No PNG produced");
      return URL.createObjectURL(blob);
    } finally {URL.revokeObjectURL(url);}
  }
  $("saveFile").onclick=async()=>{
    const format=$("format").value,mode=$("framing").value;
    const box={region:frame,journey:trips.bounds(data,routes),world,view:crop()}[mode];
    const subject=mode==="region"?$("area").value:mode==="view"?"Detail":"";
    const title=[book?.title,subject].filter(Boolean).join(" · ")||"The Banished Lands";
    const filename=[title,...routes.map(r=>r.name),style].join("-").toLowerCase().replace(/[^a-z0-9]+/g,"-");
    $("saveFile").disabled=true;
    $("status").textContent="Rendering map…";
    try {
      const svg=trips.sheet(data,plate(),box,title,routes,Number(format)||8400);
      const a=document.createElement("a");
      a.href=format==="svg"?urlFor(svg):await png(svg);
      a.download=filename+"."+(format==="svg"?"svg":"png");
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      $("status").textContent="Download started.";
    } catch(error) {
      console.error(error);
      $("status").textContent="This browser could not render the image. Try SVG or a smaller PNG.";
    } finally {$("saveFile").disabled=false;}
  };
  setStyle(style);
  setBook(null);
})();
