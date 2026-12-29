const cats=()=>['All',...new Set(s.menu.filter(m=>m.enabled).map(m=>m.category))]
function add(id,n){cart[id]=(cart[id]||0)+n;if(!cart[id])delete cart[id];render()}
function place(){save({action:'order',table,items:Object.entries(cart).map(([id,qty])=>({id:+id,qty}))})}
function ordering(){
 let list=s.menu.filter(m=>cart[m.id]),bad=list.some(m=>m.left<cart[m.id])||Object.keys(cart).length!==list.length
 if(!cats().includes(category))category='All';return '<div class="menu-intro"><div><small>OLIVE & THYME</small><h2>Order for your table</h2></div>'+btn('Table '+table+' · '+sum(Object.values(cart),n=>n)+(sum(Object.values(cart),n=>n)===1?' item':' items'),"showCart()",'','ShoppingBag')+'</div>'+tabs(cats(),'category',category)+`<div class="shop"><div class="dishes">${s.menu.filter(m=>m.enabled&&(category==='All'||category===m.category)).map(m=>`<article class="${!m.left?'unavailable':''}">${photo(m.id)}<small>${esc(m.category)}</small><h2>${esc(m.name)}</h2><p>${cash(m.price)} · <b class="${m.left<=1?'orange':'green'}">${!m.left?'Sold out':m.left===1?'Last one left':m.left+' available'}</b></p>${m.left>(cart[m.id]||0)?btn('Add',`add(${m.id},1)`,'full','Plus'):'<button class="full" disabled>'+(m.left?'All added':'Sold out')+'</button>'}</article>`).join('')}</div>
 <article id="basket"><h2>Current order</h2><label>Table<select onchange="table=+this.value">${Array.from({length:20},(_,i)=>`<option ${table===i+1?'selected':''}>${i+1}</option>`).join('')}</select></label>
 ${list.map(m=>`<div class="line"><div class="flex">${photo(m.id)}<b>${esc(m.name)}</b></div><div class="row">${btn('',`add(${m.id},-1)`,'','Minus')}<b>${cart[m.id]}</b>${cart[m.id]<m.left?btn('',`add(${m.id},1)`,'','Plus'):''}${cash(m.price*cart[m.id])}</div></div>`).join('')||'<p>Add a dish to get started.</p>'}
 ${bad?'<p>Stock changed. Review your order.</p>':''}${list.length&&!bad?btn('Place order · '+cash(sum(list,m=>m.price*cart[m.id])),'place()','primary full'):''}${Object.keys(cart).length?btn('Clear order','cart={};render()','full'):''}</article></div>`
}


function dish(id){
 let m=s.menu[id]||{name:'',category:'Mains',price:'',recipe:{},enabled:true}
 form('Dish & recipe','dish',field('Dish name','name',m.name)+field('Category','category',m.category)+field('Selling price (₹)','price',m.price,'number')+`<label class="flex"><input name="enabled" type="checkbox" ${m.enabled?'checked':''}>Show on menu</label><h2>Ingredients per serving</h2><div class="pair">${s.inventory.map(i=>field(`${esc(i.name)} (${i.unit})`,'q_'+i.id,m.recipe[i.id]||0,'number')).join('')}</div>`,id)
}

function showCart(){
 $('#basket').scrollIntoView({behavior:'smooth',block:'start'})
}
function recipeInfo(m){
 const recipe=Object.entries(m.recipe).map(([id,qty])=>({i:s.inventory[id],qty}))
 const cost=sum(recipe,({i,qty})=>i.cost*qty)
 return {recipe,cost,margin:100*(1-cost/m.price)}
}
function recipeDetail(id){
 const m=s.menu[id],{recipe,cost,margin}=recipeInfo(m)
 modal(esc(m.name),`<div class="item">${photo(id)}<div><b>${esc(m.category)}</b><small>${m.enabled?m.left+(m.left===1?' serving available':' servings available'):'Hidden'}</small></div><b>${cash(m.price)}</b></div>
 ${meter('Est. ingredient cost',cost,m.price,cash(cost),'orange')}
 ${meter('Est. gross margin',margin,100,margin.toFixed(1)+'%')}
 <p>Estimated from the latest unit costs. Settled orders use actual batch costs.</p>
 ${grid('Ingredient|Per dish|In stock|Servings',recipe.map(({i,qty})=>[esc(i.name),qty+' '+i.unit,stock(i)+' '+i.unit,Math.floor(stock(i)/qty)]))}
 ${btn('Edit recipe',`dish(${id})`,'primary full','Pencil')}`,true)
}
function menu(){
 const owner=s.role==='Owner',visible=s.menu.filter(m=>m.enabled)
 const list=s.menu.filter(m=>mode==='All'||(mode==='Hidden'?!m.enabled:m.enabled&&(mode==='Available'?m.left:!m.left)))
 return stats([['UtensilsCrossed','Menu items',s.menu.length],['CircleCheck','Available',visible.filter(m=>m.left).length],['TriangleAlert','Last serving',visible.filter(m=>m.left===1).length],['Package','Sold out',visible.filter(m=>!m.left).length]])+
 `<article><div class="toolbar">${segments(owner?['All','Available','Sold out','Hidden']:['All','Available','Sold out'])}${searchBox('Find a dish or category')}</div>`+
 grid('Dish|Category|Price|Availability|'+(owner?'Est. margin|Recipe':'Order'),list.map(m=>[
 `<div class="flex">${photo(m.id)}<b>${esc(m.name)}</b></div>`,esc(m.category),cash(m.price),
 `<span class="pill ${!m.enabled?'':m.left>1?'ok':'warn'}">${!m.enabled?'Hidden':!m.left?'Sold out':m.left===1?'Last one left':m.left+' servings'}</span>`,
 ...owner?[recipeInfo(m).margin.toFixed(1)+'%',btn(Object.keys(m.recipe).length+' ingredients',`recipeDetail(${m.id})`,'link','ArrowRight')]:[m.left?btn('Add',`go('Live menu');if((cart[${m.id}]||0)<${m.left})add(${m.id},1)`,'link','Plus'):'—']
 ]))+'</article>'
}

