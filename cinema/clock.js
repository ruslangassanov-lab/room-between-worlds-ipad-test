// Сердце полуночи. A clockwork macro set in metres. All animation is a function of shot time.
window.clock=function(){
  const T=THREE,{pi,V,group,put,texture,halo}=SetKit,{sin,cos,pow}=Math,tau=2*pi;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,16/9,.035,140);
  scene.background=new T.Color(0x030916);
  const smooth=v=>{v=T.MathUtils.clamp(v,0,1);return v*v*(3-2*v)};
  let seed=8127;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const time={value:0},fire={value:0};
  // Lathed brass and blued steel, lit by a cold slit in the roof and the escapement's furnace.
  const metal=new T.ShaderMaterial({
    side:T.DoubleSide,vertexColors:true,uniforms:{time,fire},
    vertexShader:`
    varying vec3 v,n,tint,local;
    void main(){
      tint=color;local=position;
      v=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);
      gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
    }`,
    fragmentShader:`
    varying vec3 v,n,tint,local;
    uniform float time,fire;
    float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);
    }
    void main(){
      vec3 N=normalize(n),V=normalize(cameraPosition-v);if(dot(N,V)<0.)N=-N;
      vec2 p=local.xy+local.z*.42;
      float grain=noise(p*125.);
      float rust=noise(p*7.)*.6+noise(p*44.)*.4;
      float groove=(noise(vec2(length(p)*385.,p.y*.6))-.5)*.064;
      N=normalize(N+vec3(groove,.035*(grain-.5),0));
      vec3 r=reflect(-V,N);
      vec3 key=normalize(vec3(-.6,.9,.42));
      vec3 sun=normalize(vec3(1.,-.35,.66));
      vec3 sky=vec3(.39,.73,1.3),gold=vec3(1.,.51,.155);
      float fres=pow(1.-clamp(dot(N,V),0.,1.),3.);
      vec3 lamp=vec3(.24*sin(time),-.25,.75)-vec3(v.xy,mod(v.z+1.,3.)-1.);
      float furnace=(.12+fire)*2.8/(.31+dot(lamp,lamp));
      vec3 color=tint*(.044+.17*rust+.67*sky*max(dot(N,key),0.)+gold*max(dot(N,sun),0.)*.63);
      float strip=pow(max(0.,1.-abs(r.x+.46+sin(r.y*4.)*.15)),24.);
      color+=(.09+tint)*sky*(strip*1.3+pow(max(dot(r,key),0.),42.)*3.);
      color+=(.18+tint)*gold*(.52*pow(abs(r.x),18.)+3.1*pow(max(dot(r,sun),0.),34.));
      color+=sky*fres*(.12+max(0.,r.y)*.86);
      color+=gold*(tint+.18)*furnace*(.31+max(0.,dot(N,normalize(lamp))));
      color*=.47+rust*.77+grain*.14;
      gl_FragColor=vec4(mix(color,vec3(.012,.036,.074),smoothstep(3.,19.,length(cameraPosition-v))*.91),1.);
    }`
  });
  const gold=0xfeb257, bronze=0x9b4921,edge=0xffdb89,black=0x172842,steel=0x557799;
  const bright=new T.MeshBasicMaterial({color:new T.Color(2.6,.95,.18)});
  function add(p,g,m,x=0,y=0,z=0){
    if(typeof m==='number'){
      const c=new T.Color(m),a=new Float32Array(g.attributes.position.count*3);
      for(let j=0;j<a.length;j+=3)c.toArray(a,j);
      g.setAttribute('color',new T.BufferAttribute(a,3));m=metal;
    }
    return put(p,new T.Mesh(g,m),x,y,z);
  }
  function batch(p){
    // Batch the solids belonging to one moving body. Keep hard edges at tooth flanks.
    const all=p.children.filter(o=>o.material===metal);
    if(!all.length)return;
    const pos=[],n=[],c=[],indices=[];
    for(const o of all){
      o.updateMatrix();const g=o.geometry;g.applyMatrix4(o.matrix);
      const base=pos.length/3;
      for(const [a,d] of [[g.attributes.position,pos],[g.attributes.normal,n],[g.attributes.color,c]])for(const v of a.array)d.push(v);
      if(g.index)for(const i of g.index.array)indices.push(i+base);
      else for(let j=base;j<pos.length/3;j++)indices.push(j);
      o.removeFromParent();g.dispose();
    }
    const g=new T.BufferGeometry();
    for(const [a,d] of [['position',pos],['normal',n],['color',c]])g.setAttribute(a,new T.Float32BufferAttribute(d,3));
    g.setIndex(indices);p.add(new T.Mesh(g,metal));
  }
  function rim(p,r,t,z,c,N=80){return add(p,new T.TorusGeometry(r,t,8,N),c,0,0,z)}
  function drum(p,r,d,z,c){const o=add(p,new T.CylinderGeometry(r,r,d,72),c,0,0,z);o.rotation.x=pi/2;return o}
  function dot(p,r,x,y,z,c){return add(p,new T.SphereGeometry(r,9,6),c,x,y,z)}
  function relief(p,pts,z,d,bevel,c){
    const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
    return add(p,new T.ExtrudeGeometry(shape,{depth:d,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel}),c,0,0,z);
  }
  const wheels=[];
  function wheel(p,x,y,z,r,teeth,speed,open=false){
    const q=group(p,x,y,z);
    q.scale.setScalar(r);
    const shape=new T.Shape();
    for(let i=0;i<teeth;i++){
      for(const [phase,rad] of [[0,.923],[.18,.923],[.23,1],[.6,1],[.65,.923]]){
        const a=tau*(i+phase)/teeth;
        shape[i+phase?'lineTo':'moveTo'](rad*cos(a),rad*sin(a));
      }
    }
    shape.closePath();
    const hole=new T.Path();hole.absarc(0,0,.758,0,tau,true);shape.holes.push(hole);
    add(q,new T.ExtrudeGeometry(shape,{depth:.112,bevelSize:.007,bevelThickness:.008,bevelSegments:1,curveSegments:36}),teeth%3?bronze:steel);
    rim(q,.85,.027,.131,gold);rim(q,.78,.014,.134,edge);
    rim(q,.902,.012,.124,black);rim(q,.779,.028,-.002,bronze);
    if(!open){
      drum(q,.229,.172,.07,bronze);rim(q,.21,.019,.157,edge,40);
      drum(q,.111,.24,.062,black);rim(q,.111,.024,.185,gold,32);
      for(let i=0;i<7;i++){
        const a=i/7*tau;
        relief(q,[[-.064,.16],[-.029,.54],[-.066,.797],[.071,.797],[.034,.5],[.09,.16]],.016,.087,.013,gold).rotation.z=a;
        dot(q,.029,.817*sin(a),.817*cos(a),.141,edge);
      }
    }
    for(let i=0;i<teeth/2;i++){
      const a=i*2*tau/teeth;
      dot(q,.012,.888*sin(a),.888*cos(a),.125,edge);
    }
    batch(q);wheels.push({q,speed});return q;
  }
  function dialPaint(c,w){
    const r=w/2;c.translate(r,r);c.scale(r/1000,r/1000);
    const disk=c.createRadialGradient(-270,-420,50,0,0,1050);
    disk.addColorStop(0,'#2d4d69');disk.addColorStop(.64,'#111f35');disk.addColorStop(1,'#090f1a');
    c.fillStyle=disk;c.fillRect(-1000,-1000,2000,2000);
    const loop=(radius,size,color)=>{
      c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.arc(0,0,radius,0,tau);c.stroke();
    };
    for(let i=0;i<2300;i++)loop(80+rng()*880,rng()*.95,'#fff5cd0c');
    for(let i=0;i<160;i++){
      c.rotate(tau/160);c.beginPath();c.ellipse(0,314,174,357,0,0,tau);
      c.lineWidth=.84;c.strokeStyle='#c3975048';c.stroke();
    }
    for(let r of [112,164,534,541,559,656,670,715,875,940,962,970])loop(r,4,'#af7644');
    const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
    c.font='112px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<60;i++){
      c.fillStyle='#ffdf95';
      if(i%5===0){
        c.shadowBlur=16;c.shadowColor='#ff882a';
        c.fillText(roman[i/5],0,-795);
        c.shadowBlur=0;
      }
      c.fillRect(-4,-927,8,i%5?21:40);c.rotate(tau/60);
    }
    for(let i=0;i<120;i++){
      c.rotate(tau/120);c.fillRect(-1.5,-703,3,14);
    }
    for(let i=0;i<350;i++){
      const x=rng()*1400-700,y=rng()*1400-700;
      if(Math.hypot(x,y)>630)continue;
      c.beginPath();c.arc(x,y,rng()*2.9,0,tau);c.fill();
    }
  }
  const dial=group(scene,0,0,0),dials=texture(2048,2048,dialPaint);
  drum(dial,3.98,.54,-.38,black);
  add(dial,new T.CircleGeometry(3.47,144),new T.MeshBasicMaterial({map:dials}),0,0,-.077);
  for(const [r,s,z,m] of [[3.99,.18,-.34,bronze],[3.77,.16,-.16,gold],[3.53,.085,-.055,edge],[3.416,.032,.016,gold],[3.28,.018,.009,bronze],[2.5,.024,0,gold],[2.3,.041,.013,bronze],[1.92,.025,.02,edge],[.65,.048,.04,gold]])rim(dial,r,s,z,m,144);
  for(let i=0;i<60;i++){
    const a=i*tau/60;
    const b=add(dial,new T.BoxGeometry(i%5?.016:.068,i%5?.092:.19,.04),edge,3.15*sin(a),3.15*cos(a),.019);b.rotation.z=-a;
    if(i%5===0){
      const o=relief(dial,[[0,.44],[-.185,1.02],[0,i%15?1.67:2.17],[.185,1.02]],.01,.028,.021,i%15?bronze:gold);
      o.rotation.z=-a;dot(dial,.073,3.65*sin(a),3.65*cos(a),.022,gold);
    }
  }
  batch(dial);
  const hands=[2.09,3.14].map((r,i)=>{
    const g=group(dial,0,0,i?.214:.118),w=i?.056:.108;
    relief(g,[[-w,-.63],[w,-.63],[w*.66,.45],[w*1.52,r*.74],[0,r],[-w*1.52,r*.74],[-w*.66,.45]],0,.045,.02,i?edge:gold);
    const a=rim(g,w*1.54,.022,.042,bronze,24);a.position.y=-.63;
    batch(g);return g;
  });
  const hub=group(scene,0,0,.31);
  drum(hub,.37,.09,0,bronze);rim(hub,.305,.053,.054,edge);rim(hub,.186,.035,.092,gold);
  const sapphire=add(hub,new T.IcosahedronGeometry(.173,1),bright,0,0,.12);
  batch(hub);const shine=halo(scene,0,0,.56,4.2,0xff9832,.5);
  for(let i=0;i<16;i++){
    const a=tau*i/16;
    wheel(scene,4.84*sin(a),4.84*cos(a),-.13-i%2*.34,1.01,26,(i%2?1:-1)*.48);
  }
  // The outer astrolabe continues behind the escapement.
  const orbit=group(scene,0,0,-1.23);
  rim(orbit,5.83,.133,0,steel,160);
  rim(orbit,6.08,.031,0,edge,160);
  rim(orbit,6.91,.083,0,gold,160);
  rim(orbit,7.26,.162,0,bronze,160);
  const frost=new T.MeshBasicMaterial({color:new T.Color(.23,1.16,2.54)});
  for(let i=0;i<96;i++){
    const a=tau*i/96,j=i%8===0;
    const bar=add(orbit,new T.BoxGeometry(j?.097:.026,j?1.27:.54,.088),j?edge:steel,6.41*sin(a),6.41*cos(a),.04);
    bar.rotation.z=-a;
    if(j){
      const o=add(orbit,new T.OctahedronGeometry(.118),frost,6.45*sin(a),6.45*cos(a),.117);
      o.scale.y=1.94;o.rotation.z=-a;
      halo(orbit,o.position.x,o.position.y,.24,1.84,0x56bfff,.72);
    }
  }
  batch(orbit);
  const tunnel=group(scene,0,0,0);
  for(let i=0;i<4;i++){
    const a=i*2.39,z=2.3+i*2.3;
    wheel(tunnel,0,0,z,2.4+i*.2,54+i*2,.24*(i%2?-1:1),true);
    for(const s of [-1,1]){
      const r=1.47+.25*i,dist=2.37+i*.205+r*.912;
      wheel(tunnel,s*dist*sin(a),s*dist*cos(a),z,r,28+i*2,-.54*s);
    }
    const arch=group(tunnel,0,0,z-.18);
    rim(arch,2.08+i*.18,.052,0,gold);rim(arch,2.06+i*.18,.016,0,bright);
    batch(arch);
  }
  const cage=group(scene,0,3.4,11.76);
  const pendulum=group(cage,0,-3.4,0);
  for(const x of [-.125,0,.125]){
    add(pendulum,new T.CylinderGeometry(.036,.054,2.94,14),x?gold:black,x,2.09,0);
  }
  for(const [r,d,z,c] of [[.82,.034,0,bronze],[.754,.052,0,edge],[.609,.018,.04,gold],[.42,.022,.032,edge],[.19,.052,.04,gold]])rim(pendulum,r,d,z,c);
  for(let j=0;j<12;j++){
    const a=tau*j/12;
    relief(pendulum,[[-.079,.17],[0,.721],[.079,.17]],-.014,.045,.01,j%2?steel:gold).rotation.z=a;
    dot(pendulum,.026,.754*sin(a),.754*cos(a),.055,edge);
  }
  add(pendulum,new T.OctahedronGeometry(.185),bright,0,0,.076);
  batch(pendulum);halo(pendulum,0,0,.27,2.47,0xffc054,.39);
  for(let i=0;i<2;i++)wheel(tunnel,i?2.16:-2.16,.52,10.64,1.44,32,i?-.98:.98);
  const data=[];
  for(let i=0;i<4900;i++)data.push((rng()-.5)*14,(rng()-.5)*11,rng()*17-1);
  const dust=new T.BufferGeometry();dust.setAttribute('position',new T.Float32BufferAttribute(data,3));
  const pollen=new T.Points(dust,new T.PointsMaterial({color:new T.Color(2.4,.91,.36),size:.013,transparent:true,opacity:.78,blending:T.AdditiveBlending,depthWrite:false}));
  scene.add(pollen);
  const shower=group(scene,0,0,.4);
  for(let i=0;i<140;i++){
    const a=rng()*tau,r=.24+rng()*3.92;
    const blade=add(shower,new T.OctahedronGeometry(.036),i%4?gold:bright,r*sin(a),r*cos(a),rng()*2.9);
    blade.rotation.z=-a;blade.scale.y=.7+rng()*3;
  }
  batch(shower);
  function shoot(eye,target,angle,roll){
    camera.position.set(...eye);camera.lookAt(...target);camera.rotateZ(roll);
    camera.fov=angle;camera.updateProjectionMatrix();
  }
  return {scene,camera,update(t){
    time.value=t;orbit.rotation.z=-.064*t;
    const blast=smooth((t-7.08)/.55);
    fire.value=.092+.104*cos(t*5)+.72*smooth((t-4)/2)+3.6*blast;
    cage.visible=t<2.6;cage.rotation.z=.257*sin(t*3.59-1.6);
    tunnel.visible=t<5.4;
    for(const {q,speed} of wheels)q.rotation.z=speed*(Math.min(t,5.4)+.04*sin(12*t));
    hands[0].rotation.z=.009;hands[1].rotation.z=.10472+.19*(1-smooth((t-4.9)/.49))+.055*Math.exp(-Math.abs(t-5.4)*7)*sin(32*t);
    sapphire.rotation.y=t*1.64;shine.scale.setScalar(1.43+.4*sin(4*t)+blast*8);
    pollen.position.set(.13*sin(t),t*.073,t*.09);pollen.rotation.z=.043*t;
    shower.visible=t>7.04;shower.scale.setScalar(.024+blast*2.16);shower.rotation.z=blast*.56;
    if(t<2.6){
      const u=t/2.6,a=cage.rotation.z;
      const aim=[3.4*sin(a)*.81,.06,11.76];
      shoot([-1.46+u*2.65,.39-u*.53,14.61-u*.64],aim,37,-.103+.15*u);
      return {focus:camera.position.distanceTo(V(...aim)),dof:2.24,exposure:.54,streak:.00059};
    }
    if(t<5.4){
      const u=(t-2.6)/2.8;
      shoot([.77*sin(u*4.83),.54*cos(u*5.2),12.8-10.45*(1-pow(1-u,1.44))],[.12,.32,0],58-9*u,.48-u*.63);
      return {focus:3.26,dof:.31,exposure:.66,streak:.0024*(1-u)};
    }
    const u=(t-5.4)/2.6;
    shoot([3.24*(1-u),.61-1.6*u,5.57+7.61*(1-pow(1-u,3))-blast*6.7],[0,.02,0],44,.17*(1-u));
    return {focus:camera.position.length(),dof:.44,exposure:.83,flash:blast*blast*2.35,streak:.0004+.009*blast};
  }};
};
