const el = id => document.getElementById(id);
const money = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'});
const labelDate = day => new Date(day+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const baseline = '2026-11-30';
const rows = products.map(product => {
  const days = new Map();
  for (const o of [...(product.history || [])].sort((a,b)=>Date.parse(a.date)-Date.parse(b.date))) {
    if (Number.isFinite(o.price)) days.set(o.date.slice(0,10),o);
  }
  return {product,days};
});
const dates = [...new Set(rows.filter(row=>row.days.has(baseline)).flatMap(row=>[...row.days.keys()].filter(d=>d>baseline)))].sort().reverse();
const retailers = [...new Set(products.map(p=>p.store))].sort();
for (const name of retailers) el('retailer').add(new Option(name,name));
for (const day of dates) el('day').add(new Option(labelDate(day),day));
const params = new URLSearchParams(location.search);
if(retailers.includes(params.get('retailer'))) el('retailer').value=params.get('retailer');
let filter=el('retailer').value?'All':'Rose',limit=20;
function node(tag,content,cls){
  const n=document.createElement(tag);
  n.textContent=content;
  if(cls)n.className=cls;
  return n;
}
function card({row,delta,before,after}) {
  const d=node('details',''), summary=node('summary','');
  summary.append(node('strong',row.product.name),node('span',row.product.store+' · '+row.product.variant,'meta'));
  const change=delta===0?'Unchanged':(delta>0?'Up ':'Down ')+money.format(Math.abs(delta)/100);
  summary.append(node('span',money.format(before.price)+' → '+money.format(after.price)+' · '+change,'meta delta'));
  d.append(summary);
  const chart=node('div','','history');
  const high=Math.max(1,...[...row.days.values()].map(o=>o.price));
  for(const [day,o] of row.days){
    const line=node('div','','day'),track=node('div','','track'),bar=node('div','','fill');
    bar.style.width=(100*o.price/high)+'%';
    track.append(bar);
    line.append(node('strong',labelDate(day)+' · '+money.format(o.price)),track,node('span',Number.isFinite(o.reference)?'Listed reference '+money.format(o.reference):'Reference price unavailable','ref'));
    chart.append(line);
  }
  d.append(chart);
  return d;
}
function render(){
  const retailer=el('retailer').value,day=el('day').value;
  const scoped=rows.filter(r=>!retailer||r.product.store===retailer);
  const comparable=[];
  for(const row of scoped){
    const before=row.days.get(baseline),after=row.days.get(day);
    if(!before||!after)continue;
    const delta=Math.round(after.price*100)-Math.round(before.price*100);
    comparable.push({row,before,after,delta,type:delta>0?'Rose':delta<0?'Fell':'Unchanged'});
  }
  const buttons=el('filters');
  if(!buttons.children.length){
    for(const name of ['All','Rose','Fell','Unchanged']){
      const b=node('button','');
      b.dataset.name=name;
      b.onclick=()=>{filter=name;limit=20;render()};
      buttons.append(b);
    }
  }
  for(const b of buttons.children){
    const name=b.dataset.name;
    b.textContent=name+' · '+(name==='All'?comparable.length:comparable.filter(r=>r.type===name).length);
    b.setAttribute('aria-pressed',String(name===filter));
  }
  const visible=comparable.filter(r=>filter==='All'||filter===r.type).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta)||a.row.product.name.localeCompare(b.row.product.name));
  const missing=scoped.length-comparable.length;
  el('count').textContent=(visible.length?'Showing '+Math.min(visible.length,limit)+' of '+visible.length+' matching items.':'No matching items for this selection.')+(missing?' '+missing+' lack a price on one or both dates.':'');
  el('items').replaceChildren(...visible.slice(0,limit).map(card));
  el('more').hidden=limit>=visible.length;
}
el('retailer').onchange=()=>{filter='All';limit=20;render()};
el('day').onchange=()=>{limit=20;render()};
el('more').onclick=()=>{limit+=20;render()};
render();
