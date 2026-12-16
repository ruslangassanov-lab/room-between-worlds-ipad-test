(() => {
  const {T,V,put,halo,motes,shadow,group,box,orb,lit,plane,texture,litMap}=SetKit;
  window.bedroom=()=>{
    const scene=new T.Scene(), h=RoomPlan.hotspots, pieces={};
    scene.background=new T.Color(0x243756);
    const {data}=Room.geometry();
    const awake={value:0}, time={value:0};
    for(const [name,bytes] of Object.entries(data)){
      const buffer=new T.InterleavedBuffer(bytes,10), g=new T.BufferGeometry();
      for(const [id,n,i] of [['position',3,0],['normal',3,3],['pigment',4,6]])g.setAttribute(id,new T.InterleavedBufferAttribute(buffer,n,i));
      const sheer=name==='sheer';
      const m=new T.ShaderMaterial({
        uniforms:{awake,time},transparent:sheer,depthWrite:!sheer,side:T.DoubleSide,
        vertexShader:`
          attribute vec4 pigment; varying vec4 paint; varying vec3 v,n;
          void main(){
            paint=pigment; n=mat3(modelMatrix)*normal;
            v=(modelMatrix*vec4(position,1.)).xyz;
            gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
          }`,
        fragmentShader:`
          varying vec4 paint; varying vec3 v,n; uniform float awake,time;
          float lamp(vec3 l,float k){return (.2+max(0.,dot(n,normalize(l))))/(1.+k*dot(l,l));}
          void main(){
            vec3 b=vec3(0.,2.16,-.07)-v, w=vec3(0.,1.62,-2.83)-v, t=vec3(1.23,.99,.81)-v;
            vec3 sun=vec3(1.19,.783,.392), blue=vec3(.32,.68,1.3);
            vec3 col=vec3(.38,.39,.57)+n.y*.094+sun*lamp(b,.38)*(1.-awake*.5)+blue*lamp(w,.28);
            col+=sun*lamp(t,7.)*(.46+awake*(1.55+.28*sin(time*4.)));
            col+=blue*lamp(vec3(1.05,1.8,-.96)-v,5.)*awake;
            col*=.66+.34*smoothstep(-.1,.48,v.y);
            col=paint.rgb*mix(col,vec3(1.14),step(.99,paint.a));
            if(paint.a<0.){
              vec3 r=reflect(normalize(v-cameraPosition),n);
              col+=.23*sun*pow(max(0.,dot(r,normalize(b))),15.)+.29*blue*pow(max(0.,dot(r,normalize(w))),9.);
              col+=.1*blue*step(2.5,-paint.a);
            }
            gl_FragColor=vec4(col,${sheer?'clamp(paint.a,.15,.68)':'1.'});
          }`
      });
      const mesh=new T.Mesh(g,m);scene.add(mesh);pieces[name]=mesh;
      if(name.startsWith('@')){
        const pivot=group(scene,1.416,.9,.434);
        pivot.attach(mesh);pieces.rabbit=pivot;
      }
    }
    for(const k of ['bed','shelf','desk','cabinet','chair','wardrobe','bag','kitchen']){
      const [x,,z,w,,d]=RoomPlan.layout[k];shadow(scene,x,.009,z,w*1.52,d*1.45);
    }
    const sparks=motes(scene,140,4,2.55,0xffcf82,.026);
    const glint=halo(scene,1.2,1.865,-.93,.7,0x68eaff), bulb=halo(scene,0,2.15,0,1.3);
    const lamp=halo(scene,1.34,.83,.827,.4), door=halo(scene,.47,1.27,2.60,2.8,0x72bcff);
    // The postmark on the real envelope is legible even with the interface hidden.
    const letter=group(scene,1.31,.91,.89),flap=group(letter,0,.071,.005);
    box(letter,lit(0xf5c583),0,0,0,.264,.144,.009);
    const paper=texture(528,288,(c,w,h)=>{
      c.fillStyle='#ffedc5';c.fillRect(0,0,w,h);
      c.fillStyle='#604028';c.font='italic bold 59px Georgia';c.textAlign='center';c.fillText('Веронике',w/2,179);
      c.lineWidth=3;c.strokeStyle='#b46939';c.strokeRect(9,9,w-18,h-18);c.strokeRect(16,16,w-32,h-32);
      c.strokeStyle='#a92f2e';c.beginPath();c.arc(451,71,40,0,2*Math.PI);c.stroke();c.fillStyle=c.strokeStyle;c.font='bold 34px Georgia';c.fillText('IX',451,82);
    });
    plane(letter,litMap(paper),0,0,.0055,.263,.143);
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([-.132,0,.002,0,-.087,.002,.132,0,.002],3));
    flap.add(new T.Mesh(geo,new T.MeshBasicMaterial({color:0xe9b870,side:T.DoubleSide})));
    orb(flap,lit(0xb72d2b),0,-.078,.005,.021,.021,.008);
    const aura=halo(letter,0,0,-.01,.71,0xffbd55,.59);
    let arrive=0;
    return {scene,update(t,dt,s){
      if(s.stage<7)arrive=0;
      else arrive=Math.min(1,arrive+dt*.385);
      letter.visible=arrive>0;
      if(letter.visible){
        const p=View.ease(arrive);
        letter.position.set(1.31-.53*p,.91+.295*p+.012*Math.sin(2*t)+.21*Math.sin(p*Math.PI),.89-.04*p);
        letter.rotation.set(-.05,p*2*Math.PI-Math.PI/2,.055*Math.sin(t*1.52));
        letter.scale.setScalar(.23+p*.77);
        flap.rotation.x=-2.9*View.ease(Math.max(0,arrive*4-3));
        aura.material.opacity=.35+.33*Math.sin(arrive*Math.PI);
      }
      time.value=t;
      awake.value=T.MathUtils.damp(awake.value,s.stage>0?1:0,3,dt);
      const pulse=.5+.3*Math.sin(t*3);
      bulb.material.opacity=.22+awake.value*.1;
      glint.material.opacity=s.stage===1?pulse:.1;
      door.material.opacity=s.stage===2?pulse:0;
      lamp.material.opacity=s.stage===0?pulse:awake.value*.82;
      const travel=awake.value*.042*(1+Math.sin(t*2.7));
      pieces.train.position.z=-travel;lamp.position.z=.827-travel;
      if(pieces.rabbit)pieces.rabbit.rotation.z=.055*Math.sin(t*2.7)*awake.value;
      sparks(t,dt,.045);
    }};
  };
})();
