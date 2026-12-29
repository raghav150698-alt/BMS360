const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto')
process.chdir(__dirname)
require('./build.js')
const day=86400000,date=(n=0)=>new Date(Date.now()+19800000+n*day).toISOString().slice(0,10)
const roles=['Owner','Waiter','Kitchen','Sales','Customer']
const check=(ok,msg='Access denied')=>{if(!ok)throw Error(msg)}
const money=n=>Math.round(n*100)/100
function seed(){
 const inventory=[
 ['Broccoli','g',100,500,1000,4,.18],['Basmati rice','g',15200,5000,5000,180,.1],['Chicken','g',6700,3000,2000,2,.29],['Paneer','g',800,1000,1000,3,.38],['Tomato sauce','ml',4700,1000,1000,7,.12],['Pizza base','pc',28,10,10,3,32],['Mozzarella','g',2300,1000,500,8,.55],['Cream','ml',1100,500,500,3,.25],['Burger bun','pc',18,10,10,2,12],['Lemon','pc',8,12,20,6,6],['Penne','g',4000,1000,1000,180,.16],['Brownie','pc',24,8,12,5,40],['Lettuce','g',1600,400,500,3,.18]
 ].map(([name,unit,qty,min,moq,life,cost],id)=>({id,name,unit,min,moq,life,cost,lots:[{qty,cost,expiry:date(life-1)}]}))
 const menu=[
 ['Chicken Biryani',349,'Mains',{1:150,2:180}],['Paneer Butter Masala',299,'Mains',{3:120,4:100,7:40}],['Margherita Pizza',399,'Pizza',{5:1,4:60,6:100}],['Broccoli Soup',199,'Starters',{0:100,7:50}],['Classic Chicken Burger',249,'Mains',{8:1,2:110,12:25}],['Mint Lemonade',129,'Drinks',{9:1}],['Penne Arrabbiata',279,'Mains',{10:110,4:100}],['Chocolate Brownie',179,'Desserts',{11:1}],['Chicken Caesar Salad',269,'Starters',{2:100,12:100}]
 ].map(([name,price,category,recipe],id)=>({id,name,price,category,recipe,enabled:true}))
 let orders=[]
 for(let d=7;d>=0;d--){
 let j=0
 for(const [h,count] of (d%2?[2,5,3,7,10,7,12,8,5,7,6,9]:[3,6,4,9,8,15,11,7,10,8,14,18]).entries()){
 for(let k=0;k<count;k++){
 let i=[0,1,2,4,0,5,1,0,6,2,4,7,8,1,0,2,5,0,1][j++%19],m=menu[i],qty=j%3?1:2
 orders.unshift({id:1001+orders.length,time:Date.parse(date(-d)+'T08:00:00+05:30')+h*3600000+k*120000,table:j%12+1,lines:[{name:m.name,id:i,price:m.price,qty}],total:m.price*qty,cost:money(Object.entries(m.recipe).reduce((s,[a,b])=>s+b*inventory[a].cost,0)*qty),status:'Paid',payment:['UPI','Card','Cash'][j%3]})
 }}}
 const s={inventory,menu,orders,entries:[],version:1}
 for(let i=0;i<6;i++){
 let o=act(s,'Owner',{action:'order',table:[9,2,6,1,8,4][i],items:[{id:[0,4,2,1,6,0][i],qty:2},{id:5,qty:1}]})
 o.status=['Served','Ready','Preparing','Ready','Preparing','New'][i];o.time-=60000*(21-i*4)
 }
 return s
}
const available=i=>i.lots.reduce((sum,l)=>sum+(l.expiry>=date()?l.qty:0),0)
const portions=(s,m)=>m.enabled?Math.min(...Object.entries(m.recipe).map(([id,q])=>Math.floor(available(s.inventory[id])/q))):0
const num=(v,zero=false)=>{check(Number.isSafeInteger(v)&&v>=(zero?0:1)&&v<=1000000,'Enter a valid whole quantity');return v}
const amount=v=>{check(Number.isFinite(v)&&v>0&&v<=10000000&&money(v)>0,'Enter a positive amount');return money(v)}
const str=v=>{check(typeof v==='string'&&v.trim()&&v.length<=80,'Check the text fields');return v.trim()}
function act(s,r,b){
 const {action,id}=b,owner=r==='Owner',time=Date.now()
 if(action==='order'){
 check(owner||['Customer','Waiter','Sales'].includes(r))
 check(Array.isArray(b.items)&&b.items.length&&b.items.length<=100&&num(b.table)<=20,'Check table and order')
 let cost=0,total=0,used=[]
 const lines=b.items.map(({id,qty})=>{
 const m=s.menu[num(id,true)]
 check(m&&num(qty)<=portions(s,m),'Stock changed. Please review your order.')
 for(const [a,q] of Object.entries(m.recipe)){
 let need=q*qty
 for(const l of s.inventory[a].lots){
 if(l.expiry<date()||!l.qty||!need)continue
 const take=Math.min(need,l.qty);need-=take;l.qty-=take;cost+=take*l.cost;used.push({a,qty:take,cost:l.cost,expiry:l.expiry})
 }}
 total+=qty*m.price;return {id,qty,name:m.name,price:m.price}
 })
 const o={id:1001+s.orders.length,lines,total:money(total),cost:money(cost),table:b.table,status:'New',time,used}
 s.orders.unshift(o);return o
 }
 if(action==='advance'||action==='cancel'){
 const o=s.orders.find(o=>o.id===id)
 check(o&&o.status===b.status,'Order has changed')
 if(action==='cancel'){
 check((owner||r==='Waiter')&&o.status==='New')
 for(const {a,...l} of o.used)s.inventory[a].lots.push(l)
 s.inventory.forEach(i=>i.lots.sort((a,b)=>a.expiry.localeCompare(b.expiry)))
 o.status='Cancelled';return
 }
 const next={New:['Kitchen','Preparing'],Preparing:['Kitchen','Ready'],Ready:['Waiter','Served'],Served:['Sales','Paid']}[o.status]
 check(next&&(owner||next[0]===r))
 if(next[1]==='Paid'){check(['Cash','UPI','Card'].includes(b.payment));o.payment=b.payment;o.paidAt=time}
 o.status=next[1];return
 }
 check(owner)
 if(action==='dish'){
 const recipe={}
 for(const [key,v] of Object.entries(b.recipe)){check(s.inventory[num(+key,true)]?.id===+key&&String(+key)===key);recipe[key]=num(v)}
 check(Object.keys(recipe).length,'Add at least one ingredient')
 const n=id??s.menu.length;check(n===s.menu.length||s.menu[num(n,true)])
 s.menu[n]={id:n,name:str(b.name),category:str(b.category),price:amount(b.price),recipe,enabled:!!b.enabled};return
 }
 if(action==='expense'){s.entries.unshift({time,name:str(b.name),amount:amount(b.amount),type:'Expense'});return}
 if(action==='ingredient'){
 const i=id==null?{id:s.inventory.length,lots:[],cost:0}:s.inventory[num(id,true)]
 check(i&&['g','ml','pc'].includes(b.unit)&&(!i.lots.length||i.unit===b.unit)&&num(b.life)<=3650)
 check(!s.inventory.some(x=>x!==i&&x.name.toLowerCase()===str(b.name).toLowerCase()),'Ingredient already exists')
 Object.assign(i,{name:str(b.name),unit:b.unit,min:num(b.min,true),moq:num(b.moq),life:b.life});s.inventory[i.id]=i;return
 }
 const i=s.inventory[num(id,true)],qty=num(b.qty)
 check(i)
 if(action==='receive'){
 check(qty>=i.moq,'Below minimum purchase quantity')
 check(typeof b.expiry==='string'&&/^\d{4}-\d\d-\d\d$/.test(b.expiry)&&b.expiry>=date()&&b.expiry<=date(i.life-1)&&new Date(b.expiry).toISOString().startsWith(b.expiry),'Check use-by date against shelf life')
 const paid=amount(b.amount)
 i.cost=paid/qty;i.lots.push({qty,expiry:b.expiry,cost:i.cost});i.lots.sort((a,b)=>a.expiry.localeCompare(b.expiry))
 s.entries.unshift({type:'Purchase',name:i.name+' · '+str(b.vendor),time,qty,unit:i.unit,amount:paid});return
 }
 check(action==='waste')
 const l=i.lots[num(b.index,true)];check(l&&qty<=l.qty,'Check batch quantity');l.qty-=qty
 s.entries.unshift({type:'Waste',time,name:i.name+' · '+str(b.reason),qty,unit:i.unit,amount:money(qty*l.cost)})
}
function view(s,r){
 const owner=r==='Owner',customer=r==='Customer'
 return {role:r,version:s.version,today:date(),inventory:owner?s.inventory:undefined,entries:owner?s.entries:undefined,
 menu:r==='Kitchen'?[]:s.menu.filter(m=>owner||m.enabled).map(({recipe,...m})=>({...m,left:portions(s,{...m,recipe}),recipe:owner?recipe:undefined})),
 orders:customer?[]:s.orders.filter(o=>owner||(['Sales'].includes(r)&&o.status==='Paid')||!['Cancelled','Paid'].includes(o.status)).map(({used,cost,...o})=>owner?{...o,cost}:r==='Kitchen'?{id:o.id,status:o.status,table:o.table,time:o.time,lines:o.lines.map(({name,qty})=>({name,qty}))}:o)}
}
const file='local.json',sessions=new Map()
let state=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):seed()
const port=Number(process.env.BMS_PORT||3611)
http.createServer((req,res)=>{
 res.setHeader('Cache-Control','no-store')
 const p=req.url.split('?')[0]
 if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host)){res.writeHead(403);return res.end()}
 if(['/', '/app.js','/style.css','/icons.js','/food.png'].includes(p)){
 const f=p==='/'?'index.html':p.slice(1)
 if(!fs.existsSync(f)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({js:'text/javascript',css:'text/css',html:'text/html',png:'image/png'})[f.split('.')[1]]);return res.end(fs.readFileSync(f))}
 res.setHeader('Content-Type','application/json')
 let raw='';req.on('data',c=>{raw+=c;if(raw.length>100000)req.destroy()});req.on('end',()=>{
 try{
 check(req.method==='POST'&&req.headers['content-type']==='application/json'&&(!req.headers.origin||req.headers.origin==='http://'+req.headers.host))
 const b=JSON.parse(raw)
 if(p==='/demo'){check(roles.includes(b.role));let token=crypto.randomUUID();sessions.set(token,b.role);return res.end(JSON.stringify({token}))}
 const role=sessions.get(req.headers.authorization);check(role,'Sign in')
 if(p==='/action'){
 let copy=structuredClone(state)
 const order=act(copy,role,b);copy.version++
 fs.writeFileSync(file+'.tmp',JSON.stringify(copy));fs.renameSync(file+'.tmp',file);state=copy
 return res.end(JSON.stringify({id:order?.id}))
 }
 check(p==='/state')
 res.end(JSON.stringify(b.version===state.version&&b.today===date()?{}:view(state,role)))
 }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message}))}
 })
}).listen(port,'127.0.0.1',()=>{
 const url='http://localhost:'+port+'/'
 console.log('BMS 360 on '+url)
 if(process.platform==='win32'&&process.env.BMS_OPEN==='1'){
  require('node:child_process').execFile('cmd.exe',['/d','/c','start','',url],{windowsHide:true},err=>{
   if(err)console.log('Open '+url+' in your browser.')
  })
 }
})

