/* The Ninth. Axles are on the X axis, the lit end faces +Z. All units in metres. */
(() => {
  'use strict';
  window.makeTram = function makeTram() {
    const T = THREE, PI = Math.PI, half = PI / 2, turn = 2 * PI;
    const root = new T.Group();
    root.name = 'Девятый';

    // Collect indexed primitive streams directly into a few material batches.
    // The local frame lets the bow, stern and both sides share the same joinery.
    const batches = new Map(), frame = new T.Matrix4(), matrix = new T.Matrix4();
    const boxGeo = new T.BoxGeometry(), orb = new T.SphereGeometry(1, 10, 7);
    const cylinders = new Map(), col = new T.Color(), pos = new T.Vector3(), normal = new T.Vector3();
    const nm = new T.Matrix3(), rot = new T.Quaternion(), scale = new T.Vector3();
    const up = new T.Vector3(0, 1, 0), direction = new T.Vector3();
    function origin(x=0,z=0,angle=0) {
      frame.makeRotationY(angle).setPosition(x,0,z);
    }
    function add(geo, color, x,y,z, w,h,d, q=null, batch='paint') {
      if (!batches.has(batch)) batches.set(batch,{p:[], n:[], c:[], i:[], uv:[]});
      const b = batches.get(batch), start = b.p.length / 3;
      matrix.compose(pos.set(x,y,z),q || rot.identity(),scale.set(w,h,d)).premultiply(frame);
      nm.getNormalMatrix(matrix);
      col.setHex(color);
      const a = geo.attributes;
      for (let i=0;i<a.position.count;i++) {
        pos.fromBufferAttribute(a.position,i).applyMatrix4(matrix);
        normal.fromBufferAttribute(a.normal,i).applyNormalMatrix(nm);
        b.p.push(pos.x,pos.y,pos.z);
        b.n.push(normal.x,normal.y,normal.z);
        const shade = batch === 'glass' ? .64 + .36 * a.uv.getY(i) : 1;
        b.c.push(col.r*shade,col.g*shade,col.b*shade);
        if(batch==='sign') b.uv.push(a.uv.getX(i),a.uv.getY(i));
      }
      const idx = geo.index;
      for (let i=0;i<(idx ? idx.count : a.position.count);i++) b.i.push(start+(idx ? idx.getX(i) : i));
    }
    function flush(key, material, parent=root) {
      const b = batches.get(key), geo = new T.BufferGeometry();
      geo.setIndex(b.i);
      for(const [name,arr,size] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]]) {
        if(arr.length) geo.setAttribute(name,new T.Float32BufferAttribute(arr,size));
      }
      batches.delete(key);
      const mesh = new T.Mesh(geo,material);
      mesh.name = 'tram.' + key;
      parent.add(mesh);
      return mesh;
    }
    const box = (c,x,y,z,w,h,d,b) => add(boxGeo,c,x,y,z,w,h,d,null,b);
    const oval = (c,x,y,z,w,h,d,b) => add(orb,c,x,y,z,w,h,d,null,b);
    const tilt = (a,b,c) => rot.setFromEuler(new T.Euler(a,b,c));
    function rod(c,x,y,z,X,Y,Z,r,n=8,b) {
      direction.set(X-x,Y-y,Z-z);
      const h=direction.length();
      if (!cylinders.has(n)) cylinders.set(n,new T.CylinderGeometry(1,1,1,n));
      add(cylinders.get(n),c,(x+X)/2,(y+Y)/2,(z+Z)/2,r,h,r,
        rot.setFromUnitVectors(up,direction.normalize()),b);
    }
    function disk(c,x,y,z,r,d,b) { rod(c,x,y,z-d/2,x,y,z+d/2,r,r<.023?8:r<.1?14:24,b); }
    function ring(c,x,y,z,r,t) {
      add(new T.TorusGeometry(r,t,6,24),c,x,y,z,1,1,1);
    }
    function plate(c,x,y,z,w,h,d,r) {
      const s = new T.Shape(), a = w/2-r, b = h/2-r;
      s.moveTo(-a,-h/2).lineTo(a,-h/2).absarc(a,-b,r,-half,0)
        .lineTo(w/2,b).absarc(a,b,r,0,half).lineTo(-a,h/2).absarc(-a,b,r,half,PI)
        .lineTo(-w/2,-b).absarc(-a,-b,r,PI,PI+half);
      add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:3}),c,x,y,z-d/2,1,1,1);
    }
    // A clipped octagon gives each of the four diagonal coach windows a real sill.
    function deck(c,y,h,w,z,cut) {
      const shape = new T.Shape();
      shape.moveTo(w-cut,z).lineTo(-w+cut,z).lineTo(-w,z-cut).lineTo(-w,-z+cut)
        .lineTo(-w+cut,-z).lineTo(w-cut,-z).lineTo(w,-z+cut).lineTo(w,z-cut).closePath();
      add(new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}),c,0,y-h/2,0,1,1,1,tilt(-half,0,0));
    }
    const iron = 0x233145, black=0x131b29, slate=0x415671, copper=0xbf6739, brass=0xeaa24b;
    const gold=0xffd489, dark=0x592326, red=0xbf2533, cherry=0x921429, cream=0xffdaa1;
    const wood=0x904522, honey=0xe59546, seat=0x29716d, white=0xffffff;
    const sides=[-1,1];
    const paint = new T.MeshPhongMaterial({vertexColors:true,shininess:30,specular:0x43332a});
    // Wheels, crank pins and webbing share one geometry for each rotating axle.
    const wheelR = .293, axles = [];
    rod(black,-.82,0,0,.82,0,0,.078,10);
    for(const s of sides) {
      origin(s*.72,0,s*half);
      disk(iron,0,0,0,wheelR,.102);
      disk(black,0,0,.055,.25,.015);
      ring(slate,0,0,.056,.266,.018);
      ring(copper,0,0,.068,.216,.009);
      for(let j=0;j<8;j++) {
        const a = turn*j/8;
        rod(slate,0,0,.066,.235*Math.cos(a),.235*Math.sin(a),.066,.018,6);
      }
      disk(copper,0,0,.081,.086,.07);
      disk(brass,0,0,.127,.046,.026);
      disk(brass,0,.145,.084,.026,.045);
    }
    origin();
    const wheel = flush('paint',paint);
    for(const s of sides) {
      const axle = s<0 ? wheel : wheel.clone();
      axle.position.set(0,wheelR,s*1.41);
      axle.name='tram.axle';
      if(s>0) root.add(axle);
      axles.push(axle);
    }

    // Frame rails, sprung truck and vestibule steps.
    box(black,0,.388,0,1.19,.25,4.35);
    for(const s of sides) {
      box(iron,s*.59,.42,0,.113,.156,4.42);
      box(black,s*.72,.35,0,.28,.32,1.48);
      for(let k=0;k<4;k++) box(slate,s*.875,.24+k*.067,0,.03,.021,1.34);
      for(const t of sides) {
        for(let j=0;j<3;j++) box(j===0 ? black:iron,s*.89,.46+j*.032,t*1.41,.054,.03,.88-j*.132);
        box(copper,s*.89,.501,t*1.41,.062,.12,.072);
      }
    }
    deck(iron,.565,.12,1,2.38,.35);
    deck(copper,.636,.03,.976,2.371,.35);
    deck(wood,.669,.037,.938,2.334,.35);
    deck(cherry,2.54,.14,.97,2.37,.35);
    deck(brass,2.62,.028,.991,2.399,.366);
    deck(black,2.684,.106,1.036,2.43,.393);

    // Gilt route boards printed on dark enamel.
    function texture(w,h,draw) {
      const c=document.createElement('canvas');
      c.width=w;c.height=h;
      const ctx=c.getContext('2d');
      draw(ctx,w,h);
      const map=new T.CanvasTexture(c);
      map.colorSpace=T.SRGBColorSpace;
      return map;
    }
    const lettering = texture(512,128,(ctx,w,h)=>{
      ctx.fillStyle='#241a20';
      ctx.fillRect(0,0,w,h);
      ctx.font='bold 99px Georgia, serif';
      ctx.fillStyle='#ffe2a2';
      ctx.textAlign='center';
      ctx.shadowColor='#fb7e29';
      ctx.shadowBlur=14;
      ctx.fillText('Девятый',w/2,94,w-60);
      ctx.shadowBlur=0;
      for(const x of [17,w-17]) {
        ctx.fillStyle='#ffc56d';
        ctx.beginPath();ctx.arc(x,h/2,5,0,turn);ctx.fill();
      }
    });
    const pane = new T.PlaneGeometry();
    function board(x,y,z,w) {
      plate(black,x,y,z,w+.112,w/4+.105,.107,.068);
      plate(brass,x,y,z+.055,w+.078,w/4+.067,.032,.048);
      plate(dark,x,y,z+.071,w+.037,w/4+.035,.021,.027);
      add(pane,white,x,y,z+.083,w,w/4,1,null,'sign');
    }
    function windowPane(x,w,y=1.41,h=1.043) {
      const mid = y+h/2;
      add(pane,0xffac54,x,mid,0,w,h,1,null,'glass');
      for(const s of sides) {
        const u=x+s*(w/2-.022);
        box(wood,u,mid,0,.045,h,.091);
        box(honey,u,mid,.052,.017,h,.017);
        box(wood,x,mid+s*(h/2-.019),0,w,.04,.096);
        // Mitred brass corners and the narrow opening vent.
        rod(brass,u,y+h-.115,.045,u-s*.096,y+h-.024,.045,.02,6);
      }
      box(copper,x,y+h-.239,.029,w,.027,.039);
      box(gold,x,y+h-.229,.051,w,.007,.008);
      box(brass,x,y,.025,w,.036,.103);
    }
    function panel(x,w,shade) {
      box(dark,x,1.03,0,w,.756,.072);
      plate(shade,x,1.03,.04,w-.035,.712,.032,.041);
      for(const s of sides) {
        box(brass,x,1.03+s*.321,.058,w-.152,.011,.008);
        box(copper,x+s*(w/2-.077),1.03,.058,.013,.644,.008);
        for(const t of sides) {
          const u=x+s*(w/2-.076),v=1.03+t*.32;
          add(boxGeo,brass,u,v,.063,.057,.057,.01,tilt(0,0,PI/4));
          disk(gold,u,v,.071,.012,.013);
        }
      }
      box(brass,x,1.391,.014,w,.042,.122);
    }
    for(const s of sides) {
      origin(0,2.32*s,s>0 ? 0:PI);
      panel(0,1.246,red);
      windowPane(-.438,.371); windowPane(0,.506); windowPane(.438,.371);
      for(const f of sides) {
        box(brass,.614*f,1.56,.036,.054,1.82,.047);
        for(let j=0;j<5;j++) disk(brass,.595*f,.755+j*.132,.07,.015,.025);
        // Gilt feathers on either side of the light.
        for(let j=0;j<3;j++) {
          const len=.21-j*.046;
          rod(gold,.251*f,1.073-j*.046,.068,(.251+len)*f,1.108-j*.046,.068,.009,6);
        }
      }
      box(red,0,2.464,.018,1.243,.053,.106);
      board(0,2.596,.102,1.035);
      disk(black,0,1.021,.096,.243,.095);
      disk(copper,0,1.021,.153,.215,.067);
      disk(brass,0,1.021,.193,.196,.035);
      ring(gold,0,1.021,.215,.176,.022);
      oval(s>0 ? 0xffefae:0xff4332,0,1.021,.211,.164,.164,.073,s>0?'headlamp':'lit');
      disk(brass,0,1.326,.083,.045,.042);
      disk(iron,0,1.326,.112,.026,.012);
      rod(black,0,.376,-.185,0,.376,.213,.063);
      box(iron,0,.376,.22,.33,.111,.092);
      ring(copper,0,.36,.265,.068,.017);
      for(const f of sides) {
        const a = (s>0 ? 0:PI)+PI/4*f;
        origin(.787*s*f,2.157*s,a);
        panel(0,.466,cherry); windowPane(0,.46);
        box(red,0,2.46,.01,.46,.046,.1);
      }
      origin(.95*s,0,half*s);
      // One recessed two-leaf door at the leading end on each side.
      const door=-1.569*s;
      for(const t of sides) {
        const x=door+t*.203;
        box(wood,x,1.023,-.053,.397,.757,.069);
        box(dark,x,1.023,-.012,.309,.59,.034);
        box(cherry,x,1.023,.008,.26,.54,.026);
        windowPane(x,.406);
        rod(gold,door+t*.062,.99,.052,door+t*.062,1.304,.052,.016);
        for(const y of [.99,1.304]) rod(brass,door+t*.062,y,.052,door+t*.062,y,-.021,.021);
        rod(brass,door+t*.401,.661,.086,door+t*.401,1.706,.086,.018);
        for(const y of [.661,1.706]) rod(brass,door+t*.401,y,.086,door+t*.401,y,0,.019);
      }
      box(black,door,.45,.012,.82,.22,.071);
      box(iron,door,.349,.017,.895,.047,.216);
      box(gold,door,.358,.117,.895,.019,.016);
      box(iron,door,.519,.043,.86,.036,.145);
      for(let j=0;j<5;j++) {
        const x=s*(-.848+.626*j);
        windowPane(x,.626);
        panel(x,.626,j%2 ? cherry:red);
      }
      // Central mail seal with a raised envelope.
      const x=.404*s;
      disk(dark,x,1.03,.067,.201,.026);
      disk(brass,x,1.03,.087,.184,.023);
      disk(iron,x,1.03,.101,.161,.015);
      box(cream,x,1.03,.114,.231,.15,.012);
      for(const t of sides) rod(copper,x+t*.113,1.103,.119,x,1.017,.119,.006,6);
      box(red,0,2.454,.008,3.951,.079,.102);
      board(x,2.531,.042,.743);
    }
    origin();
    // Passenger compartment. The facing seats leave a clear sightline through the cabin.
    for(const s of sides) {
      box(dark,.646*s,.87,-.387,.46,.39,2.284);
      box(seat,.646*s,1.076,-.387,.466,.103,2.36);
      box(seat,.843*s,1.284,-.387,.082,.438,2.36);
      rod(brass,s*.79,1.509,-1.56,s*.79,1.509,.797,.024);
      rod(brass,s*.69,.687,1.13,s*.69,2.472,1.13,.027);
      rod(brass,s*.59,2.26,-1.82,s*.59,2.26,1.92,.023);
      for(const z of [-1.76,.41,1.41]) rod(brass,s*.59,2.26,z,s*.59,2.477,z,.017);
      for(let j=0;j<6;j++) {
        const z=1.583-j*.571;
        rod(dark,s*.59,2.27,z,s*.59,2.113,z,.014);
        add(new T.TorusGeometry(.057,.012,5,12),brass,s*.59,2.079,z,1,1,1,tilt(0,half,0));
      }
    }
    for(let i=0;i<5;i++) {
      const x=(i%2 ? -.6:.6), z=-1.173+i*.398, h=.247+(i%3)*.131;
      box(i%2 ? honey:copper,x,1.13+h/2,z,.33,h,.422);
      box(cream,x,1.13+h/2,z,.029,h+.01,.426);
      box(cream,x,1.13+h/2,z,.334,h+.01,.027);
    }
    box(wood,0,2.459,0,1.58,.05,4.27);
    for(const z of [-1.67,-.59,.48,1.61]) {
      rod(copper,0,2.46,z,0,2.362,z,.067);
      oval(honey,0,2.374,z,.292,.065,.292);
      oval(0xffe6a8,0,2.333,z,.184,.073,.184,'lit');
    }
    // A brass driving stand, control lever and an owl postmaster in a peaked cap.
    box(wood,0,1.253,2.083,.836,.346,.32);
    box(copper,0,1.439,2.083,.931,.042,.349);
    rod(brass,.188,1.45,2.14,.309,1.712,1.988,.022);
    oval(red,.309,1.712,1.988,.047,.049,.048);
    rod(iron,-.213,1.454,2.076,-.213,1.581,2.076,.125);
    disk(brass,-.213,1.565,2.176,.063,.071);
    oval(iron,0,1.431,1.782,.216,.3,.172);
    oval(red,0,1.613,1.8,.204,.062,.168);
    for(const s of sides) {
      add(orb,iron,s*.223,1.543,1.871,.075,.173,.082,tilt(.683,0,-s*.43));
    }
    oval(copper,0,.191,0,.211,.183,.16,'owl');
    for(const s of sides) {
      oval(cream,s*.087,.181,.121,.104,.107,.041,'owl');
      disk(brass,s*.084,.195,.156,.058,.019,'owl');
      disk(black,s*.084,.195,.168,.044,.014,'owl');
      disk(white,s*.084-.011,.212,.177,.012,.008,'owl');
    }
    oval(brass,0,.132,.174,.036,.059,.046,'owl');
    oval(iron,0,.365,.001,.238,.078,.199,'owl');
    oval(black,0,.322,.11,.198,.019,.144,'owl');
    disk(gold,0,.361,.2,.041,.019,'owl');
    const owl=flush('owl',paint);
    owl.position.set(0,1.619,1.8);
    // Riveted barrel roof and slatted clerestory.
    const arch = new T.Shape();
    arch.moveTo(-.96,2.732).quadraticCurveTo(0,3.051,.96,2.732).closePath();
    add(new T.ExtrudeGeometry(arch,{depth:4.114,curveSegments:12,bevelEnabled:false}),
      iron,0,0,-2.057,1,1,1);
    for(const s of sides) {
      oval(iron,0,2.707,s*1.98,.96,.143,.423);
      rod(slate,s*.968,2.748,-2.03,s*.968,2.748,2.03,.026);
      box(black,.396*s,2.943,-.336,.08,.154,2.547);
      for(let j=0;j<13;j++) box(copper,.441*s,2.941,-1.532+j*.198,.018,.104,.121);
      rod(brass,s*.477,3.022,-1.66,s*.477,3.022,.991,.023);
    }
    box(iron,0,3.014,-.34,.953,.066,2.66);
    for(let j=0;j<9;j++) box(slate,0,3.054,-1.608+j*.317,.959,.019,.03);
    for(const [y,h,r,c] of [[2.894,.13,.256,black],[2.975,.047,.219,copper],
      [3.062,.172,.143,iron],[3.139,.038,.171,brass],[3.184,.086,.2,iron],
      [3.234,.033,.212,copper],[3.253,.011,.158,black]]) {
      rod(c,0,y-h/2,1.564,0,y+h/2,1.564,r,20);
    }
    const body = flush('paint',paint);
    body.castShadow=true;
    body.receiveShadow=true;
    const unlit = options=>new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,...options});
    flush('sign',unlit({map:lettering}));
    flush('lit',unlit());
    const lamp = flush('headlamp',unlit());
    const glass = flush('glass',unlit({transparent:true,opacity:.32,depthWrite:false}));
    // Glow and steam are generated once. No fullscreen bloom or per-vehicle lights.
    const haloTex = texture(128,128,(ctx,w,h)=>{
      const g = ctx.createRadialGradient(64,64,0,64,64,64);
      for(const [r,a] of [[0,1],[.21,.56],[.43,.2],[.71,.053],[1,0]]) g.addColorStop(r,'rgba(255,255,255,'+a+')');
      ctx.fillStyle=g;
      ctx.fillRect(0,0,w,h);
    });
    function sprite(x,y,z,size,color,opacity,map=haloTex) {
      const mat = new T.SpriteMaterial({map,color,transparent:true,opacity,depthWrite:false,
        blending:map===haloTex ? T.AdditiveBlending:T.NormalBlending,toneMapped:false});
      const obj=new T.Sprite(mat);
      obj.position.set(x,y,z);
      obj.scale.set(size,size,1);
      obj.renderOrder=2;
      root.add(obj);
      return obj;
    }
    const head=sprite(0,1.021,2.632,1.74,0xff9638,.87);
    sprite(0,1.021,-2.632,.91,0xf93612,.54);
    for(const z of [-1.193,.189,1.578]) sprite(0,2.234,z,2.396,0xff973d,.55);
    const pool=new T.Mesh(new T.PlaneGeometry(3.244,5.36),
      new T.MeshBasicMaterial({map:haloTex,transparent:true,blending:T.AdditiveBlending,
        depthWrite:false,toneMapped:false,color:0xffae51,opacity:.48}));
    pool.position.set(0,.026,4.321);pool.rotation.x=-half;
    root.add(pool);
    // Rear shell of a softly fading shaft in local coordinates.
    const coneGeo=new T.CylinderGeometry(.166,1.114,3.83,20,1,true);
    const beamTex=texture(8,128,(ctx,w,h)=>{
      const g=ctx.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'rgba(255,238,172,.21)');
      g.addColorStop(.33,'rgba(255,197,101,.065)');
      g.addColorStop(1,'rgba(255,152,85,0)');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    });
    const beam=new T.Mesh(coneGeo,new T.MeshBasicMaterial({map:beamTex,transparent:true,
      blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,side:T.BackSide}));
    beam.rotation.x=-half+.151;
    beam.position.set(0,.735,4.433);
    root.add(beam);
    const steamTex=texture(128,128,(ctx)=>{
      for(let j=0;j<22;j++) {
        const x=64+Math.sin(j*2.39)*(j+7),y=64+Math.cos(j*2.39)*(j+7);
        const g=ctx.createRadialGradient(x,y,0,x,y,32);
        g.addColorStop(0,'rgba(255,255,255,.21)');g.addColorStop(1,'rgba(255,255,255,0)');
        ctx.fillStyle=g;ctx.fillRect(x-32,y-32,64,64);
      }
    });
    const puffs=Array.from({length:7},()=>sprite(0,3.263,1.564,.1,0xc0d4ef,0,steamTex));
    function update(t,distance,power) {
      for(const axle of axles) axle.rotation.x=(distance/wheelR)%turn;
      const glance=Math.sin(t*.92);
      owl.rotation.y=(power?.115:.69)*glance**5;
      owl.rotation.z=.093*Math.cos(t*1.84);
      owl.rotation.x=.047*Math.sin(t*2.35);
      head.visible=beam.visible=pool.visible=!!power;
      lamp.material.color.setHex(power ? 0xfffcf2:0x815d39);
      head.material.opacity=.897+.043*Math.sin(t*7);
      glass.material.opacity=.329+.01*Math.sin(t*3);
      for(let j=0;j<puffs.length;j++) {
        const p=puffs[j], a=(t*.439+j/puffs.length)%1;
        const size=.201+a*1.12;
        p.position.set(.13*Math.sin(t*1.79+j)*a,3.236+1.67*a,1.564-a*a*(power?2.36:1.04));
        p.scale.set(size,size*1.19,1);
        p.material.opacity=Math.min(1,a*9)*(1-a)*(power?.55:.31);
        p.material.rotation=j+.4*t;
      }
    }
    update(0,0,false);
    return {root,update};
  };
})();
