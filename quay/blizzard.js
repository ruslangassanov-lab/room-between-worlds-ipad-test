/* Night mail. The world moves past the cab, while the headlight crosses
   the three tracks. Only the lane selected at the wind front matters. */
(() => {
  'use strict';
  const {T,pi,put,group,lit,box,beam,pole,orb,plane,halo,pack,gold,iron,white,amber}=SetKit;
  const {sin,cos,abs,min,max}=Math;
  const lanes=[-2.7,0,2.7], course=[0,2,1,2,0,1];
  const snow=0xd6e8ff, fir=0x143354, brass=0xb16338;
  const frost=lit(0x9ed9ff), signal=lit(0xfffaff);

  function night(scene,random,clock){
    const sky=new T.Mesh(new T.SphereGeometry(96,36,20),new T.ShaderMaterial({
      uniforms:{clock},side:T.BackSide,depthWrite:false,
      vertexShader:`varying vec3 dir;
        void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec3 dir;uniform float clock;
        void main(){
          vec3 d=normalize(dir);
          float h=max(0.,d.y), u=d.x+clock*.023;
          vec3 c=mix(vec3(.24,.43,.63),vec3(.039,.045,.18),smoothstep(.0,.4,h));
          for(int i=0;i<2;i++){
            float s=float(i);
            float wave=.142+.031*sin(10.*u+3.*s)+.055*cos(5.2*u+s)+.093*s;
            float y=h-wave;
            float streak=.8+.12*sin(110.*u+cos(18.*u)*6.)+.08*sin(277.*u);
            c+=mix(vec3(.042,.49,.42),vec3(.26,.125,.32),s)*streak*
              smoothstep(-.037,.004,y)*exp(-max(0.,y)*14.);
          }
          gl_FragColor=vec4(c,1.);
        }`
    }));
    scene.add(sky);
    const stars=[];
    for(let i=0;i<900;i++) stars.push((random()-.5)*122,random()*48,-62);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(stars,3));
    scene.add(new T.Points(g,new T.PointsMaterial({color:0xc9dcff,size:.112,fog:false})));
    const moon=new T.MeshBasicMaterial({color:0xfff6df,fog:false});
    orb(scene,moon,-9.5,17,-61,2.85);
    halo(scene,-9.5,17,-58,22,0xc0eaff,.88).material.fog=false;
  }

  function viaduct(scene,random){
    const span=18, parts=[];
    for(let i=0;i<5;i++){
      const seg=group(scene,0,0,-span*i);
      box(seg,0x263953,0,-.52,0,9.33,.84,span);
      for(let j=0;j<20;j++)box(seg,0x455475,0,-.04,-8.55+j*.9,8.5,.15,.29);
      for(const s of [-1,1]){
        for(const lane of lanes){
          box(seg,0x8292ab,lane+s*.77,.069,0,.123,.14,span);
          box(seg,frost,lane+s*.77,.145,0,.037,.018,span);
        }
        box(seg,snow,s*4.38,.009,0,.61,.44,span);
        box(seg,iron,s*4.49,.91,0,.12,.143,span);
        box(seg,snow,s*4.49,1.0,0,.147,.05,span);
        for(let j=0;j<6;j++){
          const z=-9+3*j;
          box(seg,iron,s*4.49,.46,z,.14,1,.14);
          beam(seg,0x47577a,[s*4.49,.19,z],[s*4.49,.92,z+3],.043);
        }
        // Lamps and brass brackets mark the height of the bridge above the valley.
        const x=s*4.55;
        pole(seg,iron,x,2,0,.118,4,.72,8);
        beam(seg,brass,[x,3.8,0],[s*3.77,3.8,0],.082);
        beam(seg,iron,[x,2.95,0],[s*3.86,3.78,0],.069);
        pole(seg,gold,s*3.88,3.41,0,.21,.6,1.13,6);
        pole(seg,white,s*3.88,3.41,0,.23,.47,1.09,6);
        pole(seg,iron,s*3.88,3.74,0,.35,.2,.3,6);
        halo(seg,s*3.88,3.4,.11,3.25,0xff983d,.93);
        for(let j=0;j<21;j++){
          const x=s*(6.8+random()*21),z=random()*span-9;
          const h=10+random()*12,r=1.45+random()*1.46;
          pole(seg,0x132339,x,-5,z,.28,10,.64,6);
          for(let k=0;k<4;k++){
            const y=-9+(.32+k*.159)*h, w=r*(1-.18*k);
            pole(seg,k%2?fir:0x102942,x,y,z,w,h*.38,0,7);
            pole(seg,k%2?snow:0x91b4d2,x,y+h*.041,z,w*.94,h*.33,0,7);
          }
        }
      }
      parts.push(pack(seg));
    }
    return distance=>parts.forEach((s,i)=>{
      s.position.z=(distance+(i+1)*span)%(parts.length*span)-(parts.length-1)*span;
    });
  }

  function vortex(scene,clock){
    const root=group(scene,0,0,0);
    // Moving snow helix. The X remains opaque even in the densest snow.
    const wind=new T.Mesh(new T.CylinderGeometry(1.27,1.16,7.4,28,18,true),new T.ShaderMaterial({
      uniforms:{clock},transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:`varying vec2 v;uniform float clock;
        void main(){v=uv;vec3 p=position;
          p.xz*=.87+.09*sin(v.y*14.-clock*7.)+.06*sin(v.y*33.+clock*5.);
          p.x+=.12*sin(v.y*11.+clock*5.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`varying vec2 v;uniform float clock;
        void main(){
          float t=clock*1.65,u=v.x*6.2831853;
          float y=v.y+.029*sin(u*2.+t);
          float a=.5+.5*cos(u*3.+38.*y-6.*t);
          float b=.5+.5*sin(u*9.+117.*y-17.*t);
          float ice=pow(a,3.)+.39*pow(b,8.);
          float edge=smoothstep(.0,.045,v.y)*(1.-smoothstep(.70,1.,v.y));
          gl_FragColor=vec4(mix(vec3(.46,.79,1.),vec3(.95,.99,1.),min(1.,ice)),(.27+.6*ice)*edge);
        }`
    }));
    put(root,wind,0,3.7,0);
    const emblem=group(root,0,2.6,1.31);
    // Octagonal railway stop board with a broad, high-contrast cross.
    const badge=group(emblem,0,0,0);
    for(const [r,z,c] of [[1.03,0,signal],[.94,.04,lit(0x111930)]])
      pole(badge,c,0,0,z,r,.067,1,8).rotation.x=pi/2;
    for(const s of [-1,1])box(badge,signal,0,0,.104,.237,1.51,.062).rotation.z=s*pi/4;
    pack(badge);
    return {root,emblem};
  }

  function headlight(scene){
    const root=group(scene,0,0,0);
    // A winged compass spark, suspended over a pool of moving light.
    const star=group(root,0,0,0);
    for(let i=0;i<8;i++){
      const a=i*pi/4,r=i%2 ? .29 : .51;
      pole(star,amber,.56*r*sin(a),.56*r*cos(a),0,.133,r,0,5).rotation.z=-a;
    }
    orb(star,white,0,0,.04,.232);
    pack(star);
    const flare=halo(root,0,0,.15,4.1,0xff8e15,.99);
    halo(root,0,0,.21,1.95,0xffec6a,.94);
    const pool=plane(root,new T.MeshBasicMaterial({
      map:flare.material.map,color:0xffac20,transparent:true,opacity:.94,
      blending:T.AdditiveBlending,depthWrite:false
    }),0,-1.03,-1,3.25,11);
    pool.rotation.x=-pi/2;
    const fire=put(root,new T.PointLight(0xff9918,9,5),0,0,.24);

    // Leave a curved chain of sparks behind the shifting headlight. Each
    // particle follows its predecessor, so the trail also moves while idle.
    const count=38, coords=new Float32Array(count*3), trail=new T.BufferGeometry();
    const points=new T.BufferAttribute(coords,3);
    trail.setAttribute('position',points);
    const embers=new T.Points(trail,new T.PointsMaterial({
      color:0xffb03f,map:flare.material.map,size:.18,transparent:true,
      depthWrite:false,blending:T.AdditiveBlending
    }));
    embers.frustumCulled=false; scene.add(embers);
    function follow(t,dt){
      const blend=1-Math.exp(-90*dt);
      for(let i=0;i<count;i++){
        const j=i*3, age=i/count;
        coords[j]+=((i?coords[j-3]:root.position.x)-coords[j])*blend;
        coords[j+1]=root.position.y+.67*age+.19*age*sin(t*9+i*3.1);
        coords[j+2]=root.position.z+.62*age+.11*cos(t*4+i);
      }
      points.needsUpdate=true;
    }
    return {root,star,flare,fire,follow,clear:()=>coords.fill(0)};
  }

  function cabin(scene){
    // Close brass sill with rivets, framed from the driver's seat.
    const frame=group(scene,0,0,0);
    box(frame,0x692932,0,-.15,0,2,.29,.12);
    box(frame,brass,0,.007,0,2,.032,.141);
    box(frame,gold,0,.022,0,2,.011,.147);
    for(let i=-13;i<=13;i++)orb(frame,gold,i*.074,-.028,.065,.008);
    for(let s of [-1,1]){
      const x=s*.357;
      pole(frame,iron,x,.051,0,.021,.073);
      beam(frame,gold,[x,.083,0],[x+s*.22,.083,0],.012);
      orb(frame,amber,x,.084,0,.015);
    }
    return pack(frame);
  }

  window.blizzard=function blizzard(){
    let seed=137;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const scene=new T.Scene(),clock={value:0};
    scene.fog=new T.FogExp2(0x41638e,.029);
    night(scene,random,clock);
    scene.add(new T.HemisphereLight(0xbfd9ff,0x64599e,1.58));
    put(scene,new T.DirectionalLight(0x92caff,1.42),-4,9,-3);
    const track=viaduct(scene,random);
    const dangers=[vortex(scene,clock),vortex(scene,clock)];
    const spark=headlight(scene), sill=cabin(scene);
    const flurries=SetKit.motes(scene,2400,48,13,0xe5f6ff,.102);
    const flash=plane(scene,new T.MeshBasicMaterial({
      transparent:true,depthTest:false,depthWrite:false,fog:false
    }),0,0,0,3,3);
    flash.renderOrder=99;
    let lane,heat,passed,elapsed,distance,easy,result,pulse,hit;
    function reset(gentle=false){
      lane=1; heat=3; passed=elapsed=distance=pulse=0;
      easy=gentle; result=null; hit=false;
      spark.root.position.x=0; spark.clear(); flash.material.opacity=0;
    }
    function move(index){
      if(!result && Number.isInteger(index) && index>=0 && index<lanes.length) lane=index;
    }
    const duration=()=>easy ? 3.5 : 2.4-.15*passed;
    const safeLane=()=>course[min(passed,course.length-1)];
    function update(t,dt,camera){
      clock.value=t;
      pulse=max(0,pulse-2.75*dt);
      if(!result){
        elapsed+=dt;
        distance+=(10.5+passed*.6)*dt;
        if(elapsed+1e-8>=duration()){
          elapsed=max(0,elapsed-duration());
          hit=lane!==safeLane();
          if(hit) heat--;
          pulse=1;
          passed++;
          if(heat===0) result='lose';
          else if(passed===course.length) result='win';
        }
      }
      const safe=safeLane(), progress=result?1:elapsed/duration();
      // Keep all three lanes in frame in portrait as well as landscape.
      const aspect=camera.aspect;
      const tan=T.MathUtils.clamp(.56/Math.sqrt(aspect),.39,.72);
      const depth=max(8.16,4.67/(tan*aspect));
      const tilt=.105+.092*tan;
      const eye=.99+depth*Math.tan(tilt+Math.atan(.29*tan));
      const shake=hit?pulse*pulse:0;
      camera.fov=360*Math.atan(tan)/pi;
      camera.position.set(shake*.14*sin(82*t),eye+.018*sin(19*t)+.104*shake*cos(t*91),0);
      camera.rotation.set(-tilt+.0024*sin(17*t)+shake*.021*sin(t*49),0,.005*sin(4*t)+.033*shake*sin(38*t),'YXZ');
      camera.updateProjectionMatrix();
      const bottom=Math.tan(tilt+Math.atan(.73*tan));
      sill.position.set(0,eye-bottom,-1);
      sill.scale.set(tan*aspect*2,tan*1.8,1);
      track(distance);
      flurries(t,dt,-1.7,12.1);
      let j=0;
      for(let i=0;i<lanes.length;i++){
        if(i===safe) continue;
        const {root,emblem}=dangers[j++];
        root.visible=!result;
        root.position.set(lanes[i],0,-depth-11.2*(1-progress));
        emblem.position.y=1.0+depth*tan*.32;
        emblem.scale.setScalar(1+.033*sin(t*11));
      }
      const x=spark.root.position.x;
      spark.root.position.set(T.MathUtils.damp(x,lanes[lane],24,dt),
        1.28+.067*sin(6.7*t),-depth+1.6);
      spark.follow(t,dt);
      spark.star.rotation.z=.14*sin(2*t);
      spark.star.scale.setScalar(1+.075*sin(t*9)+(hit?-.39:.54)*pulse);
      spark.flare.scale.setScalar(4.1+(hit?-2:4.7)*pulse);
      spark.fire.intensity=10+1.8*sin(14*t)+(hit?-7:20)*pulse;
      flash.position.copy(camera.position);
      flash.quaternion.copy(camera.quaternion);
      flash.translateZ(-.25);
      flash.material.color.set(hit?0xff3220:0xffdc85);
      flash.material.opacity=(hit ? .39 : .15)*pulse*pulse;
      return {lane,heat,passed,total:course.length,safe,progress,result};
    }
    reset();
    return {scene,reset,move,update};
  };
})();
