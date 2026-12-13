const Journeys = (map => {
  const {round,coords,circle,path,group,rect,text,world} = map;
  const colors=["#a8202e","#164bba","#6a238c"];
  const letter=i=>String.fromCharCode(65+i);
  const color=(i,c)=>c.ink?["#050505","#4a4a4a","#707070"][i]:colors[i];
  function position(data,name) {
    const p=data.places.settlements[name]||data.places.estimates[name];
    if(!p) throw new Error("Unknown stop "+name);
    return p.slice(0,2);
  }
  // Bends only shape a connector. They never become recorded visits.
  function segment(data,a,b,name) {
    const relevant=data.passages.filter(p=>p.from===a&&p.to===b||p.from===b&&p.to===a);
    const passage=relevant.find(p=>p.names?.includes(name))||relevant.find(p=>!p.names);
    const via=passage ? (passage.from===a?passage.via:[...passage.via].reverse()) : [];
    return [position(data,a),...via,position(data,b)];
  }
  function legs(data,route) {
    return route.stops.slice(1).map((end,i)=>segment(data,route.stops[i],end,route.name));
  }
  function bounds(data,routes) {
    if(!routes.length) return world;
    const points=routes.flatMap(r=>[position(data,r.stops[0]),...legs(data,r).flat()]);
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const left=Math.min(...xs),top=Math.min(...ys),w=Math.max(...xs)-left,h=Math.max(...ys)-top;
    const pad=Math.max(36,Math.max(w,h)*.095);
    const width=Math.min(1400,Math.max(176,w+pad*2,(h+pad*2)*1.1));
    const height=Math.min(960,Math.max(120,h+pad*2,width*.58));
    return [Math.min(1400-width,Math.max(0,left+(w-width)/2)),
      Math.min(960-height,Math.max(0,top+(h-height)/2)),width,height].map(round);
  }
  function smooth(points) {
    let d="M"+coords(points[0]);
    for(let j=1;j<points.length-1;j++) {
      const [x,y]=points[j], [u,v]=points[j+1];
      d+="Q"+coords([x,y])+" "+coords([(x+u)/2,(y+v)/2]);
    }
    return d+"L"+coords(points.at(-1));
  }
  function keys(routes) {
    return [...new Set(routes.flatMap(r=>r.stops))];
  }
  // Reserve the town labels first, then search outwards for a free badge position.
  function markers(data,names,unit,c,selection) {
    const r=9.3*unit, blocked=[];
    for (const [name,[x,y,dx,dy,fort]] of Object.entries(data.places.settlements)) {
      const width=name.length*(fort?7.5:6.6);
      const x0=x+dx-(dx<0?width:dx===0?width/2:0);
      blocked.push([x0,y+dy-12,x0+width,y+dy+3],[x-6,y-(fort?12:4),x+6,y+3]);
    }
    const points=names.map(s=>position(data,s));
    points.forEach(([x,y])=>blocked.push([x-2*unit,y-2*unit,x+2*unit,y+2*unit]));
    let leaders="", badges="";
    points.forEach(([x,y],idx)=>{
      let u,v;
      search:for (let dist=1.8*r;dist<10*r+12;dist+=.8*r) {
        for (let i=0;i<16;i++) {
          const t=Math.PI*(i*7-1)/8;
          u=round(x+dist*Math.cos(t));v=round(y+dist*Math.sin(t));
          if (!blocked.some(([a,b,k,h])=>u+r>a&&v+r>b&&u-r<k&&v-r<h)) break search;
        }
      }
      blocked.push([u-r*1.2,v-r*1.2,u+r*1.2,v+r*1.2]);
      const approx=names[idx] in data.places.estimates, chosen=selection===names[idx];
      const fill=chosen?color(0,c):"#202220";
      const lead=`M${x},${y}L${u},${v}`;
      leaders+=path(lead,`stroke="#fff" stroke-width="${unit*3}"`)+path(lead,`stroke="#191919" stroke-width="${unit*1.3}"`)+
        circle(x,y,round(unit*2.8),`fill="${approx?"white":fill}" stroke="${approx?fill:"white"}" stroke-width="${1.3*unit}"`);
      badges+=circle(u,v,r+1.6*unit,'fill="white"')+
        circle(u,v,r,`fill="${approx?"#fff":fill}" stroke="${fill}" stroke-width="${1.65*unit}" ${approx?`stroke-dasharray="${3*unit} ${1.8*unit}"`:""}`)+
        text(letter(idx),u,v+3.9*unit,11*unit,`fill="${approx?fill:"#fff"}"`);
      if(chosen) badges+=circle(x,y,unit*10,`fill="none" stroke="${fill}" stroke-width="${unit*2}"`);
    });
    return group('font-family="Arial,sans-serif" font-weight="700" text-anchor="middle"',leaders+badges);
  }
  function overlay(data,routes,c,unit,active=-1,activeRoute=0) {
    const lines=[];
    routes.forEach((route,i)=>{
      const seen=new Set();
      legs(data,route).forEach((points,index)=>{
        const d=smooth(points), chosen=i===activeRoute&&index+1===active;
        const key=points[0]+"/"+points.at(-1), other=points.at(-1)+"/"+points[0];
        if (!chosen&&(seen.has(key)||seen.has(other))) return;
        seen.add(key);
        const offset=routes.length>1?(i-(routes.length-1)/2)*3.6*unit:0;
        const style=`fill="none" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 ${offset})"`;
        const width=(chosen?4.6:3.2)*unit;
        const dash=[8,3,1.5][i]*unit, gap=[4,4,5][i]*unit;
        const trace=path(d,`stroke="white" stroke-width="${width+2*unit}" opacity=".93"`)+
          path(d,`stroke="${color(i,c)}" stroke-width="${width}" stroke-dasharray="${dash} ${gap}"`);
        lines.push({chosen,markup:group(style,trace)});
      });
    });
    const linework=lines.sort((a,b)=>a.chosen-b.chosen).map(l=>l.markup).join("");
    return {linework, badges:markers(data,keys(routes),unit,c,routes[activeRoute]?.stops[active])};
  }
  function wrap(labels,max) {
    const rows=[];
    for (const item of labels) {
      if (!rows.length || rows.at(-1).length+item.length+5>max) rows.push(item);
      else rows[rows.length-1]+="   /   "+item;
    }
    return rows;
  }
  function caption(data,box,c,title,routes) {
    const [x,y,w,h]=box, names=keys(routes);
    let body=text(title,25,36,25,'font-weight="700"')+text("THE BANISHED LANDS",975,33,13,'text-anchor="end" letter-spacing="2.4"');
    let height=55;
    routes.forEach((route,i)=>{
      const record=route.stops.map(name=>letter(names.indexOf(name))+"  "+name+(name in data.places.estimates?" *":""));
      body+=text(route.name,25,height+14,18,`font-weight="bold" fill="${color(i,c)}"`);
      height+=37;
      for(const line of wrap(record,100)) {
        body+=text(line,25,height,15);height+=22;
      }
      height+=5;
    });
    if (routes.length) {
      body+=text("* Approximate location. Dashed lines link reported stops in reading order. The paths between them are estimates.",25,height+3,14);
      height+=23;
    }
    return {height:height*w/1000,body:group(`transform="translate(${x} ${y+h}) scale(${w/1000})" fill="${c.pen}" font-family="Arial, sans-serif"`,
      rect(0,0,1000,height,`fill="${c.paper}"`)+rect(0,0,1000,2)+body)};
  }
  function sheet(data,p,box,title,routes=[],size=8400) {
    const unit=Math.min(1.24,Math.max(.27,Math.max(box[2],box[3])/930));
    const {linework,badges}=overlay(data,routes,p.c,unit);
    const full=box.every((n,i)=>world[i]===n)&&!routes.length;
    const footer=full?{height:0,body:""}:caption(data,box,p.c,title,routes);
    const print=[...box];print[3]+=footer.height;
    const scale=Math.min(1,.32+box[2]/1250);
    const art=full?p.ground+p.labels:p.terrainLayer+linework+p.labelsAt(box,scale)+badges;
    const body=`<defs><clipPath id="frame">${rect(...box)}</clipPath></defs>`+
      group('clip-path="url(#frame)"',art)+footer.body;
    return map.svg(body,print,p.font,size,title+" · "+routes.map(r=>r.name).join(", "));
  }
  return {sheet,position,legs,bounds,overlay,keys,letter,color};
})(typeof module!=="undefined"?require("./cartography"):Cartography);
if (typeof module!=="undefined") module.exports=Journeys;
