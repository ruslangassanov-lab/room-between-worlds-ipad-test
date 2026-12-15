(() => {
'use strict';
const {cos,sin,PI}=Math,{tau}=Mesh;
function lanterns(a){
  const {s,z,h,m,host,rand,lamp,ring,crowd,pins,on,rope,gold,cream,coral,teal,ink,mint,wood}=a;
  const {box,ball,line,post,rod,quad,tri,shadow,glow,group}=m;
  const d=s.done,high=['loft','dial','terminus'].includes(z),inside=z==='vault',canal=z==='landing';
  const base=h-(high?9:canal?1.26:3.1),sky=0x100f32;
  const pink=0xff6592,amber=0xff9744,sea=0x268987,red=0xa63851,lilac=0xc291fd;
  const color=s.names==='sign'?gold:s.names==='seal'?mint:pink;
  const flame=(x,y,t,r,c=cream,e=.76)=>{
    post(x,y-r*.63,t,r*.611,1.26*r,c,r*.616,7,.99);
    for(const i of [-1,1])post(x,y+r*(i*.62-.079),t,r*.78,.154*r,wood,r*.74,7,.3);
    post(x,y+r*.71,t,r*.67,.38*r,red,.151*r,7);
    post(x,y-1.339*r,t,.054*r,.674*r,gold,.045*r,5,.9);
    glow(x,y,t+r*.59,r*3.79,c,e*.76);
  };
  function strand(x1,y1,t1,x2,y2,t2,drop,c,n=8){
    rope([x1,y1,t1],[x2,y2,t2],drop);
    for(let i=1;i<n;i++){
      const f=i/n,x=x1+(x2-x1)*f,y=y1+(y2-y1)*f-sin(f*PI)*drop,t=t1+(t2-t1)*f;
      const r=.117+.143*rand();
      rod([x,y,t],[x,y-r*1.442,t],.014,gold,.016,4);
      flame(x,y-r*2,t,r,i%3?c:cream);
      glow(x,y-r*2,t+r*.65,r*5.25,d.lights?mint:amber,d.lights?.38:.22,'relay'+(i%3)+'glow');
    }
  }
  function star(x,y,t,r){
    for(let i=0;i<4;i++){
      const dx=cos(i*PI*.5),dy=sin(i*PI*.5);
      tri([x+dx*r,y+dy*r,t],[x+dy*r*.21,y-dx*r*.21,t],[x-dy*r*.21,y+dx*r*.21,t],cream,2);
    }
  }
  ball(0,0,0,64,64,64,sky,3,24);
  if(!inside){
    for(let i=0;i<316;i++){
      const x=cos(i*2.39)*36,t=sin(i*2.39)*36,y=rand()*25;
      star(x,y,t,.037+rand()**3*.14);
    }
    const moon=canal?-4.94:5.86;
    ball(moon,9.82,-29.89,3.54,3.54,3.54,0xffedb5,2,22);
    const halo=(i,r)=>[moon+r*cos(tau*i/48),9.82+r*sin(tau*i/48),-29.87];
    for(let i=0;i<48;i++)quad(halo(i,4.125),halo(i,4.221),halo(i+1,4.221),halo(i+1,4.125),cream,2);
    glow(moon,9.82,-26.27,8.29,0xff9564,.64);
    for(let i=0;i<9;i++){
      const x=rand()*35-17,t=-21-rand()*6;
      const y=6+rand()*11,w=2+rand()*5;
      if(Math.abs(x-moon)>w+2.9||y>13.6)ball(x,y,t,w,.16,.8,0x684d88,.49,8,.072);
    }
    box(0,base-.17,0,70,.326,70,0x114165,.78);
    for(let i=0;i<334;i++){
      const v=rand()*35-19;
      const t=rand()*35-21,w=.117+rand()*.797,r=.036+rand()*.026;
      quad([v-w,base,t],[v-w,base,t+r],[v+w,base,t+r],[v+w,base,t],i%6?0x237984:amber,.72);
    }
    if(canal)for(const x of [-6.25,-2.51,5.91]){
      for(let i=0;i<16;i++){
        const X=x+.21*sin(5*i),t=-10.31+i*.301,W=.54+.29*sin(i*1.41);
        quad([X-W,base+.017,t],[X-W*.62,base+.017,t+.114],[X+W,base+.017,t+.079],[X+W*.8,base+.017,t],
          i%3?0xf78e49:0xffce76,.85);
      }
    }
  }
  // Lift the four eave corners, with a second smaller pavilion above.
  function eaves(x,y,t,w,deep,c,band,detail){
    const levels=[[1,0],[0.58,0.29],[0.15,1.24]];
    for(let i=0;i<4;i++){
      const point=(u,j)=>{
        const [scale,rise]=levels[j],bend=(1-j*.5)*u*u*.43;
        const a=u*scale,b=scale;
        return [x+w*.5*[a,b,-a,-b][i],y+rise+bend,t+deep*.5*[b,-a,-b,a][i]];
      };
      const n=detail?2:1;
      for(let k=-n;k<n;k++){
        const a=k/n,b=(k+1)/n,A=point(a,0),B=point(b,0);
        for(let l=0;l<2;l++)quad(point(a,l),point(b,l),point(b,l+1),point(a,l+1),l?c:0x263055,.16);
        const lower=p=>[p[0],p[1]-.12,p[2]];
        quad(lower(A),lower(B),B,A,band,.75);
      }
    }
    box(x,y+1.23,t,w*.18,.12,deep*.18,c);
  }
  // Facade coordinates face either the canal or the cross street. The
  // masonry and four reveals meet around a real opening, with glass behind.
  function bay(point,c,trim,light,lit,detail){
    const [rim,pane]=[[0.33,0.5,0],[0.254,0.41,-0.14]];
    const rect=([w,l,z])=>[point(-w,-l,z),point(w,-l,z),point(w,l,z),point(-w,l,z)];
    const frame=rect(rim),glass=rect(pane),wall=rect([.5,.68,0]);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(wall[i],wall[j],frame[j],frame[i],c);
      quad(frame[i],frame[j],glass[j],glass[i],i===0&&lit?0xc36346:trim,lit?.35:0);
    }
    quad(...glass,lit?light:0x161832,lit?.91:.15);
    if(!detail)return;
    const bar=(x,y,w,h,z)=>quad(point(x-w,y-h,z),point(x+w,y-h,z),point(x+w,y+h,z),point(x-w,y+h,z),trim,.15);
    bar(0,0,.022,.47,-.073);
    bar(0,.176,.307,.022,-.074);
    if(lit)glow(...point(0,-.074,.12),1.14,light,.33);
  }
  function house(x,t,Y,w,j,near,beacon=false){
    const c=[0x304678,0x443463,0x773650,0x19526a,0x603459][j%5];
    const trim=j%3?0x201c3a:0x372343,q=Y-base,sign=Math.sign(x);
    const f=t+w*.455,side=x-sign*w*.5;
    const inset=near?.185:0;
    box(x+sign*inset*.5,base+q/2,t-inset*.5,w-inset,q,w*.91-inset,c);
    const tiers=beacon?3:near||j%3===0?2:1;
    for(let a=0;a<tiers;a++){
      const y=Y+a*1.52,r=w*(1.22-.39*a);
      if(a){
        const W=r*.727;
        box(x,y-.62,t,W,1.27,W*.91,c);
        if(beacon)for(let k=-2;k<=2;k++)
          box(x+k*W*.175,y-.57,t+W*.46,W*.097,.672,.064,d.lights?cream:amber,.95);
      }
      eaves(x,y,t,r,r*.94,trim,j%3?0xd7754f:0x59aba6,near||beacon);
    }
    post(x,Y+(tiers-1)*1.52+1.21,t,.108,.83,gold,.013,5);
    // Windows on the inner wall run down to street level. Join the strips
    // between bands to the back wall with exposed structural beams.
    const rows=Math.floor(q/1.82);
    for(let k=0;k<rows;k++){
      const y=Y-1.11-k*1.77;
      if(near){
        box(x,y+.884,t,w+.08,.415,w*.91+.08,k%2?c:trim);
        for(const i of [-1,1]){
          box(x+i*(w*.25+.75),y,f-.089,w*.5-1.5,1.366,.18,c);
          box(side+sign*.089,y,t+i*(w*.2275+.75),.18,1.366,w*.455-1.5,c);
        }
      }
      for(let i=-1;i<=1;i++){
        const sample=rand(),lit=sample>(d.lights?.25:.63)||s.names==='sign';
        const light=[0xffcf78,0xff8a49,0xff7357,0x75dfd4][Math.floor(rand()*4)];
        if(near){
          bay((u,v,l)=>[x+i+u,y+v,f+l],c,trim,light,lit,k<4);
          bay((u,v,l)=>[side-sign*l,y+v,t+sign*(i+u)],c,trim,light,lit,true);
        }else{
          const X=x+w*.272*i;
          if(beacon){
            bay((u,v,l)=>[X+u,y+v,f+.154+l],c,trim,amber,k%2===0||lit,true);
            continue;
          }
          quad([X-.234,y-.4,f+.012],[X+.234,y-.4,f+.012],[X+.234,y+.4,f+.012],[X-.234,y+.4,f+.012],
            lit?light:ink,lit?.9:.2);
        }
      }
      if(near&&k%2===0){
        box(x,y-.621,f+.171,w+.35,.142,.641,trim);
        box(x,y-.386,f+.49,w+.32,.049,.043,gold,.54);
        if(k===0)crowd(x+.465,y-.546,f+.247,j);
        const a=side-sign*.64;
        box(side-sign*.27,y-.645,t,.81,.132,w*.95,trim);
        box(a,y-.28,t,.055,.061,w*.94,red,.64);
        for(const i of [-1,0,1])box(a,y-.454,t+i*w*.43,.06,.36,.065,trim);
      }
    }
    if(near){
      const H=q-.02-rows*1.77;
      if(H>0)box(x,base+H*.5,t,w,H,w*.91,trim);
    }
  }
  function archway(x,y,t,w,n=13){
    for(let i=0;i<n;i++){
      const q=i/(n-1),X=x+w*(q-.5),Y=y+sin(q*PI)*1.5;
      box(X,Y,t,w/(n-1)+.012,.415,1.66,wood);
      post(X,Y+.154,t+.755,.052,.799,red,.054,5);
      if(i%3===0)flame(X,Y-.41,t+.74,.212,amber);
      if(i===2||i===n-3)post(X,base,t,.53,Y-base,0x583f65,.38,7);
      if(i){
        const prev=y+sin((i-1)*PI/(n-1))*1.5;
        const rail=(u,v)=>[u,v+.97,t+.77];
        const left=rail(X-w/(n-1),prev),right=rail(X,Y);
        rod(left,right,.046,red,.046,5,.67);
        const edge=(u,v)=>[u,v-.49,t+.818];
        quad(edge(left[0],prev),edge(X,Y),edge(X,Y+.56),edge(left[0],prev+.56),red,.31);
      }
      if(i===5||i===8)crowd(X,Y+.219,t,i);
    }
  }
  if(!inside){
    for(let j=0;j<20;j++){
      const x=(j%10-4.5)*5.22,t=(j>=10?1:-1)*23+rand()*2;
      if(j<10&&Math.abs(x)<5.4&&canal)continue;
      const H=6+rand()*14;
      house(x,t,base+(j<10&&Math.abs(x)<11?H*.59:H),3.93,j,false);
    }
    for(const i of [-1,1])for(let j=0;j<7;j++){
      const x=i*(8.66+rand()*1.14+Number(canal)*1.63);
      const H=6.1+rand()*4+[1.8,4.35,0,3.45,1.63,4.98,1.41][j];
      house(x,-15+4.433*j,base+H,3.94,j+1,j<5);
    }
    if(canal){
      const skyline=[[3.72,-19.7,8.35,4.75],[7.74,-20.4,4.1,3.65],[-1.8,-23,3.3,4.4]];
      skyline.forEach(([x,t,H,w],i)=>house(x,t,base+H,w,i?2:3,false,i===0));
    }
    if(z!=='dial'){
      archway(0,h+(z==='loft'?-4.22:canal?-.48:2.26),-14.69,16.21);
      strand(-9,h+8.8,-11.63,9,h+8.135,-11.63,3.286,z==='court'?color:amber,12);
    }
    for(const i of [-1,1]){
      strand(i*5.176,h+5.33,-5.19,i*5.176,4.698,8.54,1.09,i===1?amber:mint);
      for(const [t,y] of [[-5.22,h],[8.55,0]]){
        post(i*5.176,y,t,.122,5.386,wood,.074,7);
        for(let l=0;l<4;l++)post(i*5.176,y+.911+l*1.14,t,.138,.101,gold,.145,7);
      }
    }
    // Quiet balconies behind the player and a route back over the canal.
    if(!Atlas.extra(s))archway(0,1.16,14.4,17);
    strand(-6,6.26,9.11,6,6.48,9.11,2.38,lilac,9);
    for(let i=0;i<45;i++){
      const x=rand()*36-18,t=rand()*19-21,y=rand()*11+2;
      if(Math.abs(x)<6&&t>-8)continue;
      const R=.079+rand()*.143;
      if((z==='dial'||z==='terminus')&&Math.abs(x)<5.4&&y<h+8.54)continue;
      post(x,y,t,R,R*1.64,i%2?pink:amber,.871*R,6,1);
      glow(x,y,t+.127,R*4,amber,.67);
    }
  }
  // A paper lantern on bent bamboo ribs. The maker's example on the
  // bench has one side unfinished so the armature shows through.
  function paper(x,y,t,r,c,unfinished=false){
    const rings=[[0.49,-0.92],[0.82,-0.68],[1,-0.27],[1,0.27],[0.82,0.68],[0.49,0.92]],n=12;
    const pt=(i,[R,Y],extra=0)=>[x+r*(R+extra)*cos(i*tau/n),y+r*Y,t+r*(R+extra)*sin(i*tau/n)];
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j];
      for(let i=0;i<n;i++){
        if(!unfinished||i>2)quad(pt(i,a),pt(i,b),pt(i+1,b),pt(i+1,a),j===3?c:j%2?0xd94137:0xff893d,.89);
        if(unfinished||i%2===0)quad(pt(i-.032,a,.008),pt(i-.032,b,.008),pt(i+.032,b,.008),pt(i+.032,a,.008),unfinished?gold:red,.64);
      }
    }
    for(const i of [-1,1]){
      post(x,y+r*(i*.931-.061),t,r*.536,r*.122,ink,r*.536,12);
      post(x,y+r*(i*.872-.019),t,r*.578,r*.038,gold,r*.578,12,.73);
    }
    if(unfinished){
      post(x,y-r*.75,t,.074,.53,cream,.077,7,.82);
      ball(x,y-.07,t,.047,.112,.049,gold,1,6);
      glow(x,y,t+r*.69,.87,amber,.52);
    }else{
      const a=t+r*1.026;
      for(let i=0;i<8;i++){
        const v=i*PI/4,p=(u,b)=>[x+r*(u*cos(v)-b*sin(v)),y+r*(u*sin(v)+b*cos(v)),a];
        quad(p(.035,0),p(.147,-.053),p(.244,0),p(.147,.053),red,.77);
      }
      rod([x,y,a],[x,y,a+.014],.046*r,cream,.046*r,8,.95);
    }
  }
  function boat(x,y,t,r,j){
    const v=(u,w,g)=>[x+u*r,y+w*r,t+g*r],hero=r>1;
    const hull=[[-2.38,1.14,0.02],[-1.42,0.74,0.5],[-0.45,0.62,0.68],[0.64,0.62,0.67],[1.55,0.76,0.44],[2.38,1.22,0.02]];
    for(const side of [-1,1]){
      const section=([u,H,w])=>[v(u,H,side*w),v(u,H-.083,side*w),v(u*.83,H*.3-.25,side*w*.53)];
      for(let k=1;k<hull.length;k++){
        const [a,b,c]=section(hull[k-1]),[A,B,C]=section(hull[k]);
        quad(a,A,B,b,gold,.73);
        quad(b,B,C,c,side>0?red:wood,.36);
        const opposite=p=>[p[0],p[1],2*t-p[2]];
        if(side>0)quad(a,A,opposite(A),opposite(a),wood);
      }
    }
    rod(v(0,.56,0),v(0,3.07,0),.055*r,gold);
    if(hero){
      paper(...v(0,2.244,0),.728*r,0xffe682);
      // A diffuse halo over the boat's range. The glowing paper itself
      // is in walkby, while the water below stays in the static light pass.
      glow(...v(0,2.24,.767),1.71*r,amber,.38);
      for(const i of [-1,1]){
        const end=v(i*.318,1.16,0);
        rod(v(i*.318,1.59,0),end,.014*r,red,.014*r,5);
        rod(end,v(i*.33,.988,0),.032*r,gold,.065*r,6);
      }
      for(const i of [-1,1]){
        const end=v(i*2.38,i<0?1.14:1.22,0);
        rod(end,v(i*2.38,1.49,0),.042*r,gold);
        ball(...v(i*2.38,1.49,0),.098*r,.098*r,.098*r,cream,1,6);
      }
    }else{
      ball(...v(0,2.244,0),r*.728,r*.921,r*.728,j%2?0xff7855:cream,.98,8);
      for(let i=-1;i<=1;i++)post(x,y+r*(2.191+i*.42),t,r*(i?.69:.748),r*.055,red,r*(i?.69:.748),8);
      glow(...v(0,2.01,.726),2.61*r,amber,.51);
    }
    crowd(x+.88*r,y+.638*r,t,j);
  }
  function lampPost(x,y,t,r,c){
    post(x,y,t,r*.251,r*.36,ink,r*.177,8);
    post(x,y+.26*r,t,r*.089,2.02*r,wood,r*.063,8);
    for(let i=0;i<3;i++)post(x,y+r*(.29+i*.79),t,r*.148,.099*r,gold);
    flame(x,y+2.56*r,t,.529*r,c);
  }
  for(const i of [-1,1]){
    for(const t of [-2.7,5.97]){
      const x=canal?(i<0?-5.1:5.09):i*4.74;
      lampPost(...on(x,0,t),.887,i<0?amber:mint);
      if(canal&&t<0){
        // Reflected strips break at the joints between the quay planks.
        const X=i*3.74;
        for(let k=0;k<11;k++){
          const Z=-2.067+k*.441,W=.71+.23*sin(k*2.61),c=i<0?0xaf6651:0xad5946;
          for(let j=0;j<3;j++){
            const u=X+W*(j-1)*.551;
            const a=W*.086,b=.016+.026*cos(k+j)**2;
            quad([u-a,h+.024,Z-b],[u-a,h+.024,Z+b],[u+a,h+.024,Z+b],[u+a,h+.024,Z-b],c,.53);
          }
        }
        glow(X,h+.121,-1.57,2.47,amber,.26);
      }
    }
    crowd(i*3.79,0,6.551,i+2);
    crowd(i*4.39,0,7.97,i+1);
    if(!inside){
      for(let j=0;j<3;j++)boat(i*(5.72+rand()),base,-9+rand()*1.4+j*6,.64+rand()*.27,j+Number(i>0));
    }
  }
  function cat(x,y,t,k){
    ball(x,y+.326*k,t,.286*k,.369*k,.25*k,0x15112d,0,9);
    const part=Actors.rig(m,'soot');
    part('head',[x,y+.52*k,t]);
    ball(x,y+.736*k,t,.34*k,.281*k,.256*k,0x19112b,0,10);
    for(const i of [-1,1]){
      post(x+i*.215*k,y+.878*k,t,.138*k,.293*k,ink,0,5);
      ball(x+i*.126*k,y+.753*k,t+.221*k,.053*k,.069*k,.023*k,mint,1,7);
    }
    part('tail',[x,y+.199*k,t]);
    line([[x,y+.199*k,t],[x+.522*k,y+.203*k,t],[x+.629*k,y+.552*k,t],[x+.58*k,y+.67*k,t]],.056*k,ink);part();
  }
  if(canal){
    group('walkby');boat(-2.51,base,-8.7,1.76,1);group();
    for(let i=0;i<5;i++)boat(rand()*13-6.5,base,-15.31-rand()*6,.568,i);
    // Lada's workbench, a roll of gilded paper and two brushes in a glaze pot.
    const [bx,bt,bw,bd,bh]=[-3.69,-3.22,2.05,0.91,0.89];
    shadow(bx,h+.044,bt,1.68,.85,.68);
    box(bx,h+bh-.065,bt,bw,.13,bd,wood);
    for(const i of [-1,1])for(const j of [-1,1])
      box(bx+i*.89,h+bh*.5,bt+j*.34,.128,bh,.126,ink);
    box(bx,h+bh+.014,bt,.69,.028,.84,red);
    paper(bx+.47,h+bh+.514,bt,.514,cream,true);
    post(bx-.47,h+bh,bt,.17,.329,sea,.154,9);
    post(bx-.47,h+bh+.306,bt,.172,.042,gold,.172,9);
    for(const i of [-1,1]){
      const p=[bx-.47+i*.212,h+bh+.694,bt];
      rod([bx-.47,h+bh+.05,bt],p,.023,cream,.027,6);
      rod(p,[p[0]+i*.05,p[1]+.171,bt],.059,i<0?ink:red,0,6);
    }
    rod([bx-.82,h+bh+.082,bt+.31],[bx-.053,h+bh+.082,bt+.31],.084,cream,.084,8);
    // Mail counter on the quay. A curved valance shelters warm light,
    // a sheaf of letters and parcels bound in crossing ribbons.
    const [x0,t0,w,l,H]=[4.14,-3.64,2.12,1.12,2.82];
    for(const i of [-1,1]){
      post(x0+i*(w/2-.09),h,t0,.086,H,red);
      box(x0+i*(w/2-.09),h+H-.29,t0+.42,.081,.089,1.24,gold);
    }
    box(x0,h+1.42,t0-.14,w,2.84,.22,wood);
    for(const i of [-1,0,1]){
      const u=x0+i*.665;
      box(u,h+1.68,t0,.58,1.49,.082,ink);
      box(u,h+1.68,t0+.057,.494,1.28,.035,i?0xff904d:cream,.98);
      box(u,h+1.81,t0+.11,.561,.044,.086,red);
      box(u,h+1.68,t0+.11,.049,1.41,.086,red);
    }
    glow(x0,h+1.66,t0+.32,2.01,amber,.36);
    box(x0,h+.433,t0+.39,w,.866,l,red);
    box(x0,h+.896,t0+.39,w+.18,.112,l+.1,wood);
    for(let j=0;j<7;j++){
      const a=x0+(j-3.5)*.36,b=a+.36,c=j%2?0x187883:0x193354;
      const p=(u,v)=>[u,h+H-.431*v+.166*v*v,t0-.31+v*1.49];
      for(const v of [0,.5])quad(p(a,v),p(b,v),p(b,v+.5),p(a,v+.5),c,.48);
      const hang=u=>[u,h+H-.551,t0+1.18];
      quad(p(a,1),p(b,1),hang(b),hang(a),c,.63);
      tri(hang(a),hang(b),[(a+b)/2,h+H-.667,t0+1.18],gold,.68);
    }
    for(let i=0;i<3;i++)box(x0+.29,h+1.002+i*.092,t0+.739,.553,.081,.373,i%2?red:cream,.47,i*.216);
    function parcel(x,y,t,r){
      box(x,y+.224*r,t,.69*r,.448*r,.53*r,0xca764c,.25);
      box(x,y+.224*r,t,.068*r,.466*r,.55*r,cream,.67);
      box(x,y+.224*r,t,.713*r,.47*r,.057*r,cream,.67);
      for(const i of [-1,1])line([[x,y+.45*r,t],[x+.151*i*r,y+.556*r,t],[x+.192*i*r,y+.481*r,t],[x,y+.45*r,t]],.019*r,red);
    }
    parcel(x0-.461,h+.953,t0+.527,.96);
    parcel(3.38,h,-1.58,1.27);
    parcel(3.45,h+.574,-1.55,.91);
    shadow(3.38,h+.042,-1.58,.86,.514,.73);
    for(const i of [-1,1])box(x0+.94*i,h+.444,t0+.95,.105,.824,.103,ink);
    box(x0,h+.164,t0+.95,w,.063,.071,gold,.59);
    flame(x0-.92,h+1.86,t0+1.15,.352,amber);
    rod([x0-.92,h+2.109,t0+1.15],[x0-.92,h+2.54,t0+1.15],.018,wood);
    const [x,t]=pins.post;
    post(x,h,t,.315,.831,ink,.23,8);
    box(x,h+1.178,t,.919,.863,.614,red);
    post(x,h+1.594,t,.741,.359,sea,0,4);
    box(x,h+1.344,t+.319,.58,.122,.061,ink);
    box(x,h+1.167,t+.444,.453,.321,.032,cream,.86);
    line([[x-.219,h+1.32,t+.467],[x,h+1.155,t+.467],[x+.219,h+1.32,t+.467]],.014,red,.64,4);
    rod([x,h+1.155,t+.46],[x,h+1.155,t+.49],.052,red,.05,8,.83);
    if(s.reply==='keep'){
      group('chair');
      box(-3,h+.333,-2,.611,.142,.61,wood);
      for(const i of [-1,1])for(const j of [-1,1])post(-3+i*.231,h,-2+j*.24,.046,j<0?1.294:.347,wood);
      box(-3,h+1.047,-2.239,.561,.239,.16,teal);group();
    }
    if(s.reply==='send')for(let j=0;j<20;j++){
      group('reply'+Math.floor(j/5));
      const u=j/20;
      box(3.84*cos(u*6),h+1+u*5,-1-6*u,.363,.222,.059,cream,.76,u*6);group();
    }
    if(d.registry){
      for(const i of [-1,1])post(3.26+i*.94,h-2,-6.84,.113,9.52,gold);
      box(3.26,h,-6.84,2.139,.216,1.81,red);
      box(3.26,h+3.16,-6.84,2.31,.17,1.97,sea);
      flame(3.26,h+2.49,-6.84,.55,mint);
    }
  }
  if(z==='lane'){
    for(const i of [-1,1]){
      for(let j=0;j<3;j++){
        const Y=h+2.948+j*2.39,X=i*(5.338+.315*j);
        box(X,Y,-1.89,2.27,.343,9.128,red);
        box(X-i*1.022,Y+.626,-1.89,.114,.081,9.24,gold);
        for(let l=0;l<6;l++){
          post(X-i*1.022,Y,-5.64+l*1.52,.045,.749,wood);
          if((j+l)%2)crowd(X-i*.67,Y+.21,-5.2+l*1.551,j+l);
          if(l%2===0)flame(X-i*.987,Y-.523,-5.6+l*1.542,.316,d.lights?amber:lilac);
        }
      }
    }
    strand(-4.4,h+5.23,-4.73,4.4,h+5.23,-4.73,.918,d.lights?amber:mint);
    box(.41,h+1.727,-4.46,3.717,3.55,.381,ink);
    for(let i=0;i<8;i++){
      const j=Passage.houses[i],x=.41+(j%5-2)*.699,y=h+1.875+(2-Math.floor(j/5))*.598;
      group('window'+Math.floor(j/5),true);box(x,y,-4.221,.688,.622,.221,d.lights?0xffbe5e:0x493661,d.lights?.95:.33);
      for(let r=0;r<Passage.demand[i];r++)box(x+(r-(Passage.demand[i]-1)*.5)*.11,y,-4.094,.045,.264,.05,d.lights?ink:gold,.82);
      if(d.lights)glow(x,y,-3.93,.77,amber,.56);group();
    }
    lamp(.41,h+1.775,-4.048,.237,d.lights?mint:pink);
    for(let j=0;j<9;j++){
      const x=-3.87+(j%3-1)*.33,y=h+1.242+(1-Math.floor(j/3))*.332;
      box(x,y,-.395,.306,.301,.214,d.cat||Passage.windows(s.boards.cat)[j]?gold:ink,.87);
    }
    for(const i of [-1,1])post(-3.87+i*.563,h,-.396,.065,1.933,red);
    if(d.cat)cat(-3.88,h+1.777,-.378,.925);
  }
  if((z==='loft'||inside)&&d.sight){
    // At the head of the stairs, outside the rear edge of the walking aisle.
    for(const i of [-1,1])post(2.42+i*.53,h,-3.82,.066,2.38,gold,.046,6);
    box(2.42,h+2.35,-3.82,1.31,.16,.17,wood);
    flame(2.42,h+1.79,-3.82,.38,mint);
    for(let i=0;i<3;i++)box(2.42,h+1-i*.22,-3.82,.67-.21*i,.081,.12,gold,.88);
  }
  if(z==='loft'||z==='court'){
    // Auditorium built along a horseshoe. The archive is inside the stepped volume.
    const bottom=z==='loft'?h-4.1:h-.25;
    for(let j=0;j<5;j++){
      const r=6.9+j*1.01,y=bottom+j*1.481;
      for(let i=-6;i<=6;i++){
        const angle=i*.214,x=sin(angle)*r,t=-cos(angle)*r-2;
        box(x,y-.438,t,r*.235,.83,1.731,red,.1,-angle);
        box(x,y+.016,t,r*.236,.088,1.848,wood,.22,-angle);
        if((i+j)%3===0)flame(x,y-.421,t+.79,.246,color);
        box(x,y+.36,t-.396,.779,.722,.21,j%2?teal:ink,.04,-angle);
        if(i%3===0&&j%2||Math.abs(i)===1&&j%2===0||Math.abs(i)===5&&j===0)
          crowd(x,y+.062,t,Math.abs(i+j));
      }
    }
    if(z==='loft'){
      box(-.21,h+.411,-4.28,2.86,.827,1.51,red);
      for(let i=0;i<16;i++){
        const x=-.21+(i%4-1.5)*.521,t=-4.28+(Math.floor(i/4)-1.5)*.416;
        const H=.245*(d.sight?s.boards.sight[i]:1+(i*7%3));
        group('skyline'+Math.floor(i/4));box(x,h+.824+H*.5,t,.33,H,.31,teal);
        post(x,h+.824+H,t,.271,.264,i%3?gold:coral,0,4,.83);group();
      }
      if(d.sight)for(let i=0;i<15;i++)box(2.16,h-.231*i,-5.71-.38*i,1.478,.209,.393,i%2?teal:wood,.52);
    }else{
      for(let i=-1;i<=1;i++){
        const x=i*.99;
        box(x,h+.713,-4.433,.93,1.44,.813,teal);
        group('case'+(i+1));
        for(let j=0;j<3;j++){
          box(x,h+.266+j*.44,-3.997,.87,.381,.111,wood);
          box(x,h+.266+j*.44,-3.929,.317,.108,.073,d.sort?mint:cream,.92);
        }
        group();flame(x,h+1.867,-4.433,.372,[mint,pink,gold][i+1]);
      }
    }
  }
  if(inside){
    box(0,base,0,30,1,32,ink);
    for(const i of [-1,1]){
      for(let j=0;j<10;j++){
        const x=i*(6.8+rand()*.41),t=-10+j*2.32;
        box(x,h+3.25,t,1.932,12,2.41,wood);
        for(let l=0;l<11;l++){
          const y=h-.717+l*.826;
          box(x-i,y,t,.23,.766,2.168,l%2?teal:0x6a4962);
          for(let k=-1;k<=1;k++)box(x-i*1.122,y,t+k*.681,.121,.218,.441,rand()>.777?mint:gold,.65);
        }
      }
      for(let j=0;j<6;j++){
        const x=i*(j*1.665+.824);
        box(x,h+2.32,-8.31,1.621,12,1.746,ink);
        for(let l=0;l<10;l++){
          const y=h-1.242+l*.872;
          box(x,y,-7.41,1.538,.796,.48,j%2?0x305b65:0x7d3b55);
          box(x,y,-7.128,.655,.285,.087,cream,.86);
          box(x,y-.16,-7.064,.447,.072,.118,wood);
          if(rand()>.74)glow(x,y,-6.97,1.17,color,.49);
        }
      }
    }
    box(0,h+7.13,0,16,.47,26,ink);
    for(let j=0;j<7;j++){
      const t=-6.66+j*2.38;
      box(0,h+6.584,t,16,.578,.578,wood);
      for(let i=-2;i<=2;i++){
        const x=i*2.21;
        box(x,h+6.127,t,1.641,.277,1.54,red);
        const y=h+3+rand()*2.49;
        rod([x,h+6,t],[x,y,t],.021,gold);
        if(Math.abs(i)===2||j===0||j===6)flame(x,y,t,.456,color);
        else box(x,y,t,.406,.334,.052,cream,.86,i);
      }
    }
    box(0,h+.458,-4.42,3.32,.933,.87,teal);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.771;
      post(x,h+.94,-4.48,.065,1.231,gold);
      group('hook'+i);box(x,h+1.799,-4.35,.483,.641,.118,d.registry?cream:0x92566a,.76);
      if(d.registry)for(let j=0;j<=i;j++)box(x+(j-i*.5)*.085,h+1.78,-4.279,.049,.309,.041,red);
      group();lamp(x,h+2.213,-4.48,.113);
    }
  }
  function clock(x,y,t,r,solid,awake){
    if(solid)rod([x,y,t-.7],[x,y,t-.099],r,ink,r,48);
    for(const [w,c] of [[1,wood],[.963,gold],[.872,mint]])ring(x,y,t,w*r,.04*r,c,.68,44);
    for(let i=0;i<60;i++){
      const A=tau*i/60,u=sin(A),v=cos(A),P=a=>[x+u*r*a,y+v*r*a,t+.128];
      rod(P(.869),P(i%5?.81:.712),i%5?.021:.073,i%5?gold:cream,.031,5,.9);
      if(i%5===0)lamp(...P(.942),.089,awake?mint:amber);
    }
    if(solid){
      for(const [A,b] of [[awake?0:-PI/30,.76],[awake?.004:-.026,.51]]){
        rod([x,y,t+.237],[x+sin(A)*r*b,y+cos(A)*r*b,t+.253],r*.034,gold,.04,7,.9);
      }
      lamp(x,y,t+.364,.264,cream);
    }
  }
  function gear(x,y,t,r){
    ring(x,y,t,r*.824,r*.126,gold,.32,16);
    for(let i=0;i<12;i++){
      const u=cos(tau*i/12),v=sin(tau*i/12);
      rod([x+u*r*.84,y+v*r*.84,t],[x+u*r*1.117,y+v*r*1.117,t],r*.112,amber,r*.102,5);
      if(i%2)rod([x,y,t],[x+u*r*.739,y+v*r*.739,t],.049,wood);
    }
    lamp(x,y,t+.05,r*.149);
  }
  if(z==='dial'){
    clock(.13,h+3.45,-9.43,4.677,true,d.film);
    for(const i of [-1,1]){
      gear(i*4.67,h+2.173,-7.111,1.9);
      gear(i*3.4,h+4.687,-7.39,1.071);
      gear(i*2.35,h+.448,-6.84,1.211);
    }
    box(.14,h+.42,-4.21,2.38,.864,.71,wood);
    for(const i of [-1,1]){
      gear(.14+i*.639,h+1.38,-4.19,.595);
      post(.14+i*.639,h+.746,-4.22,.076,.651,teal);
    }
    if(d.film)for(let i=0;i<7;i++){
      group('splice'+i);
      const x=.14+(i-3)*.258;
      box(x,h+1.06,-3.96,.254,.277,.05,ink,.88);
      box(x,h+1.06,-3.927,.226,.173,.016,i%2?mint:cream,.92);
      for(const d of [-1,1])for(const u of [-1,0,1])box(x+u*.077,h+1.06+d*.112,-3.926,.039,.022,.015,gold,.78);
      group();
    }
  }
  if(z==='terminus'){
    const r=Passage.pulse(s,host.keeper);
    const outcome=s.preview||s.ending;
    const awake=outcome==='ride';
    const morning=outcome==='stay';
    clock(0,h+3.42,-11.33,4.629,morning,awake);
    Scenes.gate(m,-8.351,2.127,h+2.84,awake?mint:outcome==='dawn'?cream:amber);
    // Ninth on the far line. Its wheels stand on the lower street at y=0.
    group('express',true);
    Scenes.carriage(m,-3.216,-7.12,true);
    group();
    for(const i of [-1,1]){
      box(-3.216+i*.58,.011,-10.51,.115,.088,10.18,gold);
      for(let j=0;j<28;j++){
        const Y=h-.051+j*.013;
        box(i*.68,Y,-5.7-j*.674,.104,.172,.695,awake?mint:s.preview==='dawn'?cream:gold,.8);
        if(awake)box(i*1.164,Y,-5.7-j*.674,.09,.171,.696,mint,1);
        box(i*.563,Y-.061,-5.7-j*.674,1.16,.124,.333,wood);
      }
    }
    if(awake){
      for(let j=0;j<19;j++){
        const A=tau*j/19;
        flame(3.49*cos(A),h+3.37+3.07*sin(A),-9.11,.227,mint);
      }
    }
    post(0,h,-4.28,.713,.88,wood,.52,8);
    post(0,h+.836,-4.28,.561,.157,gold);
    const delta=[0,-.441,.441][s.boards.point[0]];
    rod([0,h+.946,-4.28],[delta,h+1.712,-4.28],.059,gold);
    lamp(delta,h+1.717,-4.28,.188,awake?mint:morning?gold:coral);
    for(const i of [-1,1])flame(i*.962,h+1.735,-4.58,.338,morning?gold:i===1&&!r.answer?0x423e69:cream);
    const [X,T]=pins.seed;
    post(X,h,T,.354,.774,sea,.237,8);
    for(let j=0;j<6;j++){
      const u=cos(PI*j/3),v=sin(PI*j/3);
      ball(X+u*.36,h+1.377+v*.36,T,.339,.157,.13,r.known?mint:pink,.68,8,PI*j/3);
    }
    lamp(X,h+1.379,T+.162,.149,r.lives?cream:ink);
    for(let j=0;j<2;j++){
      const [x,t]=pins.wire;
      ring(x,h+1.3+j*.626,t,.584,.068,gold,.72);
      const hit=s.boards.seed[0]&&(j?r.back===7:r.there===4);
      lamp(x,h+1.32+j*.626,t,.103,hit?mint:amber);
      // The short and long conductor segments are visible even with sound off.
      const path=Passage.paths[j][s.boards.wire[j]];
      for(let i=0;i<path.length;i++){
        const w=path[i]==='С'?.088:.19;
        box(x+(i-(path.length-1)/2)*.247,h+1.13+j*.626,t+.12,w,.083,.061,hit?mint:gold,.96);
      }
    }
    post(pins.wire[0],h,pins.wire[1],.13,.778,teal);
  }
  if(s.names&&!inside&&z!=='terminus')for(const i of [-1,1]){
    for(let j=0;j<8;j++){
      const x=i*(5+j*.352),y=h+1.764+j*.642,t=-3.934-j;
      if(s.names==='seal'){
        box(x,y,t,.684,.496,.085,cream,.872);
        line([[x-.324,y+.22,t+.061],[x,y,t+.065],[x+.324,y+.215,t+.061]],.024,red);
        glow(x,y,t+.13,.93,mint,.53);
      }else{
        box(x,y,t,.693,1.48,.152,red);
        for(let l=0;l<=j%4;l++)box(x,y+.371-l*.219,t+.09,.421-.14*(l%2),.09,.046,gold,.91);
        flame(x,y-.996,t,.199,amber);
      }
    }
  }
  if(z!=='lane'&&d.cat)cat(3.392,0,6.53,1.18);
  if(!inside){
    group('drift');
    for(let i=0;i<16;i++){
      const x=rand()*25-12.5,t=rand()*9-16,y=h+rand()*12+.263;
      // The emissive envelope travels with the flame, including in drift.
      const r=.108+rand()*.16;
      if((z==='dial'||z==='terminus')&&Math.abs(x)<5.4&&y<h+8.54)continue;
      post(x,y,t,r*.55,1.4*r,i%3?amber:pink,r*.84,6,.99);
      post(x,y-.07*r,t,r*.52,.24*r,cream,r*.61,6,1);
      tri([x-r*.22,y,t],[x+r*.22,y,t],[x+r*.48,y-r*.93,t],red,.92);
    }
    group();
  }
  group('motes');
  for(let i=0;i<59;i++){
    const x=rand()*12-6,y=h+rand()*5.28,t=rand()*13-9,r=rand()*.012+.007;
    tri([x-r,y,t],[x+r,y,t],[x,y+r*2,t],i%2?mint:cream,.98);
    if(i%3===0)tri([x,y+r*2,t],[x+2.4*r,y+r*4,t],[x+r,y,t],amber,.95);
  }
  group();
  return {world:4,sky,haze:inside?0x352448:0x534379,fog:inside?.033:.019};
}
Scenes.lanterns=lanterns;
})();
