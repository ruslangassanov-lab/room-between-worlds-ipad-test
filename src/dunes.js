(() => {
'use strict';
const {cos,sin,PI}=Math,{tau}=Mesh;
function dunes(a){
  const {s,z,h,m,rand,lamp,ring,crowd,pins,on,rope,gold,cream,coral,teal,ink,mint,wood}=a;
  const {box,ball,line,post,rod,quad,tri,shadow,glow,group}=m;
  const d=s.done,high=z==='roof'||z==='span',open=z==='flats'||z==='fold';
  const base=h-(high?6.6:z==='flats'?1.1:2.9);
  const chalk=0xffdb9c,blue=0x16466d,clay=0xd97542,sand=0xffad5b;
  ball(0,0,0,63,63,63,0x218aca,3,24);
  const sun=z==='flats'?-6.5:6.4;
  ball(sun,9.3,-32,3.8,3.8,3.8,0xfff7c7,2,22);
  const halo=(i,r)=>[sun+r*cos(tau*i/48),9.3+r*sin(tau*i/48),-31];
  for(let i=0;i<48;i++)quad(halo(i,4.31),halo(i,4.39),halo(i+1,4.39),halo(i+1,4.31),cream,2);
  glow(sun,9.3,-27.9,11,0xffad48,.43);
  // Faceted wave field with a steeper slip face and a lit crest.
  box(0,base-1.33,0,91,1.66,91,sand,.34);
  for(let j=0;j<20;j++){
    const angle=j<9?0:j<14?PI*.5:j<17?PI:PI*1.5;
    const dist=j<9?9+j*4:j>=14&&j<17?24+(j-14)*5:11+j%5*5;
    const y=base+.23+rand()*1.7+(dist-6)*.139;
    const point=(x,r,A)=>[cos(angle)*x-sin(angle)*r,A,-cos(angle)*r-sin(angle)*x];
    function ridge(i){
      const x=-42+84*i/steps,f=.19*x+j*.84;
      const r=dist+sin(f)*1.13;
      const height=y+sin(f)*1.76+cos(x*.52+j)*.5;
      return [point(x,r-3.85,base-.68),point(x,r,height),point(x,r+.34,height-.047),point(x,r+5.33,base-.68)];
    }
    const steps=j<5?42:15;
    let b=ridge(0);
    for(let i=1;i<=steps;i++){
      const c=ridge(i);
      for(let f=0;f<3;f++)quad(b[f],c[f],c[f+1],b[f+1],[j%2?0xfda453:0xf58948,0xffef99,0xc35333][f],.13);
      b=c;
    }
  }
  for(let j=0;j<14;j++){
    const x=rand()*65-32,y=7+rand()*12,t=rand()*-18-19;
    ball(x,y,t,3+rand()*6,.051+rand()*.21,.65,0xffefce,2,6,.074);
  }
  // Wind-cut shelves. The cap projects past its neck, casting a dark return.
  if(open){
    const strata=[[0,1.3],[0.36,1.04],[0.42,0.84],[0.65,0.71],[0.67,0.76],[0.71,0.76],[0.72,0.63],[0.95,0.58],[0.96,0.66],[1,0.64]];
    const stone=[0xb34a3b,0xf7964c,0xcf5735,0x762c36,0xd66a46,0xffbb60,0xb64c34,0x842637,0xe68c47];
    for(const [x,t,H,r] of [[-10.6,-16,12.95,3.8],[-7.55,-16.3,9.23,2.36],[8.8,-18,6.35,2.8],[13.9,-18,11.56,3.62],[16,-17,7,3.6]]){
      const section=(i,[u,v])=>{
        const a=tau*i/9,R=r*v*(1+.083*sin(3*a+x));
        return [x+cos(a)*R+.34*u,base-.6+H*u,t+.69*sin(a)*R];
      };
      for(let i=0;i<9;i++){
        for(let j=1;j<strata.length;j++){
          const p=strata[j-1],q=strata[j];
          quad(section(i,p),section(i,q),section(i+1,q),section(i+1,p),stone[j-1]);
        }
        tri(section(i,strata[9]),[x,base-.6+H,t],section(i+1,strata[9]),chalk);
      }
    }
  }
  for(let i=0;i<38;i++){
    const x=cos(2.4*i)*(27+rand()*10),t=sin(2.4*i)*(28+rand()*9),y=base+6+rand()*9;
    if(Math.abs(x)<(open?21:10)&&t<0)continue;
    post(x,base-1,t,3,y-base+1,0xc84a39,1.12,6);
    post(x,y,t,1.54,.48,sand,1.12,6);
  }
  // Wind pushes tongues of sand across the boards. Fade the corrugation
  // to a point at both ends of each crest and bury the skirt in the deck.
  function drift(side,t,w,l){
    const p=(j,k)=>{
      const u=j/10,v=k/24,a=sin(PI*u),b=sin(PI*v);
      const x=5.43-w*u*(.49+.58*b+.085*sin(9*v+side));
      return [side*x,h-.013+a*b*(.197+.032*(k%2))+.038*b*(1-u),
        t+l*(2*v-1)+.31*sin(5*u+2*v+side)+.18*u+.043*(k%2)];
    };
    for(let j=0;j<10;j++)for(let k=0;k<24;k++){
      const c=k%2?0xffcb78:0xfbb664;
      quad(p(j,k),p(j+1,k),p(j+1,k+1),p(j,k+1),c,.45,[.08*side,.99,k%2?.13:-.13]);
    }
  }
  // Slipped earthenware with a turned lip, open throat, lugs and tied cord.
  function jar(x,t,r,glaze){
    const profile=[[0.23,0],[0.26,0.09],[0.43,0.44],[0.425,0.61],[0.39,0.7],[0.215,0.86],[0.21,0.95],[0.27,0.98],[0.27,1.06],[0.2,1.06],[0.19,0.97]],y=h+.008;
    const bands=[0x88323a,0xc54c32,glaze,cream,0xe46639,glaze,wood,glaze,chalk,0x752c31];
    const v=(u,a,b)=>[x+u*r,y+a*r,t+b*r];
    const point=(i,[R,Y])=>v(R*cos(tau*i/12),Y,R*sin(tau*i/12));
    shadow(x,y+.051,t,.69*r,.53*r,.78);
    if(open||z==='kiln')shadow(x+.053*r,y+.255,t,.67*r,.48*r,.66);
    for(let i=0;i<12;i++){
      for(let j=1;j<profile.length;j++){
        const a=profile[j-1],b=profile[j];
        quad(point(i,a),point(i,b),point(i+1,b),point(i+1,a),bands[j-1]);
      }
      tri(point(i,profile[10]),v(.04,1.085,0),point(i+1,profile[10]),i%3?sand:chalk);
      const a=point(i,[.431,.46]),b=point(i+1,[.431,.46]);
      tri(a,b,v(.431*cos((i+.5)*tau/12),.59,.431*sin((i+.5)*tau/12)),gold,.32);
    }
    for(const i of [-1,1])line([v(i*.192,.918,0),v(i*.396,.949,0),v(i*.478,.85,0),v(i*.351,.65,0)],.046*r,glaze,.08,6);
    post(...v(0,.886,0),.23*r,.045*r,chalk,.23*r,12);
    ball(...v(.057,.89,.24),.081*r,.064*r,.063*r,chalk,0,6);
    for(const i of [-1,1]){
      const end=v(.06+.13*i,.61+i*.035,.447);
      line([v(.057,.89,.242),v(.06+i*.088,.71,.39),end],.019*r,cream);
      rod(end,v(.06+.15*i,.487+i*.035,.46),.033*r,coral,.062*r,6);
    }
  }
  function shade(x,t,w,l){
    group('sheer');
    const p=(u,v)=>[x+w*u+.54*v,h+.044,t-l*v];
    quad(p(0,0),p(1,0),p(1,1),p(0,1),0x381e41,.39,[0,1,0]);
    group();
    shadow(x+w*.5+.28,h+.049,t-l*.5,w*.88,l*.85,.31);
  }
  function chimes(x,y,t){
    rod([x-.23,y,t],[x+1.01,y,t],.044,wood);
    const notes=[0.64,0.86,1.07,1.23,0.91];
    notes.forEach((v,j)=>{
      const X=x+.19*j,Y=y-.34-v;
      rod([X,y,t],[X,y-.35,t],.013,wood,.013,4);
      post(X,Y,t,.054,v,j%2?gold:chalk,.054,7);
      post(X,Y-.07,t,.093,.119,teal,.056,7);
      post(X,Y-.083,t,.092,.026,gold,.092,7);
      for(const k of [.13,.26])box(X,Y+k,t+.054,.038,.045,.009,ink);
      if(d.relay)glow(X,Y-.087,t+.08,.32,s.wind==='fair'?gold:mint,.66);
    });
  }
  function crystal(x,y,t,r){
    const u=x+r*.35,v=t-r*.14;
    const c=[[x-r*.36,y,t],[x,y,t+r*.33],[x+r*.27,y,t],[x,y,t-r*.35]];
    const p=c.map(([X,Y,T])=>[X+.22*r,Y+r*.75,T]),tip=[u,y+1.19*r,v];
    for(let j=0;j<4;j++){
      const i=(j+1)%4;
      quad(c[j],c[i],p[i],p[j],[0x3acbcf,0x1674a0,0x11608a,0x52deda][j],.48);
      tri(p[j],p[i],tip,[0xfffee4,0x9cfcee,0x2baad3,0xfdedab][j],.65);
    }
    glow(...tip,r*.22,mint,.39);
  }
  for(let i=0;i<86;i++){
    const x=rand()*39-19,t=rand()*38-24;
    if(Math.abs(x)<5.5&&t>(z==='span'?-24:-6)&&t<20)continue;
    crystal(x,base-.63,t,1.19+rand()*2.36);
  }
  if(z==='roof'){
    for(let i=0;i<8;i++)house(-13.08+3.88*i,23.14,3.54,base+6+rand()*6.41,i+1,true);
    for(const i of [-1,1]){
      horn(i*2.35,3.02,18.43,.973,teal);
      for(let j=0;j<4;j++)house(i*4.953,10.36+j*3,2.788,base+5.33+rand()*2.831,j,false);
    }
  }
  function awning(x,y,t,w,deep,c){
    for(let j=0;j<9;j++){
      const X=x-w/2+w*j/9,u=X+w/9,C=j%2?c:cream;
      quad([X,y+.78,t],[u,y+.78,t],[u,y+.18,t+deep*.58],[X,y+.18,t+deep*.58],C,.26,[0,.78,.62]);
      quad([X,y+.18,t+deep*.58],[u,y+.18,t+deep*.58],[u,y,t+deep],[X,y,t+deep],C,.29,[0,.96,.28]);
      tri([X,y,t+deep],[u,y,t+deep],[(X+u)*.5,y-.264,t+deep+.051],C,.47);
    }
    rod([x-w/2,y,t+deep],[x+w/2,y,t+deep],.039,wood);
  }
  function house(x,t,w,Y,j,detail=false){
    const front=t+w*.448,c=[0xf2bb6f,0xe68c4e,0xffdca3,0xcd5942,0xffbe7b][j%5];
    const trim=[teal,coral,blue][j%3];
    box(x,(Y+base-1)/2,t,w,Y-base+1,w*.89,c);
    box(x,Y-.24,t,w+.26,.218,w*.89+.24,trim);
    box(x,Y-.075,t,w+.37,.158,w*.89+.37,chalk);
    if(j%3===0){
      post(x,Y,t,w*.343,.334,clay,w*.32,9);
      ball(x,Y+.221,t,w*.344,w*.303,w*.344,trim,.04,12);
      post(x,Y+w*.306,t,.061,.67,gold,.021,7);
      ball(x,Y+w*.31+.57,t,.136,.136,.136,gold,.26,6);
    }else{
      for(let i=0;i<5;i++)box(x+(i-2)*w*.22,Y+.142,front-.058,.33,.31,.294,c);
      const X=x+w*.23;
      box(X,Y+.56,t,.82,1.13,.77,c);box(X,Y+1.129,t,.972,.134,.95,trim);
      for(let i=0;i<3;i++)box(X+(i-1)*.198,Y+.747,t+.39,.105,.48,.052,wood);
    }
    for(let l=0;l<(detail?3:1)&&Y-base-l*1.86>.38;l++){
      const y=Y-1.231-l*1.86;
      for(const i of [-1,0,1]){
        const X=x+w*.282*i;
        box(X,y,front,.526,.862,.111,blue,.12);
        box(x-Math.sign(x)*w/2,y,t+i*w*.244,.071,.823,.447,blue,.21);
        if(detail){
          rod([X,y+.416,front-.06],[X,y+.416,front+.075],.27,blue,.27,9,.15);
          box(X,y-.48,front+.062,.73,.11,.343,clay);
          for(const sign of [-1,1])box(X+sign*.347,y,front+.118,.148,.775,.046,trim,.11,sign*.46);
          box(X,y+.021,front+.071,.036,.86,.06,gold);
        }
      }
      if(detail&&l===0){
        awning(x,y+.21,front,w*.854,.78,trim);
        box(x,y-.898,front+.309,w*.92,.174,.941,c);
        if(j%2)crowd(x+.19,y-.816,front+.583,j);
      }
    }
  }
  for(let j=0;j<11;j++){
    const x=(j-5)*3.53;
    if(open&&Math.abs(x)<8)continue;
    house(x,-22+rand()*3,3.46,base+3+rand()*7.32,j);
    if(!open&&Math.abs(x)>2.44)house(x,-12-rand()*3,3.21,base+4.9+rand()*7.71,j+2,true);
  }
  for(const i of [-1,1]){
    for(let j=0;j<7;j++){
      const x=i*((open?13.5:8.45)+rand()*2),t=-11+j*4.18;
      if(open&&j%3===0)continue;
      house(x,t,3.56,base+2.7+rand()*(open?6:9.1),j+(i+1),!open&&j<5);
    }
    if(!open){
      house(6.99*i,-6.99,3.49,h+(z==='roof'&&i<0?-1.28:3.74+i*.916),i+3,true);
      rope([i*5.44,h+3+i,-5.22],[i*5.6,5.6,6.41],1.08,true);
    }
  }
  // One side of the shell has a thin translucent glass rim around its dark throat.
  function horn(x,y,t,r,c){
    post(x,y,t,.384*r,1.2*r,wood,.243*r);
    rod([x,y+.94*r,t],[x,y+1.65*r,t],.159*r,gold,.19*r);
    const q=(v,d=0)=>[x,y+(1.59+.193*v)*r,t+v*r+d];
    rod(q(-.46),q(.17),.173*r,c,.42*r,12);
    rod(q(.17),q(.56),.42*r,gold,.818*r,16);
    rod(q(.56),q(.58),.733*r,ink,.733*r,16,.22);
    rod(q(.58),q(.61),.38*r,c,.38*r,14,.62);
    lamp(...q(.68),.14*r,mint);
    for(let j=0;j<3;j++)ring(x,y+1.72*r,t+(.67+j*.17)*r,r*(.28+.176*j),.015*r,j===1?cream:mint,.8,14);
  }
  function whale(x,y,t,k){
    const p=(u,v,w)=>[x+u*k,y+v*k,t+w*k];
    ball(...p(.2,.07,0),1.6*k,.668*k,.721*k,0x297797,.22,10,.11);
    ball(...p(.26,-.168,0),1.382*k,.49*k,.674*k,cream,.21,10,.12);
    const part=Actors.rig(m,'whale',k>1?'drift':'');
    rod(p(-2.01,.57,0),p(-.52,0,0),.083*k,teal,.59*k,7);
    for(const i of [-1,1]){
      part('tail',p(-1.94,.56,0));
      tri(p(-1.86,.51,0),p(-2.61,1.08,i*.811),p(-1.94,1.13,i*.426),i<0?gold:coral,.47);
      part('fin',p(0,0,i*.58));
      tri(p(-.53,0,i*.53),p(.451,0,i*.637),p(-.77,-.661,i*1.14),teal,.32);
      part();
      ball(...p(1.09,.086,i*.584),.093*k,.102*k,.059*k,ink,.2,7);
      ball(...p(1.108,.113,i*.623),.028*k,.029*k,.022*k,cream,.96,6);
    }
    for(let i=0;i<5;i++)tri(p(-.61+i*.25,.71,.09),p(-.29+i*.25,.71,0),p(-.53+i*.25,1.09+i*.07,-.04),i%2?coral:cream,.72);
    for(let i=0;i<4;i++)line([p(.749+i*.121,-.25,.592-i*.034),p(.72+i*.126,-.47,.473-i*.027)],.014*k,wood);
  }
  function dhow(x,y,t,r){
    const q=(u,v,w)=>[x+u*r,y+v*r,t+w*r];
    for(const i of [-1,1]){
      tri(q(-2,1.089,0),q(0,0,0),q(1.8,.72,i*.576),chalk,.52);
      tri(q(1.8,.72,i*.576),q(0,0,0),q(2.67,1.493,0),coral,.6);
      tri(q(-2,1.089,0),q(1.8,.72,i*.576),q(2.67,1.493,0),wood,.62);
    }
    rod(q(.1,.617,0),q(.1,5.26,0),r*.045,wood);
    for(const [w,H,W,c] of [[.14,4.963,-2,cream],[.16,4.321,1.728,coral]]){
      const A=q(.12,H,0),B=q(.09,1.23,w),C=q(W,1.475,0),D=q(.62*W,2.38,.467);
      tri(A,B,D,c,.41);tri(A,D,C,c===cream?chalk:0xff7443,.25);tri(B,C,D,c,.73);
      line([A,C,B],.018*r,gold,.52);
      if(r>1&&W<0){
        // Eight-pointed wind rose sewn onto the broad facet of the sail.
        const stitch=(a,k)=>{
          const b=.46+cos(a)*k*1.25,u=.227+sin(a)*k*.81-.31*(b-.46);
          const p=Mesh.plus(Mesh.mul(A,u),Mesh.plus(Mesh.mul(D,b),Mesh.mul(B,1-u-b)));
          p[2]+=.018;
          return p;
        };
        for(let i=0;i<8;i++){
          const a=i*PI/4;
          tri(stitch(a,0),stitch(a-.34,.093),stitch(a,i%2?.159:.251),teal,.35);
          tri(stitch(a,0),stitch(a,i%2?.159:.251),stitch(a+.34,.093),blue,.32);
        }
        rod(q(.1,5.08,0),q(2.64,1.491,0),r*.014,wood,.014*r,4);
      }
    }
    tri(q(.1,5.26,0),q(.1,4.89,0),q(-.841,4.96,.14),teal,.4);
  }
  function palms(x,y,t,H){
    rod([x,y,t],[x+.49,y+H,t],.253,wood,.111,8);
    for(let j=0;j<10;j++){
      const u=cos(tau*j/10),v=sin(tau*j/10),k=.71+rand()*.41;
      const a=[x+.49,y+H,t],b=[x+.49+u*2.41*k,y+H-.48+sin(j*3),t+v*2.41*k];
      for(const i of [-1,1]){
        const mid=[x+.49+u*k+v*i*.375,y+H+.74,t+v*k-u*i*.375];
        tri(a,mid,b,i>0?0x27836c:0x50ac70,.25);
      }
    }
    for(const i of [-1,1])ball(x+.49+i*.14,y+H-.18,t+.1,.146,.191,.144,gold,0,7);
  }
  for(const i of [-1,1]){
    for(let j=0;j<3;j++){
      const X=i*(5.6+rand()*1.25),t=j*5.7-5.67;
      if(j===0||z==='souk'||z==='fold')palms(X,base-.5,t,h-base+3+rand()*1.32);
      for(let f=0;f<3;f++)crystal(X+rand()*i,h-.62,t+f*.23,.66+rand()*1.48);
    }
    if(z!=='flats'){
      const u=i*4.29;
      rope([u,4.312,8.48],[u,h+3.99,.23],.84,true);
      for(const t of [8.48,.23])post(u,floorOf(t),t,.064,4.425,wood,.046,6);
    }
    for(let j=0;j<4;j++){
      const x=i*(3.74+rand()),t=6.1+rand()*2.2;
      if(j%2)crowd(x,0,t,j);
      else post(x,0,t,.351,.49,teal,.257,8);
    }
  }
  function floorOf(t){return on(0,0,t)[1];}
  if(open){
    const sandBanks=[[-1,-1.77,3.45,1.88],[1,-1.26,3.35,1.67]];
    dhow(-3.02,h-.46,-9.6,1.53);
    for(let i=0;i<5;i++)dhow(-13+i*6.86,base+1.6+rand()*2,-16.3-rand()*6,.58+rand()*.46);
    if(z==='fold'){
      // The lateen canopy catches the same gust as the ship. Three load points
      // and sagging seams leave a clear view of the chart and Silk.
      const [A,B,C]=[[2.14,3.63,-3.65],[5.16,5.93,-3.93],[5.03,3.28,-0.38]].map(([x,y,t])=>[x,y+h,t]);
      for(const [x,y,t] of [A,B,C]){
        post(x,h,t,.068,y-h+.21,wood,.053,7);
        post(x,y+.06,t,.092,.132,gold);
        post(x,h+.16,t,.125,.23,teal);
      }
      const seam=(u,v)=>{
        const p=Mesh.mix(Mesh.mix(A,C,u),B,v);
        p[1]-=.47*sin(PI*v)+.21*sin(PI*u)*(1-v);
        return p;
      };
      for(let i=0;i<10;i++){
        const u=i/10,v=(i+1)/10,c=i===0||i===9?coral:i===1||i===8?chalk:i%2?teal:blue;
        for(let j=0;j<4;j++)quad(seam(u,j/5),seam(v,j/5),seam(v,(j+1)/5),seam(u,(j+1)/5),c,.27);
        tri(seam(u,.8),seam(v,.8),B,c,.28);
        const mid=seam((u+v)/2,0);
        tri(seam(u,0),seam(v,0),[mid[0],mid[1]-.183,mid[2]+.035],gold,.4);
      }
      chimes(A[0]+.21,A[1],A[2]);
      shade(2.04,-.23,2.95,4.2);
      for(const [x,t,k] of [[-3.61,-1.81,1.35],[3.48,-0.58,1.24],[4.38,-0.88,0.78]])jar(x,t,k,x<0?teal:blue);
      for(const args of sandBanks)drift(...args);
      for(let i=0;i<6;i++)box(3.39+(i%3)*.65,h+.281+Math.floor(i/3)*.57,-4.72,.603,.55,.633,i%2?teal:coral,.18,i*.14);
      crowd(3.54,h,-3.3,1);
    }else{
      for(const [i,t,w,l] of sandBanks)drift(i,t,w+.97,l);
      jar(3.47,-1.69,1.12,blue);
      for(let i=0;i<9;i++){
        const X=2.28+.58*i;
        rod([X,h-.73,-8.1],[X-.27,h+1.21+2.01*sin(i*.344),-7.33],.144,chalk,.102,7);
        rod([X-.27,h+1.21+2.01*sin(i*.344),-7.33],[X-.66,h+1.51+2.15*sin(i*.344),-8.99],.103,chalk,.046,6);
      }
      post(0,h,-4.55,1.35,.683,teal,1.146,8);
      for(let i=-1;i<=1;i++){
        const x=i*.789;
        post(x,h+.68,-4.55,.411,.531,clay,.311,8);
        group('well'+(i+1),true);crystal(x,h+1.13,-4.55,d.survey?1.8+.51*i:.59);
        if(d.survey)ring(x,h+2.163+.15*i,-4.17,.493,.033,mint,1);group();
      }
      if(d.survey)for(let j=0;j<19;j++)box(-1.72-.195*j,h+j*.197,-5.58-j*.421,1.61,.192,.44,j%2?mint:teal,.64);
    }
  }
  if(z==='souk'){
    for(const i of [-1,1]){
      const x=i*3.97;
      awning(x,h+2.911,-3.421,3.55,4.137,i===1?teal:coral);
      for(const j of [-1,1])post(x+j*1.66,h,.72,.061,3.13,wood);
      shade(x-1.89,.8,3.22,4.18);
      box(x,h+.518,-2.36,3.281,1.034,.69,clay);
      box(x,h+1.015,-2.36,3.39,.104,.77,wood);
      box(x,h+.756,-1.99,3.19,.33,.06,i<0?coral:teal);
      jar(i*3.54,-1.51,i<0?1.14:.96,i<0?teal:blue);
      chimes(x-.57,h+2.911,.716);
      crowd(x-i,h,-3.22,i+2);
      for(let j=0;j<20;j++)ball(x+rand()*2.74-1.37,h+1.123+rand()*.051,-2.26+rand()*.29,.134,.14,.133,[gold,coral,0x73932a][j%3],.14,6);
    }
    rope([-5.3,h+4.22,-3.41],[5.41,h+4.44,-3.61],1.29,true);
    post(.1,h,-4.11,.661,1.31,blue,.36,9);
    post(.1,h+1.31,-4.11,.55,.14,gold);
    if(!d.kite)whale(.1,h+2.15,-4.11,.838);
    else lamp(.1,h+1.641,-4.11,.242);
    const [X,Y,T]=on(pins.case[0],0,pins.case[1]);
    post(X,Y,T,.46,.95,wood);
    post(X,Y+.951,T,.527,.29,d.case?cream:coral,.511,12);
    for(let j=-1;j<2;j++)ball(X+.213*j,Y+1.299,T,.086,.084,.085,d.case?coral:cream,.41,7);
    if(s.wind==='rest'){
      awning(0,h+3.3,-1.76,7.53,3.7,blue);
      shade(-2.01,.98,3.49,2.73);
    }
  }
  if(z==='roof'){
    for(let i=-2;i<=2;i++){
      const x=i*.729,H=3.564-Math.abs(i)*.611;
      post(x,h,-4.59,.281,H,i%2?teal:blue,.261,12);
      for(const j of [.22,.79,H-.213])post(x,h+j,-4.59,.314,.144,gold);
      post(x,h+H,-4.59,.27,.754,clay,.57,12);
      post(x,h+H+.73,-4.59,.581,.081,gold);
      lamp(x,h+H+.89,-4.59,.173,d.relay?mint:cream);
      for(let j=0;j<3;j++)box(x,h+1.14+j*.246,-4.329,.219,.087,.074,d.relay?mint:gold,.87);
    }
    for(const i of [-1,1])horn(2.53*i,h,-4.6,.89,coral);
    if(d.relay){
      group('canopy',true);awning(0,h+4.32,-5.7,9.21,6.11,coral);group();
      shade(-4.83,.41,8.85,5.83);
      chimes(-.42,h+4.32,.41);
    }
  }
  if(z==='kiln'){
    jar(-3.74,-.82,1.47,teal);
    jar(-3.31,-1.91,.76,blue);
    drift(-1,-1.97,3.04,1.78);
    for(let i=-1;i<=1;i+=2){
      post(i*3.4,h-.86,-7,1.543,7.36+i,clay,.813,9);
      for(let j=0;j<4;j++)post(i*3.4,h+.69+j*1.41,-7,1.476-j*.139,.212,teal);
      post(i*3.4,h+6.46+i,-7,.909,.314,gold);
    }
    box(0,h-.84,-8,6.02,2.1,4.71,0xff603a,.99);
    for(let i=0;i<5;i++){
      const r=2.2+i*.33;
      line(Array.from({length:21},(_,j)=>[cos(PI*j/20)*r,h+1.01+sin(PI*j/20)*r,-6.82-i*.32]),.211,i%2?wood:0xff8234,i%2?.1:.9,6);
    }
    post(-.34,h,-4.42,1.115,1.07,blue,.86,8);
    post(-.34,h+1.064,-4.42,1.153,.13,gold);
    for(let i=0;i<5;i++)box(-1.06+i*.36,h+1.28,-4.42,.321,.16,.683,d.press?mint:0xff7840,.95);
    if(d.press){group('casting',true);Scenes.gate(m,-5.66,1.79,h+2.35,mint);group();}
    else ball(-.34,h+2.53,-6.96,1.37,1.37,1.37,0xffee8e,1,16);
    glow(-.34,h+2.523,-5.57,4.69,0xff5926,.77);
  }
  if(z==='span'){
    for(let j=0;j<30;j++){
      const t=-5.76-j*.536,y=h+sin(PI*j/29)*1.21;
      if(j>4&&!d.cross&&j<14)continue;
      if(j>=5&&j<14)group('span'+Math.floor((j-5)/3),true);
      box(0,y,t,2.61,.229,.513,j%3?teal:0x42c8d4,.52);
      for(const i of [-1,1]){
        if(j%2===0)post(1.19*i,y,t,.074,.803,gold);
        if(j%2===0)lamp(i*1.19,y+.832,t,s.wind?.118:.061,
          s.wind==='fair'?gold:s.wind==='rest'?mint:j%4?mint:cream);
      }
      group();
    }
    for(const i of [-1,1]){
      post(i*2.08,h-6,-6,.226,12,wood,.127);
      rope([i*2.08,h+6,-6],[i*1.57,h+3,-20],2.42,true);
    }
    Scenes.gate(m,-12,1.86,h+3.32,s.wind==='fair'?gold:s.wind?mint:cream);
    post(pins.cross[0],h,-4.5,.452,1.039,blue,.303);
    lamp(pins.cross[0],h+1.359,-4.5,.336,d.cross?mint:gold);
    for(let i=0;i<5;i++)crowd(d.cross?(i%2?.69:-.71):(i-2)*1.37,d.cross?on(0,0,-18-i)[1]:h,d.cross?-18-i:-5.11,i);
  }
  for(const k of ['west','east','horn'])if(pins[k]){
    const [x,t]=pins[k];
    if(k==='horn')group('mouth',true);
    const heard=s.read.includes(k);
    horn(...on(x,0,t),1.134,k==='horn'?coral:heard?mint:teal);
    if(heard)glow(x,on(x,1.95,t)[1],t+.82,2.24,mint,.72);
    group();
  }
  if(!['span','flats'].includes(z)){
    box(0,h-.225,-7.3,14,.413,3.54,wood);
    group('walkby');for(let i=0;i<6;i++)crowd(-4.81+i*1.833,h,-6.48-rand(),i);group();
  }
  group('drift');
  if(d.kite)whale(-2.87,h+5.967,-9.41,1.71);
  for(let i=0;i<13;i++){
    const x=rand()*32-16,y=h+3.77+rand()*6.41,t=-10-rand()*10;
    for(const j of [-1,1])tri([x,y,t],[x+.48*j,y+.257,t],[x+.232*j,y+.231,t+.195],ink,.6);
  }
  group('motes');
  for(let i=0;i<84;i++){
    const x=rand()*12-6,y=h+rand()*4,t=rand()*11-8;
    const r=.009+rand()*.024;tri([x-r,y,t],[x+r,y,t],[x,y+r*2,t],cream,1);
  }
  group();
  return {world:3,sky:0x3899d1,haze:0xffce97,fog:.018};
}
Scenes.dunes=dunes;
})();
