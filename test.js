const assert=require('node:assert/strict')
const World=new Function(require('fs').readFileSync('public/engine.js','utf8')+';return World')()
for(const k of [4,6,12]){
 const n=k===12?30000:6000
 const world=new World(n,k,1.35,true)
 const rules=Float32Array.from({length:k*k},()=>Math.random()*2-1)
 for(const wrap of [true,false]){
  const start=performance.now()
  for(let i=0;i<40;i++)world.step(rules,34,.16,.12,wrap,{x:.5,y:.5,mode:i%3})
  console.log(n,k,wrap,(performance.now()-start)/40,'ms/step')
  assert(world.x.every(x=>x>=0&&x<=world.w))
  assert(world.y.every(y=>y>=0&&y<=world.h))
 }
}
const w=new World(100,4,1,false)
w.x.fill(50);w.y.fill(50)
w.x[0]=5;w.x[1]=w.w-5;w.y[0]=w.y[1]=5
const rules=new Float32Array(16)
rules[1]=1;rules[4]=-1
w.step(rules,20,1,0,false)
assert.equal(w.u[0],0)
w.step(rules,20,1,0,true)
assert(w.u[0]<0&&w.u[1]<0)
