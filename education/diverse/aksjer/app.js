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

let logarithmic=false;
const scalePrice = price => logarithmic ? Math.log(price) : price;
const unscalePrice = value => logarithmic ? Math.exp(value) : value;
el("logScale").onclick=()=>{
  logarithmic=!logarithmic;
  el("logScale").setAttribute("aria-pressed",String(logarithmic));
  if(rows.length){prepareOverview();render();}
};
function prepareOverview() {
  const first = day(rows[0].date), last = day(rows.at(-1).date);
  const prices = rows.map(row=>scalePrice(row.price));
  const low = Math.min(...prices), span = Math.max(...prices)-low || 1;
  const path = rows.map((row,index)=>{
    const x = 1000*(day(row.date)-first)/(last-first || 1);
    const y = 53-50*(scalePrice(row.price)-low)/span;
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

// Use history before the visible range so moving a date handle cannot invent an event.
function classifyCrashes() {
  const sessions=Number(el("window").value);
  const threshold=el("threshold").valueAsNumber/100;
  const valid=el("threshold").validity.valid && Number.isFinite(threshold);
  let previousHit=false;
  for(let i=0;i<rows.length;i++){
    const row=rows[i];
    row.drop=null;
    row.crash=false;
    if(i<sessions || row.open || !valid) continue;
    let peak=rows[i-1].price;
    for(let j=i-sessions;j<i-1;j++) peak=Math.max(peak,rows[j].price);
    row.drop=1-row.price/peak;
    const hit=row.drop+1e-12>=threshold;
    row.crash=hit && !previousHit;
    previousHit=hit;
  }
}
function drawDateAxis(add,x) {
  const first=visible[0].date, last=visible.at(-1).date;
  const years=Number(last.slice(0,4))-Number(first.slice(0,4));
  const width=chart.getBoundingClientRect().width || 900;
  const capacity=Math.max(3,Math.min(16,Math.floor(width/57)));
  const compact=width<520;
  const monthLabel=new Intl.DateTimeFormat("nb-NO",{month:"short",timeZone:"UTC"});
  const shortDate=new Intl.DateTimeFormat("nb-NO",{day:"numeric",month:"short",timeZone:"UTC"});
  let previousRight = -Infinity;
  function tick(index,label) {
    const position=x(index);
    const halfWidth=String(label).length*(compact?23:15)*0.34;
    if(position-halfWidth<previousRight+8)return;
    previousRight=position+halfWidth;
    add("line",{x1:position,x2:position,y1:265,y2:272,stroke:"#78909b"});
    add("text",{x:position,y:295,"text-anchor":"middle",fill:"#486174","font-size":compact?23:15},label);
  }
  el("axisName").textContent=years>=3?"År":"Dato";
  if(years>=3) {
    const step=[1,2,5,10,20,25,50].find(n=>years/n<=capacity) || 100;
    let previous=0;
    visible.forEach((row,i)=>{
      const year=Number(row.date.slice(0,4));
      if(year!==previous && year%step===0) tick(i,String(year));
      previous=year;
    });
  } else if(day(last)-day(first)>100) {
    const months=(day(last)-day(first))/30.44;
    const step=[1,2,3,6,12].find(n=>months/n<=capacity) || 12;
    let previous="";
    visible.forEach((row,i)=>{
      const month=row.date.slice(0,7);
      if(month!==previous && (Number(month.slice(5))-1)%step===0){
        const label=month.endsWith("-01") || step===12 ? month.slice(0,4) : monthLabel.format(new Date(row.date));
        tick(i,label);
      }
      previous=month;
    });
  } else {
    const count=Math.min(visible.length,capacity,6);
    for(let i=0;i<count;i++){
      const index=Math.round(i*(visible.length-1)/Math.max(1,count-1));
      tick(index,shortDate.format(new Date(visible[index].date)));
    }
  }
}
const milestones = {TSLA:[
  ["2016-11-21","Oppkjøpet av SolarCity ble fullført","https://www.sec.gov/Archives/edgar/data/1318605/000156459017003118/tsla-10k_20161231.htm"],
  ["2020-08-31","Aksjesplitt · 5 for 1","https://ir.tesla.com/press-release/tesla-announces-five-one-stock-split"],
  ["2022-08-25","Aksjesplitt · 3 for 1","https://ir.tesla.com/press-release/tesla-announces-three-one-stock-split"]
]};
let measuring=false, samples=[];
let gesture=null;
function drawYearRuler(){
  const ruler=el("yearRuler");
  ruler.replaceChildren();
  if(!rows.length)return;
  const first=rows[0].date, last=rows.at(-1).date;
  const start=Number(first.slice(0,4)), end=Number(last.slice(0,4));
  const width=ruler.clientWidth, span=day(last)-day(first)||1;
  const step=[1,2,5,10,20,50].find(n=>n*width/Math.max(1,end-start)>=48)||100;
  let rightEdge=-100;
  for(let year=start;year<=end;year++){
    const date=year+"-01-01";
    const fraction=Math.max(0,(day(date)-day(first))/span);
    const tick=document.createElement("span");
    tick.style.left=(fraction*100)+"%";
    ruler.append(tick);
    const pos=Math.max(19,Math.min(width-19,fraction*width));
    if(year!==start && year!==end && (year%step || pos+42>width-19))continue;
    if(pos-rightEdge<20)continue;
    const button=document.createElement("button");
    button.textContent=year;
    button.title="Vis "+year;
    button.style.left=pos+"px";
    button.onclick=()=>{
      activeRange=null;
      from.value=date<first?first:date;
      to.value=year+"-12-31">last?last:year+"-12-31";
      render();
    };
    ruler.append(button);
    rightEdge=pos+19;
  }
}
function measurementSummary(first,last){
  const start=new Date(first.date+"T00:00:00Z");
  const end=new Date(last.date+"T00:00:00Z");
  let years=end.getUTCFullYear()-start.getUTCFullYear();
  function anniversary(count){
    const date=new Date(start);
    date.setUTCFullYear(start.getUTCFullYear()+count);
    if(date.getUTCMonth()!==start.getUTCMonth()) date.setUTCDate(0);
    return date;
  }
  if(anniversary(years)>end) years--;
  const days=(end-anniversary(years))/86400000;
  const duration=[];
  if(years) duration.push(years+" år");
  if(days || !years) duration.push(days+(days===1?" dag":" dager"));
  const change=last.price/first.price-1;
  return duration.join(" og ")+" · "+(change>0?"+":"")+pct(change);
}
function updateMeasurement(){
  el("measure").setAttribute("aria-pressed",String(measuring));
  if(!measuring){el("reading").textContent="Dra i grafen for å måle kursendringen.";return;}
  const sorted=[...samples].sort((a,b)=>a.date.localeCompare(b.date));
  const point=r=>r.date+" · "+number.format(r.price)+" USD"+(r.open?" (foreløpig)":"");
  el("reading").textContent=sorted.length===2 ? point(sorted[0])+" → "+point(sorted[1])+" · "+measurementSummary(sorted[0],sorted[1]) :
    sorted.length ? point(sorted[0])+" · Velg andre punkt" : "Dra i grafen eller velg to punkter.";
}
el("measure").onclick=()=>{measuring=!measuring;samples=[];render();};
function render() {
  el("tip").hidden=true;
  syncOverview();
  samples=samples.filter(r=>r.date>=from.value && r.date<=to.value);
  updateMeasurement();
  el("eventList").replaceChildren();
  el("events").hidden=true;
  ranges.forEach(b=>b.setAttribute("aria-pressed",Number(b.dataset.years)===activeRange));
  visible = rows.filter(r=>r.date>=from.value && r.date<=to.value);
  chart.replaceChildren();
  for(const id of ["gain","worst","count"]) el(id).textContent="–";
  if (!visible.length) {el("detail").textContent="Ingen handelsdager i valgt periode.";return;}
  const closed = visible.filter(r=>!r.open);
  const changes = closed.map(r=>r.change).filter(v=>v!==null);
  const hits = closed.filter(r=>r.crash);
  if(closed.length>1) el("gain").textContent=pct(closed.at(-1).price/closed[0].price-1);
  if(changes.length) el("worst").textContent=pct(Math.min(0,...changes));
  el("count").textContent=el("threshold").value && el("threshold").validity.valid ? hits.length : "–";
  const hi=Math.max(...visible.map(r=>r.price))*1.03;
  const lo=Math.min(...visible.map(r=>r.price))*.97;
  const x=i=>70+810*i/Math.max(1,visible.length-1);
  const bottom=scalePrice(lo), top=scalePrice(hi);
  const y=p=>265-245*(scalePrice(p)-bottom)/(top-bottom || 1);
  function add(tag, attrs, label) {
    const node=document.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
    if(label) node.textContent=label;
    chart.append(node);
  }
  for(let i=0;i<5;i++){
    const price=unscalePrice(bottom+(top-bottom)*i/4), level=y(price);
    add("line",{x1:70,x2:880,y1:level,y2:level,stroke:"#d8e2e6"});
    add("text",{x:62,y:level+5,"text-anchor":"end",fill:"#526673"},number.format(price));
  }
  const points=[];
  visible.forEach((r,i)=>{if(!r.open) points.push(x(i).toFixed(2)+","+y(r.price).toFixed(2));});
  add("polyline",{points:points.join(" "),fill:"none",stroke:"#007884","stroke-width":2});
  visible.forEach((r,i)=>{
    if(r.open || visible.length===1 || (el("marks").checked && r.crash))
      add("circle",{cx:x(i),cy:y(r.price),r:3.5,"data-row":i,fill:r.open?"#6954ae":r.crash?"#b74621":"#007884"});
  });
  for(const [date,label,url] of milestones[company.value]||[]){
    const i=visible.findIndex(r=>r.date===date);
    if(i<0)continue;
    const attrs={"data-row":i,"data-event":label};
    add("line",{x1:x(i),x2:x(i),y1:20,y2:265,stroke:"#7152a3","stroke-dasharray":"3 4",...attrs});
    add("rect",{x:x(i)-5,y:20,width:10,height:10,fill:"#7152a3",...attrs});
    const li=document.createElement("li"),link=document.createElement("a");
    link.href=url;link.textContent=date+" · "+label;li.append(link);el("eventList").append(li);
    el("events").hidden=false;
  }
  if(samples.length===2){
    const positions=samples.map(r=>x(visible.indexOf(r)));
    add("rect",{x:Math.min(...positions),y:20,width:Math.abs(positions[1]-positions[0]),height:245,fill:"#007884",opacity:.10,"pointer-events":"none"});
  }
  for(const r of samples){
    const i=visible.indexOf(r);
    if(i>=0)add("circle",{cx:x(i),cy:y(r.price),r:5,fill:"#fff",stroke:"#173e50","stroke-width":2,"data-row":i});
  }
  drawDateAxis(add,x);
  el("detail").textContent="";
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
  gesture=null;samples=[];measuring=false;rows=[];drawYearRuler();render();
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
    classifyCrashes();prepareOverview();drawYearRuler();range(0);
  } catch {if(company.value===symbol) el("detail").textContent="Kunne ikke laste kursene. Prøv igjen.";}
}
company.onchange=load;
for(const field of [from,to]) field.onchange=()=>setBoundary(field,field.value);
for(const b of ranges) b.onclick=()=>range(Number(b.dataset.years));
el("marks").onchange=render;
el("window").onchange=el("threshold").oninput=()=>{classifyCrashes();render();};
function showTip(event){
  const tip=el("tip");
  if(!visible.length) return;
  const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(chart.getScreenCTM().inverse());
  if(p.x<65 || p.x>885 || p.y<10 || p.y>270){tip.hidden=true;return;}
  const index=event.target.dataset.row ?? Math.round((p.x-70)/810*(visible.length-1));
  const row=visible[Math.max(0,Math.min(visible.length-1,index))];
  const lines=[row.date,number.format(row.price)+" USD"+(row.open?" · foreløpig":"")];
  if(event.target.dataset.event) lines.push(event.target.dataset.event);
  if(measuring && samples.length===1){
    const [a,b]=[samples[0],row].sort((a,b)=>a.date.localeCompare(b.date));
    lines.push(measurementSummary(a,b));
  }
  if(row.crash) lines.push("Krakkstart · fall på "+pct(row.drop));
  tip.textContent=lines.join("\n");
  tip.hidden=false;
  const bounds=chart.parentElement.getBoundingClientRect();
  const left=event.clientX-bounds.left, top=event.clientY-bounds.top;
  tip.style.left=Math.max(0,left+tip.offsetWidth+15<bounds.width?left+12:left-tip.offsetWidth-12)+"px";
  tip.style.top=Math.max(0,Math.min(bounds.height-tip.offsetHeight,top-tip.offsetHeight-8))+"px";
}
function chartPoint(event){
  return new DOMPoint(event.clientX,event.clientY).matrixTransform(chart.getScreenCTM().inverse());
}
function indexAt(x){
  return Math.max(0,Math.min(visible.length-1,Math.round((x-70)/810*(visible.length-1))));
}
chart.onpointerdown=event=>{
  if(gesture || !visible.length || event.button!==0 || !event.isPrimary)return;
  const point=chartPoint(event);
  if(point.x<65 || point.x>885 || point.y<10 || point.y>270)return;
  gesture={id:event.pointerId,start:Number(event.target.dataset.row ?? indexAt(point.x)),clientX:event.clientX,dragging:false};
  chart.setPointerCapture(event.pointerId);
  showTip(event);
};
function trackMeasurement(event){
  if(!gesture || gesture.id!==event.pointerId)return;
  if(!gesture.dragging && Math.abs(event.clientX-gesture.clientX)<3)return;
  gesture.dragging=true;
  const end=indexAt(chartPoint(event).x);
  if(gesture.end===end)return;
  gesture.end=end;
  const [a,b]=[gesture.start,end].sort((a,b)=>a-b);
  const tip=el("tip"), bounds=chart.parentElement.getBoundingClientRect();
  tip.hidden=false;
  tip.textContent=measurementSummary(visible[a],visible[b])+"\n"+visible[a].date+" → "+visible[b].date;
  tip.style.left=Math.max(0,Math.min(bounds.width-tip.offsetWidth,event.clientX-bounds.left+10))+"px";
  tip.style.top=Math.max(0,Math.min(bounds.height-tip.offsetHeight,event.clientY-bounds.top-tip.offsetHeight-8))+"px";
  let band=el("dragBand");
  if(!band){
    band=document.createElementNS("http://www.w3.org/2000/svg","rect");
    band.id="dragBand";band.setAttribute("y",20);band.setAttribute("height",245);
    band.setAttribute("fill","#007884");band.setAttribute("opacity",".15");
    band.setAttribute("pointer-events","none");chart.append(band);
  }
  const step=810/Math.max(1,visible.length-1);
  band.setAttribute("x",70+a*step);band.setAttribute("width",(b-a)*step);
}
chart.onpointermove=event=>{if(gesture)trackMeasurement(event);else showTip(event);};
chart.onpointerup=event=>{
  if(!gesture || gesture.id!==event.pointerId)return;
  trackMeasurement(event);
  if(gesture.dragging){
    measuring=true;samples=[visible[gesture.start],visible[gesture.end]];
  }else if(measuring){
    if(samples.length===2)samples=[];
    samples.push(visible[gesture.start]);
  }
  gesture=null;render();
};
chart.onlostpointercapture=chart.onpointercancel=()=>{
  if(gesture){gesture=null;render();}
};
chart.onpointerleave=()=>{if(!gesture)el("tip").hidden=true;};
new ResizeObserver(()=>{if(rows.length){drawYearRuler();render();}}).observe(chart);
load();
