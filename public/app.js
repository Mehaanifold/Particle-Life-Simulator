const $=id=>document.getElementById(id)
const icons={
 reset:'M4 11a8 8 0 1 1 2 6 M4 4v7h7',
 settings:'M3 7h4m4 0h10M3 17h10m4 0h4 M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
 attract:'M3 3l6 6V4M9 9H4m17 12-6-6v5m0-5h5M3 21l6-6H4m5 0v5M21 3l-6 6V4m0 5h5',
 repel:'M9 9 3 3v5M3 3h5m7 12 6 6v-5m0 5h-5M9 15l-6 6v-5m0 5h5M15 9l6-6v5m0-5h-5',
 swirl:'M21 12a9 9 0 1 1-9-9 7 7 0 1 1-7 7 5 5 0 1 1 5 5 3 3 0 1 1 3-3',
 pause:'M8 5v14M16 5v14',play:'M6 4v16l13-8Z'
}
function icon(key){
 return '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+(key==='pause'?4:2)+'"><path d="'+icons[key]+'"/></svg>'
}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d',{alpha:false})
const mobile=matchMedia('(max-width:760px)').matches
document.body.classList.toggle('hidden',mobile)
const colors=['#53ecd8','#a78aff','#ff648e','#ffba52','#80ee68','#549bff','#fff58b','#f390ff','#f8fafc','#ff7043','#1eb3b9','#cbce50']
const names=['Mint','Violet','Pink','Amber','Green','Blue','Yellow','Lilac','White','Orange','Teal','Lime']
let n=mobile?2000:6000,k=6,radius=34,force=.16,drag=.12,size=1.65
let world,rules,selected=1,paused=false,mode=0,pointer=null,dirty=true
function restart(){
 world=new World(n,k,canvas.clientWidth/canvas.clientHeight,$('preset').selectedIndex===0)
 $('population').textContent=n.toLocaleString('en-US')
 $('species').textContent=k
 dirty=true
}
function slider(parent,name,min,max,step,value,change,format=x=>x){
 const label=document.createElement('label'),out=document.createElement('output'),input=document.createElement('input')
 Object.assign(input,{type:'range',min,max,step,value})
 input.setAttribute('aria-label',name)
 label.innerHTML=name
 label.append(out)
 $(parent).append(label,input)
 function update(){
  out.textContent=format(+input.value)
  input.style.setProperty('--v',100*(input.value-min)/(max-min)+'%')
 }
 update()
 input.oninput=()=>{update();change(+input.value)}
 return label
}
slider('setup','Particles',500,30000,500,n,x=>{n=x;restart()},x=>x.toLocaleString('en-US'))
slider('setup','Particle types',4,12,1,k,x=>{
 const old=k,prev=rules
 k=x;selected=1
 if($('preset').value==='Custom'){
  rules=Array.from({length:k*k},(_,i)=>{
   const a=Math.floor(i/k),b=i%k
   return a<old&&b<old?prev[a*old+b]:0
  })
  matrix();restart()
 }else preset()
})
slider('physics','Interaction radius',15,65,1,radius,x=>radius=x)
slider('physics','Force strength',0,.5,.01,force,x=>force=x)
slider('physics','Friction',.01,.5,.01,drag,x=>drag=x)
slider('physics','Particle size',.5,4,.05,size,x=>{size=x;dirty=true})
function preset(){
 const id=$('preset').selectedIndex
 rules=Array.from({length:k*k},(_,i)=>{
  const a=Math.floor(i/k),b=i%k,d=(b-a+k)%k
  if(id===0)return d===0 ? .48:d===1 ? .85:d===k-1?-.63:d===2 ? .23:-.24
  if(id===1)return d===0 ? .95:d===1||d===k-1?.35:-.7
  if(id===2)return d===1?1:d===k-1?-.95:d===0 ? .15:-.05
  if(id===3)return d===0?-.55:.28
  return Math.round(Math.random()*200-100)/100
 })
 matrix();restart()
}
function paint(el,i){
 const v=rules[i],rgb=v<0?[255,102,136]:[82,229,187]
 el.style.background='rgb('+[39,43,56].map((c,j)=>Math.round(c+(rgb[j]-c)*Math.abs(v))).join(',')+')'
 el.title=names[Math.floor(i/k)]+' toward '+names[i%k]+' '+v.toFixed(2)
 el.setAttribute('aria-label',el.title)
}
const dot=i=>'<span class="dot" style="background:'+colors[i]+'"></span>'
function matrix(){
 const grid=$('matrix')
 grid.style.gridTemplateColumns='16px repeat('+k+',1fr)'
 grid.innerHTML='<span></span>'+names.slice(0,k).map((_,i)=>dot(i)).join('')
 for(let i=0;i<rules.length;i++){
  if(i%k===0)grid.insertAdjacentHTML('beforeend',dot(i/k))
  const el=document.createElement('button')
  paint(el,i)
  el.onclick=()=>{selected=i;edit()}
  grid.append(el)
 }
 edit()
}
function edit(){
 const cells=document.querySelectorAll('#matrix button')
 cells.forEach((el,i)=>el.setAttribute('aria-pressed',i===selected))
 const a=Math.floor(selected/k),b=selected%k
 $('rule').replaceChildren()
 const label=slider('rule',names[a]+' toward '+names[b],-1,1,.01,rules[selected],v=>{
  rules[selected]=v;paint(cells[selected],selected);$('preset').selectedIndex=5
 },x=>(x>0?'+':'')+x.toFixed(2))
 label.firstChild.remove()
 label.insertAdjacentHTML('afterbegin','<span>'+dot(a)+names[a]+' → '+dot(b)+names[b]+'</span>')
}
$('shuffle').onclick=()=>{
 rules=rules.map(()=>Math.round(Math.random()*200-100)/100)
 $('preset').selectedIndex=5;matrix()
}
$('preset').onchange=preset
$('reset').onclick=restart
$('toggle').onclick=$('close').onclick=()=>document.body.classList.toggle('hidden')
function pauseLabel(){
 $('pause').innerHTML=paused?icon('play')+'Play':icon('pause')+'Pause'
}
$('pause').onclick=()=>{paused=!paused;pauseLabel()}
window.onkeydown=e=>{
 if(e.code==='Space'&&!e.repeat&&!e.target.matches('button,select,input')){
  e.preventDefault();$('pause').click()
 }
}
const modes=document.querySelectorAll('nav button')
modes.forEach((el,i)=>el.onclick=()=>{
 mode=i;modes.forEach((b,j)=>b.classList.toggle('active',j===i))
})
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);move(e)}
function move(e){
 pointer={x:e.offsetX/canvas.clientWidth,y:e.offsetY/canvas.clientHeight,mode}
}
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))move(e)}
canvas.onlostpointercapture=()=>pointer=null
new ResizeObserver(()=>{
 const scale=Math.min(devicePixelRatio,2)
 canvas.width=canvas.clientWidth*scale;canvas.height=canvas.clientHeight*scale
 dirty=true
 draw()
}).observe(canvas)
function draw(){
 const {width:w,height:h}=canvas
 ctx.fillStyle=$('trail').checked&&!dirty?'rgba(5,7,14,.19)':'#05070e'
 ctx.fillRect(0,0,w,h)
 const r=size*w/canvas.clientWidth
 for(let t=0;t<k;t++){
  ctx.fillStyle=colors[t]
  ctx.beginPath()
  for(let i=t;i<n;i+=k){
   const x=world.x[i]*w/world.w,y=world.y[i]*h/world.h
   ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,Math.PI*2)
  }
  ctx.fill()
 }
 dirty=false
}
let start=performance.now(),frames=0,last=0
function tick(now){
 if(!paused&&now-last>=15){
  last=now
  world.step(rules,radius,force,drag,$('wrap').checked,pointer)
  frames++
  draw()
 }else if(dirty)draw()
 if(now-start>=600){
  $('fps').textContent=paused?'Paused':Math.round(frames*1000/(now-start))+' FPS'
  start=now;frames=0
 }
 requestAnimationFrame(tick)
}
pauseLabel();preset();requestAnimationFrame(tick)

