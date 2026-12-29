function orderTable(list,compact=false){return grid('Order|Table|Time|Status|Amount'+(compact?'':'|Action'),list.map(o=>[btn('#'+o.id,`detail(${o.id})`,'link'),`T${String(o.table).padStart(2,'0')}`,clock(o.time),badge(o.status),cash(o.total),...compact?[]:[btn('Open',`detail(${o.id})`,'')]]))}
const statuses=['All','New','Preparing','Ready','Served','Paid','Cancelled']
function lines(o){return o.lines.map(l=>`<div class="row line"><b>${l.qty} × ${esc(l.name)}</b>${l.price?cash(l.qty*l.price):''}</div>`).join('')}
function advance(o){
 const [r,label]=({New:['Kitchen','Start preparing'],Preparing:['Kitchen','Mark ready'],Ready:['Waiter','Mark served'],Served:['Sales','Record payment']})[o.status]||[]
 return r&&[r,'Owner'].includes(s.role)?(r==='Sales'?'<label>Payment method<select id="pay"><option>UPI</option><option>Cash</option><option>Card</option></select></label>':'')+btn(label,`save({action:'advance',id:${o.id},status:'${o.status}',payment:$('#pay')?.value},'Order updated')`,'primary full'):''
}
function detail(id){let o=s.orders.find(v=>v.id===id);modal('Order #'+id,`<h3>Olive & Thyme</h3><p>Table ${o.table} · ${fmt(stamp(o.time))} · ${clock(o.time)}</p>${progressSteps(o)}${badge(o.status)} ${o.payment||''}${lines(o)}${o.total?`<h2>Total ${cash(o.total)}</h2>`:''}${advance(o)}${o.status==='New'&&['Owner','Waiter'].includes(s.role)?btn('Cancel order & release stock',`save({action:'cancel',id:${id},status:'New'})`,'full'):''}${o.payment?btn('Print receipt','window.print()','full','Printer'):''}`)}

function progressSteps(o){
 if(o.status==='Cancelled')return ''
 const stages=['New','Preparing','Ready','Served','Paid']
 return `<div class="timeline">${stages.map((v,i)=>`<div class="${i<=stages.indexOf(o.status)?'done':''}"><span></span>${v}</div>`).join('')}</div>`
}
function tableView(){
 return `<div class="floor">${Array.from({length:20},(_,i)=>{
   const list=active().filter(o=>o.table===i+1)
   return `<article class="${list.length?'occupied':''}"><div class="row"><h2>T${String(i+1).padStart(2,'0')}</h2>${I('Table2')}</div>
   <small>${list.length?cash(revenue(list))+' outstanding':'Available'}</small>
   ${list.map(o=>btn('#'+o.id+badge(o.status),`detail(${o.id})`,'ticketlink')).join('')}
   ${btn('Add order',`table=${i+1};go('Live menu')`,'link','Plus')}</article>`
 }).join('')}</div>`
}
function orders(){
 const list=active(),display=filter==='All'?s.orders:s.orders.filter(o=>o.status===filter)
 return stats([['ShoppingBag','In service',list.length],['ChefHat','Preparing',list.filter(o=>o.status==='Preparing').length],['CircleCheck','Ready to serve',list.filter(o=>o.status==='Ready').length],['ReceiptText','Open bills',cash(revenue(list))]])+
 `<div class="toolbar">${segments(['List','Tables'],'layout')}${layout==='List'?tabs(statuses.filter(t=>!['Waiter'].includes(s.role)||!['Paid','Cancelled'].includes(t)),'filter',filter):''}</div>`+
 (layout==='Tables'?tableView():`<article>${searchBox('Search this page by table or order')}${paginate(display,items=>orderTable(items))}</article>`)
}
function kitchen(){
 const orders=active().filter(o=>o.status!=='Served')
 const prep=new Map()
 for(const o of orders.filter(o=>o.status!=='Ready'))for(const l of o.lines)prep.set(l.name,(prep.get(l.name)||0)+l.qty)
 return `<article class="prep"><div class="flex">${I('ChefHat')}<b>Prep totals</b></div>${[...prep].map(([name,n])=>`<span>${esc(name)} <b>× ${n}</b></span>`).join('')||'<small>Kitchen queue clear</small>'}</article>
 <div class="columns">${['New','Preparing','Ready'].map(t=>{
 const list=orders.filter(o=>o.status===t).reverse()
 return `<div class="lane ${t}"><div class="row"><h2>${t}</h2><b>${list.length}</b></div>${list.map(o=>{
 const age=Math.max(0,Math.floor((Date.now()-o.time)/60000))
 return `<article><div class="row"><h2>Table ${o.table}</h2><span class="${age>=15?'red':''}">${age} min</span></div>
 <small>#${o.id} · ${clock(o.time)}</small>${lines(o)}${advance(o)}</article>`
 }).join('')||blank('Check','All clear','No tickets in this stage')}</div>`
 }).join('')}</div>`
}
function billing(){
 const due=active().filter(o=>o.status==='Served'),settled=paid().filter(o=>stamp(o.paidAt||o.time)===s.today)
 return stats([['ReceiptText','Due now',cash(revenue(due)),due.length+' served orders'],['Banknote','Collected today',cash(revenue(settled))],['CircleCheck','Paid bills',settled.length]])+
 card('Awaiting payment',due.length?`<div class="bills">${due.map(o=>`<div><div class="row"><b>Table ${o.table}</b>${badge(o.status)}</div><small>#${o.id} · ${clock(o.time)}</small><h3>${cash(o.total)}</h3>${btn('Review & collect',`detail(${o.id})`,'primary full','CreditCard')}</div>`).join('')}</div>`:blank('CircleCheck','Payments up to date','Served orders will appear here.'))+
 card('Recent receipts',grid('Bill|Table|Settled|Method|Amount|',paid().slice().sort((a,b)=>(b.paidAt||b.time)-(a.paidAt||a.time)).slice(0,12).map(o=>['#'+o.id,o.table,fmt(stamp(o.paidAt||o.time))+' · '+clock(o.paidAt||o.time),o.payment,cash(o.total),btn('Receipt',`detail(${o.id})`,'link','Printer')])))
}

