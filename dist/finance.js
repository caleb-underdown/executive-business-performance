const Finance=(()=>{
const names=['Southeast','Midwest','Northeast','West']
const plans={Downside:[-7,-2,5],Base:[3,-.5,2],Upside:[9,1.5,1]}
const periods={ytd:[0,9],q3:[6,9],q4:[9,12],fy:[0,12]}
const keys=['sales','goods','pay','freight','other']
const round=Math.round
function totals(x){
 const gross=x.sales-x.goods,ops=x.pay+x.freight+x.other,cost=x.goods+ops,profit=x.sales-cost
 return {...x,gross,ops,cost,profit,margin:100*profit/x.sales,gm:100*gross/x.sales}
}
const add=items=>totals(Object.fromEntries(keys.map(k=>[k,items.reduce((s,x)=>s+x[k],0)])))
const book=names.flatMap((name,r)=>Array.from({length:12},(_,m)=>{
 const base=[402000,328000,274000,233000][r],season=[.84,.89,1.03,.98,1.06,1.07,1,.94,1.1,1.14,1.21,1.04][m]
 const sales=round(base*season*(1+.023*Math.sin(m*2+r)))
 const budget=totals({sales,goods:round(sales*([.645,.676,.62,.664][r]+.005*Math.cos(m))),pay:round(base*(.123+.002*Math.floor(m/3))),freight:round(sales*[.048,.052,.044,.067][r]),other:round(base*(.057+.004*Math.sin(m+r)))})
 let actual=null
 if(m<9){
 const s=round(sales*(1+[.065,.018,.04,-.022][r]+[-.04,.018,.039,-.022,.013,.027,-.056,.015,.058][m]+.021*Math.sin(m*4+r)))
 actual=totals({sales:s,goods:round(s*(budget.goods/sales+[.004,.014,-.006,.021][r]+.006*Math.cos(m+r))),pay:round(budget.pay*(1.012+.024*Math.cos(m+r)+(m===8?.045:0))),freight:round(s*(budget.freight/sales+(r===3?.017:.002)+.004*Math.sin(m))),other:round(budget.other*(.98+.04*Math.cos(m*2+r)))+(m===6&&r===1?16800:0)})
 }
 return {name,m,budget,actual}
}))
function build(scenario){
 const [salesChange,gmChange,opsChange]=scenario
 return book.map(({name,m,budget:b,actual})=>{
 const sales=round(b.sales*(1+salesChange/100)),adjust=k=>round(b[k]*(1+opsChange/100))
 const result=actual||totals({sales,goods:round(sales*(b.goods/b.sales-gmChange/100)),pay:adjust('pay'),freight:adjust('freight'),other:adjust('other')})
 return {name,m,b:b,a:result}
 })
}
function get(data,t,region){
 const [lo,hi]=periods[t]
 const rows=data.filter(x=>x.m>=lo&&x.m<hi&&(region==='All'||x.name===region))
 return {rows,a:add(rows.map(x=>x.a)),b:add(rows.map(x=>x.b))}
}
return {names,plans,periods,keys,add,build,get}
})()
