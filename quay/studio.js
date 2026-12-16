// Geometry shared by the set builders. Combine props by material before uploading.
(() => {
  'use strict';
  const T=THREE, V=(...a)=>new T.Vector3(...a), pi=Math.PI;
  let seed=937;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const gold=0xe49a48, iron=0x233145, light=0xffd57f;
  function put(parent,obj,x,y,z) {
    parent.add(obj); obj.position.set(x,y,z); return obj;
  }
  const group=(parent,...xyz)=>put(parent,new T.Group(),...xyz);
  const cache={}, mats=new Map();
  function mat(c){
    if(c.isMaterial)return c;
    if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
    return mats.get(c);
  }
  const lit=(color)=>new T.MeshBasicMaterial({color});
  const amber=lit(light), honey=lit(0xff9a41), white=lit(0xfff1bf);
  function shape(p,g,c,x,y,z,w=1,h=1,d=1){
    const o=put(p,new T.Mesh(g,mat(c)),x,y,z);
    o.scale.set(w,h,d); return o;
  }
  const box=(p,c,x,y,z,w,h,d)=>shape(p,cache.cube??=new T.BoxGeometry(),c,x,y,z,w,h,d);
  function pole(p,c,x,y,z,r,h,top=1,n=10){
    const key='p'+n+':'+top;
    return shape(p,cache[key]??=new T.CylinderGeometry(top,1,1,n),c,x,y,z,r,h,r);
  }
  const orb=(p,c,x,y,z,r,h=r,d=r)=>shape(p,cache.ball??=new T.SphereGeometry(1,10,7),c,x,y,z,r,h,d);
  function beam(p,c,a,b,r=.04,n=6){
    const f=V(...a),v=V(...b).sub(f), m=f.addScaledVector(v,.5);
    const o=pole(p,c,...m.toArray(),r,v.length(),1,n);
    o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o;
  }
  function texture(w,h,paint) {
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    paint(canvas.getContext('2d'),w,h);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    return map;
  }
  const radial=texture(128,128,c=>{
    const f=c.createRadialGradient(64,64,0,64,64,64);
    [1,.62,.34,.18,.1,.05,.01,0].forEach((a,i)=>f.addColorStop(i/7,'rgba(255,255,255,'+a+')'));
    c.fillStyle=f;c.fillRect(0,0,128,128);
  });
  const shadowMat=new T.MeshBasicMaterial({map:radial,color:0x100b21,transparent:true,opacity:.88,depthWrite:false});
  function plane(p,c,x,y,z,w,h){
    return shape(p,cache.plane??=new T.PlaneGeometry(),c,x,y,z,w,h,1);
  }
  function shadow(p,x,y,z,w,d){
    const s=plane(p,shadowMat,x,y,z,w,d);s.rotation.x=-pi/2;return s;
  }
  function halo(p,x,y,z,r,color=0xff8d32,opacity=.56){
    const m=new T.SpriteMaterial({map:radial,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false});
    const s=put(p,new T.Sprite(m),x,y,z);s.scale.setScalar(r);return s;
  }
  function plaque(p,str,x,y,z,w,h,base='#123338'){
    const map=texture(768,192,(c,W,H)=>{
      c.fillStyle=base;c.fillRect(0,0,W,H);c.strokeStyle='#e2a353';
      for(const i of [6,17]){c.lineWidth=i===6?8:2;c.strokeRect(i,i,W-2*i,H-2*i)}
      c.fillStyle='#ffde9a'; c.font='bold 94px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
      c.fillText(str,W/2,H*.51,W-90);
    });
    return plane(p,litMap(map),x,y,z,w,h);
  }
  const litMap=map=>new T.MeshBasicMaterial({map});
  const solid=new T.MeshLambertMaterial({vertexColors:true}), glow=new T.MeshBasicMaterial({vertexColors:true});
  // Flatten a static subtree. Positions remain local so a batch can still rotate, e.g. the switch.
  function pack(root){
    root.updateWorldMatrix(true,true);
    const inv=root.matrixWorld.clone().invert(), bins=new Map(), drop=[];
    root.traverse(o=>{
      if(!o.isMesh)return;
      const m=o.material;
      if(m.map||m.transparent||m.vertexColors||m.isShaderMaterial)return;
      const k=m.isMeshBasicMaterial?glow:solid;
      if(!bins.has(k))bins.set(k,{count:0,index:0,list:[]});
      const b=bins.get(k), g=o.geometry;
      b.count+=g.attributes.position.count;b.index+=g.index?.count||g.attributes.position.count;b.list.push(o);
    });
    for(const [m,b] of bins){
      const g=new T.BufferGeometry(),array=()=>new Float32Array(b.count*3);
      const pos=array(),norm=array(),colors=array(),idx=b.count>65535?new Uint32Array(b.index):new Uint16Array(b.index);
      const point=V(), matrix=new T.Matrix4(), normal=new T.Matrix3();
      let base=0,j=0;
      for(const o of b.list){
        matrix.multiplyMatrices(inv,o.matrixWorld);normal.getNormalMatrix(matrix);
        const {attributes:a,index}=o.geometry, n=a.position.count;
        for(let i=0;i<n;i++){
          const k=(i+base)*3;
          point.fromBufferAttribute(a.position,i).applyMatrix4(matrix).toArray(pos,k);
          point.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal).toArray(norm,k);
          o.material.color.toArray(colors,k);
        }
        for(let i=0,len=index?index.count:n;i<len;i++)idx[j++]=base+(index?index.array[i]:i);
        base+=n;drop.push(o);
      }
      for(const [key,data] of Object.entries({position:pos,normal:norm,color:colors}))g.setAttribute(key,new T.BufferAttribute(data,3));
      g.setIndex(new T.BufferAttribute(idx,1)); root.add(new T.Mesh(g,m));
    }
    drop.forEach(o=>o.removeFromParent());
    const empty=[];root.traverse(o=>{if(o.isGroup&&o!==root)empty.push(o)});
    empty.reverse().forEach(o=>{if(!o.children.length)o.removeFromParent()});
    return root;
  }
  function motes(parent,num,span,height,color,size){
    const xyz=new Float32Array(num*3);
    for(let i=0;i<num;i++){
      xyz[i*3]=(rand()-.5)*span;xyz[i*3+1]=rand()*height;xyz[i*3+2]=(rand()-.5)*span;
    }
    const g=new T.BufferGeometry(),attr=new T.BufferAttribute(xyz,3);
    g.setAttribute('position',attr);
    const o=new T.Points(g,new T.PointsMaterial({color,map:radial,size,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    o.frustumCulled=false;parent.add(o);
    return (t,dt,speed,wind=0)=>{
      for(let i=0;i<num;i++){
        xyz[i*3]+=Math.sin(t+i)*.15*dt;
        xyz[i*3+1]=(xyz[i*3+1]+height+dt*speed*(.6+i%9/10))%height;
        xyz[i*3+2]=(xyz[i*3+2]+1.5*span+dt*wind)%span-span*.5;
      }
      attr.needsUpdate=true;
    };
  }
  window.SetKit={T,V,pi,rand,gold,iron,light,put,group,mat,lit,amber,honey,white,shape,box,pole,orb,beam,plane,texture,litMap,shadow,halo,plaque,pack,motes};
})();
