function renderTrends(matches) {
  const field = byId('metric').value;
  const groups = new Map();
  for (const product of matches) {
    const records = history(product).filter(o => Number.isFinite(o[field]) && o[field] > 0);
    for (const o of records) {
      const date = new Date(o.date).toISOString().slice(0, 10);
      const change = Math.round(1000 * (o[field] / records[0][field] - 1)) / 10;
      const key = date + '/' + change;
      if (!groups.has(key)) groups.set(key, {date, change, records: []});
      groups.get(key).records.push({product, o, base: records[0][field]});
    }
  }
  const plot = byId('trendPlot'), details = byId('trendDetails');
  details.replaceChildren();
  const dots = [...groups.values()].sort((a,b)=> b.records.length-a.records.length);
  if (!dots.length) { plot.textContent = 'No recorded prices match this selection.'; return; }
  const dates = [...new Set(dots.map(d=>d.date))].sort();
  const start = Date.parse(dates[0]), end = Date.parse(dates.at(-1));
  const x = date => end === start ? 430 : 85 + 704 * (Date.parse(date)-start)/(end-start);
  const low = Math.min(-5,...dots.map(d=>d.change)), high = Math.max(5,...dots.map(d=>d.change));
  const y = value => 32 + 225*(high-value)/(high-low);
  let svg = '<svg viewBox="0 0 865 320" aria-label="Percentage change from first observation by UTC date"><title>Price change over time</title>';
  for (const tick of [high,0,low]) {
    svg += '<path d="M75 '+y(tick)+' H808" stroke="#b9c6b8"/><text x="65" y="'+(y(tick)+4)+'" text-anchor="end">'+tick+'%</text>';
  }
  dates.forEach((day,i)=>{
    if (i!==0 && i!==dates.length-1 && dates.length>7) return;
    svg += '<text x="'+x(day)+'" y="292" text-anchor="middle">'+day.slice(5)+'</text>';
  });
  dots.forEach((dot,i)=>{
    const label = dot.date+', '+dot.change+'%, '+dot.records.length+' observations';
    const radius = 4+1.6*Math.log2(dot.records.length);
    svg += '<circle role="button" tabindex="0" data-dot="'+i+'" aria-label="'+label+'" cx="'+x(dot.date)+'" cy="'+y(dot.change)+'" r="'+radius+'" fill="'+(dot.change>0?'#a74d2e':dot.change<0?'#236849':'#81927e')+'" fill-opacity=".78"><title>'+label+'</title></circle>';
  });
  plot.innerHTML=svg+'</svg>';
  function select(event) {
    const target=event.target.closest('[data-dot]');
    if (!target || (event.type==='keydown' && !['Enter',' '].includes(event.key))) return;
    event.preventDefault();
    const dot=dots[Number(target.dataset.dot)];
    details.innerHTML='<h3>'+dot.date+' · '+dot.change+'% · '+dot.records.length+' observation'+(dot.records.length===1?'':'s')+'</h3><ul>'+dot.records.map(({product,o,base})=>'<li>'+esc(product.store)+' · '+esc(product.name)+' · '+esc(product.variant)+' · '+fmt(base)+' → '+fmt(o[field])+'</li>').join('')+'</ul>';
  }
  plot.onclick=plot.onkeydown=select;
}
