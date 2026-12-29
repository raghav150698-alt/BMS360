function path(a,w,h,max){
 return a.map((v,i)=>[i*w/(a.length-1),h-v*h/max]).reduce((d,[x,y],i,pts)=>{if(!i)return 'M0 '+y;let [px,py]=pts[i-1],m=(x+px)/2;return d+' C'+m+' '+py+' '+m+' '+y+' '+x+' '+y},'')
}
function metric(name,value,icon,color,a,caption){
 const d=path(a,100,38,Math.max(...a,1))
 return `<article class="metric"><div class="flex"><span class="tile ${color}">${I(icon)}</span>${name}</div><h3>${value}</h3><small>${caption}</small>${a.length?`<svg class="spark ${color}" viewBox="0 0 100 44"><defs><linearGradient id="${icon}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".2"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path fill="url(#${icon})" d="${d} L100 44H0Z"/><path d="${d}" stroke="currentColor" fill="none" stroke-width="2"/></svg>`:''}</article>`
}
const revenue=a=>sum(a,o=>o.total),trend=(n,p)=>p?`<b class="${n>=p?'green':'red'}">${I(n>=p?'ArrowUpRight':'ArrowDownRight')}${Math.abs(100*(n-p)/p).toFixed(1)}%</b> vs ${range===1?'yesterday':'prior period'}`:'No previous sales'
function overview(){
 const a=sales(),b=sales(range),avg=x=>revenue(x)/(x.length||1),current=active()
 let labels=range===1?['8 am','10 am','12 pm','2 pm','4 pm','6 pm','8 pm']:Array.from({length:range},(_,i)=>fmt(daysAgo(range-1-i)).slice(0,6))
 function buckets(list,off=0){let t=Array.from({length:range===1?13:range},()=>[]);for(let o of list){let v=o.paidAt||o.time,k=range===1?Math.min(12,Math.max(0,new Date(v+19800000).getUTCHours()-8)):range-1-off-(Date.parse(s.today)-Date.parse(stamp(v)))/86400000;t[k].push(o)}return t}
 const groups=buckets(a),vals=groups.map(revenue),prev=buckets(b,range).map(revenue)
 const max=Math.ceil(Math.max(...vals,...prev,1)/4000)*4000,d=path(vals,700,200,max)
 let top={}
 for(let o of a)for(let l of o.lines){let m=top[l.id]??={...l,qty:0,total:0};m.qty+=l.qty;m.total+=l.qty*l.price}
 const best=Object.values(top).sort((a,b)=>b.qty-a.qty).slice(0,5)
 return `<div class="metrics">${metric('Total sales',cash(revenue(a)),'IndianRupee','green',vals,trend(revenue(a),revenue(b)))}${metric('Paid orders',a.length,'ShoppingBag','blue',groups.map(x=>x.length),trend(a.length,b.length))}${metric('Avg. order value',cash(Math.round(avg(a))),'ReceiptText','purple',groups.map(avg),trend(avg(a),avg(b)))}${metric('Active orders',current.length,'Clock3','orange',[],`${current.filter(o=>o.status==='Preparing').length} preparing · ${current.filter(o=>o.status==='Ready').length} ready`)}</div>
 ${serviceBar()}<div class="dashboard"><article><div class="row head"><h2>Sales overview</h2>${btn('Compare','compare=!compare;render()',compare?'toggle checked':'toggle','Check')}</div>
 <div class="legend"><i></i>${range===1?'Today':'Current period'}${compare?`<i></i>${range===1?'Yesterday':'Previous period'}`:''}</div>
 <div class="plot">${Array.from({length:5},(_,i)=>`<div style="top:${i*25}%"><span>₹${i===4?0:max*(4-i)/4000+'k'}</span></div>`).join('')}
 <svg viewBox="0 0 700 200" preserveAspectRatio="none"><defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#00ac82" stop-opacity=".22"/><stop offset="1" stop-color="#00ac82" stop-opacity=".01"/></linearGradient></defs>
 <path d="${d} L700 200H0Z" fill="url(#shade)"/>${compare?`<path d="${path(prev,700,200,max)}" fill="none" stroke="#b8bfd0" stroke-width="2" stroke-dasharray="6 5"/>`:''}<path d="${d}" fill="none" stroke="#009873" stroke-width="3.2"/></svg>
 <div class="ticks">${labels.filter((_,i)=>range<30||i%5===0||i===29).map(t=>`<span>${t}</span>`).join('')}</div><div class="hover">${vals.map((v,i)=>`<span title="${range===1?(8+i)+':00':labels[i]} · ${cash(v)}"></span>`).join('')}</div></div></article>
 ${card('Top selling items',best.map(m=>`<div class="item">${photo(m.id)}<div><b>${esc(m.name)}</b><small>${m.qty} sold</small></div><b>${cash(m.total)}</b></div>`).join('')||empty,'Sales','View sales')}
 ${card('Live orders',orderTable(current.slice(0,5),true),'Orders')}${card('Stock alerts',low().map(i=>`<div class="item"><span class="tile orange">${I('TriangleAlert')}</span><div><b>${esc(i.name)}</b><small>${stock(i)} ${i.unit} left</small></div>${btn('Restock',`receive(${i.id})`,'link')}</div>`).join('')||empty,'Inventory')}</div>`
}

function serviceBar(){
 const count=new Set(active().map(o=>o.table)).size
 return `<div class="servicebar"><div class="flex"><span>${I('Table2')}</span><div><b>Dining room</b><small>${count} of 20 tables in use</small></div></div>
 <div class="dots" aria-label="${count} occupied tables">${Array.from({length:20},(_,i)=>`<i class="${i<count?'lit':''}"></i>`).join('')}</div>
 <div><small>Open bills</small><b>${cash(revenue(active()))}</b></div>
 ${btn('View tables',`go('Orders');layout='Tables';render()`,'','ArrowRight')}</div>`
}

