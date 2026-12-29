const entries=()=>s.entries.filter(e=>within(e.time)),totalType=t=>sum(entries().filter(e=>e.type===t),e=>e.amount)
function expense(){form('Paid expense','expense',field('Description','name')+field('Amount (₹)','amount','','number'))}

function report(){
 const a=sales(),total=revenue(a),mix=['UPI','Cash','Card'],items=new Map()
 for(const o of a)for(const l of o.lines)items.set(l.name,(items.get(l.name)||0)+l.qty*l.price)
 const sorted=[...items].sort((a,b)=>b[1]-a[1])
 return stats([['IndianRupee','Sales',cash(total)],['ReceiptText','Settled bills',a.length],['TrendingUp','Average bill',cash(total/(a.length||1))]])+
 `<div class="split">${card('Payment mix',mix.map((t,i)=>{
 const list=a.filter(o=>o.payment===t),v=revenue(list)
 return meter(t+' · '+list.length+' bills',v,total,cash(v),['','blue','purple'][i])
 }).join(''))}
 ${card('Top dishes by revenue',sorted.slice(0,5).map(([name,n])=>meter(esc(name),n,sorted[0][1],cash(n))).join('')||empty)}</div>`+
 card('Settled bills',segments(['All',...mix])+paginate(a.filter(o=>mode==='All'||o.payment===mode),list=>grid('Order|Date|Table|Payment|Items|Amount',list.map(o=>[btn('#'+o.id,`detail(${o.id})`,'link'),fmt(stamp(o.paidAt||o.time)),o.table,o.payment,sum(o.lines,l=>l.qty),cash(o.total)]))))
}
function journal(){
 const rows=entries().map(e=>[e.time,esc(e.name),e.type==='Purchase'?'Inventory':e.type,e.type==='Waste'?'Inventory':'Cash',e.amount,e.type])
 for(const o of sales()){
 const ref=btn('Bill #'+o.id,`detail(${o.id})`,'link')
 rows.push([o.paidAt||o.time,ref,o.payment,'Sales',o.total,'Sale'],[o.paidAt||o.time,ref,'Cost of sales','Inventory',o.cost,'Cost'])
 }
 const shown=rows.filter(row=>mode==='All'||row[5]===mode).sort((a,b)=>b[0]-a[0])
 const volume=sum(shown,row=>row[4])
 return stats([['BookOpen','Entries',shown.length],['ArrowDownRight','Debit total',cash(volume)],['ArrowUpRight','Credit total',cash(volume)]])+
 `<article><div class="row head"><h2>Journal entries</h2><small>INR · Debit and credit per entry</small></div>
 ${segments(['All','Sale','Cost','Purchase','Expense','Waste'])}
 ${paginate(shown,list=>grid('Date|Source|Reference|Debit|Credit|Amount',list.map(([t,ref,d,c,v,type])=>[fmt(stamp(t)),`<span class="pill">${type}</span>`,ref,d,c,cash(v)])))}</article>`
}
function profit(){
 const a=sales(),rev=revenue(a),cost=sum(a,o=>o.cost),w=totalType('Waste'),ex=totalType('Expense'),gross=rev-cost,net=gross-w-ex
 const pct=v=>rev?(v/rev*100).toFixed(1)+'%':'—'
 const values=[['Sales',rev],['Ingredient cost',cost],['Gross profit',gross],['Recorded waste',w],['Other expenses',ex],['Operating profit / loss',net]]
 return stats([['TrendingUp','Gross profit',cash(gross)],['Wallet','Operating result',cash(net)],['ChartPie','Operating margin',pct(net)]])+
 `<div class="split statement">${card('Operating statement',grid('Account|Amount|% of sales',values.map(([t,n])=>[t,`<b>${cash(n)}</b>`,pct(n)])))}
 ${card('Where sales go',meter('Ingredient cost',cost,rev,pct(cost),'blue')+meter('Recorded waste',w,rev,pct(w),'orange')+meter('Other expenses',ex,rev,pct(ex),'purple')+meter('Operating result',net,rev,pct(net))+
 `<div class="summary"><small>${fmt(daysAgo(range-1))} – ${fmt(s.today)}</small><h3 class="${net<0?'red':''}">${cash(net)}</h3></div>`)}</div>
 ${card('Calculation details','<p>Purchases enter inventory. Payment records the sale and the cost of the ingredients used. Write off expired stock under Inventory → Batches. This preview excludes taxes.</p>','Accounting','View journal')}`
}

