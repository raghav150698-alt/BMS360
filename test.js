require('./build.js')
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8')
const api=read('server.js').split('const day=')[1].split('const file=')[0]
const {seed,act,view,date}=Function('const day='+api+';return {seed,act,view,date}')()
let state=seed()
const customer=()=>view(state,'Customer'),left=()=>customer().menu[3].left
const order={action:'order',table:3,items:[{id:3,qty:1}]}
const run=(role,b)=>{const copy=structuredClone(state),o=act(copy,role,b);state=copy;return o}
assert.equal(left(),1)
assert.throws(()=>run('Customer',{...order,items:[...order.items,...order.items]}))
assert.equal(left(),1)
const first=run('Customer',order)
assert.equal(left(),0)
assert.throws(()=>run('Waiter',order))
run('Waiter',{action:'cancel',id:first.id,status:'New'})
assert.equal(left(),1)
const {id}=run('Waiter',order)
for(const [role,status] of [['Kitchen','New'],['Kitchen','Preparing'],['Waiter','Ready'],['Sales','Served']]){
 const b={action:'advance',id,status,payment:'UPI'}
 assert.throws(()=>run('Customer',b));assert.throws(()=>run(role==='Kitchen'?'Waiter':'Kitchen',b))
 run(role,b);assert.throws(()=>run(role,b))
}
assert.equal(state.orders[0].cost,30.5)
assert.equal(state.orders[0].total,199)
assert.equal(state.orders[0].status,'Paid')
assert.equal(left(),0)
let receipt={action:'receive',id:0,qty:1000,vendor:'Test',amount:100,expiry:date(2)}
for(const r of ['Customer','Sales','Waiter','Kitchen']){assert.throws(()=>run(r,receipt));assert(!view(state,r).inventory)}
assert(!customer().orders.length)
assert.throws(()=>run('Owner',{...receipt,qty:999}))
assert.throws(()=>run('Owner',{...receipt,expiry:date(4)}))
run('Owner',receipt);assert.equal(left(),10)
state.inventory[0].lots.at(-1).expiry=date(-1)
state.inventory[0].lots.forEach(l=>l.expiry=date(-1))
assert.equal(left(),0)
const ctx={window:{scrollTo(){}},sessionStorage:{},document:{addEventListener(){},querySelector:()=>({close(){},showModal(){}})},console,assert}
vm.runInNewContext(read('icons.js')+'\n'+read('app.js').split('refresh();setInterval')[0]+';globalThis.runUI=(data)=>{s=data;for(let p of access[s.role]){go(p)};detail(s.orders[0]?.id||0)}',ctx)
for(let r of ['Owner','Kitchen','Sales','Waiter'])ctx.runUI(view(state,r))
console.log('Passed restaurant lifecycle, roles, stock and rendering tests')

async function standalone(){
 const root={},dialog={close(){},showModal(){}}
 const c={console,document:{addEventListener(){},querySelector:k=>k==='dialog'?dialog:root},window:{scrollTo(){}},sessionStorage:{},localStorage:{},location:{protocol:'file:'},navigator:{locks:{request:(k,f)=>f()}},setInterval(){},setTimeout(){},clearTimeout(){}}
 vm.runInNewContext(read('BMS360.html').split('<script>')[1].split('</script>')[0]+';globalThis.ui={login,go,save,add,receive,recipeDetail,tableView}',c)
 await new Promise(r=>setImmediate(r))
 assert.match(root.innerHTML,/Sales overview/)
 assert.match(root.innerHTML,/₹/)
 assert.match(root.innerHTML,/aria-label="BMS 360 by Valases"/)
 assert.match(root.innerHTML,/Dining room/)
 assert.match(c.ui.tableView(),/T20/)
 c.ui.go('Menu')
 c.ui.recipeDetail(3)
 assert.match(dialog.innerHTML,/1 serving available/)
 assert.match(dialog.innerHTML,/100 g/)
 for(const [page,pattern] of Object.entries({Kitchen:/Prep totals/,Billing:/Due now/,Inventory:/Use soon/,Purchases:/Reorder list/,Sales:/Payment mix/,Accounting:/Journal entries/,'Profit & loss':/Where sales go/,Team:/Workspace access/})){
  c.ui.go(page)
  assert.match(root.innerHTML,pattern)
  assert.doesNotMatch(root.innerHTML,/NaN|undefined/)
 }
 await c.ui.login('Customer')
 assert.match(root.innerHTML,/Last one left/)
 c.ui.add(3,1)
 assert.match(root.innerHTML,/Place order · ₹199/)
 await c.ui.save(order)
 assert.match(root.innerHTML,/Sold out/)
 await c.ui.login('Kitchen');assert.match(root.innerHTML,/Broccoli Soup/)
 await c.ui.login('Owner');c.ui.go('Inventory')
 await c.ui.save(receipt)
 c.ui.go('Live menu');assert.match(root.innerHTML,/10 available/)
 console.log('Standalone preview passed with simulated DOM and browser storage')
}
standalone()

