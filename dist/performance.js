const $=id=>document.getElementById(id),F=Finance,months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const labels={sales:'Revenue',goods:'Product costs',gross:'Gross profit',gm:'Gross margin',pay:'Payroll',freight:'Freight',other:'Overhead',ops:'Operating expenses',cost:'Total expenses',profit:'Operating profit',margin:'Operating margin'}
const rates=['gm','margin'],expense=['goods','pay','freight','other','ops','cost']
const money=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US')
const sign=n=>n>0?'+':'',pct=n=>n.toFixed(1)+'%',pp=n=>sign(n)+n.toFixed(2)+' pp'
const compact=n=>(n<0?'−':'')+'$'+(Math.abs(n)>=1e6?(Math.abs(n)/1e6).toFixed(2)+'M':Math.abs(n)>=10000?(Math.abs(n)/1000).toFixed(1)+'K':Math.abs(n).toLocaleString('en-US'))
const favorable=(k,d)=>d===0?'':(expense.includes(k)?-d:d)>0?'good':'bad'
const val=(k,v,short=false)=>rates.includes(k)?pct(v):short?compact(v):money(v)
const diff=(k,d,short=false)=>rates.includes(k)?pp(d):sign(d)+val(k,d,short)
let time='ytd',scenario='Base',data,regional,monthData
const region=()=>$('region').value, selected=()=>[0,1,2].map(i=>+$('s'+i).value)
F.names.forEach(n=>$('region').add(new Option(n,n)))
function period(){return document.querySelector(`[data-time="${time}"]`).textContent}
function render(){
 const v=selected()
 data=F.build(v)
 const reg=region()
 regional=data.filter(x=>reg==='All'||x.name===reg)
 const {a,b}=F.get(data,time,reg),typ=time==='fy'?'Actual + forecast':time==='q4'?'Forecast':'Actual'
 const budgetGap=a.profit-b.profit
 document.querySelectorAll('[data-time]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.time===time))
 document.querySelectorAll('[data-preset]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.preset===scenario))
 $('tiles').innerHTML=['sales','cost','profit','margin'].map(k=>`<article><h3>${labels[k]}</h3><strong title="${val(k,a[k])}">${val(k,a[k],true)}</strong><p class="${favorable(k,a[k]-b[k])}">${diff(k,a[k]-b[k],true)} vs. budget</p></article>`).join('')
 const items=F.keys.map(k=>[k,(a[k]-b[k])*(k==='sales'?1:-1)])
 const max=Math.max(1,...items.map(x=>Math.abs(x[1])))
 $('driverSub').textContent=`${period()} · Impact vs. budget`
 $('drivers').innerHTML=items.map(([k,n])=>`<div class="driver"><div class="row"><span>${labels[k]}</span><b class="${favorable('profit',n)}">${diff('profit',n)}</b></div><div class="track"><i class="${n<0?'neg':''}" style="left:${50+Math.min(0,n)*50/max}%;width:${50*Math.abs(n)/max}%"></i></div></div>`).join('')
 $('net').innerHTML=`<span>Operating profit variance</span><span class="${favorable('profit',budgetGap)}">${diff('profit',budgetGap)}</span>`
 const gap=(n)=>n===0?'on budget':`${money(Math.abs(n))} ${n>0?'above':'below'} budget`
 $('takeaway').textContent=`${reg==='All'?'All regions':reg} · Operating profit is ${gap(budgetGap)}.`
 const key=['pay','freight','other'].sort((x,y)=>Math.abs(a[y]-b[y])-Math.abs(a[x]-b[x]))[0]
 $('why').textContent=`Gross profit is ${gap(a.gross-b.gross)}. Operating expenses are ${gap(a.ops-b.ops)}`+(a[key]===b[key]?'.':`, with the largest difference in ${labels[key].toLowerCase()} (${diff(key,a[key]-b[key])}).`)
 monthData=months.map((name,m)=>{const rows=regional.filter(x=>x.m===m);return {name,a:F.add(rows.map(x=>x.a)),b:F.add(rows.map(x=>x.b))}})
 draw()
 v.forEach((n,i)=>$('v'+i).textContent=sign(n)+n+(i===1?' pp':'%'))
 const fy=F.get(data,'fy',reg),q=F.get(data,'q4',reg)
 $('sensitivity').innerHTML=['Revenue vs. budget','Gross margin','Operating expenses vs. budget'].map((label,i)=>{
 let adjusted=selected(),step=adjusted[i]+1>+$('s'+i).max?-1:1
 adjusted[i]+=step
 let delta=F.get(F.build(adjusted),'fy',reg).a.profit-fy.a.profit
 return '<div class="pair">'+label+(step>0?' +1':' −1')+' percentage point<b>'+sign(delta)+money(delta)+'</b></div>'
 }).join('')
 $('outlook').innerHTML=`<p class="kicker">${scenario} · ${reg==='All'?'All regions':reg}</p><h3 style="margin-top:10px">Full-year operating profit</h3><strong>${money(fy.a.profit)}</strong><p class="${favorable('profit',fy.a.profit-fy.b.profit)}">${gap(fy.a.profit-fy.b.profit)}</p><div class="row">Q4 revenue <b>${money(q.a.sales)}</b></div><div class="row">Q4 operating profit <b>${money(q.a.profit)}</b></div><div class="row">Full-year margin <b>${pct(fy.a.margin)}</b></div>`
 const required=q.a.gm+100*(fy.b.profit-fy.a.profit)/q.a.sales
 $('outlook').insertAdjacentHTML('beforeend',`<p class="target">At these sales and operating costs, Q4 gross margin needs to reach <b>${required.toFixed(2)}%</b> to meet the annual profit budget. This scenario models <b>${q.a.gm.toFixed(2)}%</b>.</p>`)
 $('context').textContent=period()+' · '+(reg==='All'?'All regions':reg)+(time==='fy'||time==='q4'?' · '+scenario:'')
 $('basis').textContent=typ
 $('pnl').innerHTML=Object.keys(labels).map(k=>{
 const d=a[k]-b[k],pc=100*d/b[k]
 return `<tr class="${['gross','ops','cost','profit','margin'].includes(k)?'total':''}"><td>${labels[k]}</td><td>${val(k,a[k])}</td><td>${val(k,b[k])}</td><td class="${favorable(k,d)}">${diff(k,d)}</td><td>${rates.includes(k)?'—':sign(pc)+pct(pc)}</td></tr>`
 }).join('')
 $('regionInfo').textContent=period()+' · Select a region to focus the dashboard.'
 $('regions').innerHTML=[...F.names,'All'].map(n=>{
 const {a,b}=F.get(data,time,n)
 return `<tr class="${reg===n?'active':''} ${n==='All'?'total':''}"><td><button data-region="${n}">${n==='All'?'All regions':n}</button></td><td>${money(a.sales)}</td><td>${money(a.profit)}</td><td>${pct(a.margin)}</td><td class="${favorable('profit',a.profit-b.profit)}">${diff('profit',a.profit-b.profit)}</td></tr>`
 }).join('')
}
function draw(){
 const w=Math.max(230,$('plot').clientWidth),k=$('metric').value,L=w<410?48:62,R=w-5,T=16,B=220,dx=(R-L)/12
 const values=monthData.flatMap(x=>[x.a[k],x.b[k]]),max=Math.max(...values),min=Math.min(0,...values)
 const scale=Math.pow(10,Math.floor(Math.log10((max-min)/4))),step=Math.ceil((max-min)/(4*scale))*scale
 const high=Math.ceil(max/step)*step,low=Math.floor(min/step)*step,y=n=>B-(n-low)/(high-low)*(B-T)
 let s=`<svg role="group" aria-label="Monthly ${labels[k]} compared with budget" viewBox="0 0 ${w} 249"><defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(40)"><rect width="6" height="6" fill="#c3e7e2"/><rect width="2.5" height="6" fill="#298e83"/></pattern></defs>`
 for(let n=low;n<=high;n+=step){
 const lab=k==='margin'?n+'%':(n<0?'−':'')+'$'+(Math.abs(n)>=1e6?+(Math.abs(n)/1e6).toFixed(2)+'M':n===0?'0':Math.abs(n)/1000+'K')
 s+=`<path d="M${L} ${y(n)} H${R}" stroke="${n===0?'#94a7a6':'#e2e9e7'}"/><text x="${L-7}" y="${y(n)+4}" text-anchor="end">${lab}</text>`
 }
 const [lo,hi]=F.periods[time],read=[]
 monthData.forEach(({name,a,b},i)=>{
 const center=L+(i+.5)*dx,barWidth=dx*.62
 read.push(`${name} ${i<9?'actual':'forecast'} ${val(k,a[k])} · Budget ${val(k,b[k])} · ${diff(k,a[k]-b[k])}`)
 s+=`<rect x="${center-barWidth/2}" width="${barWidth}" y="${Math.min(y(a[k]),y(0))}" height="${Math.abs(y(a[k])-y(0))}" rx="3" opacity="${i>=lo&&i<hi?1:.32}" fill="${i<9?'#00796c':'url(#hatch)'}"/><text x="${center}" y="240" text-anchor="middle">${dx<29?name[0]:name}</text>`
 })
 s+=`<polyline points="${monthData.map((v,i)=>[L+(i+.5)*dx,y(v.b[k])].join(',')).join(' ')}" fill="none" stroke="#d35822" stroke-width="2.4" stroke-dasharray="5 3"/>`
 read.forEach((v,i)=>{s+=`<circle cx="${L+(i+.5)*dx}" cy="${y(monthData[i].b[k])}" r="3" fill="#d35822" stroke="white"/><rect role="img" tabindex="0" aria-label="${v}" data-index="${i}" x="${L+i*dx}" width="${dx}" y="0" height="248" fill="transparent"/>`})
 $('plot').innerHTML=s+'</svg>'
 $('readout').textContent=read[hi-1]
 for(const rect of $('plot').querySelectorAll('[data-index]')){
 rect.onfocus=rect.onpointerenter=rect.onclick=()=>{$('readout').textContent=read[rect.dataset.index];rect.setAttribute('fill','#17392c0e')}
 rect.onblur=rect.onpointerleave=()=>rect.setAttribute('fill','transparent')
 }
}
function preset(n){scenario=n;F.plans[n].forEach((x,i)=>$('s'+i).value=x);render()}
$('reset').onclick=()=>{time='ytd';$('region').value='All';$('metric').value='sales';preset('Base')}
$('time').onclick=e=>{if(e.target.dataset.time){time=e.target.dataset.time;render()}}
$('presets').onclick=e=>{if(e.target.dataset.preset)preset(e.target.dataset.preset)}
$('region').onchange=render
$('metric').onchange=draw
$('regions').onclick=e=>{if(e.target.dataset.region){$('region').value=e.target.dataset.region;render();$('time').scrollIntoView()}}
$('guide').onclick=()=>document.querySelector('dialog').showModal()
for(let i=0;i<3;i++)$('s'+i).oninput=()=>{scenario=Object.keys(F.plans).find(n=>F.plans[n].every((v,i)=>v===selected()[i]))||'Custom';render()}
function makeCSV(){
 const fields=Object.keys(labels),fieldsFor=x=>fields.map(k=>rates.includes(k)?x[k].toFixed(4):x[k])
 const factors=selected()
 const title=['Simulation','Month','Region','Basis','Scenario','Q4 sales vs budget %','Q4 margin shift pp','Q4 operating costs vs budget %',...['Reported','Budget'].flatMap(p=>fields.map(k=>p+' '+labels[k]+(rates.includes(k)?' %':' USD')))]
 const rows=F.get(data,time,region()).rows.map(x=>['Fictional',months[x.m]+' 2026',x.name,x.m<9?'Actual':'Forecast',...(x.m<9?['','','','']:[scenario,...factors]),...fieldsFor(x.a),...fieldsFor(x.b)])
 return [title,...rows].map(row=>row.join(',')).join('\r\n')
}
$('csv').onclick=()=>{
 const url=URL.createObjectURL(new Blob([makeCSV()],{type:'text/csv;charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download=`Cedar-Ridge-Fictional-${region()}-${time}-${scenario}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
window.addEventListener('resize',draw)
preset('Base')
