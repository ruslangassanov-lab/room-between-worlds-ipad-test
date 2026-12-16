/* Residents of Copper Quay. One indexed, vertex-coloured mesh per moving part.
   +Z is the front. Positions in metres, angles in radians, time in seconds. */
(() => {
  'use strict';
  const T = THREE, { PI, sin, cos, abs, atan2, acos, hypot } = Math;
  const brass=0xeaa44e, glint=0xffe6a4, linen=0xffecd0, ink=0x251a2a,
        leather=0x73352b, sole=0x34222a, iron=0x313145;
  const cloth = new T.MeshLambertMaterial({vertexColors:true});
  const light = new T.MeshBasicMaterial({color:0xffe99d});
  const people = {
    mint: {skin:0xffb086, blush:0xe37a62, hair:0x9a3719, curl:0xd25923,
           coat:0x217764, trim:0x143f42, iris:0x35876c, scarf:0xd45d35, scale:1},
    rope: {skin:0xc57750, blush:0xb3503c, hair:0x4a2624, curl:0x753e2d,
           coat:0x284568, trim:0x182338, iris:0x478590, scarf:0xc84a31, scale:1.04},
    wick: {skin:0xf0b283, blush:0xc8705c, hair:0xc6b399, curl:0xe4d2b6,
           coat:0x50315e, trim:0x2d233e, iris:0x8b642e, scarf:0xe8a63e, scale:.99},
    post: {skin:0x9a513c, blush:0x85352e, hair:0x2a1721, curl:0x4e2730,
           coat:0x334f79, trim:0x1e2d4d, iris:0xc07d3c, scarf:0xd94435, scale:1.01}
  };
  const oval = new T.SphereGeometry(1,12,8), bead = new T.SphereGeometry(1,7,5);
  const box = new T.BoxGeometry(1,1,1);
  const pos = new T.Vector3(), rot = new T.Quaternion(), scale = new T.Vector3();
  const euler = new T.Euler(), matrix = new T.Matrix4(), norm = new T.Matrix3();
  const p = new T.Vector3(), n = new T.Vector3(), color = new T.Color();

  // Local builder. A part can have its own pivot without keeping hundreds of
  // separate meshes for seams, locks of hair, and other small details.
  function part(parent, x=0, y=0, z=0) {
    const xyz=[], normals=[], colors=[], idx=[];
    function add(g,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
      const offset=xyz.length/3, a=g.attributes;
      rot.setFromEuler(euler.set(rx,ry,rz));
      matrix.compose(pos.set(x,y,z),rot,scale.set(w,h,d));
      norm.getNormalMatrix(matrix);
      color.set(c);
      for(let i=0;i<a.position.count;i++){
        p.fromBufferAttribute(a.position,i).applyMatrix4(matrix);
        n.fromBufferAttribute(a.normal,i).applyNormalMatrix(norm);
        xyz.push(p.x,p.y,p.z);
        normals.push(n.x,n.y,n.z);
        // Slight occlusion on downward-facing surfaces of every folded shape.
        const shade=.91+.09*n.y;
        colors.push(color.r*shade,color.g*shade,color.b*shade);
      }
      for(const i of g.index.array) idx.push(i+offset);
    }
    function ball(c,x,y,z,w,h=w,d=w,...r){
      add(Math.max(w,h,d)>.035?oval:bead,c,x,y,z,w,h,d,...r);
    }
    function block(c,...args){add(box,c,...args);}
    function ring(c,x,y,z,r,thickness,rx=0,ry=0,rz=0){
      add(new T.TorusGeometry(r,thickness,5,16),c,x,y,z,1,1,1,rx,ry,rz);
    }
    function thread(c,width,...points){
      const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
      add(new T.TubeGeometry(path,Math.max(4,points.length*2),width,5,false),c,0,0,0);
    }
    // Turn a stack of elliptical sections into a tailored shape. Sections:
    // height, x radius, z radius, optional front offset, optional side offset.
    function form(c,rows,sides=16){
      const v=[], indices=[];
      for(let i=0;i<rows.length;i++){
        const [h,w,d=w,front=0,side=0]=rows[i];
        for(let j=0;j<sides;j++){
          const a=j*2*PI/sides;
          v.push(side+sin(a)*w,h,front+cos(a)*d);
          if(!i) continue;
          const k=(i-1)*sides+j,l=(i-1)*sides+(j+1)%sides;
          indices.push(k,l,k+sides,l,l+sides,k+sides);
        }
      }
      const top=(rows.length-1)*sides;
      for(let j=1;j<sides-1;j++) indices.push(0,j+1,j,top,top+j,top+j+1);
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(v,3));
      g.setIndex(indices); g.computeVertexNormals();
      add(g,c,0,0,0);
    }
    const root=new T.Group();
    root.position.set(x,y,z); parent.add(root);
    function finish(){
      const g=new T.BufferGeometry();
      g.setIndex(idx);
      for(const [name,data] of [['position',xyz],['normal',normals],['color',colors]])
        g.setAttribute(name,new T.Float32BufferAttribute(data,3));
      const mesh=new T.Mesh(g,cloth);
      mesh.castShadow=mesh.receiveShadow=true;
      root.add(mesh);
      return root;
    }
    return {root,ball,block,ring,thread,form,finish};
  }

  window.makeResident = function makeResident(id){
    const pal=people[id];
    if(!pal) throw new RangeError('Unknown resident '+id);
    const {skin,blush,hair,curl,coat,trim,iris,scarf}=pal;
    const mint=id==='mint', rope=id==='rope', wick=id==='wick', post=id==='post';
    const root=new T.Group(), body=new T.Group();
    root.name=id; root.scale.setScalar(pal.scale); root.add(body);
    const sides=[-1,1];
    const width=rope ? .212:wick ? .156:.176;
    const phase=mint?0:rope?1.83:wick?4.12:5.34;
    const torso=part(body);
    {
      const {form,ball,block,thread}=torso;
      const waist=rope ? .218:mint ? .129:.158;
      const hem=mint ? .248:wick ? .209:width+.014;
      form(coat,[[mint?-.184:wick?-.125:-.053,hem,hem*.77],
        [.018,width+.012,.145],[.20,waist,waist*.79],[.353,width,.145],
        [.45,width+.01,.122],[.49,.117,.093],[.50,.08,.08]]);
      if(!mint) form(trim,[[.09,waist+.037,.168],[.134,waist+.033,.168]]);
      if(!mint) block(brass,0,.112,.17,.066,.048,.012);
      if(!mint) block(leather,0,.112,.178,.044,.026,.008);
      form(skin,[[.46,.076],[.59,.082]]);
      if(mint){
        // Tied apron, gathered bib, stitched pocket, two tails at the back.
        form(linen,[[-.128,.171,.061,.14],[.02,.16,.058,.118],
          [.14,.132,.034,.121],[.20,.098,.028,.106],[.38,.087,.028,.123]]);
        ball(0xd7b286,0,.009,.179,.09,.056,.014);
        thread(0x9e6643,.006,[-.082,.031,.184],[0,.015,.195],[.082,.031,.184]);
        for(const s of sides){
          thread(linen,.015,[s*.077,.378,.132],[s*.121,.482,.065],[s*.117,.479,-.062],[s*.10,.168,-.108]);
          ball(linen,s*.049,.14,-.121,.064,.03,.021,0,0,s*.48);
          block(linen,s*.036,.046,-.158,.032,.17,.011,.44,0,s*.34);
        }
      } else {
        for(const s of sides){
          ball(rope?0x44597b:trim,s*.068,.361,.124,.05,.128,.021,0,0,-s*.44);
          for(let i=0;i<4;i++) ball(brass,s*.055,.172+i*.061,rope ? .175:.144,.013,.013,.009);
        }
        if(rope){
          for(let i=0;i<4;i++) block(i%2?coat:linen,0,.33+.028*i,.151,.093,.028,.011);
        }
      }
      const neck=mint?linen:scarf;
      form(neck,[[.432,.139,.11],[.45,.159,.131],[.506,.154,.118],[.532,.102,.093]]);
      ball(scarf,-.062,.45,.121,.043,.039,.037);
      thread(scarf,.029,[-.074,.44,.126],[-.103,.391,.145],[-.12,.282,.121]);
      if(post){
        // Shoulder strap crossing to a saddle bag with working flap.
        thread(leather,.024,[.14,.453,-.07],[.14,.499,.039],[.079,.407,.144],
               [-.01,.285,.158],[-.117,.151,.137],[-.204,.108,.065]);
        block(leather,-.19,.079,.047,.165,.188,.181,0,-.17,.085);
        block(0xb76036,-.17,.12,.143,.165,.089,.024,0,-.17,.085);
        ball(brass,-.176,.10,.161,.018,.018,.012);
      }
      if(wick){
        thread(brass,.004,[-.054,.293,.156],[-.128,.221,.10],[-.16,.299,.043]);
        ball(brass,-.054,.281,.16,.032,.032,.008);
        block(glint,-.054,.284,.168,.006,.034,.005,0,0,-.53);
      }
      torso.finish();
    }

    const head=part(torso.root,0,.755,.007);
    const eyes=part(head.root,0,.011,0), mouth=part(head.root,0,-.087,.17);
    {
      const {form,ball,ring,thread,block}=head;
      // Rounded cranium with a cheek ledge narrowing into the chin.
      form(skin,[[-.187,.063,.071,.036],[-.167,.106,.102,.032],
        [-.115,.151,.142,.019],[-.065,.178,.166,.012],[.004,.184,.174],
        [.094,.18,.17],[.148,.163,.155],[.198,.116,.10],[.214,.062,.055]],24);
      ball(hair,0,.048,-.061,.205,.207,.158);
      ball(hair,0,.144,-.003,.197,.10,.178);
      for(const s of sides){
        ball(skin,s*.177,-.022,0,.04,.055,.034);
        ball(blush,s*.195,-.023,.022,.019,.032,.015);
        if(mint||s===-1&&rope) ring(brass,s*.201,-.072,.022,.023,.005);
        ball(blush,s*.113,-.043,.136,.047,.019,.007,0,s*.628,0);
        if(mint||post) for(let j=0;j<3;j++)
          ball(0x9b472e,s*(.092+.015*j),-.035-.012*(j%2),.158-.011*j,.0042);
        // Eyeball, iris, pupil, two small highlights and upper eyelid.
        eyes.ball(0xfff2d5,s*.076,0,.158,.046,.048,.027,0,s*.38);
        eyes.ball(iris,s*.069,-.001,.18,.029,.036,.012,0,s*.30);
        eyes.ball(ink,s*.067,.002,.188,.020,.027,.008);
        eyes.ball(0xfff7db,s*.067-.008,.014,.196,.0076);
        eyes.ball(glint,s*.067+.009,-.008,.196,.0035);
        eyes.thread(ink,.005,[s*.034,.026,.172],[s*.075,.048,.164],[s*.112,.029,.144],
                    [s*(mint ? .138:.119),.021,.131]);
        thread(hair,rope ? .013:.009,[s*.031,.077,.171],
          [s*.068,.093+(post ? .008*s:0),.166],[s*.119,.074,.134]);
        if(wick){
          ring(0xc78244,s*.078,.009,.207,.063,.0055,0,s*.22);
          thread(brass,.004,[s*.14,.009,.192],[s*.177,.019,.132],[s*.19,.01,.018]);
        }
      }
      if(wick) block(brass,0,.019,.22,.036,.007,.008);
      ball(skin,0,-.011,.169,.028,.049,.022);
      ball(blush,0,-.033,.195,rope ? .05:.031,rope ? .037:.021,.027);
      for(const s of sides) ball(0x983f31,s*.016,-.043,.21,.006,.003,.006);
      mouth.ball(0x53242e,0,0,0,.046,.023,.008);
      mouth.ball(0xe56868,0,-.013,.005,.028,.009,.005);
      thread(0x8d3e40,.0045,[-.058,-.077,.163],[-.038,-.086,.171],
             [0,-.09,.174],[.038,-.085,.171],[.058,-.072,.164]);
      if(rope){
        ball(hair,0,-.144,.046,.186,.133,.16);
        // Keep the mouth in front of the beard while talking.
        mouth.root.position.set(0,-.106,.206);
        for(let j=-4;j<=4;j++){
          const a=j*.33;
          ball(j%2?hair:curl,.148*sin(a),-.166,.066+.103*cos(a),
            .049,.119-.009*abs(j),.046,0,0,a*.12);
        }
        for(const s of sides){
          ball(curl,s*.061,-.078,.192,.076,.033,.039,0,s*.2,-s*.29);
          ball(hair,s*.158,-.069,.072,.034,.091,.052);
        }
      }
      if(mint||post){
        // Twisted curls are individually placed along the brow and nape.
        for(let i=0;i<=14;i++){
          const a=.87+i*.325;
          const x=.178*sin(a), z=.165*cos(a);
          ball(i%3===0?curl:hair,x,.072+.031*sin(4*a),z,.051,.064,.051,0,a);
          if(mint){
            ball(i%2?hair:curl,1.09*x,-.018+.013*cos(a*8),z-.045,.046,.073,.047);
            ball(i%3?hair:curl,1.12*x,-.089+.036*sin(a*5),z-.06,.049,.052,.041);
          }
        }
        for(let i=-3;i<=3;i++)
          ball(i%2?hair:curl,.044*i,.145+.014*sin(i),.155-.008*i*i,.041,.046,.038,0,0,-.49);
        if(post) ball(hair,0,.069,-.21,.134,.141,.131);
      }
      if(mint){
        form(trim,[[.122,.202,.193],[.169,.21,.198]]);
        form(coat,[[.153,.209,.198],[.185,.247,.213,0,.019],
             [.219,.238,.195,-.006,.032],[.247,.182,.151,0,.043],[.268,.065,.052,0,.056]],24);
        ball(trim,.058,.27,0,.024,.021,.029);
        for(let i=0;i<6;i++) ball(linen,-.139+.025*sin(i*PI/3),.178+.025*cos(i*PI/3),.16,.016);
        ball(brass,-.139,.178,.175,.017);
      }else if(rope){
        form(0xb4452b,[[.117,.196,.183],[.21,.21,.195],[.243,.173,.162,-.009],
          [.273,.113,.113,-.024],[.288,.057,.055,-.035]]);
        form(0xd7592b,[[.101,.206,.188],[.118,.218,.2],[.171,.217,.202],[.181,.203,.19]]);
        for(let i=0;i<36;i++) ball(0xbe4f2e,.216*sin(i*PI/18),.143,.20*cos(i*PI/18),.006,.03,.006);
        block(linen,.052,.136,.20,.061,.041,.008,0,.25);
        block(coat,.052,.136,.207,.013,.025,.007);
      }else if(wick){
        ball(trim,0,.135,0,.24,.018,.224);
        form(iron,[[.139,.182,.17],[.225,.158,.152],[.324,.182,.17],[.342,.177,.167]]);
        form(scarf,[[.148,.19,.179],[.197,.18,.173]]);
        ring(brass,.007,.177,.173,.033,.007);
        thread(0x67a8a6,.016,[.145,.162,.09],[.202,.294,.046],[.186,.371,.008]);
      }else{
        ball(trim,0,.128,.112,.206,.025,.153,.10);
        form(coat,[[.129,.204,.186],[.188,.226,.199],[.236,.221,.184,-.011],[.267,.172,.165,-.025]]);
        form(leather,[[.159,.224,.2],[.196,.231,.21]]);
        for(const s of sides){
          ball(0x60b6c1,s*.065,.198,.202,.053,.053,.021,0,s*.31);
          ring(brass,s*.065,.198,.207,.055,.009,0,s*.31);
          ball(linen,s*.065-.013,.22,.222,.011,.012,.007);
        }
      }
      eyes.finish(); mouth.finish(); head.finish();
    }

    function accessory(hand){
      const {ball,ring,block,form,thread}=hand;
      if(mint){
        // Handle in the fingers, gold rim, tea and a mint sprig.
        ring(linen,-.046,.009,.025,.039,.009);
        form(linen,[[-.055,.046,.046,.025,-.127],[-.045,.055,.055,.025,-.127],
          [.004,.065,.065,.025,-.127],[.057,.069,.069,.025,-.127]]);
        ring(brass,-.127,.059,.025,.07,.005,PI/2);
        ball(0x9f4b24,-.127,.058,.025,.066,.002,.066);
        for(let i=0;i<5;i++)
          ball(coat,-.127+.012*sin(i*1.257),.01+.013*cos(i*1.257),.091,.007);
        ball(brass,-.127,.01,.095,.006);
        ball(0x67a747,-.16,.072,.054,.017,.024,.009,0,0,.59);
        ball(0x87b856,-.14,.074,.054,.015,.029,.008,0,0,-.52);
      }else if(rope){
        for(let i=0;i<5;i++) ring(i%2?0xb67d48:0xd19c65,0,-.12,.025+i*.018,.123-i*.004,.015,0,.2);
        thread(0xdda968,.012,[0,.005,.107],[.073,-.123,.111],[.099,-.209,.077],[.075,-.30,.041]);
        ball(leather,.075,-.29,.041,.016,.024,.016);
        for(let i=0;i<3;i++) block(leather,-.024+i*.023,-.01,.058,.013,.055,.12);
      }else if(wick){
        ring(iron,0,-.047,.032,.049,.008);
        form(iron,[[-.32,.1,.1,.032],[-.289,.091,.091,.032],[-.278,.081,.081,.032]],8);
        form(brass,[[-.156,.098,.098,.032],[-.146,.102,.102,.032],[-.096,.037,.037,.032]],8);
        const lamp=new T.Mesh(new T.CylinderGeometry(.065,.057,.133,8),light);
        lamp.position.set(0,-.217,.032); hand.root.add(lamp);
        for(let i=0;i<6;i++) block(iron,.077*sin(i*PI/3),-.22,.032+.077*cos(i*PI/3),.011,.142,.011);
        ring(brass,0,-.29,.032,.093,.006,PI/2);
      }else{
        block(linen,-.024,.053,.04,.203,.13,.017,0,0,-.15);
        thread(0xbe9b7a,.003,[-.11,.127,.05],[-.019,.044,.052],[.074,.095,.052]);
        ball(0xbf3529,-.019,.049,.056,.025,.025,.009);
        ball(brass,-.019,.049,.065,.009,.009,.003);
      }
    }

    const arms=sides.map(s=>{
      const upper=part(torso.root,s*(width+.009),.417,0);
      upper.ball(mint?linen:coat,0,-.079,0,.08,.157,.081);
      if(mint) upper.form(0xd2a776,[[-.207,.071],[-.187,.076]],10);
      upper.form(mint?linen:coat,[[-.293,.061],[-.221,.067],[-.11,.069]],10);
      if(!mint) upper.ball(trim,0,.042,.009,.072,.025,.079);
      const fore=part(upper.root,0,-.274,0);
      fore.ball(mint?linen:coat,0,0,0,.063);
      fore.form(mint?linen:coat,[[-.235,.055],[-.153,.063],[-.063,.068],[.002,.063]],10);
      fore.form(mint?coat:trim,[[-.237,.061],[-.185,.069]],10);
      fore.form(brass,[[-.198,.068],[-.188,.07]],10);
      fore.ball(brass,s*.062,-.218,0,.011);
      const hand=part(fore.root,0,-.251,0);
      hand.ball(skin,0,0,0,.046,.056,.049);
      for(let j=0;j<4;j++)
        hand.ball(skin,-.031+.021*j,-.015,.035,.014,s>0 ? .033:.055,.018,0,0,-.12);
      hand.ball(skin,-s*.039,.009,.03,.021,.036,.021,.5);
      if(s>0) accessory(hand);
      return {upper:upper.finish(),fore:fore.finish(),hand:hand.finish()};
    });

    const legs=sides.map(s=>{
      const thigh=part(body,s*.098,0,0);
      thigh.form(trim,[[-.318,.067],[-.258,.073],[-.094,.088],[.012,.084]],10);
      thigh.ball(trim,0,-.301,0,.068);
      const shin=part(thigh.root,0,-.30,0);
      shin.form(mint?linen:trim,[[-.215,.053],[-.087,.069],[.008,.067]],10);
      if(mint) shin.form(coat,[[-.067,.073],[.003,.078]],10);
      shin.form(leather,[[-.282,.067],[-.204,.063],[-.117,.076]],10);
      shin.form(sole,[[-.153,.077],[-.112,.079]],10);
      shin.block(brass,s*.075,-.136,0,.011,.029,.036);
      const shoe=part(shin.root,0,-.288,0);
      shoe.form(sole,[[-.106,.084,.144,.05],[-.079,.087,.148,.05]]);
      shoe.form(leather,[[-.082,.084,.143,.05],[-.047,.087,.144,.05],
         [-.024,.078,.115,.029],[.016,.067,.067,0]]);
      shoe.block(sole,0,-.017,.087,.128,.021,.038,.29);
      shoe.block(brass,0,-.007,.085,.043,.012,.034,.29);
      return {thigh:thigh.finish(),shin:shin.finish(),shoe:shoe.finish()};
    });

    // Smooth switches between gait, work and conversation. The foot spends
    // half a cycle planted, moving back at 1.15 m/s relative to the body.
    let last, gait=0, voice=0;
    function update(t, walking=false, talking=false){
      const dt=last===undefined?1:Math.max(0,t-last); last=t;
      const smooth=1-Math.exp(-11*dt);
      gait+=((walking?1:0)-gait)*smooth;
      voice+=((talking?1:0)-voice)*smooth;
      const work=(1-voice)*(1-gait), time=t+phase;
      const breath=sin(time*2.35), nod=sin(time*4.25), motion=time*2*PI/.8;
      const tea=Math.pow(Math.max(0,sin(time*1.14)),4)*work;
      const lift=mint?tea:wick?work*(.32+.25*sin(time*1.3)):post?work*(.6+.25*breath):0;
      body.position.set(.012*gait*sin(motion),.65+gait*(.008-.035*cos(2*motion)),0);
      torso.root.position.y=breath*.004;
      torso.root.rotation.set(.013*breath+.042*gait,.09*sin(motion)*gait+.045*nod*work,
         .018*sin(motion)*gait+.012*breath);
      head.root.rotation.set(-.033+voice*nod*.089+lift*.19+.027*breath,
         work*.25*sin(time*1.3)+voice*.075*breath-.06*gait*sin(motion),
         -.041+.061*nod*work+.065*voice*sin(time*2.8));
      const blink=(time+phase*.6)%3.73;
      eyes.root.scale.y=Math.max(.058,Math.min(1,abs(blink-.12)*9.4));
      mouth.root.scale.y=.112+voice*(.19+.78*abs(sin(t*12.7)*cos(t*3)));
      mouth.root.scale.x=1-voice*.13*nod;

      for(let i=0;i<2;i++){
        const s=sides[i], {upper,fore,hand}=arms[i];
        const swing=-cos(motion)*s;
        if(s>0){
          const raise=rope ? .16:wick ? .53:1.04;
          const bend=raise+.26*lift;
          upper.rotation.x=-.11-.34*lift-swing*gait*.1;
          upper.rotation.z=.10+.11*(wick?1:0)-.12*lift;
          fore.rotation.x=-bend;
          hand.rotation.x=-upper.rotation.x+bend+(wick ? .12*sin(motion+.55)*gait:0);
          hand.rotation.z=-upper.rotation.z;
        }else{
          upper.rotation.x=.055+swing*gait*.42-voice*(.25+.12*nod);
          upper.rotation.z=-.109-voice*(.43+.19*breath)-(post ? .14:0);
          fore.rotation.x=-.25-voice*(.96+.19*nod)-work*((post||rope) ? .54:.16);
          hand.rotation.y=voice*.68;
          hand.rotation.z=voice*.25*nod;
        }

        const {thigh,shin,shoe}=legs[i];
        const u=(time/.8+i*.5)%1, airborne=u>=.5, v=airborne?(u-.5)*2:u*2;
        const z=gait*(.23/pal.scale)*(airborne?-cos(PI*v):1-2*v);
        const y=body.position.y-.106-(airborne ? .102*gait*sin(PI*v):0);
        const bend=acos(Math.min(1,(hypot(y,z)**2-.30**2-.288**2)/(2*.30*.288)));
        thigh.rotation.x=-atan2(z,y)-atan2(.288*sin(bend),.30+.288*cos(bend));
        shin.rotation.x=bend;
        shoe.rotation.x=-thigh.rotation.x-bend;
      }
    }
    update(0);
    return {root,update};
  };
})();
