(() => {
  'use strict';
  const {plus,sub,mul,unit,cross,dot,mix}=Mesh;
  const {cos,sin,atan2,tan,hypot,PI}=Math;
  const ease=t=>t*t*(3-2*t);
  // Eye XYZ, yaw to the right, pitch up, base vertical FOV in degrees.
  function look(eye,target,fov=57){
    const [x,y,z]=sub(target,eye);
    return [...eye,atan2(x,-z),atan2(y,hypot(x,z)),fov];
  }
  function frame(cam,w,h){
    const [x,y,z,yaw,pitch,fov]=cam;
    const eye=[x,y,z],fwd=[sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch)];
    const right=[cos(yaw),0,sin(yaw)], up=cross(right,fwd);
    const focal=h/(2*tan(fov*PI/360))/Math.max(1,Math.min(1.48,Math.pow(h/w,.7)*1.12));
    const near=.022,far=90;
    const rows=[mul(right,2*focal/w),mul(up,2*focal/h),mul(fwd,(far+near)/(far-near)),fwd];
    const vp=new Float32Array(16);
    rows.forEach((v,i)=>{
      v.forEach((a,j)=>vp[j*4+i]=a);
      vp[12+i]=-dot(v,eye)-(i===2?2*far*near/(far-near):0);
    });
    function project(point){
      const p=sub(point,eye), depth=dot(p,fwd);
      return [w/2+dot(p,right)*focal/depth,h/2-dot(p,up)*focal/depth,depth];
    }
    const ray=(x,y)=>plus(fwd,plus(mul(right,(x-w/2)/focal),mul(up,(h/2-y)/focal)));
    return {vp,eye,right,up,fwd,focal,project,ray};
  }
  function tween(a,b,t){
    const c=[...b];
    c[3]=a[3]+atan2(sin(b[3]-a[3]),cos(b[3]-a[3]));
    return mix(a,c,ease(t));
  }
  const poses={
    ...Object.fromEntries(Object.entries(RoomPlan.poses).map(([k,args])=>[k,look(...args)])),
    // Step just inside the doorway and include both the window and signal in the first frame.
    entrance: look([.103,1.42,2.284],[.765,1,-.82],68),
    stars: look([.189,1.34,-1.353],[.35,2.541,-2.11],67),
    moor: look([.76,1.55,2.61],[2.24,1.31,1.08],60),
    kiosk: look([.31,1.48,4.986],[2.951,1.2,4.118],59),
    postman: look([.664,1.252,3.892],[2.172,.76,2.335],53),
    quay: look([0,1.63,6.45],[0,2.3,-4.75],61),
    bridge: look([.10,1.53,1.66],[-.17,1.95,-7.3],62),
    tram: look([.4,1.46,2.33],[-2.15,1.24,-.93],59),
    tower: look([.3,1.57,-1.48],[.35,4.16,-11],60),
    moth: look([.3,1.52,.23],[2.25,1.96,-1.67],58),
    station: look([0,1.54,.6],[0,1.55,7.99],63),
    market: look([0,1.6,4.94],[0,1.36,-2.45],61),
    platform: look([.76,1.56,2.24],[3.36,1.51,-1.142],62),
    stall: look([-2.74,1.54,2.748],[-2.767,1.309,-1.18],61),
    garden: look([0,1.54,5.02],[0,1.88,-1.4],63),
    west: look([-.143,1.51,3.54],[-2.139,1.45,-1.055],61),
    east: look([.31,1.51,3.54],[2.311,1.468,-1.231],61),
    root: look([.32,1.38,1.8],[0,1.41,-2],65)
  };
  globalThis.View={look,frame,tween,poses,ease};
})();
