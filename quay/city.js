(() => {
  'use strict';
  const {T,V,pi,rand,gold,iron,light,put,group,lit,amber,honey,white,box,pole,orb,beam,plane,texture,litMap,shadow,halo,plaque,pack,motes}=SetKit;
  const {sin,cos,abs}=Math;
  const copper=0xb46239,roof=0x275161,trim=0x562e31,stone=0x686078;
  const moonlight=lit(0x9fe5ff);
  function sky(scene){
    const sky=new T.Mesh(new T.SphereGeometry(104,48,20),new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,
      vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec3 dir;void main(){
        vec3 u=normalize(dir);float h=max(0.,u.y);
        float cloud=sin(18.*u.x+sin(54.*h)+7.*u.z)*sin(70.*h+sin(u.x*15.));
        vec3 col=mix(vec3(.99,.48,.29),vec3(.155,.36,.57),smoothstep(-.05,.26,h+cloud*.012));
        col=mix(col,vec3(.024,.043,.16),smoothstep(.2,.8,h));
        gl_FragColor=vec4(col+cloud*.012,1.);
      }`
    }));
    scene.add(sky);
    const stars=[];
    for(let i=0;i<1800;i++){
      const a=rand()*pi*2,h=rand()*1.45;
      stars.push(74*sin(a)*cos(h),74*sin(h),74*cos(a)*cos(h));
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(stars,3));
    scene.add(new T.Points(g,new T.PointsMaterial({fog:false,color:0xfff0ce,size:.143})));
    const moon=new T.MeshBasicMaterial({color:0xfff4d0,fog:false});
    orb(scene,moon,15,34,-66,4);
    halo(scene,15,34,-64,28,0xffcb96,.48).material.fog=false;
  }
  function cobbles(){
    const map=texture(1024,1024,(c,W,H)=>{
      c.fillStyle='#252a3b';c.fillRect(0,0,W,H);
      for(let j=0;j<20;j++)for(let i=-1;i<10;i++){
        const x=(i+j%2*.5)*W/10,y=j*H/20,l=rand()*18+27;
        c.fillStyle='hsl(222,14%,'+l+'%)';c.beginPath();c.roundRect(x+2,y+2,99,48,6);c.fill();
        c.fillStyle='#f9cd9f39';c.fillRect(x+7,y+3,88,2);
        c.fillStyle='#17132964';c.fillRect(x+6,y+46,91,3);
      }
      for(let i=0;i<55000;i++){
        c.fillStyle=i%2?'#1807241b':'#cab19326';
        c.fillRect(rand()*W,rand()*H,rand()*5,rand()*4);
      }
    });
    map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
    return map;
  }
  function pavement(p,tex,x,z,w,d){
    box(p,stone,x,-.74,z,w,1.44,d);
    const map=tex.clone();map.repeat.set(w/5,d/5);map.needsUpdate=true;
    const floor=plane(p,new T.MeshPhongMaterial({map,shininess:22,specular:0x54475a}),x,0,z,w,d);
    floor.rotation.x=-pi/2;
  }
  function lamp(p,x,z){
    const q=group(p,x,0,z);
    pole(q,iron,0,1.29,0,.079,2.58,.65);
    for(const [h,r,d] of [[.13,.21,.26],[.32,.14,.18],[2.25,.12,.08],[2.39,.23,.09],[2.96,.29,.08]])pole(q,h>2?gold:iron,0,h,0,r,d);
    pole(q,white,0,2.67,0,.153,.53,1.37,6);
    pole(q,roof,0,3.10,0,.33,.23,0,6);orb(q,gold,0,3.25,0,.061);
    for(let i=0;i<6;i++)beam(q,iron,[.16*cos(i*pi/3),2.42,.16*sin(i*pi/3)],[.215*cos(i*pi/3),2.94,.215*sin(i*pi/3)],.019);
    halo(q,0,2.7,.04,3.4,0xff882f,.91);
    shadow(q,0,.015,0,1,1);
    const pool=halo(q,0,.02,0,4.4,0xff9337,.45);
    const spill=plane(q,new T.MeshBasicMaterial({map:pool.material.map,color:0xff942b,transparent:true,blending:T.AdditiveBlending,opacity:.38,depthWrite:false}),0,.013,0,5,5);
    spill.rotation.x=-pi/2;pool.removeFromParent();
  }
  function arch(p,x,y,z,r,c){
    for(let j=0;j<10;j++){
      const a=(j+.5)*pi/10;
      box(p,c,x+cos(a)*r,y+sin(a)*r,z,r*.33,.117,.18).rotation.z=a+pi/2;
    }
  }
  function shop(p,x,z,ang,w,floors,i){
    const q=group(p,x,0,z);q.rotation.y=ang;
    const h=floors*2.83+.45,wall=[0x9e5e49,0x596777,0x885459,0xba8359,0x657168,0x50687a][i%6];
    box(q,wall,0,h/2,-2.61,w,h,5.2);
    for(const s of [-1,1]){
      const u=s*(w/2-.16);
      box(q,trim,u,h/2,.04,.22,h,.22);
      for(let j=0;j<5;j++)box(q,stone,u,j*.41+.2,.08,.28+j%2*.24,.365,.26);
      box(q,roof,s*w*.25,h+1.12,-2.45,Math.hypot(w/2,2.54)+.35,.27,5.98).rotation.z=-s*Math.atan2(2.54,w/2);
      for(let j=0;j<2;j++)box(q,copper,s*w*.25,h+1.16+j*.16,.51,Math.hypot(w/2,2.54)+.26,.105,.17).rotation.z=-s*Math.atan2(2.54,w/2);
    }
    pole(q,wall,0,h+1.19,-2.61,w*.702,2.53,0,4).rotation.y=pi/4;
    box(q,wall,w*.27,h+1.15,-3,.72,3.56,.86);box(q,trim,w*.27,h+2.93,-3,.89,.23,1.05);
    for(let j=0;j<floors;j++){
      const y=j*2.83;
      box(q,trim,0,y+.16,.12,w,.25,.25);
      box(q,copper,0,y+.31,.175,w,.06,.19);
      for(let k=-1;k<=1;k++){
        const u=k*w*.303, pane=j&&rand()<.31?0x183048:rand()<.6?amber:honey;
        const door=!k&&!j;
        box(q,trim,u,y+1.47,.05,1.21,door?2.54:1.75,.19);
        box(q,door?roof:pane,u,y+1.48,.154,.98,door?2.4:1.48,.038);
        if(door){
          box(q,amber,u,y+1.96,.2,.77,.78,.062);orb(q,gold,u+.32,y+.99,.24,.064);
        }
        box(q,trim,u,y+1.46,.197,.064,1.61,.07);
        box(q,trim,u,y+1.69,.2,1.11,.073,.06);
        box(q,stone,u,y+.6,.18,1.44,.15,.37);
        if(!j||i%3===0)arch(q,u,y+2.07,.15,.59,copper);
        if(j<2&&k===1&&i%2===0)halo(q,u,y+1.6,.33,2.74,0xff842b,.43);
        if(j===1&&k!==0){
          box(q,trim,u,y+.77,.45,1.22,.3,.45);
          for(let a=-2;a<=2;a++) {
            orb(q,a%2?0x617740:0x365443,u+a*.237,y+.97,.48,.19,.2,.16);
            if(a%2)orb(q,i%2?0xf08d42:0xe65745,u+a*.24,y+1.12,.62,.086);
          }
        }
      }
    }
    if(i%2===0||i===1){
      for(let j=0;j<13;j++){
        const u=w*(j-6)/13,color=j%2?0xffd698:i===1?0x177066:0xc04130;
        box(q,color,u,2.97,.78,w/13,.12,1.79).rotation.x=.29;
        box(q,color,u,2.58,1.62,w/13,.32,.115);
        orb(q,color,u,2.421,1.62,w/26,.13,.06);
      }
    }
    if(i===1)plaque(q,'У МЯТЫ',0,3.55,.47,3.05,.79);
    if(i===4)plaque(q,'ПОЧТА',0,3.52,.47,2.7,.73,'#732a24');
    if(i===6)plaque(q,'ЧАСОВЩИК',0,3.52,.47,3,.74);
  }
  function tower(p,x,z){
    const q=group(p,x,0,z);
    box(q,0x945044,0,5,0,5,10,5);
    for(const s of [-1,1])box(q,trim,s*2.28,5,2.5,.4,10,.4);
    for(let j=0;j<3;j++){
      const y=j*3.1;
      box(q,stone,0,y+.23,0,5.5,.41,5.5);
      for(let k=-1;k<=1;k++){
        box(q,trim,k*1.35,y+1.85,2.53,.81,2.13,.16);
        box(q,honey,k*1.35,y+1.86,2.64,.52,1.8,.12);
        box(q,iron,k*1.35,y+1.86,2.75,.054,1.8,.12);
      }
    }
    for(const [y,r,h,u,c] of [[10,4,1,.72,roof],[12.65,3,4.8,1,0x773b2d],[15.2,3.7,.4,1,gold],[16.4,4,2.2,.43,roof],[18,1.56,1.53,1,amber],[19,2,.52,1,gold],[20.6,2.2,3.24,.05,roof],[22.75,.06,2,1,gold]])pole(q,c,0,y,0,r,h,u,8).rotation.y=pi/8;
    for(let j=0;j<8;j++){
      const a=pi*j/4;
      pole(q,trim,1.54*sin(a),17.99,1.54*cos(a),.12,2);
    }
    for(const ang of [0,pi/2,-pi/2]){
      const face=group(q,0,12.76,0);face.rotation.y=ang;
      for(const [r,z,c] of [[2.28,2.88,gold],[2.15,2.98,trim],[1.97,3.06,amber]])pole(face,c,0,0,z,r,.13,1,48).rotation.x=pi/2;
      for(let j=0;j<12;j++){
        const a=pi*j/6;
        box(face,trim,sin(a)*1.71,cos(a)*1.71,3.16,.104,.32,.07).rotation.z=-a;
      }
      beam(face,iron,[0,0,3.16],[-.16,1.52,3.16],.079);
      beam(face,iron,[0,0,3.17],[-.011,1.16,3.17],.12);
      orb(face,copper,0,0,3.25,.22);
    }
    halo(q,0,12.76,3.46,10,0xff9a32,.52);
  }
  function water(scene){
    const time={value:0}, mat=new T.ShaderMaterial({
      uniforms:{time},vertexShader:`varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
      fragmentShader:`varying vec3 v;uniform float time;
        void main(){
          vec3 d=normalize(v-cameraPosition);
          float k=sin(v.z*22.+sin(v.x*12.+time)+time)*.025+sin(dot(v.xz,vec2(4.,62.))-time*2.)*.018;
          float shimmer=sin(v.x*45.+sin(v.z*10.+time)*4.)*sin(v.z*39.-time);
          vec3 r=normalize(vec3(d.x+k,-d.y+k,d.z+k));
          vec2 bank=(v.xz+r.xz*max(.1,min((r.x>0.?-v.x:-8.-v.x)/r.x,(-21.-v.z)/min(-.0001,r.z))));
          float a=sin(bank.y*1.02)+.52*cos(bank.y*3.13)+.29*sin(bank.y*9.);
          vec3 blue=mix(vec3(.13,.41,.54),vec3(.04,.13,.215),clamp(r.y,0.,1.));
          gl_FragColor=vec4(blue+shimmer*.033+vec3(.92,.44,.12)*smoothstep(.5,1.53,a+shimmer*.36)*(.35+.65*abs(shimmer)),1.);
        }`
    });
    plane(scene,mat,-4,-.92,0,9,48).rotation.x=-pi/2;
    return time;
  }
  function span(p,z,w){
    for(const s of [-1,1]){
      for(let k=0;k<15;k++){
        const x=-7.94+k*.563;
        pole(p,iron,x,.48,z+s*w,.047,.97);
        if(k%2===0)orb(p,gold,x,1,z+s*w,.087);
        if(k<14)beam(p,iron,[x,.14,z+s*w],[x+.563,.87,z+s*w],.031);
      }
      box(p,copper,-4,.95,z+s*w,8.2,.09,.115);
      box(p,iron,-4,.23,z+s*w,8.2,.084,.085);
    }
  }
  function lights(p,z,offset){
    const point=t=>[10-24*t,4.1+6*(t-.5)**2,z+offset*t];
    for(let i=0;i<34;i++){
      const a=point(i/34);beam(p,iron,a,point((i+1)/34),.018,4);
      orb(p,i%4?amber:white,a[0],a[1]-.12,a[2],.067,.111,.067);
      if(i%4===0)halo(p,...a,.95);
    }
  }
  function crates(p,x,z){
    for(let i=0;i<3;i++){
      const q=group(p,x+(i===0?-.44:i===1?.44:0),i===2?.8:0,z);
      q.rotation.y=rand()*.31;
      box(q,0x9b5231,0,.4,0,.78,.76,.78);
      for(const s of [-1,1]){
        for(const y of [.08,.73])box(q,0xba7644,0,y,s*.4,.86,.117,.077);
        box(q,0xbf8048,s*.35,.4,0,.082,.8,.93);
        box(q,0xe39a56,0,.41,s*.41,.89,.106,.064).rotation.z=.73*s;
      }
    }
  }
  function rails(p){
    for(let j=-38;j<=39;j++){
      box(p,0x593534,4.8,.018,j*.5,2.25,.04,.22);
      for(const s of [-1,1])box(p,iron,4.8+s*.84,.052,j*.5,.12,.055,.12);
    }
    for(const s of [-1,1]){
      box(p,iron,4.8+s*.72,.063,0,.144,.09,40);
      box(p,0xceb297,4.8+s*.72,.114,0,.085,.023,40);
      let prev=[4.8+s*.72,.1,-4];
      for(let i=1;i<=27;i++){
        const a=i/27*1.06,pt=[4.8+s*.72+9*(1-cos(a)),.078,-4-9*sin(a)];
        beam(p,0xb18a74,prev,pt,.052);prev=pt;
      }
    }
  }
  function bellFrame(p){
    const q=group(p,8.48,0,-13);q.rotation.y=-pi/2;
    for(const s of [-1,1]){
      pole(q,trim,s*1.46,1.34,0,.11,2.7);orb(q,gold,s*1.46,2.78,0,.16);
      box(q,iron,s*1.46,.11,0,.38,.22,.85);
    }
    box(q,trim,0,2.58,0,3.55,.25,.27);
    plaque(q,'ЗВОННИЦА',0,2.96,0,2.1,.55);
    return [copper,0xb7d2ef,0x52d6d3].map((c,i)=>{
      const b=group(q,i*.91-.91,2.49,0);
      pole(b,gold,0,-.17,0,.04,.32);
      orb(b,c,0,-.45,0,.265);
      pole(b,c,0,-.65,0,.359,.51,.66,24);
      pole(b,gold,0,-.91,0,.39,.09,1,24);
      orb(b,iron,0,-1.03,0,.107);
      return pack(b);
    });
  }
  function harbor(){
    const scene=new T.Scene(), set=group(scene,0,0,0);
    scene.fog=new T.FogExp2(0x596899,.024);
    sky(scene);
    scene.add(new T.HemisphereLight(0xd4e7ff,0xb87b8c,1.12));
    put(scene,new T.DirectionalLight(0xffc089,1.96),6,9,6);
    put(scene,new T.DirectionalLight(0x6da9ff,1.97),-6,5,-11);
    const fire=put(scene,new T.PointLight(0xff964a,11,6),4.8,1.4,0);
    put(scene,new T.PointLight(0xffab6a,18,7),-11,2.6,-2);
    const waterTime=water(scene), tiles=cobbles();
    pavement(set,tiles,5.25,0,10.5,40);pavement(set,tiles,-11.5,0,7,40);
    for(const z of [-2,12]){
      pavement(set,tiles,-4,z,8,4);span(set,z,1.96);
      for(const x of [.22,-8.22])for(const s of [-1,1])lamp(set,x,z+2.18*s);
    }
    for(const x of [.04,-8.04]){
      for(let j=-19;j<20;j++){
        if(abs(j+.5+2)<2||abs(j+.5-12)<2)continue;
        box(set,stone,x,.17,j+.5,.4,.34,.965);
        if(j%3===0) {
          pole(set,iron,x,.47,j+.43,.128,.85);
          pole(set,gold,x,.91,j+.43,.15,.084);
        }
      }
    }
    for(let i=0;i<7;i++){
      const z=6*i-20;
      shop(set,-14.5,z,pi/2,5.98,2+i%3,i===3?1:i+9);
      shop(set,10,z,-pi/2,5.98,3+i%2,i+3);
      if(i%2===0)lamp(set,9.25,z);
    }
    for(const s of [-1,1]){
      for(let i=-2;i<=2;i++)shop(set,6*i,21.5*s,s<0?0:pi,6.1,2+(i+3)%3,8+i);
    }
    for(let i=0;i<42;i++){
      const a=i/42*2*pi,r=31+rand()*12,h=8+rand()*12,x=r*cos(a),z=r*sin(a);
      box(set,0x44405d,x,h/2,z,5,h,5);pole(set,roof,x,h+2.6,z,3.65,5.4,0,6);
      if(i%2===0)orb(set,honey,x,h+5.33,z,.127);
    }
    tower(set,-3,-23);
    for(const [x,z] of [[-13,6],[-13,-11],[8,14],[8,-17],[-12,16]])crates(set,x,z);
    for(const z of [-17,-7,4,16])lights(set,z,3);
    rails(set);
    // Warm station arch at the far end of the line.
    for(const z of [-19.94,19.94]){
      box(set,0x101126,4.8,2.06,z,4.52,4.21,.17);
      arch(set,4.8,3.76,z,2.23,gold);
      for(const s of [-1,1])box(set,copper,4.8+2.24*s,1.94,z,.34,4,.32);
      plaque(set,'НОЧНАЯ ЛИНИЯ',4.8,4.39,z-.16*Math.sign(z),3.49,.73).rotation.y=z>0?pi:0;
    }
    for(const x of [3.8,4.92,6.04])box(set,iron,x,.023,-4,1,.045,.36);
    const switchBase=group(scene,3.19,0,-4);
    box(switchBase,trim,0,.18,0,.59,.36,.83);
    pole(switchBase,gold,0,.451,0,.3,.38,1,24).rotation.z=pi/2;
    for(const s of [-1,1]){
      pole(switchBase,iron,.205*s,.45,0,.246,.04,1,24).rotation.z=pi/2;
      for(let j=0;j<8;j++){
        const a=j*pi/4;
        box(switchBase,gold,.23*s,.45+.205*sin(a),.205*cos(a),.03,.019,.058).rotation.x=-a;
      }
      pole(switchBase,gold,.24*s,.45,0,.077,.055,1,10).rotation.z=pi/2;
    }
    pack(switchBase);
    const switchArm=group(scene,3.19,.46,-4);
    pole(switchArm,iron,0,.415,0,.045,.83);orb(switchArm,0xff3d1c,0,.884,0,.139);
    const gem=halo(switchArm,0,.89,0,.88);
    // A lantern airship marks the canal even when viewed from the alleys.
    const airship=group(scene,0,13,0);
    orb(airship,0xa53d2c,0,0,0,2.25,1.28,1.23);
    for(let i=-3;i<=3;i++){
      const u=i*.52,r=Math.sqrt(1-u*u/5.0625);
      const ring=new T.TorusGeometry(1.28*r,.033,5,20);
      const band=new T.Mesh(ring,i%2?amber:goldMat());
      band.rotation.y=pi/2;airship.add(band);band.position.x=u;
    }
    function goldMat(){return new T.MeshLambertMaterial({color:gold})}
    box(airship,trim,0,-1.92,0,1.91,.54,.75);
    for(const sign of [-1,1]){
      beam(airship,gold,[sign*1.52,-.65,0],[sign*.78,-1.79,0],.035);
      box(airship,roof,-2.16,sign*.46,0,.67,.67,.12).rotation.z=-sign*.34;
      for(let k=-2;k<=2;k++)box(airship,amber,k*.34,-1.87,sign*.387,.206,.24,.051);
    }
    halo(airship,0,-1.9,0,3.2);pack(airship);
    const signal=[],windows=[],matOff=new T.MeshLambertMaterial({color:0x502f24});
    for(let i=0;i<3;i++){
      const a=i*.31-.31;
      signal.push(orb(scene,matOff,8.48,2.76,-13-a,.082));
      const star=group(scene,-12.41,2.13,-2+(i-1)*.52);
      star.rotation.y=pi/2;shapeStar(star);star.scale.setScalar(.52);windows.push(star);
    }
    // Ivy, window boxes and piles of wind-blown copper leaves.
    const leaf=new T.IcosahedronGeometry(1,0);
    const leaves=[0xa03327,0xd66c2d,0xc58233,0x842938,0x63723a,0xe29c3e].map(color=>new T.MeshLambertMaterial({color}));
    for(const x of [-14.04,9.54])for(let n=0;n<6;n++){
      const z=6*n-17;
      for(let i=0;i<22;i++){
        const y=2.3+rand()*4.6;
        const l=put(set,new T.Mesh(leaf,leaves[i%6]),x+rand()*.32,y,z+(rand()-.5)*(y-1)*.34);
        l.scale.set(.142,.26,.192);l.rotation.z=rand()*2.9;
      }
    }
    for(let i=0;i<650;i++){
      const l=put(set,new T.Mesh(leaf,leaves[i%6]),(i%2?.34:-8.34)+(i%2?1:-1)*Math.pow(rand(),2)*3.2,.017,rand()*37-18.5);
      l.scale.set(.075,.014,.134);l.rotation.y=rand()*6.28;
    }
    // Keep interactive props separate from the static batch.
    pack(set);
    const bells=bellFrame(scene), struck=[-9,-9,-9];
    const car=makeTram();scene.add(car.root);
    shadow(car.root,0,.005,0,3.8,8.52);
    const drift=motes(scene,1650,43,12,0xffc673,.098);
    const folks={};
    for(const [id,x,z,a] of [['mint',-12.65,-2,pi/2],['post',-4,12,pi/2],['rope',-9.17,7,-.5],['wick',7.54,4,-pi/2]]){
      const o=makeResident(id);put(scene,o.root,x,.01,z);o.root.rotation.y=a;
      shadow(o.root,0,.012,0,1.51,1.15);folks[id]=o;
    }
    const boat=group(scene,-4,-.76,4);
    for(let j=0;j<4;j++)pole(boat,j%2?copper:trim,0,.104*j,0,.54+j*.095,.13,1.11,14).scale.z*=2.6;
    pole(boat,iron,0,.58,.94,.045,.87);orb(boat,amber,0,1.023,.94,.125);
    halo(boat,0,1.023,.94,1.52);pack(boat);
    const stamps=[[-11,1,-15],[8,1,17],[-9.5,1,15.8]].map(([x,y,z])=>{
      const g=group(scene,x,y,z);
      shapeStar(g);return g;
    });
    function shapeStar(g){
      const shape=new T.Shape();
      for(let i=0;i<10;i++){
        const a=i*pi/5,r=i%2?.13:.31;
        shape[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r);
      }
      shape.closePath();g.add(new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.054,bevelSize:.014,bevelThickness:.017,bevelSegments:1}),amber));
      halo(g,0,0,0,1.43);
    }
    return {scene,folks,stamps,bell:(i,t)=>struck[i]=t,update(t,dt,s,eye,actor){
      waterTime.value=t;drift(t,dt,-.21);
      boat.position.z=4.3+sin(t*.19)*1.8;boat.rotation.z=.055*sin(t*1.4);
      const power=s.title||s.depart>0||s.stage>=5;
      switchBase.visible=switchArm.visible=!s.title;
      for(const [i,lamp] of signal.entries()){
        const on=power||t-struck[i]<.8;
        lamp.material=on?white:matOff;
        lamp.scale.y=on?.105:.084;
      }
      for(const [i,g] of windows.entries()){
        g.visible=s.tea&&!s.title;
        g.rotation.z=.1*sin(t*3+i);
      }
      const lift=sin(t*.29);
      airship.position.set(-5.3+5.8*sin(t*.097),12.8+lift*.48,5.6+7.7*cos(t*.097));
      airship.rotation.y=t*.097;airship.rotation.z=.065*lift;
      car.root.position.set(4.8,.128,-10+s.depart);
      car.update(t,s.depart,power);
      fire.position.z=car.root.position.z+3.46;
      fire.intensity=power?16:1.2;
      switchArm.rotation.x=T.MathUtils.damp(switchArm.rotation.x,s.depart>0?-.84:.76,5,dt);
      gem.material.opacity=.52+.28*sin(3*t);
      stamps.forEach((g,i)=>{g.visible=!(s.stars&1<<i);g.rotation.y=t*1.5;g.position.y=1+.13*sin(t*2+i)});
      bells.forEach((b,i)=>{const u=t-struck[i];b.rotation.x=sin(u*14)*Math.exp(-u*2.7)*1.21});
      for(const [id,o] of Object.entries(folks)){
        const d=eye.distanceTo(o.root.position),talk=actor===id,walking=(id==='post'||id==='wick')&&d>2.6&&!talk;
        if(walking){
          const post=id==='post', coord=post?'x':'z',min=post?-9:1,max=post?1.52:10;
          const sign=o.sign??1;
          o.root.position[coord]+=sign*1.15*dt;
          if(o.root.position[coord]<min||o.root.position[coord]>max)o.sign=-sign;
          o.root.rotation.y=post?sign*pi/2:sign>0?0:pi;
        }else if(d<5||talk)o.root.rotation.y=Math.atan2(eye.x-o.root.position.x,eye.z-o.root.position.z);
        o.update(t,walking,talk);
      }
    }};
  }
  window.harbor=harbor;
})();
