const byId=id=>document.getElementById(id), fmt=n=>typeof n==='number'?new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n):'—';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
byId('itemCount').textContent = products.length;
byId('retailerCount').textContent = new Set(products.map(p => p.store)).size;
let logView=false, trendView=location.hash==='#scatter';
const history=p=>p.history??(typeof p.price==='number'?[{date:p.observed,price:p.price,reference:p.reference}]:[]);
for(const name of [...new Set(products.map(p=>p.store))].sort())byId('stores').add(new Option(name));
const selectedStore = new URLSearchParams(location.search).get('retailer');
if ([...byId('stores').options].some(option=>option.value===selectedStore)) byId('stores').value=selectedStore;
let page=0;
function render(reset=true){
 if(reset)page=0;
 const matches=products.filter(p=>(byId('stores').selectedIndex===0||p.store===byId('stores').value)&&[p.store,p.name,p.variant].join(' ').toLowerCase().includes(byId('query').value.toLowerCase()));
 byId('trendPanel').hidden=!trendView;
 byId('rows').hidden=trendView;
 for(const [id,active] of [['watch',!logView&&!trendView],['log',logView],['scatter',trendView]])byId(id).classList.toggle('active',active);
 if(trendView){byId('heading').textContent='Price trends';renderTrends(matches);return;}
 const headings=logView?['Observation','Product','Retailer','Price','Listed reference']:['Product','Retailer','Latest price','Observed change'];
 const pageSize=75;
 const rows=matches.slice(page*pageSize,(page+1)*pageSize).flatMap(p=>{
 const h=history(p),last=h.at(-1),delta=h.length>1?last.price-h[0].price:null;
 const title='<button class="product" data-id="'+products.indexOf(p)+'"><span class="thumb">'+(p.image?'<img loading="lazy" alt="" src="'+esc(p.image)+'">':esc(p.store[0]))+'</span><span>'+esc(p.name)+'<span class="variant">'+esc(p.variant)+'</span></span></button>';
 if(logView)return h.slice().reverse().map(o=>[esc(o.date),title,esc(p.store),fmt(o.price),fmt(o.reference)]);
 return [[title,esc(p.store),last?fmt(last.price):'Unverified','<span class="tag">'+(delta===null?'Awaiting comparison':delta===0?'Unchanged':(delta>0?'+':'−')+fmt(Math.abs(delta)))+'</span>']];
 });
 byId('rows').innerHTML=rows.length?'<table><thead><tr>'+headings.map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'<p style="padding:10px 20px">No matching '+(logView?'observations':'products')+'.</p>';
 if(matches.length>pageSize){
   const pager=document.createElement('div');
   const previous=document.createElement('button'),next=document.createElement('button');
   previous.textContent='Previous';next.textContent='Next';
   previous.disabled=page===0;next.disabled=(page+1)*pageSize>=matches.length;
   const move=step=>{page+=step;render(false);byId('heading').scrollIntoView()};
   previous.onclick=()=>move(-1);next.onclick=()=>move(1);
   pager.append(previous,' Page '+(page+1)+' of '+Math.ceil(matches.length/pageSize)+' ',next);
   byId('rows').append(pager);
 }
 byId('heading').textContent=logView?'Price log':'Product watchlist';

}
function referenceChange(product) {
 const observations = history(product).filter(entry => typeof entry.reference === 'number');
 if (observations.length < 2) return '';
 const first = observations[0], last = observations.at(-1);
 if (last.reference <= first.reference) return '';
 return '<p><strong>Listed reference rose '+fmt(last.reference-first.reference)+'</strong> between '+esc(first.date.slice(0,10))+' and '+esc(last.date.slice(0,10))+'. Selling price went from '+fmt(first.price)+' to '+fmt(last.price)+'.</p>';
}
function selectionInfo(product) {
 if (!product.selection) return '';
 return '<p>'+esc(product.selection)+' · <a href="'+esc(product.selectionSource)+'" target="_blank" rel="noopener">Selection source ↗</a></p>';
}
byId('rows').onclick=e=>{const btn=e.target.closest('[data-id]');if(!btn)return;const p=products[btn.dataset.id];byId('detail').innerHTML='<small>'+esc(p.store)+'</small><h2>'+esc(p.name)+'</h2><p>'+esc(p.variant)+'</p>'+selectionInfo(p)+referenceChange(p)+'<h3>Price history</h3>'+ (history(p).map(o=>'<p>'+esc(o.date)+' · <b>'+fmt(o.price)+'</b>'+(typeof o.reference==='number'?' · Listed reference '+fmt(o.reference):'')+(o.note?'<br>'+esc(o.note):'')+'</p>').join('')||'<p>Awaiting a verified price.</p>')+'<p>A listed reference is the retailer’s comparison price. Changes are measured between recorded prices for this variant.</p><a target="_blank" rel="noopener" href="'+esc(p.url)+'">Visit retailer ↗</a>';document.querySelector('dialog').showModal()};
byId('close').onclick=()=>document.querySelector('dialog').close();byId('watch').onclick=()=>{trendView=false;logView=false;render()};byId('log').onclick=()=>{trendView=false;logView=true;render()};byId('scatter').onclick=()=>{trendView=true;logView=false;render()};byId('metric').onchange=render;byId('query').oninput=byId('stores').onchange=render;render();

const reportList = byId('reportList');
for (const report of shopperReports) {
  const row = document.createElement('li');
  const filter = document.createElement('button');
  filter.type = 'button';
  filter.textContent = report.store;
  filter.onclick = () => {
    byId('stores').value = report.store;
    byId('query').value = '';
    trendView = false;
    logView = false;
    render();
    byId('heading').scrollIntoView();
  };
  const source = document.createElement('a');
  source.href = report.url;
  source.textContent = 'Read discussion ↗';
  source.target = '_blank';
  source.rel = 'noopener';
  row.append(filter, ' ', report.summary, ' ', source);
  reportList.append(row);
}
byId('shopperReports').hidden = !shopperReports.length;
