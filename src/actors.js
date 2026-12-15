// Playable cast. All distances in scene metres. No state in the journal.
// A joint is a subset of the original triangles, kept in its rest coordinate
// system. Only its pivot and animation name travel through the scene builder.
// Parent names retain the original translations / visibility during story shots.
globalThis.Actors=(()=>{
  'use strict';
  const {sin,cos,hypot,PI,atan2,abs,min,max}=Math;
  const clamp=x=>max(0,min(1,x)),ease=x=>View.ease(clamp(x));
  const wrap=a=>atan2(sin(a),cos(a));
  const key=(id,part,pivot,parent='',heading=0)=>['@',id,part,pivot.join(','),parent,heading,''].join('|');
  function rig(m,id,parent='',origin){
    const restore=m.bookmark();
    return (part,pivot)=>part?m.group(key(id,part,origin?Mesh.plus(pivot,origin):pivot,parent),true):restore();
  }
  function parse(name){
    if(name[0]!=='@')return null;
    const [,id,part,pivot,parent,heading,suffix]=name.split('|');
    let seed=17;
    for(const c of id)seed=(seed*31+c.charCodeAt(0))%65521;
    return {id,part,walking:id.endsWith('.runner'),shadow:suffix==='shadow',pivot:pivot.split(',').map(Number),heading:+heading,parent:parent&&parent+suffix,
      phase:seed%103*.061,rate:.79+seed%71*.006};
  }

  // Each walk stays on one continuous level landing. No live rails, ramps,
  // instrument approaches or bridge crossings. A standing point alongside the
  // midpoint keeps both ends within earshot, even with animation off.
  const paths={
    city:['quay.runner',1.67,3.76,1.67,6.21,.69,0xc84841],
    jungle:['garden.runner',-1.08,2.13,1.96,2.13,.72,0x269d76,'pier'],
    snow:['snow.runner',-1.05,1.48,1.26,1.48,.63,0x3868ae,'market'],
    cave:['cave.runner',-1.56,1.51,.68,1.51,.46,0x7955a8,'mouth']
  };
  function path(s){
    const area=Tracks.kind(s)||s.scene;
    let row=paths[area],y=area==='city'?.001:0;
    if(area==='beyond'){
      const zone=s.passage.zone;
      if(['flats','fold','span'].includes(zone))return;
      const x=['roof','dial'].includes(zone)?-2.45:zone==='souk'||zone==='kiln'?-1.59:-2.06;
      row=[zone+'.runner',x,-2.95,x,.29,.8+(zone.length%4)*.058,
        Passage.desert(zone)?0x17848c:0xc44058];
      y=Atlas.level(s.passage,0);
    }
    if(!row)return;
    const [id,x,z,endX,endZ,speed,coat,place]=row,len=hypot(endX-x,endZ-z);
    const scale=area==='city'?.75:area==='cave'?.73:area==='beyond'?1:.87;
    return {id,x,y,z,len,scale,dx:(endX-x)/len,dz:(endZ-z)/len,speed,coat,place,heading:atan2(endX-x,endZ-z)};
  }
  const pos=(p,d)=>[p.x+p.dx*d,p.y,p.z+p.dz*d];
  function contact(s,camera,here,motion){
    const p=path(s);
    if(!p||p.place&&here!==p.place)return;
    const actor=motion?.actors?.walker;
    const [x,y,z]=actor?.id===p.id?actor.point:pos(p,0);
    return {id:p.id,box:[x,y+.82*p.scale,z,.34*p.scale,.8*p.scale,.34*p.scale],d:hypot(camera[0]-x,camera[2]-z)};
  }

  // Same workshop and materials as the residents. Geometry is built once
  // beside the scene, never while stepping. A soft boot overlaps the hem at
  // every phase. Hip +/- .108, sole y=0, neck .99, shoulders .94.
  function populate(s,data){
    const p=path(s);
    if(!p)return data;
    const m=Mesh.workshop(),{ball,post,rod,box,shadow}=m;
    const part=rig(m,p.id),origin=[0,0,0],ink=0x262241,gold=0xffac42,
      paper=0xffeba9,skin=0xdb8159,coat=p.coat;
    part('stride',origin);
    shadow(0,.016,0,.47,.35,.58);
    post(0,.24,0,.255,.754,coat,.2,10,.16);
    post(0,.26,0,.259,.047,gold,.253,10,.38);
    ball(0,.986,0,.24,.086,.232,gold,.39,9);
    rod([-.164,.951,.139],[.184,.516,.194],.035,ink);
    box(.137,.508,.217,.296,.236,.123,0x883745,.18);
    box(.137,.557,.283,.267,.119,.022,paper,.45);
    ball(.137,.513,.3,.041,.045,.02,0xc52536,.32,6);
    for(const i of [-1,1]){
      part('shoe'+i,origin);
      post(i*.108,.066,0,.079,.297,ink,.096,7);
      ball(i*.108,.077,.037,.095,.077,.141,ink,.15,8);
      part('sleeve'+i,[i*.19,.925,0]);
      rod([i*.18,.924,0],[i*.305,.574,.063],.097,coat,.077,8,.27);
      ball(i*.305,.56,.066,.08,.096,.09,skin,.3,7);
    }
    part('cap',[0,.99,0]);
    ball(0,1.21,0,.242,.261,.227,ink,.15,10);
    ball(0,1.177,.074,.223,.201,.197,skin,.32,10);
    for(const i of [-1,1]){
      ball(i*.09,1.205,.257,.038,.053,.025,ink,0,7);
      ball(i*.09-.01,1.22,.28,.012,.014,.009,paper,.94,6);
      ball(i*.145,1.143,.21,.045,.024,.021,0xff8676,.38,6);
    }
    post(0,1.323,0,.269,.153,coat,.305,10,.26);
    post(0,1.346,0,.283,.036,gold,.29,10,.48);
    ball(0,1.337,.126,.27,.034,.237,ink,.19,9);
    ball(0,1.418,.292,.049,.043,.019,paper,.86,7);
    if(p.id==='garden.runner'){
      ball(.19,1.57,.05,.083,.211,.045,0x89dc69,.32,8,-.81);
      ball(-.105,1.532,0,.068,.168,.055,0x4ab67a,.41,8,.95);
    }
    if(p.id==='cave.runner'){
      ball(0,1.417,.339,.062,.069,.032,0x80ffee,.99,8);
      m.glow(0,1.42,.39,.3,0x80ffee,.52);
    }
    if(p.id==='snow.runner')ball(0,1.5,0,.081,.086,.081,paper,.52,8);
    part();
    const parts=m.finish();
    for(const vertices of Object.values(parts)){
      for(let j=0;j<vertices.length;j+=10)for(let k=0;k<3;k++)vertices[j+k]*=p.scale;
    }
    return {...data,data:{...data.data,...parts}};
  }

  // Distance drives foot placement. The support leg stays in world space
  // for half a cycle. Short first and last steps close both feet at a stop.
  function foot(distance,length,side){
    const n=Math.ceil(length/.215),step=length/n;
    const phase=distance/step,beat=min(n-1,Math.floor(phase)),u=phase-beat;
    const swing=(beat%2?1:-1)===side;
    const start=max(0,beat-Number(swing)),end=min(n,beat+1);
    const target=swing?start+(end-start)*View.ease(u):beat;
    return {z:target*step-distance,y:swing?.089*sin(PI*u)**2:0};
  }
  function session(){
    let current,previous,time=0,p,walker,chat='',turn=0;
    function frame(s,cam,now,slow,paused){
      const area=Tracks.kind(s)|| (s.scene==='beyond'?s.passage.zone:s.scene);
      if(area!==current){
        current=area;p=path(s);previous=undefined;
        walker=p&&{id:p.id,point:pos(p,0),d:0,sign:1,yaw:p.heading,wait:0,rest:0,near:false};
      }
      const dt=slow||paused||previous===undefined?0:max(0,min(.16,(now-previous)/1000));
      previous=paused?undefined:now;
      time+=dt;
      if(walker){
        const w=walker,[x,,z]=w.point;
        const range=hypot(cam[0]-x,cam[2]-z);
        const facing=atan2(cam[0]-x,cam[2]-z);
        const wasNear=w.near;
        // A conversation grants passage after a short goodbye. Still yield
        // if the player is in the walking lane. No collision on the camera.
        if(range>1.92)w.greeted=false;
        const across=abs((cam[0]-x)*p.dz-(cam[2]-z)*p.dx);
        w.near=!s.trails?.high&&range<(wasNear?1.72:1.43)&&(!w.greeted||across<.65);
        w.changed=w.near!==wasNear;
        w.rest=max(0,w.rest-dt);
        const hold=chat===p.id||w.rest>0||w.near;
        const ahead=p.heading+(w.sign===1?0:PI);
        const aim=hold?facing:ahead;
        const delta=wrap(aim-w.yaw);
        // Keep a consistent turning side at the +/- PI seam.
        const rate=!slow&&paused&&chat===p.id?min(.095,turn):dt;
        w.pivoting=rate>0&&abs(delta)>.08;
        w.yaw+=Math.sign(delta)*min(abs(delta),rate*3.48);
        turn=max(0,turn-rate);
        if(!hold&&dt){
          w.wait=max(0,w.wait-dt);
          if(!w.wait&&abs(delta)<.05){
            w.d=max(0,min(p.len,w.d+w.sign*p.speed*dt));
            w.point=pos(p,w.d);
            if(w.d===p.len||w.d===0){
              w.sign*=-1;w.wait=p.speed<.5?2.54:1.47;
            }
          }
        }
        w.hidden=range<.42&&!s.trails?.high;
        const walking=!slow&&!hold&&!w.wait&&abs(delta)<.05;
        w.stride=walking?1:max(0,(w.stride||0)-rate*6);
      }
      return {time:slow?0:time,slow,cam,walker:walker&&{...walker},path:p,chat};
    }
    return {frame,
      talk(id){
        if(walker&&chat===walker.id&&!id){walker.rest=.8;walker.greeted=true;}
        if(id&&id!==chat)turn=.96;
        chat=id||'';
      },
      get turning(){return chat&&walker?.id===chat&&turn>0;}
    };
  }

  // Column-major rigid transform about a world-space pivot. Rotate normals
  // with the same basis. For a walking limb, apply the root heading last.
  function matrix([x,y,z],yaw,pitch,roll,dx,dy,dz,root){
    const c=cos(yaw),s=sin(yaw),a=cos(pitch),b=sin(pitch),u=cos(roll),v=sin(roll);
    const m=[c*u+s*b*v,a*v,-s*u+c*b*v,0,-c*v+s*b*u,a*u,s*v+c*b*u,0,
      s*a,-b,c*a,0,x+dx,y+dy,z+dz,1];
    for(let i=0;i<3;i++)m[i+12]-=x*m[i]+y*m[i+4]+z*m[i+8];
    if(root){
      const c=cos(root.yaw),s=sin(root.yaw);
      for(let i=0;i<16;i+=4){
        const x=m[i],z=m[i+2];m[i]=c*x+s*z;m[i+2]=c*z-s*x;
      }
      for(let i=0;i<3;i++)m[12+i]+=root.point[i];
    }
    return m;
  }
  function transform(j,f){
    const {id,part,pivot,phase,rate,heading}=j;
    const root=f?.walker?.id===id?f.walker:null;
    if(!f||f.slow&&!root)return;
    const t=f.time*rate+phase;
    const breath=sin(t*1.89),look=sin(t*.994+.61*sin(t*1.71));
    const beat=ease((sin(t*1.54)-.18)/.78);
    let yaw=0,pitch=0,roll=0,x=0,y=0,z=0;
    if(root){
      const side=part.endsWith('-1')?-1:1;
      const k=f.path.scale;
      // Root heading has already reversed. Measure from the new heel
      // strike on the return leg so the supporting sole stays planted.
      const distance=(root.sign===1?root.d:f.path.len-root.d)/k;
      const footstep=foot(distance,f.path.len/k,side);
      const stride=root.stride;
      if(part.startsWith('shoe')){
        const pivoting=root.pivoting?abs(sin(root.yaw-f.path.heading)):0;
        const turnStep=max(0,side*sin(4*(root.yaw-f.path.heading)));
        y=(footstep.y*stride+.064*pivoting*turnStep*(1-stride))*k;
        z=footstep.z*stride*k;
      }else if(!f.slow){
        const swing=foot(distance,f.path.len/k,1).z*stride;
        if(part.startsWith('sleeve'))pitch=side*swing*1.42-.08*breath;
        if(part==='cap'){
          yaw=.28*look-.31*swing;pitch=.12*beat-.06;
          if(root.near||id===f.chat)yaw=0;
        }
        if(!j.shadow)y=(.012*breath+.023*abs(swing)*4)*k;
      }
    }else{
      switch(part){
        case 'head':case 'plush':{
          const [u,,v]=pivot,d=hypot(f.cam[0]-u,f.cam[2]-v);
          const target=wrap(atan2(f.cam[0]-u,f.cam[2]-v)-heading);
          const weight=ease((2.88-d)/1.31)*ease((2.76-abs(target))/.86);
          yaw=(1-weight)*look*.37+weight*max(-.58,min(.58,target));
          pitch=.043*breath+.18*beat-.064;
          roll=.072*sin(t*.92);
          y=.013*breath;
          if(part==='plush'){y*=.22;roll*=1.7;pitch*=.77;}
          if(id==='scribe'||id==='Poet')pitch+=.15*beat;
          if(id==='rill')yaw*=.31;
          break;
        }
        case 'cup':
          y=.022*breath+.072*beat;z=-.042*beat*cos(heading);x=-.042*beat*sin(heading);
          break;
        case 'rope': roll=.114*beat-.042*breath;pitch=.09*look;break;
        case 'write':roll=.081*sin(7*t)*beat;y=.021*breath;z=.032*look;break;
        case 'carry':
          pitch=-.15*beat+.041*breath;
          if(id==='baker'||id==='keeper')pitch*=.53;
          if(id==='singer')roll=.22*look;
          if(id==='smith')roll=-.173*beat;
          if(id==='scribe'){x=.037*sin(5*t)*beat;pitch+=.04*look;}
          break;
        case 'wave':roll=.24*look+.35*beat;break;
        case 'post':pitch=-.186*beat;roll=.087*look;y=.021*breath;break;
        case 'wing1':case 'wing-1':yaw=(part==='wing1'?1:-1)*(.19+.48*sin(6.6*t));break;
        case 'tail':roll=.35*look+.1*breath;break;
        case 'fin':pitch=.34*sin(2.4*t);break;
        case 'bloom':roll=.23*look;pitch=.13*breath;break;
        case 'feelers':roll=.24*sin(2.23*t);pitch=.13*look;break;
        case 'wick':pitch=-.22*beat;roll=.068*look;break;
        case 'ears':roll=.21*look+.13*beat;break;
        case 'bell':roll=.15*sin(4*t)*beat;break;
      }
    }
    return matrix(root?Mesh.mul(pivot,f.path.scale):pivot,yaw,pitch,roll,x,y,z,root);
  }
  // A quiet pulse of the headlamp is independent of the vehicle's track,
  // wheels and any authored journey. Uses only existing corona batches.
  function lamp(name,snapshot){
    return snapshot&&!snapshot.slow&&['headglow','coachglow','ninthglow','expressglow'].includes(name)?
      1+.17*sin(snapshot.time*2.18):1;
  }
  // Don't keep redrawing an empty room or a deserted stretch of trail.
  function visible(s,cam,w,h){
    const field=Tracks.kind(s);
    if(!field&&s.scene!=='room')return true;
    const f=View.frame(cam,w,h);
    const inside=([x,y,z])=>{
      if(hypot(cam[0]-x,cam[2]-z)>16)return false;
      const [u,v,d]=f.project([x,y,z]);
      return d>0&&u>=-100&&v>=-100&&u<w+100&&v<h+100;
    };
    if(!field)return inside(RoomPlan.hotspots.rabbit)||inside(RoomPlan.hotspots.train);
    const walker=path(s);
    if(walker&&(inside(pos(walker,0))||inside(pos(walker,walker.len))))return true;
    return Talk.nearby(s,'reader',cam).some(a=>a.box&&inside(a.box));
  }
  return {key,rig,parse,path,contact,populate,session,transform,foot,visible,lamp};
})();
