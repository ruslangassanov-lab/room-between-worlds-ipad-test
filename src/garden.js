(() => {
  'use strict';
  const {sin,cos,PI}=Math, {tau,random}=Mesh;
  const leaf=0x187769, aqua=0x5effe0, lime=0xe0ff85, honey=0xffc362, wood=0x754858, navy=0x252044, pink=0xff769e;
  // Positions shared by the props and picks. A later scene can replace one zone at a time.
  const markers={
    pier:{tram:[-2.81,1.34,-.88],voice:[-.944,.99,.47],shade:[.61,1.21,-.815],iva:[2.78,1.58,-1.288],call:[-.238,2.77,-2.36]},
    cove:{snail:[-2.192,1.17,-.87],choir:[.56,1.47,-1.41],shell:[2.62,2.15,-1.649]},
    crown:{song:[.135,1.61,-1.32],call:[2.28,1.62,-.991],silk:[-2.09,2.113,-1.66]},
    glass:{glass:[0,1.24,-1.37],iva:[2.77,1.51,-1.554],pod:[-2.544,1.96,-1.31]},
    bank:{reed:[-2.456,1.57,-1.477],call:[2.538,2.25,-1.1],scars:[.13,2.223,-3.117],tags:[.111,.893,-.07]},
    delta:{route:[.66,1.13,.26],end:[.327,2.535,-4.764],tram:[-2.718,1.24,-.902]}
  };
  function garden(s,pawTrail=false,open=false){
    if(s.zone==='pier')return rootPier(s,markers.pier,open);
    const {zone,done:d}=s,p=markers[zone],m=Mesh.workshop();
    const {box,ball,line,rod,post,shadow,glow}=m;
    const rng=random(['pier','cove','crown','glass','bank','delta'].indexOf(zone)+411);
    const cove=zone==='cove',crown=zone==='crown',bank=zone==='bank';
    const hue=({pier:aqua,cove:pink,crown:honey,glass:lime,bank:0x9cadff,delta:0x7affff})[zone];
    const light=(x,y,z,r,c=hue)=>{
      ball(x,y,z,r,r,r,c,1,7);glow(x,y,z+.04,r*5.2,c,.66);
    };
    function lily(x,y,z,r,c){
      for(let j=0;j<7;j++){
        const a=tau*j/7;
        ball(x+cos(a)*r*.562,y+sin(a)*r*.562,z,.5*r,.21*r,.143*r,c,.83,8,a);
      }
      light(x,y,z+.14*r,.26*r,honey);
    }
    function bell(x,y,z,r,c){
      line([[x,y+.42*r,z],[x,y+1.273*r,z]],.02,honey);
      post(x,y-.288*r,z,.348*r,.654*r,c,.144*r,10,.5);
      post(x,y-.32*r,z,.407*r,.109*r,honey,.39*r,10,.84);
      light(x,y-.39*r,z,.103*r);
    }
    function wheel(x,y,z,r,c){
      line(Array.from({length:25},(_,i)=>[x+r*cos(tau*i/24),y+r*sin(tau*i/24),z]),.033,c,.746);
      for(let i=0;i<8;i++){
        const a=tau*i/8;
        rod([x,y,z],[x+r*1.193*cos(a),y+r*1.193*sin(a),z],.024,c,.034,6,.47);
      }
      light(x,y,z,.114,honey);
    }
    // Landscape translates each garden deck after construction.
    const origin=()=>open?[Tracks.origin(zone)[0],Tracks.plans.jungle.nodes[zone][3],Tracks.origin(zone)[1]]:null;
    function sprite(x,y,z,book){
      const part=Actors.rig(m,book?'scribe':'glass','',origin());
      const head=()=>part('head',[x,y-.45,z]);
      post(x,0,z,.438,1.225,book?0x705ca5:leaf,.196,12);
      head();
      ball(x,y-.17,z,.373,.414,.36,book?0xac818d:0x76beb1,.18,12);
      for(const i of [-1,1]){
        head();
        ball(x+.14*i,y-.123,z+.335,.059,.089,.036,navy);
        light(x+.15*i,y-.079,z+.364,.024);
        ball(x+.281*i,y+.202,z,.186,.43,.142,book?honey:leaf,.46,10,-i*.78);
        part('carry',[x,y-.557,z]);
        rod([x,y-.557,z],[x+.433*i,y-.377,z+.16],.089,leaf,.063);
      }
      if(book)box(x,y-.555,z+.38,.722,.427,.099,wood);
      else{head();lily(x,y+.221,z+.168,.245,pink);}
      part();
    }
    if(!open){
    Scenes.sky(m,rng,false,true);
    if(zone!=='glass'){
      ball(.22,6.42,-14.5,1.52,1.52,1.52,0xffefc6,2,24);
      glow(.22,6.42,-12.86,5.91,hue,.45);
    }
    // Pendant flowers, shorter fern fronds and fireflies along the waterline.
    for(const dir of [-1,1]){
      const stem=[dir*3.955,.042,-.418];
      for(let j=0;j<9;j++){
        const a=tau*j/9;
        const tip=[stem[0]+.935*cos(a),.883+.311*sin(a*3.24),stem[2]+.97*sin(a)];
        const mid=Mesh.mix(stem,tip,.586);
        rod(stem,tip,.032,leaf,.011,5);
        ball(...mid,.182,.58,.128,j%2?leaf:0x249d9c,.3,7,-.877*cos(a));
        if(j%3===0)lily(...tip,.223,hue);
      }
      const vine=Array.from({length:15},(_,j)=>[dir*(.923+.39*j),6.18-1.727*sin(j*.227),-2.916-.038*j]);
      line(vine,.049,leaf,.32);
      for(let j=0;j<vine.length;j++){
        const [x,y,z]=vine[j];
        const dy=.22+.575*rng();
        rod([x,y,z],[x,y-dy,z],.017,leaf,.012,4);
        ball(x+.077*dir,y-dy*.48,z,.104,.261,.096,0x208681,.32,7,-.741*dir);
        if(j%3===1)lily(x,y-dy,z,.212,hue);else light(x,y-dy,z,.057);
      }
      m.group('fireflies');
      for(let j=0;j<52;j++){
        const x=dir*(1+rng()*6),y=.204+rng()*3.84,z=-5.883-rng()*6.2;
        const r=.014+.021*rng(),c=j%2?lime:hue;
        ball(x,y,z,r,r,r,c,1,7);glow(x,y,z+.04,r*5.2,c,.66,'firefliesglow');
      }
      m.group();
    }
    box(0,-1.135,-2,49,.46,47,cove?0x672947:0x12435a,.27);
    for(let i=0;i<136;i++)box((rng()-.5)*27,-.897,rng()*23-16,rng()*.91,.009,.041,hue,.63);
    // Trunks in three rings, radial buttress roots, canopy and drooping lights.
    for(let i=0;i<29;i++){
      const a=i*2.4,r=7+rng()*13,x=cos(a)*r,z=sin(a)*r,h=6+rng()*8;
      if(Math.abs(x)<4&&z<0)continue;
      const t=rng()*1.747-1;
      rod([x,-1,z],[x+t,h,z],.734,0x382746,.244,9);
      for(let j=0;j<4;j++){
        const angle=j*tau/4+.34,dx=cos(angle),dz=sin(angle);
        rod([x,1.4,z],[x+2.32*dx,-1.32,z+2.32*dz],.355,wood,.215,7);
        rod([x+t,h*.673,z],[x+t+dx*2,h-.31,z+dz*2],.235,wood,.111,7);
        ball(x+t+dx*2,h-.213,z+dz*2,2.459,.745,1.881,0x135861,.064,8,dx*.32);
        const yy=2.436+rng()*4;
        rod([x+t+dx*2,h-.44,z+dz*2],[x+t+dx*2,yy,z+dz*2],.027,leaf,.025,4);
        light(x+t+dx*2,yy,z+dz*2,.104);
      }
      if(bank||crown){
        post(x,2.664,z,1.411,1.646,bank?wood:0x353d64,1.12,8);
        post(x,4.291,z,1.739,1.503,leaf,0,9);
        for(let j=0;j<6;j++)light(x+1.308*cos(j*tau/6),3.431,z+1.308*sin(j*tau/6),.125,honey);
      }
    }
    for(let j=0;j<22;j++){
      const z=6-j*.433;
      box(0,-.099,z,8.65,.192,.421,cove?0x994859:0x634459);
      for(const i of [-1,1]){
        if(!(j%4))post(4.19*i,-.98,z,.124,1.61,wood);
        if(j%3)box(i*(3.816-rng()*.717),.007,z,.754,.015,.022,0x825c52);
        if(j%2)box(i*1.526,.004,z,.076,.008,.252,0xad7553);
        if(j%2===0)light(4.19*i,.075,z,.055);
      }
    }
    }
    if(pawTrail&&(zone==='glass'||bank)){
      // Alternating paws depart the dome and reappear beside the river archive.
      for(let j=0;j<10;j++){
        const side=j%2?1:-1,z=-.69+.512*j,x=(bank?-1:1)*(.73+.822*sin(.36*j)+.136*side);
        const t=bank?1:-1;
        ball(x,.023,z,.103,.015,.083,0xffd679,1,7);
        for(let i=-1;i<=1;i++)ball(x+.079*i,.024,z+t*(.129-.033*Math.abs(i)),.035,.014,.042,lime,1,6);
        glow(x,.052,z,.28,honey,.36);
      }
    }
    if(!open&&(zone==='pier'||crown)){
      const on=crown?d.song:d.shade;
      for(let j=0;j<(on?23:3);j++){
        const z=-3.514-.431*j;
        box(0,.07*j,z,2.07,.173,.416,wood);
        for(const i of [-1,1])light(i,.07*j+.123,z,.064);
      }
      for(const i of [-1,1])for(let j=0;j<4;j++){
        const x=i*(2.088+j*.46);
        post(x,-1,-5.22,.087,3.8+j*.36,leaf);
        ball(x,2.823+j*.36,-5.22,.87,.322,.571,leaf,0,9,i*.7);
      }
    }
    if(p.tram&&!(zone==='pier'&&d.tags)&&(!open||d.tags)){
      m.group('coach',true);
      Scenes.carriage(m,p.tram[0],p.tram[2]);m.group();
      for(const sign of [-1,1])box(p.tram[0]+sign*.64,.048,1.354,.08,.096,9.23,honey);
    }
    if(p.call&&d.shade){
      const [x,y,z]=p.call;
      line([[x+.31,0,z],[x+.46,.41*y,z],[x,y,z]],.037,leaf);
      const blossom=Actors.rig(m,zone,'',origin());
      const heard=s.heard>>Garden.callHere(s)&1;
      blossom('bloom',[x,y,z]);lily(x,y,z,heard?.64:.477,heard?aqua:hue);blossom();
      if(heard)glow(x,y,z+.16,1.66,aqua,.62);
    }
    if(p.iva)sprite(...p.iva,false);
    if(p.reed)sprite(...p.reed,true);
    if(p.silk){
      m.group('silk');Scenes.silk(m,...p.silk,.991,'silk',origin());m.group();
    }
    if(zone==='pier'){
      const [x,y,z]=p.voice;
      post(x,0,z,.374,.822,wood,.311,8);
      post(x,.824,z,.142,.258,0xebd2a4,.192,12);
      post(x,1.084,z,.156,.013,wood);
      ball(x+.201,.964,z,.083,.086,.041,honey);
      for(const i of [-1,0,1]){
        const a=p.shade[0]+i*.584;
        post(a,0,-.82,.094,1.18,wood);
        wheel(a,1.22,-.82,.264,d.shade?honey:aqua);
      }
    }
    if(cove){
      const [x,y,z]=p.snail;
      m.group('snail');
      ball(x,.541,z,.93,.411,.527,0xd18c89,.24,14);
      ball(x+.4,1.039,z,.74,.743,.588,0x914273,.18,16);
      line(Array.from({length:42},(_,i)=>[x+.4+i*.014*cos(i*.314),1.039+i*.014*sin(i*.314),z+.574]),.036,honey,1);
      const feel=Actors.rig(m,'ulya','snail',origin());
      feel('feelers',[x-.544,.98,z]);
      ball(x-.544,1.15,z,.446,.483,.396,0xf5c384,.21,14);
      for(const i of [-1,1]){
        rod([x-.551,1.41,z],[x-.58+i*.28,1.913,z],.044,wood);
        ball(x-.58+i*.28,1.913,z,.111,.111,.111,0xffffbf);
        ball(x-.58+i*.28,1.912,z+.101,.045,.059,.041,navy);
      }
      feel();m.group();bell(...p.shell,1.31,honey);
      for(let i=0;i<7;i++){
        const x=.56+(i-3)*.33;
        post(x,0,-1.42,.117,1.467+.264*sin(i),wood,.077);
        light(x,1.467+.264*sin(i),-1.42,.149,d.choir&&i===3?aqua:hue);
      }
    }
    if(crown){
      for(const i of [-1,1])post(i*1.442,0,-1.317,.086,3.08,wood);
      box(0,3.05,-1.317,3.26,.194,.221,honey);
      for(const i of [-1,0,1]){
        m.group('bell'+(i+1),true);bell(i*.922,1.701,-1.317,1.078,d.song||s.heard>>[1,0,2][i+1]&1?aqua:honey);
      }
      m.group();
    }
    if(zone==='glass'){
      for(let j=0;j<9;j++){
        const a=tau*j/18;
        const rib=Array.from({length:20},(_,i)=>[5.9*cos(i*PI/19)*cos(a),6*sin(i*PI/19),5.9*cos(i*PI/19)*sin(a)-1]);
        line(open&&j%3?rib.slice(3,-3):rib,.033,aqua,.69);
      }
      for(let i=0;i<9;i++){
        const x=(i%3-1)*.81,y=.64+Math.floor(i/3)*.638;
        box(x,y,-1.33,.717,.476,.513,0x20728b,.415);
        if(d.glass){m.group('bloom'+Math.floor(i/3),true);lily(x,y,-1,.215,aqua);m.group();}
        else rod([x-.181,y-.173,-1.059],[x+.181,y+.173,-1.059],.029,honey);
      }
      ball(...p.pod,.379,.754,.365,0xc0adf2,.772,10,.194);
      glow(...p.pod,1.39,0x9955ff,.49);
    }
    if(bank){
      for(let j=0;j<4;j++){
        const x=(j-1.5)*.833;
        post(x,-.577,-3.32,.391,6.45,wood,.28,9);
        for(let i=0;i<=j;i++)box(x,2.73-i*.163,-2.964,.414,.063,.071,d.glass?honey:navy,.91);
        m.group('tag'+j);box(x,1,-1.624,.569,.488,.123,d.tags?aqua:honey,.77);m.group();
        for(let k=0;k<4;k++)box(x+(k-1.5)*.2,3.741,-2.83,.178,.531,.278,k%2?tealBook:honey);
      }
      box(0,.547,-1.66,3.537,.153,1.663,wood);
    }
    if(zone==='delta'){
      post(.659,0,.26,.081,1.18,wood);
      wheel(...p.route,.629,honey);
      Scenes.gate(m,-5.61,1.91,2.53,hue);
      if(d.route){
        rod([.42,-.8,-5],[.42,3.53,-5],.063,wood);
        m.group('canvas');
        for(let i=0;i<13;i++){
          const cut=s.complete&&i>9?.16*(i-9):0;
          box(.46+i*.032-cut/2,3.277-i*.169,-4.91,.37+i*.146-cut,.179,.112,0xffddb5,.91);
        }
        m.group();
        box(.431,.46,-5,2.34,.514,1.12,honey);
      }else for(let j=0;j<3;j++)line([[-1.88,2.746-.581*j,-5.44],[1.88,.393+.626*j,-5.44]],.038,honey,1);
      if(s.complete)lily(1.48,1.13,.26,.267,lime);
    }
    if(cove||d.choir&&(bank||zone==='delta')){
      if(d.choir){
        m.group('ferry');
        // On return the ferryman brings the listening seed to the far bank.
        for(const sign of [-1,1])post(-3.59+sign*.44,-.16,-4.91,.042,1.528,honey);
        box(-3.59,1.181,-4.91,.94,.327,.055,pink,.74);
        m.ball(-3.59,.234,-4.91,.313,.451,.32,0xc0adf2,.782,10);
      }
      box(-3.623,-.443,-4.928,2.958,.583,1.425,wood);
      if(d.choir)for(let i=0;i<4;i++)lily(-4.406+i*.471,.128,-4.679,.201,pink);
    }
    m.group();
    if(p.iva&&d.glass||p.reed&&d.tags||zone==='delta'&&s.complete){
      // A call passes from the rescued pod to the footpath.
      const [xx,yy,zz]=p.iva||p.reed||p.end;
      for(let i=0;i<8;i++){
        const f=i/7,x=xx*(1-f)+.34*sin(i*.88),z=zz*(1-f)+4.67*f;
        ball(x,.036,z,.053,.025,.077,hue,.96,6);
        glow(x,.071,z,.42,hue,.73,'relay'+(i%3)+'glow');
      }
    }
    return {world:2,sky:0x0e1030,haze:cove?0x733559:0x1e476c,fog:.042,data:m.finish()};
  }
  // Sections shared by the wire studies and the live scene. Positive winding around the path.
  function pierSections(){
    const {unit,cross,tau}=Mesh;
    function ring(n,point,offset=0){
      const points=[];
      for(let i=0;i<n;i++)points.push(point(tau*i/n+offset,i));
      return points;
    }
    const ellipse=(p,a,b,n=12)=>ring(n,t=>[p[0]+a*Math.sin(t),p[1],p[2]+b*Math.cos(t)]);
    function sweep(path,sides=7,flutes=0,twist=0,relief=0){
      let u;
      return path.map((p,j)=>{
        const q=path[j+1]||p,b=path[j-1]||p;
        const t=unit([q[0]-b[0],q[1]-b[1],q[2]-b[2]]);
        if(!u)u=unit(cross(Math.abs(t[2])>.94?[0,1,0]:[0,0,1],t));
        const v=unit(cross(t,u));
        u=cross(v,t);
        return ring(sides,a=>{
          const k=relief?1+relief*(Math.cos(flutes*a+.15*j)+.42*Math.sin(2*a+.58*j)):1;
          const angle=a+j*twist;
          const x=k*p[3]*Math.cos(angle),y=k*(p[4]||p[3])*Math.sin(angle);
          return [p[0]+(u[0]*x+v[0]*y),p[1]+(u[1]*x+v[1]*y),p[2]+(u[2]*x+v[2]*y)];
        });
      });
    }
    function stations({path,subdivisions}){
      if(subdivisions!==2)return path;
      const out=[];
      for(let j=0;j<path.length-1;j++){
        const a=path[Math.max(0,j-1)],b=path[j],c=path[j+1],d=path[Math.min(path.length-1,j+2)];
        out.push(b,b.map((v,k)=>(9*v+9*c[k]-a[k]-d[k])/16));
      }
      out.push(path.at(-1));return out;
    }
    const bark=section=>sweep(stations(section),section.sides,section.flutes,section.twist/section.subdivisions,section.relief);
    // Quarter rounds return from an arced front into two long straight side jambs.
    function bow([y,w,d,r,camber]){
      const corner=[[0,y,d],[.52*(w-r),y,d-camber*.27]];
      for(let j=0;j<=4;j++){
        const a=j*tau/16;
        corner.push([w-r+r*Math.sin(a),y,d-camber-r+r*Math.cos(a)]);
      }
      const back=corner.slice(1).reverse().map(([x,y,z])=>[x,y,-z]);
      const half=[...corner,...back,[0,y,-d]];
      return [...half,...half.slice(1,-1).reverse().map(([x,y,z])=>[-x,y,z])];
    }
    function windowEdge(w,h,r){
      const half=[[w,0],[w,h-r]];
      for(let i=1;i<=4;i++)half.push([w-r+r*Math.cos(i*tau/16),h-r+r*Math.sin(i*tau/16)]);
      return [...half,...half.slice().reverse().map(([x,y])=>[-x,y])];
    }
    return {ring,ellipse,sweep,stations,bark,bow,windowEdge};
  }

  const pierPlan={
    deck:{"x":4.325,"z0":6,"pitch":0.433,"count":22,"thickness":0.192,"width":0.421,"bearers":[-4.14,-2.81,-1.47,0,1.58,3.98],"bevel":0.018},
    steps:{"start":-3.514,"halfDepth":0.216,"dz":-0.431,"dy":0.07,"n":[3,23],"half":1.035,"thick":0.173},
    rails:{"gauge":0.64,"mid":2.234,"len":9.23,"levels":[[0,0.077],[0.017,0.077],[0.025,0.03],[0.068,0.03],[0.073,0.052],[0.096,0.044]]},
    axles:{"axle":[-0.938,0.938],"r":0.251,"cy":0.347,"gear":[0.54,0.59,0.72,0.765,0.802],"links":[0.38,0.54]},
    car:{"body":[[0.45,0.75,1.42,0.19,0.075],[0.515,0.824,1.49,0.21,0.076],[0.625,0.898,1.558,0.24,0.085],[0.72,0.912,1.573,0.249,0.087],[1.24,0.927,1.587,0.25,0.093],[1.415,0.918,1.567,0.24,0.088],[1.474,0.921,1.57,0.245,0.09]],"bands":[0.61,0.68,1.295,1.421],"light":[0,1.157,1.771],"rim":0.303,"vents":[-0.53,0.53]},
    panes:{"bottom":1.472,"top":2.315,"side":0.9,"front":1.566,"sideCenters":[-1.026,-0.342,0.342,1.026],"sideHalf":0.29,"frontCenters":[-0.35,0.35],"frontHalf":0.296,"jamb":0.043,"paneInset":0.024,"fillet":0.122},
    roof:{"profile":[[2.284,0.928,1.577,0.238,0.094],[2.329,1.01,1.667,0.261,0.091],[2.375,1.014,1.68,0.275,0.09],[2.403,0.999,1.667,0.27,0.09],[2.489,0.893,1.575,0.245,0.081],[2.552,0.627,1.443,0.201,0.066],[2.58,0.298,1.287,0.157,0.047]]},
    linkage:{"h":[[-0.37,2.744],[0.486,3.167],[-0.37,3.616],[-1.226,3.167],[-0.37,2.744]],"width":0.241,"bar":0.526,"base":[-0.87,0.16]},
    stone:{"levels":[[-0.012,0.338,0.29,0],[0.093,0.393,0.335,-0.024],[0.35,0.344,0.328,0.016],[0.686,0.305,0.247,-0.038],[0.771,0.346,0.308,-0.022],[0.819,0.281,0.26,0]],"saucer":0.236},
    cup:{"profile":[[0.835,0.088],[0.861,0.099],[0.872,0.123],[0.917,0.151],[1.045,0.181],[1.08,0.199],[1.093,0.193],[1.093,0.177],[1.067,0.168],[1.043,0.164]],"handle":[[0.166,1.044,0],[0.233,1.063,0],[0.286,1.033,0],[0.291,0.974,0],[0.264,0.932,0],[0.174,0.913,0],[0.138,0.929,0]]},
    screen:{"xs":[-0.584,0,0.584],"cy":1.22,"outer":0.274,"inner":0.229,"stand":[0,0.095,0.15,0.641,0.88,1],"feet":0.191},
    keeper:{"robe":[[0.094,0.254,0.188],[0.217,0.334,0.238],[0.546,0.243,0.207],[0.879,0.185,0.17],[1.143,0.224,0.19],[1.246,0.16,0.154]],"head":[[1.032,0.094,0.1],[1.081,0.193,0.196],[1.202,0.311,0.294],[1.366,0.378,0.347],[1.513,0.359,0.339],[1.641,0.291,0.272],[1.726,0.164,0.149],[1.747,0.065,0.054]],"ears":[[[-0.201,1.535,0.01],[-0.484,1.678,0.028],[-0.655,1.982,-0.052]],[[0.195,1.553,-0.015],[0.407,1.815,-0.003],[0.496,2.149,-0.13]]],"feet":[-0.144,0.128],"bloom":[-0.076,1.743,0.059],"eyes":[[-0.172,1.409,0.304],[0.102,1.431,0.337]]},
    blossom:{"stem":[[0.31,0,0,0.063],[0.32,0.56,-0.11,0.049],[0.504,1.36,-0.14,0.05],[0.409,2.035,-0.08,0.043],[0.121,2.443,0.01,0.056],[0,2.77,0,0.067]],"radius":0.375,"profile":[[2.226,0.114],[2.358,0.375],[2.638,0.234],[2.77,0.048]]},
    fold:{"path":[[4.955,0.32,-3.756,0.516,0.51],[4.8,1.334,-2.962,0.448,0.475],[4.369,2.523,-2.857,0.351,0.369],[3.784,3.257,-3.101,0.291,0.316],[3.198,3.744,-3.319,0.219,0.261],[2.435,4.087,-3.364,0.164,0.174],[1.767,4.358,-3.628,0.094,0.102]],"sides":9,"flutes":3,"twist":0.246,"relief":0.118,"subdivisions":2},
    runner:{"path":[[4.796,1.52,-3.679,0.429,0.452],[4.147,1.156,-3.482,0.381,0.432],[3.45,1.011,-3.267,0.235,0.259],[2.624,1.062,-3.451,0.193,0.162],[2.198,1.054,-3.537,0.092,0.128],[1.935,0.756,-3.601,0.032,0.056]],"sides":9,"flutes":3,"twist":0.246,"relief":0.118,"subdivisions":2},
    crownSpur:{"path":[[3.856,3.731,-3.861,0.449,0.491],[3.118,4.317,-3.242,0.326,0.382],[2.96,4.997,-3.077,0.19,0.228],[2.346,5.691,-2.797,0.126,0.136],[1.286,6.163,-2.415,0.073,0.089],[0.668,6.459,-2.235,0.028,0.034]],"sides":9,"flutes":3,"twist":0.246,"relief":0.118,"subdivisions":2},
    finger:{"path":[[4.197,4.383,-3.622,0.313,0.368],[4.303,4.729,-3.257,0.248,0.278],[4.561,5.31,-2.737,0.17,0.182],[5.263,5.745,-2.681,0.092,0.115],[6.073,6.179,-2.693,0.033,0.053]],"sides":9,"flutes":3,"twist":0.246,"relief":0.118,"subdivisions":2},
    bough:{"path":[[-5.465,4.721,-4.32,0.481,0.474],[-4.718,5.641,-3.22,0.297,0.313],[-3.924,6.073,-2.865,0.245,0.238],[-3.255,6.56,-2.623,0.177,0.169],[-2.08,6.843,-2.429,0.088,0.096],[-0.834,7.165,-2.463,0.057,0.058]],"sides":9,"flutes":3,"twist":0.246,"relief":0.118,"subdivisions":2},
    arch:{"path":[[4.87,-1.24,-3.94,1.685,1.39],[4.77,-0.15,-3.86,1.337,1.266],[4.91,0.934,-3.826,1.085,0.998],[4.777,1.95,-3.661,0.904,0.993],[4.379,2.845,-3.682,0.89,0.916],[3.75,3.701,-3.694,0.861,0.788],[2.861,4.196,-3.812,0.707,0.762],[1.826,4.458,-3.973,0.564,0.664],[0.915,4.918,-4.2,0.495,0.503],[0.161,5.575,-4.17,0.411,0.421],[-0.726,5.781,-4.071,0.341,0.358],[-1.684,5.547,-3.86,0.299,0.271],[-2.261,5.212,-3.49,0.196,0.181],[-3.323,4.86,-3.301,0.116,0.128],[-4.34,4.738,-3.427,0.029,0.037]],"sides":16,"flutes":5,"twist":0.246,"relief":0.118,"subdivisions":2},
    fork:{"path":[[4.496,2.623,-3.72,0.703,0.674],[4.561,3.93,-3.894,0.649,0.718],[4.224,4.773,-3.697,0.583,0.687],[3.632,5.55,-3.286,0.49,0.59],[3.566,6.426,-3.19,0.483,0.552],[4.441,7.976,-3.633,0.282,0.431],[4.537,10,-4,0.167,0.216]],"sides":12,"flutes":3,"twist":0.246,"relief":0.118,"subdivisions":2},
    forkTip:{"path":[[4.27,4.53,-3.63,0.449,0.372],[5.53,4.863,-3.963,0.361,0.388],[6.609,5.656,-4.035,0.304,0.262],[7.147,6.92,-4.168,0.148,0.154],[7.09,8.05,-4.861,0.046,0.069]],"sides":9,"flutes":3,"twist":0.246,"relief":0.118,"subdivisions":2},
    east:{"path":[[4.621,1.673,-3.516,0.627,0.66],[4.121,1.013,-3.53,0.539,0.603],[3.328,0.804,-3.561,0.411,0.469],[2.331,0.826,-3.666,0.316,0.394],[1.763,0.584,-3.502,0.258,0.285],[1.334,-0.057,-3.167,0.165,0.241],[1.217,-0.978,-2.938,0.077,0.081]],"sides":9,"flutes":3,"twist":0.246,"relief":0.118,"subdivisions":2},
    fin:{"path":[[4.937,1.52,-3.641,0.631,0.596],[5.04,0.859,-2.783,0.471,0.526],[4.884,0.543,-1.83,0.394,0.477],[4.014,0.344,-1.204,0.283,0.317],[3.757,0.242,-0.673,0.158,0.18],[3.391,-0.104,-0.172,0.037,0.048]],"sides":9,"flutes":3,"twist":0.246,"relief":0.118,"subdivisions":2},
    knuckle:{"path":[[4.779,1.269,-3.935,0.573,0.577],[5.936,0.518,-3.994,0.408,0.442],[6.604,0.43,-3.465,0.34,0.373],[7.17,0.17,-3.536,0.238,0.24],[8.48,-1.15,-3.822,0.146,0.114]],"sides":9,"flutes":3,"twist":0.246,"relief":0.118,"subdivisions":2},
    west:{"path":[[-5.829,-1.25,-5.27,1.695,1.49],[-5.244,0.58,-5.149,1.316,1.256],[-4.943,2.264,-5.002,1.118,1.028],[-5.238,3.531,-4.991,0.936,0.942],[-5.931,4.484,-4.335,0.792,0.876],[-6.11,5.892,-3.891,0.743,0.745],[-5.414,7.019,-3.631,0.601,0.612],[-5.567,10.38,-3.681,0.284,0.466]],"sides":12,"flutes":3,"twist":0.246,"relief":0.118,"subdivisions":2},
    spur:{"path":[[-5.441,3.799,-4.816,0.647,0.778],[-4.624,4.669,-4.319,0.514,0.601],[-3.509,5.099,-4.2,0.363,0.451],[-2.343,5.819,-4.034,0.221,0.276],[-1.366,7.122,-4.199,0.128,0.145],[-0.439,8.098,-4.57,0.031,0.067]],"sides":9,"flutes":3,"twist":0.246,"relief":0.118,"subdivisions":2},
    sill:{"path":[[-5.069,2.44,-5.147,0.751,0.668],[-4.046,1.211,-5.231,0.553,0.618],[-3.264,0.937,-5.416,0.516,0.535],[-2.348,1.074,-5.741,0.379,0.451],[-1.685,0.841,-6.126,0.286,0.28],[-1.361,-0.188,-6.621,0.173,0.244],[-1.04,-1.2,-6.917,0.064,0.089]],"sides":9,"flutes":3,"twist":0.246,"relief":0.118,"subdivisions":2},
    fringe:{"anchors":[[12,0.88],[11,1.24],[10,0.77],[8,0.922],[7,1.183],[6,0.98],[5,0.862]],"stripes":[0.11,0.19,0.31,0.59]},
    sky:{"moon":[0.22,6.42,-14.5],"radius":1.52,"water":-0.905,"trees":[-18,-13,-9]}
  };
  // The root pier is a local visual variant. All interaction data belongs to the original chapter.
  function rootPier(s,p,open=false){
    const m=Mesh.workshop(),{box,rod,post,ball,glow,shadow}=m;
    const {unit,cross,dot}=Mesh;
    // The local calculations below are all in XYZ. Never interpolate a station's radius.
    const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
    const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
    const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
    const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
    // Supply normals directly for the many short loft strips.
    function normal(a,b,c){
      const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
      const i=y*w-z*v,j=z*u-x*w,k=x*v-y*u,r=1/(Math.sqrt(i*i+j*j+k*k)||1);
      return [i*r,j*r,k*r];
    }
    const tri=(a,b,c,t,e=0,n)=>m.tri(a,b,c,t,e,n||normal(a,b,c));
    const quad=(a,b,c,d,t,e=0,n)=>m.quad(a,b,c,d,t,e,n||normal(a,b,c));
    const {ring,ellipse,sweep,stations,bark,bow,windowEdge}=pierSections(),A=pierPlan;
    const rng=random(24911),between=(a,b)=>a+(b-a)*rng(),pick=a=>a[Math.floor(rng()*a.length)];
    const ink=0x172037,iron=0x263552,brass=0xf3ae58,rim=0xffdb87,patina=0x338c88,
      copper=0xbe6641,oak=0x754246,plum=0x4c263d,ivory=0xffecb2,
      water=0x1b819b,lagoon=0x56e9da,lit=0x98ffcd,sprout=0x387956;
    const clamp=n=>Math.min(1,Math.max(0,n));
    function paint(a,b,k){
      k=clamp(k);
      return ((a>>16)*(1-k)+(b>>16)*k+.5<<16)|
        (((a>>8&255)*(1-k)+(b>>8&255)*k+.5)<<8)|
        ((a&255)*(1-k)+(b&255)*k+.5|0);
    }
    const tone=(c,k)=>k<1?paint(c,0x10192c,1-k):paint(c,0xffedb5,(k-1)*.52);
    function cap(loop,col,e=0,invert=false){
      const v=loop[0];
      for(let i=1;i<loop.length-1;i++){
        const a=loop[i],b=loop[i+1];
        tri(v,invert?b:a,invert?a:b,col,e);
      }
    }
    // Side quads share the same points as both end loops. The section data stays editable.
    function skin(rows,col,e=0,closed=false){
      const pigment=(j,i)=>typeof col==='function'?col(j,i):col;
      for(let j=1;j<rows.length;j++){
        const a=rows[j-1],b=rows[j];
        for(let i=0;i<a.length;i++){
          const k=(i+1)%a.length;
          quad(a[i],a[k],b[k],b[i],pigment(j-1,i),e);
        }
      }
      if(closed){
        cap(rows[0],pigment(0,0),e,true);
        cap(rows.at(-1),pigment(rows.length-2,0),e);
      }
    }
    function cable(path,r,c,e=0,n=5){
      const pts=path.map(q=>[q[0],q[1],q[2],q[3]||r]);
      skin(sweep(pts,n),c,e,true);
    }
    function turned(x,z,profile,col,e=0,n=12){
      const loops=profile.map(([y,w,d=w])=>ellipse([x,y,z],w,d,n));
      skin(loops,col,e,true);
    }
    // A folded blade with a ridge, two shoulders and a tapered tip. Width is a half span.
    function blade(a,b,c,width,across,color,e=.16,vein=false){
      const mid=mul(plus(a,b),.5),end=mul(plus(b,c),.5);
      const side=mul(unit(across),width);
      const fold=mul(unit(cross(sub(c,a),side)),width*.31);
      const k=dot(fold,[0,.36,1])<0?-1:1;
      const ridge=plus(b,mul(fold,k));
      const face=unit(mul(fold,k)),pale=tone(color,1.22),deep=tone(color,.72);
      for(const sign of [-1,1]){
        const v=mul(side,sign),l=plus(mid,mul(v,.71)),q=plus(b,v),r=plus(end,mul(v,.62));
        const col=sign>0?color:deep;
        tri(a,l,ridge,col,e,face);tri(l,q,ridge,col,e,face);
        tri(ridge,q,r,sign>0?pale:color,e,face);tri(ridge,r,c,sign>0?pale:color,e,face);
      }
      if(vein){
        const off=mul(face,.002);
        tri(plus(a,off),plus(ridge,plus(off,mul(side,.078))),plus(ridge,sub(off,mul(side,.078))),pale,.48,face);
        tri(plus(c,off),plus(ridge,plus(off,mul(side,.078))),plus(ridge,sub(off,mul(side,.078))),pale,.48,face);
      }
    }
    function axisBlade(a,b,c,w,color,e=.19,vein=false){
      const dir=sub(c,a);
      blade(a,b,c,w,[-dir[1],dir[0],dir[2]*.16],color,e,vein);
    }
    function facet(x,y,z,r,col,e=.8){
      const top=[x,y+r*1.36,z],bottom=[x,y-r,z],loop=ellipse([x,y,z],r,r,4);
      for(let j=0;j<4;j++){
        const a=loop[j],b=loop[(j+1)%4];
        tri(a,b,top,col,e);tri(b,a,bottom,tone(col,.78),e);
      }
    }
    function pebble(x,y,z,w,h,d,c){
      const rot=between(0,2.4),n=7,shape=ring(n,t=>[sin(t)*between(.79,1.12),cos(t)*between(.8,1.1)],rot);
      const layers=[[0,.74],[.35,1],[.84,.77],[1,.47]].map(([dy,r],j)=>shape.map(([u,v])=>
        [x+w*(u*r+.055*j),y+h*(dy+(j===2?u*.118:0)),z+d*v*r]));
      skin(layers,(j,i)=>tone(c,.58+.21*j+.13*sin(i*1.83)),.12,true);
    }

    // The far grove. The pale opening stays between the banks at the default eye height.
    function grove(){
      const {moon:[x,y,z],radius,water:level,trees}=A.sky;
      ball(0,0,0,54,54,54,0x0f2246,3,24);
      for(let j=0;j<93;j++){
        const a=tau*rng(),h=between(4,26),u=32*cos(a),v=32*sin(a);
        const size=between(.012,.046);
        tri([u-size,h-size,v],[u+size,h-size,v],[u,h+size,v],0xeaffed,2);
      }
      ball(x,y,z,radius,radius,radius,0xffedb5,2,30);
      glow(x,y,z-1.6,7.34,0xffcc79,.45);
      glow(x,y,z-1.6,3.54,0xffe6a8,.32);
      for(const sign of [-1,1]){
        for(let band=0;band<trees.length;band++){
          for(let j=0;j<5;j++){
            const cx=sign*((band===0?2.36:3.64)+j*2.166+between(-.27,.28)),cz=trees[band]+between(-1.14,1.14);
            const high=between(11.7,19),dx=between(-1.28,1.28),w=between(.28,.91);
            const c=pick([0x21395e,0x274159,0x323d61,0x1c3455]);
            const base=[cx,level-.24,cz,w*1.95],bend=[cx+dx*.6,high*.48,cz+.34,w*.67];
            const limb=[cx+dx+sign*2,high*.84,cz+.41,w*.31];
            const bias=j%2?1:-1;
            skin(sweep([base,[cx,.97,cz,w],[cx+.47*bias,3.91,cz-.52,w*.74],bend,
              [cx+dx,high,cz-.2,w*.46],[cx+dx+sign*2,25,cz-1,w*.071]],5),c,.15);
            skin(sweep([bend,limb,[limb[0]+1.98,high+5.17,cz+.66,w*.09]],4),c,.12);
            if(j%2===0){
              const off=(j===0?sign:-sign)*1.38;
              skin(sweep([[cx,2.2,cz,w*.63],[cx+off,.76,cz+.3,w*.44],[cx+off*1.34,-1.08,cz+1,w*.26]],4),c,.14);
            }
            if(j+band>0){
              const ht=between(1.94,5.46),a=cx+sign*1.114;
              skin(sweep([bend,[a,high*.5,cz,.035],[a,ht,cz,.017]],3),0x317882,.37);
              facet(a,ht,cz,.09,lagoon);glow(a,ht,cz+.12,.43,lagoon,.46);
            }
          }
        }
        // Low reed islands step away into the water with a slit of light between the banks.
        for(let j=0;j<14;j++){
          const u=sign*between(1.85,9),v=between(-14,-6),h=between(.5,1.93);
          const base=[u,level-.188,v];
          const w=between(.667,1.623);
          skin([ellipse(base,w,1.081,6),ellipse([u+.314,h-.974,v],.635*w,.691,6)],0x324d68,.23,true);
          for(let k=0;k<4;k++){
            const dx=between(-.66,.66);
            const middle=[u+dx*.32,h*.65-.36,v],tip=[u+dx*1.6,h*.84+between(.1,.77),v-.2];
            const c=pick([0x317e81,0x2a6278,0x244863]);
            quad(base,plus(middle,[.144,0,0]),tip,sub(middle,[.144,0,0]),c,.38);
          }
        }
        for(let i=0;i<5;i++){
          const v=-7+3.68*i,u=sign*(11.7+1.81*sin(i*3.1)),r=.54+.33*cos(1.37*i);
          const trunk=[[u,-1.3,v,1.3],[u+sign*r,1.326,v,.853],[u-sign*r,4.32,v-.461,.64],
            [u+1.61*r,8.813,v-.76,.281],[u+.87,13.2,v,.093]];
          skin(sweep(trunk,6),0x243b51,.14);
          const island=[u*.96,-1,v];
          skin([ellipse(island,4.28,3.19,7),ellipse([u,.439+r,v+.374],2.667,2.521,7)],0x2e4960,.21,true);
          const a=[u-.091,5.339,v-.334],b=[u-1.131*sign,5.084,v-1],e=[u-2.283*sign,4.778,v-1.518];
          cable([[...a,.316],[...b,.183],[...e,.047]],.11,0x414059,.14,5);
          const f=e[1]-1-i*.314;
          rod(e,[e[0],f,e[2]],.012,patina,.017,4);
          facet(e[0],f,e[2],.1,brass,.93);glow(e[0],f,e[2],.51,brass,.46);
        }
      }
      // A broken shaft of reflection in horizontal strips, set below the boardwalk.
      const surface=0x165773;
      quad([-34,level,25],[34,level,25],[34,level,-37],[-34,level,-37],surface,.35);
      for(let i=0;i<158;i++){
        const smooth=i<50,xx=smooth?between(-1.62,1.46):between(-15,15),zz=between(-16,4);
        const d=between(.018,.058),l=between(.076,.65),yt=level+.015;
        quad([xx-l,yt,zz],[xx-.46*l,yt,zz+d],[xx+.9*l,yt,zz],[xx+.4*l,yt,zz-d],
          smooth?pick([0xacf3e0,0xffe8a7,water]):pick([0x36a5aa,0x278395]),.74);
      }
      // The reverse walk looks out over quiet pools and the buttresses on the other bank.
      const rear=random(527),waterLine=level+.012;
      for(let i=0;i<10;i++){
        const a=.183+i*.282,r=9.7+5.3*rear(),u=cos(a)*r,v=sin(a)*r+2,tilt=2.75*rear()-1.28;
        const split=i%2===0?-1:1,cy=2.13+3.46*rear(),base=[u,-1.37,v,1.51];
        const collar=[u+.14*tilt,.47,v,.974+.487*rear()],elbow=[u+tilt,cy,v-.35,.462+.287*rear()];
        skin(sweep([base,collar,elbow,[u+1.23*split,cy+3.51,v-.65,.48],[u+tilt*2,15,v,.31],[u+split,23,v+2,.101]],6),
          (k,j)=>[0x332a44,0x443650,0x614153,0x443348][(j+i)%4],.16);
        const limb=[u-1.812*split,cy+1.13,v-.86,.269],end=[u-3.54*split,cy+2.18+rear()*1.818,v-1.83,.022];
        skin(sweep([[...elbow.slice(0,3),.433],limb,end],5),0x554160,.14);
        for(let side of [-1,1]){
          const reach=1.453+rear()*1.478,dy=.064+rear()*.354;
          const root=[[u+.466*tilt,1.67+rear()*.5,v-.114,.69],[u+side*.764,.572+dy,v-.379,.571],
            [u+side*reach*.667,.152+dy,v-.416-rear(),.359],[u+side*reach*.88,dy-.031,v-1.48,.204],
            [u+side*reach,-.639,v-1.726,.113],[u+side*reach*1.14,-1.136,v-1.935,.049]];
          skin(sweep(root,5),k=>k>2?0x503857:0x493851,.28);
          for(let j=0;j<7;j++){
            const start=[u+side*.52,.184,v-1.361],x1=start[0]+side*rear()*1.841;
            const y1=1.04+rear()*1.251;
            quad(start,[x1-.116,y1*.55,v-1.63],[x1,y1,v-1.137],[x1+.128,y1*.6,v-1.349],
              j%3?0x238170:0x3e986e,.38);
          }
        }
        const drop=cy*.46+rear()*1.71;
        const [lx,,lz]=limb;
        rod(limb.slice(0,3),[lx,drop,lz],.024,patina,.016,4,.34);
        const color=i%3===0?0xffbe5c:0x74edc6;
        facet(lx,drop,lz,.125,color,.89);
        glow(lx,drop,lz-.155,.877,color,.48);
        for(let j=0;j<7;j++){
          const root=mix(limb.slice(0,3),end.slice(0,3),j/7),[xx,yy]=root,h=.721+rear()*1.287;
          quad(root,[xx-.297,yy-.387,root[2]-.311],[xx-.076,yy-h,root[2]-.414],[xx+.124,yy-.474,root[2]-.335],j%2?0x268e75:0x137160,.42);
        }
        const foot=ring(7,a=>[u+2.83*sin(a),-1.12,v+2.77*cos(a)]);
        const brow=foot.map(([x,,z],k)=>[x*.63+u*.37,.082+.52*rear(),z*.615+v*.385]);
        skin([foot,brow],(k,j)=>[0x47546c,0x35445d,0x395960][j%3],.24);
        for(let j=0;j<7;j++)tri(brow[j],brow[(j+1)%7],[u,.39,v],0x246e60,.26);
        const waterX=u*.85,waterZ=v*.863;
        for(let j=0;j<8;j++){
          const x=waterX+(rear()-.5)*3.25,y=waterLine+.007*j,z=waterZ-rear()*1.45;
          const span=.296+rear()*.88;
          quad([x-span,y,z],[x+.23,y,z+.031],[x+span,y,z],[x-.134,y,z-.058],j%3===0?color:0x3687a5,.78);
        }
      }
      // Split pads and reflected reed light mark the water level at the edge of the boards.
      for(let i=0;i<27;i++){
        const x=(rear()-.5)*15,z=6.93+rear()*4.162,r=.138+rear()*.449;
        const base=[x,waterLine+.002*i,z],pad=ellipse(base,r,.816*r,9);
        for(let j=0;j<8;j++)tri(base,pad[j],pad[j+1],j%2?0x269889:0x248881,.43);
        if(i%4===0){
          for(let j=0;j<6;j++){
            const l=tau*j/6,tip=[x+.241*sin(l),base[1]+.183,z+.241*cos(l)];
            tri(plus(base,[.098*cos(l),0,-.098*sin(l)]),tip,plus(base,[-.098*cos(l),0,.098*sin(l)]),0xff8c82,.86);
          }
          glow(x,base[1]+.192,z,.357,brass,.48);
        }
      }
    }

    function boardwalk(){
      const {deck:d,steps:t,rails:r}=A;
      const wood=[0x476c78,0x645668,0x59707c,0x725965,0x5d636e,0x527080,0x586579];
      // The top is level at every joint. Bevel and dark seam terminate at the bearing edge.
      function plank(x,y,z,half,depth,thick,c,brushed){
        const edge=Math.min(.019,depth*.11);
        const loop=(e,b)=>[[x-half+b,y-e,z+depth-b],[x+half-b,y-e,z+depth-b],[x+half-b,y-e,z-depth+b],[x-half+b,y-e,z-depth+b]];
        skin([loop(thick,0),loop(edge,0),loop(0,edge)],j=>j?tone(c,1.28):tone(c,.49),.17);
        // Keep enough subdivisions for warm light to spill across the deck between lamps.
        const count=brushed?4:2;
        for(let j=0;j<count;j++){
          const l=x+(half-edge)*(2*j/count-1),q=x+(half-edge)*(2*(j+1)/count-1),v=depth-edge;
          quad([l,y,z+v],[q,y,z+v],[q,y,z-v],[l,y,z-v],c,.15);
        }
        cap(loop(thick,0),ink,0,true);
        if(!brushed)return;
        // Tapered worn paint follows the timber. Each scar has its own end and length.
        for(let j=0;j<6;j++){
          const u=x-half+between(.04,1.39)*half,l=Math.min(x+half-.04-u,between(.16,.97));
          const v=z+between(-.153,.153),w=between(.004,.016),dy=y+.003;
          const c2=tone(c,j%3===0?1.24:.79);
          tri([u,dy,v],[u+l*.34,dy,v+w],[u+l,dy,v+between(-.014,.014)],c2,.24,[0,1,0]);
        }
      }
      for(const x of d.bearers)box(x,-.29,1.4,.202,.196,9.62,oak);
      for(let i=0;i<d.count;i++){
        const z=d.z0-i*d.pitch;
        const joints=[-d.x,(i%3===0?-1.47:i%3===1?0:-2.81),1.58,d.x];
        for(let j=0;j<joints.length-1;j++){
          const l=joints[j],r=joints[j+1];
          const c=pick(wood);
          plank((l+r)*.5,0,z,(r-l)*.5-.004,d.width/2,d.thickness,c,true);
          if(i>2&&i<20&&j!==0){
            // Heads sit on top of the paint, not on the bevel.
            for(let u of [l+.079,r-.079]){
              const h=.003,dz=(j===1?.054:-.036)+z;
              cap(ellipse([u,h,dz],.024,.024,6),ink,.28);
              cap(ellipse([u,h+.002,dz],.015,.015,6),j===1?copper:brass,.48);
            }
          }
        }
      }
      for(let side of [-1,1]){
        const x=side*4.144;
        for(let k=0;k<6;k++){
          const z=5.56-k*1.704,h=k%3===1?.47:.29;
          turned(x,z,[[-1.126,.165],[h-.11,.118],[h-.05,.141],[h,.11]],j=>[oak,brass,patina][j],.25,8);
          box(x,-.419,z,.42,.18,.38,oak);box(x,-.362,z,.435,.047,.397,copper);
          rod([x,-.811,z],[x-side*.62,-.235,z],.081,oak,.102,5);
          if(k%2===0){facet(x,h+.027,z,.063,lit);glow(x,h+.056,z,.31,lagoon,.4)}
        }
        const railX=p.tram[0]+side*r.gauge,rz=p.tram[2]+r.mid;
        if(!s.done.tags){
          skin(r.levels.map(([y,w])=>[[railX-w,y,rz+r.len/2],[railX+w,y,rz+r.len/2],
            [railX+w,y,rz-r.len/2],[railX-w,y,rz-r.len/2]]),j=>[ink,copper,iron,brass,0xeeae75][j],.47,true);
          for(let i=0;i<21;i+=2){
            const z=5.55-i*.433;
            box(railX,.015,z,.311,.029,.142,iron);
            for(const sign of [-1,1])box(railX+sign*.104,.037,z,.077,.049,.091,copper,.38);
          }
          shadow(railX,.007,rz,.181,5.85,.54);
        }
      }
      const n=open?0:t.n[Number(s.done.shade)];
      for(let i=0;i<n;i++){
        const z=t.start+t.dz*i,y=t.dy*i+t.thick*.5;
        plank(0,y,z,t.half,t.halfDepth,t.thick,0x748e8f,false);
        box(0,y-.045,z+t.halfDepth+.003,2.086,.034,.021,copper,.36);
        for(let sign of [-1,1]){
          const x=sign*(t.half-.085);
          box(x,y+.014,z,.099,.028,.329,patina,.55);
          if(i%2===0){
            post(x,y,z,.082,.084,copper,.056,6);
            facet(x,y+.107,z,.063,s.done.shade?ivory:lit);
            glow(x,y+.135,z,.321,s.done.shade?brass:lagoon,.51);
          }
          if(i%4===0){
            box(x,(y-1.21)/2,z,.17,y+1.068,.17,oak);
            box(x,y-.176,z,.216,.072,.191,brass,.32);
          }
        }
      }
    }

    // Small plants sit on named surfaces, with a folded midrib on the larger leaves.
    function frond(a,b,c,width,leaves,color){
      const samples=[];
      for(let j=0;j<=leaves;j++){
        const t=j/leaves;
        const q=mix(mix(a,b,t),mix(b,c,t),t);
        samples.push([...q,.015*(1-.83*t)]);
        if(!j||j===leaves)continue;
        const tangent=unit(sub(mix(b,c,t),mix(a,b,t))),side=unit([-tangent[1],tangent[0],.07]);
        for(let sign of [-1,1]){
          const size=width*(.36+.73*sin(t*PI))*(sign<0?1.12:.9);
          const tip=plus(q,plus(mul(side,size*sign),mul(tangent,size*(.58+t*.33))));
          const center=plus(mix(q,tip,.49),[0,.039,.037]);
          axisBlade(q,center,tip,.046*(1-.57*t),tone(color,1+.32*t),.29);
        }
      }
      cable(samples,.011,sprout,.33,4);
    }
    function hangingFlower(x,y,z,r,warm){
      const outer=warm?0xff7c70:0x4bdcb7,inside=warm?0xffd875:0xb8ffb4;
      turned(x,z,[[y-.461*r,.381*r],[y-.15*r,.42*r],[y,.115*r]],j=>j?sprout:patina,.42,7);
      for(let j=0;j<6;j++){
        const a=tau*j/6,u=cos(a),v=sin(a);
        blade([x+.124*r*u,y-.196*r,z+.124*r*v],[x+.496*r*u,y-.662*r,z+.496*r*v],
          [x+.714*r*u,y-1.11*r+r*.113*sin(2*a),z+.714*r*v],r*.29,[-v,0,u],outer,.76);
      }
      facet(x,y-1.085*r,z,r*.263,inside,1);
      glow(x,y-1.07*r,z+r*.374,r*2.1,inside,.29);
    }
    function tendril(a,b,c,n,scale,flowers){
      const points=[];
      for(let j=0;j<=n;j++){
        const t=j/n,q=mix(mix(a,b,t),mix(b,c,t),t);
        q[0]+=.056*sin(t*7.2)*sin(PI*t);
        q[2]+=.073*sin(t*11.3)*sin(PI*t);
        points.push([...q,.022*scale*(1-.55*t)]);
        if(j>0&&j<n&&j%3!==0){
          const sign=j%2?1:-1,r=between(.17,.375)*scale;
          axisBlade(q,plus(q,[sign*.53*r,-.36*r,.03]),plus(q,[sign*.64*r,-1.02*r,.009]),
            .206*r,pick([0x40b28d,0x76ce8a,0x258674,0x379f85]),.41);
        }
      }
      cable(points,.024,0x377f6d,.39,4);
      if(flowers)hangingFlower(...c,scale*.213,flowers===1);
    }
    function willow(){
      for(const id of ['arch','fork','forkTip','east','fin','knuckle','west','spur','sill','fold','runner','finger','bough','crownSpur']){
        const section=A[id],loops=bark(section),path=stations(section),n=section.sides;
        const major=id==='arch'||id==='west'||id==='fork';
        const under=[0x42263b,0x71354b,0x8e5051,0x964f42,0x77515b,0x9d6450,0x673c49];
        const streaks=Array.from({length:n},()=>pick(under));
        skin(loops,(j,i)=>tone(streaks[i],between(.89,1.08)),.29,true);
        const point=(j,i,f,offset)=>{
          const center=path[j],row=loops[j];
          const q=mix(row[i%n],row[(i+1)%n],f);
          return plus(q,mul(unit(sub(q,center)),offset));
        };
        // Fine striations follow twisting ridges. Amber slits taper back into the bark.
        for(let i=0;i<n;i++){
          for(let layer=0;layer<(major?3:1);layer++){
            const start=Math.floor(rng()*(loops.length-2)),end=Math.min(loops.length-1,start+2+Math.floor(rng()*6));
            const width=layer===0?.121:between(.024,.083),u=layer===0?.144:between(.31,.79);
            const c=layer===0?0x37293e:pick([0xa0715f,0x513143,0x885044,0xc17b59]);
            for(let j=start;j<end;j++){
              const w=t=>width*(.06+.94*sin(PI*(t-start)/(end-start)));
              quad(point(j,i,u-w(j),.005),point(j,i,u+w(j),.005),point(j+1,i,u+w(j+1),.005),point(j+1,i,u-w(j+1),.005),c,.28);
            }
          }
        }
        if(major||id==='east'||id==='fin'||id==='spur'){
          const limit=loops.length-1;
          for(let k=0;k<A.fringe.stripes.length;k++){
            const start=id==='arch'?[4,8,12,17][k]:Math.min(limit-2,k*2);
            const end=Math.min(limit,start+(id==='arch'?[9,10,9,7][k]:5));
            const i=Math.round(n*(.25-start*.5*section.twist/tau)+[0,-1,1,0][k]+n)%n;
            const u=A.fringe.stripes[k]+.132;
            for(let j=start;j<end;j++){
              for(const [w0,c,e] of [[.151,0x321f37,.28],[.084,0xe06a36,.81],[.036,0xffc473,1]]){
                const w=t=>w0*(.032+sin(PI*(t-start)/(end-start)));
                const off=.019-.077*w0;
                quad(point(j,i,u-w(j),off),point(j,i,u+w(j),off),
                  point(j+1,i,u+w(j+1),off),point(j+1,i,u-w(j+1),off),c,e);
              }
            }
          }
        }
        // Split cambium exposes warm slats. Sample the rotating section itself at each edge.
        if(id==='fold'||id==='west'||id==='runner'){
          const lamella=(j,u,thickness)=>{
            const index=(n*(1.25+u-j*.5*section.twist/tau))%n;
            return point(j,Math.floor(index),index%1,thickness);
          };
          const count=id==='fold'?5:3;
          for(let l=0;l<count;l++){
            const start=id==='fold'?[2,3,2,4,5][l]:id==='west'?4+l:1+l;
            const end=Math.min(loops.length-1,start+(id==='fold'?[5,7,5,6,5][l]:4));
            const offset=(l-(count-1)*.5)*.064;
            for(let j=start;j<end;j++){
              const slot=(k,sg,w,off)=>{
                const t=(k-start)/(end-start);
                const phase=offset+.048*sin(k*.76+.22*l);
                const width=w*(.032+sin(PI*t));
                return lamella(k,phase+sg*width,off);
              };
              for(const [w,standoff,color,e] of [[.031,.016,0x401c29,.27],[.021,.028,0xdd7143,.78],[.011,.036,0xffcf6a,.95]]){
                quad(slot(j,-1,w,standoff),slot(j,1,w,standoff),slot(j+1,1,w,standoff),slot(j+1,-1,w,standoff),color,e);
              }
            }
          }
        }
        // Foliage clings to the upper side. Leave clear bark across the face-height band.
        for(let j=1;j<loops.length-1;j++){
          const [x,y,z,rad]=path[j];
          const enough=y>3.1||y<1.17;
          if(!enough||y>7.5)continue;
          const row=loops[j];
          for(let l=0;l<(id==='arch'?3:1);l++){
            const i=Math.floor(rng()*n),q=row[i];
            if(q[1]<y-.18*rad||q[2]<z-.4*rad)continue;
            const start=mix(q,[x,y,z],.05),r=between(.26,.64);
            const s=rng()>.5?1:-1;
            axisBlade(start,plus(q,[s*r*.364,r*.33,r*.27]),plus(q,[s*r*.806,r*.186,r*.479]),
              r*.204,pick([0x36726b,0x4c9f75,0x2d8779,0x86bb75]),.31,true);
          }
        }
      }
      // A fern-covered bank grows around the root toes and sinks below the water.
      for(const side of [-1,1]){
        for(let j=0;j<16;j++){
          const w=between(.357,.924),x=side*(1.46+j*.293),z=between(-5.04,-3.642);
          const h=between(.864,1.55);
          pebble(x,-1.017,z,w,h,between(.51,1.19),pick([0x586579,0x65556b,0x3e5164,0x38656b]));
        }
      }
      // Broken curtains rather than a symmetric festoon. The moon stays in the opening.
      A.fringe.anchors.forEach(([j,h],i)=>{
        const [x,y,z,r]=A.arch.path[j],u=x+(i%2?.103:-.137),v=z+r+.018;
        tendril([x,y,z],[u+.258,y-h*.33,v+.317],[u,y-h-r*.62,v],6+i%3,.71+.25*(i%3),j===5?0:i%3?2:1);
      });
      tendril([2.82,4.25,-3.811],[3.82,1.974,-2.16],[4.92,3.54,-3.217],16,1.3,0);
      tendril([1.94,4.42,-3.94],[3.64,1.848,-2.42],[4.91,3.429,-3.26],20,.85,0);
      tendril([-5.34,4.346,-4.29],[-4.071,2.638,-2.67],[-2.331,5.222,-3.46],17,.97,0);
      tendril([-5.913,5.946,-3.83],[-5.409,3.614,-2.6],[-5.521,2.943,-2.526],13,1.32,2);
      tendril([4.287,4.938,-3.37],[6.217,3.394,-2.876],[5.866,2.474,-2.966],11,1.28,1);
      for(let j=0;j<3;j++){
        const x=4.178+j*.156,y=3.466+j*.227,z=-2.652-j*.117,r=.443-.077*j;
        const levels=[[-.125,.253],[-.046,.947],[0,1],[.067,.728],[.109,.117]];
        const shelf=levels.map(([dy,scale])=>ring(12,a=>{
          const k=r*scale*(1+.122*cos(a*3));
          return [x+sin(a)*k,y+dy+.144*k*sin(a),z+.839*k*cos(a)];
        }));
        skin(shelf,(i,k)=>i===0?(k%2?0xa35042:0x9d4c38):[0,0xffb858,0xc9594b,0xe58755][i],.47,true);
        for(let l=0;l<4;l++){
          const a=tau*l/4+.14*j;
          facet(x+.47*r*cos(a),y+.08+.053*r*cos(a),z+.412*r*sin(a),.019,ivory,.82);
        }
      }
    }
    // Flattened willow sprays alternate in front of and behind the thicker boughs.
    function canopy(){
      const sprays=[
        ['crownSpur',4,-1.57,-.56,.36,1.15],['crownSpur',3,.87,-.86,.52,1.11],
        ['bough',4,.946,-.89,.63,1.64],['bough',3,-1.187,-.86,.753,1.49],
        ['bough',2,1.27,-1.424,.872,1.39],['west',4,.613,-.953,.811,.94],
        ['finger',2,1.144,-1.303,.783,1.46],['forkTip',2,-1.019,-.642,.9,1.151],
        ['arch',10,-1.39,-.654,.65,.787],['arch',6,-1.134,-.616,.896,.718],
        ['arch',8,1.281,-.245,.722,.84],['knuckle',1,1.397,.414,.138,1.28]
      ];
      for(const [id,index,dx,dy,dz,size] of sprays){
        const a=A[id].path[index].slice(0,3),v=plus(a,[dx*.61,dy*.206+.283,dz*.81]),end=plus(a,[dx,dy,dz]);
        const path=[];
        for(let i=0;i<8;i++){
          const t=i/7,base=mix(mix(a,v,t),mix(v,end,t),t);
          path.push([...base,size*(.047-.042*t)]);
          for(const sign of [-1,1]){
            const length=size*between(.343,.709)*(1.23-.43*t),lean=(sign*.46+dx*.33)*length;
            const b=plus(base,[lean,between(-.21,.074)*size,.173*size]);
            const tip=plus(base,[lean*1.21,-length,.216*size+.088*sign]);
            const color=pick([0x147e6d,0x238675,0x347c55,0x319c81,0x58ab75,0x136b67]);
            axisBlade(base,b,tip,length*.182,color,.34,t>.62);
          }
        }
        cable(path,.033,0x36594f,.26,4);
      }
    }
    function border(){
      for(let j=0;j<9;j++){
        const x=3.827+.31*sin(j*3),z=-.85+j*.208,h=.17+.26*rng();
        pebble(x,-.047,z,between(.22,.462),h,.296,pick([0x51637a,0x514961,0x695a61]));
        shadow(x,.008,z,.51,.387,.6);
      }
      for(const [x,z,r,dir] of [[3.93,-1.04,1.19,-1],[3.821,.073,.9,-1],[3.906,.873,1.23,-1],[-3.97,.92,.89,1],[-4.03,1.84,.68,1]]){
        pebble(x,-.068,z,.236,.253,.251,0x4a626c);
        shadow(x,.008,z,.445,.357,.66);
        const root=[x,.103,z];
        for(let k=0;k<10;k++){
          const a=tau*k/10,h=between(.491,1.13)*r,w=between(.38,.93)*r;
          const tip=plus(root,[w*cos(a),h*.79,w*sin(a)]),b=plus(root,[.438*w*cos(a),h*.736,.442*w*sin(a)]);
          blade(root,b,tip,h*.137,[-.68*sin(a),.33,cos(a)],pick([0x207c70,0x46aa76,0x168f81,0x438863,0x9ebd66]),.39,true);
        }
        for(let k=0;k<2;k++){
          const f=between(.76,1.27)*r,u=(k*.61-.41)*dir;
          frond(root,plus(root,[u*.19,f,.37]),plus(root,[u*f,f*(1.142-k*.217),.136]),.21*f,7,0x3aaa87);
        }
      }
    }

    function coach(){
      const [x,,z]=p.tram,{car:c,roof,panes:v,linkage:q,axles:w}=A;
      const at=(u,h,t)=>[x+u,h,z+t];
      const rounded=(row)=>bow(row).map(([u,h,t])=>at(u,h,t));
      const red=0xc63936,ruby=0x862539,bronze=0xcd8049,glass=0xffbb60;
      const band=(row,height,tint,em=.43)=>{
        const [h,a,b,r,bow]=row;
        skin([rounded(row),rounded([h+height,a,b,r,bow])],tint,em);
      };
      shadow(x,.012,z,1.77,2.88,.84);
      shadow(x,.015,z+.377,1.41,2.32,.59);
      // The bogies bear on the rail heads. Layered treads, a recessed web and a crank link.
      box(x,.465,z,1.437,.19,2.91,ink);
      for(const b of w.axle){
        rod(at(-.758,w.cy,b),at(.758,w.cy,b),.068,iron,.068,8);
        for(const side of [-1,1]){
          const [flange,lip,tread,web,hub]=w.gear;
          const form=[[flange,w.r+.031],[lip-.013,w.r+.031],[lip,w.r],[tread,w.r],[tread+.02,w.r-.015],
            [tread+.022,w.r-.055],[tread+.007,.165],[web-.034,.109],[web,.085],[hub,.079],[hub+.009,.05]];
          const colors=[ink,iron,0x2a3447,0xa3897d,0x775457,brass,ink,ruby,bronze,brass];
          const loops=form.map(([u,r])=>ring(12,a=>at(side*u,w.cy+r*cos(a),b+side*r*sin(a))));
          skin(loops,j=>colors[j],.24,true);
          box(x+.842*side,.462,z+b,.069,.078,.515,iron);
          for(let k=0;k<2;k++)box(x+.852*side,.455+.039*k,z+b,.084,.024,.434-.116*k,bronze,.33);
          shadow(x+side*.64,.098,z+b,.364,.594,.66);
        }
      }
      for(const sign of [-1,1]){
        box(x+sign*.811,w.cy,z,.044,.052,1.923,0x9996a3,.36);
        for(const b of w.axle)rod(at(.813*sign,w.cy,b),at(.861*sign,w.cy,b),.066,brass,.045,7,.51);
        box(x+.846*sign,.387,z,.072,.054,.923,ink);
        for(let k=0;k<2;k++)box(x+.855*sign,.31+.065*k,z,.083,.026,.713,bronze,.28);
      }
      skin(c.body.map(rounded),j=>[ink,ruby,0xa32c38,red,0x9f2736,0x63253c][j],.34,true);
      skin([[1.467,.886,1.521,.224,.091],[2.329,.882,1.525,.224,.09]].map(rounded),0x2c253a,.14,true);
      for(let j=0;j<c.bands.length;j++){
        const y=c.bands[j],a=[.906,.922,.942,.951][j],b=[1.57,1.592,1.598,1.608][j];
        const wide=j===3;
        skin([[y-.024,a-.029,b-.024,.239,.088],[y,a,b,.239,.088],[y+(wide?.049:.025),a,b,.239,.088],
          [y+(wide?.065:.037),a-.022,b-.027,.239,.088]].map(rounded),i=>[plum,j===0?iron:bronze,j===0?patina:rim][i],.49);
      }
      // Arch returns share a bowed sill with the shell. Recess each pane behind two reveals.
      function windowBay(side,sign,u,k){
        const half=side?v.sideHalf:v.frontHalf,h=v.top-v.bottom;
        function loc(a,b,d){
          const l=u+a,y=v.bottom+b;
          return side?at(sign*(v.side+d),y,l):at(l,y,sign*(v.front+d-.09*(l/.674)**2));
        }
        const frame=(inset,d)=>windowEdge(half-inset,h-2*inset,v.fillet-inset)
          .map(([a,b])=>loc(a,b+inset,d));
        const frames=[frame(0,-.061),frame(0,.026),frame(.018,.048),frame(v.jamb,.043),
          frame(v.jamb+.014,.021),frame(v.jamb+.014,v.paneInset-.027)];
        skin(frames,j=>[0x723931,bronze,0xf5bd6d,0x863b2d,0x35213a][j],.53);
        const inset=v.jamb+.014,opening=half-inset;
        // A dark transom and mullion separate warm bands of glass.
        cap(frames.at(-1),k%3===0?0xffab56:glass,.85,side?sign>0:sign<0);
        const pane=(l,r,b,t,d,color,e)=>quad(loc(l,b,d),loc(r,b,d),loc(r,t,d),loc(l,t,d),color,e);
        pane(-opening,opening,inset,.214,.003,0xe4753f,.78);
        pane(-opening,opening,.189,.522,.005,k%3===2?0xfda555:0xffcd6c,.87);
        pane(-opening,opening,.513,.569,.007,0xffdc83,.86);
        pane(-opening,opening,.59,.63,.009,0xffd791,.88);
        const a=-opening+.019;
        quad(loc(a+.016,.19,.014),loc(a+.088,.19,.014),loc(a+.214,.553,.014),loc(a+.146,.553,.014),0xffe6a3,.91);
        pane(-opening,opening,.556,.592,.023,0x622b32,.19);
        pane(-opening,opening,.589,.601,.024,brass,.65);
        if(!side){
          pane(-.014,.014,inset,.568,.028,0x6a362d,.33);
          const arc=[[-.162,.609],[-.082,.681],[0,.726],[.082,.681],[.162,.609]];
          cable(arc.map(([u,h])=>loc(u,h,.032)),.009,0x7d3b31,.61,4);
          facet(...loc(0,.676,.038),.027,0xffdf8b,.9);
        }
        // A partly drawn shade and a second glint leave the panes unequal.
        if(side&&k%3===0)pane(-opening,opening,.454,.556,.021,0xdf7439,.74);
        tri(loc(.104,.44,.017),loc(.128,.44,.017),loc(.194,.548,.017),0xffecb2,.91);
        const beam=side?at(sign*.977,1.865,u):at(u,1.866,sign*1.613);
        glow(...beam,.47,0xffa447,.174);
      }
      for(const sign of [-1,1]){
        v.sideCenters.forEach((u,k)=>windowBay(true,sign,u,k));
        v.frontCenters.forEach((u,k)=>windowBay(false,sign,u,k));
        for(const t of [-1.308,1.308]){
          const end=t<0?-1:1;
          cable([at(sign*.804,1.436,t+end*.141),at(.815*sign,1.56,t+end*.141),
            at(.816*sign,2.246,t+end*.141),at(.764*sign,2.34,t+end*.125)],.046,bronze,.5,6);
          rod(at(sign*.803,1.547,t+end*.134),at(.803*sign,2.237,t+end*.134),.018,rim,.018,5,.64);
        }
        // Vermilion raised panels, pinstripes and short grab rails.
        for(let j=0;j<4;j++){
          const t=v.sideCenters[j],u=sign*.931;
          const panel=(h,w,d,off,col)=>box(x+u+sign*off,h,z+t,.016,w,d,col,.32);
          panel(.993,.485,.621,.006,0x752234);
          panel(1.002,.447,.594,.014,red);
          panel(1.193,.012,.59,.026,copper);
          panel(.792,.014,.59,.026,brass);
          // Hand-painted sprigs break the long side; exposed edges pick up flecks of verdigris.
          if(j===1||j===2){
            const base=(h,y,off=.966)=>at(off*sign,h,t+y);
            const dir=j===1?-1:1;
            cable([base(.858,dir*.178),base(.973,dir*.053),base(1.043,dir*-.08),base(1.156,dir*-.177)],.008,brass,.69,4);
            for(let k=0;k<3;k++){
              const ht=.94+k*.048,l=dir*(.103-k*.083),f=k===1?-1:1;
              const a=base(ht,l),b=base(ht+.056*f,l-dir*.032),tip=base(ht+.088*f,l-dir*.142);
              blade(a,b,tip,.037,[.02,.58,dir*.31],k===1?patina:brass,.55);
            }
          }
          for(let k=0;k<3;k++){
            const dz=t-.211+.137*k,v=sign*.96;
            tri(at(v,.864,dz),at(v,.871,dz+.033),at(v,.865,dz+.12),k===1?bronze:ruby,.48);
          }
          for(let a of [-1,1]){
            const u=sign*.963,t0=t+a*.267;
            rod(at(u,.804,t0),at(u,1.194,t0),.007,copper,.007,4,.54);
            facet(...at(u,.829,t0),.019,rim,.68);
          }
        }
        cable([at(sign*.94,.828,1.122),at(sign*1.008,.837,1.126),at(sign*1.008,1.278,1.126),at(sign*.939,1.29,1.122)],.025,brass,.58,6);
        for(const end of [-1,1]){
          const a=sign*.607;
          rod(at(a,.935,end*1.487),at(a,.935,end*1.592),.108,plum,.102,10);
          rod(at(a,.935,end*1.579),at(a,.935,end*1.623),.092,brass,.077,10,.53);
          ball(...at(a,.935,end*1.618),.062,.062,.032,ivory,.98,8);
          glow(...at(a,.935,end*1.652),.262,0xffb762,.46);
        }
      }
      const [u,h,t]=c.light;
      const lens=[[1.494,.178],[1.593,.267],[1.632,c.rim],[1.706,.29],[1.746,.264],[1.75,.232],[1.742,.207],[t,.142],[t+.014,.068]];
      const lamps=[plum,ink,bronze,brass,0x66323a,0xffad48,0xffd970,0xfff0a3];
      const loops=lens.map(([z,r])=>ring(22,a=>at(u+r*cos(a),h+r*sin(a),z)));
      for(let j=0;j<loops.length-1;j++)skin(loops.slice(j,j+2),lamps[j],j<5?.45:.99);
      cap(loops.at(-1),0xfff8d7,1);
      // The visor hooks over the rim. Its two cheeks and their screws seat on the brass lip.
      for(let j=0;j<12;j++){
        const a=.192+j*(PI-.384)/12,b=.192+(j+1)*(PI-.384)/12;
        const arc=(f,depth,r)=>at(u+r*cos(f),h+r*sin(f),depth);
        const hood=(f,r)=>arc(f,1.718+.143*sin(f),r);
        quad(arc(a,1.627,.303),hood(a,.292),hood(b,.292),arc(b,1.627,.303),j<4?0x934032:0xbd5937,.43);
        quad(hood(a,.292),hood(a,.267),hood(b,.267),hood(b,.292),brass,.55);
        quad(hood(a,.267),arc(a,1.661,.278),arc(b,1.661,.278),hood(b,.267),plum,.22);
      }
      for(let sign of [-1,1]){
        const v=sign*.293;
        box(x+v,h+.026,z+1.692,.051,.096,.073,bronze,.47);
        rod(at(v,h+.031,1.729),at(v,h+.031,1.744),.023,ink,.023,7);
        rod(at(v,h+.031,1.743),at(v,h+.031,1.754),.016,rim,.016,7,.54);
      }
      glow(...at(u,h,t+.114),.829,0xffaf4f,.36);
      for(let sign of [-1,1]){
        const stripe=[[.238,1.036,1.701],[.331,1.176,1.603],[.48,1.189,1.572],[.633,1.242,1.517],[.786,1.286,1.475]];
        cable(stripe.map(([a,b,c])=>at(a*sign,b,c)),.016,rim,.86,5);
        for(let j=0;j<3;j++){
          const l=.178+j*.025;
          cable([at(sign*.324,1.114-j*.044,1.581),at(sign*(.324+l),1.142-j*.043,1.554)],.009,bronze,.5,4);
        }
        cable([at(sign*.11,.716,1.607),at(sign*.232,.791,1.617),at(sign*.369,.842,1.593),at(sign*.485,.858,1.551)],.012,brass,.65,4);
      }
      for(let j=0;j<7;j++){
        const w=.08-.006*Math.abs(j-3);
        box(x+(j-3)*.094,.824,z+1.594,w,.086,.012,plum,.14);
        box(x+(j-3)*.094,.863,z+1.604,w,.01,.014,brass,.61);
      }
      // Bent lower bumper, buffers, and a narrow guard below the chassis.
      const rail=[[-.942,.496,1.422],[-.744,.496,1.61],[0,.496,1.701],[.744,.496,1.61],[.942,.496,1.422]];
      cable(rail.map(a=>at(...a)),.082,iron,.23,8);
      cable(rail.map(([u,y,b])=>at(u,y+.041,b+.071)),.019,bronze,.54,5);
      cable(rail.map(([u,y,b])=>at(u*.83,y-.251,b+.037)),.039,ink,.31,5);
      for(let j=-4;j<=4;j++){
        const a=j*.161;
        rod(at(a,.476,1.683-Math.abs(a)*.126),at(a*.904,.233,1.753-Math.abs(a)*.162),.017,iron,.017,5);
      }
      for(const sign of [-1,1]){
        rod(at(.512*sign,.51,1.594),at(.512*sign,.51,1.769),.084,plum,.074,8);
        rod(at(.512*sign,.51,1.758),at(.512*sign,.51,1.807),.118,iron,.12,10);
        rod(at(.512*sign,.51,1.807),at(.512*sign,.51,1.818),.076,bronze,.076,10,.41);
        const fx=.512*sign;
        rod(at(fx,.51,1.818),at(fx,.51,1.839),.042,0x462839,.038,6);
        for(let l=0;l<3;l++){
          const a=.29+l*.391;
          tri(at(fx+.087*cos(a),.51+.087*sin(a),1.812),at(fx+.111*cos(a+.07),.51+.111*sin(a+.07),1.812),
            at(fx+.108*cos(a+.29),.51+.108*sin(a+.29),1.812),0xd9a168,.55);
        }
      }
      // Rolled eave, clerestory, folding collectors and a copper contact strip.
      skin(roof.profile.map(rounded),j=>[plum,bronze,0x852f2d,0x245262,0x2c777c,patina][j],.38,true);
      band([2.371,1.018,1.686,.275,.09],.019,rim,.64);
      for(let j=0;j<8;j++){
        const u=(j-3.5)*.178,h=2.372,d=1.69-.09*(u/.746)**2;
        tri(at(u-.042,h,d+.009),at(u+.016,h+.016,d+.004),at(u+.096,h+.002,d-.008),j%3?bronze:patina,.42);
      }
      for(let sign of [-1,1]){
        cable([at(.422*sign,2.531,-1.23),at(.416*sign,2.639,-1.117),at(.416*sign,2.639,1.117),at(.422*sign,2.531,1.23)],.043,bronze,.48,5);
        for(let j=0;j<7;j++)box(x+sign*.418,2.577,z-.933+.312*j,.086,.094,.06,patina,.42);
      }
      box(x,2.631,z,.754,.054,2.237,iron);
      for(let sign of [-1,1]){
        const u=q.width*sign;
        for(let t of q.base)turned(x+u,z+t,[[2.637,.061],[2.674,.083],[2.714,.053],[2.749,.065]],j=>j===2?brass:0x9ab8bd,.43,7);
        box(x+u,2.746,z-.355,.092,.057,1.21,ink);
        for(let j=1;j<q.h.length;j++){
          const [a,b]=q.h[j-1],[c,d]=q.h[j];
          rod(at(u,b,a),at(u,d,c),.031,bronze,.026,6,.68);
          rod(at(u-sign*.042,b,a),at(u-sign*.042,d,c),.011,rim,.011,4,.86);
          rod(at(u-sign*.037,b,a),at(u+sign*.032,b,a),.053,iron,.057,7);
          rod(at(u+sign*.033,b,a),at(u+sign*.043,b,a),.032,rim,.032,6,.62);
        }
      }
      for(const [a,b] of q.h.slice(1,4))rod(at(-q.width,b,a),at(q.width,b,a),.02,iron,.02,6,.31);
      const [ez,ey]=q.h[2];
      cable([at(-q.bar-.123,ey-.102,ez),at(-q.bar,ey,ez),at(q.bar,ey,ez),at(q.bar+.123,ey-.102,ez)],.031,brass,.53);
      rod(at(-q.bar,ey+.023,ez),at(q.bar,ey+.023,ez),.017,rim,.017,6,.8);
    }

    // Overlap two offset skirts of leaves on the central pod. The free ends reveal the feet.
    function gardener(){
      const [x,,z]=p.iva,h=A.keeper;
      const at=(u,v,w)=>[x+u,v,z+w];
      shadow(x,.008,z,.742,.453,.59);shadow(x-.031,.009,z+.061,.465,.299,.73);
      for(const u of h.feet){
        const side=Math.sign(u);
        turned(x+u,z+.045,[[0,.079,.119],[.051,.109,.163],[.123,.091,.092],[.21,.061,.061]],
          j=>[0x884434,0xd18c45,0x714037][j],.37,8);
        for(let i=-1;i<=1;i++){
          const v=u+i*.055;
          blade(at(v,.086,.117),at(v+side*.012,.082,.186),at(v+i*.018,.008,.246-i*i*.04),.028,
            [1,.1,0],brass,.55);
        }
      }
      turned(x,z,h.robe,j=>[0x126159,0x124956,0x15746b,0x164251,0x297967][j],.34,13);
      for(let j=0;j<2;j++){
        const count=j===0?10:8;
        for(let i=0;i<count;i++){
          const a=tau*(i+j*.5)/count;
          const local=(r,y,b=0)=>at(r*sin(a+b),y,.89*r*cos(a+b));
          const bottom=.114+.064*(1+sin(a*3.1))+j*.325;
          const col=j?[0x39c691,0x2baa75,0x9cc964,0x28996e]:[0x0f9677,0x177465,0x2b9563,0x148b79];
          blade(local(.19,.769+.345*j),local(.343-.017*j,.412+.38*j,.026),
            local(.391-.064*j+.036*cos(a*3.2),bottom,.16),.14,[cos(a),.04,-sin(a)],col[i%4],.41,true);
        }
      }
      const part=Actors.rig(m,'iva');
      for(const sign of [-1,1]){
        const left=sign<0;
        if(left)part('wave',at(-.155,.99,.032));else part();
        const shoulder=at(.155*sign,.99,.032),elbow=at(.334*sign,left?.825:.813,.161);
        const wrist=at((left?.472:.389)*sign,left?.969:.779,left?.283:.262);
        cable([[...shoulder,.093],[...elbow,.067],[...wrist,.053]],.085,0x60b396,.52,8);
        const cuff=mix(elbow,wrist,.773);
        rod(cuff,wrist,.077,brass,.074,8,.56);
        ball(...wrist,.071,.074,.069,0xffd69a,.52,8);
        for(let j=-1;j<=1;j++){
          const pt=plus(wrist,[sign*(.074+.014*j),.045+.059*j,.045]);
          rod(wrist,pt,.035,0xffd69a,.022,6,.47);
        }
        axisBlade(at(.094*sign,1.116,0),at(.256*sign,1.035,.151),at(.4*sign,.929,.196),.084,0x72bc60,.56,true);
      }
      // A warm clasp, paired collar and a tilted corolla lead the eye to the face.
      for(let sign of [-1,1])axisBlade(at(.253*sign,1.073,.115),at(.168*sign,.977,.233),at(.016*sign,.924,.25),.06,0xffb443,.74);
      facet(...at(0,.921,.264),.067,ivory,.82);
      glow(...at(0,.92,.303),.167,brass,.28);
      part('head',at(0,1.096,0));
      for(const [j,ear] of h.ears.entries()){
        const [a,b,c]=ear.map(q=>at(...q));
        axisBlade(a,b,c,.166,j?0x189470:0x138772,.42,true);
        axisBlade(plus(a,[0,0,.048]),plus(b,[0,0,.045]),plus(mix(b,c,.747),[0,0,.052]),.088,0xbedd62,.56,true);
        const tip=mix(c,b,.424);
        if(!j){
          cable([tip,plus(tip,[.016,-.195,.021])],.011,brass,.64,4);
          facet(...plus(tip,[.016,-.216,.021]),.039,0xffbf51,.93);
        }
      }
      // A gently pinched chin and full cheeks, separately curved eye shells and catchlights.
      const head=h.head.map(([v,w,d])=>ring(18,a=>{
        const u=w*sin(a);
        return at(u,v+.061*u,d*cos(a));
      }));
      skin(head,j=>[0x467c79,0x71baa0,0xabe7c0,0xb9f1c3,0xafebbc,0x78bba4,0x4e9588][j],.55,true);
      for(const [j,[u,y,v]] of h.eyes.entries()){
        const e=j?1:-1;
        ball(...at(u,y,v),.078,.109,.059,0x1e2c47,.21,12,-e*.083);
        ball(...at(u-.012,y-.019,v+.041),.058,.078,.031,0x165e62,.44,10);
        ball(...at(u-.017,y+.003,v+.063),.042,.059,.017,0x181933,.11,10);
        ball(...at(u-.036,y+.044,v+.077),.024,.027,.014,0xfffeed,.99,8);
        facet(...at(u+.016,y-.041,v+.073),.01,0x82f9d1,.99);
        cable([at(u-.053,y+.141,v-.032),at(u-.012,y+.154,v-.027),at(u+.054,y+.144,v-.031)],.009,0x315860,.32,4);
        const cheek=at(u+.054*e,y-.111,v-.029);
        ball(...cheek,.061,.026,.037,0xf5a27f,.64,8,.142*e);
        for(const k of [-1,0,1])facet(...plus(cheek,[.025*k,.019*(1-Math.abs(k)),.034]),.008,ivory,.84);
      }
      cable([at(-.079,1.272,.321),at(-.048,1.256,.326),at(-.006,1.255,.331),at(.032,1.281,.337)],.008,0x3e3542,.32,5);
      const bloom=at(...h.bloom);
      for(let j=0;j<3;j++){
        const count=[7,6,5][j],r=[.327,.267,.158][j];
        for(let i=0;i<count;i++){
          const a=(i+j*.43)*tau/count;
          const petal=(radius,ht)=>plus(bloom,[radius*sin(a),ht+.041*sin(a*2.7),radius*cos(a)]);
          blade(plus(bloom,[0,-.071,.012]),petal(.66*r,.011+.045*j),petal(r,.007+.134*j),r*.326,
            [cos(a),.21,-sin(a)],[0xc6415d,0xff767a,0xffb880][j],.68,true);
        }
      }
      facet(...plus(bloom,[0,.111,0]),.084,0xffed91,1);
      glow(...plus(bloom,[0,.143,.138]),.378,0xff9f50,.39);
      part();
    }

    function tea(){
      const [x,,z]=p.voice,{stone,cup}=A;
      const rock=stone.levels.map(([y,w,d,u],j)=>ring(9,a=>{
        const k=1+.088*sin(3*a+.26*j)+.045*cos(4*a);
        return [x+u+w*k*sin(a),y+(j===2||j===3?.079*sin(a+.65*j):0),z+d*k*cos(a)];
      }));
      skin(rock,(j,i)=>tone([0x3c465e,0x596071,0x5d6576,0x938686,0xa39c89][j],.876+.155*cos(3.21*i+.23*j)),.26,true);
      // A broken mineral seam follows the actual facets of the rock.
      for(let j=0;j<4;j++){
        const a=rock[j],b=rock[j+1];
        for(let i=0;i<9;i++){
          const k=(i+1)%9;
          const line=(u,t)=>plus(mix(a[u],b[u],t),[.005*sin(u*tau/9),0,.005*cos(u*tau/9)]);
          const l=.34+.169*sin(2.4*i+1.57*j),r=.34+.169*sin(2.4*(i+1)+1.57*j);
          if((i+j)%3!==0)quad(line(i,l),line(k,r),line(k,r+.021),line(i,l+.083),j%2?0xa78a78:0x505369,.31);
        }
      }
      // The sawn face rests on a rougher lower course. Greenery grows out of the lip.
      for(let i=0;i<9;i++){
        const a=rock[4][i],b=rock[4][(i+1)%9],lower=rock[3][i];
        const high=plus(a,[.004*sin(i*tau/9),.012,.003*cos(i*tau/9)]);
        const tip=plus(mix(a,lower,.43+.28*cos(i)),[.018*sin(i*tau/9),0,.017*cos(i*tau/9)]);
        tri(high,tip,b,i%2?0x396c5a:0x588056,.41);
      }
      const ivy=[[-.163,.792,.221],[-.194,.761,.278],[-.202,.639,.271],[-.226,.533,.253],[-.203,.466,.282],[-.153,.325,.302]];
      cable(ivy.map(([u,h,v])=>[x+u,h,z+v]),.011,0x236347,.23,4);
      for(let i=1;i<ivy.length;i++){
        const [u,h,v]=ivy[i],a=[x+u,h,z+v],sign=i%2?1:-1;
        axisBlade(a,plus(a,[.063*sign,-.033,.043]),plus(a,[.082*sign,-.113,.036]),
          .053,i%2?0x6bb85f:0x248568,.44,true);
      }
      shadow(x,.008,z,.655,.52,.67);shadow(x,.009,z,.471,.406,.7);
      for(const [u,v,r] of [[-.277,.176,.121],[.287,.142,.162],[.324,-.1,.128],[-.062,.314,.087]]){
        pebble(x+u,-.011,z+v,r,r*.79,r*.745,0x767882);
        shadow(x+u,.009,z+v,r*1.65,r,.65);
      }
      frond([x-.132,.047,z+.233],[x-.274,.303,z+.418],[x-.426,.33,z+.3],.068,6,0x659849);
      axisBlade([x+.251,.054,z+.189],[x+.414,.24,z+.167],[x+.476,.173,z+.188],.057,0x9ab154,.39,true);
      // The saucer is recessed beneath the foot. The tea sits below the rolled inner wall.
      turned(x,z,[[.819,.129],[.825,.202],[.842,stone.saucer],[.857,.222],[.835,.139]],
        j=>[0x1d5264,patina,brass,0x5db6ab][j],.58,18);
      const loops=cup.profile.map(([y,r])=>ellipse([x,y,z],r,r,20));
      const ceramic=[0x356171,copper,0xc1ada0,0xffdbac,0xe89c59,ivory,0x9a5743,0x75463b,0x643343];
      skin(loops,j=>ceramic[j],.52);
      cap(loops[0],patina,.4,true);cap(loops.at(-1),0x642e30,.27);
      cable(cup.handle.map(([u,y,v])=>[x+u,y,z+v]),.022,brass,.58,7);
      turned(x,z,[[.907,.149],[.916,.154],[.939,.16],[.944,.161]],j=>[copper,0x217472,brass][j],.47,20);
      for(let j=0;j<11;j++){
        const a=tau*j/11;
        const pos=(t,r,y)=>[x+r*sin(t+a),y,z+r*cos(t+a)];
        quad(pos(0,.162,.953),pos(.111,.17,.989),pos(0,.177,1.027),pos(-.111,.17,.989),0x188888,.48);
        facet(...pos(0,.172,.988),.011,rim,.83);
      }
      for(let j=0;j<2;j++){
        blade([x-.073,1.045,z-.015],[x-.018,1.049,z+.016],[x+.051,1.052,z+.049-j*.073],
          .013,[0,0,1],0xffb363,.53);
      }
    }
    function glasses(){
      const [x,,z]=p.shade,{xs,cy,inner,outer,feet}=A.screen,on=s.done.shade;
      const live=on?0xffce68:0x90fce6,bright=on?ivory:0xa7ffe4;
      for(let j=0;j<3;j++){
        const cx=x+xs[j],at=(u,y,v)=>[cx+u,y,z+v];
        const circ=(r,v)=>ring(20,a=>at(r*cos(a),cy+r*sin(a),v));
        shadow(cx,.005,z,.348,.227,.69);
        turned(cx,z,[[0,feet],[.043,feet],[.061,.158],[.104,.142],[.122,.164],[.145,.162],[.192,.104],
          [.271,.078],[.446,.057],[.782,.044],[.846,.071],[.896,.101],[.968,.077]],
          k=>[ink,patina,iron,copper,rim,copper,0x246976,patina,0x1d5861,patina,brass,bronzeShade][k],.38,8);
        for(const sign of [-1,1]){
          cable([at(sign*.046,.397,.018),at(sign*.083,.627,.019),at(sign*.134,.714,.012),
            at(sign*.173,.794,.015),at(sign*.141,.88,.025),at(sign*.079,.922,.019)],.017,brass,.56,4);
          const f=(j+Number(sign>0))%2;
          axisBlade(at(sign*.036,.413+f*.08,.006),at(sign*.152,.474+f*.086,.027),
            at(sign*.207,.592+f*.087,.056),.067,f?0x55bb9b:0x307e75,.42,true);
          axisBlade(at(sign*.054,.201,.031),at(sign*.084,.31,.069),at(sign*.122,.351,.061),.036,copper,.51);
        }
        facet(...at(0,.79,.07),.054,live,.91);
        // Rolled outer bead, patinated channel, and a second silvered edge around the lens.
        const rings=[[inner,-.051],[outer-.015,-.051],[outer,.016],[outer-.004,.047],[outer-.019,.065],
          [inner+.013,.052],[inner,.069],[inner-.008,.051],[inner-.008,-.051]].map(q=>circ(...q));
        skin(rings,i=>[copper,0x7d5035,brass,rim,patina,brass,ivory,ink][i],.59);
        const lens=circ(inner-.007,.018),center=at(0,cy,.048);
        for(let i=0;i<20;i++){
          const k=(i+1)%20;
          tri(lens[i],lens[k],center,paint(on?0xe88547:0x1ab5b9,bright,.42+.25*sin(i*.314)),.82);
          if(!(i%5)){
            const a=tau*i/20;
            facet(...at((outer-.018)*cos(a),cy+(outer-.018)*sin(a),.067),.022,ivory,.82);
          }
        }
        // Three different botanical silhouettes. Game rules and their orientation UI stay separate.
        const tilt=[-.41,.06,.36][j],leafPoint=(u,v,t)=>at(u*cos(tilt)-v*sin(tilt),cy+u*sin(tilt)+v*cos(tilt),t);
        const dark=on?0xa94b32:0x16465b;
        cable([leafPoint(0,-.196,.061),leafPoint(.016,-.026,.061),leafPoint(-.006,.169,.061)],.012,dark,.66,4);
        for(let i=-1;i<=1;i++){
          const a=i*.142,b=i===0?.178:j===1?.051:.105;
          axisBlade(leafPoint(0,-.103+.087*(i===0),.067),leafPoint(a*.59,b*.42,.068),
            leafPoint(a,b,.069),i===0?.047:.042,dark,.61);
        }
        facet(...leafPoint(0,-.078,.081),.029,rim,.84);
        glow(cx,cy,z+.077,.39,live,.098);
        if(j!==1)continue;
        // Two springing spans make a single supported device out of three distinct apertures.
        for(let side of [-1,1])cable([at(0,.616,0),at(side*.172,.728,-.016),at(side*.292,.762,-.024),
          at(side*.412,.728,-.016),at(side*.584,.616,0)],.029,bronzeShade,.58,6);
      }
    }
    const bronzeShade=0xbe7441;
    function openFlower(){
      const [x,y,z]=p.call,{stem,profile}=A.blossom;
      const stalk=stem.map(([u,v,w,r])=>[x+u,v,z+w,r]);
      cable(stalk,.042,0x248568,.3,7);
      for(let i=0;i<3;i++){
        const [u,h,v]=stalk[1+i],sign=i===1?1:-1;
        axisBlade([u,h,v],[u+.257*sign,h+.232,v+.111],[u+sign*.466,h+.511,v+.122],.124,0x54bd80,.43,true);
      }
      const part=Actors.rig(m,'pier');
      part('bloom',[x,y-.591,z]);
      const lobes=profile.map(([h,r])=>ring(12,(a,j)=>[x+r*sin(a),h+.053*(j%2),z+r*cos(a)]));
      skin(lobes,(j,i)=>s.heard&1?(i%2?aqua:ivory):[[0xe49067,0xffd277],[0x2cceaf,0x83ecc9],[0x299c89,0x64cca6]][j][i%2],.79,true);
      for(let i=0;i<6;i++)cable(lobes.map(row=>row[2*i]),.012,rim,.8,4);
      if(s.heard&1)glow(x,y,z+.3,1.65,aqua,.67);
      facet(x,y-.594,z,.107,ivory,1);glow(x,y-.592,z+.123,.49,brass,.46);part();
    }
    function trail(){
      const [x,y,z]=p.iva;
      for(let i=0;i<8;i++){
        const f=i/7,u=x*(1-f)+.34*sin(i*.88),v=z*(1-f)+4.67*f;
        ball(u,.036,v,.053,.025,.077,aqua,.96,6);
        glow(u,.071,v,.42,aqua,.73,'relay'+(i%3)+'glow');
      }
    }

    // Project the silhouettes onto Y=0 along the oblique moonlight. No additional draw pass.
    function floorDetails(){
      m.group('shadow');
      const axis=[0,0,1],blue=0x111533;
      function cast(x,z,rows,opacity){
        const edge=([y,w,u=0],sign)=>[x+.34*y+sign*w+u,.006,z+.912*y];
        for(let i=1;i<rows.length;i++){
          const a=rows[i-1],b=rows[i];
          quad(edge(a,-1),edge(a,1),edge(b,1),edge(b,-1),blue,opacity,axis);
        }
      }
      const [u,,v]=p.voice;
      cast(u,v,[[0,.326],[.34,.37],[.79,.311],[.858,.226],[.941,.193],[1.06,.186]],.275);
      const [x,,z]=p.iva;
      cast(x,z,[[0,.228],[.227,.322],[.975,.234],[1.122,.284],[1.43,.373],[1.636,.309],[1.784,.117],[1.889,.06]],.319);
      cast(x,z,[[1.52,.093,-.206],[1.727,.124,-.397],[1.996,.006,-.634]],.32);
      cast(x,z,[[1.53,.129,.19],[1.875,.107,.342],[2.12,.01,.46]],.29);
      for(const delta of A.screen.xs){
        const a=p.shade[0]+delta,b=p.shade[2];
        cast(a,b,[[0,.174],[.191,.125],[.315,.071],[.866,.056],[.952,.102],[1.09,.232],[1.232,.274],[1.393,.211],[1.497,.038]],.311);
      }
      for(const [x,z,r] of [[3.71,.24,.64],[3.58,-.35,.72],[-4.12,.407,.54],[3.82,1.435,.36]]){
        cast(x,z,[[0,.282],[.276,r*.56,-.114],[.737,.082,-.43],[.892,.015,-.635]],.22);
      }
      if(!s.done.tags){
        const [u,,v]=p.tram;
        m.group('coachshadow');
        cast(u,v+1.009,[[0,.921],[.97,.934],[2.416,.944],[2.538,.759]],.232);
      }
      m.group();
      // Small grain whorls, peeling warm underpaint, and a handful of bent fallen leaves.
      const randomize=random(6887);
      for(let j=0;j<28;j++){
        const row=6+Math.floor(randomize()*12),v=A.deck.z0-row*A.deck.pitch+(randomize()-.5)*.136;
        const u=(randomize()-.5)*6.19,r=.068+.132*randomize(),length=r*2.7;
        if(Math.abs(u-1.58)<.29||Math.abs(u)<.23)continue;
        const color=j%3?0x34445c:0x936256;
        for(let sign of [-1,1]){
          const a=[u-length,.002,v],b=[u-r*.302,.003,v+sign*r*.29],c=[u+length,.002,v+.019];
          const d=[u+.54*r,.003,v+sign*r*.198];
          tri(a,b,d,color,.46,[0,1,0]);
          tri(d,b,c,color,.46,[0,1,0]);
        }
        cap(ellipse([u,.003,v],r*.428,r*.113,7),0x363449,.27);
        tri([u-1.48*r,.002,v-.021],[u-.19*r,.003,v-.049],[u+.796*r,.003,v-.031],
          j%3?0xa38d82:0xcc9068,.46,[0,1,0]);
      }
      const spots=[[-1.62,1.622,.155,-.25],[-1.324,1.439,.075,1.205],[-.612,1.911,.109,-.594],[.006,2.273,.062,.395],
        [1.512,1.322,.18,.77],[1.106,1.635,.103,2.06],[2.201,.433,.088,.43],[2.19,.133,.154,1.21],[2.7,-.36,.097,.91],
        [1.59,2.56,.071,-.63],[2.16,2.32,.081,.67],[1.401,2.55,.085,.38],[.505,2.518,.08,-.13],[-.145,.414,.051,.23]];
      for(let j=0;j<spots.length;j++){
        const [x,z,r,dir]=spots[j],a=cos(dir),b=sin(dir),pt=(u,v)=>[x+u*r*a,.005+v*r,z+u*r*b];
        const c=[0xc6713e,0xbc954a,0xd78e50,0x6b9165,0xe6b55c,0x7d9952][j%6];
        blade(pt(-1,0),pt(0,.006),pt(1,.115),.401*r,[b,.115,-a],c,.48,true);
        shadow(x+.018,.004,z+.008,1.36*r,.771*r,.51);
      }
    }

    function drift(){
      // Reuse the c12 motion group. On late return the small motes emit directly
      // so the deck contact pass fits in the original number of draw calls.
      const halos=!s.done.tags;
      m.group('fireflies');
      const dust=random(7429),range=(a,b)=>a+(b-a)*dust();
      for(let i=0;i<66;i++){
        let x=range(-6.3,6.1);
        const y=range(.34,4.963),z=range(-10.22,-3.69);
        if(y>2.65&&Math.abs(x)<1.76)x+=x<0?-1.963:1.963;
        const r=range(.009,.028),c=[0xffe888,0x93fbe3,0xf1ffba][i%3];
        facet(x,y,z,halos?r:r*1.41,c,1);
        if(halos)glow(x,y,z+.046,r*5.58,c,.49,'firefliesglow');
      }
      for(const [x,y,z] of [[-1.74,3.246,-3.288],[2.436,2.994,-2.698],[-1.533,3.034,-3.327]]){
        facet(x,y,z,.031,0xffed8a,1);
        for(let sign of [-1,1]){
          tri([x,y,z],[x+.031*sign,y+.079,z-.037],[x+.086*sign,y+.051,z],0xf1ffce,.97);
        }
        if(halos)glow(x,y,z+.04,.226,0xffcf66,.53,'firefliesglow');
      }
      m.group();
    }
    if(!open)grove();
    boardwalk();
    if(!open){willow();border();canopy();}
    if(!s.done.tags){m.group('coach',true);coach();m.group();}
    gardener();
    tea();
    glasses();
    if(s.done.shade)openFlower();
    if(s.done.glass)trail();
    floorDetails();
    drift();
    const data=m.finish();
    pierLight(data.solid,s.done.tags);
    for(const [id,a] of Object.entries(data))if(id.startsWith('@')&&!id.endsWith('glow'))pierLight(a,s.done.tags);
    if(data.coach)pierLight(data.coach,false);
    return {world:2,sky:0x142444,haze:0x417c97,fog:.031,data};
  }
  // Static bounce on the painted timber, and a radial sky colour on the distant dome.
  // These are vertex pigments in the existing buffer format. No change to the frame loop.
  function pierLight(a,returning){
    const square=v=>v*v,clamp=n=>Math.min(1,Math.max(0,n));
    function skyLight(a,i,x,y,z){
      const h=clamp(y/25),f=1/(1+(square(x-.3)+square(y-16)+square(z+52))*.0039);
      a[i+6]=.085+.15*f+.11*(1-h);
      a[i+7]=.089+.33*f+.31*(1-h);
      a[i+8]=.251+.39*f+.21*(1-h);
      a[i+9]=2;
    }
    function moonLight(a,i,x,y,z){
      const k=clamp((y-4.9)/2.64);
      a[i+7]=.808+.189*k;a[i+8]=.521+.324*k;
    }
    function barkLight(a,i,x,y,z){
      // Irregular cool edges on the relief and a warm reflection at the illuminated fork.
      const cambium=1/(1+3.26*(square(x-4.29)+square(y-2.67)+square(z+2.55)));
      const cold=clamp(-a[i+3]*.71+.39*a[i+4])/(1+.18*square(y-4.23));
      a[i+6]+=.37*cambium+.033*cold;
      a[i+7]+=.116*cambium+.185*cold;
      a[i+8]+=.157*cold;
    }
    function brassLight(a,i,x,y,z,returning){
      const lamp=returning?0:1/(1+4.4*(square(x+2.81)+square(y-1.16)+square(z-.89)));
      a[i+6]+=.232*lamp;a[i+7]+=.138*lamp;a[i+8]+=.039*lamp;
      if(y>1.45&&y<2.32){
        const shade=clamp((y-1.85)*1.98);
        a[i+6]*=1-.19*shade;a[i+7]*=1-.36*shade;a[i+8]*=1-.32*shade;
      }
    }
    function floorLight(a,i,x,y,z,returning){
      const spark=returning?0:1/(1+.77*square(x+2.81)+.863*square(z-.894));
      const wash=1/(1+.84*square(x-.61)+.77*square(z+.815));
      const fleck=.025*sin(x*3+z*2.7)+.031*sin(z*9.247+x);
      const sun=clamp(1.34-Math.abs(x-.47*z+.25)*.743);
      const edge=.77+.263*sun+.093*Math.cos(3.12*x-1.07*z);
      const warmth=1/(1+3.216*square(x-.34)+1.946*square(z-1.726));
      a[i+6]*=edge;a[i+7]*=edge;a[i+8]*=.242+.76*edge;
      a[i+6]+=spark*.48+fleck+warmth*.063;
      a[i+7]+=spark*.11+wash*.166+fleck;
      a[i+8]+=wash*.16+fleck;
    }

    for(let i=0;i<a.length;i+=10){
      const x=a[i],y=a[i+1],z=a[i+2],emission=a[i+9];
      if(emission===3)skyLight(a,i,x,y,z);
      else if(emission===2&&z>-18&&y>4&&Math.abs(x)<2)moonLight(a,i,x,y,z);
      else if(z< -2.05&&z> -5.42&&y>.09&&emission<.81)barkLight(a,i,x,y,z);
      else if(x< -1.72&&z<.934&&z> -2.6&&y>.159&&y<2.6&&emission<.84)brassLight(a,i,x,y,z,returning);
      else if(y>-.193&&y<.011&&z> -3.32&&Math.abs(x)<4.4)floorLight(a,i,x,y,z,returning);
    }
  }

  const tealBook=0x33b5ab;
  Object.assign(Scenes,{garden,markers});
})();
