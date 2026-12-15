class World {
  constructor(n,k,aspect,galaxy) {
    this.n=n
    this.k=k
    this.w=Math.sqrt(n*110*aspect)
    this.h=this.w/aspect
    for(const key of ['x','y','u','v']) this[key]=new Float32Array(n)
    this.next=new Int32Array(n)
    this.head=new Int32Array(0)
    const centers=[[.24,.25],[.69,.52],[.31,.76],[.81,.15],[.88,.84],[.48,.39]]
    for(let i=0;i<n;i++){
      let x=Math.random(),y=Math.random()
      if(galaxy && Math.random()<.8){
        const group=Math.floor(Math.random()*centers.length)
        const [a,b]=centers[group]
        const d=Math.sqrt(x), r=d*Math.min(this.w,this.h)*(group<3?.24:.135)
        const angle=d*5+Math.PI*2*((i%k+group)%k)/k+(y-.5)*.85
        x=a+r*Math.cos(angle)/this.w
        y=b+r*Math.sin(angle)/this.h
        this.u[i]=-.85*Math.sin(angle)
        this.v[i]=.85*Math.cos(angle)
      }
      this.x[i]=(x+1)%1*this.w
      this.y[i]=(y+1)%1*this.h
    }
  }
  step(rules,radius,force,drag,wrap,pointer){
    const {x,y,u,v,n,k,w,h,next}=this
    const r=Math.min(radius,w/3,h/3)
    const cols=Math.max(3,Math.floor(w/r)),rows=Math.max(3,Math.floor(h/r))
    if(this.head.length!==cols*rows)this.head=new Int32Array(cols*rows)
    const head=this.head
    head.fill(-1)
    // Insert one particle at a time so every pair is processed just once.
    for(let i=0;i<n;i++){
      const cx=Math.min(cols-1,Math.floor(x[i]*cols/w))
      const cy=Math.min(rows-1,Math.floor(y[i]*rows/h))
      const t=i%k
      for(let b=cy-1;b<=cy+1;b++){
        if(!wrap&&(b<0||b>=rows))continue
        const oy=b<0?-h:b>=rows?h:0
        for(let a=cx-1;a<=cx+1;a++){
          if(!wrap&&(a<0||a>=cols))continue
          const ox=a<0?-w:a>=cols?w:0
          for(let j=head[(b+rows)%rows*cols+(a+cols)%cols];j!==-1;j=next[j]){
            const dx=x[j]+ox-x[i],dy=y[j]+oy-y[i],sq=dx*dx+dy*dy
            if(sq>=r*r||sq===0)continue
            const d=Math.sqrt(sq),p=d/r,s=j%k
            const core=p<.22
            const f=force*(core?2*(p/.22-1):1-Math.abs(2*p-1.22)/.78)/d
            const fi=core?f:f*rules[t*k+s],fj=core?f:f*rules[s*k+t]
            u[i]+=dx*fi; v[i]+=dy*fi
            u[j]-=dx*fj; v[j]-=dy*fj
          }
        }
      }
      const cell=cy*cols+cx
      next[i]=head[cell];head[cell]=i
    }
    for(let i=0;i<n;i++){
      if(pointer){
        let dx=pointer.x*w-x[i],dy=pointer.y*h-y[i]
        const dist=Math.hypot(dx,dy),range=Math.min(w,h)*.19
        if(dist<range){
          const f=(1-dist/range)*2/(dist+1)*(pointer.mode===1?-1:1)
          u[i]+=f*(pointer.mode===2?-dy:dx)
          v[i]+=f*(pointer.mode===2?dx:dy)
        }
      }
      const decay=Math.min(1-drag,6/Math.sqrt(u[i]*u[i]+v[i]*v[i]))
      x[i]+=u[i]*=decay
      y[i]+=v[i]*=decay
      if(wrap){
        if(x[i]<0)x[i]+=w;else if(x[i]>=w)x[i]-=w
        if(y[i]<0)y[i]+=h;else if(y[i]>=h)y[i]-=h
      }else{
        if(x[i]<0||x[i]>=w){u[i]*=-1;x[i]=Math.max(0,Math.min(w-.001,x[i]))}
        if(y[i]<0||y[i]>=h){v[i]*=-1;y[i]=Math.max(0,Math.min(h-.001,y[i]))}
      }
    }
  }
}
