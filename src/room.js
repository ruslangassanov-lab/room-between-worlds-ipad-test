(() => {
  'use strict';
  let base;
  function geometry(){
    if(!base){
      let bytes;
      if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(RoomBytes);
      else{
        const str=atob(RoomBytes);
        bytes=new Uint8Array(str.length);
        for(let i=0;i<bytes.length;i++)bytes[i]=str.charCodeAt(i);
      }
      base=RoomGLB.parse(bytes.buffer);
      for(const [id,p] of Object.entries(RoomPlan.hotspots)){
        if(Math.hypot(...Mesh.sub(p,base.anchors[id]))>1e-6)throw Error('Room anchor '+id);
      }
      globalThis.RoomBytes=null;
    }
    return base;
  }
  const room=s=>RoomGLB.effects(geometry(),RoomPlan,s);
  const clear=(x,z)=>RoomGLB.clear(RoomPlan,x,z);
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
  // Use visibility edges between the exported aisle poses for the optional approach buttons.
  // Continuous walking always uses the same swept circle as a tap on the floor.
  function visible(a,b){
    const steps=Math.ceil(distance(a,b)/.009);
    for(let i=1;i<steps;i++){
      const t=i/steps;
      if(!clear(a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t))return false;
    }
    return true;
  }
  function route(from,to){
    const points=[from,to];
    if(!visible(from,to)){
      points.push(...Object.keys(RoomPlan.poses).map(k=>View.poses[k]));
      const cost=[0],prev=[],used=new Set();
      for(;;){
        let best=Infinity,index=-1;
        for(let i=0;i<points.length;i++)if(!used.has(i)&&cost[i]<best){best=cost[i];index=i;}
        if(index<0)return ()=>to;
        if(index===1)break;
        used.add(index);
        for(let j=1;j<points.length;j++){
          const next=best+distance(points[index],points[j]);
          if(used.has(j)||next>=(cost[j]??Infinity)||!visible(points[index],points[j]))continue;
          cost[j]=next;prev[j]=index;
        }
      }
      const path=[to];
      for(let j=1;prev[j]!==0;j=prev[j])path.unshift(points[prev[j]]);
      points.splice(1,points.length-1,...path);
    }
    const lengths=points.slice(1).map((b,i)=>distance(points[i],b));
    const total=lengths.reduce((a,b)=>a+b,0);
    return t=>{
      if(t>=1)return to;
      let d=View.ease(t)*total,i=0;
      while(i<lengths.length-1&&d>lengths[i])d-=lengths[i++];
      const cam=View.tween(from,to,t);
      const p=Mesh.mix(points[i],points[i+1],lengths[i]?d/lengths[i]:0);
      if(!clear(p[0],p[2]))return points[i];
      cam[0]=p[0];cam[2]=p[2];return cam;
    };
  }
  globalThis.Room={geometry,route,clear};
  globalThis.Scenes={room};
})();
