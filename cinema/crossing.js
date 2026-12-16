/* The long crossing. No simulation steps: all animation, including snow and cinders,
   is sampled in shot seconds. The film renderer can seek or supersample any frame. */
(() => {
  'use strict';
  window.crossing = function crossing() {
    const T=THREE, {halo,shadow}=SetKit, pi=Math.PI;
    const scene=new T.Scene(), camera=new T.PerspectiveCamera(42,16/9,.08,930);
    const add=(o,x=0,y=0,z=0)=>{scene.add(o);o.position.set(x,y,z);return o};
    const clamp=n=>Math.min(1,Math.max(0,n)), mix=(a,b,t)=>a+(b-a)*t;
    const smooth=x=>clamp(x)**2*(3-2*clamp(x));
    const ramp=(a,b,x)=>smooth((x-a)/(b-a));
    let state=82137;
    const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    scene.fog=new T.FogExp2(0x497eaa,.0054);

    // Seamless scalar noise. Sample the same seeded field at different scales on
    // the moon, clouds, stone and ice. No network or external texture dependency.
    const n=256, pixels=new Uint8Array(n*n);
    for(let i=0;i<pixels.length;i++) pixels[i]=rand()*256;
    const noise=new T.DataTexture(pixels,n,n,T.RedFormat);
    noise.wrapS=noise.wrapT=T.RepeatWrapping;
    noise.magFilter=T.LinearFilter;
    noise.minFilter=T.LinearMipMapLinearFilter;
    noise.generateMipmaps=true;
    noise.needsUpdate=true;
    const uniforms={grain:{value:noise},sec:{value:0},flash:{value:0}};
    const field=`
      uniform sampler2D grain;
      uniform float sec,flash;
      float N(vec2 uv){return texture2D(grain,uv/256.).r;}
      float fbm(vec2 p){
        mat2 r=mat2(1.74,1.04,-1.04,1.74);
        return .5*N(p)+.25*N(p*r)+.14*N(p*r*r)+.07*N(p*r*r*r)+.04*N(p*r*r*r*r);
      }
    `;
    const sky=add(new T.Mesh(new T.SphereGeometry(803,32,20),new T.ShaderMaterial({
      uniforms,side:T.BackSide,depthWrite:false,
      vertexShader:`varying vec3 dir;
        void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:field+`
        varying vec3 dir;
        void main(){
          vec3 d=normalize(dir),m=normalize(vec3(1.,.112,.215));
          float r=distance(d,m);
          float hi=smoothstep(-.055,.287,d.y);
          vec3 col=mix(vec3(.021,.071,.178),vec3(.001,.003,.021),hi);
          vec2 uv=vec2(atan(d.z,d.x),d.y);
          float stars=N(floor(uv*560.)*2.+.5);
          col+=max(0.,stars-.992)*65.*smoothstep(.015,.23,d.y);
          col+=vec3(.06,.17,.35)*exp(-r*10.)+vec3(.34,.52,.79)*exp(-r*25.);
          float rock=fbm((d.zy-m.zy)*310.);
          float moon=1.-smoothstep(.044,.0455,r);
          col=mix(col,vec3(.76,.91,1.)*(.92+1.5*rock),moon);
          float clouds=fbm(uv*vec2(7.,23.)+vec2(sec*.052,7.));
          float veil=smoothstep(.42,.71,clouds);
          vec3 cloud=mix(vec3(.008,.025,.089),vec3(.005,.011,.036),hi);
          cloud+=exp(-r*9.)*vec3(.24,.39,.61);
          col=mix(col,cloud,veil*.72);
          col+=flash*vec3(.53,.73,1.)*(.3+.68*clouds);
          gl_FragColor=vec4(col,1.);
        }`
    })));
    sky.renderOrder=-5;

    // Four eroded ridgelines, with a notch cut into the east face for moonrise.
    const ridgeMaterial=new T.ShaderMaterial({
      uniforms,side:T.DoubleSide,
      vertexShader:`varying vec3 world;
        void main(){world=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:field+`
        varying vec3 world;
        void main(){
          vec3 p=world;
          float d=distance(cameraPosition,p);
          vec2 uv=vec2(p.x+p.z,p.y+.13*p.z);
          vec3 n=normalize(cross(dFdx(p),dFdy(p)));
          float frost=fbm(uv*.193);
          float fissure=fbm(uv*vec2(.55,.073));
          float lit=clamp(dot(n,normalize(vec3(-.25,.78,.62)))+.25,.08,1.);
          float snow=smoothstep(.43,.58,n.y*.61+.37*frost+.22*fissure+.0015*p.y);
          vec3 rock=vec3(.009,.025,.066)*(.54+fissure);
          vec3 c=mix(rock*.32,vec3(.066,.124,.234)*(.58+.55*frost),snow);
          c*=.19+lit*(.59+flash*2.35);
          float fog=1.-exp(-.0028*d);
          float low=1.-smoothstep(-52.,25.,p.y+31.*(frost-.5));
          c=mix(c,vec3(.013,.036,.099)+flash*vec3(.31,.44,.7),clamp(.65*fog+.57*low,0.,.97));
          c*=.19+.81*smoothstep(-56.,7.,p.y);
          gl_FragColor=vec4(c,1.);
        }`
    });
    function mountains(layer,radius,height) {
      const g=new T.BufferGeometry(),pts=[],idx=[],steps=740,levels=11;
      const profile=[6,13,31,64,123,246].map(num=>Array.from({length:num},rand));
      function noise1(at) {
        let v=0;
        for(let l=0;l<profile.length;l++){
          const ring=profile[l],x=at*ring.length,i=Math.floor(x);
          v+=(mix(ring[i%ring.length],ring[(i+1)%ring.length],x-i)-.48)*Math.pow(.596,l);
        }
        return v;
      }
      for(let j=0;j<=steps;j++) {
        const a=2*pi*j/steps, dx=Math.cos(a),dz=Math.sin(a);
        const notch=smooth((Math.abs(Math.atan2(dz,dx)-.235)-.027)/.207);
        const h=height*(.083+.89*Math.abs(noise1(j/steps))) * (.094+.906*notch);
        for(let k=0;k<=levels;k++) {
          const u=k/levels, side=u*(.08*Math.sin(16*a+layer)+.044*Math.cos(23*a+7*u));
          const r=radius*(1-.41*u+.09*noise1(j/steps+.149)+(.051*rand()-.025)*Math.sin(pi*u));
          const y=h*(1-u)**1.85-115*u**1.43+height*.05*(rand()-.5);
          pts.push(r*(dx-side*dz),y,r*(dz+side*dx));
          if(j&&k){
            const i=j*(levels+1)+k,b=i-levels-1;
            idx.push(i,b,b-1,i,b-1,i-1);
          }
        }
      }
      g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
      g.setIndex(idx);add(new T.Mesh(g,ridgeMaterial));
    }
    mountains(0,525,165); mountains(1,370,119);
    mountains(2,249,73); mountains(3,164,43);

    // Patchy layers below the deck, distributed in real depth. The dark near
    // faces remain distinct even inside the clouds thanks to depth testing.
    for(const [x,y,z,w,h,ang] of [[15,-22,0,391,45,-pi/2],[49,-28,0,390,64,-pi/2],
      [-9,-29,0,395,42,-pi/2],[-24,-39,0,400,48,-pi/2],[0,-19,-84,336,53,0],
      [0,-19,-35,272,46,0],[0,-21,23,262,47,0],[0,-22,88,220,43,0]]){
      const o=add(new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({
        uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
        vertexShader:`varying vec3 world;varying vec2 v;
          void main(){v=uv;world=(modelMatrix*vec4(position,1.)).xyz;
            gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
        fragmentShader:field+`
          varying vec3 world;varying vec2 v;
          void main(){float f=fbm(vec2(.048*(world.x+world.z)+sec*.07,.144*world.y));
            float a=smoothstep(.27,.65,f)*sin(3.14159*v.y);
            vec3 c=mix(vec3(.002,.006,.02),vec3(.027,.082,.182),smoothstep(-36.,-10.,world.y+10.*f));
            gl_FragColor=vec4(c*(1.+flash),.84*a);}`
      })),x,y,z);
      o.rotation.y=ang;
    }
    // A continuous viaduct. Each arch has its own exposed intrados, keystone,
    // snow lip, corbelled cap and tapered pier down into the valley.
    const instances=new Map(), dummy=new T.Object3D();
    const stone=new T.MeshPhongMaterial({color:0xffffff,specular:0x303f54,shininess:16});
    stone.onBeforeCompile=shader=>{
      shader.uniforms.grain=uniforms.grain;
      shader.vertexShader='varying vec3 rockWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\nrockWorld=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;');
      shader.fragmentShader='uniform sampler2D grain; varying vec3 rockWorld;\n'+shader.fragmentShader
        .replace('#include <color_fragment>',`#include <color_fragment>
          vec2 p=vec2(rockWorld.z+rockWorld.x,rockWorld.y)*vec2(.8,2.1);
          vec2 brick=fract(p+vec2(.5*mod(floor(p.y),2.),0.));
          float mortar=smoothstep(.0,.043,min(min(brick.x,1.-brick.x),min(brick.y,1.-brick.y)));
          float speck=texture2D(grain,p*.064).r;
          diffuseColor.rgb*=.59+.24*mortar+.32*speck;
        `);
    };
    const steel=new T.MeshPhongMaterial({specular:0xc2dcff,shininess:41});
    const box=new T.BoxGeometry();
    function block(c,x,y,z,w,h,d,rx=0,geo=box,mat=stone) {
      const key=geo.uuid+mat.uuid;
      if(!instances.has(key))instances.set(key,{geo,mat,items:[]});
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,0,0);
      dummy.updateMatrix();
      instances.get(key).items.push([dummy.matrix.clone(),new T.Color(c)]);
    }
    const archShape=new T.Shape();
    archShape.moveTo(-10.2,0).lineTo(-10.2,12.5).lineTo(10.2,12.5).lineTo(10.2,0);
    for(let k=0;k<=34;k++) archShape.lineTo(10.2*Math.cos(k*pi/34),10.2*Math.sin(k*pi/34));
    archShape.closePath();
    const arch=new T.ExtrudeGeometry(archShape,{depth:3.58,bevelEnabled:false});
    arch.rotateY(pi/2);arch.translate(-1.79,0,0);
    const pier=new T.CylinderGeometry(.708,1.067,1,4,1,false,pi/4);
    for(let i=-6;i<=6;i++){
      const z=24*i;
      block(0x455468,0,-13.4,z,1,1,1,0,arch);
      block(0x435064,0,-46.8,z-12,3.8,66.8,3.6,0,pier);
      block(0x47566b,0,-7.12,z-12,3.82,12.58,3.6);
      for(const s of [-1,1]){
        for(let k=0;k<23;k++){
          const a=(k+.5)*pi/23;
          block(k===11?0x9ca5b0:k%2?0x778497:0x627289,
            s*1.84,-13.4+10.55*Math.sin(a),z+10.55*Math.cos(a),
            .33,k===11?1.27:.91,1.444,pi/2-a);
        }
        for(const [y,h,w] of [[-13.55,.61,4.59],[-12.97,.28,4.19],[-5.7,.32,4.0],[-1.41,.4,4.43]]) {
          block(0x647288,s*1.94,y,z-12,.52,h,w);
          block(0xb9dbef,s*1.95,y+h*.5+.054,z-12,.546,.111,w+.05);
        }
        block(0x465269,s*1.93,-6.857,z-12,.39,11.5,2.16);
      }
    }
    block(0x60718b,0,-.851,0,4.32,.41,309);
    block(0x424e60,0,-.483,0,4.035,.336,309);
    for(const s of [-1,1]){
      block(0xd0eaff,s*1.61,-.245,0,.79,.142,309);
      block(0x324359,s*.72,-.16,0,.19,.04,309,0,box,steel);
      block(0x405169,s*.72,-.088,0,.051,.131,309,0,box,steel);
      block(0x9daec0,s*.72,-.022,0,.116,.044,309,0,box,steel);
    }
    for(let k=-217;k<=217;k++){
      const z=k*.702;
      block(k%2?0x725b4f:0x5f4b46,0,-.244,z,2.45,.134,.204);
      for(const s of [-1,1]){
        block(0x3c4653,s*.873,-.157,z,.079,.063,.078,0,box,steel);
        block(0x9ab8cd,s*(1.725+rand()*.05),-.13,z,.59+rand()*.08,.077+rand()*.06,.737);
      }
    }
    for(const {geo,mat,items} of instances.values()){
      const mesh=add(new T.InstancedMesh(geo,mat,items.length));
      items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});
    }
    // The railway is lit by a cold rim, a warmer key, the lanterns and hot steel.
    const tram=makeTram();
    scene.add(tram.root);
    const cabin=add(new T.PointLight(0xff9233,3.8,3.37,2));
    const head=add(new T.PointLight(0xffab45,7.2,5,2));
    const sparkLight=add(new T.PointLight(0xff791c,1.1,1.36,2));
    add(new T.HemisphereLight(0xb7d4ff,0x354675,.85));
    const moon=add(new T.DirectionalLight(0x9acfff,2.4),9,7,-4);
    const rim=add(new T.DirectionalLight(0xd0e0ff,1.12),-8,2,7);
    const metal=tram.root.getObjectByName('tram.paint').material;
    metal.shininess=48; metal.specular.setHex(0x766251);
    tram.root.getObjectByName('tram.headlamp').material.color.multiplyScalar(4);
    tram.root.getObjectByName('tram.lit').material.color.multiplyScalar(2.6);
    tram.root.getObjectByName('tram.sign').material.color.multiplyScalar(1.6);
    const haloHead=halo(tram.root,0,1.02,2.706,3.53,0xff9832,.55);
    haloHead.material.color.multiplyScalar(2.45);
    const base=shadow(tram.root,0,.001,0,3.23,7.03);
    base.material=base.material.clone();
    base.material.opacity=.93;
    // A blizzard of crossed streaks in two shutter regimes. World-space particles
    // wrap around the camera, so the tracking shots retain foreground parallax.
    const seed=[],corner=[];
    for(let i=0;i<2920;i++){
      const x=rand(),y=rand(),z=rand(),size=rand();
      for(const [u,v] of [[-1,0],[1,0],[0,1]]){
        seed.push(x,y,z,size);corner.push(u,v,0);
      }
    }
    const flakes=new T.BufferGeometry();
    flakes.setAttribute('position',new T.Float32BufferAttribute(corner,3));
    flakes.setAttribute('seed',new T.Float32BufferAttribute(seed,4));
    const snow=add(new T.Mesh(flakes,new T.ShaderMaterial({
      uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
      vertexShader:`
        uniform float sec,flash;
        attribute vec4 seed;
        varying float alpha;
        void main(){
          float wide=step(2.4,sec)*(1.-step(6.6,sec));
          float storm=step(6.6,sec);
          float extent=mix(mix(8.,20.,storm),92.,wide);
          vec3 center=cameraPosition+vec3(0.,0.,0.);
          vec3 wind=vec3(-2.01-seed.w,-2.-seed.w*1.6,-2.14-2.*seed.x);
          vec3 p=mod((seed.xyz-.5)*extent+wind*sec-center,extent)-extent*.5;
          float d=length(p);
          float f=1.-smoothstep(extent*.31,extent*.49,d);
          float w=clamp(.004+.007*seed.w,.001,.012)*(1.+wide*3.);
          vec3 streak=(wind-vec3(0.,0.,10.4))*(.0028+.009*storm+.003*wide);
          vec3 n=normalize(cross(streak,p));
          vec3 world=center+p+n*position.x*w+position.y*streak;
          gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
          alpha=f*(.15+.81*seed.w)*(.97-position.y*.94)*smoothstep(.19,1.2,d)*(1.+storm*.72+flash);
        }`,
      fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.62,.85,1.,clamp(alpha,0.,.86));}`
    })));
    snow.frustumCulled=false;
    snow.renderOrder=3;
    // Ballistic sparks trail the axles; each ember is a tapered triangle covering
    // the distance it travelled during a short shutter interval.
    const count=248, sparks=new T.BufferGeometry(), sp=new T.BufferAttribute(new Float32Array(count*9),3);
    const fire=[],params=[];
    for(let i=0;i<count;i++){
      params.push([rand(),rand(),rand(),rand()]);
      const energy=.9+4*rand();
      fire.push(energy,.31*energy,.031*energy,energy,.34*energy,.045*energy,.11,.015,.001);
    }
    sparks.setAttribute('position',sp);sparks.setAttribute('color',new T.Float32BufferAttribute(fire,3));
    const embers=add(new T.Mesh(sparks,new T.MeshBasicMaterial({side:T.DoubleSide,
      vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,forceSinglePass:true})));
    embers.frustumCulled=false;embers.renderOrder=4;
    function scatter(t,z) {
      embers.position.z=z;
      for(let i=0;i<count;i++){
        const [phase,x,y,k]=params[i],s=i%4===0?1:-1;
        const life=.085+.2*k, age=(phase+t/life)%1, a=age*life;
        const ox=s*(.72+a*(.86+1.23*x)), oy=.016+a*(.75+2.01*y)-4.5*a*a;
        const oz=(i%5===0?-1.41:1.41)-a*(4.4+3.99*k);
        const w=.009*(1-age), l=.027+.116*x;
        sp.setXYZ(i*3,ox,oy+w,oz);sp.setXYZ(i*3+1,ox,oy-w,oz);
        sp.setXYZ(i*3+2,ox+s*l*.2,oy+l*(y*.32-a),oz-l);
      }
      sp.needsUpdate=true;
    }
    // A forked bolt behind the cab on the camera side of the distant range.
    const boltGeo=new T.BufferGeometry(), lightning=[];
    function bolt(x,y,z,len,deviation,steps,width,child=false) {
      for(let k=0;k<steps;k++){
        const X=x+(rand()-.5)*deviation, Y=y-len*(.52+rand())/steps;
        lightning.push(x-width,y,z,x+width,y,z,X-width,Y,z,
          X-width,Y,z,x+width,y,z,X+width,Y,z);
        if(!child&&k%6===1)bolt(X,Y,z,len*.25,deviation*.93,9,width*.38,true);
        x=X;y=Y;
      }
    }
    bolt(-8,26,-42,49,3.48,51,.105);
    boltGeo.setAttribute('position',new T.Float32BufferAttribute(lightning,3));
    const strike=add(new T.Mesh(boltGeo,new T.MeshBasicMaterial({color:0xc2e8ff,fog:false,
      side:T.DoubleSide,depthWrite:false,transparent:true,blending:T.AdditiveBlending,forceSinglePass:true})));
    strike.material.color.multiplyScalar(6);
    const strikeGlow=halo(scene,-8,8,-41,58,0x93d4ff,1);
    strikeGlow.material.color.multiplyScalar(2.7);
    const focus=new T.Vector3();
    function update(t){
      const z=11.4*(t-4.9);
      const flash=Math.exp(-Math.abs(t-7.4)*20)+.49*Math.exp(-Math.abs(t-7.57)*31);
      const hot=ramp(9.01,9.96,t);
      uniforms.sec.value=t;
      uniforms.flash.value=flash;
      tram.root.position.z=z;
      tram.update(t,z+60,true);
      tram.root.getObjectByName('tram.headlamp').material.color.multiplyScalar(5+10*hot);
      haloHead.material.opacity=.57+hot*1.7;
      scatter(t,z);
      cabin.position.set(0,2.149,z+.52);
      head.position.set(0,1.09,z+3.2);
      sparkLight.position.set(-1.123,.229,z+1.07);
      sparkLight.intensity=.57+.23*Math.cos(t*39)+.17*Math.sin(t*21);
      moon.intensity=2.4+flash*6.3;
      rim.intensity=1.12+flash*5.31;
      strike.visible=strikeGlow.visible=flash>.028;
      strike.material.opacity=strikeGlow.material.opacity=flash;
      let roll=0,dof=0,streak=.00026;
      if(t<2.4){
        const u=t/2.4;
        camera.fov=43+4*u;
        camera.position.set(-1.694+.48*Math.sin(pi*u)-.306*u**4,
          .186+.141*u+.013*Math.sin(32*t),z+.29+1.57*u);
        focus.set(-.791,.245+.025*u,z+1.256+.15*u);
        roll=-.068+.122*u+.004*Math.sin(28*t);
        dof=.61;streak=.00055;
      }else if(t<6.6){
        const u=(t-2.4)/4.2;
        camera.fov=48-4*u;
        camera.position.set(-48+25*u*u,-1.34+8.23*u,z-6+24*u);
        focus.set(0,-5.15+4.18*u,z+8-11.31*u);
        roll=.031-.087*u;
        dof=.084;
      }else{
        const u=clamp((t-6.6)/3.4);
        camera.fov=39+4*u;
        camera.position.set(-2.913*(1-u)**1.85,.88+.36*Math.sin(u*pi)+.14*u,
          z+2.878+7.13*(1-u**1.57));
        focus.set(0,1.652-.631*u,z+mix(1.518,2.585,ramp(.29,.97,u)));
        roll=.055*(1-u)+.018*flash;
        dof=.29;streak=.00049+.002*hot;
      }
      camera.lookAt(focus);
      camera.rotateZ(roll);
      camera.updateProjectionMatrix();camera.updateMatrixWorld();
      sky.position.copy(camera.position);
      return {focus:camera.position.distanceTo(focus),dof,exposure:.967,flash:flash*.098+hot**3*5.64,streak};
    }
    update(0);
    return {scene,camera,update};
  };
})();
