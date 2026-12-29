function ingredient(id){
 let i=s.inventory[id]||{name:'',unit:'g',life:7,min:100,moq:500}
 form('Ingredient settings','ingredient',field('Name','name',i.name)+`<label>Unit<select name="unit">${(i.lots?.length?[i.unit]:['g','ml','pc']).map(u=>`<option ${u===i.unit?'selected':''}>${u}</option>`).join('')}</select></label>`+field('Reorder level','min',i.min,'number')+field('Minimum purchase quantity','moq',i.moq,'number')+field('Shelf life in days, including delivery day','life',i.life,'number'),id)
}
function receive(id=0){
 form('Receive stock','receive',`<label>Ingredient<select name="id" onchange="receive(+this.value)">${s.inventory.map(i=>`<option value="${i.id}" ${id===i.id?'selected':''}>${esc(i.name)} (${i.unit})</option>`).join('')}</select></label>`+field('Supplier','vendor')+field('Quantity · minimum '+s.inventory[id].moq,'qty',s.inventory[id].moq,'number')+field('Total purchase cost (₹)','amount','','number')+field('Use by','expiry',daysAgo(1-s.inventory[id].life),'date',`min="${s.today}" max="${daysAgo(1-s.inventory[id].life)}"`))
}
function batches(id){
 const i=s.inventory[id]
 modal(esc(i.name)+' batches',grid('Use by|Remaining|',i.lots.map((l,k)=>[l.expiry<s.today?'Expired · '+l.expiry:l.expiry,l.qty+' '+i.unit,l.qty?btn('Write off',`waste(${id},${k})`):'']))+btn('Edit ingredient',`ingredient(${id})`,'full'))
}
function waste(id,k){form('Record waste','waste',field('','index',k,'number','hidden')+field('Quantity','qty',s.inventory[id].lots[k].qty,'number')+field('Reason','reason'),id)}

const expiring=i=>i.lots.some(l=>l.qty&&l.expiry>=s.today&&l.expiry<=daysAgo(-1))
const expired=i=>i.lots.some(l=>l.qty&&l.expiry<s.today)
function inventory(){
 const list=s.inventory.filter(i=>mode==='All'||(mode==='Reorder'?stock(i)<=i.min:mode==='Use soon'?expiring(i):expired(i)))
 const value=sum(s.inventory,i=>sum(i.lots,l=>l.expiry>=s.today?l.qty*l.cost:0))
 return stats([['Boxes','Usable stock value',cash(value)],['TriangleAlert','At reorder level',low().length],['Clock3','Use by tomorrow',s.inventory.filter(expiring).length],['CircleAlert','Expired stock',s.inventory.filter(expired).length]])+
 `<article><div class="toolbar">${segments(['All','Reorder','Use soon','Expired'])}${searchBox('Search ingredients')}</div>`+
 grid('Ingredient|Available|Reorder at|Min. order|Shelf life|Next expiry|',list.map(i=>{
 const l=i.lots.find(l=>l.qty),qty=stock(i)
 return [btn(esc(i.name),`batches(${i.id})`,'link'),meter('',qty,Math.max(1,i.min*2,qty),qty+' '+i.unit,qty<=i.min?'orange':''),i.min+' '+i.unit,i.moq+' '+i.unit,i.life+' days',l?`<span class="pill ${l.expiry<=daysAgo(-1)?'warn':''}">${l.expiry<s.today?'Expired':fmt(l.expiry)}</span>`:'—',`<div class="flex">${btn('Batches',`batches(${i.id})`)}${btn('Restock',`receive(${i.id})`,'link')}</div>`]
 }))+'<small class="note">Each bar is half full at the reorder level. Expired batches are excluded from available stock.</small></article>'
}
function purchases(){
 const receipts=entries().filter(e=>e.type==='Purchase'),sources=new Map()
 for(const e of receipts){
   const supplier=e.name.split(' · ').slice(1).join(' · ')
   sources.set(supplier,(sources.get(supplier)||0)+e.amount)
 }
 return stats([['ShoppingCart','Stock purchases',cash(totalType('Purchase'))],['ClipboardList','Deliveries',receipts.length],['Store','Suppliers',sources.size]])+
 `<div class="split">${card('Reorder list',low().map(i=>`<div class="item"><span class="tile orange">${I('Package')}</span><div><b>${esc(i.name)}</b><small>${stock(i)} ${i.unit} left · Minimum ${i.moq} ${i.unit}</small></div>${btn('Receive',`receive(${i.id})`,'link','Plus')}</div>`).join('')||blank('Check','No low stock','All ingredients are above their reorder level.'))}
 ${card('Spend by supplier',[...sources].sort((a,b)=>b[1]-a[1]).map(([name,n])=>meter(esc(name),n,totalType('Purchase'),cash(n))).join('')||blank('Store','No supplier spend','Record a delivery to see supplier totals.'))}</div>`+
 card('Purchase history',receipts.length?grid('Date|Ingredient & supplier|Quantity|Unit price|Cost',receipts.map(e=>[fmt(stamp(e.time)),esc(e.name),e.qty+' '+e.unit,cash(e.amount/e.qty),cash(e.amount)])):blank('ShoppingCart','No deliveries recorded','Use Receive stock to add the first delivery.'))
}

