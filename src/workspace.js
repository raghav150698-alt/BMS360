
const $=s=>document.querySelector(s),dlg=$('dialog'),I=k=>icons[k]||'',esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const cash=n=>'₹'+Number(n.toFixed(2)).toLocaleString('en-IN',{minimumFractionDigits:Number.isInteger(Number(n.toFixed(2)))?0:2}),sum=(a,f)=>a.reduce((s,v)=>s+f(v),0),stamp=t=>new Date(t+19800000).toISOString().slice(0,10),clock=t=>new Date(t).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'}),fmt=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
const nav={'Overview':'LayoutDashboard',Orders:'ShoppingBag',Kitchen:'ChefHat',Menu:'UtensilsCrossed',Billing:'ReceiptText',Inventory:'Boxes',Purchases:'ShoppingCart',Sales:'ChartNoAxesCombined',Accounting:'BookOpen','Profit & loss':'ChartPie',Team:'Users','Live menu':'Smartphone'}
const access={Owner:Object.keys(nav),Waiter:['Orders','Menu','Live menu'],Kitchen:['Kitchen'],Sales:['Billing','Orders','Sales','Menu'],Customer:['Live menu']}
const names={Owner:'Arjun Rao',Waiter:'Priya Shah',Kitchen:'Ravi Kumar',Sales:'Sara Ali',Customer:'Guest'}
let s,token=sessionStorage.bmsToken,page,range=1,cart={},table=1,category='All',filter='All',notice,compare=true,busy=false
const btn=(label,fn,cls='',icon='')=>`<button type="button" class="${cls}" onclick="${fn}" ${!label?`aria-label="${icon}"`:''}>${I(icon)}${label}</button>`,goto=p=>`go('${p}')`,photo=id=>id>=9?'<div class="photo placeholder">'+I("UtensilsCrossed")+'</div>':`<div class="photo" style="background-position:${id%3*50}% ${Math.floor(id/3)%3*50}%"></div>`,badge=v=>`<span class="badge ${v}">${v}</span>`,empty='<p class="pad">Nothing here yet</p>'
const logo='<div class="logo" role="img" aria-label="BMS 360 by Valases"><div class="brand-mark"></div><div class="endorsement">by <div class="wordmark"></div></div></div>'
function toast(t){$('#toast').textContent=t;$('#toast').className='on';clearTimeout(notice);notice=setTimeout(()=>$('#toast').className='',3200)}
async function api(path,b){
 if(location.protocol==='file:')return offline(path,b,token)
 const res=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:token||''},body:JSON.stringify(b)})
 const v=await res.json();if(v.error)throw Error(v.error);return v
}
async function login(role){
 dlg.close();token=sessionStorage.bmsToken=(await api('demo',{role})).token
 resetView();s=null;page=null;cart={};range=1;filter=category='All';await refresh()
}
async function refresh(){
 const t=token
 try{if(!t)return login('Owner')
 let v=await api('state',{version:s?.version,today:s?.today})
 if(t!==token||!v.role||s&&v.version<s.version)return
 if(s&&v.orders.some(o=>o.status==='Ready'&&s.orders.some(a=>a.id===o.id&&a.status!=='Ready')))toast('Order ready for service')
 s=v;page??=access[s.role][0];render()
 }catch(e){if(e.message==='Sign in')return login('Owner');toast(e.message);console.error(e)}
}
async function save(b,msg='Saved'){
 if(busy)return;busy=true
 try{let r=await api('action',b);dlg.close();if(r.id)cart={}
 await refresh();toast(r.id?'Order #'+r.id+' sent to kitchen':msg)
 }catch(e){toast(e.message);if(dlg.open)$('dialog footer').innerText=e.message;await refresh()}finally{busy=false}
}
function go(p){if(!access[s.role].includes(p))return;resetView();page=p;filter=category='All';dlg.close();render();window.scrollTo(0,0)}
function modal(title,html,wide=false){dlg.className=wide?'wide':'';dlg.innerHTML=`<div class="row"><h2>${title}</h2>${btn('',"dlg.close()",'plain','X')}</div>${html}<footer></footer>`;dlg.showModal()}
const accounts=()=>modal('Switch demo account','<p>Choose a role to preview its workspace.</p>'+team())
const stock=i=>sum(i.lots,l=>l.expiry>=s.today?l.qty:0),low=()=>s.inventory?.filter(i=>stock(i)<=i.min)||[],active=()=>s.orders.filter(o=>!['Cancelled','Paid'].includes(o.status)),paid=()=>s.orders.filter(o=>o.status==='Paid')
const daysAgo=d=>new Date(Date.parse(s.today)-d*86400000).toISOString().slice(0,10),within=(t,offset=0)=>stamp(t)>=daysAgo(range-1+offset)&&stamp(t)<=daysAgo(offset),sales=(off=0)=>paid().filter(o=>within(o.paidAt||o.time,off))
function alerts(){modal('Notifications',low().map(i=>btn(`${esc(i.name)} · ${stock(i)} ${i.unit} left`,`receive(${i.id})`,'account','Package')).join('')+active().map(o=>btn(`#${o.id} · Table ${o.table} · ${o.status}`,`detail(${o.id})`,'account','Bell')).join('')||empty)}
const period=()=>`<label class="date">${I('CalendarDays')}<select aria-label="Reporting period" onchange="range=+this.value;render()">${[1,7,30].map(n=>`<option value="${n}" ${range===n?'selected':''}>${n===1?'Today':'Last '+n+' days'}</option>`).join('')}</select>${I('ChevronDown')}</label>`
document.addEventListener("click",e=>{if(!e.target.closest("aside,.hamburger"))$("aside.open")?.classList.remove("open")})
function render(){
 const r=s.role,owner=r==='Owner',links=access[r]
 const action=({Overview:'New order',Orders:'New order',Menu:owner?'Add dish':'New order',Inventory:'Add ingredient',Purchases:'Receive stock',Accounting:'Add expense'})[page]
 const extra=['Overview','Accounting','Profit & loss','Sales','Purchases'].includes(page)?period():''
 $('#root').innerHTML=`<aside>${logo}<nav>${links.map((p,i)=>`${!i?'<small>Workspace</small>':owner&&p==='Inventory'?'<small>Supply chain</small>':owner&&p==='Sales'?'<small>Finance</small>':owner&&p==='Team'?'<small>Management</small>':''}${btn(p+(p==='Orders'&&active().length?`<em>${active().length}</em>`:''),goto(p),page===p?'selected':'',nav[p])}`).join('')}</nav><div class="bottom">${btn(`<span class="avatar">${names[r].split(' ').map(n=>n[0]).join('')}</span><div>${names[r]}<small>${r}</small></div>${I('ChevronDown')}`,'accounts()','profile')}</div></aside>
 <main data-screen="${page}"><header><div class="flex">${btn('',`$('aside').classList.toggle('open')`,'plain hamburger','Menu')}<span class="store">${I('Store')}</span><b>Olive & Thyme</b><span class="location">/</span><span class="location">Jubilee Hills</span></div><div class="flex">${r!=="Customer"?btn("Find page", "quickFind()", "jump", "Search"):""}<span class="live"><i></i> Live</span>${r==='Customer'?'':btn('', 'alerts()','plain bell '+(low().length||active().length?'dot':''),'Bell')}${btn(r,'accounts()','role','CircleUserRound')}</div></header>
 <section><div class="row title"><div><small class="eyebrow">${sectionName(page)}</small><h1>${page}</h1><p>${({Overview:'Restaurant performance and live service',Orders:'Manage dine-in orders across all tables',Kitchen:'Live tickets by preparation stage',Inventory:'Track stock, expiry and reorder levels',Menu:'Dishes, pricing and live availability','Live menu':'Olive & Thyme · Dine in',Billing:'Collect payments for served orders',Accounting:'Automatic journal entries in INR','Profit & loss':'Based on settled bills and recorded expenses',Team:'Switch between local demo accounts',Purchases:'Record deliveries to update inventory',Sales:'Settled bills by payment method'})[page]}</p></div><div class="flex">${extra}${action?btn(action,({'New order':goto('Live menu'),'Add dish':'dish()','Add ingredient':'ingredient()','Receive stock':'receive()','Add expense':'expense()'})[action],'primary','Plus'):''}</div></div>
 ${({Overview:overview,Orders:orders,Kitchen:kitchen,Menu:menu,Inventory:inventory,Purchases:purchases,Billing:billing,Sales:report,Accounting:journal,'Profit & loss':profit,Team:directory,'Live menu':ordering})[page]()}<div class="footnote">Valases BMS 360 &nbsp; · &nbsp; Restaurant preview &nbsp; · &nbsp; Sample data</div></section></main>`
}
function card(title,body,link='',label='View all'){return `<article><div class="row head"><h2>${title}</h2>${link?btn(label,goto(link),'link'):''}</div>${body}</article>`}
const grid=(heads,rows)=>rows.length?`<div class="scroll"><table><thead><tr>${heads.split('|').map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:empty
const tabs=(arr,key,value)=>`<div class="tabs">${arr.map((t,i)=>btn(esc(t),`${key}=${key==='filter'?'statuses':'cats()'}[${i}];render()`,t===value?'selected':'')).join('')}</div>`
const field=(label,key,val='',type='text',attrs='')=>`<label>${label}<input name="${key}" type="${type}" value="${esc(val)}" required ${type==='number'?'min="0" step="any"':''} ${attrs}></label>`
function form(title,action,body,id=null){
 modal(title,`<form>${body}<button class="primary full">Save</button></form>`)
 $('form').onsubmit=e=>{
 e.preventDefault();const b={action,id,recipe:{}}
 for(let f of e.target.elements){
 if(!f.name)continue
 if(f.name.startsWith('q_')){if(+f.value)b.recipe[f.name.slice(2)]=+f.value}
 else b[f.name]=f.type==='number'||f.name==='id'?+f.value:f.type==='checkbox'?f.checked:f.value
 }
 save(b)
 }
}

// Shared controls. Use a separate filter for each drill-down and reset on navigation.
let mode='All', layout='List', sliceIndex=0
function resetView(){mode='All';layout='List';sliceIndex=0}
function sectionName(p){
 if(['Sales','Accounting','Profit & loss'].includes(p))return 'Finance'
 if(['Inventory','Purchases'].includes(p))return 'Supply chain'
 return p==='Team'?'Administration':p==='Overview'?fmt(s.today):'Restaurant service'
}
function quickFind(){
 modal('Find a page',`<input type="search" placeholder="Search your workspace" aria-label="Search workspace" oninput="searchRows(this,'#shortcuts button')">
 <div id="shortcuts">${access[s.role].map(p=>btn(p,goto(p),'account',nav[p])).join('')}</div>`)
 dlg.querySelector('input').focus()
}
function searchRows(el,selector){
 const text=el.value.toLowerCase().trim()
 let found=0
 document.querySelectorAll(selector).forEach(row=>{
   row.hidden=!row.textContent.toLowerCase().includes(text)
   if(!row.hidden)found++
 })
 const counter=el.closest('.toolbox')?.querySelector('small')
 if(counter)counter.textContent=found?found+' results':'No matching results'
}
function searchBox(label,selector='section tbody tr'){
 return `<div class="toolbox"><label>${I('Search')}<input type="search" placeholder="${label}" aria-label="${label}" oninput="searchRows(this,'${selector}')"></label><small aria-live="polite"></small></div>`
}
function segments(values,key='mode'){
 const val=key==='mode'?mode:layout
 return `<div class="segments">${values.map(v=>btn(v,`${key}='${v}';sliceIndex=0;render()`,v===val?'selected':'')).join('')}</div>`
}
function stats(data){
 return `<div class="stats">${data.map(([icon,label,value,hint])=>`<div><span class="tile">${I(icon)}</span><div><small>${label}</small><strong>${value}</strong>${hint?`<small>${hint}</small>`:''}</div></div>`).join('')}</div>`
}
function blank(icon,title,hint){
 return `<div class="blank"><span class="tile">${I(icon)}</span><b>${title}</b><small>${hint}</small></div>`
}
function meter(label,n,total,caption,colour=''){
 const pct=total?Math.max(0,Math.min(100,n/total*100)):0
 return `<div class="meter ${colour}"><div class="row"><span>${label}</span><b>${caption}</b></div><div><i style="width:${pct}%"></i></div></div>`
}
function paginate(arr,fn){
 const count=20
 sliceIndex=Math.min(sliceIndex,Math.max(0,Math.ceil(arr.length/count)-1))
 const start=sliceIndex*count
 return fn(arr.slice(start,start+count))+(arr.length<=count?'':`<div class="pager row"><small>${start+1}–${Math.min(start+count,arr.length)} of ${arr.length}</small><div class="flex">${start?btn('Previous','sliceIndex--;render()'):''}${start+count<arr.length?btn('Next','sliceIndex++;render()'):''}</div></div>`)
}

