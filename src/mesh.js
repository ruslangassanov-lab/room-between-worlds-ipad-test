// Procedural mesh builder. All solids are emitted in world coordinates.
// Opaque meshes, contact shadows and lamp coronas are separate batches.
(() => {
  'use strict';
  const {sin,cos,hypot,PI}=Math, tau=2*PI;
  const plus=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const mul=(a,s)=>a.map(v=>v*s);
  const unit=a=>mul(a,1/(hypot(...a)||1));
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const rgb=c=>[c>>16&255,c>>8&255,c&255].map(n=>n/255);
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function workshop(){
    const bins={}, colors=new Map();
    let bin,layer='';
    // Isolate a moving solid together with its light and contact shadow.
    function group(id='solid',actor=false){
      layer=actor?id:'';
      bin=bins[id]||(bins[id]={data:new Float32Array(id==='solid'?122880:1920),length:0});
    }
    group();
    function emit(p,n,c,e){
      if(!colors.has(c))colors.set(c,rgb(c));
      const [r,g,b]=colors.get(c);
      if(bin.length+10>bin.data.length){
        const next=new Float32Array(bin.data.length*2);
        next.set(bin.data);bin.data=next;
      }
      const a=bin.data,i=bin.length;
      a[i]=p[0];a[i+1]=p[1];a[i+2]=p[2];a[i+3]=n[0];a[i+4]=n[1];a[i+5]=n[2];
      a[i+6]=r;a[i+7]=g;a[i+8]=b;a[i+9]=e;bin.length=i+10;
    }
    function tri(a,b,c,col,em=0,normal){
      const n=normal||unit(cross(sub(b,a),sub(c,a)));
      for(const v of [a,b,c])emit(v,n,col,em);
    }
    function quad(a,b,c,d,col,em=0,normal){
      const n=normal||unit(cross(sub(b,a),sub(c,a)));
      for(const v of [a,b,c,a,c,d])emit(v,n,col,em);
    }
    function box(x,y,z,w,h,d,c,e=0,yaw=0){
      const co=cos(yaw),si=sin(yaw);
      const pt=(i,j,k)=>[x+co*w*i+si*d*k,y+h*j,z+co*d*k-si*w*i];
      const p=[-.5,.5].flatMap(k=>[-.5,.5].flatMap(j=>[-.5,.5].map(i=>pt(i,j,k))));
      for(const [a,b,u,v] of [[4,5,7,6],[1,0,2,3],[0,4,6,2],[5,1,3,7],[2,6,7,3],[4,0,1,5]]){
        quad(p[a],p[b],p[u],p[v],c,e);
      }
    }
    // A circular frustum about any two endpoints, including its end caps.
    function rod(a,b,r,c,top=r,sides=8,e=0){
      const axis=sub(b,a), h=hypot(...axis), up=unit(axis);
      const right=unit(cross(up,Math.abs(up[1])<.9?[0,1,0]:[1,0,0]));
      const fwd=cross(up,right);
      const ring=i=>plus(mul(right,cos(tau*i/sides)),mul(fwd,sin(tau*i/sides)));
      let prev=ring(0);
      for(let i=1;i<=sides;i++){
        const next=ring(i);
        const p=plus(a,mul(prev,r)), q=plus(a,mul(next,r));
        const s=plus(b,mul(prev,top)), t=plus(b,mul(next,top));
        const n=unit(plus(mul(plus(prev,next),.5*h),mul(up,r-top)));
        if(r){
          for(const v of [p,q,t])emit(v,n,c,e);
          for(const v of [a,q,p])emit(v,mul(up,-1),c,e);
        }
        if(top){
          for(const v of [p,t,s])emit(v,n,c,e);
          for(const v of [b,s,t])emit(v,up,c,e);
        }
        prev=next;
      }
    }
    const post=(x,y,z,r,h,c,top=r,n=10,e=0)=>rod([x,y,z],[x,y+h,z],r,c,top,n,e);
    function ball(x,y,z,w,h,d,c,e=0,n=10,tilt=0){
      const steps=Math.max(4,Math.round(n*.6)),ca=cos(tilt),sa=sin(tilt);
      const rot=(x,y,z)=>[x*ca-y*sa,y*ca+x*sa,z];
      let last;
      for(let j=0;j<=steps;j++){
        const a=PI*(j/steps-.5);
        const ring=[];
        for(let i=0;i<=n;i++){
          const u=cos(a)*cos(i*tau/n),v=sin(a),f=cos(a)*sin(i*tau/n);
          ring.push([plus([x,y,z],rot(w*u,h*v,d*f)), unit(rot(u/w,v/h,f/d))]);
          if(!i||!j)continue;
          if(j>1)for(const l of [last[i-1],ring[i-1],last[i]])emit(...l,c,e);
          if(j<steps)for(const l of [ring[i-1],ring[i],last[i]])emit(...l,c,e);
        }
        last=ring;
      }
    }
    function shadow(x,y,z,w,d,a=.32){
      const old=bin,key=layer; group(layer+'shadow');layer=key;
      for(const p of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]])
        emit([x+p[0]*w,y,z+p[1]*d],[p[0],p[1],0],0x20172e,a);
      bin=old;
    }
    function glow(x,y,z,r,c=0xff9941,a=.58,id='glow'){
      const old=bin,key=layer; group(layer+id);layer=key;
      for(const p of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]])
        emit([x,y,z],[p[0],p[1],r],c,a);
      bin=old;
    }
    const line=(pts,r,c,e=0,n=5)=>{
      for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,c,r,n,e);
    };
    function finish(){
      return Object.fromEntries(Object.entries(bins).filter(([,v])=>v.length)
        .map(([k,v])=>[k,v.data.slice(0,v.length)]));
    }
    function bookmark(){
      const saved=bin,owner=layer;
      return ()=>{bin=saved;layer=owner;};
    }
    return {bookmark,box,rod,post,ball,line,tri,quad,shadow,glow,group,finish};
  }
  globalThis.Mesh={workshop,plus,sub,mul,unit,cross,dot,mix,rgb,random,tau};
})();
