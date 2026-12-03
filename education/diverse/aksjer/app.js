const companies = {TSLA:"Tesla",AAPL:"Apple",MSFT:"Microsoft",AMZN:"Amazon",GOOGL:"Alphabet",NVDA:"Nvidia",NFLX:"Netflix",SPOT:"Spotify",F:"Ford",KO:"Coca-Cola",WMT:"Walmart",MCD:"McDonald’s",JPM:"JPMorgan Chase"};
const el = id => document.getElementById(id);
const company = el("company"), from = el("from"), to = el("to"), chart = el("chart");
const ranges = [...document.querySelectorAll("[data-years]")];
const number = new Intl.NumberFormat("nb-NO",{maximumFractionDigits:2});
const pct = value => number.format(100 * value) + " %";
let rows = [], visible = [], activeRange = 0;
for (const [symbol,name] of Object.entries(companies)) company.add(new Option(name+" ("+symbol+")",symbol));

const startHandle = el("startHandle"), endHandle = el("endHandle");
const navigatorBox = startHandle.parentElement;
const day = date => Date.parse(date+"T00:00:00Z") / 86400000;
const isoDay = value => new Date(value*86400000).toISOString().slice(0,10);

function prepareOverview() {
  const first = day(rows[0].date), last = day(rows.at(-1).date);
  const prices = rows.map(row=>row.price);
  const low = Math.min(...prices), span = Math.max(...prices)-low || 1;
  const path = rows.map((row,index)=>{
    const x = 1000*(day(row.date)-first)/(last-first || 1);
    const y = 53-50*(row.price-low)/span;
    return (index?"L":"M")+x.toFixed(1)+" "+y.toFixed(1);
  });
  el("history").setAttribute("d",path.join(" "));
  for(const handle of [startHandle,endHandle]){
    handle.min=first;handle.max=last;handle.disabled=false;
  }
}
function syncOverview() {
  if(!rows.length) return;
  const min = Number(startHandle.min), span = Number(startHandle.max)-min || 1;
  startHandle.value=day(from.value); endHandle.value=day(to.value);
  navigatorBox.style.setProperty("--left",100*(startHandle.value-min)/span+"%");
  navigatorBox.style.setProperty("--right",100*(endHandle.max-endHandle.value)/span+"%");
  navigatorBox.classList.toggle("near", (endHandle.value-startHandle.value)/span*navigatorBox.clientWidth<22);
  for(const [handle,field,label] of [[startHandle,from,"startCaption"],[endHandle,to,"endCaption"]]){
    el(label).textContent=field.value;handle.setAttribute("aria-valuetext",field.value);
  }
}
function setBoundary(field,date) {
  if(!rows.length) return;
  const lower = field===from ? rows[0].date : from.value;
  const upper = field===to ? rows.at(-1).date : to.value;
  field.value = !date || date<lower ? lower : date>upper ? upper : date;
  activeRange=null;render();
}
startHandle.oninput=()=>setBoundary(from,isoDay(startHandle.valueAsNumber));
endHandle.oninput=()=>setBoundary(to,isoDay(endHandle.valueAsNumber));

function describe(r) {
  el("detail").textContent = r.date+" · "+number.format(r.price)+" USD"+(r.change===null?"":" · "+pct(r.change)+" fra forrige sluttkurs")+(r.open?" · foreløpig":"");
}
function render() {
  syncOverview();
  ranges.forEach(b=>b.setAttribute("aria-pressed",Number(b.dataset.years)===activeRange));
  visible = rows.filter(r=>r.date>=from.value && r.date<=to.value);
  chart.replaceChildren();
  for(const id of ["gain","worst","count"]) el(id).textContent="–";
  if (!visible.length) {el("detail").textContent="Ingen handelsdager i valgt periode.";return;}
  const closed = visible.filter(r=>!r.open);
  const changes = closed.map(r=>r.change).filter(v=>v!==null);
  const limit = Number(el("threshold").value)/100;
  const hits = closed.filter(r=>r.change!==null && r.change<=-limit);
  if(closed.length>1) el("gain").textContent=pct(closed.at(-1).price/closed[0].price-1);
  if(changes.length) el("worst").textContent=pct(Math.min(0,...changes));
  el("count").textContent=hits.length;
  const hi=Math.max(...visible.map(r=>r.price))*1.03;
  const lo=Math.min(...visible.map(r=>r.price))*.97;
  const x=i=>70+810*i/Math.max(1,visible.length-1);
  const y=p=>265-245*(p-lo)/(hi-lo || 1);
  function add(tag, attrs, label) {
    const node=document.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
    if(label) node.textContent=label;
    chart.append(node);
  }
  for(let i=0;i<5;i++){
    const price=lo+(hi-lo)*i/4, level=y(price);
    add("line",{x1:70,x2:880,y1:level,y2:level,stroke:"#d8e2e6"});
    add("text",{x:62,y:level+5,"text-anchor":"end",fill:"#526673"},number.format(price));
  }
  const points=[];
  visible.forEach((r,i)=>{if(!r.open) points.push(x(i).toFixed(2)+","+y(r.price).toFixed(2));});
  add("polyline",{points:points.join(" "),fill:"none",stroke:"#007884","stroke-width":2});
  visible.forEach((r,i)=>{
    if(r.open || visible.length===1 || (el("marks").checked && r.change!==null && r.change<=-limit))
      add("circle",{cx:x(i),cy:y(r.price),r:3.5,fill:r.open?"#6954ae":r.change<=-limit?"#b74621":"#007884"});
  });
  add("text",{x:70,y:300},visible[0].date);
  if(visible.length>1) add("text",{x:880,y:300,"text-anchor":"end"},visible.at(-1).date);
  describe(visible.at(-1));
}
function range(years) {
  if(!rows.length) return;
  activeRange=years;
  const last=rows.at(-1).date, start=new Date(last+"T12:00:00Z");
  start.setUTCFullYear(start.getUTCFullYear()-years);
  const first=rows[0].date;
  from.value=years && start.toISOString().slice(0,10)>first?start.toISOString().slice(0,10):first;
  to.value=last;render();
}
async function load() {
  const symbol=company.value, path="data/"+symbol+".csv";
  rows=[];render();
  startHandle.disabled=endHandle.disabled=true;
  el("history").removeAttribute("d");
  el("startCaption").textContent=el("endCaption").textContent="";
  el("title").textContent=companies[symbol];
  el("detail").textContent="Laster kurser …";
  el("download").href=path;el("source").href="https://finance.yahoo.com/quote/"+symbol+"/history/";
  try {
    const response=await fetch(path);
    if(!response.ok) throw Error();
    const csv=await response.text();
    if(company.value!==symbol) return;
    let previous=null;
    rows=csv.trim().split(/\r?\n/).slice(1).map(line=>{
      const fields=line.split(","), price=Number(fields[4]);
      const change=previous===null?null:price/previous-1;
      previous=price;
      return {date:fields[0],price,change,open:fields[7]==="provisional"};
    });
    for(const field of [from,to]) {field.min=rows[0].date;field.max=rows.at(-1).date;}
    prepareOverview();range(0);
  } catch {if(company.value===symbol) el("detail").textContent="Kunne ikke laste kursene. Prøv igjen.";}
}
company.onchange=load;
for(const field of [from,to]) field.onchange=()=>setBoundary(field,field.value);
for(const b of ranges) b.onclick=()=>range(Number(b.dataset.years));
el("marks").onchange=el("threshold").onchange=render;
chart.onpointermove=event=>{
  if(!visible.length)return;
  const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(chart.getScreenCTM().inverse());
  describe(visible[Math.max(0,Math.min(visible.length-1,Math.round((p.x-70)/810*(visible.length-1))))]);
};
chart.onpointerleave=()=>{if(visible.length) describe(visible.at(-1));};
load();
