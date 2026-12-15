(() => {
  'use strict';
  const {tau,random}=Mesh,{sin,cos,PI}=Math;
  const brass=0xf3a553, copper=0xbf6145, dark=0x20243d, teal=0x278595, ice=0xc4e4f2;
  const flame=0xffd485, lemon=0xfff0ac, cherry=0xd83337, glowBlue=0x61ffef;
  function sky(m,rng,winter=false,garden=false){
    const {box,ball,quad,rod,glow}=m;
    // A banded radial sky, stars and a distant moon, entirely behind the roofs.
    const stars=0xd9faff;
    ball(0,0,0,58,58,58,0x080e2a,3,28);
    for(let i=0;i<200;i++){
      const a=rng()*tau,h=rng()*28+2,r=rng()*.041+.014,x=cos(a)*32,z=sin(a)*32;
      ball(x,h,z,r,r,r,stars,2,4);
    }
    if(!garden)ball(-9.8,14,-26,2.1,2.1,2.1,lemon,2,28);
    if(!garden)glow(-9.8,14,-23.9,6.8,0xffcb76,.44);
    if(winter)m.group('flurries');
    if(winter)for(let i=0;i<187;i++){
      const x=(rng()-.5)*23,z=(rng()-.7)*22,y=rng()*9,r=.012+rng()*.017;
      ball(x,y,z,r,r,r,0xf6faff,.86,4);
    }
    if(winter)m.group();
  }
  function lamp(m,x,y,z,h=2.81,live=true){
    const {post,ball,glow}=m;
    post(x,y,z,.135,.18,dark,.101);
    post(x,y+.13,z,.08,h-.55,dark,.039,8);
    for(const dy of [.25,h-.7,h-.393])post(x,y+dy,z,.079,.063,brass);
    post(x,y+h-.38,z,.154,.075,brass,.112,6);
    post(x,y+h-.306,z,.10,.29,live?lemon:teal,.155,6,live?1:0);
    post(x,y+h-.014,z,.221,.193,copper,.035,6);
    ball(x,y+h+.192,z,.054,.072,.054,brass);
    if(live)glow(x,y+h-.157,z+.081,1.11,0xff9a32,.82);
  }
  function building(m,x,z,w,h,d,rng,detail=true,winter=false){
    const {box,post,rod,ball,glow}=m;
    const c=[0x3e4563,0x356071,0x553e60,0x764455,0x956254,0x344063][Math.floor(rng()*6)];
    const roof=rng()<.45?teal:0x9b4950;
    box(x,h/2-1,z,w,h+2,d,c);
    box(x,h-.16,z,w+.14,.26,d+.14,brass);
    box(x,h+.013,z,w+.31,.134,d+.31,winter?ice:dark);
    const r=Math.min(w,d)*.51;
    if(rng()<.5){
      post(x,h,z,r,.57*h*.52,roof,r*.59,8);
      post(x,h+.296*h,z,r*.67,1.14,roof,0,8);
      ball(x,h*1.296+1.15,z,.116,.147,.116,brass);
    }else{
      post(x,h,z,r,.31*h,roof,.055,4);
      box(x-.27*w,h+.61,z,.3,1.639,.352,c);
    }
    const nx=Math.max(2,Math.floor(w/.86));
    if(detail)for(const dir of [-1,1])box(x+dir*(w/2-.083),h/2,z+d/2,.132,h,.22,copper);
    for(let j=0;j<Math.min(7,Math.floor(h/1.49));j++){
      const y=h-.947-1.42*j;
      const lights=[flame,0xffab68,0x86dbed,0x202742];
      for(let i=0;i<nx;i++){
        const a=x+((i+.5)/nx-.5)*w,b=z+d*.5;
        const col=lights[Math.floor(rng()*4)];
        box(a,y,b,.33,.673,.117,col,col===lights[3]?0:.92);
        if(detail){
          box(a,y-.38,b,.516,.098,.28,dark);
          box(a,y+.11,b+.071,.375,.047,.067,dark);
          box(a,y,b+.071,.034,.687,.047,dark);
          if(col===flame&&i%2===0)glow(a,y,b+.133,.743,0xff8d26,.39);
        }
      }
      if(detail)for(let i=0;i<3;i++)box(x-Math.sign(x)*w/2,y,z+(i-1)*d*.29,.114,.67,.314,rng()<.69?flame:dark,.83);
    }
  }
  function carriage(m,x,z,lit=true){
    const {box,rod,ball,line,glow,shadow}=m;
    shadow(x,.027,z,1.49,2.44,.75);
    for(const a of [-1,1])for(const b of [-1,1]){
      rod([x+a*.433,.343,z+b*.938],[x+a*.821,.343,z+b*.938],.299,dark,.299,14);
      rod([x+a*.798,.343,z+b*.938],[x+a*.849,.343,z+b*.938],.167,brass,.167,12);
    }
    box(x,.49,z,1.733,.322,3.125,dark);
    box(x,1.07,z,1.822,1.102,3.096,cherry);
    box(x,1.923,z,1.827,1.036,3.092,0xffc478);
    for(const y of [.663,1.297,1.484,2.285])box(x,y,z,1.875,.073,3.129,brass);
    box(x,2.432,z,2.028,.168,3.36,dark);
    box(x,2.541,z,1.602,.097,3.01,copper);
    for(const i of [-1,1]){
      const a=x+.408*i;
      box(a,1.879,z+1.567,.719,.649,.064,0x193751);
      box(a,1.876,z+1.603,.616,.538,.014,lit?flame:0x4d95aa,.79);
      box(a,1.9,z+1.619,.043,.564,.033,dark);
      for(let j=0;j<4;j++){
        const p=z-1.088+.709*j;
        box(x+i*.918,1.883,p,.024,.721,.63,dark);
        box(x+i*.937,1.887,p,.024,.596,.514,lit?0xffb664:0x579ba2,.82);
      }
      rod([x+.625*i,.911,z+1.536],[x+.625*i,.911,z+1.643],.101,lemon,.101,10,1);
    }
    const front=z+1.59;
    rod([x,1.157,front],[x,1.157,front+.157],.314,dark,.304,18);
    rod([x,1.157,front+.152],[x,1.157,front+.181],.236,lemon,.241,18,1);
    glow(x,1.157,front+.206,1.364,0xffa029,.77);
    box(x,.557,front+.058,1.9,.186,.168,dark);
    line([[x,2.595,z-.81],[x,3.114,z+.44],[x,3.616,z-.61]],.046,brass);
    rod([x-.481,3.616,z-.61],[x+.481,3.616,z-.61],.045,dark);
  }
  function silk(m,x,y,z,scale=1,parent='silk',origin){
    const part=Actors.rig(m,'silk',parent,origin);
    const {ball,line,glow}=m;
    for(const i of [-1,1]){
      const q=scale*i;
      part('wing'+i,[x,y,z]);
      for(const [a,b,r,s,t] of [[.422,.24,.541,.287,.65],[.319,-.214,.38,.187,-.756]]){
        ball(x+q*a,y+b*scale,z,.99*r*scale,s*scale,.086*scale,0x183154,.21,14,t*i);
        ball(x+q*a,y+b*scale,z+.051*scale,r*.893*scale,s*.823*scale,.062*scale,0x48deea,.76,14,t*i);
        ball(x+q*a*1.205,y+b*1.29*scale,z+.12*scale,.116*scale,.097*scale,.023*scale,0x304672,.35,10);
        ball(x+q*a*1.205,y+b*1.29*scale,z+.143*scale,.078*scale,.065*scale,.02*scale,lemon,1,10);
      }
      part();
      line([[x,y+.17*scale,z],[x+q*.067,y+.397*scale,z],[x+.201*q,y+.462*scale,z]],.012*scale,brass,1);
    }
    ball(x,y,z+.055*scale,.094*scale,.371*scale,.083*scale,copper,0,10);
    ball(x,y+.229*scale,z+.114*scale,.111*scale,.107*scale,.088*scale,lemon,1,10);
    glow(x,y,z+.169*scale,1.364*scale,0x48eaff,.32);
    line([[x,y-.292*scale,z],[x+.117*scale,y-.72*scale,z]],.012*scale,brass,1);
    ball(x+.117*scale,y-.765*scale,z,.097*scale,.166*scale,.081*scale,lemon,1);
    glow(x+.117*scale,y-.77*scale,z,.474*scale,0xffb44e,.76);
  }
  function gate(m,z,width,top,color,night=false){
    const {post,line,rod,glow}=m;
    for(const i of [-1,1]){
      post(width*i,-.12,z,.215,top+.139,dark,.192,8);
      for(let k=0;k<4;k++)post(width*i,k*top/4,z,.251,.123,brass);
      post(width*i,0,z+.19,.035,top,color,.035,6,1);
    }
    for(let ring=0;ring<2;ring++){
      const path=Array.from({length:25},(_,i)=>[cos(i*PI/24)*(width+ring*.24),top+sin(i*PI/24)*(width+ring*.24),z]);
      line(path,.149,dark,0,7);
      line(path.map(([x,y,z])=>[x,y,z+.151]),.034,color,1,5);
    }
    if(!night)for(let i=1;i<12;i++){
      const x=cos(i*PI/12)*width,y=top+sin(i*PI/12)*width;
      glow(x,y,z+.20,.58,color,.46);
    }
  }
  // Night post. Feet sit on the deck, wings fold around the mail or lift after dispatch.
  function courier(m,x,z,k,coat,onDuty,junior=false){
    const {box,ball,rod,post,shadow,glow}=m;
    const at=(u,v,w)=>[x+u*k,v*k,z+w*k];
    const oval=(u,v,w,a,b,c,h,e=0,n=8,t=0)=>ball(...at(u,v,w),a*k,b*k,c*k,h,e,n,t);
    const disc=(u,v,w,r,d,c,e=0)=>rod(at(u,v,w),at(u,v,w+d),r*k,c,r*k,12,e);
    const hat=junior?0xca5553:0x255573,feather=junior?0x975054:0x74455a;
    const part=Actors.rig(m,'owl'+x);
    const head=()=>part('head',at(0,.65,0)),mail=()=>part('post',at(0,.57,.17));
    shadow(x,.012,z,.56*k,.42*k,.59);
    oval(0,.448,0,.346,.40,.278,coat,.11,10);
    oval(0,.506,.19,.246,.296,.113,0xf5c38b,.22,9);
    head();
    oval(0,.858,0,.397,.32,.318,feather,.2,12);
    for(const i of [-1,1]){
      part();
      oval(i*.148,.083,.086,.117,.077,.155,brass,.19);
      mail();
      const raised=onDuty&&i>0;
      oval(i*(raised?.425:.301),raised?.70:.47,.025,.137,.312,.164,coat,.23,8,raised?-.763:i*.408);
      head();
      rod(at(i*.243,.97,0),at(i*.39,1.257,0),.132*k,feather,.006*k,7);
      oval(i*.162,.885,.234,.176,.175,.094,0xffd99b,.41,10);
      disc(i*.151,.888,.292,.147,.05,brass,.42);
      disc(i*.151,.888,.34,.12,.02,dark,.24);
      oval(i*.151-.025,.9,.365,.059,.067,.017,onDuty?glowBlue:lemon,1,9);
      oval(i*.151-.045,.932,.381,.023,.023,.009,0xfffbee,1);
    }
    rod(at(0,.81,.328),at(0,.718,.402),.081*k,brass,.006*k,6,.47);
    post(...at(0,1.081,0),.256*k,.153*k,hat,.31*k,10,.23);
    oval(0,1.104,.198,.308,.038,.209,dark,.12);
    post(...at(0,1.118,0),.279*k,.033*k,brass,.288*k,10,.44);
    disc(0,1.176,.272,.048,.026,flame,.93);
    oval(0,.664,.013,.346,.072,.3,hat,.2,10);
    mail();
    if(!onDuty){
      box(...at(0,.454,.321),.439*k,.258*k,.037*k,0xffdfb2,.47);
      for(const i of [-1,1])rod(at(i*.214,.574,.345),at(0,.438,.345),.011*k,copper,.011*k,5);
      disc(0,.444,.344,.042,.022,cherry,.6);
    }else{
      const lx=.588,ly=.774;
      post(...at(lx,ly,0),.129*k,.196*k,flame,.06*k,8,1);
      oval(lx,ly-.01,0,.054,.058,.054,brass,.45);
      glow(...at(lx,ly+.06,.117),k*.49,flame,.46);
    }
    part();
  }
  // Copper Quay • executable construction in game units. All stations land in one XYZ frame.
  // emit receives section rings in world space. Close cycles in the compiler, never duplicate a seam.
  function quayPlan(state,emit,fx){
    const {sin,cos,PI,sqrt,abs,hypot,min,max}=Math,{tau,plus,sub,mul,cross,unit,mix}=Mesh;
    const rng=Mesh.random(2761),seq=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/(n-1)));
    const S=[-1,1],p=PI/2, live=!!state.connected;
    const ink=0x262437,iron=0x283451,blue=0x325473,patina=0x368785,sea=0x245061,
      gold=0xf4b05d,lip=0xffdb88,bronze=0xad5739,cu=0xe17e4f,wood=0x834333,oak=0xb36a48,
      umber=0x562e31,brick=0xb45446,slate=0x555774,ash=0x857687,stone=0xb39b91,
      sand=0xd6b5a0,cream=0xffddaa,white=0xfff1bc,honey=0xffb142,ice=0x83ffeb,
      red=0xc4323a,jade=0x177070,cord=0xd49158;
    let frame=[0,0,0,0,1],id='',piece='',batch='solid';
    const world=([x,y,z])=>{
      const [a,b,c,t,k]=frame;
      return [a+k*(x*cos(t)+z*sin(t)),b+k*y,c+k*(z*cos(t)-x*sin(t))];
    };
    function at(name,x,y,z,yaw=0,k=1){
      frame=[x,y,z,yaw,k];id=name;piece='body';batch='solid';
    }
    function local(x,y,z,t,k,fn){
      const old=frame;
      frame=[...world([x,y,z]),old[3]+t,old[4]*k];fn();frame=old;
    }
    const tag=name=>piece=name;
    const glow=(x,y,z,r,c=honey,a=.52)=>fx('glow',world([x,y,z]),r*frame[4],c,a);
    const shade=(x,y,z,w,d,a=.56)=>fx('shadow',world([x,y,z]),w*frame[4],d*frame[4],a);
    // A solid loft, or a zero-thickness cloth, water or glazing field (flag 1).
    // Flag 2 retains a round section normal. Flag 4 closes the longitudinal loop.
    function loft(rows,c,e=0,flags=0){
      emit(id,piece,frame,rows.map(row=>row.map(world)),c,e,flags,batch);
    }
    const sheet=(a,b,c,e=0)=>loft([a,b],c,e,1);
    const ring=(x,y,z,r,d,n,a=0)=>seq(n,i=>[x+sin(tau*i/n+a)*r,y,z+cos(tau*i/n+a)*d]);
    // Course format [height, radius X, radius Z, drift X, drift Z].
    function turn(x,y,z,rows,c,n=8,e=0,smooth=true,a=0){
      loft(rows.map(([h,r,d=r,u=0,v=0])=>ring(x+u,y+h,z+v,r,d,n,a)),c,e,smooth?2:0);
    }
    function egg(x,y,z,w,h,d,c,n=7,e=0){
      turn(x,y,z,[[-h,.29*w,.29*d],[-.47*h,.91*w,.91*d],[.24*h,w,d],[.8*h,.69*w,.69*d],[h,.23*w,.23*d]],c,n,e);
    }
    function rect(x,y,z,w,d,b=0){
      const u=w/2,v=d/2;
      return (b?[[u-b,v],[u,v-b],[u,b-v],[u-b,-v],[b-u,-v],[-u,b-v],[-u,v-b],[b-u,v]]:
        [[u,v],[u,-v],[-u,-v],[-u,v]]).map(([a,h])=>[x+a,y,z+h]);
    }
    const block=(x,y,z,w,h,d,c,b=0,e=0)=>loft([rect(x,y,z,w,d,b),rect(x,y+h,z,w,d,b)],c,e);
    // Transport a section using the least ambiguous axis of the first tangent.
    function run(pts,r,col,n=5,e=0,cycle=false){
      const l=pts.length;
      let u;
      loft(pts.map((q,i)=>{
        const t=unit(sub(pts[i+1]||(cycle?pts[0]:q),pts[i-1]||(cycle?pts[l-1]:q)));
        const v=unit(cross(t,u||(abs(t[1])<.9?[0,1,0]:[1,0,0])));
        u=cross(v,t);
        const w=Array.isArray(r)?r[i]:r;
        return seq(n,j=>plus(q,plus(mul(u,w*cos(tau*j/n)),mul(v,w*sin(tau*j/n)))));
      }),col,e,cycle?6:2);
    }
    const rod=(a,b,r,c,n=6,e=0)=>run([a,b],r,c,n,e);
    const hoop=(x,y,z,r,w,c,n=14,e=0)=>run(ring(x,y,z,r,r,n),w,c,5,e,true);
    // One thickness section per station. The transparent field below spring is always empty.
    function arch(x,y,z,r,h,w,d,c,n=12,top=0){
      const cut=a=>{
        const u=x+r*cos(a),v=y+h*sin(a);
        const X=top?u:x+(r+w)*cos(a),Y=top||y+(h+w)*sin(a);
        return [[u,v,z+d/2],[X,Y,z+d/2],[X,Y,z-d/2],[u,v,z-d/2]];
      };
      loft(seq(n+1,(i,t)=>cut(t*PI)),c);
    }
    function sash(x,y,z,w,h,c,rich=1){
      const r=w*.5, H=h-r;
      const field=(r,b,off,col,e)=>{
        const a=seq(rich?6:4,(i,t)=>[x-r*cos(t*PI),y+H+r*sin(t*PI),z+off]);
        sheet(a.map(([u])=>[u,y+b,z+off]),a,col,e);
      };
      if(rich)field(r,0,0,ink,0);field(r*.79,.09,.013,c,c===blue?.18:1);
      if(rich){
        block(x,y-.05,z,w+.19,.1,.23,oak);
        sheet([[x-.027,y,z+.046],[x+.027,y,z+.046]],[[x-.027,y+h,z+.046],[x+.027,y+h,z+.046]],umber);
        sheet([[x-r,y+H,z+.049],[x+r,y+H,z+.049]],[[x-r,y+H+.054,z+.049],[x+r,y+H+.054,z+.049]],umber);
        if(rich>1)arch(x,y+H,z,r,r,.074,.147,cu,8);
      }
    }
    function lantern(x,y,z,k,lit=true,rich=true){
      local(x,y,z,0,k,()=>{
        turn(0,0,0,[[-.38,.034],[-.24,.103],[-.204,.156],[-.16,.116]],bronze,7);
        turn(0,0,0,[[-.185,.116],[-.05,.216],[.116,.201],[.19,.137]],lit?white:blue,8,lit?1:.1);
        turn(0,0,0,[[.139,.209],[.18,.236],[.21,.163],[.294,.078],[.36,.055]],[gold,bronze,cu,iron],8);
        if(rich){
          for(let i=0;i<4;i++){
            const a=i*p+.56;
            run([[-.21,.107],[-.03,.22],[.136,.21],[.2,.156]].map(([h,r])=>[r*sin(a),h,r*cos(a)]),.018,umber,4);
          }
          hoop(0,.034,0,.219,.013,gold,9);
        }
        if(lit)glow(0,.018,.05,1.07,0xff882e,.8);
      });
    }
    function lamp(x,y,z,k=1,on=true,details=true){
      local(x,y,z,0,k,()=>{
        turn(0,0,0,[[0,.165],[.16,.146],[.28,.092],[.57,.087],[.66,.111],[.73,.062],[2.12,.041],[2.17,.108],[2.25,.134]],
          [iron,bronze,sea,gold,bronze,iron,gold,bronze],7);
        lantern(0,2.411,0,1,on,details);
      });
    }
    function bollard(x,y,z){
      block(x,y,z,.39,.072,.397,iron,.06);
      turn(x,y+.06,z,[[0,.163],[.08,.105],[.33,.115],[.38,.19],[.48,.174],[.515,.106]],[bronze,sea,gold,cu,lip],9);
      for(const dy of [.204,.26])hoop(x,y+dy,z,.126,.028,cord,10);
    }
    function barrel(x,y,z,k=1){
      local(x,y,z,0,k,()=>{
        turn(0,0,0,[[0,.236],[.28,.303],[.471,.305],[.78,.24]],oak,9,0,false);
        for(const h of [.111,.64,.76]){
          const r=h>.75?.257:.288;
          turn(0,0,0,[[h-.043,r],[h,r]],h>.75?gold:iron,9);
        }
      });
    }
    // LIGHT • arcade collar, open lantern gallery, eight radial ribs and upswept eaves.
    at('Light',.25,0,-12);
    tag('Reef');
    turn(0,0,0,[[-1.81,3.35],[-.47,2.77],[-.07,2.51],[0,2.42]],[slate,ash,stone],12,0,false);
    tag('Porch');
    for(let j=0;j<4;j++)local(0,0,0,j*p,1,()=>{
      block(-1.32,-.29,1.32,1.15,1.68,1.15,stone,.113);
      block(-1.32,.006,1.32,1.305,.24,1.305,ash,.157);
      block(-1.32,1.21,1.32,1.24,.185,1.24,sand,.128);
      arch(0,1.36,1.237,.748,.78,0,1.31,stone,10,2.431);
      arch(0,1.36,1.925,.748,.78,.163,.18,[ash,stone,sand,stone,stone,sand,stone,sand,stone,ash],10);
      for(const i of S)block(.813*i,.14,1.933,.165,1.24,.151,sand);
      lantern(0,1.594,1.139,.78,true,false);
    });
    tag('Belt');
    turn(0,0,0,[[2.357,2.503],[2.45,2.555],[2.587,2.47],[2.646,2.315],[2.722,2.157]],
      [ash,sand,patina,gold],8,0,false,PI/8);
    tag('Taper');
    const shaft=[[2.705,2.079],[3.005,2.012],[4.32,1.803],[6.62,1.444],[7.589,1.379],[7.84,1.568]];
    turn(0,0,0,shaft,[stone,sand,cream,sand,stone],12,0,false,PI/12);
    tag('Buttress');
    for(let i=0;i<8;i++)local(0,0,0,(i+.5)*PI/4,1,()=>{
      loft([[2.64,2.04,.5,.542],[3.06,1.973,.389,.39],[4.22,1.822,.277,.267],
        [6.8,1.393,.224,.247],[7.39,1.358,.24,.307],[7.79,1.545,.346,.64]].map(
        ([h,z,w,d])=>rect(0,h,z,w,d,.039)),[ash,stone,stone,sand,bronze]);
    });
    tag('Lancets');
    for(let i=1;i<8;i++)local(0,0,0,i*PI/4,1,()=>{
      // Sloping reveal follows the batter of the wall.
      const tip=h=>1.945-.153*(h-3.023);
      const edge=seq(9,(j,t)=>[-.262*cos(t*PI),4.565+.406*sin(t*PI)]);
      sheet(edge.map(([x])=>[x,3.31,tip(3.31)]),edge.map(([x,y])=>[x,y,tip(y)]),honey,.91);
      run([[-.262,3.31],...edge,[.262,3.31]].map(([x,h])=>[x,h,tip(h)]),.078,bronze,5);
      rod([0,3.31,tip(3.31)],[0,4.93,tip(4.93)],.033,umber);
      block(0,3.22,1.971,.78,.119,.342,ash);
    });
    tag('Returns');
    for(const d of S){
      for(let j=0;j<3;j++)block(1.323*d,.285+j*.303,1.936,1.039,.26,.159,j%2?sand:stone,.047);
      block(.654*d,.018,0,.137,.075,3.96,cu,.043);
    }
    block(0,0,-1.906,1.527,.126,.623,stone,.052);
    tag('Seal');
    // Splayed light well and radial vanes under the gallery.
    sash(0,3.012,1.956,.758,1.566,live?ice:honey,2);
    for(let i=0;i<8;i++)local(0,0,0,i*PI/4,1,()=>{
      run([[0,7.208,1.447],[0,7.687,1.67],[0,7.949,2.139]],[.05,.094,.069],cu,5);
      run([[0,9.935,1.154],[0,9.917,1.721],[0,10.168,2.446]],[.039,.063,.078],gold,5);
    });
    tag('Dial');
    const dial=(a,b,r,s,c,e=0)=>rod([0,6.14,a],[0,6.14,b],[r,s],c,32,e);
    dial(1.34,1.779,1.353,1.466,iron);dial(1.768,1.894,1.487,1.443,cu);
    dial(1.89,1.954,1.425,1.325,gold);dial(1.95,2.016,1.319,1.214,ink);
    dial(2.013,2.04,1.206,1.183,live?ice:cream,1);
    const polar=(a,r,z)=>[r*sin(a),6.14+r*cos(a),z];
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      rod(polar(a,i%3?.948:.867,2.05),polar(a,1.105,2.05),i%3?.032:.055,ink,5);
      if(!(i%3))egg(...polar(a,1.386,1.961),.093,.093,.083,gold,6);
    }
    for(const [a,r] of [[live?0:-PI/30,1.04],[live?1.86:-PI/360,.707]])
      run([polar(a,-.206,2.092),polar(a,.5,2.092),polar(a,r,2.092)],[.053,.076,.026],ink,5);
    dial(2.07,2.185,.144,.097,bronze);
    glow(0,6.14,2.76,1.64,live?ice:honey,.19);
    tag('Gallery');
    turn(0,0,0,[[7.67,1.52],[7.834,2.041],[7.934,2.188],[8.102,2.153],[8.17,2.023]],
      [sea,cu,patina,gold],16);
    for(const h of [8.244,8.802])hoop(0,h,0,2.044,.055,h<8.5?bronze:gold,16);
    for(const a of ring(0,8.139,0,2.044,2.044,16))rod(a,plus(a,[0,.72,0]),.038,iron,5);
    tag('Lens');
    turn(0,0,0,[[8.14,1.156],[8.315,1.23],[8.615,1.027],[9.812,1.042],[9.956,1.197]],
      [bronze,iron,white,gold],12,.98);
    for(let j=0;j<12;j++)local(0,0,0,j*PI/6,1,()=>{
      rod([0,8.31,1.109],[0,10.034,1.109],.062,bronze,6);
      for(const d of S)rod([0,8.56,1.092],[.54*d,9.78,.947],.024,cu,4);
    });
    glow(0,9.232,1.202,3.8,0xff9638,.64);
    tag('Ogee');
    const cap=[[9.897,1.22],[9.986,2.218],[10.113,2.499],[10.162,2.231],[10.292,1.651],
      [10.559,1.159],[10.901,.496],[11.281,.312],[11.296,.359],[11.404,.142]];
    const roofPt=([h,r],a)=>[sin(a)*r,h+.172*(.5+.5*cos(8*a))*max(0,(r-1.42)/.655),cos(a)*r];
    loft(cap.map(k=>seq(16,i=>roofPt(k,i*PI/8))),[0xcb7245,cu,lip,cu,bronze,cu,bronze,gold,cu]);
    for(let j=0;j<8;j++)run(cap.slice(2).map(row=>roofPt(row,j*PI/4)),.041,gold,4);
    tag('Meridian');
    turn(0,0,0,[[11.392,.158],[11.602,.106],[13.086,.059]],gold);
    egg(0,12.097,0,.303,.318,.303,cu,10);
    hoop(0,12.097,0,.485,.053,gold,12);
    run(seq(14,(i)=>polar(i*tau/14,.463,0)).map(([x,y,z])=>[x,y+5.957,z]),.048,gold,5,0,true);
    egg(0,13.049,0,.124,.152,.124,gold);
    // RIB • station x along span, z across. The east walk shares the rail bridge template.
    function bridge(name,x,y,z,yaw,L,w,rise){
      at(name,x,y,z,yaw);
      const rail=w/2-.078;
      const deck=u=>rise*(1-(u/L)**2);
      const rib=u=>-.392+rise-(rise+1.013)*(u/L)**2;
      const line=(z,fn,dy,n=13)=>seq(n,(j,t)=>{const u=(2*t-1)*L;return [u,fn(u)+dy,z];});
      tag('Bearings');
      for(const i of S)for(const d of S){
        const a=i*L,b=rail*d;
        loft([[-1.65,.97],[-.52,.766],[-.28,.686],[.028,.621]].map(([y,w])=>rect(a,y,b,w,w,.099)),[slate,ash,stone]);
        block(a,-.161,b,.767,.198,.784,sand,.087);
      }
      tag('Planking');
      const count=21,dx=2*L/count;
      for(let i=0;i<count;i++){
        const u=-L+dx*i;
        loft([u,u+dx-.008].map(s=>[[-.173,w/2],[-.173,-w/2],[0,-w/2],[0,w/2]].map(([v,h])=>[s,deck(s)+v,h])),
          [oak,wood,0xa86045,0x985139][i%4]);
      }
      for(const d of S){
        const b=d*rail;
        tag('Arch');
        loft(line(b,rib,0).map(([x,h])=>[[h-.102,b+.149],[h-.102,b-.149],[h+.105,b-.149],[h+.105,b+.149]].map(([y,z])=>[x,y,z])),wood);
        run(line(b+d*.152,rib,-.024),.045,cu);
        run(line(b,deck,-.136),.112,umber,6);
        tag('Spandrel');
        for(let j=0;j<8;j++){
          const a=L*(j/4-1),c=a+L/4;
          rod([a,rib(a),b],[a,deck(a)-.11,b],.067,bronze,5);
          rod([a,rib(a),b],[c,deck(c)-.11,b],.078,oak,4);
        }
        tag('Parapet');
        for(let j=0;j<=8;j++){
          const a=L*(j/4-1),h=deck(a),k=j%4===0;
          turn(a,h,b,[[-.183,k?.132:.068],[.17,k?.117:.056],[.808,k?.081:.044],
            [.849,k?.115:.077],[.893,k?.113:.078],[k?1.016:.934,k?.122:.047]],
            [cu,sea,bronze,gold,k?cu:sea],6);
          if(k)egg(a,h+1.079,b,.106,.096,.106,gold,5);
        }
        for(const h of [.158,.565,.932])run(line(b,deck,h),h>.9?.068:.033,h>.9?cu:bronze,h>.9?8:4);
      }
    }
    bridge('Rib',0,0,-6.42,p,3.47,3.799,.146);
    bridge('East',5.612,1.26,-10.567,0,3.47,2.065,.525);
    // QUAY • impost and extrados share stations. Stairs rise from local +X toward the terrace.
    function arcade(name,x,z,t,k){
      at(name,x,0,z,t,k);
      tag('Piers');
      for(let j=0;j<=3;j++){
        const a=(j-1.5)*3.47;
        loft([[0,.998],[.291,.895],[.391,.729],[1.434,.729],[1.532,.796],[1.713,.928]]
          .map(([h,w])=>rect(a,h,0,w,1.193+w,.084)),[ash,stone,stone,sand,ash]);
        for(let i=0;i<3;i++)block(a,.41+i*.342,1.001,.623,.314,.111,i===1?sand:stone,.042);
        block(a,1.552,0,.946,.166,2.19,sand,.052);
      }
      for(let i=-1;i<=1;i++){
        const u=i*3.47;
        tag('Vault');
        arch(u,1.706,0,1.371,1.171,0,1.936,ash,14,3.43);
        for(const d of S)block(u+1.316*d,1.702,0,.179,1.728,1.951,stone);
        block(u+1.736,1.706,0,.713,1.723,1.953,stone);
        if(i===-1)block(u-1.736,1.706,0,.73,1.723,1.953,stone);
        tag('Voussoirs');
        for(let j=0;j<11;j++){
          const key=j===5;
          loft([j+.017,j+.983].map(n=>{
            const a=PI*n/11,l=cos(a),h=sin(a);
            return [[1.292,.912],[1.292,key?1.22:1.101],[key?1.731:1.642,key?1.22:1.101],[key?1.731:1.642,.912]]
              .map(([r,b])=>[u+l*r,1.706+(r-.184)*h,b]);
          }),key?sand:[stone,sand,stone,0xc3a292][j%4]);
        }
        tag('Pendant');
        rod([u,2.899,-.033],[u,2.57,-.033],.027,iron);
        lantern(u,2.313,-.033,.88,true,false);
      }
      tag('Cornice');
      block(0,3.388,-.425,11.32,.186,3.27,stone,.054);
      block(0,3.553,-.435,11.44,.115,3.43,sand,.04);
      for(const h of [3.845,4.482])rod([-5.34,h,1.14],[5.265,h,1.14],.053,bronze);
      for(let j=0;j<=12;j++){
        const u=(j-6)*.871;
        turn(u,3.64,1.14,[[0,.106],[.803,.066],[.923,.111]],j%4?iron:gold,6);
      }
      tag('Landing');
      for(let i=0;i<4;i++){
        const a=5.927+i*.966;
        block(a,0,1.161,.276,3.257-i*.614,.269,stone,.051);
        block(a,3.234-i*.614,1.161,.389,.136,.339,sand,.047);
      }
      tag('Stairs');
      for(let j=0;j<18;j++){
        const h=(18-j)*3.668/18,a=5.644+.288*(j+.5);
        block(a,-.1,0,.289,h+.062,2.243,ash);
        block(a,h-.073,0,.336,.073,2.363,j%3?stone:sand);
      }
      for(const d of S){
        rod([5.244,4.48,1.105*d],[10.958,.917,1.105*d],.064,gold);
        for(let j=0;j<7;j++){
          const a=5.72+j*.854;
          rod([a,3.53-j*.604,d*1.105],[a,4.189-j*.529,d*1.105],.055,iron);
        }
      }
    }
    arcade('Quay',10.427,-2.62,-p,1);
    arcade('West',-10.6,-1.47,p,.879);
    // SKIFF • x along keel, sheer and floor independently surveyed in the design plane.
    at('Skiff',5.827,-1.065,-2.613,.594);batch='skiff';
    tag('Strakes');
    const hull=[[-2.35,.043,.953,.841],[-2.2,.263,.842,.36],[-1.95,.49,.747,.017],
      [-1.56,.711,.632,-.147],[-.988,.833,.565,-.195],[-.323,.896,.506,-.165],
      [.329,.889,.522,-.147],[1.049,.781,.583,-.082],[1.684,.565,.676,.093],
      [2.043,.31,.802,.392],[2.25,.04,.941,.824]];
    const rib=[[.041,0],[.406,.138],[.713,.345],[.888,.549],[.966,.771],[1,1]];
    function pl(j,l,d,add=0,dy=0){
      const [x,w,s,b]=hull[j],[u,t]=rib[l];
      return [x,b+(s-b)*t+dy,d*(w*u+add)];
    }
    for(const d of S){
      tag('Strakes');
      for(let i=0;i<5;i++){
        const rows=hull.map((a,j)=>[pl(j,i,d,.021),pl(j,i+1,d,.033),pl(j,i+1,d,-.01),pl(j,i,d,-.01)]);
        loft(d===-1?rows:rows.reverse(),[umber,wood,oak,wood,cu][i]);
        if(i>1)run(hull.map((a,j)=>pl(j,i,d,.036)),.014,umber,4);
      }
      tag('Gunwale');
      run(hull.map((a,j)=>pl(j,5,d,.011)),.065,bronze,7);
      run(hull.map((a,j)=>pl(j,5,d,.019,.045)),.024,gold,5);
      tag('Frames');
      for(let j=2;j<9;j+=2)run(rib.map((a,i)=>pl(j,i,d,-.019)),.041,umber,5);
    }
    tag('Bilge');
    // The canal remains continuous below the boat. These planks back the visible interior.
    const floor=hull.map(([x,w,s,b])=>[x,max(.128,b+.051),w*(b>.091?.34:.692)]);
    for(let j=0;j<4;j++){
      loft(floor.map(([x,y,w])=>{
        const a=w*(j*.5-1),b=a+w*.5;
        return [[x,y-.058,b],[x,y-.058,a],[x,y,a],[x,y,b]];
      }),j%2?wood:0x704032);
    }
    tag('Keel');
    run(hull.map(([x,w,s,b])=>[x,b,0]),.071,umber,6);
    for(const j of [3,5,7]){
      const [x,w,s]=hull[j];
      block(x,s-.19,0,.313,.068,w*1.891,oak,.032);
    }
    tag('Stem');
    const stem=[[-1.57,-.149,0],[-1.99,.021,0],[-2.267,.386,0],[-2.36,.951,0],
      [-2.313,1.263,0],[-2.397,1.515,0],[-2.604,1.572,0],[-2.731,1.465,0]];
    run(stem,[.092,.082,.096,.105,.094,.084,.071,.047],bronze,7);
    for(const h of [.794,.967,1.276])turn(-2.34,h,0,[[0,.121],[.065,.118]],gold,7);
    rod([-2.724,1.487,0],[-2.724,1.311,0],.024,iron);
    lantern(-2.724,1.135,0,.588);
    tag('Rig');
    const mast=[0,3.669,0];
    rod([0,-.116,0],mast,[.091,.045],wood,8);
    egg(...mast,.095,.102,.095,gold);
    const peak=[1.926,3.305,.03];
    rod([-.135,2.788,0],peak,.043,bronze);
    for(const q of [[-2.33,1.264,0],[2.21,.97,0]])rod(q,mast,.018,cord,4);
    rod(peak,[1.72,.588,0],.017,cord,4);
    tag('Sail');
    const sail=seq(7,(i,t)=>[.077+1.768*t,2.875+.403*t-.108*sin(t*PI),.085]);
    loft(seq(5,(i,t)=>sail.map(([x,y,z],j)=>[x*(1-.83*t),y*(1-t)+t*(.971+.292*j/6),z+.394*sin(t*PI)*sin(PI*j/6)])),[brick,cream,cream,sand],0,1);
    run(sail,.027,cord);
    run([sail[6],[.292,1.274,.085]],.026,cord);
    tag('Scroll');
    // A pair of painted spirals, lifted a hair above the strake at four keel stations.
    for(const d of S){
      run(seq(19,(i,t)=>{
        const h=7.1*t,r=.168*t+.023,x=-1.396+r*cos(h),y=.292+r*sin(h);
        const q=hull.findIndex(a=>a[0]>x),u=hull[q-1],v=hull[q];
        const b=mix(u,v,(x-u[0])/(v[0]-u[0])),f=(y-b[3])/(b[2]-b[3]);
        const j=rib.findIndex(a=>a[1]>f),[m,k]=rib[j-1];
        return [x,y,d*(b[1]*(m+(rib[j][0]-m)*(f-k)/(rib[j][1]-k))+.054)];
      }),.025,patina,4);
      run(hull.slice(1,10).map(([x,w,s])=>[x,s-.119,d*(w+.027)]),.031,gold,4);
    }
    for(const j of [0,10]){
      const [x,w,s,b]=hull[j];block(x,b,0,.084,s-b+.03,2*w+.064,oak);
    }
    tag('Freight');
    barrel(-.864,.123,.07,.87);barrel(1.377,.08,.019,.69);
    const cleats=[world(stem[3]),world(pl(6,5,-1))];
    at('Moor',0,0,0);
    for(const [j,z] of [-.792,-2.72].entries()){
      tag('Bitts');bollard(3.256,.063,z);
      tag('Hawsers');
      run(seq(12,(i,t)=>{
        const [x,y,a]=mix([3.288,.314,z],cleats[j],t);
        return [x,y-sin(t*PI)*(j?.276:.205),a];
      }),.034,cord,6);
    }
    // HOUSE • curved eave to high ridge, lower mansard, or convex barrel profile.
    function house(name,x,y,z,t,w,h,depth,kind,col,far=false){
      at(name,x,y,z,t);
      tag('Facades');
      const D=depth/2,b=min(.27,w*.098);
      loft([rect(0,-.81,0,w-.163,depth-.119,b),rect(0,h,0,w,depth,b)],col);
      if(!far){
        block(0,h-.23,0,w+.171,.16,depth+.172,umber,.16);
        for(const d of S)block(d*(w/2-b),-.146,D-.07,.122,h,.129,wood);
      }
      tag('Roof');
      const rise=w*[.46,.65,.38,.81][kind],over=D+.297;
      const profile=[[[0,1],[.39,.74],[.76,.303],[1,.151],[1.094,.182]],
        [[0,1],[.531,.808],[.811,.551],[.962,.121],[1.092,.083]],
        [[0,1],[.438,.919],[.745,.713],[.959,.383],[1.107,.197]],
        [[0,1],[.342,.464],[.713,.166],[1,.082],[1.083,.112]]][kind];
      const contour=profile.slice(1).reverse().map(([u,v])=>[-u,v]).concat(profile);
      const roof=(z,lift)=>contour.map(([u,v])=>[u*w*.5,h-.242+v*rise+lift,z]);
      const front=roof(over,.082);
      loft(roof(over,0).map(([x,y,z])=>[[x,y,z],[x,y,-z],[x,y+.084,-z],[x,y+.084,z]]),
        [patina,brick,blue,sea][kind]);
      for(const d of S){
        const edge=roof(d*D,0),wall=edge.map(([a])=>[a,h-.268,d*D]);
        sheet(...(d>0?[wall,edge]:[edge,wall]),col);
      }
      if(!far){
        run(front,.076,cu,5);

        for(const d of S)rod([d*w*.504,h-.093,D],[d*w*.504,h-.093,-D],.112,sea);
        if(kind!==2){
          block(-.272*w,h+.041,-.42,.441,.78*rise,.534,brick,.047);
          block(-.272*w,h+rise*.78,-.42,.57,.155,.656,sand,.053);
        }
      }
      if(!far){
        // A contrasting inset gable and king post cast a deeper shadow over the windows.
        const peak=roof(D+.052,-.026);
        sheet(peak.map(([x])=>[x,h-.255,D+.052]),peak,kind%2?wood:sea);
        for(const d of S)rod([d*w*.422,h-.159,D+.141],[d*.366,h-.159+.39*rise,D+.141],.064,oak,4);
        block(0,h-.352,D+.126,w+.168,.123,.23,bronze);
      }
      tag('Dormer');
      if(rise>1.3)sash(0,h-.126,D+.079,.5,.801,honey,far?0:1);
      tag('Windows');
      const bays=w>3.7?3:2;
      for(let j=0;j<min(far?2:3,Math.floor(h/1.683));j++){
        const v=h-1.482-1.66*j;
        const tint=()=>[honey,0xffcf80,blue,0xee8b54,0xffdd9d,ink][Math.floor(rng()*6)];
        for(let i=0;i<bays;i++)sash((i-(bays-1)/2)*w/(bays+.556),v,D+.02,.598,.963,tint(),far||j>=2?0:1);
        if(!far){
          if(!j)block(0,v-.234,D,w-.091,.211,.436,wood);
          for(const d of S)local(d*(w*.5+.013),v,0,d*p,1,()=>sash(0,0,0,.587,.951,tint(),0));
        }
      }
    }
    // Terraces recede independently, preserving the field behind the lantern.
    for(const d of S){
      at('Wharf'+d,0,0,0);
      tag('Embankment');
      block(d*13.623,-1.839,-2,10.842,1.819,24.38,slate,.514);
      block(d*13.661,-.171,-2,11.154,.191,24.34,stone,.476);
      for(let j=0;j<24;j++)block(d*8.224,-.398,j-13.59,.48,.458,.977,j%3?ash:stone);
      for(let j=0;j<4;j++)lamp(d*8.327,.037,-7.435+j*4.49,.911,true,false);
      // Deep open undercroft. Only a narrow shelf carries the upper lane.
      block(d*13.411,3.353,-3.824,4.498,.331,13.893,ash,.129);
      for(let j=0;j<4;j++){
        const z=d===1?-7.825+j*3.47:-6.045+j*3.05;
        block(d*13.285,.012,z,4.36,3.38,.589,slate,.137);
        if(j===3)break;
        local(d*15.501,0,z+1.609,-d*p,1,()=>{
          sash(0,.391,.122,1.798,2.374,j===1?0x8be4c4:honey,2);
          for(const a of S)block(a*.554,.36,.176,.066,1.934,.076,umber);
          block(0,.025,.291,2.6,.24,.698,oak);
        });
        barrel(12.105*d,.017,z+.443,.992);
      }
      block(d*17.67,-1.84,-2,4.094,7.98,25.961,slate,.27);
      for(let i=0;i<4;i++){
        const a=i+(d===1?1:0);
        house('Lane'+d+'.'+i,d*13.179,3.676,-8.112+i*3.403,-d*p,3.304,[3.45,5.13,3.72,4.68][a%4],3.24,a%4,[ash,sand,stone,brick][a%4]);
      }
      for(let i=0;i<6;i++)house('Upper'+d+'.'+i,d*17.721,6.136,-12.728+i*4.622,-d*p,4.599,4+rng()*4,4.53,(i+2)%4,i%2?stone:ash,true);
      for(let j=0;j<3;j++){
        const x=d*(5.529+j*4.46);
        house('End'+d+'.'+j,x,0,-16.552+.558*j,-d*(.66-.183*j),4.217,3.613+rng()*2.017,4.285,(j+2+(d>0?1:0))%4,[stone,brick,sand][j]);
        house('Hill'+d+'.'+j,x+d*2.03,0,-20.47,-d*.11,5.18,5.2+rng()*3.42,4.213,(j+2)%4,j%2?brick:ash,true);
      }
      at('Cupola'+d,d*9.652,0,-14.921,.19*d);
      tag('Rotunda');
      const h=d>0?6.436:8.827;
      turn(0,0,0,[[-.09,1.524],[h-1.886,1.54],[h-1.673,1.737],[h-1.537,1.683],[h,1.317]],
        [brick,sand,gold,sea],9,0,false);
      turn(0,h,0,[[0,1.591],[.184,1.773],[.419,1.399],[1.007,1.473],[1.61,1.106],[2.034,.456],[2.763,.109],[3.32,.048]],
        [cu,gold,patina,sea,jade,cu,gold],12);
      for(let j=-2;j<3;j++)local(0,h-1.534,0,j*.643,1,()=>sash(0,0,1.624,.546,1.175,honey,1));
      egg(0,h+3.33,0,.15,.187,.15,gold);
      house('Corner'+d,d*11.922,0,8.904,-d*1.87,4.51,6.438,4.114,2,stone);
    }
    // Flared textile with two rolled margins and a scalloped skirt over counter.
    function stall(name,x,y,z,t,k,tint){
      at(name,x,y,z,t,k);
      tag('Frame');
      for(const d of S){
        turn(d*1.49,0,0,[[0,.131],[.164,.106],[2.42,.069],[2.597,.139]],wood,7);
        run([[d*1.49,1.86,0],[d*1.49,2.213,.544],[d*1.49,2.397,1.166]],.048,bronze,5);
        run([[d*1.49,2.384,1.036],[d*1.28,2.369,1.037],[d*1.21,2.247,1.036]],.032,gold,5);
        lantern(d*1.214,2.003,1.036,.67,true,false);
      }
      tag('Awning');
      const awn=u=>[[-1.11,2.376],[-.871,2.474],[-.42,2.867],[-.19,2.949],
        [.219,2.651],[.828,2.447],[1.24,2.434],[1.394,2.525]].map(([v,h])=>[u,h+.13*(u/1.78)**2,v]);
      for(let i=0;i<9;i++){
        const x=(i-4.5)*.394,c=i%3?tint:cream;
        sheet(awn(x+.394),awn(x),c);
        const top=seq(5,(j,t)=>awn(x+t*.394)[7]);
        sheet(top.map(([u,v,z],j)=>[u,v-.116-.141*sin(j*PI/4),z]),top,c);
      }
      for(const d of S)run(awn(1.773*d),.058,gold,5);
      run(seq(10,(j,t)=>awn(3.546*t-1.773)[7]),.044,cu,5);
      tag('Counter');
      block(0,0,.296,2.849,.86,.805,sea,.084);
      block(0,.808,.296,3.096,.146,1.014,oak,.063);
      for(let j=-2;j<=2;j++){
        const x=j*.426;
        turn(x,.948,.466,[[0,.129],[.125,.166],[.231,.152],[.299,.069],[.389,.072],[.411,.089]],
          [patina,cu,bronze,jade,cu,brick,blue][j+3],7);
        turn(x,1.335,.466,[[0,.091],[.058,.083]],gold,6);
      }
    }
    stall('Awning',8.628,.008,1.924,-p,.772,red);
    stall('Spice',-8.808,.008,-3.132,p,.819,jade);
    stall('Tea',-8.71,.003,1.216,p,.719,brick);
    // FIGURES • local +Z is the gaze. Boots have a toe, bent arms are swept through a cuff.
    const russet=0x9a3e26,bark=0x482733,peach=0xf1a378,sienna=0xa8583c,linen=0xffd692;
    function shoe(x,y,z,c){
      turn(x,y,z,[[0,.106,.183,0,.048],[.047,.113,.188,0,.051],[.126,.106,.154,0,.044],
        [.184,.092,.096],[.262,.099,.085],[.288,.114,.104]],[ink,c,c,c,oak],7);
    }
    function arm(a,b,c,r,col,skin){
      run([a,mix(a,b,.411),b,mix(b,c,.742),mix(b,c,.874)],[r,r*1.126,r*.892,r*.702,r*.799],col,7);
      rod(mix(b,c,.727),mix(b,c,.881),r*.826,oak,7);
      egg(...c,r*.7,r*.67,r*.718,skin,6);
    }
    function face(y,z,skin,hair,kind){
      local(0,y,z,0,1,()=>{
        turn(0,0,0,[[-.209,.067,.088,0,.055],[-.143,.156,.159,0,.034],[-.037,.214,.202,0,.014],
          [.086,.213,.194],[.177,.159,.162],[.21,.081,.099]],skin,10);
        turn(0,0,-.041,[[-.13,.192,.118],[.009,.243,.177],[.152,.229,.208],[.225,.161,.156],[.252,.068,.093]],hair,9);
        for(const d of S){
          egg(.195*d,-.029,.026,.046,.054,.044,skin,6);
          if(kind!==0)egg(d*.201,-.091,.056,.021,.032,.024,gold,5);
          egg(.083*d,.006,.197,.038,.045,.02,cream,6);
          egg(.082*d,.007,.213,.023,.034,.013,ink,6);
          egg(.077*d,.021,.227,.008,.01,.006,white,5,1);
          run([[.042*d,.064,.209],[.089*d,.079,.194],[.131*d,.058,.169]],.013,hair);
        }
        egg(0,-.04,.218,.048,.045,kind?.042:.069,skin,7);
        run([[-.049,-.092,.193],[-.009,-.11,.196],[.033,-.105,.195],[.064,-.086,.19]],.009,bark,4);
        if(kind===0){
          turn(0,0,0,[[-.362,.045,.054,0,.22],[-.279,.146,.11,0,.18],[-.131,.22,.186,0,.083],[-.072,.218,.141,0,.023]],sand,8);
          for(const d of S){
            run([[0,-.081,.249],[.074*d,-.086,.271],[.139*d,-.102,.218],[.181*d,-.062,.196]],[.036,.051,.035,.01],cream,6);
            rod([.059*d,-.199,.21],[.086*d,-.393,.231],[.082,.021],cream,6);
          }
          turn(0,0,0,[[.089,.227],[.153,.256],[.174,.229],[.229,.229,.249,.029],[.301,.129,.149,.063]],
            [gold,jade,sea,patina],10);
          egg(0,.334,0,.064,.062,.063,red);
          turn(0,.095,.154,[[0,.193,.115],[.022,.215,.154],[.044,.194,.113]],[gold,sea],9);
          rod([0,.209,.204],[0,.209,.252],[.052,.039],gold,8);
        }else if(kind===1){
          for(const d of S){
            egg(.134*d,.139,.125,.121,.092,.091,hair);
            egg(.176*d,.169,-.11,.158,.147,.147,hair);
            rod([.087*d,.185,.145],[.091*d,.198,.209],.072,gold,8);
            rod([.091*d,.198,.2],[.091*d,.199,.219],.055,sea,8);
          }
          egg(-.105,.324,-.141,.186,.166,.183,hair,8);
          hoop(-.105,.226,-.128,.162,.026,gold,9);
        }else{
          turn(0,0,0,[[.08,.226],[.145,.241],[.181,.226]],patina,10);
          for(const d of S)egg(.191*d,.178,-.161,.179,.17,.171,hair,8);
          egg(.128,.104,.159,.066,.059,.047,gold);
        }
      });
    }
    at('Keeper',2.24,0,1.08,-.676,1.042);
    tag('Boots');
    for(const d of S){
      shoe(d*.165,.014,d*.099,umber);
      run([[d*.165,.265,d*.099],[d*.167,.451,.084+d*.089],[d*.132,.794,0]],
        [.105,.147,.163],wood,7);
    }
    tag('Peacoat');
    turn(0,0,0,[[.523,.425,.316],[.568,.431,.323],[.89,.356,.277,0,.027],[1.073,.399,.346,0,.03],
      [1.302,.381,.264],[1.396,.282,.204],[1.424,.169,.162]],[gold,sea,blue,blue,blue,sea],10);
    turn(0,0,.03,[[.818,.389,.317],[.934,.383,.333]],umber,10);
    block(0,.819,.353,.142,.112,.036,gold,.013);
    for(const d of S)for(const y of [.991,1.134,1.261])egg(.126*d,y,y>1.2?.27:.346,.025,.026,.024,gold,5);
    tag('Collar');
    for(const d of S){
      const lapel=[[.149,1.407,.008],[.286,1.36,.138],[.269,1.294,.211],[.191,1.31,.257],[.201,1.254,.26],[.042,1.101,.361]];
      const hem=lapel.map(([x,y,z])=>[d*x,y,z]);
      const fold=hem.map(([x,y,z])=>[x*.341,y+.038,z+.046]);
      sheet(...(d<0?[fold,hem]:[hem,fold]),sea);
      run(hem,.012,gold,4);
    }
    batch=Actors.key('Keeper','rope',world([-.32,1.26,0]));
    tag('Sleeves');
    arm([-.322,1.262,0],[-.495,.991,.119],[-.339,1.176,.394],.148,sea,wood);
    batch='solid';
    arm([.306,1.282,0],[.462,1.027,-.076],[.44,.751,.027],.144,blue,wood);
    batch=Actors.key('Keeper','head',world([0,1.39,.07]),'',frame[3]);tag('Beard');
    face(1.534,.107,peach,stone,0);
    batch=Actors.key('Keeper','rope',world([-.32,1.26,0]));tag('Hank');
    for(const dx of [-.046,.028,.102])
      run(seq(16,i=>[-.385+dx+.14*cos(tau*i/16),1.134+.421*cos(tau*i/16),.017+.323*sin(tau*i/16)]),.051,cord,6,0,true);
    shade(0,.024,0,.751,.497);
    at('Seller',8.46,.015,2.93,-1.69,1.045);
    function seller(){
      tag('Skirt');
      for(const d of S){
        shoe(.114*d,.013,.081*d,umber);
        rod([d*.114,.241,.081*d],[d*.122,.661,0],.084,wood);
      }
      turn(0,0,0,[[.351,.313,.253],[.411,.327,.276],[.655,.26,.203],[.872,.163,.134],
        [1.083,.224,.183,0,.038],[1.208,.227,.15],[1.289,.112,.117]],
        [gold,brick,red,jade,jade,cream],9);
      tag('Apron');
      loft([[.448,.23,.27],[.639,.18,.224],[.868,.156,.146],[1.043,.11,.229]].map(([h,w,z])=>
        [[w,h,z-.09],[.56*w,h,z],[0,h-.021,z+.016],[-.56*w,h,z],[-w,h,z-.09]].reverse()),linen,0,1);
      turn(0,.843,0,[[0,.195,.179],[.089,.19,.175]],wood,9);
      tag('Kerchief');
      turn(0,0,.049,[[1.132,.169,.203],[1.265,.261,.227],[1.329,.188,.186]],[jade,patina],8);
      batch=Actors.key(id,'head',world([0,1.29,.056]),'',frame[3]);tag('Curls');
      face(1.465,.108,peach,russet,1);
      batch=Actors.key(id,'cup',world([0,1.17,0]),'',frame[3]);tag('Sleeves');
      arm([.199,1.161,0],[.266,.911,.092],[.108,1.042,.333],.099,cream,peach);
      arm([-.188,1.181,0],[-.317,.963,.158],[-.086,1.062,.34],.096,linen,peach);
      tag('Cup');
      turn(0,1.007,.375,[[0,.071],[.031,.076],[.145,.092],[.163,.095]],[bronze,sea,gold],8);
      batch='solid';shade(0,.018,0,.481,.526);
    }
    tag('Cloak');
    turn(0,0,0,[[.02,.198],[.811,.23],[1.051,.367],[1.238,.197]],[umber,sea,blue],7);
    batch=Actors.key('Seller','head',world([0,1.225,0]),'',frame[3]);
    egg(0,1.406,.024,.191,.221,.199,peach,7);
    turn(0,1.419,0,[[0,.221],[.11,.224],[.38,.05,.077,-.096]],red,7);
    batch=Actors.key('Seller','wave',world([.24,1.08,0]));
    arm([.24,1.083,0],[.408,.97,.136],[.476,1.293,.179],.108,sea,peach);
    at('Poet',3.229,0,-2.208,.996,.969);
    tag('Seat');
    barrel(0,.009,0,.964);
    tag('Legs');
    for(const d of S){
      const x=.116*d,z=.492+d*.046;
      run([[x,.824,0],[x,.824,.321],[x,.759,z],[x,.424,z+.068*d]],[.126,.114,.099,.08],blue,7);
      shoe(x,.205,z+.081*d,umber);
    }
    tag('Cape');
    turn(0,0,0,[[.769,.336,.282,0,-.033],[.801,.34,.281,0,-.033],[.944,.267,.207,0,.011],
      [1.203,.208,.18,0,.051],[1.286,.151,.139,0,.079]],[cream,cu,brick,red],10);
    turn(0,1.215,.096,[[0,.211,.174],[.046,.241,.196],[.112,.172,.14]],[oak,gold],9);
    batch=Actors.key('Poet','write',world([0,1.17,.12]));tag('Hands');
    for(const d of S)arm([.155*d,1.177,.121],[.219*d,.992,.197],[.091*d,.982,.426],.078,cu,sienna);
    batch=Actors.key('Poet','head',world([0,1.29,.1]),'',frame[3]);tag('Puffs');face(1.452,.155,sienna,bark,2);
    // A second vendor works the near kiosk, eyes turned toward the ferryman.
    at('Host',2.951,.014,4.118,-1.936,1.011);seller();
    at('Kiosk',3.295,0,4.195,-p);
    tag('Tray');barrel(0,.007,.786,1.201);barrel(-.69,.004,.191,.924);
    tag('Parasol');
    rod([0,0,-.322],[0,2.964,-.322],.054,wood);
    const umbrella=(a,r,h)=>[r*cos(a),h,r*sin(a)-.322];
    for(let i=0;i<12;i++){
      const f=j=>[[.025,2.971],[.436,2.858],[1.066,2.508],[1.231,2.477],[1.204,2.353]].map(([r,h])=>umbrella(j*PI/6,r,h));
      sheet(f(i+1),f(i),i%3?jade:cream);
      if(!(i%3))run(f(i).slice(0,4),.024,gold,4);
    }
    lantern(0,2.081,.809,.668);
    rod([0,2.754,-.322],[0,2.336,.813],.032,gold);
    // TRAM • continuous clipped saloon, overlapping waist, brass rim and curved clerestory.
    at('Tram',live?0:-1.933,live?.139:0,live?-5.49:-.832);
    batch='ninth';
    tag('Truck');
    fx('ninthShadow',world([0,.085,0]),1.346,2.218,.83);
    for(const d of S)for(const i of S){
      rod([d*.498,.354,i*.988],[d*.849,.354,i*.988],.292,ink,12);
      rod([d*.844,.354,i*.988],[d*.873,.354,i*.988],.151,cu,10);
    }
    tag('Enamel');
    const body=[[.378,1.623,2.956,.275],[.48,1.824,3.126,.31],[.594,1.861,3.167,.316],
      [.662,1.887,3.189,.323],[.76,1.843,3.142,.305],[1.139,1.893,3.208,.327],
      [1.205,1.889,3.199,.316],[1.365,1.881,3.175,.32],[1.414,1.953,3.258,.34],
      [1.48,1.939,3.23,.331],[1.528,1.831,3.146,.328],[2.246,1.778,3.091,.331],
      [2.351,1.947,3.261,.327],[2.41,2.044,3.356,.348],[2.511,2.059,3.371,.338],
      [2.616,1.888,3.18,.348],[2.719,1.443,2.836,.292]];
    loft(body.map(([y,w,d,b])=>rect(0,y,0,w,d,b)),[ink,umber,gold,bronze,red,cu,red,umber,gold,bronze,ink,red,cu,gold,sea,jade]);
    tag('Clerestory');
    loft([[2.712,1.112,2.522],[2.847,1.118,2.537],[2.899,1.316,2.721],[2.97,1.167,2.536],[3.032,.551,2.21]]
      .map(([h,w,d])=>rect(0,h,0,w,d,.18)),[honey,bronze,sea,patina],.33);
    for(const d of S)for(let j=-2;j<=2;j++)block(d*.561,2.691,j*.43,.059,.19,.075,bronze);
    tag('Windows');
    function pane(x,z,w,c){
      block(x,1.551,z,w,.662,.043,oak,.016);
      block(x,1.605,z+.023,w-.096,.564,.039,c,.015,.96);
      block(x,2.027,z+.055,w-.039,.041,.039,bronze);
      block(x,1.568,z+.05,.032,.609,.026,bronze);
      run([[-.498,2.164],[-.356,2.226],[0,2.257],[.356,2.226],[.498,2.164]]
        .map(([u,y])=>[x+u*w,y,z+.046]),.027,gold,5);
      block(x,1.542,z+.041,w+.024,.052,.129,cu,.023);
    }
    for(const i of S){
      pane(i*.309,1.564,.583,honey);
      local(.746*i,0,1.406,i*PI/4,1,()=>pane(0,.037,.396,0xf98549));
      local(.908*i,0,0,i*p,1,()=>{
        for(let j=0;j<4;j++)pane(-.921+j*.609,0,.574,j%2?honey:cream);
        for(let j=0;j<3;j++)block(-.664+j*.657,.805,.045,.528,.264,.039,0xad2131,.014);
        for(const d of S)rod([d*1.142,.686,.114],[d*1.142,1.47,.113],.035,gold);
        block(0,.377,.043,2.552,.066,.247,bronze,.031);
      });
    }
    tag('Headlamp');
    for(const [z,r,c,e] of [[1.576,.352,ink],[1.68,.321,cu],[1.75,.283,gold],[1.81,.247,white,1]])
      rod([0,1.065,z],[0,1.065,z+.104],[r,r*.971],c,20,e);
    fx('ninthLight',world([0,1.062,1.936]),1.191,0xff9838,.73);
    for(const d of S){
      rod([.603*d,.835,1.544],[.603*d,.835,1.677],.113,bronze,10);
      rod([.603*d,.835,1.675],[.603*d,.835,1.719],.081,white,10,1);
      run([[d*.089,1.181,1.689],[d*.453,1.314,1.627],[d*.686,1.268,1.559]],.033,lip,5);
      run([[d*.153,3.027,-.892],[d*.214,3.408,.337],[d*.213,3.82,-.568]],.038,bronze,5);
    }
    rod([-.499,3.825,-.568],[.498,3.825,-.568],.054,iron);
    run([[-.894,.49,1.279],[-.614,.475,1.706],[0,.475,1.755],[.614,.475,1.706],[.894,.49,1.279]],.113,ink,7);
    tag('Crest');
    egg(0,2.55,1.685,.271,.267,.096,bronze,9);
    egg(0,2.55,1.733,.229,.226,.083,sea,9);
    run([[-.131,2.579,1.812],[0,2.498,1.824],[.131,2.579,1.812]],.022,lip);
    block(0,2.466,1.812,.294,.158,.031,gold);
    // BOARDWALK • chamfered granite nosings, inset edge timbers and articulated running rails.
    at('Pier',0,0,0);
    tag('Stringers');
    for(const i of S){
      block(i*3.253,-.585,2.624,.511,.512,11.081,umber,.108);
      block(i*3.451,-.435,2.624,.191,.121,11.071,bronze,.042);
      for(let j=0;j<9;j++){
        const z=7.918-j*1.321;
        turn(i*3.416,-1.615,z,[[0,.211],[1.585,.181],[1.713,.219],[1.784,.158]],[wood,sea,gold],7);
        if(i===1&&z<3.19)continue;
        turn(i*3.39,j===2?-1.28:.141,z,[[0,.101],[.667,.062],[.811,.097]],[iron,bronze,gold],7);
        if(j<8&&(i===-1||z>4.49)){
          run(seq(7,(n,t)=>[i*3.39,(j===1||j===2?-.4:.827)-.161*sin(t*PI),z-t*1.32]),.032,cord,4);
        }
      }
    }
    tag('Paving');
    block(0,-.391,2.646,7,.278,11.2,wood,.106);
    const planks=[0xac6649,0x985442,0x965042,0x99533c,0xa65c42];
    // The eased arris catches a narrow strip of light. Two iron flush fasteners straddle the scarf.
    function board(x,z,w,c){
      loft([rect(x,-.109,z,w,.36),rect(x,-.016,z,w,.36),rect(x,.001,z,w-.024,.335)],[wood,c]);
    }
    for(let j=0;j<30;j++){
      const z=8.053-j*.37;
      board(-1.788,z,3.095,planks[j%5]);
      const split=1.145+(j%3)*.569;
      board((split-.226)/2,z,split+.226,planks[(j+2)%5]);
      board((split+3.35)/2,z,3.323-split,planks[(j+3)%5]);
      for(const x of [-.313,-.157,split-.072,split+.083,3.107]){
        const arc=d=>[[-.016,.008],[0,.018],[.016,.008]].map(([u,h])=>[x+u,.004,z+d*h]);
        sheet(arc(1),arc(-1),umber);
      }
      for(const i of S)block(i*3.389,-.161,z,.364,.218,.36,j%3?ash:stone);
    }
    for(const i of S){
      for(const z of [6.61,2.48,-2.631]){
        if(i===1&&z<5)continue;
        lamp(i*3.212,.041,z,1.017);
      }
      lamp(i*1.815,.013,-3.026,.941,true);
      lamp(i*1.827,.048,-9.443,.857,live);
    }
    tag('Gauge');
    // The transfer table carries the tram and nine sleepers sideways.
    // The approach curves behind the table, never underneath a wheel.
    const path=z=>live?-1.928*View.ease(max(0,min(1,(z-1.33)/4.38))):-1.928;
    const height=z=>z< -2.95?.146*(1-((z+6.42)/3.47)**2):0;
    for(let j=0;j<38;j++){
      const z=7.906-.458*j;
      if(live)batch=j>=15&&j<=23?'traverse':'solid';
      block(z< -2.95?0:path(z),height(z)+.002,z,1.644,.033,.162,(!live&&j>=20&&j<24)?honey:umber,0,!live&&j>=20&&j<24?.962:0);
    }
    for(const d of S){
      const rail=(a,b,n,fn,col,e)=>run(seq(n,(_,t)=>{
        const z=a+(b-a)*t;return [fn(z)+.676*d,height(z)+.068,z];
      }),.046,col,6,e);
      if(live){
        rail(8,1.33,19,path,gold,.56);
        batch='traverse';rail(1.33,-2.915,11,()=>0,gold,.56);batch='solid';
      }else rail(8,-2.915,30,path,gold,.13);
      rail(-3.094,-9.855,17,()=>0,live?lip:cu,live?.81:.07);
    }
    // Passenger hall, facing north. Pendant centre and opening match the original ride.
    at('Station',0,0,7.65,PI);
    tag('Door');
    block(0,0,-.36,3.458,2.713,.246,state.keeper?honey:ink,.11,state.keeper?.94:0);
    for(const i of S){
      const x=i*(state.keeper?1.374:.747);
      block(x,.036,-.205,1.383,2.405,.163,jade,.054);
      block(x,.278,-.119,1.211,.634,.061,sea,.027);
      sash(x,1.003,-.117,.842,1.271,state.keeper?honey:blue,2);
      rod([x-i*.573,.941,-.087],[x-i*.573,1.392,.015],.048,gold);
      block(i*2.9,-1.253,-1.06,2.528,5.522,1.924,stone,.278);
      sash(i*2.858,1.138,-.071,.812,2.184,honey,2);
      turn(i*1.68,0,0,[[0,.329],[.262,.284],[.42,.206],[2.174,.188],[2.39,.331],[2.533,.31]],
        [ash,gold,sea,cu,bronze],10);
      lamp(i*2.471,.036,.321,.896);
    }
    tag('Fanlight');
    arch(0,2.44,-.931,1.668,1.673,0,1.753,stone,16,4.511);
    arch(0,2.44,.032,1.554,1.57,.289,.332,bronze,18);
    arch(0,2.44,.205,1.58,1.586,.039,.037,state.keeper?honey:ice,20);
    const fan=seq(19,(i,t)=>[-1.631*cos(t*PI),2.444+1.631*sin(t*PI),-.181]);
    sheet(fan.map(([x])=>[x,2.378,-.181]),fan,blue,.41);
    for(let j=1;j<12;j++)rod([0,2.403,-.097],[1.596*cos(j*PI/12),2.444+1.6*sin(j*PI/12),-.097],.033,gold);
    tag('Portal');
    rod([0,4.15,0],[0,2.949,.71],.039,bronze);
    lantern(0,2.676,.71,.937);
    tag('Canopy');
    for(const d of S){
      for(let i=0;i<3;i++)block(d*(1.053+i*1.436),4.198,.448,.124,.198,1.417,gold);
      run([[d*1.689,3.292,.056],[d*1.693,3.831,.33],[d*1.691,4.19,1.112]],.093,bronze,6);
    }
    block(0,4.402,.994,8.53,.129,.451,cu,.052);
    block(0,4.271,1.103,8.484,.072,.118,gold);
    tag('Portico');
    block(0,4.227,-.357,8.52,.38,3.04,sea,.12);
    for(const d of S){
      arch(d*4.29,2.86,0,1.461,1.135,.19,1.622,stone);
      block(d*5.79,-.938,0,.613,3.91,1.692,ash,.16);
    }
    house('Depot',0,4.508,9.483,PI,7.933,3.98,3.337,2,ash);
    at('Landings',0,0,0);
    tag('Abutments');
    block(0,-1.92,-11.041,5.673,1.909,2.489,ash,.149);
    for(const d of S){
      block(d*8.076,-1.842,-12.791,11.771,1.836,3.586,slate,.21);
      for(let i=0;i<5;i++)block(d*(2.902+i*1.41),-.526,-11.184,1.392,.589,.413,stone,.043);
    }
    for(const x of [2.081,9.201]){
      block(x,-1.58,-10.711,.956,2.83,2.39,ash,.187);
      for(let j=0;j<7;j++)block(x,-.088,-11.884-.302*j,1.383,1.36-j*.18,.299,stone,.046);
      lamp(x,1.27,-11.504,.867);
    }
    for(let i=0;i<3;i++){
      barrel(8.756,0,-6.84+i*.677,.83+rng()*.51);
      barrel(-8.778,0,-8.081+i*.677,.79+rng()*.41);
    }
    tag('Festoons');
    for(const d of S){
      const chain=seq(15,(i,t)=>[d*(2.698+t*7.289),4.416+1.073*t-.836*sin(t*PI),-10.722+8.829*t]);
      turn(d*2.698,0,-10.722,[[0,.121],[4.405,.058],[4.556,.096]],bronze,7);
      run(chain,.024,ink,4);
      for(let i=1;i<14;i+=2){
        const [x,y,z]=chain[i];
        rod([x,y,z],[x,y-.233,z],.017,bronze,4);
        turn(x,y-.399,z,[[0,.054],[.096,.125],[.207,.083]],i%5?honey:ice,6,1);
        glow(x,y-.29,z,.65,i%5?honey:ice,.56);
      }
    }
    for(const [a,b,z,h] of [[-12.6,12.6,5.768,5.349]]){
      const chain=seq(27,(i,t)=>[a+t*(b-a),h+2.344*(2*t-1)**2,z+.517*sin(t*PI)]);
      run(chain,.024,ink,4);
      for(let i=1;i<26;i+=2){
        const [x,y,z]=chain[i];
        rod([x,y,z],[x,y-.233,z],.017,bronze,4);
        turn(x,y-.399,z,[[0,.054],[.096,.125],[.207,.083]],i%5?honey:ice,6,1);
        glow(x,y-.29,z,.65,i%5?honey:ice,.56);
      }
    }
    // Twin festival strings follow the view toward the gallery, missing the clock and the cars.
    for(const d of S){
      const line=seq(19,(i,t)=>[d*4.846*(1-t)+(.25+d*1.799)*t,
        5.696+2.335*t-1.08*sin(t*PI),6.194-17.084*t]);
      run(line,.023,ink,4);
      for(let i=5;i<18;i+=2){
        const [x,y,z]=line[i],c=i===11?ice:white;
        rod([x,y,z],[x,y-.206,z],.028,bronze,4);
        turn(x,y-.391,z,[[0,.039],[.105,.118],[.201,.094],[.244,.053]],[honey,c,cu],6,1);
        glow(x,y-.25,z,.956,c,.56);
      }
    }
    // Horizon • gradients on a segmented sky cup, contour ridges and stratus ribbons.
    at('Sky',0,0,0);
    tag('Vault');
    const sky=[[-13,0xe89c7f],[-1,0xffba82],[5,0xffa66d],[13,0xf17f68],[22,0x664a79],[36,0x222e56],[56,0x111939]];
    loft(sky.map(([h])=>ring(0,h,0,51,51,28)),sky.map(s=>s[1]),2);
    tag('Sun');
    const sol=[20,6.45,-34];
    rod(sol,[19.87,6.413,-33.818],2.401,white,28,2);
    for(let j=0;j<36;j++){
      const a=PI*j/18,y=3+rng()*21,r=4+rng()*6;
      local(43*sin(a),y,43*cos(a),a,1,()=>{
        const f=seq(8,(i,t)=>[(t-.5)*r*1.78,sin(t*PI)*(.44+rng()*1.04),0]);
        sheet(f.map(([x,h])=>[x,-.15-h*.179,0]),f,y>15?0x69527b:0xd27d7d,2);
      });
    }
    tag('Ridge');
    for(const [r,h,c] of [[38,5.878,0x946989],[32,3.616,0x655776],[26,1.814,0x514b6c]]){
      const tops=seq(93,(i,t)=>[sin(tau*t)*r,h*(.78+.435*cos(t*PI*11)+rng()*.511),cos(tau*t)*r]);
      tops[92]=tops[0];
      sheet(tops,tops.map(([x,y,z])=>[x,-2,z]),c,2);
    }
    at('Sea',0,0,0);
    tag('Basin');
    const surf=seq(19,(i,t)=>seq(25,(j,u)=>[(u-.5)*56,-1.066+.023*sin(j+3*i),t*40-21]));
    loft(surf.reverse(),[0x176475,0x1e676e,0x1a7076,0x1c5f6b,0x175968,0x165869],.45,1);
    tag('Streamers');
    for(let j=0;j<399;j++){
      const x=(rng()-.5)*23,z=rng()*23-13,w=.061+rng()*.664,d=.015+rng()*.044;
      if(abs(x)<(z< -3?1.933:3.47))continue;
      const c=abs(x-5.01)<.64||abs(x+6.84)<.56||rng()<.076?honey:rng()<.45?0x4b9e9c:0x538397;
      sheet([[x-w,-1.031,z],[x,-1.029,z+d]],[[x-w*.191,-1.039,z-d],[x+w*.457,-1.037,z-.014]],c,.725);
    }
    tag('Reflections');
    for(const [x,z,c] of [[7.71,-7.435,honey],[7.57,-3.085,honey],[7.29,1.958,0xff9453],
      [3.987,-1.129,honey],[2.513,-7.882,ice],[-7.392,-3.491,honey],[-7.693,1.963,lip]]){
      for(let i=0;i<32;i++){
        const a=x-Math.sign(x)*rng()*1.889,b=z+(rng()-.5)*.844,w=.065+rng()*.211,h=.028+rng()*.037;
        sheet([[a-h,-1.011,b-w],[a-h,-1.021,b+.019]],[[a+h,-1.013,b+.044],[a,-1.018,b+w]],i%3?c:oak,.723);
      }
    }
    tag('Tide');batch='tide';
    for(let j=0;j<124;j++){
      const x=(j%2?-1:1)*(2.375+rng()*5.441),z=rng()*17.3-10.81,w=.078+rng()*.4;
      sheet([[x-w,-1.019,z],[x,-1.019,z+.019]],[[x,-1.018,z-.015],[x+w,-1.018,z-.016]],j%4?0x63b5ae:lip,.78);
    }
    at('Gulls',0,0,0);batch='flock';tag('Wings');
    for(const [x,y,z] of [[4.764,4.62,-8.617],[5.476,4.98,-8.93],[-3.861,6.25,-8.216]]){
      const line=[[-.521,.084],[-.278,.145],[0,0],[.252,.169],[.48,.113]].map(([u,h])=>[u+x,y+h,z-.211*abs(u)]);
      sheet(line,line.map(([x,y,z],i)=>[x,y-(i%2?.096:.014),z+.138]),cream,.821);
    }
  }
  // Compile the verified section rings once on a scene change. No texture, light or FBO allocation.
  // Two 3-bit sky visibility samples per character, in construction order.
  const skyAccess='SSSSSSJSMcRJJKLjaRjJLbccJJJJKRSkZJSbTSRbKJRjKJRkRJJJJJJJJJJJJJJJJJJJRJbSbRaJRJRJJJRJRJaRbRbSaMaTZTaTSSSSRJKSRJSJJKSJJKRJJKJJJJJJJJJJJJJJJJJJJJJJJJJJJJSJJJSKRjJRLJJSaJJJRZKJRkRJJJJJJJJJJJJJJJJJJJJJTSSSSJJJJJJJJJJJSRTRTRJJRTJSSSJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJSTKJSbRKSTTSJkKJRbKJRjRJJJJJJJJJJJJJJJJJJJRJbSbRSRRJRJJJJJRJSJTRbSaLaTZTaTSSSSRJKSRJSRJJRJJSSJJKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJbSJRcaRKbSSakKJRbKJRkJJJJJJJJJJJJJJJJJJJJRJbRTRSRRJJJJJJJRJSJTSTSaLSTZTaKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJbSSTskklskklskkkJJJJbSbbabaSLaSTcbbcbjTSabSbJJJJJJJJBJJJsJJkkJJkjRJcSJJSJJJJJJJJjJJkjJJkjJKcaJJSJJJJJJJJjJJcbJJbjJJcaJJSJJJJJJJJkJJcjJJcjJJcSJJTJJJJAJJJkJJkkJJckRJkbJJSJJJJJJJJjJJcjJJcjJKcSJJSJJJJJJJJkJJcjJJcjRJcSJJSJJJJJJJJkJJkjJJkkJKcaJJSJJJJJJJJJSKRJKRSJZUiKkRUiKcJMhJbJLiKbRUjKkRThJLRJLUJkShKbbRJKSJKJbRLiJcRLhKcJLZJbRLaJbRLbJbZKbJJSZMhMKRKRJJJKJRTaKbRTiKkJLZJcJLhKcRTiKbRTZJKZJKUJkJhLbbJJSSRLJcZTjKkRUhKkJUhKkRUjKcZTjJbaTcJJbhMhMJSKSJKSJJRTiKkRchKkJMhJkJLhKkRTjKcRThJKZJKcJcKhTbaJJKSRLJbZLiJkRUhKcJTZKkRTiJkRLiJcaTbJJShMhMJSKZJJRRJRTiKcRTiKkJMhJcJMhKkRTiKcZUiJLZJKUJkRkRJTbRKTjRKTjRKbjRKbjRKkjZJLbbbTZJJKZJJKZJJKZJJKZJJKZJJKbRJLbaaTZLbZJLbZKSSSJJTjcjSSUJkJjbbbcjMjMsMkMkMkMkMjLjJJSJJKKbAAABATjZJSJJKKbAAAAATkZJSJJLJbAAABITbaJSJJLKbAAABITbZJSJJLKbAAABATbZJSJJLKbAAAAATbZJSJJLJbAAABATkZJSJJLKbAAABATbZJJJJJJJJJJJJJJJMkkkkkkkkkkkkkkkhRJJJJRJMjKcZcjCcZTjKcZTkKkhTjKkZUjKkZTjKcZTjKkZTbLbZbjCbZTjLkZUjKcYTjKcYbbLbZcbLbZTbLbZaJcbbbJcbbcJTbbbRLbbcaLjbbaKkjkaKkkjjJbbbjRcjacRbcacZbbZbZbbZTabkhLjbbZLbbbaKjbbaSRSSSSSSbSSRJJJJJIAAAAAAAAAAABJKQAABJQBBJQABJJIAABJQABJRABJJIAABJQABJQABJJQAABJQABJQABJKQAABJQABJRAJJKQAABJQABJRABJKIAABJQBJJQABJKIAABJQBBJQABJKIAABJQABJQABJJIAABJQABJQABJJQAABJQABJRABJJQAABJQABJQAAAAAAAAAAIJJJJIJP33_33__2323-222-2222222222222220ssskttssjjjjjjjltttttstrbcbbbTcf1_z2y2rthlYdjsZf9_z3q2ythlYdjsaf-_z3y2y1ilYdrsZf2_z_y2z1hkYdjsZf9_z3y2r1hlYdjsan9_y3y2y1ilYdrsaf1_z2yur1hkYdjkZf-_z3y2z1ilZdsshcckkjSSSaSSSRJJJJLaTaSdttttu1u2tsbbjbezN2Zu0NuhezN2a20N2a20Nuhe0N2ZoaT2k3zm1jrSbbbbSSBAKSSjbcST1ku0m2jySSSkkku2t2_______JJJJJbJJJSJJtlttJbJJttttJJJJbJJJSJJJkllsbJJJslttSSJKJJbJJJSJJbkjJJbJJkkcSSSSJJJJJJJJJJbJJJJJJJjJJJJkJkSkSkSkSkSkSkSkSkSkSkSkSkSjSjSkSkTkSkSbSbSkSkakakSkSkSkSkabSbSjSjSbSjKhKhJZJZJRJJJSKZKZKZJhKhKZKZKZKaJZRKJJKJTZLbJbZLbJcaLbJbZLbJbZLbRTJJJJJMJLcJLaJLkJLdJLZJKcJLcJLZJLcJLbJLZJJJJJJJJJKJZJJLJJJKJZJJKJJJKJZJJKJJJJJJJJJJJJKJZJJLJJJKJZJJKJJJKJZJJKJJJJJJJJMKkjSTUSkkaklkkhJJjclctrlsktJKJcjcSKKaTSiUSkckJJJcjkSSSiTSiUSkckJKJjjjSSSaTSiUSkckJTRjcbaTSiTTiTbsktJJMkktttttttpJRLbciSSUSaUSiUbjhJRLbciRSTSaUSiUbjZJRLbcaKSTSaTSaUjjZJJLbcaKSTTbSSbTbkhJRbckkkkkkkkJJslslTTslslJJslkkTTkkjkJJJJkkkkbbslktJJkkkkbTkkkcJJJRJKtrKl2rKt2rKu2qKu2qLuKRJStqKltiKttrKltjLlkiLlKJJKJJJTRTRLRLRLRLRLRLRLRLJKSSJJLaJbZLjJbZLbJbZLbJbZTbJTRKSJSSRJJNbJMbJJbJMbJMbJJSJMbJMbJJbJMbJJJJJJJJJJJJJJJZJJRJJSJKZJJJJJSJKZJJJJJRJJRJJJJJRJKZJJJJKaJKZJJJJJRJLZJJJJJRJJJJJJMRkiKTUTkkakckthJJbklltrltktJJJbkjaTSaUSiUaklkRJJckjSTSiUSiUarkkRJJcjkSSSaTSiUSjckaJKjjkSTSiTaaTasktJJMckttuttutyJJLjbiSSUSaUSiUjjiJJLbciSSTSaUSiUcjaJJLScaKSTSaTSaTcjZJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJtltlTTtlttJJklkkTTkkJJJJJJtllkbTlklkJJkkkkbTkkJSJJJRJS1qLu2qLu2jLu2rKu2rLtJJJStiLltiKttjKltjKlSSKbJJJJKKSRJJJJJJJJaSRJJJJJRbJJjJJJjJJbaJJSkTjkjJJckLckSSSSSSKRKSJJkbbTKRJJkkbLSSSSbSSbSKJTkkbkaJJbkkZkJKJUJUacacacacacScacacacacacacZcScacacacacacacacacScScacacScScScRcScRkacacacacRbRbJKJJJSKRKRJRJRKRJZJRKRKRSSSSJJKJSSKSJSRKaJTRKaJbRKSJTRKSSSSSRJJLJKUJKSJKUJKUJKRJKUJKUJKRJKUJKbJKRJJJJJJJJJKJRJJKJKJKJRJJKJKJLJRJJKJJJJJRJJJJJJKJRJJKJJJKJRJJJJJJKJRRJKJJJJJJJJJSJJJJJJJJJJJJJJJJJJJJJJJJJJJKJcabaRSjTKjTTjTkJJJcabaSSbTSjTTjbkJJJbbcaKSjTSjTTkbkJKJjabaKKjTTjSTljlJJMbctltttttpJJMbUiSSUSacaacsjhJJLbcjRSUSacaZckjhJJMbbjJSURacaackiZJJLSbjRScaacaacaciJJiTkbkkkkkkJJbbkkTSkkkkJJkkkkTSkkkcJJJJbbkkbSkkkkKJkkkkTSkkkcJJJJJJkjKctjSltjKltjSltrKdKRJJtrKltrKltrKltrSltjSkKSJJJJRTRURMRMRMRMRMRLRLRTSTSSJJLbKcZUjKkhUjKchTjKcZTjKbZTbSSSRJJMkJMjJKjJMjJMkJJbJMjJMjJKjJMbJMjRJJJJJJJJJJKZJKRJKaJKZJJJJKaJKhJJJJKaJJRJJJJJRJKZJJJJKaJKZJJJJKaJKZJRJJKZJJJJJJMjSbSJMaaUaSVschJJkbdsltttttRJJkacaRSjTSrLTsTlRJJcbcaSSjTTiUTjckZJJjbcaSSjTSjUTscliJKkbcaSLjbTjbbtktRJUjkttu1u22yJJMjcjSSUSaUaadsjiJJLbcbRSUSacaaUkjaJJLbcjRSUSacbiUkjhJJLbbbSSbbbbbacblhJKiclsttttttJJkkkkTSlltkJJtttlTSkkkkJJKJkjkkbakkkkKJkkkkbTkkkkKJKRJJtrKltrSltrKltjKltrKtKRJS2rKltrKltrKltrKltjKlKRJSbSbcjSTkTSTaSSSSJSSJSSSkjaTcjaTkjaTcjaScjSTcaSSTbSSkaSSkjSSckSScTSSaSSSSJSSJSSSSjaTcjaTcjaTcjaTcjaTcaSSbjSSbbSSbbSScbSScSSSaSSSSJSSJSSSSjaTcjaTbjaTcbSTbjaTbbSSTjSSbaSSbSSSSSSSSSSSSJSSJJSSJJSSJSSSSSSSSSSSSRJRKRJRKRJJJJSSJJSSJJKJKJKJKJJJJJJJJJJJJJJJJJKJKJKSRJJKSJJKRJJKUJJMhUhUhLZLZLZLaLaLaKRMZLZKRLZLZLZLZLZLZUhThLhJJJJJJSSSSSJKSJSSRJKSJJSRJRKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKJKJKJKJJJJJJJJJJJJJJJKJKJKJKaRJJKTJJKRJJMhThUhLZLZLZLZLZLZKRMZMZKRLZLZLaLZLZLZThThMhJJJJJJSSSSRJSSRSSRKKSJSSSJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKJKJKJJJJJJJJJJJJJJJJJKJKJKJKaRJJKRJJKRJJJJTZTZLZLZLZLZLZLZKRMZLZKRLZLZLZLZLZLZUhUhMhJJJJJJSRKSRJSSJJRJJKRJJSJJJKJJJJJJJJJJJJJJJJJJJJJJJJJJJJaJSbJJSJjJSkkJStkjcTZStkktZUjbciKLtttjSTiKKtttjaTjKKtttjSTaKLtttjSTiKK2ttjSTiKK1ttjTTjKL211jSTiKL1ttjSTaKK2tujSTiKL222jTTiKKtttjSTiKK212kSTjSK222bSSSRJJKjJJctJJkbRJbRJJKjRJctRJkbJKbRJJKkSJckbJkjJKcSJJKjKJckbJkSSjTiJjcKSjTiLjUKRaTiTiUKRjSjUjUKRjTjUkUKRbSiSjSKRjKiUjUKRjTiUjUKRbRiRiRKRjKiTjUKRjTiUjUKRaJaRiRKRiSiTiTKRiTiUiUKRaTiUiUKRaSiTiUKRiTiUiUKRaTiUiUkjcSSSJJJjRkJJJjRkJJJjRkJJJbScSSSJSRSSSSSSSSSSSSsJckiUJJKsZtRJTtZtJKSkZlJKTkZlJKSkakJKSkakJJJkakaSbkaSbkSSTaJSSSJSSJSSbkaSTjaRTjaRTbaRTbaRTbaRSbbSTkaSbkbSSSbSSSTSSSSSSJJSSJSSSSbSSSSSSSSSSSaSSSaSSSSSSSbSSSaSSSSSSSSSSSSSSSSSSSRSSJJSSJSSSSSSSSSSSSSSSSSSSSSSSSRSSSJSSKaSSbaSSbSSSSRSSKJSSJaSSSaSSbbRTbaRTbaRTbaRTbaSSTZSSbaSSbJKJKJKJKJKJJJJJJJJJJJJJKJKJKJKSRJJKSJJKRJJKUJJLZUhUhLhLiMZMaLaLZKRMZMhKRLaLZMaMaThThUhUhLhJJJJJJSSSSRJKSJKSRJKSJKSSJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKJKJKJKJKJJJJJJJJJJJJJKJKJKJKaRJJKSJJKRJJJRJJJJLiLiMZMaMaMaKRMZMhKRLaLZMaMaUhUiUhUhLZJJJJJJSSSSRSKSSSSRSKSKSSSKSJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKJKJKJJJJJJJJJJJJJJJKJKJKJKJKKRJJKTJJaRJJUaMhUhLhLhLZLaLZLZKRMZMhKRLZLaMZMaLiLiJJJJJRJJJJJJSRKSRJKSRKSRJKSRJSSJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJaSRTJSRJkSRksSJtcjbTaStjdtaUjTcjKLtttjSTbKLtttjSTjKLtttjSTiKLtttjSTjKLtttjSTjKLtttjSTiKTtttjTTjKLtttjSTjKLtttjSTjKLtttjSTjKLtttjSTjKLtttjaTbSLtttbSSbRJJTjJJctJJlbRKbRJJSjaJcsRJkbSJbSJJKjaJcsjJljSScRKJSjSJckkJkSShLhKhMSSiLhMiMKSaThLiUKRiTiMiMKRjTiMjUKRbTiSiSKRjTiLjMKRjTiUjUSRaRiRiRSSjTjTjTSSjTiTjUSSaRaRiRSSjSiTjTSSjTjTjUSSaTiUiUSSjTiUjTSSkTjUjUSSaTiTiTkjRkiTJJJjSkJJJJJJJJJSKbSSSbSbSSSbTbSSSjbkSSSjbcsRUkaUJJSsalJKasatRKbkblJKTkjlJKTkblJKbkblSSSkbkJJTZJRJJJJJJJJJJSabaSJJJaTRSKJKZKJKZKRSbbbRRJJSSSSRJSbRJSTSSabbbJKJJbSKJKRSJKJSSSSbSbbJSJJRSRSJRRTKZSSSSSTaTSZJJSSSSJKSSJSSSSSSSbbRKJJTSLSLaMiTbMaUaUaUaUjRJKSJJRJRKSRRKSTSTSSiTRJKcjRbkiLkkRctiLtsRdtiMtsSltiUtsSkkiUiJSkjckckklttttttttsttttstslJJLaLbRTaKbRUjRJJJJJjScabbKcjcJJJJJjSjaTaKcicZJbaTbTbabaSUTcKSTaSaJJJJJJJJJJJRTZJJRKbbabKRKhKJKZKRSabbJJJJabSbSKacSJSbSSTbbbJJJJbbTSSSSSSSaTSSRSabJJKZSTSTKZSTSRSTSSaTaTJJSJbbbbSSSSSRSKSRSSSSKJUjTaTaTbTaTaMaUaUaUaKJSRSSTSSSSRSSSKSSSSSSbKTZJMsRctiUtsSltiUsjKksZUsjKksZUsjKktiUiSKlkltttttttkkltlkllslkklskJJLZTbTbaTbSUTkJJJJJjSbbTbSdjcJJJJJkSkaUjSUjUbJLbTcSciTbSUjSJJSSKLJSbkJKakKSKbbcSJJJKSRbJSLhJRbkRSJbLjSJJJRSSaJSRLJJbkSSJbRbSJJJaTSSJSScJKbkKSJbabKJRRJbRLZJJJJJJJJJJJJJJJJJbKLjKUaTSTaJScjSaSRSababbKSTaTSUjJJJLJJRaJSaSTabSKdsKltiVtsSlSaKaTKLcbbkjbbkcbckkTktsbkkSJJKRJJSRJJJJJJJJJbRKbcbkkbjkkkkkkkklkkkksjbkkjbkkJRbbkkkkJJSSbkckJJRKkkklJJbbkkkkbbbbbabaaSSJKRKbbbbbbbRJJJKSSSRJSRccklttt2222222tjl1suJJJJkkJJ22kslkksttsklkckjbcbbctktkkkckkbkjljdtltlrbaSSSSSSSSSSSSSSJSKSJJJJSKSKbKTSaSaSSSSSJRJKKSJTSKSTSbSbSbSSSSSbSaSSTSSaSaSSSSSSSSaSaTbTbTSTSbTaSaLSTaLSTSSSKSSSSSRKaSbStkJJRKUbbcbkccklttttbbbbbbbbbkkkkkkkkkkkkttttttJJJJKabaKbbcadtlllTSaRKaTSKcbkkbkkkjkkkkltkllbbcjkkkkjbckiSJSSJJJJMkkkktttttttttbaLbRbaLbRbaLbRbaLbRbiTbRbbSbSTaTbSTaSbSbaTbSbabbaJJJSJKkabcRTJJJKRJSSRTbTbbTbbbSSKJJJJbkabkkbSTkjZJKSRJJJJKTkkjktttlltttSRKSJSRLbRbaLbRbaLbSbaKSJSSKSJSSSbSTbTbabbbbabaSSSJJJkbkkjltkltkltkttsttkttsltkttTlsZVJSSJpSRJhSJJsaJJSSjcSSkkKSkkZRskbJtlbJtscJlkjJskkJlkcJkhbJkJjJkJkJkLjJkbcKkZbRkJbJkMbJskjJtkcJtkbJllbJtsbJtkjLtlkkbcljbckbbcaSkkkkkjbKRJKaSSSSSSbSSTSRTbaSSRJKSSRTkjbbcbaclkkktkklttttttlstskltttpbZJLaJJbJJKRJJJJJJJJJJJJKaJKSSJJJJJTRJTbRKSSJSSRJckjbbjbSktkkktkktttttttlttskttttLZSJTJJKRJJJJJSSJKTSJKSJKbaSSTRKbaSTaRKbbSKSRKSSRLkjbbjjSUtskctsjlttttttttttkltttrkjbcsbbkbbbjaUkjkckbaRJKSTRSSSKTaSSSSKTbaSSSJSSSKbkbbTbaTkskblskkttttttlsltkkttttcjRSltaTSSSSMhSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSMhSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSMhSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSTkpSbJSJJJLhJSSSJJJJJSRJKJJJJJJJJJJJJZURSRaJjJmKjRiJhjlJJKJRJJJLRJJJaJQRLtjlrLlZlzN2R2zNuZmrM2syJKSJJKSJKSJJJJJJJJJMbRTdtslrRSRURJBJaaLaSKbScSkaZKSRJBJIKSJSSBJIRJJJBJJJMbiLJTZMhMxUZTRLMbiKQSLRJJJbBJJMZaCZe0VtZeyN-Y3yH-Y2rNtZe0VZBSZJSZRJSRJJJJJIABAjbbk2222hKSJjLIDLTRbbZTabiciUJSSJJJJJZJJKRJJKJJJJJJJJRSJRJbJjJkJbJbRSZSJJJJJJJJJRJJJSKABKkZdjLuZuzN2RuzNuZtrLlZZJKJJJJJJJJJLSSRTRJAJTaTaTKbScScSZKSbRJJKKSJSRSJSMLhJJJJJLcqLSLJTLc5TJLSLTczJURKZJJJbJJJLZKqJe1mtZlrMtZf9ntZlzMuZm1tZJbRJSaZJSRJJJJJIABJjSTk2ttuiKSSjJMRLTRTSRSSTjcjcKlhLRKQCt2k2k3c_c_b_s_k2t3ZQASgLbbdCbbbrSACMZMhSJBJJt2k2k2t22_t2k2kkkkYKyJUabbSjbbabJdZKSMhSJCIBkkkkk2k_c_k2ktktktQKCJTbbbSbbbSaBQRCSMhKQCRKkkkkktl_k_l_t2k2jkSSChLbcbSbbbaSSQTJZMhLQCQCkkkkk2c_j_k_l_k2t3RIASbbbbdbbbbiJACLZMtsJJJJt2k2k2l22_s2c2c2t-hLzBcbbbcrbbbkJdYLcKSSJJJJSJJKRJJKJJJJjLJJZKJaKjJkIDIEADJKZLJIABJJJJJZJJJjRACUtZtqN1RuqG2R2yO1R1qN1ZpJJJJJJKJJJJLRKJMZIABiaSaSJSSTSbKZcpKRJRJJJJJKSjezezn0vwmAuJIACTJLbbpJJJJJIASaSSSRJJJJJJRRJJJSSRJLSZJKcqTSLRTKbJJJJRJRJrJUJJRJJJLJJJJZJJJNslsZkjLSRJKJcZVrMsRlrVJJRJJSJJJJJJJJJJJAJJJbjaSltjaRJJLJJJJTRJJRSJJJTJTSlJSJJBJYEYEb1l12_k1b1c1m2ALzJZJbbcaSRSaJdYLSSbSJJJJRJSJJJKJSSJJSSJJLhKZSZKiKkKbJKJKRLZKJJLRJJJJJJJRJJRJJJJJJjZciMsRkiMkZciLbaZJJJJSRJJJJJJJJJJJJJLcjaVtskhKSSSJJJJKSLbSKTSaJKRKUlsZJSJMvzmze0nznzuzmpmJmLBQQKrTbbcaSRJZKCJKSSSSKSRJLksKbbUhSQAAAAKRRKJJtutttlbkcjbbt221tt222222t1ttttkkskkkAAAAAARKSbbbbbbbbbZLiLSbbbSKSbbbbTbbbbiMiUSbbbSSabbjbTkbbjhMjUSbckSRSkckkjkkkkhUqcakkkSRScjkkckkckpUpdSkkkSSSUkkj21tv__3___6SUkJJJJLKKSaJKRRLhJJJJJMlZdRdZVhVhVZUZUTcUSJKKhJJJUJJJLiQASe0V2ZuzN2R2yG2ZuzNtZlrVJJRJKaJRJJRJqKSSkJABLbSbTacbTiUiUJKSJJKSNJJSMJJTlSSbbSSbbSSTaSSSSSTaUKbklKbktRbksKbklRbksKbksJbjlJbksJckkJjMkJbJjJbJcJbhkJbkkJckkJbjlJbktJbstRcstbackbckjbcjaTbkckkbckJJJSRSbSKSSSSbSKTbSTjSJSSRKSTbTkjaTckkclkkktttttttltssktttttrSbkbbkjTbkaSccbckbbchJJJSKbaRSaSSbaJSbaTcaJKSRJSabbckaSbjkjltkklttttttsttkkttttttJJJJJJJJJJJJJJJJJJJRJJJJKJSbRKSRJJJRKTTRTbRJSSJKSTbbkjSTckkclskkttttttskttkltttttrbbkjjcjbbkSSbckckbbkiJJKSKTSRSSSSbaRSaSTbaRKRSKSSbbckSSbbjkkskbksttltslltkkltttttaScJaTlkSSSSSSJJSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSJJSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSJJSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSJJJJSJJMJJKSSSJJJJRRKSRJJKJJJJJJJJbcRZKaJjJmJjKiJZjcZSCRbJJJLZJJJbLQTLuitrT1ZuzN-R2yG2ZlrUuirJKTJKTSJLSJJJJJJAAAMaScm1ttsJSJLZYAZaaLbaKbbcSkShKSRJJJJLJJJaJJJRJJJJJJJLKRKRLZMhMZMZLaKLKRJJJJJJJJKJJJKRJJJUjTlZdrM2RuzN2ZuzNtZcjTJJRJJJJJJJJJaSSKbJJJKbZbaaTbbiUaUJSSKJJJJSRKSKRKRJJJJJJJJblRaJaKZbnKZRaRZamZKiJbJJJLZJJJbJVZL2ttrMuZlrL_s1rLtZlrM2tzJLSJKTTJKTJJJJJJAAIMbScm1tuzRRRUZKhJaaKaSKaScbkahSSRJJJJKSJJRSJJJJJJLRZJKKiKSKRMZMxUaMRMTUpJJRLJJJKaJJJLRKCJdsctZlrLuZuyO2ZtrM2Zm1lRJSRJJSZJSRJJJJJJJJJkaScttltaKSKiJJJMTRbSRTSbiUiTZMkJQCQCu2k2s_j_c_b_s_k2t2hQARdbbbcrbbbkSACTSMhLIBIBkkktktt22_s2k2c1k2RLzJLTbbSabbaSJeZASUhSJJIBj2c2k2k_k_k2ktjtktAJCJSTbbTSbbbYBQRKRMhSQCQCt2k2t2k_c_k_t2c2t2ZaChcbbbcjbbbkMQTLZMhLQCRKklktk2j2c2j_k2k2kkRIARLbbbbbbbbaJACJklhLJJIBjkktk2l22_t2k2k2t2ILzJiTbbdSbbbhBeZMSSJjJJIJSJJSJJJRZcJJSSJJZNJKJKIBW_JZKiKaadBIyJRJJJKhJJJcJVQLtttiMsRtiM_k9iMtRlrMttpJKRJJJSJJJJJJJJIAAAEkksn___8JKKTZJiJZRKSSKSSTTjSaRMjSJKBIuTmqmofAfSfzmzDhIMSABBrbbJLJJSJKQARKSSSRJJJKJJJSJJJLSZJKSRJJJJJJJRKRLJTRLSJSJhJJRJJJJJJJJJKJKJJRJJbRUjLkRRJJbZUiLkZkkcJJJJJJJKJJJJJJJJJJJJJbbbbtttKJJKZJJJKSRJJRTJJaKaKSJjSJJJJMpMpU1l12_ctLhJJJKZLqJLbbaJJJSJJJdRJSbSSJJJJJSJKJJJJSSJJSSJJZLJJLiKkJlKhKZKZLZRSKRaJJJLZJJJKLRJJkZkjLsRlqNtRsiMbSZJJJJJJJJJJJJJJKRJJJJJJJJLSckm1t2zRSRJZZJJKaKaTSaSRKRKTltiRJJJNvzmze0nzf8nzezesvzBQRDjbbbkabScYKCJaSSSSRJJKTRJJbSRJKZJJJJJJJJJKtkltttbbbbbbtttttt222222ttttttkkkllkAAAAAAJSSbbbTbbbbbiKbKSbkjaKabbjjbkjbbiUjUTbkkSRJbbabaRbbbJURcSbbbSRSbbbbSTbbbZLZTabbbSSSbaTSSSbaSRLZTSSbbKSSUkkktt1u33-___5liSRJJJLSRRaJJJSSRJMZIJLcRURUZVgVhWhehdUlaRJCUZJJJjJJJMaQASlrMtZmzN2Z3yG-R2zF1ZuzVJJJJJRJRAJRJiKSJrJAAMbSbSaTbbiUjUaKTbRTbRJSRJKRKRJSJRJJJJJJJJJSSSSRKTSJSaRJKSJJSSRSSSJJKRJJJSJJKRJJKJJJJJJJJJJJJTaRKTSJSSJJKRJJKRJSRJJJJJJJJJSSSSSRKaSJSRJKSKJKSRJSSRJKSRJJSRJKSRJKSRJKJJJJJJJJbktlbltlbbVttbkttbktlTbdttbkVtbkttbbdttbkltbkVtbbdttTkttbkltbbVttLkttTkttTbdttTkttLkttbbVttTkttTkttTbdttJltlTkttbbdttbSbaTkaljdtbtrdtbtttJJJJJkSlsltbtrltbtttttttltkttltsttltttsltktttSKRbJJJJbSTcbSTcaRSbSSSSSSSSKSSSSSSSSSJSSSSaRJSSJSSRKSSJSSRKSSSSSRSSSSSRKSSKSSRSSSRSSSKSSSSSRSSSSSRKSSJSSSSSSJSSSSSSSSSSSSSSSJKSSJSSRSSSJSSRKSSKSSJSSRSaKTbRTbJJSRJKRLRJSJJJJJJJJJJJaSSaRJSaJKSJJSSJJSSRKTSJJSKJJKSJJKSJKSRJJKJJJJJJJJbaRTbSKKSJJKRJJKSJSJJJJJJJJJJSSSSSRKSSKSSJJSRJKaSRSSRJKSJJJSJJKSJJJSJJJJJJJJJJJbtttSltlbbdttTtttbtttbbdttLtttTtttbbdttbtktLtttbbVttLlttbtktTbdttTtttLlttbbVttbtttTtttTbVttbtttbtttTbVt1SlttbtttTbdttbScaTtatrltatrd1btttaSTZTsSlrdtbtrdtTuttttt1ltsttltktsltstsl2su1ubKRbJJJJjSTckbbkaRSbSSTSSSaSSSSSSSSSSSSSSSSaJKSRSSSRSSSKSSSSSSSSSJSSSSSRJTSKKSSSSSJSSRKSSSSSRSSSSTRKTSSSSSSSSJSSRKSSSSSSSSSSbaKTaSSTSSSSRSSSSSSSSSSSSSSaKTbRSbRJSRJSRSRJSJZJJJJJJJJJSSSSSSSaRSSRJSSRKSSJKSSJJSRJJSSJJSSJJSRJJSJJJJJJJJbaRTbSKKSJJKRJRKRJSRJJJJJJJJJbSSTSRKbSJSSJKSSJKaSRSSRJKSRJJSRJKSRJKSRJJJJJJJJJJktttjttljbdttktttktttbbdttktltktttbkdttktltktltbbdttkttlktltbbdttktttkttlbbdttktttktttbcVttktttktttTbdttjtttktttbbdttkSkaUtbtsltbtrltbtttkSkictbtsltbtsdtbtttttttltsttttstttttttltttttSKRSJJJJbSSbbSTcSRSTSSTSSSSSSSSSSSSSSSSSSSSaRKSSSSSSSSSRSSRKSSJSSRSSRSaRKTSRSaSKSSJSSSSSSSSSKSSSSaRKTSRSSSSSSRSSSSSSSSSSSSSSbSKTaRSbSSTSSSSSSSSSSaSSSSSaTbbSbbaTbaKbaJKSRJTSSSJRJJJJJJLaaTbbSbaSTSSJRJJJKRJKJJSRJLZJJJTTbaSTTkaKKRSSJcZkSKLklLZJkkKRJLkZJTZbSJbRbSKbSSTbaSTSSTSSaSSSSSSTaTbTbaTbSbSSJJJJJJJJJJJJLbbbSbaTbSbbbbbbbbbbbbbbbaRJSJKRJSJJJJJJLKRKJJSSSRJJJJbSUbaJJLSTkkjcbbbbaTthJdrJLtZJUhJTsRJUsRKdiRRJJMZJliMtrUtsktsJNtZKtjJcbaKbbRTbZKbbJTJJJbSJbSKbJKJJJJJJJJJJJJJSaSJSJKJSRJJJKRJJJJJJTSJJTjbaJTktRJcttSbtsZJJJJJKJKaJTaSTaSSSRSSJSRJJRJJKSSSSSSSSSJKRJJSSSSSSSSSSSSSJJJJJJKJSJKbJKbRKbRKSRKSSSSJJRJJJJJJJKSSSSSSSJJJJJJJKSSSJSRJJJJJJJJJJJJJKRJKbJKbZJTaJJSSJKSJJJJJKRaJJKbRJLTZJLLZJKSJbbKkbScbbcLaJSSRTZJciKcaScjbTZJbaKJSTbSbjkttSSTts1tu222221uSSSUklkt212222222zjJJktiJVsjJLt2qJl2scutpUthUtiUtiUkZJkRKcSKcjScjKkjKkjKtiLtiUtaV1Zd1ZmdRKcRKkJTjJUJJJRJJJJKLaJLaJLaKSSKaSTiRUiJdsJmtJdKJJKJJjJLjJLJJSJJKJJKKSJLSJKSJSSSRSTZKcqJdrJlsJcLZJKSSJTbRSTJJJJJJSJJKRJJKRJJJJJSJJKRJJJJJaJLaRJbSbbSSbaSbbbaSbbbbaSJLbSTbbbbbbbbZJKSRTSbbabTjbJJJJKaTbbTScbZTbbbKSbbRJJJJJJJJJRJJLZKdkJUTSRTSKbiRTjaKcaRTaSSbaRTZJJKLJLVrJdjRScbSbsbblrTcjaTcjRcliThTkkkSTktsaTkkjJKbcaRJTbRJSbbbLbbbZKSSRbZJUjJTkZKciKksSckkRcliTjSKUjTlkkskkkkkiJJbjRLkaRckjJckaUkaUkjSkSKSkScskktkkkkkJJJJKSRJJSbZKKbRRJJStpKJtuslltJSSSJKKRatZSL20MZm2tttySTbRLbRTbRSaSSTabaTbSbbbbbbbbbjScjScbSbbaTjbcjbkjbkkbccbbkkkkkkckkkkkjSbaTaTbSRJbaJTRJTRJSSKbSTaSbZTbSbaTbbbbSbbSbbSbbaTbbcbbbjbbbbbbbcjckbkjckbcjcTaTbSSaLaKSkRTkiSckaTjbbbSSJRKRSSbZKJb1pMJu2pMJuJJJJRLbbtttt22222222JJJJLbbJtstt22222222aRKTjJKtjSlttttttqSRSSKSSRSSRKRJJKJJJRJKJJKSJJRRJKSJJRJJJJJJJJJJJJJJJJJJKSSSJSSSZJSSTJRJRKSJRLJRJSJJJRJbJLRJRJKRSJJSSJJKSKaJRLSSSbJRSSSJJJKSRJJTaRJKTZJJJRRJJJRSSJJSJRJSJKJKSRJJKKSJJSSRJJSSSSJSSRSSRSSSSTbbaSbSTSSaSSbbbbbbbabbabbbTbbbbbbbbbbbbbbbbbbbbbbbbbbbbSbSTaKSSSJSRJSSJSRJKSJSSSSSSRSSSSSTSSTbSbaSbaSbbSbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaTSSSLaSbbRTbbSbbabbbbbSaKRSSSSRJJTRJTaRTbSSbTSSRJJKRJSSJKSRJKRJJJSRJSbbbbbbaTbbbbRJJLSJKbRKSSSSSSSRJJJKRJKSJJSRRKSSJSSJSSbbSTTSSaTbaJJJJSJJSRRJSJJJJJJJJSSSRJJJJJJJJJJJJRKSKSSSRJKTRJTaJKbSJTbRLaJTbRKbSJJbRJbaRbbSTaSSSJLaJTbZKbiJbkZLbkRLciJaJJTJKjJbjabbbbcaJKcaJKckbckkbciRRKSbSJckaRLkkbKUjbSTcbaRbkbRLkjaJckaRLkkbJUiRJKSbRTcjSSckjbkkjSSbbaSTbbaSbkjRbkjaTckjbkkibSV22ttq1tWt1ttstsutqttWtr1tWtr1te1tttsttutr1te1r1tetr2te1211tttu1r1tetz2tetq1ue11tutu1utq1tWtq1tSSSSRJKTRJTRJJSRJKTSJKbaJKbaJKbaJLcaJLjaJKbRJJSRJJRSTbTbbbZJJJJJJJJKJJJJJJKSTbbbbbbbbTaSSSJJJJJJJJSRbaTbbJJJJJJaSabJMhJRKbbJKkbJJJJJJakbkbjbkbbbabbbkkkhSUjkjkjkbjbZSRJJJJJKTRcjaLkaRbbSbbUkkkKSkkkkkktdkkKJJJJJKJSkkkkkkkbkbabjatttpRMslststslspSJJJJJRLUkkkkkkjbkbTbbVtttKJtttttltltkKKJJJJJJakSlsiVkbSbbbbbtttpRUktstttstspRRJJJJJLUsltkksjcjbbbbdtttKKtttttttlttKJJJJJKJakllkkkkbkbbbbbtttpRNttststttspRJJJJJRLUsktkkkkkccbbbet22KRtltltttltlKJJJJJJRaiMlkRksZLjbbbbtltraaKZJcJLbaJTbaJJJJJKZKLkjkckcjbbcbbSckkkKSkbkkkckcbbKKJJJJSJJbjZTcbKTbZSTbSkkcZSTbcjkjjbbbZRRJJJKRKLbbbbbbbSSTSSSTbbbKKbbaTaTaSSSKSJJJJSJJTbSSbaSSaSRSbSbbbZJJJKRKMkkkklshJJJKZJNttktttpJJJKZKMttttttpJJJJRKMUkksstpJJJKRJKkbKbkRTZbLbKkRbJchchbJckkkjJbMjMkkkkkkkkkkkkkkkjKcakZcThJMhMiJJMkkkhJJMhUkkkkkkkkkkkkkkkhLTcSZKkZJMhMiRJMkkkhJJMiUkkkkkkkkkkkkkkkhKTkjZMchJMhMhRJMkkkhJJMiMkkkkkkkkkkkkjbbZKUbjZLahJMhMiJJMkkkhJJUhUkkkltlskkkkkjJSJLTcbZLjRJMhMqRJMkklhKJMickkkktlskkkkkjkchLTkiZMkZJMiNqRJMkllpJJUicskklttskkkkkjbbZLckjZMbhJMpNpZRMkklpJKMiMltttttskkkkkjbbZKchjRLSaRNqNrJKMlklpJJMhUltttttskkkkkjbbZLUkKRJbRJNpVrZJMtttpJJNiVttttttttttttrabRKckiRLaZJNpNrZRMlslpJKMiMltttttskkkkkiSSRLckiRLSZJNpNqRJJlqlpJJMJMNtttttskkiSSRJJJLckiRKaRJNpNrRKNtttpJJNpNttttttttttttpJJJLUliRLZRJNqNrZJMlstpJJUhclttttttttskkjbcZLclqRLkKJNpNpZJUlslpJJMjMlttttttktkkkkkkhLcaqRMUhJNpNqKKNtttpJRNpdttttttttttttskkhLbdSRKkiJNpNraKMltlpKRMjkttttttskkkkkklshLctiZNtiJNpNrZJMlslpKJUjcltttttskkkkklkshLdtrZNspJNpNpZKMtttpJJNrNttttttttttttskkhLdjjZNchJNpNrJKMlslpJJMhkltttttskkkkkkkkhLdtbZMthRNpNrZJLlrlpJJMbcdtttttskkkkklttpLdtrZNtqJNpNpZKNtttpJKNrNtttttttttttttttpLcjrZNVpRNpNsJKNtttpJJNpdtttttttttttttttpLctbZLtqRNpNrZKVtttpJJNrNttttttttttttstkhLdtrZNpqRNpNrZKVtt1pJJNpWtttttttttu2tqRSJLdtrRNTKRNpVpZKVtttpJJNrNttttttu222t1skkhKdiqRJMhRNqNrJJVtttpJJVpdttttttttttttskkhLUtSRKkhJNpVrZJNtttpJJNrNttttttttttttsjjZLdlrZMZhRNxVyaSNutupKRNpNttttttttttttpJJJLUcqRLaKbOrNzJbNt1mxTJVpNu2u1ttttstttqRSJMaliZLhTcjKcjhSbbSTbaTkkbTcjZJSJJTaRKaRSTbRKbSKbbRJSJJSSRKTjaJTaRSckaSckabkkjbkkjTbkakkkkJRJSKSTbSSbbbjckTabkckkkJSSSSaTbJJKSSbSTbbkkkkbbbbbSSSLkkRkkjbkjaTcaUkkjckjZJJJKSSRSSRSTSRSSRTbbRJSJJSSRbkjaSTSakllkklkk22u1t1tttttk2222KSTjckltSacklsltSabjcst1KRTbcsltbbbkbkjckjkkckjkjckbbbcdiJkshbkjTbbaUtkckkbZJJJSSSSSSJTSSSSSSbbaaRJJRSJJbbbbSSSSlkkklkkj22ttt1ttttsl2222KackktltKacjcsltKSTjckltKSTjcsltkkckjkkkkbcjbkbcbbbbcjakbbUkkZTbaLbTRkkjLbaRJJJSSSSSSJSaSSSSSbbaZRJJSSJSbjbbbbbbktslttsl2212tttttttt2222KScjlsttKSbklsttKSbbksltKSbjksltkjbjbkjckbckbjbbbbjbcjbbTcjbbjbSbSSTcbbkbSTZJJJSRSSRJKaSTaSJSbSSaJJJSJJSbaSbjbTbskktskkkttttttltssltttttSacjksltKRTbckksJRTbckksSSUkktltkkkkbbbbbSTaTbabbckbkkaJTbaLbaSbbSTaTTbjSbbZJKJJSSJSSSSbSRKSRKTaRJSJJSSRSTbSJSaSScjaSbjabckbbckbSbbabkbbJRKSKSTbKSTbTbbkSabbbjkkKRSSSabbSSKSSSSTbakjbkbbbabSSSScbcTkkhTbaKabZckjKbbZJJJSSSSRRSbaSSSSSbbbaJJKSRSSbbbcbbbblkkltkll2222u11utttt2222SaTkctltKSUjcsl1KSTjktt1KSTjltt1kjckbcjbjbkjbkbkkckbkjZJJaJJLRJJRJJKRJKbJJKRJJJaRKSSJSaRSTSJSbRSaRJKSRJSjaSTjaSctjcktjkktslttkkttsklttttTackktttKRSScjckJJSabjkkSSbbcsltkjckkbbbbSSSSaSSSTbbkkhJRJRJJJJJJJJJJJJJJJJJJJJJJJJJJJRJSaSSKSKRJJJJJJJJJJJJJJJJJJJJKJKRKRKSSaTaSSSSSSSRRJJJJJJJJJJJJJJJJJJJKJKSSSSSSSSSSSSSSKSSSRJJJJJJJJJKSSJJJKSSJJJKSSJJJKSRJJJKJSRJJKSSRJJKKSRJJKKSRJJKKSRJJKKSRJJKJSRJJJJJLZKbSJTaJJTaJTSJJSSJJTaJKbaJKbaJSbaRSbbSTbbSTbbRTbbbbaTTbbbbbZSJSRSSSRJJJJKSSSSSbbbbbbbbbbbbTSSRJJJJKSSSSTbbZLJJZLJJZLJJJSJJJJJTZZLJJZLJJZLJJJKRJJJJbRkZLctZMtjUaTbjcbtkktbRbJSJSJRJJJUidrdqdrdrdrTSbbjbbbttSadrdrdrdrdrUiJJRJSJbJbJbSckkbtsacJksJJLZJZLZLZLZLJJAAJJJJlzMyN7M8L8L8M7MylziQARlJJJNgBJJkSACM1Z2rN-Q3zO-Y3yG-Q2rN2ZpIKLZTZSJLcZdRRRUhAABjaTbbSbbbSkSiSSSRKMkiSSSTciTZJJLckltrZJLltttrZJLdttskZKKcskkjRSSUkkkiSSSTaUhKSSSSSRJKRKSSSaSSSRKSSTSSSSSSSSSSSSSSSSSSSSSTKRMZJJJKbZJJJJJLbZJJJJKKbZJJJJJLbZJJJJJLbZJJJJJLbZJJJJJLcZJJSRJKJJJJJJJJJJJJJJJJJJJJJRJJKJJJJJJKJJKRJJJJJJRJJKbJJLbJJLbRJLjJJMkJJLkRJTbRJbbZKJJJJJSSTJJbbbjcjJJJJJJJJJJJJJJJJJJKSSkkbbbRRJJJJJJJJJJKSSSUkjZaSSSUkcbaSSSSbcbaSSSSccjSSSSSbbjSSSSSbbbSSSSSSTbSSSSSSTbTbTLkbRbbSKbSRcjaLbaSZJJJSJSaJKSSSSaRKTaSTaJJSSJKSbSbbbSTkkjclkkkltslttkktskktttttKSbjksltJJSabjkkKSTbckkkSackltltcbbbbbbabSTaTbabbckkcjaJKSSSSbkbbTckkkkliSSckSSTkjbbckbbckjbbkkkkkliSSRJbkbSTkkbbltttqcjaSTkbSTkkbbklkbclkjkltttqJJSSaSTkjSSckkkkkjSSbjaSTcbbTckbbbkkjbckkkkkiSSJJTbaSTcbaSkklkqbbSSTbSSTkjbbckjbckkkkkklkqRJSSbSTkjbTkkkkkkjSSckaSTkjbbkkjbckkjbkkkkkkiSSJKbjaSTkjbbkkkkjcjSSbkaSTkjbbckjbckkbckkskjcu22222222sbcl222222222sbl21u2122uu1kl2ttuttutt21kuxJJtttpJJusm1KSMjbkKSN2t1qSRsJMiSSt1utSSVpJkSSVuu1qSSlJNqSSt22tSSUpJcSSVu21qSStZcKSSt22tSSVsMsSSVt21qSSthliSSt2utSSUpRbSSVut1qSSRKSSSSu1m1SSSRKSSSN2kusSSSkiSSUusl1aSSksiSSd0klyKSUtsSSS1k';
  const noBake=new Set(['Gauge','Reflections','Streamers','Tide','Festoons','Door','Dial','Windows','Dormer']);
  // Conservative camera envelope, packed per whole face. Full solids stay available for inspection.
  const visible='P4P4P8OsD_wv7u7u7uv7u7u7u33P-84P-4j_4zP-4xX8H_____v7O7u7-v7u99znH_xHf-HP-5H_-oP7zu7u7u7-u7u7u7-33845b-4jv5zP-47H8hfYzMzd3dPzMzZmZ-55HPe8Hf8xf8xHf8wDP8wfgfgfgfg_434jP_4jH-5nf-xHe4xH-4HP8xHf8lP-4jP_0Hf8xHf2jP-4jP3xHf8xHnnz59cOnzzHnz5c_9ev37l35cOn5cOn_s15cOnz5cOf81cOnzz5cOf-0cOnzvz5cP2UOnz5u37cHX2wP8D_4P-j_4P-jf3ubmZuz57cy5fe6cfO_cdOd-5-N355tzx5lzz5-_____HwPA4dOPnjz5cO37enz58cOOnz5cv7dO84xjHPe84xjHOc5ylr3D_B-D-_f5x1xnHHXeeeZb5k91TXXHNNd200Zb7ztlPXXWedd_____DAAAAwAAPAwPA___PAwZ2_b-5u7d65u7865u7-6amZWae3dWfe3dXfe3dTfN8x9_H-BDAdeOHnz5O37cOnzcOnz75cO_HPOY3f_9e_____-_wDP8C_4jP-i_8888889ddddddddddddddMzMzd3d3Nnz5cev3__355555555555Zf3_u7d37u_NvbO3cu9_____ev___vv__----_5555_nnnnnfOn_nnnnnfeeee-55555nnnnnfOn7v7u7u7u72u7u7u7ubP_8zP_8jP-4nf-5n5u7u____3ev379____f____________99_7_3_n_v_e-5czZ2___________________3333_fffff_9-_fffff_9999933333PPfOP_cOv________f________9_______________34jPuj_4jPujf8xHvxf8xHvxffffffffffffffffffeWWW3d3d3d3dnz5cOnz5cOdcccccccccccE_Z-z8n5Pzfm_M_J-bzzzzzv378zzzzzPPPPP_88888zzzzzvz5czzzzzPPPPHfc8cc8xx5xxnz58zMzMzMzMNzMzMzMz0DP8wDP8wDP8wHf8Rd3d3d3d3dv375cOnz50xxxxxxxxxxxT8n5vzfm_M_Z-z834vNPPPP_evzPPPPP_88888zz7zzPPvPP_OnztPvPv_---e-55755nnnnnfOnzPzMzMzMz0MzMzMzMTP8wDP8wDP8xHf8xHd8xHf8xf8H_xf8nf-5nf-n_5f-n_4nP-4j_5f-n_4P-8jP-4P_z_8P-ZmZmZmZmZWWXX299911000088pnPf-nf-4f-4jP-MzMzMzMzMvrr7----e------0znP_zHf8Pf8xHfmZmZmZmZm311dffffPfffff_657n_8zP_zP_8zf4GuHf88szzOv78u77uv7-u77mvb-u5_m_bev5b-m_5f-n_5f-766666666767777777777777777777775555fiP-4jf-5n_n6jP-4nf-5f8zHf8xf8H_xf8Hf-xHf8H_xf8H_5nf-5n_5f-n_xP-5jP-4P-j_4P-zMzMzMzMz8uuuu777777777773Hf-8nf-5f-5nf-ZmZmZmZmZeXX399999999999zznP_zH_8P_8zH_MzMzMzMzMtjjbe----------55zn_4jP-jP-4jf4FeHd08czzNP38czzNP38czzNP38czzFPX8exX8F_xf8H_xf8zxxxxzxzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_Ef8xP_8zP_PxHf8zP_8z___ZmZm1__d3Zm1__d3dm1__v7u7-__d3dn1____u7-__d3dn1____u7-_________vf_______fv_____cv37n79e_ev37bmZ2d__a2d3d__a3d3d__-____d3b3d3d__-____d3f3d3d__-____f3______vf_-85____fv378_________z79__ev37_7u7u7e_7u7u7e_7u7u7e_7u7u7e_______3zz_v_b_-_________-__________________________________7v__3v__99-9____32_________7-_____39___d____f________-f_9v__7-d_uf3_-3v7397-9___________________________________________________________________________AP4000000000111111111111xxxjHPe84xjH_4xj_4jP-jP-4j_85znPf-85Pf-8Hf8xf8zHf8nPf-85znP_5zn_5nf-nf-5n_5znPf-85zf-85P-4j_4jP-4D7w43d3d39-e-H-wH-D_h_wfs-d3d3dvvv_jf8j_x_4f8Hrf3d3d3777_4H_4f8P-H_xOg4L-44yu7Mzuz5eOnzJ-4L-ivJXOOOOOOuwL864yuzMzsz9cOnzZ_4b8GvJfuuOOuOuxb8666OzMz8z5cOnzZv8bmvrrrrrb8GvuuM7u7M_cOn75c2LvGvx7mrrrrrrrL86OzMzswLzuzM7CvM7MzMb8yOzM78hLzMzMTHuMzs7MNcCvOuu7MzM7cOnz5c2P-m4546444655HmMzMzudcGvuuOzu7s_cOnz5c8L_GvxbmrrrrrrrvvfY4MTm70hZ4yy6Mzm70z5cOjzxjea4GuRussssss888hpzMbuTf4jP4D7H-B8D-B-B8D-DuptsOu3HPOoxZ866yMzM7-z5cOnz5v-amvrrrrrrrrDOhbWWWWWWWWWXXXXXXXXXXXXTTz5znPf-85zf-85P_8z_8zP_8vf_-973vf_73n_5nP-3P_4n_-973vf__9___8_f-5__5nf-znPf-857n_89zf-5n_5Hf-5f4L-y3d3Mz8888xP-x_4f8P-xv-d3d3dvvvP-xP-H_j_xf8rf3d3d3777jf8j_x_4f8H_gjj74yyyMzs70379On7xne64Oubussssssshb4y6yMzs7237cOnz5n-62LLrLLrb8GvuuOzu7M_cOv7588LvGvx72rrrrrrrb8GvuuM7M7M_cOnz5c2L_Gvx72vrrrrrr74yMzM72hrzM7OTHuMzM7Md8yOzM78wr7MzMzCvM7OzsbYGusuOzs7O9cOv75c8pvOuj7mLLLLLLLPPfc6OzMz8xZ866yszsz-z5cOnz5v8b8GvZ-uuuuuu---wJ7uzM7Cnwrjr7uzMzO3z5cOn8jvwL8m4544444455Dns7OzMb8jf4jvD_A-B_B-A-B_B_y648smHPe4Gnxrrr7MzMzPnz5cOn9zvZ_uuuuuuuuu73v__77___3___P__P_8zf-85__67v__9__-7__zv_-_-____-f____99ev379eP-j_973vf_5vf_-97v_973vf_9nf_-85v_853nP_9nPf-vvnzznP_zP_8P_8zP_5zn_7Jv_85zf8xH_xvf8x__-79_579m7_zz5cOnz588P_znPf-8nf-85zn_8znPf-8nf-85zn_8znPf-8n_85z__euf_-9P_8z_8zP_8nPf-_v8-3vf_zP_8P_8zP_v_v3_v_3fv_fPnz5cOnzj_4f--97nf-73vf_-zf_-973f-73vf_-zP_-95zf-_____________________________________________________________________________________________________________________________________________________________________________________________________________________________73v__73v_97_893v3_999______________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________7_________________________________________P8B_85rf-8u7c3f-81vfe3d-_vf_73vv7u7_3v_9733d39_73_-977u7u_97f_-9d3d3_-9vf_-u7u7f_-3vf_3d39nP_77n7n-pf__1v______v__-_________f__________v______9___-__f___v___XHc2v_7f-e2v_7f-e3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f_f3___f__73vf--973_-97_-7v_7v_-b____3_7____n___5_v__-9_3_f_7_v__v_____7v5v_f_7u_9__f-_P_____97_v_______3f_9f_93fn7-3dv7e39_____8_________________________-__3_u7f______3__znPf-85zn_85zf8xH_xHf8xbmxMzZmzM_585cO_f-__________________3___3_________f_______________________________________________xzHPe-47jf895f-5n_5jf-5f3xu7d37u35_5c-_dyMzMzMzMzMT7u7u7u7-____v7u7u7u7-______7v_-7v_-7_____f________9____f_________________uuOf_544eeO98Cvd3dzMzc3PnMzMzc3dmjnwL864yMzMzs379ev3bv46y37rrjjrrjbYH2hdYP2j9YD3xdcn35NeH3xf8H_xf8H_xf84xjHP--4Gffcnf-wd-wDPe3ds7e39u7defOn_Pn4N-j_4P-j_4P-nPf-85znPv5zj34jPejH-4j3dT7uzdv7OnPnz_vzZ8jf8P-H_j_H_4H_j_x_4H_4H_j_x_4_xP-x_4f8P-xP-5_4f8P-f8jf8P-H_j_85YmZmZmZmZ21xxWPHb98s1zzWPPb98s13zGPvZmZu7u7u7cceuz95O337cfvz98O3z78Pv___d3d3d3d3d39___p99p23naffq99p23ne_f79_v3__c_9z93P3f-c_5z9nv7u7u7u7u7u7uefff79_9t3_3zW_PPb9_cs1_xxGvHHzd3d3d39____v3___e___79_fvz_99O_3n78feux95xA';
  // Plan in metres [west,east,north,south]. The gallery wraps around the
  // station. A narrower gangway reaches the eastern market by the bow.
  const decks=[[3.32, 6.18, 4.78, 6.65],
    [-6.18, -3.32, 4.78, 6.65],
    [6.18, 8.92, 4.78, 16.35],
    [-8.92, -6.18, 4.78, 16.35],
    [-6.18, 6.18, 13.3, 16.35],
    [5.24, 8.06, -0.65, 4.78],
    [-8.06, -5.24, -5.9, 4.78],
    [3.32, 5.24, -0.65, 0.44]];
  const pier=[-3.32,3.32,-2.95,7.44];
  const within=([l,r,n,s],x,z)=>l<=x&&x<=r&&n<=z&&z<=s;
  const supports=(x,z)=>within(pier,x,z)||decks.some(d=>within(d,x,z));
  // Existing kiosk, post, ferryman, poet, station and two stall fronts.
  // Bounds include the clearance of the player. The moving messenger yields.
  const obstacles=[
    [2,3.98,3.04,4.76],[1.54,2.88,1.79,2.95],[1.32,3.01,.26,1.78],
    [2.67,3.4,-2.78,-1.56],[1.59,2.57,-2.24,-1.18],
    [-3.32,-2.32,1.19,2.23],[7.36,8.3,.46,3.74],[-8.23,-7.41,-4.8,2.74]
  ];
  function clearQuay(x,z,solved){
    // Retain every previously legal centre-line and bridge save, including
    // the old lower stop on a solved ticket. No new path crosses the span.
    if(x>=-.71&&x<=1.025&&z>=(solved?-3.155:-5.084)&&z<=7.148)return true;
    if(z< -2.6&&Math.abs(x)<4)return false;
    if(z>6.97&&z<13.3&&Math.abs(x)<4)return false;
    if(!solved&&x<-.71&&x> -3.4&&z<1.38)return false;
    if(solved&&x< -2.07&&x> -3.4&&z> -1.02&&z<.06)return false;
    if(obstacles.some(b=>within(b,x,z)))return false;
    const u=Math.abs(x);
    if(z<13.3&&u>2.86&&u<3.68&&(z>6.28||z<5.04&&z>.25||z<-.44))return false;
    if(u>5.28&&u<6.36&&z>6.43&&z<8.76)return false;
    for(const dx of [-.24,.24])for(const dz of [-.24,.24])
      if(!supports(x+dx,z+dz))return false;
    return true;
  }
  function quayWalk(cam,x,z,solved){
    const out=cam.slice();
    if(solved&&out[0]>=-.71&&out[0]<=1.025){
      out[2]=Math.max(out[2],-3.155);
      z=Math.max(z,-3.155);
    }
    const dx=x-out[0],dz=z-out[2],dist=Math.hypot(dx,dz);
    // A ground tap is a short straight walk. Stop at the first closed edge,
    // even if the ray landed on another pier across a patch of open water.
    const n=Math.max(1,Math.ceil(Math.min(dist,2.35)/.055));
    const scale=Math.min(1,2.35/(dist||1))/n;
    for(let i=1;i<=n;i++){
      const u=cam[0]+dx*scale*i,v=out[2]+dz*scale;
      if(clearQuay(u,v,solved)){out[0]=u;out[2]=v;continue;}
      if(dist<.22){
        if(clearQuay(u,out[2],solved))out[0]=u;
        else if(clearQuay(out[0],v,solved))out[2]=v;
      }
      break;
    }
    return out;
  }
  function promenade(m){
    const {box,rod,post,ball,glow,line}=m;
    const ink=0x20344a,oak=0x64313b,gilt=0xffbc62,jade=0x247975,cream=0xffecaa;
    const colours=[0xab6545,0xa45641,0x96513c,0xaf6247,0xb16d4a];
    m.group('promenade');
    for(const [a,b,c,d] of decks){
      const w=b-a,h=d-c,x=(a+b)/2,z=(c+d)/2;
      const across=w>h,count=Math.ceil((across?w:h)/.34),step=(across?w:h)/count;
      box(x,-.17,z,w,.27,h,oak);
      for(let j=0;j<count;j++){
        const t=step*(j+.5);
        box(across?a+t:x,-.029,across?z:c+t,across?step-.012:w,.106,across?h:step-.012,colours[(j*3)%5]);
      }
    }
    function rail(x,z,u,v,colour){
      const n=Math.ceil(Math.hypot(u-x,v-z)/1.56);
      for(const y of [.13,.5,.88])rod([x,y,z],[u,y,v],y===.5?.024:.048,y===.88?gilt:ink);
      for(let j=0;j<=n;j++){
        const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
        post(a,-1.24,b,.109,2.17,ink,.072,6);
        post(a,.77,b,.09,.13,colour,.09,6,.47);
        if(!j||j===n){
          post(a,.93,b,.103,.19,cream,.133,6,1);
          post(a,1.12,b,.164,.16,colour,.015,6);
          glow(a,1.02,b,.68,gilt,.48);
        }
      }
    }
    for(const side of [-1,1]){
      const colour=side<0?0xc64c36:jade;
      rail(3.45*side,6.65,6.17*side,6.65,colour);
      rail(3.45*side,4.78,5.24*side,4.78,colour);
      rail(6.18*side,6.65,6.18*side,13.3,colour);
      rail(8.92*side,4.78,8.92*side,16.35,colour);
      rail(8.92*side,4.78,8.06*side,4.78,colour);
      const end=side<0?-5.9:-.65;
      rail(5.24*side,4.78,5.24*side,side<0?end:.44,colour);
      rail(5.24*side,end,8.06*side,end,colour);
      // Enamel canopies shelter the two landings. Striped cloth and the
      // lower row of warm windows identify the back of the passenger hall.
      for(const z of [10.4,12.76]){
        for(const x of [6.24,8.85]){
          post(side*x,.01,z,.086,2.87,ink,.062,8);
          post(side*x,2.61,z,.153,.23,gilt,.17,8);
          rod([side*x,2.13,z],[side*(x*.5+3.77),2.88,z],.05,colour);
        }
        rod([side*6.13,2.84,z],[side*8.98,2.84,z],.081,gilt);
      }
      for(let j=0;j<11;j++){
        const x=side*(6.09+.29*j),y=2.98+.27*sin(j*PI/10);
        box(x,y,11.58,.294,.13,3.23,j%3?colour:cream);
        box(x,y-.116,9.98,.294,.22,.079,j%3?colour:cream);
      }
      for(const z of [7.6,9.21,12.07,15.25])lamp(m,side*8.94,.04,z,2.53);
    }
    rail(3.42,-.65,5.24,-.65,jade);
    rail(3.42,.44,5.24,.44,jade);
    rail(-6.18,13.3,6.18,13.3,jade);
    rail(-8.92,16.35,8.92,16.35,jade);
    box(0,1.49,10.22,8.44,6.04,1.78,0x854039);
    for(const y of [.28,3.46,4.31])box(0,y,11.13,8.64,.18,.27,gilt);
    for(let j=-3;j<=3;j++){
      const x=j*1.14;
      box(x,1.97,11.149,.95,2.27,.14,ink);
      for(const a of [-1,1])for(const b of [-1,1])
        box(x+a*.211,1.97+b*.503,11.23,.359,.929,.045,j%3===0?cream:0xff9a47,.87);
      if(j%2===0)glow(x,2.28,11.43,2.15,0xff9348,.45);
    }
    // A lit clock above the return arcade and hanging ferry lanterns.
    for(const [z,r,c] of [[11.22,1.19,ink],[11.39,1.11,gilt],[11.49,1.01,jade]])
      rod([0,4.49,z],[0,4.49,z+.17],r,c,r,32);
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      ball(.85*sin(a),4.49+.85*cos(a),11.68,.053,.053,.032,cream,.99,5);
    }
    line([[-.34,4.92,11.71],[0,4.49,11.71],[-.086,5.26,11.71]],.046,cream,1);
    for(const x of [-6,-3.6,-1.2,1.2,3.6,6]){
      for(const z of [13.32,16.33])post(x,.035,z,.083,2.62,jade,.064,8);
      line([[x,2.59,13.32],[x,3.24,14.83],[x,2.59,16.33]],.078,gilt);
      rod([x,3.24,14.83],[x,2.91,14.83],.029,ink);
      post(x,2.56,14.83,.14,.35,cream,.19,6,1);
      glow(x,2.74,14.83,1.32,gilt,.53);
    }
    // A folded paper ferry on the far side of the gallery. No interaction,
    // counter or quest state. Both faces of the little cabin are lit.
    m.group('paperFerry',true);
    for(const d of [-1,1]){
      const z=17.64+d*.34;
      m.quad([-.61,-1.05,17.64],[.61,-1.05,17.64],[1.09,-.61,z],[-1.09,-.61,z],cream,.47);
      m.tri([-1.09,-.61,z],[1.09,-.61,z],[0,-.96,z],0xf29a58,.39);
      m.tri([-.53,-.63,17.64],[.53,-.63,17.64],[0,.06,17.64+d*.12],cream,.83);
      box(0,-.39,17.64+d*.17,.26,.23,.09,ink);
      box(0,-.39,17.64+d*.23,.18,.17,.025,gilt,1);
      glow(0,-.39,17.64+d*.25,.83,gilt,.68);
    }
    m.group();
  }
  // Reverse views need the back faces outside the original baked visibility cone.
  function city(s,inspect,full=true){
    let sample=0,face=0;
    const levels='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    function omit(){
      const code=levels.indexOf(visible[Math.floor(face/6)]);
      return !(code&(1<<(face++%6)));
    }
    const m=Mesh.workshop(),bins={},usage={};
    const {min,max,sqrt,abs,hypot}=Math;
    const capacities={traverse:480,ninth:4200,solid:full?82400:66100,skiff:full?4510:4000,tide:250,flock:24,gesture:4120};
    function tessellate(obj,part,frame,rows,colors,em,flags,batch){
      const L=rows.length,N=rows[0].length,sheet=flags&1,round=flags&2,loop=flags&4;
      const mask=!full&&!sheet&&obj!=='Sky'&&obj!=='Tram'&&part!=='Door'&&part!=='Dial'&&part!=='Gauge';
      const count=sheet?2*(L-1)*(N-1):2*(L*N-(loop?0:2));
      let out=bins[batch]||(bins[batch]=new Float32Array(30*(capacities[batch]||384)));
      let i=usage[batch]||0;
      if(out.length<i+count*30){
        const next=new Float32Array(Math.max(i+count*30,out.length*1.25));
        next.set(out);out=bins[batch]=next;
      }
      if(obj!=='Sky'&&obj!=='Gulls'&&obj!=='Tram'&&!noBake.has(part)){
        for(const row of rows)for(const a of row){
          const index=levels.indexOf(skyAccess[sample>>1]);
          a[3]=sample++&1?index&7:index>>3;
        }
      }
      const start=i,tones=Array.isArray(colors)?colors:null;
      const dome=part==='Vault'&&obj==='Sky',water=obj==='Sea',housing=part==='Facades';
      const lamp=part==='Paving'||part==='Planking'||part==='Stringers'||part==='Gauge';
      const trim=part==='Belt'||part==='Dial'||part==='Ogee'||part==='Gallery'||part==='Parapet'||part==='Headlamp';
      const person=obj==='Host'||obj==='Keeper'||obj==='Poet'||obj==='Seller';
      const vault=part==='Vault'||part==='Porch'||part==='Piers';
      const cloth=part==='Awning'||part==='Parasol'||part==='Sail';
      const stone=part==='Taper'||part==='Buttress',archShade=vault||part==='Voussoirs';
      const deck=part==='Paving',crown=part==='Ogee',column=obj==='Light',boat=obj==='Skiff';
      // Store smooth cross-section normals at each ring. Longitudinal creases stay sharp.
      const normals=round?rows.map((row,j)=>{
        const lo=rows[j-1]||(loop?rows[L-1]:row),hi=rows[j+1]||(loop?rows[0]:row);
        return row.map((a,k)=>{
          const b=row[(k+1)%N],c=row[(k+N-1)%N],u=hi[k],v=lo[k];
          return normal(b,c,u,v);
        });
      }):null;
      function normal(a,b,c,d){
        const x=a[0]-b[0],y=a[1]-b[1],z=a[2]-b[2],u=c[0]-d[0],v=c[1]-d[1],w=c[2]-d[2];
        const X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u,r=1/(sqrt(X*X+Y*Y+Z*Z)||1);
        return [X*r,Y*r,Z*r];
      }
      function vertex(a,n,col,j){
        const x=a[0],y=a[1],z=a[2],u=n[0],v=n[1],w=n[2];
        out[i++]=x;out[i++]=y;out[i++]=z;out[i++]=u;out[i++]=v;out[i++]=w;
        if(dome)col=tones[j];
        let R=(col>>16)/255,G=(col>>8&255)/255,B=(col&255)/255;
        if(em<.95){
          // Cool occluded sides, apricot rim, warm bounced light on raised mouldings.
          let key=max(0,u*.74+v*.54+w*.395);
          if(cloth)key=abs(.69*u+.53*v+.435*w);
          const sky=max(0,v),under=max(0,-v),low=max(0,1.05-y*.91);
          let ao=1-min(.28,low*.173)-.28*under;
          if(housing)ao*=j?.944:.49;
          if(vault)ao*=.755+.16*key;
          if(stone)ao*=.98-.26*max(0,(y-6.49)*.7);
          const visibility=a[3]===undefined?.67:a[3]/7;
          ao*=.459+.891*visibility;
          let pool=0;
          if(column&&y>7.72&&y<10.36)pool=.32*max(0,1.016-.44*abs(y-9.16));
          if(crown)pool=.36+.756*under;
          if(archShade){
            const dx=abs(x)-(x>0?10.427:10.6),a=(z+(x>0?2.62:1.47))/(x>0?3.47:3.05);
            pool=.923/(1+dx*dx+(y-2.37)**2+15*(a-Math.round(a))**2);
          }
          if(lamp){
            const dx=abs(x)-(z< -2.97?1.81:3.26);
            const dz=min(abs(z+3.06),abs(z-2.46),abs(z-6.61),abs(z+9.44));
            pool=1.118/(1+dx*dx+dz*dz);
            ao*=.789+.141*sky;
            if(deck&&j===2)ao*=v>.9?1:1.36;
            if(deck&&!s.connected)ao*=1-.387/(1+(.62*x+1.24)**2+(.71*z+.58)**4);
            if(deck&&v>.9)pool+=.243/(1+(x+1.931)**2+2*(z-1.42)**2);
          }
          if(person){ao*=1.146;pool=.25+.145*max(0,w);}
          if(boat)pool=.18+.758/(1+2*(x-3.57)**2+(z+1.16)**2);
          if(water){ao=.475+.489*max(0,1-abs(abs(x)-5.642)*.31);pool=.021;}
          const rim=trim?.39*max(0,u+v*.61):0;
          const k=em*.77,ambient=.717+.157*sky;
          R=R*(k+(1-k)*ao*(ambient-.04+.612*key+pool+rim))+.045*pool;
          G=G*(k+(1-k)*ao*(ambient-.011+.422*key+.581*pool+rim));
          B=B*(k+(1-k)*ao*(ambient+.218+.107*key+.109*pool+rim))+.047*(1-key);
          if(col===0xf4b05d||col===0xe17e4f||col===0xad5739){
            const gleam=max(0,1-4.3*abs(v-.537-.27*u));
            R+=gleam*.327;G+=gleam*.31;B+=gleam*.172;
          }
          if(part==='Enamel'&&col===0xc4323a){
            R*=j===4?.691:1.067;G*=.872;B*=.842;
          }
          if(water&&part==='Basin'){
            const shade=1-.46*max(0,1-.274*(x-5.73)**2-.614*(z+2.56)**2);
            R*=shade;G*=shade*(.619+.512*ao);B*=shade*(.809+.237*ao);
          }
        }else if(em<1.5){
          if(part==='Windows'||part==='Seal'||part==='Dormer'||sheet){
            // Warm sill light, cool at the crown. The blue state remains distinct.
            R*=j?.867:1.123;
            G*=j?.697:1.32;B=B*(j?.872:1.492)+.034;
          }else if(part==='Dial'){
            const t=(y-6.14)/1.21;
            G*=.94-.144*t;B*=.767-.258*t;
          }else if(L>2){
            G*=j===0?.621:1.07;B*=j===0?.47:1.093;
          }
        }else if(dome){
          const sunset=max(0,(x*.624-z*.78)/51);
          const cloud=sunset*sunset*max(0,1-abs(y-19)*.038);
          R+=.145*cloud;G+=.047*cloud;
        }
        out[i++]=min(1,R);out[i++]=min(1,G);out[i++]=min(1,B);
        out[i++]=em>=.95?em:.818+.147*em;
      }
      // Both triangles in a ruled face share their diagonal, including normals and tint.
      function copy(from){
        for(let k=0;k<10;k++)out[i++]=out[from+k];
      }
      for(let j=0;j<(loop?L:L-1);j++){
        const l=(j+1)%L,A=rows[j],B=rows[l],c=tones?tones[j%tones.length]:colors;
        for(let k=0;k<(sheet?N-1:N);k++){
          if(mask&&omit())continue;
          const b=(k+1)%N;
          const n=round?null:normal(A[b],A[k],B[k],A[k]);
          const P=round?normals[j][k]:n,Q=round?normals[j][b]:n,T=round?normals[l][b]:n,U=round?normals[l][k]:n;
          vertex(A[k],P,c,j);vertex(A[b],Q,c,j);vertex(B[b],T,c,l);
          copy(i-30);copy(i-20);vertex(B[k],U,c,l);
        }
      }
      if(!sheet&&!loop)for(const j of [0,L-1]){
        if(mask&&omit())continue;
        const row=rows[j],c=tones?tones[j?min(tones.length-1,L-2):0]:colors;
        const n=normal(row[j?1:N-1],row[0],row[j?N-1:1],row[0]);
        for(let k=1;k<N-1;k++){
          vertex(row[0],n,c,j);vertex(row[j?k:k+1],n,c,j);vertex(row[j?k+1:k],n,c,j);
        }
      }
      usage[batch]=i;
      if(inspect)inspect(obj,part,rows,flags,batch,start,i);
    }
    quayPlan(s,tessellate,(type,pos,...a)=>{
      if(type==='glow'&&a[1]===0xfff1bc){a[1]=0xffa457;a[2]*=.84;}
      if(type==='ninthShadow'||type==='ninthLight'){
        m.group('ninth',true);
        m[type==='ninthShadow'?'shadow':'glow'](...pos,...a);
        m.group();
      }else m[type](...pos,...a);
    });
    promenade(m);
    // Original quest character keeps its silhouette, location, pick envelope and light.
    m.group('silk',true);silk(m,2.106,2.118,-1.751,.98);
    // The two postal owls share the pier with the ferryman and tea stall.
    // Keep the courier's centre and the interaction used by existing saves.
    m.group('postOffice');
    courier(m,2.172,2.335,1.062,0x20818b,!!s.wordBridge);
    m.group('porter');
    courier(m,s.connected?-2.59:1.518,s.connected?-.48:1.663,.58,0x426092,!!s.connected,true);
    m.group('postOffice');
    // Two rows of lamps run from the boot of the bridge to the other bank.
    if(s.connected&&s.wordBridge)for(const side of [-1,1])for(let j=0;j<7;j++){
      const z=-3.43-j*.913, y=.146*(1-((z+6.42)/3.47)**2), x=side*1.386;
      const tone=(j+(side>0?1:0))%2?glowBlue:flame;
      m.post(x,y,z,.067,.65,brass);
      m.post(x,y+.65,z,.116,.21,tone,.081,8,1);
      m.post(x,y+.86,z,.123,.064,dark,.026,8);
      m.glow(x,y+.74,z+.11,.65,tone,.69);
      m.box(side*1.194,y+.036,z,.166,.024,.314,tone,1,.28*side);
    }
    // A letter crosses the water at the end of the hawser.
    m.group('mail');
    m.box(-2.949,.913,1.726,.605,.363,.389,copper);
    m.box(-2.949,.915,1.726,.073,.374,.401,lemon,.61);
    for(const sign of [-1,1])m.rod([-2.949,1.382,1.726],[-2.949+sign*.24,1.085,1.726],.016,brass);
    m.rod([-2.949,1.382,1.726],[-2.949,3.301,1.726],.018,brass);
    m.group('postOffice');
    m.post(-3.209,.005,1.726,.078,3.462,dark);
    m.box(-3.083,3.38,1.726,.52,.099,.149,brass);
    m.post(-2.949,3.006,1.726,.048,.368,brass);
    // Separate light batches mark the staggered relay, fixed in reduced motion.
    for(let i=0;i<3;i++)for(const d of [-1,1]){
      const x=d*[3.212,1.815,1.827][i],z=[6.61,-3.026,-9.443][i],y=[2.493,2.28,2.114][i];
      m.glow(x,y,z,.75,s.wordBridge?glowBlue:flame,.62,'relay'+i+'glow');
    }
    if(!full&&Math.ceil(face/6)!==visible.length)throw Error('Quay visibility table');
    if((sample+1>>1)!==skyAccess.length)throw Error('Quay section count');
    const data=m.finish();
    for(const name of Object.keys(bins))if(data[name])throw Error('Duplicate quay stream '+name);
    for(const name of Object.keys(bins))data[name]=bins[name].subarray(0,usage[name]);
    return {world:1,sky:0x554773,haze:0x64618a,fog:.0162,data};
  }
  function quayMotion(t){
    return {paperFerry:[6.5*sin(t*.24),.036*sin(t*1.9),.17*cos(t*.46)],gesture:[.009*sin(t*1.76),.018*sin(t*2.25),.011*sin(t*1.76)],skiff:[0,.028*sin(t*1.72),0],tide:[.118*sin(t*1.29),0,.085*sin(t*1.32)],
      flock:[.97*sin(t*.71),.199*sin(t*1.42),.17*sin(t*.71)],silk:[.054*sin(t*2.7),.092*sin(t*2.22),0]};
  }
  function tunnel(){
    const m=Mesh.workshop(),{box,post,line,ball,glow}=m;
    for(let i=0;i<12;i++){
      const z=6-i*2.55;
      gate(m,z,1.325,1.357,i<5?glowBlue:flame,true);
      for(const j of [-1,1])lamp(m,j*1.198,.01,z+1,1.55);
    }
    for(let j=0;j<54;j++)box(0,-.065,6.41-j*.565,3.65,.115,.41,0x682f42);
    for(const j of [-1,1]){
      box(j*.611,.022,-8.12,.071,.06,31.42,brass,.781);
      for(let i=0;i<3;i++)box(j*1.332,.435+i*.7,-8.12,.052,.044,31.42,i?teal:brass,.52);
    }
    // The closed mail gates fill this opening during the crossing.
    for(const side of [-1,1])glow(side*1.12,1.178,-21.43,1.26,0xffbb44,.42);
    return {world:1,sky:0x161736,haze:0x704463,fog:.029,data:m.finish()};
  }
  function market(s,open=false){
    const m=Mesh.workshop(),rng=random(102);
    const {box,post,rod,ball,glow,shadow}=m;
    if(!open){
      sky(m,rng,true);
      box(0,-.238,-1,48,.475,49,ice);
    }
    // The lane runs along -Z. Keep the centre clear for the customs desk and the car.
    const {quad,tri,line}=m;
    const wood=0x663341, beam=0x39263a, honey=0xffac49, snow=0xe6f6ff, pine=0x185068;
    const drift=(x,z,w,h,d)=>ball(x,.008,z,w,h,d,snow,.13,8);
    function pendant(x,y,z,k){
      post(x,y-.19*k,z,.083*k,.11*k,honey,.15*k,7,.82);
      post(x,y-.08*k,z,.15*k,.205*k,lemon,.118*k,7,1);
      post(x,y+.125*k,z,.177*k,.103*k,wood,.05*k,7);
      post(x,y-.265*k,z,.034*k,.087*k,brass,.077*k,5,.65);
      glow(x,y,z+.13*k,.87*k,0xff8425,.69);
    }

    // Stepped ridge line, deep window reveals and snow shelves. The track ends under a clock.
    // Signed width flips the normal for windows facing the opposite lane.
    function pane(x,y,z,w,h,c,e=0){
      quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,e);
    }
    function house(x,z,w,h,r,c,clock=false){
      box(x,h/2,z-1.6,w,h,3.2,c);
      const l=x-w/2,b=x+w/2;
      for(const f of [z,z-3.2])tri([l,h,f],[b,h,f],[x,h+r,f],c);
      for(const i of [-1,1]){
        const end=x+i*(w/2+.24);
        quad([x,h+r+.16,z+.32],[end,h-.08,z+.32],[end,h-.08,z-3.5],[x,h+r+.16,z-3.5],snow,.25,[0,1,0]);
        rod([x,h+r+.08,z+.32],[end,h-.15,z+.32],.136,ice,.172,6);
        rod([x,h+r-.13,z+.16],[end,h-.36,z+.16],.106,wood,.12,4);
        box(x+i*(w/2-.11),h/2,z,.17,h,.3,beam);
        for(let j=0;j<3;j++)post(end-i*j*.135,h-.14+j*.13,z+.32,.068,-.19-rng()*.42,ice,0,5,.45);
      }
      box(x+.26*w,h+r*.48,z-1,.46,r+.52,.49,wood);
      box(x+.26*w,h+r*.98+.3,z-1,.61,.18,.62,snow);
      if(clock){
        const y=h+.38;
        rod([x,y,z],[x,y,z+.28],.92,beam,.86,16);
        rod([x,y,z+.27],[x,y,z+.34],.77,lemon,.75,16,1);
        for(let j=0;j<12;j++)box(x+.62*sin(j*PI/6),y+.62*cos(j*PI/6),z+.35,.064,.08,.04,wood);
        line([[x-.35,y+.18,z+.39],[x,y,z+.39],[x,y+.55,z+.39]],.045,beam);
        glow(x,y,z+.45,1.8,honey,.39);
      }else{
        rod([x,h+.29,z],[x,h+.29,z+.16],.37,beam,.33,8);
        rod([x,h+.29,z+.15],[x,h+.29,z+.19],.245,flame,.245,8,.95);
      }
      if(clock){
        // Recessed carriage arch aligned with the two existing rails.
        const axis=3.378,arc=(j,r,d)=>[axis+r*cos(j*PI/14),2.57+r*sin(j*PI/14),z+d];
        pane(axis,1.285,z+.03,2.78,2.57,dark);
        for(const i of [-1,1]){
          box(axis+i*1.52,1.285,z+.19,.29,2.57,.43,beam);
          box(axis+i*1.52,2.55,z+.23,.42,.18,.56,brass);
          pendant(axis+i*1.52,2.24,z+.49,1.19);
        }
        for(let j=0;j<14;j++){
          tri([axis,2.57,z+.03],arc(j,1.39,.03),arc(j+1,1.39,.03),dark);
          quad(arc(j,1.39,.38),arc(j,1.67,.38),arc(j+1,1.67,.38),arc(j+1,1.39,.38),j%2?wood:beam);
          quad(arc(j,1.39,.03),arc(j,1.39,.38),arc(j+1,1.39,.38),arc(j+1,1.39,.03),copper);
          rod(arc(j,1.69,.41),arc(j+1,1.69,.41),.091,snow,.091,5);
        }
      }
      for(let y=h-1.18;y>(clock?4.8:.48);y-=1.64){
        box(x,y-.69,z,w+.14,.147,.45,wood);
        box(x,y-.58,z+.16,w+.24,.105,.48,ice);
        for(let j=-1;j<=1;j++){
          const u=x+j*w*.29,f=z+(j?.055:.29),lit=rng()>.27;
          box(u,y,f-.17,.79,1.09,.49,beam);
          pane(u,y,f+.12,.61,.89,lit?(rng()>.44?flame:0xff984d):0x346080,lit?1:0);
          pane(u,y,f+.135,.049,.96,wood);
          pane(u,y+.19,f+.14,.65,.054,wood);
          box(u,y+.54,f+.09,.93,.12,.43,snow);
          if(lit&&!j&&!clock)glow(u,y,f+.18,1.04,honey,.32);
        }
      }
      if(!clock)drift(x,z+.33,w*.64,.54,.88);
    }
    const row=[
      [-10,-6.8,4,6,2,pine],[-6.3,-7.7,3.35,4.35,1.6,wood],
      [-2.89,-8.6,3.5,3.54,1.4,0x714666],[.22,-9.6,2.85,5.75,2.8,pine],
      [3.47,-10,3.86,6.56,2.42,0x93424d,true],[7,-7.75,3.3,6.43,1.9,wood],
      [10.55,-6,3.83,4.3,2,pine]
    ];
    if(!open)for(const args of row)house(...args);

    // A common joinery section, rotated for the two side counters.
    function booth(cx,cz,turn,k,cloth,mail=false){
      const co=cos(turn),si=sin(turn);
      const pt=(x,y,z)=>[cx+k*(x*co+z*si),y*k,cz+k*(z*co-x*si)];
      const block=(x,y,z,w,h,d,c,e=0)=>box(...pt(x,y,z),k*w,k*h,k*d,c,e,turn);
      const bar=(a,b,r,c,e=0)=>rod(pt(...a),pt(...b),r*k,c,r*k,5,e);
      const pot=(x,y,z,r,h,c,t=r,n=8,e=0)=>post(...pt(x,y,z),r*k,h*k,c,t*k,n,e);
      const orb=(x,y,z,r,c)=>ball(...pt(x,y,z),r*k,r*k,r*k,c,.34,5);
      shadow(...pt(0,.009,-.86),k*(turn?1.32:2.27),k*(turn?2.27:1.32),.73);
      block(0,1.16,-2.15,3.375,2.32,1.733,wood);
      block(0,1.55,-1.26,2.94,1.49,.17,beam);
      for(let j=-3;j<=3;j++){
        block(j*.39,1.56,-1.162,.356,1.19,.06,mail&&s.sent?lemon:j%2?0xffbe5d:0xff9138,.89);
        block(j*.39,1.89,-1.115,.38,.04,.05,wood);
      }
      block(0,.363,-.92,3.12,.726,.72,beam);
      for(let j=-5;j<=5;j++){
        const x=j*.276;
        quad(pt(x-.127,.085,-.522),pt(x+.127,.085,-.522),pt(x+.127,.675,-.522),pt(x-.127,.675,-.522),j%2?0x97433b:0xaf5041,.13);
      }
      block(0,.75,-.91,3.26,.1,.86,0xe68c47,.36);
      for(const y of [.12,.65])block(0,y,-.502,3.11,.056,.08,brass,.4);
      for(const i of [-1,1]){
        const u=i*1.52;
        block(u,1.2,-.54,.136,2.4,.136,wood);
        block(u,2.35,-1.56,.14,.12,2.65,beam);
        bar([u,1.81,-.54],[i*1.05,2.31,-.54],.071,wood);
        bar([u,1.65,-.54],[u,2.35,-1.29],.076,wood);
        for(const y of [.21,.78,1.8,2.27])block(u,y,-.54,.173,.086,.173,brass,.42);
        block(u,2.77,-1.67,.126,.92,.126,wood);
        bar([u,2.34,-.32],[u,3.22,-1.67],.048,wood);
        const v=1.235*i;
        bar([v,2.42,-.33],[v,2.01,-.33],.018,brass);
        pendant(...pt(v,1.85,-.33),k*.86);
      }
      block(0,2.32,-.54,3.46,.112,.14,wood);
      block(0,2.367,-1.03,3.37,.092,1.05,beam);
      block(0,2.41,-.247,3.58,.06,.052,brass,.58);
      for(const i of [-1,1]){
        block(1.52*i,2.39,-.39,.112,.12,.43,wood);
        if(mail){
          const u=1.52*i;
          for(let j=0;j<3;j++)pot(u-.122*i*j,2.5,-.233,.041,-.104-.065*(j%2),ice,0,5,.65);
          block(u,1.33,-.54,.114,.89,.172,0xa84b37);
          for(const y of [1.01,1.61])orb(u,y,-.643,.039,brass);
        }
      }
      block(0,3.18,-1.67,3.56,.117,.13,beam);
      // Tension along the ridge and rolled hem. Each gore has its own scallop.
      const clothPoint=(u,t,drop=0)=>pt(u*1.8,2.41+.13*u*u+.78*t-.19*sin(PI*t)-drop,-.22-1.45*t);
      for(let j=0;j<11;j++){
        const a=j*2/11-1,b=(j+1)*2/11-1,c=j%2?0xffcc79:cloth;
        const p=(u,t,d)=>clothPoint(u,t,d);
        for(const t of [0,.25,.5,.75]){
          quad(p(a,t),p(b,t),p(b,t+.25),p(a,t+.25),c,.46);
        }
        quad(p(a,1),p(b,1),pt(b*1.8,2.31,-3.18),pt(a*1.8,2.31,-3.18),ice);
        for(let l=0;l<4;l++){
          const u=a+(b-a)*l/4,v=u+(b-a)/4;
          const d=.105+.139*sin(PI*l/4),e=.105+.139*sin(PI*(l+1)/4);
          quad(p(u,0),p(u,0,d),p(v,0,e),p(v,0),c,.54);
          quad(p(u,0,d),p(u,0,d+.028),p(v,0,e+.028),p(v,0,e),honey,.86);
        }
        if(!(j%2))orb((a+b)*.9,2.22+.13*a*a,-.193,.04,lemon);
      }
      for(const i of [-1,1]){
        // Follow the curved canvas edge instead of cutting through its profile.
        for(const t of [0,.25,.5,.75])tri(clothPoint(i,t),clothPoint(i,t+.25),pt(i*1.8,2.31,-3.18),cloth,.32);
        ball(...pt(i*1.36,2.538,-.31),k*(turn?.26:.48),.094*k,k*(turn?.48:.26),snow,.3,7);
      }
      // Wicker baskets, twin hoop rims and bent handles.
      function basket(x,y,z,r,fruit){
        pot(x,y,z,r*.72,r*.78,0xc96a32,r,9,.21);
        for(const h of [.3,.74])pot(x,y+r*h,z,r*(.77+.39*h),.039,brass,r*(.77+.39*h),9,.52);
        for(let j=0;j<6;j++){
          const u=j*PI/6,v=u+PI/6;
          bar([x+r*cos(u),y+r*(.74+sin(u)),z],[x+r*cos(v),y+r*(.74+sin(v)),z],.018,wood);
        }
        for(let j=0;j<5;j++)orb(x+r*.59*cos(tau*j/5),y+.87*r,z+r*.59*sin(tau*j/5),r*.35,fruit);
        orb(x,y+1.23*r,z,r*.41,fruit);
      }
      if(mail){
        // Diamond inlays below the till.
        for(let j=-2;j<=2;j++){
          const x=j*.55;
          for(const [w,h,z,c] of [[.217,.186,-.465,brass],[.148,.125,-.458,wood]]){
            quad(pt(x-w,.386,z),pt(x,.386-h,z),pt(x+w,.386,z),pt(x,.386+h,z),c,.43);
          }
          orb(x,.386,-.448,.038,lemon);
        }
        // A shelf with letter slots behind the travelling parcel.
        block(-.756,1.46,-1.012,1.12,.071,.285,wood);
        for(let j=0;j<4;j++){
          const u=-1.145+j*.258;
          block(u,1.602,-1.034,.215,.21,.128,j%2?pine:wood,.19);
          block(u,1.706,-1.03,.185,.126,.069,lemon,.86);
          block(u,1.607,-.965,.11,.047,.021,brass,.71);
        }
      }
      basket(-.99,.8,-.824,.296,0xff5523);
      if(mail)basket(.27,.8,-.781,.254,0xffb226);
      else for(let j=0;j<3;j++){
        const y=.8+j*.164;
        pot(.224,y,-.835,.272,.15,j%2?wood:0xce5d2f,.272,9);
        pot(.224,y+.13,-.835,.281,.035,honey,.281,9,.46);
      }
      if(mail)for(const [x,y,z,w,h,c] of [[-.36,.8,-.78,.5,.29,pine],[-.41,1.09,-.8,.34,.18,cherry],[.91,.8,-.84,.49,.32,teal]]){
        block(x,y+h/2,z,w,h,.352,c,.31);
        block(x,y+h/2,z,.069,h+.012,.363,flame,.67);
        block(x,y+h*.63,z,w+.014,.049,.367,honey,.63);
      }
      else for(const [x,h,c] of [[-.39,.37,cherry],[.79,.27,pine],[1.13,.53,copper]]){
        pot(x,.8,-.81,.131,h,c,.153,7,.35);
        pot(x,.8+h,-.81,.167,.064,brass,.123,7,.5);
        block(x,.8+h*.49,-.664,.158,.121,.023,lemon,.61);
      }
      glow(...pt(0,1.53,-1.04),1.44*k,0xff721d,.38);
    }
    booth(-2.773,0,0,1,0xe72d3d,true);
    if(!open)booth(-1.28,-4.63,.19,.93,0x13877f);
    booth(4.84,.91,-PI/2,1.06,0x2a8799);
    booth(-5.04,2.48,PI/2,1,0x1b8491);

    FrostMail.lights(m,s,-2.773,2.38,-.16);
    // Winged wax seal, readable over the arcade from the square.
    const a=-2.773;
    for(const i of [-1,1]){
      box(a+i*.33,2.78,-1.11,.067,.75,.084,beam);
      for(let j=0;j<3;j++){
        const x=a+i*.46,y=3.139-j*.138,u=x+i*(.76-.144*j);
        const tip=y+.262-.064*j;
        quad([x,y,-1.12],[u,tip,-1.23],[u-i*.095,tip-.152,-1.21],[x,y-.123,-1.12],j===0?lemon:brass,.82);
        rod([x,y,-1.12],[u,tip,-1.23],.031,lemon,.012,5,.95);
      }
    }
    box(a,3.015,-1.11,1.103,.729,.158,wood);
    box(a,3.015,-1.016,1.033,.65,.046,lemon,1);
    line([[a-.514,3.299,-.98],[a,2.95,-.98],[a+.514,3.299,-.98]],.024,copper,.56);
    rod([a,2.953,-.984],[a,2.953,-.91],.114,cherry,.103,12,.76);
    glow(a,3.015,-.9,1.11,honey,.29);

    // Two high tie points keep the cable above the pantograph.
    for(const x of [-4.54,4.92]){
      post(x,0,-1.87,.081,4.66,beam,.06,6);
      post(x,4.53,-1.87,.125,.23,brass,.026,6,.45);
    }
    const cable=t=>[-4.54+9.46*t,4.53-4.19*t*(1-t),-1.87];
    for(let i=1;i<=26;i++){
      const p=cable(i/26);
      rod(cable((i-1)/26),p,.015,beam,.015,4);
      if([2,11,15,19,25].includes(i)){
        const [x,y,z]=p;
        rod(p,[x,y-.161,z],.013,wood,.013,4);
        pendant(x,y-.252,z,.54);
      }else if(i%2===1||i===6)ball(...p,.046,.069,.046,lemon,1,4);
    }

    // Fir skirts have staggered tiers, with snow projecting over their lower edges.
    function fir(x,z,h){
      shadow(x,.008,z,h*.39,h*.36,.6);
      post(x,0,z,h*.041,h*.32,wood,h*.025,6);
      for(let j=0;j<4;j++){
        const y=(.105+.182*j)*h,r=(.263-j*.036)*h;
        post(x,y,z,r,h*.34,pine,0,7);
        post(x,y+h*.047,z,r*.97,h*.31,ice,0,7,.28);
      }
      drift(x,z,h*.27,h*.084,h*.26);
    }
    for(const tree of [[-5,-4.68,4.24],[1.37,-6.02,4.82],[5.49,-4.4,5.34],
      [5.1,4.12,3.67],[-4.7,5.87,4.23],[-6.3,7.7,6],[5.6,7.3,5.42],
      [-3.6,9,5.1],[1.74,10,5.73],[4.92,10,4.92],[-2.35,9.77,3.85]])if(!open||tree[0]!==1.37)fir(...tree);

    // Two-tone boot marks with a separate heel, following an arc to the post.
    for(let j=0;j<16;j++){
      const t=j/15,i=j%2?1:-1,x=-.09-2.27*t*t+i*.096,z=4.46-3.97*t-i*t*.094;
      const yaw=Math.atan(1.14*t)-i*.108;
      for(const d of [-.064,.071]){
        const u=x+d*sin(yaw),v=z+d*cos(yaw);
        const mark=(a,r,h,y)=>[u+r*cos(a)*cos(yaw)+h*sin(a)*sin(yaw),y,v+h*sin(a)*cos(yaw)-r*cos(a)*sin(yaw)];
        for(let l=0;l<8;l++){
          const start=l*PI/4,end=start+PI/4,h=d<0?.079:.042;
          tri([u,.003,v],mark(end,.055,h,.003),mark(start,.055,h,.003),l<4?0x87a9c5:0x7197b2,.31);
        }
      }
    }
    for(let j=0;j<22;j++){
      const v=7-j*.782;
      quad([2.563,.009,v+.074],[4.193,.009,v+.074],[4.193,.009,v-.074],[2.563,.009,v-.074],0x7796ac,.34);
    }
    for(const [x,z,r] of [[-4.22,.42,.68],[-1.18,-.21,.44],[1.58,-1.94,.6],
      [1.82,2.43,.68],[-2.29,2.58,.82],[4.57,2.32,.56],[-.65,-4,.79],[4.62,-2.16,.65]]){
      drift(x,z,r,r*.356,r*.81);
      drift(x-r*.65,z+.23,r*.57,r*.21,r*.56);
      drift(x+r*.71,z-.15,r*.53,r*.25,r*.49);
    }

    // The return view looks across a low snow fence to the lit lodge.
    drift(0,11.86,1.35,.61,.97);
    for(const side of [-1,1]){
      const x=side*3.35,z=13.42;
      box(x,2,z,5.9,4,3.8,side<0?wood:pine);
      tri([x-2.95,4,z-1.9],[x+2.95,4,z-1.9],[x,6.32,z-1.9],wood);
      for(const i of [-1,1]){
        const u=x+i*3.26;
        quad([x,6.48,z-2.32],[u,3.88,z-2.32],[u,3.88,z+2.24],[x,6.48,z+2.24],ice,.31,[0,1,0]);
        rod([x,6.41,z-2.32],[u,3.81,z-2.32],.15,snow,.15,6);
      }
      for(let j=-2;j<=2;j++){
        const u=x+j*1.1;
        for(const y of [1.01,2.88]){
          box(u,y,z-1.91,.86,1.31,.23,beam);
          pane(u,y,z-2.065,-.64,1.11,j%2?flame:0xff9a38,1);
          pane(u,y+.19,z-2.09,-.67,.085,beam);
          pane(u,y,z-2.11,-.055,1.12,beam);
          glow(u,y,z-2.12,1.16,honey,.49);
        }
      }
      for(const y of [1.95,3.97])box(x,y,z-1.99,6.15,.146,.49,snow);
      for(const y of [.23,.62])box(x,y,8.48,5.71,.102,.107,wood);
      box(x,.71,8.48,5.78,.09,.133,ice);
      for(let j=-3;j<=3;j++){
        const u=x+j*.935;
        box(u,.44,8.48,.154,.88,.152,beam);
        ball(u,.897,8.48,.132,.096,.137,snow,.16,5);
      }
      pendant(side*.54,1.085,8.48,.88);
    }
    lamp(m,-4.353,0,.082);lamp(m,1.294,0,-1.555);
    // The return bell is mounted on the platform and stays when the night car leaves.
    if(!s.dispatched){m.group('mailcar',true);carriage(m,3.378,-2.027);m.group();}
    else{
      for(let j=0;j<14;j++){
        const z=-.67-j*.47;
        ball(3.378,.034,z,.061,.041,.086,flame,1,6);
        glow(3.378,.088,z,.36,flame,.56);
      }
    }
    post(2.42,0,.24,.082,1.57,teal);
    const bell=Actors.rig(m,'radio');
    bell('bell',[2.42,1.54,.24]);
    post(2.42,1.54,.24,.23,.27,brass,.097,10,1);
    glow(2.42,1.6,.24,.68,lemon,.6);
    bell();
    courier(m,-3.04,.28,.82,0x245478,s.sent);
    courier(m,s.dispatched?2.45:1.72,s.dispatched?.86:-.19,.67,0x8e3542,s.dispatched,true);
    // The post runs from the stall to the receiving box.
    m.group('parcel');
    box(-1.89,1.49,-.61,.327,.218,.221,teal);
    box(-1.89,1.49,-.61,.061,.227,.232,flame,.8);
    m.group();
    for(const i of [-1,1])box(3.378+i*.61,.011,-2.38,.118,.067,21,brass);
    const x=s.sent?-1.596:open?-1.22:0,z=s.sent?.41:open?.06:-.848;
    m.group('snowman',true);
    shadow(x,.008,z,1,.778);
    ball(x,.559,z,.655,.622,.618,0xf6faff,.346,18);
    const part=Actors.rig(m,'snow','snowman');
    const head=()=>part('head',[x,1.09,z]);
    head();
    ball(x,1.363,z,.469,.476,.444,0xfffaff,.36,18);
    post(x,1.74,z,.555,.077,dark);post(x,1.76,z,.374,.387,dark);
    post(x,1.816,z,.39,.127,cherry);
    part();
    post(x,.956,z,.479,.178,cherry);
    box(x+.217,.825,z+.484,.184,.593,.114,cherry);
    for(const i of [-1,1]){
      head();
      ball(x+i*.174,1.449,z+.401,.048,.067,.042,dark);
      if(i===1)part('wave',[x+.41,.766,z]);else part();
      rod([x+i*.41,.766,z],[x+i*.93,1.142,z+.14],.039,copper);
    }
    head();
    rod([x,1.294,z+.394],[x-.176,1.301,z+.848],.108,0xff7822,.009);
    m.group();
    if(!s.sent&&!open)box(0,.873,-2.556,3.11,.138,.134,cherry);
    if(s.sent)glow(-2.774,1.4,-.79,2.1,flame,.584);
    // Reuse the soft contact falloff for amber reflections on the snow.
    const pools=[[-2.7,.42,2.31,1.31,.53],[1.3,-1.45,1.29,1.58,.51],
      [3.38,.05,1.28,1.66,s.dispatched?.12:.49],[-1.2,-4.36,2,1.43,.4],[4.9,.97,1.29,2,.51]];
    for(const [u,v,w,d,opacity] of pools)shadow(u,.006,v,w,d,opacity);
    const data=m.finish(),shade=data.shadow;
    // Each shadow is a six-vertex quad, XYZ / normal / RGB / opacity.
    for(let i=shade.length-pools.length*60;i<shade.length;i+=10){
      shade[i+6]=1;shade[i+7]=.69;shade[i+8]=.32;
    }
    return {world:1,sky:0x31436b,haze:0x8db6cd,fog:.049,data};
  }
  Object.assign(Scenes,{clearQuay,quayWalk,city,quayMotion,market,tunnel,carriage,silk,lamp,sky,gate});
})();
