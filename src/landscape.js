// Connected scenery, generated once per story revision. No texture fetches.
// Ground, trees, gates and actors are constructed in metres, +Y up, -Z north.
globalThis.Landscape=(()=>{
  'use strict';
  const T=Tracks,{min,max,sin,cos,hypot,PI,abs}=Math;
  const {tau,mix,plus}=Mesh;
  const ink=0x211d37,pine=0x125467,jade=0x228575,fern=0x54be83,mint=0x80ffe6,foam=0xbaffec,
    amber=0xffaa42,cream=0xffe6a3,coral=0xf15f58,berry=0xb12f43,oak=0x763c39,brass=0xc98741,
    snow=0xeffbff,ice=0x9de8ff,violet=0xba91ff,blue=0x395695;
  const tint=(c,k)=>((min(255,(c>>16)*k)|0)<<16)+((min(255,((c>>8)&255)*k)|0)<<8)+(min(255,(c&255)*k)|0);
  const pairs=[-1,1];
  function builder(s){
    const id=T.kind(s),jungle=id==='jungle',winter=id==='snow',cave=id==='cave',grid=T.surface(s);
    const m=Mesh.workshop(),{group,box,ball,line,post,rod,tri,quad,glow,shadow}=m;
    const random=Mesh.random(jungle?2748:winter?763:1281),r=(a,b)=>a+(b-a)*random();
    const h=grid.height,at=(x,z,y=0)=>[x,h(x,z)+y,z];
    const site=(key,y=0)=>{const [,x,z]=T.marks[id][key];return at(x,z,y);};
    const edge=(x,z)=>T.section(id,x,z,T.boat(s)).edge;
    const chunks={};
    function add(data,dx=0,dy=0,dz=0){
      for(const [name,a] of Object.entries(data)){
        if(dx||dy||dz)for(let i=0;i<a.length;i+=10){a[i]+=dx;a[i+1]+=dy;a[i+2]+=dz;}
        (chunks[name]||=[]).push(a);
      }
    }
    function finish(){
      add(m.finish());
      const data={};
      for(const [name,arrays] of Object.entries(chunks)){
        if(arrays.length===1){data[name]=arrays[0];continue;}
        const a=new Float32Array(arrays.reduce((n,b)=>n+b.length,0));
        let j=0;
        for(const b of arrays){a.set(b,j);j+=b.length;}
        data[name]=a;
      }
      return {world:jungle?2:winter?1:5,haze:jungle?0x487e86:winter?0x86a8cc:0x171632,
        sky:jungle?0x0c2747:winter?0x172753:0x0c0b21,fog:jungle?.019:winter?.014:.036,data};
    }
    // Closed section loft. Each row gives height, radius X, radius Z, axis offset and twist.
    function loft(x,y,z,rows,colors,n=7,e=.1,flutes=0){
      let prev;
      for(let j=0;j<rows.length;j++){
        const [dy,w,d=w,dx=0,dz=0,turn=0]=rows[j];
        const pts=Array.from({length:n},(_,i)=>{
          const a=tau*i/n+turn,k=1+flutes*(.64*sin(3*a+.26*j)+.36*cos(5*a));
          return [x+dx+w*k*sin(a),y+dy,z+dz+d*k*cos(a)];
        });
        const c=Array.isArray(colors)?colors[max(0,j-1)%colors.length]:colors;
        for(let i=0;i<n;i++){
          const a=(i+1)%n;
          if(j)quad(prev[i],prev[a],pts[a],pts[i],tint(c,i%2?1:.92),e);
          if(!j)tri([x+dx,y+dy,z+dz],pts[a],pts[i],c,e);
          if(j===rows.length-1)tri([x+dx,y+dy,z+dz],pts[i],pts[a],c,e);
        }
        prev=pts;
      }
    }
    function gem(x,y,z,a,c,halo=4,k=.64,batch='glow'){
      const north=[x,y+a*1.4,z],south=[x,y-a*1.4,z];
      for(let j=0;j<4;j++){
        const v=j*PI/2,p=[x+a*sin(v),y,z+a*cos(v)],q=[x+a*cos(v),y,z-a*sin(v)];
        tri(north,p,q,c,1);tri(south,q,p,c,.88);
      }
      if(halo)glow(x,y,z,a*halo,c,k,batch);
    }
    function lantern(x,y,z,k=1,c=cream){
      loft(x,y,z,[[-.36*k,.08*k],[-.26*k,.21*k],[.14*k,.23*k],[.26*k,.16*k],[.33*k,.055*k]],
        [brass,c,c,oak],6,.93);
      post(x,y+.27*k,z,.26*k,.15*k,brass,.045*k,6,.45);
      post(x,y-.51*k,z,.025*k,.21*k,coral,.047*k,5,.64);
      glow(x,y,z+.08*k,1.22*k,c,.66);
    }
    function garland(a,b,drop,n,c=cream){
      const point=t=>{const p=mix(a,b,t);p[1]-=4*drop*t*(1-t);return p;};
      for(let j=1;j<=n;j++){
        const to=point(j/n);
        rod(point((j-1)/n),to,.021,ink,.021,4);
        if(j<n)gem(...to,.077,j%3?c:coral,6);
      }
    }
    function sky(){
      group('horizon');
      ball(0,0,0,75,75,75,jungle?0x081b36:0x101944,3,26);
      const moon=jungle?[9,17,-47]:[-14,17,-48];
      ball(...moon,3.8,3.8,3.8,jungle?0xffefb5:0xffe8c1,2,22);
      for(let i=0;i<230;i++){
        const a=r(0,tau),y=r(5,42),x=52*sin(a),z=52*cos(a),k=r(.025,.107);
        tri([x-k,y-k,z],[x+k,y-k,z],[x,y+k,z],i%4?cream:snow,2);
      }
      if(winter){
        // Faceted cirques, two ranges of snowy peaks. Far geometry follows the eye in XZ.
        for(let j=0;j<2;j++)for(let i=0;i<33;i++){
          const a=i*tau/33+.062*j,d=43+j*14,dx=sin(a)*d,dz=cos(a)*d,H=r(5,15)+j*6;
          const c=j?0x869bcd:0x486294;
          loft(dx,0,dz,[[-11,14,13],[H*.44,7,6,1],[H*.72,3.8,3,1.7],[H,.22,.11,2.9,-1]],
            [c,tint(c,1.12),j?0xb7d2ef:0x92aecb],6,2,.22);
        }
        if(s.trails.signal){
          for(let band=0;band<3;band++)for(let j=0;j<72;j++){
            const rib=(i,k)=>{
              const a=i*tau/72,rad=34+4*sin(5*a+.75*band);
              return [sin(a)*rad,13+band*2.7+sin(a*4+band*.6)*4+k*(1+sin(a*12)*.55),cos(a)*rad];
            };
            quad(rib(j,0),rib(j+1,0),rib(j+1,1.8),rib(j,1.8),[0x72e3d1,0x6bbbe1,0x996dcc][band],2);
          }
        }
      }
      group();
    }
    function terrain(){
      const {l,n,b,r:right,at:sample}=grid;
      const roof=q=>q.h+5.25+1.24*sin(.47*q.x+.4*q.z)+1.08*cos(q.z*.84)+max(q.edge,0)*.47;
      for(const q of grid.points){
        const {x,z,edge:d}=q;
        const wall=cave?min(1,max(0,(.21-d)*1.6)):0;
        // The original pier top is at Y=0, including inlaid chips at 2 mm.
        // Recess the terrain under it to avoid coplanar flicker through boards.
        const pier=jungle&&abs(x)<=5&&z>=-4&&z<=7;
        const y=cave?q.h+wall*(roof(q)-q.h):q.h-(pier?.063:0);
        q.ground=[x,y,z];
        if(cave)q.lid=[x,roof(q),z];
      }
      for(let z=n;z<b;z++)for(let x=l;x<right;x++){
        const v=[sample(x,z),sample(x,z+1),sample(x+1,z+1),sample(x+1,z)];
        const [a,b,c,d]=v.map(q=>q.ground);
        const edge=v.reduce((n,q)=>n+q.edge,0)*.25,path=v.reduce((n,q)=>n+q.path,0)*.25;
        if(edge< -1.6&&cave||edge< -3&&jungle)continue;
        const wave=.06*sin(.61*x+.43*z)+.045*cos(z*.76-.22*x);
        let col,e=.21;
        if(cave){
          col=edge<.29?0x373a58:path<1.6?0x6a6279:0x383652;
          if(path<1.9&&z> -42){
            // Warm return on the stone under each brass inlay.
            const pool=max(0,cos(2.22*z-.54*x))**3*(1-path/1.9);
            col=tint(col,1+.29*pool);
            e+=.12*pool;
          }
          if(x>4&&z< -17&&z> -39)col=tint(col,.73);
          if(x< -6&&z< -20&&z> -36&&edge>0)col=0x646790;
        }else if(jungle){
          col=edge<.24?0x323949:path<1.26?0x988057:path<1.9?0x63754a:0x287254;
          if(edge>0&&path>1.3&&z< -15&&z> -30&&x> -7)col=0x489156;
        }else{
          col=path<1.4?0xb5c8e1:edge>0?0xceebff:0x8ab2ce;
          if(x>8&&hypot(x-15,z+43)<7.3)col=0x579ac0;
          if(hypot(x,z+42)<6.8)col=0x4d5980;
          e=.32;
        }
        const tone=tint(col,r(.91,1.05)+wave);
        tri(a,b,c,tone,e);tri(a,c,d,tint(tone,r(.94,1.035)),e);
        if(cave){
          group('ceiling');
          const [i,j,k,l]=v.map(q=>q.lid);
          tri(i,k,j,0x24243e);tri(i,l,k,0x292340);
          group();
        }
      }
      if(jungle){
        box(-5,-1.47,-27,114,.1,119,0x105069,.38);
        for(let i=0;i<680;i++){
          const x=r(-36,29),z=r(-71,12),w=r(.13,1.55),y=-1.41;
          tri([x-w,y,z],[x+w,y,z-.06],[x+.32*w,y,z+.048],i%3?0x29839b:0x66cdc1,.58);
        }
      }
    }
    // Trail flecks follow the actual terrain. Colour splits left/right paths.
    function waylights(){
      for(const q of T.plans[id].segments){
        if(q.a==='cove'&&q.b==='bank'&&!T.boat(s))continue;
        const len=Math.sqrt(q.l2),co=q.dx/len,si=q.dz/len;
        const cool=[q.a,q.b].some(k=>['mere','dark','cove'].includes(k));
        const color=cool?mint:cream;
        for(let j=0;j<len;j+=.69){
          const x=q.x+j*co,z=q.z+j*si,sign=Math.floor(j/.69)%2?1:-1;
          if(!T.clear(s,x,z))continue;
          if(jungle&&T.plans.jungle.spots.some(([key,[u,v]])=>key!=='nest'&&hypot(x-u,z-v+1.5)<5.7))continue;
          if(winter&&z> -5)continue;
          const mark=(a,b,t=.04)=>at(x+a*co-b*si,z+a*si+b*co,t);
          if(!winter){
            const w=r(.56,1.13),d=r(.13,.25);
            quad(mark(-d,-w),mark(-d,w),mark(d,w),mark(d,-w),jungle?0x9d7158:0x9c7980,.23,[0,1,0]);
            if(cave&&z> -42){
              const burn=!(Math.round(j/.69)%3),u=d-.055;
              quad(mark(u,-w,.048),mark(u,w,.048),mark(d,w,.048),mark(d,-w,.048),
                burn?0xffbf73:0xb99582,burn?.88:.51,[0,1,0]);
            }
          }else{
            const k=sign*.15;
            quad(mark(-.14,k-.07),mark(-.14,k+.07),mark(.14,k+.065),mark(.14,k-.065),0x6e95b4,.31,[0,1,0]);
          }
          if(Math.round(j/.69)%4===1){
            const [u,y,v]=mark(0,sign*1.36);
            gem(u,y+.09,v,.085,cave&&!cool?amber:color,cave?8:6,.65);
          }
        }
      }
    }
    return {s,id,m,grid,h,at,site,r,edge,add,finish,loft,gem,lantern,garland,sky,terrain,waylights};
  }

  function jungle(a){
    const {s,m,r,h,at,site,edge,add,gem,loft,lantern,garland}=a;
    const {group,ball,post,rod,box,tri,quad,line,shadow,glow}=m;
    const t=s.trails,d=s.garden.done;
    function blade(P,az,len,lift,w,col,e=.16){
      const f=(t,b,k)=>[P[0]+len*t*sin(az)+w*b*cos(az),P[1]+lift*t+len*k,P[2]+len*t*cos(az)-w*b*sin(az)];
      const root=f(0,0,0),tip=f(1,0,-.12),mid=f(.52,0,.19);
      for(const i of pairs){
        const a=f(.29,i*.88,.06),b=f(.7,i,.025);
        const c=i>0?col:tint(col,.72);
        tri(root,a,mid,c,e);tri(a,b,mid,c,e);tri(mid,b,tip,c,e);
      }
    }
    function flower(x,y,z,k,c){
      for(let j=0;j<7;j++)blade([x,y,z],j*tau/7,.59*k,(.39+.08*sin(j*3))*k,.162*k,c,.69);
      gem(x,y+.22*k,z,.142*k,cream,6);
    }
    // Broad, arched blades split along the secondary veins. The notch is
    // negative space between lobes, not a painted line on a flat billboard.
    function banana(p,a,L,H,W,c,n=6){
      const u=sin(a),v=cos(a);
      function pt(t,w){
        const k=L*t+.09*L*abs(w);
        return [p[0]+u*k+v*w*W,p[1]+H*t+L*(.37*sin(PI*t)-.12*abs(w)),p[2]+v*k-u*w*W];
      }
      for(let j=0;j<n;j++){
        const a=j/n,b=(j+1)/n;
        const x=pt(a,0),y=pt(b,0);
        for(const i of pairs){
          const end=pt(b,i*(j===n-1?.008:sin(PI*(b-.034))**.61));
          const start=pt(a,i*(j===0?.025:sin(PI*(a+.028))**.66));
          const notch=pt(a+.046,i*.31);
          const color=tint(c,(i===1?.92:1.16)+(j%2?.088:0));
          tri(x,notch,y,color,.33);tri(y,notch,end,color,.33);tri(start,end,notch,color,.32);
        }
        quad(pt(a,-.018),pt(b,-.014),pt(b,.014),pt(a,.018),0xb9e572,.69);
      }
    }
    function palm(x,y,z,k,tilt){
      const tip=[x+.38*k*sin(tilt),y+k*.72,z+.38*k*cos(tilt)];
      rod([x,y-.22,z],tip,.104*k,0x537039,.069*k,5);
      for(let j=0;j<6;j++){
        const az=tilt+j*tau/6,scale=j%2?1.32:1;
        banana(tip,az,k*1.14*scale,k*(j%2?.32:1.46),k*.36,[0x36a660,0x0b846e,0x89b748][j%3],5);
      }
      for(let j=0;j<3;j++){
        const p=plus(tip,[0,.21*j*k,0]);
        blade(p,tilt+j*2,.55*k,.36*k,.109*k,j%2?amber:coral,.85);
      }
    }
    function tree(x,z,H,w,lean,far){
      const y=-1.87;
      const trunk=far?0x204657:0x493647;
      loft(x,y,z,[[0,w*1.63],[H*.29,w,.82*w,-.2*lean],[H*.66,w*.79,w*.85,lean*.62,.34],[H,w*.48,w*.52,lean]],
        [0x273c45,trunk,tint(trunk,1.08)],far?5:9,.12,.19);
      if(!far)for(let j=0;j<5;j++){
        const a=tau*j/5,dx=sin(a)*w,dz=cos(a)*w;
        const top=[x+.64*dx-.2*lean,y+H*r(.25,.47),z+.64*dz],end=[x+dx*2.35,y+.48,z+dz*2.35];
        const crest=[x+1.24*dx,y+H*.16,z+1.24*dz];
        for(const i of pairs){
          const foot=[x+dx+i*.51*dz,y,z+dz-i*.51*dx];
          tri(foot,top,crest,0x684941);tri(foot,crest,end,0x473b42);
        }
      }
      group(far?'grove':'boughs');
      for(let j=0;j<(far?2:4);j++){
        const a=tau*j/(far?2:4)+lean,v=r(1.7,3.8)*w,u=x+lean+sin(a)*v,t=z+cos(a)*v;
        const Y=y+H-(j%2)*1.46;
        rod([x+lean*.59,Y-H*.28,z],[u,Y,t],w*.37,trunk,w*.14,4);
        const c=far?0x175060:j%2?0x0d6258:0x247958;
        loft(u,Y-.67,t,[[0,1.37*w],[.66,2.95*w,2.62*w],[1.84,2.14*w,2.04*w,.54],[2.43,.57*w,.37*w,.81]],[pine,c,far?c:0x49905c],6,.12,.29);
        if(!far){
          for(let k=0;k<4;k++)blade([u,Y+.86,t],k*tau/4,3.37*w,.47,.86*w,k%2?jade:fern);
          const bot=max(Y-r(2.1,7),h(u,t)+3.6);
          if(bot<Y-.45){
            rod([u,Y,t],[u,bot,t],.035,0x529e66,.018,4);
            for(let k=bot+.25;k<Y;k+=.64)blade([u,k,t],k*4,.42,-.19,.124,fern);
            gem(u,bot,t,.14,j%2?amber:mint,6);
          }
        }
      }
      group();
    }
    for(let i=0;i<33;i++){
      const a=i*2.4,x=-6+sin(a)*r(30,43),z=-26+cos(a)*r(44,55);
      tree(x,z,r(10,26),r(1,2.3),r(-2.2,2.2),true);
    }
    const trees=[];
    for(let i=0;i<310&&trees.length<28;i++){
      const x=r(-30,20),z=r(-65,8),w=r(.79,1.51);
      if(edge(x,z)> -1.6*w||trees.some(([u,v])=>hypot(u-x,v-z)<5.4))continue;
      trees.push([x,z]);tree(x,z,r(12,21),w,r(-1.6,1.6),false);
    }
    // Hanging gardens between pairs of trunks, clear of the tallest landing.
    for(let i=0;i<trees.length;i++){
      const [x,z]=trees[i];
      const q=trees.slice(i+1).find(([u,v])=>hypot(u-x,v-z)<13);
      if(!q)continue;
      const [u,v]=q,Y=9.4+sin(i)*1.62;
      const vine=t=>[x+t*(u-x),max(Y-(3.1+cos(i))*sin(PI*t)+.34*sin(9*t),
        h(x+t*(u-x),z+t*(v-z))+4.35),z+t*(v-z)+.47*sin(PI*t)];
      for(let j=1;j<=9;j++){
        const p=vine(j/9);
        rod(vine((j-1)/9),p,.061,0x347140,.051,4);
        for(const s of pairs)blade(p,2*i+.63*j+s,.64,-.46,.211,s>0?fern:jade);
        if(j===4||j===7){
          const b=plus(p,[.09,-1.37,0]);
          rod(p,b,.026,0x629933,.018,4);
          for(let k=0;k<4;k++)blade(plus(b,[0,.28*k,0]),k*2,.35,-.28,.17,k%2?amber:coral,.72);
        }
      }
      palm(x,Y*.48,z,1.7,i);
    }
    for(const [x,z,k] of [[4.39,-1.49,1.48],[-4.67,-1.9,1.97],[-1.88,-4.43,1.09],[4.9,-3.6,1.14],
      [12.4,-4,1.35],[13.17,-10.07,1.48],[11.52,-15.6,1.5],[3.82,-15.31,1.35],
      [-21.9,-12.1,1.88],[-14,-14.62,1.41],[-4.91,-27.9,1.22],[4.63,-26.21,1.37],
      [-14,-36,1.51],[-22,-36,1.48],[-10,-24,1.43],[10.3,-39.51,1.25],[-20,-56,1.58]]){
      palm(x,h(x,z),z,k,.79*x+z);
    }
    // A hanging walk with sagging vines. Bearings are on the shoulder of each rise.
    for(const q of T.plans.jungle.segments){
      const hanging=q.a==='nest'||q.a==='crown'&&q.b==='glass',boat=q.a==='cove'&&q.b==='bank';
      if(!hanging&&!(boat&&T.boat(s)))continue;
      const length=Math.sqrt(q.l2),n=Math.ceil(length/.48),dx=q.dx/length,dz=q.dz/length;
      const pt=(j,w,y=0)=>at(q.x+q.dx*j/n-dz*w,q.z+q.dz*j/n+dx*w,.058+y);
      const clear=j=>{
        const [x,,z]=pt(j,0);
        return T.plans.jungle.spots.every(([k,[u,v]])=>k==='nest'?hypot(x-u,z-v)>2:hypot(x-u,z-v+1.5)>5.47);
      };
      for(let j=0;j<n;j++){
        if(!clear(j))continue;
        const w=1.46+.085*sin(3.2*j);
        quad(pt(j,-w),pt(j,w),pt(j+.94,w),pt(j+.94,-w),j%3?0x89543c:0x9d7153,.35,[0,1,0]);
      }
      for(const i of pairs){
        let last;
        for(let j=0;j<=n;j++){
          if(!clear(j)){last=null;continue;}
          const side=i*(q.width-.17),u=pt(j,side,.88-.21*Math.abs(sin(j*PI/5)));
          if(!last||j===n||!clear(j+1)||!(j%5)){
            rod(pt(j,side,-.55),u,.064,oak,.049,6);
            gem(...u,.088,d.song?mint:cream,5);
          }
          if(last)rod(last,u,.026,brass,.026,4);
          last=u;
        }
      }
    }
    for(let i=0;i<360;i++){
      const x=r(-27,16),z=r(-60,8),d=edge(x,z);
      if(abs(d)>.97)continue;
      const k=r(.61,1.79),p=at(x,z,-.11);
      for(let j=0;j<6;j++)blade(p,tau*j/6+i,k*r(.55,1.12),r(.3,1.17)*k,.19*k,[jade,fern,0x40b27e][j%3]);
      if(i%3===0)flower(x,p[1]+.63*k,z,k*.72,i%2?coral:violet);
    }
    const paw=!!Quest.reward(s,'garden.voices');
    for(const key of Object.keys(Garden.zones)){
      const [x,z]=T.origin(key),y=T.plans.jungle.nodes[key][3];
      const data=Scenes.garden({...s.garden,zone:key},paw,true).data;
      data['deck_'+key]=data.solid;delete data.solid;
      add(data,x,y,z);
      if(key!=='pier'){
        // Bevelled, flared board ends and warm inlays beneath the original instruments.
        for(let i=0;i<20;i++){
          const t=z-3.08+i*.455,w=8.99-.026*(i-10)**2;
          box(x,y-.071,t,w,.16,.443,i%4?0x734957:0x976158,.21);
          if(!(i%3))for(const j of pairs)box(x+j*w*.42,y+.016,t,.17,.017,.068,amber,.81);
        }
      }
      if(key!=='delta'&&key!=='glass'){
        for(const i of pairs){
          const u=x+i*3.99;
          post(u,y-.31,z-2.27,.15,4.82,oak,.073,7);
          lantern(u,y+4.37,z-2.27,.91,key==='cove'?coral:cream);
          for(let j=0;j<7;j++)blade([u,y+.05,z-2.27],j*tau/7,1.24,r(.67,1.93),.23,j%2?fern:jade);
        }
        garland([x-3.99,y+4.49,z-2.27],[x+3.99,y+4.49,z-2.27],.78,13,key==='bank'?ice:cream);
      }
      if(key==='glass'){
        for(let j=0;j<4;j++){
          const a=j*.27+.475,rad=5.9*cos(a),Y=y+6*sin(a);
          for(let i=0;i<32;i++){
            const t=i*tau/32,v=(i+1)*tau/32;
            rod([x+sin(t)*rad,Y,z-1+cos(t)*rad],[x+sin(v)*rad,Y,z-1+cos(v)*rad],.044,brass,.044,5,.58);
          }
        }
        flower(x,y+5.99,z-1,2.41,d.glass?mint:violet);
      }
    }
    // Pendant houses form a skyline above the crown, clear of the two trails.
    for(const [x,z,k] of [[-5,-28,1.3],[4,-30,1.08],[-4,-14,.87],[3,-12,.74],[-11,-20,.72]]){
      const y=r(9.4,10.8);
      post(x,-1.7,z,.51,y+1.7,oak,.28,7);
      loft(x,y-.53,z,[[0,.46],[.51,2.09*k],[.66,2.09*k],[.8,1.52*k],[2.49,1.49*k],
        [2.67,1.98*k],[2.93,1.59*k],[4.24,.39],[4.86,.11]],[oak,brass,ink,0x733d52,amber,jade,pine,brass],9);
      for(let j=0;j<9;j++){
        const a=(j+.5)*tau/9;
        box(x+sin(a)*1.42*k,y+1.83,z+cos(a)*1.42*k,.46*k,.93,.12,j%3?cream:coral,.96,a);
      }
      gem(x,y+4.97,z,.16,amber,6);
    }
    // Ulya's child. The spiral rides the body, while the antennae nod over the cradle.
    const [x,y,z]=site('tish');
    // A nursery under a folded leaf. A brass crescent and two tiny stars hang
    // above the eyestalks. The pale rim follows the cradle's curved cross-section.
    const hood=t=>[x+.63-.49*t*t,y+2.86*t,z-.44-.32*sin(PI*t)];
    for(let i=0;i<7;i++)rod(hood(i/7),hood((i+1)/7),.135-.011*i,oak,.124-.011*i,6);
    for(let i=0;i<7;i++)banana(hood(1),i*tau/7,1.48,-.41,.462,i%2?jade:0x98c542,4);
    for(const i of [-1,0,1]){
      const X=x+i*.7,Y=y+2.09+.13*i,Z=z+.24;
      rod([X,y+2.91,Z],[X,Y,Z],.015,brass,.012,4);
      if(i)gem(X,Y,Z,.093,cream,6);
      else for(let j=0;j<11;j++){
        const pt=(n,inner)=>{
          const a=.87+(tau-1.74)*n/11;
          return [X+.24*cos(a)+(inner?.14*sin(n*PI/11):0),Y+.24*sin(a),Z];
        };
        tri(pt(j,false),pt(j,true),pt(j+1,false),cream,1);
        tri(pt(j+1,false),pt(j,true),pt(j+1,true),cream,1);
      }
    }
    glow(x,y+2.06,z+.29,.91,amber,.39);
    for(let j=0;j<13;j++){
      const p=i=>[x+.97*cos(i*PI/13),y+.54+.12*cos(i*2*PI/13),z+.598*sin(i*PI/13)];
      rod(p(j),p(j+1),.037,amber,.037,5,.79);
      if(j%2)gem(...p(j),.046,mint,4);
    }
    loft(x,y,z,[[0,.39,.33],[.28,.97,.62],[.45,1.03,.59],[.5,.9,.51]],[oak,brass,oak],10);
    shadow(x,y+.025,z,1.33,.96,.6);
    if(t.leaf===3){
      for(let i=0;i<6;i++)flower(x+1.04*cos(i*1.047),y+.31,z+.66*sin(i*1.047),.57,i%2?coral:mint);
      ball(x,y+.57,z,.85,.23,.55,foam,.47,10);
    }
    group('tish');
    ball(x,y+.73,z,.68,.28,.37,0xf6bb79,.23,10);
    ball(x+.17,y+1.01,z-.06,.5,.49,.39,0x98436e,.31,12);
    line(Array.from({length:27},(_,j)=>[x+.17+.015*j*cos(j*.45),y+1.01+.015*j*sin(j*.45),z+.337]),.031,amber,.88,4);
    const feel=Actors.rig(m,'tish');
    feel('feelers',[x-.39,y+.87,z+.15]);
    ball(x-.39,y+.95,z+.15,.287,.251,.257,0xffd294,.48,10);
    for(const i of pairs){
      const u=x-.4+i*.146,v=y+(t.leaf===3?1.12:1.381);
      rod([x-.38,y+.99,z+.23],[u,v,z+.26],.03,brass,.024,5);
      ball(u,v,z+.26,.069,.069,.069,cream,.46,7);
      ball(u,v,z+.314,.034,t.leaf===3?.008:.044,.032,ink,0,6);
    }
    group();
    const [u,v,w]=site('feather');
    loft(u,v,w,[[0,.37],[.87,.28],[1.12,.88],[1.24,.91],[1.29,.66]],[oak,brass,oak,amber],11,.2,.11);
    if(t.leaf<2){
      group('pillow');
      for(const i of pairs)blade([u,v+1.44,w],i*1.56,1.02,.52,.33,foam,1);
      gem(u,v+1.53,w,.16,mint,8,.7,'pillowglow');group();
    }else flower(u,v+1.26,w,.73,jade);
    group('fireflies');
    for(let i=0;i<135;i++){
      const x=r(-26,15),z=r(-60,8),y=h(x,z)+r(.46,4.9);
      gem(x,y,z,r(.016,.043),i%3?cream:mint,8,.56,'firefliesglow');
    }
    group();
  }

  function winter(a){
    const {s,m,r,h,at,site,edge,add,gem,loft,lantern,garland}=a;
    const {group,ball,post,rod,box,tri,quad,line,shadow,glow}=m;
    const t=s.trails,on=t.signal;
    add(Scenes.market({...s,dispatched:!!Quest.reward(s,'market.tickets')},true).data);
    function fir(x,z,H,far){
      const y=h(x,z)-.48;
      post(x,y,z,.041*H,.72*H,oak,.016*H,5);
      for(let j=0;j<3;j++){
        const Y=y+(.16+.224*j)*H,w=H*(.255-.05*j),n=far?6:10;
        const top=[x+.12,Y+.43*H,z];
        const skirt=(k,b)=>[x+w*sin(tau*k/n)*(1-.16*b),Y+H*(.052*b+.046*(k%2)),z+w*cos(tau*k/n)*(1-.16*b)];
        for(let i=0;i<n;i++){
          quad(skirt(i,0),skirt(i+1,0),skirt(i+1,1),skirt(i,1),j%2?pine:0x1e455d);
          tri(skirt(i,1),skirt(i+1,1),top,far?0x99b8de:i%2?snow:0xccedfc,.31);
        }
      }
    }
    for(let i=0;i<590;i++){
      const x=r(-30,30),z=r(-74,-6),d=edge(x,z);
      if(d< -7.6||d> -1.5||z> -21&&abs(x)<9.2||abs(z+25)<2.6||hypot(x,z+42)<9)continue;
      fir(x,z,r(3.9,10.4),d< -3);
    }
    // Local front faces +Z. Turning the same joinery makes a street, not a backdrop.
    function chalet(x,y,z,w,H,turn,col,tower=false,variation=0){
      const si=sin(turn),co=cos(turn),pt=(u,v,t)=>[x+co*u+si*t,y+v,z+co*t-si*u];
      const block=(u,v,t,W,L,D,c,e=0)=>box(...pt(u,v,t),W,L,D,c,e,turn);
      const ridge=H+w*(variation===1?.26:variation===2?.71:.45);
      block(0,H/2-.45,0,w,H+.9,4.7,col);
      for(let i=0;i<H/.46;i++)block(0,i*.46,2.38,w+.094,.06,.12,oak,.17);
      for(const i of pairs){
        const e=w*.56*i;
        const front=pt(e,H-.24,2.83),back=pt(e,H-.24,-2.83);
        tri(pt(-w*.5,H,i*2.35),pt(w*.5,H,i*2.35),pt(0,ridge,i*2.35),col);
        quad(pt(0,ridge,2.83),front,back,pt(0,ridge,-2.83),snow,.34,[0,1,0]);
        rod(pt(0,ridge,2.83),front,.17,snow,.24,7,.25);
        rod(front,back,.23,ice,.24,6,.22);
        rod(pt(0,ridge-.31,2.83),pt(e,H-.53,2.83),.108,brass,.112,5,.34);
        block(i*(w/2-.17),H/2,2.4,.21,H,.26,ink);
        for(let j=0;j<5;j++)rod(pt(e-.19*j*i,H-.31+.15*j,2.8),pt(e-.19*j*i,H-r(.53,.97)+.15*j,2.8),.079,ice,.01,5,.55);
      }
      for(let j=0;j<2;j++)for(const i of [-1,0,1]){
        const u=.29*w*i,v=1.35+j*1.95;
        if(!i&&!j){
          block(0,1.15,2.43,1.12,2.3,.24,ink);block(0,1.27,2.56,.84,1.98,.062,oak);
          block(0,1.69,2.62,.52,.65,.062,amber,1);
          continue;
        }
        block(u,v,2.41,1.06,1.31,.23,ink);
        const glowColor=variation===1?i===1&&j?0x4a829c:0xff974d:variation===2&&j?0x89e2df:i&&j?amber:cream;
        block(u,v,2.55,.88,1.11,.064,glowColor,.99);
        block(u,v,2.61,.062,1.17,.071,oak);
        block(u,v+.14,2.61,.91,.068,.071,oak);
        block(u,v-.57,2.57,1.23,.12,.33,snow,.28);
        glow(...pt(u,v,2.66),1.11,glowColor,.34);
        if(variation===2)for(const d of pairs)block(u+.612*d,v,2.57,.196,1.24,.099,0x27706e);
      }
      if(tower){
        const face=ridge-.93;
        rod(pt(0,face,2.34),pt(0,face,2.83),1.19,brass,1.16,22);
        rod(pt(0,face,2.83),pt(0,face,2.96),1.03,cream,1,22,1);
        for(let j=0;j<12;j++)block(.85*sin(j*PI/6),face+.85*cos(j*PI/6),2.98,.071,.129,.054,ink);
        line([pt(-.57,face+.3,3),pt(0,face,3),pt(0,face+.74,3)],.048,oak);
        glow(...pt(0,face,3),2.98,amber,.48);
        loft(x,y+ridge-.4,z,[[0,.95],[.94,.76],[1.68,.74],[1.77,1.07],[2.65,.27],[3.1,.06]],
          [berry,on?mint:coral,brass,pine,brass],8,.86);
        gem(x,y+ridge+3.16,z,.31,on?mint:cream,11);
      }else{
        block(-.27*w,ridge-.33,0,.72,2.37,.78,oak);
        block(-.27*w,ridge+.88,0,.88,.25,.93,snow);
      }
    }
    for(const i of pairs)for(let j=0;j<3;j++){
      const k=(j+(i<0?1:0))%3;
      chalet(i*6.6,0,-8-j*5,4.68,[4.62,5.08,4.19][k],-i*PI/2,[pine,berry,0x714057][k],false,k);
    }
    // A tea room and a bakery opposite each other. Bracketed shop symbols
    // face down the street. The lowest tassel clears a 2.1 m doorway.
    for(const i of pairs){
      const x=i*2.96,y=i<0?2.96:2.79,z=i<0?-11.38:-13.36;
      rod([i*4.38,y+1,z],[i*2.14,y+1,z],.073,brass,.083,6);
      rod([i*4.14,y+.38,z],[x,y+1,z],.055,ink,.055,6);
      for(const d of pairs)rod([x+d*.4,y+1,z],[x+d*.4,y+.26,z],.022,brass,.026,5);
      rod([x,y,z-.11],[x,y,z],.71,brass,.71,16,.47);
      rod([x,y,z],[x,y,z+.065],.623,i<0?pine:berry,.623,16,.29);
      const face=(u,v)=>[x+u,y+v,z+.116];
      if(i<0){
        post(x-.055,y-.226,z+.134,.176,.35,cream,.28,10,.91);
        box(...face(-.035,-.26),.77,.062,.27,amber,.91);
        line([face(.13,.092),face(.35,.076),face(.34,-.08),face(.151,-.123)],.041,cream,.91,4);
        for(const d of pairs)line([face(d*.087,.207),face(d*.087+.06,.308),face(d*.087,.42)],.02,cream,.91,4);
      }else{
        ball(x,y-.07,z+.13,.45,.26,.13,amber,.87,10);
        for(let l=-1;l<=1;l++)rod(face(l*.18-.046,.116).map((v,j)=>j===2?v+.15:v),
          [x+l*.18+.046,y+.006,z+.27],.037,cream,.022,5,.9);
      }
      glow(x,y,z+.29,.93,amber,.29);
      const u=i*3.59;
      for(let j=0;j<8;j++){
        const v=z-1.6+.4*j;
        quad([i*4.27,2.63,v],[i*4.27,2.63,v+.4],[u,2.38,v+.4],[u,2.38,v],j%2?cream:i>0?berry:pine,.51);
        box(u,2.29,v+.2,.084,.21,.391,j%2?cream:i>0?berry:pine,.56);
      }
    }
    for(const z of [-8,-14,-19]){
      for(const i of pairs)Scenes.lamp(m,...at(i*2.83,z),3.78);
      const dy=z===-14?.64:-.37;
      garland(at(-2.83,z,3.54),at(2.83,z+dy,3.54),z===-14?.36:.79,z===-14?8:13,z===-14?ice:cream);
      if(z===-14)for(const i of [-1,0,1])lantern(i*1.41,2.979+.098*abs(i),z+dy*(.5+.25*i),.59,i?coral:cream);
    }
    const [u,v,w]=site('box');
    post(u,v,w,.184,1.37,pine);
    box(u,v+1.33,w,.86,.92,.72,berry);
    box(u,v+1.49,w+.364,.61,.112,.05,ink);
    box(u,v+1.8,w,.96,.16,.79,snow);
    gem(u,v+1.93,w,.117,cream,6);
    // Rails pass across both tracks on the level saddle.
    for(let j=0;j<49;j++){
      const x=(j-24)*.73;
      box(x,h(x,-25)+.052,-25,.32,.11,2.21,oak);
    }
    for(const i of pairs)for(let j=-18;j<18;j++){
      const z=-25+.67*i;
      rod(at(j,z,.14),at(j+1,z,.14),.069,ink,.069,5,.31);
    }
    const [x,y,z]=site('switcher');
    post(x,y,z,.131,3.49,ink,.085,7);
    globalThis.FrostMail?.lights(m,s,x,y+3.46,z);
    for(const i of pairs)rod([x-.76,y+2.6+.38*i,z],[x+.76,y+2.6-.38*i,z],.085,i>0?snow:coral,.085,4,.85);
    for(const i of [-1,1]){
      const lit=(i===1)===on;
      rod([x,y+1.73+i*.29,z],[x,y+1.73+i*.29,z+.26],.29,ink,.29,10);
      gem(x,y+1.73+i*.29,z+.29,.178,lit?(on?mint:coral):0x644059,lit?7:0);
    }
    // Serrated ice spires close the centre of the pass.
    for(let i=0;i<15;i++){
      const a=i*tau/15,X=4.63*sin(a),Z=-42+4.63*cos(a),H=r(7,14);
      loft(X,-3,Z,[[0,2.14],[H*.69,1.78],[H*.85,1.23,1,.29],[H,.054,.041,.65,.37]],
        [0x354571,0x688ab4,ice],6,.29,.12);
    }
    const [A,B,C]=site('vane');
    post(A,B-.43,C,.149,3.48,oak,.073,6);
    rod([A-1.11,B+2.54,C],[A+.95,B+2.54,C],.046,brass);
    ball(A,B+2.96,C,.52,.32,.18,brass,.78,9,.29);
    ball(A+.34,B+3.28,C,.235,.232,.183,amber,.63,8);
    rod([A+.49,B+3.28,C],[A+.89,B+3.21,C],.128,cream,.014,5,.7);
    for(let i=0;i<4;i++){
      const k=i*.21;
      tri([A-.18,B+2.76,C],[A-1.19+k,B+3.12+k,C],[A-.71+k,B+2.63+k,C],i%2?amber:coral,.8);
    }
    const [D,E,F]=site('floe');
    for(let i=0;i<7;i++){
      const a=i*tau/7,dx=.65*sin(a),dz=.65*cos(a),Y=r(.77,1.8);
      loft(D+dx,E-.24,F+dz,[[0,.23],[Y,.19,.15,dx*.32],[Y+.48,.008,.01,dx*.52]],[0x518ec8,ice],5,.76);
    }
    gem(D,E+1.21,F,.27,mint,7);
    // The wings flank a tall central lodge. Snow and stone meet on a level plinth.
    for(const i of pairs)chalet(4.34*i,2.1,-68.3,4.18,4.27,0,pine);
    chalet(0,2.1,-67.98,4.74,5.75,0,0x973945,true);
    garland([-6.3,6.1,-65.1],[6.3,6.1,-65.1],.98,19,on?mint:cream);
    const [X,Y,Z]=site('bundle');
    box(X,Y+.37,Z,1.37,.74,.98,oak);box(X,Y+.76,Z,1.53,.1,1.12,brass);
    if(t.parcel<2){
      box(X,Y+1.14,Z,.85,.67,.67,amber,.67);
      for(const b of [true,false])box(X,Y+1.14,Z,b?.116:.86,b?.69:.127,.69,cream,.81);
      for(const i of pairs)ball(X+i*.107,Y+1.51,Z,.161,.064,.053,berry,.36,7,.55*i);
    }else box(X,Y+.84,Z,.72,.041,.4,cream,.76);
    const [U,V,W]=site('signal');
    const part=Actors.rig(m,'signal');
    shadow(U,V+.02,W,.91,.65,.58);
    for(const i of pairs){
      part();
      ball(U+i*.22,V+.13,W+.09,.227,.162,.29,oak,0,8);
      part('ears',[U,V+1.68,W]);
      ball(U+i*.194,V+1.97,W,.142,.528,.128,snow,.55,10,-i*.18);
      ball(U+i*.196,V+2.03,W+.106,.079,.364,.044,0xf09f99,.48,8,-i*.18);
    }
    part();
    loft(U,V,W,[[.21,.38],[.32,.52],[.87,.4],[1.12,.32]],[brass,pine,blue],10);
    ball(U,V+1.46,W,.49,.48,.42,snow,.41,12);
    for(const i of pairs){
      ball(U+i*.178,V+1.52,W+.39,.063,.078,.042,ink,.08,8);
      ball(U+i*.178,V+1.54,W+.424,.019,.018,.018,snow,.96,5);
      ball(U+i*.271,V+1.386,W+.336,.098,.052,.045,0xff9989,.36,7);
      rod([U+i*.282,V+.99,W],[U+i*.528,V+.847,W+.17],.136,blue,.12,7);
    }
    ball(U,V+1.374,W+.422,.071,.054,.049,berry,.38,8);
    ball(U,V+1.12,W,.46,.104,.449,berry,.42,10);
    box(U-.18,V+.84,W+.408,.16,.51,.099,coral);
    group('flag');
    ball(U+.531,V+.89,W+.21,.13,.149,.154,snow,.52,8);
    rod([U+.53,V+.61,W+.231],[U+.86,V+2.17,W+.231],.038,brass);
    for(let i=0;i<4;i++){
      const p=(j,k)=>[U+.86+.16*j-.09*k,V+2.15-.43*k+.059*sin(j*1.51),W+.23+.096*sin(1.44*j)];
      quad(p(i,0),p(i,1),p(i+1,1),p(i+1,0),on?mint:coral,.88);
    }
    group();
    if(t.parcel===3)for(let j=0;j<7;j++){
      const x=-2.77+(j-3)*.51;
      gem(x,2.63+.16*cos(j*2.1),-.061,.159,cream,6);
    }
    group('flurries');
    for(let j=0;j<650;j++){
      const x=r(-24,24),z=r(-69,8),y=h(x,z)+r(.46,9.3),w=r(.015,.048);
      tri([x-w,y,z],[x+w,y,z],[x,y+w*1.7,z],snow,1);
    }
    group();
  }

  function caverns(a){
    const {s,m,r,h,at,site,edge,gem,loft,lantern,garland}=a;
    const {group,ball,post,rod,box,tri,quad,line,shadow,glow}=m;
    const lit=s.trails.lamp===3;
    const arch=(x,y,z,w,H,c)=>{
      for(const i of pairs)loft(x+i*w,y-.41,z,[[0,.54],[.73,.46],[H+.32,.26],[H+.57,.46]],[ink,c,brass],7);
      const arc=(j,d,t)=>[x+cos(j*PI/16)*d,y+H+sin(j*PI/16)*d,z+t];
      for(let j=0;j<16;j++){
        const d=w+.34+.083*sin(j*3.1),k=w-.16;
        quad(arc(j,k,.22),arc(j,d,.22),arc(j+1,d,.22),arc(j+1,k,.22),j%2?c:tint(c,1.23));
        quad(arc(j,k,-.23),arc(j,k,.22),arc(j+1,k,.22),arc(j+1,k,-.23),ink);
        rod(arc(j,k,.25),arc(j+1,k,.25),.039,brass,.039,4,.72);
      }
    };
    for(let i=0;i<650;i++){
      const x=r(-17,20),z=r(-51,6),d=edge(x,z);
      if(d< -.28||d>3.1)continue;
      const H=r(.76,3.8),w=r(.11,.47);
      if(d<.45){
        loft(x,h(x,z)-.48,z,[[0,w*1.6],[H*.49,w],[H*.86,w*.62,w*.79,.09],[H,w*.03,w*.03,.143]],
          [0x312c4b,i%2?0x4d527e:0x5f4b77,i%3?0x696792:violet],6,.22,.11);
      }
      group('ceiling');
      const top=h(x,z)+7.26+d*.44;
      const tip=top-r(2.2,4.49);
      rod([x,top,z],[x+.25,tip,z],w*1.7,0x28244b,.045,5);
      tri([x+.25,tip,z],[x+.15,tip+.89,z+w*.33],[x+.22,tip+1.31,z+w*.41],0x73669e,.58);
      group();
    }
    // A red theatre curtain at the south end and a brass safe wheel at the north.
    const bottom=h(0,6.05);
    arch(0,bottom,6.1,2.52,2.13,berry);
    for(const i of pairs){
      for(let j=0;j<6;j++){
        const x=i*(.23+.398*j);
        const mid=i*(1.56+j*.19);
        const c=j%2?berry:0x812043;
        quad([x,bottom+4.11,6.06],[x+.44*i,bottom+4.11,6.09],[mid+.26*i,bottom+1.43,6.04],[mid,bottom+1.43,5.84],c,.26);
        quad([mid,bottom+1.43,5.84],[mid+.26*i,bottom+1.43,6.04],[x+.44*i,bottom,6.09],[x,bottom,6.06],c,.26);
      }
      lantern(i*1.56,bottom+1.53,5.71,1.37);
    }
    box(0,bottom+1.97,6.29,4.66,4.12,.15,amber,.94);
    const y=h(0,-48.3),Z=-48.3;
    arch(0,y,Z,2.59,2.27,0x526286);
    box(0,y+1.56,Z-.21,5.27,3.75,.39,0x222944);
    const wheel=(a,rad,z)=>[rad*cos(a),y+1.91+rad*sin(a),Z+z];
    for(const [d,c,b] of [[2.21,brass,.04],[2.01,ink,.12],[1.71,0x394659,.16],[.58,brass,.31],[.37,ink,.44]]){
      rod(wheel(0,0,b-.21),wheel(0,0,b),d,c,d,28,.32);
    }
    for(let j=0;j<24;j++){
      const a=j*tau/24;
      gem(...wheel(a,1.88,.18),.079,j%3?cream:mint,4);
      if(j%3===0)rod(wheel(a,.27,.39),wheel(a,1.51,.39),.057,brass,.092,6,.45);
      rod(wheel(a,1.26,.39),wheel(a+tau/24,1.26,.39),.094,brass,.094,6,.56);
    }
    gem(...wheel(0,0,.53),.24,mint,8);
    // Bell-shaped keeper with a fluted coat, hinged hands and floating wick.
    const [x,H,z]=site('wick');
    loft(x,H,z,[[0,.38],[.13,.53],[.31,.48],[1.04,.31],[1.14,.36]],[brass,0x523e84,pine,amber],12,.21,.091);
    const part=Actors.rig(m,'cave');
    const light=()=>part('wick',[x,H+.95,z]);
    const head=()=>part('head',[x,H+1.06,z]);
    head();
    ball(x,H+1.46,z,.42,.46,.39,0xdb8953,.48,12);
    for(const i of pairs){
      head();
      ball(x+i*.146,H+1.49,z+.368,.062,.086,.038,ink,.06,8);
      ball(x+i*.146,H+1.52,z+.397,.023,.022,.021,cream,1,6);
      light();
      rod([x+.224*i,H+.95,z],[x+.46*i,H+.77,z+.16],.116,0x523e84,.121,7);
      rod([x+.46*i,H+.77,z+.16],[x+.297*i,H+.96,z+.481],.114,pine,.081,7);
      ball(x+.297*i,H+.96,z+.481,.117,.11,.13,brass,.43,7);
    }
    head();
    loft(x,H+1.68,z,[[0,.56],[.09,.57],[.21,.36],[.51,.16],[.56,.064]],[brass,0x714375,0x944253,amber],11,.42);
    light();lantern(x,H+.99,z+.53,.88,lit?cream:0x51436a);part();
    if(lit){
      group('wick');
      gem(x,H+2.42,z,.17,cream,7,.82,'wickglow');group();
    }
    // Alternating warm braziers thank the player on the second descent.
    for(let j=0;j<9;j++){
      const X=(j%2?1:-1)*2.21-.56,Z=-2.7-j*1.29,b=h(X,Z);
      loft(X,b-.23,Z,[[0,.27],[.53,.129],[.68,.37],[.83,.4]],[ink,brass,oak],7);
      if(lit||j===0||j===8)gem(X,b+.87,Z,.166,lit?cream:violet,8);
    }
    // A monumental tuning fork grows from the centre of the resonator.
    const [u,v,w]=site('bell');
    loft(u,v,w,[[0,1.1],[.19,1.13],[.49,.89],[.81,.38],[1.47,.24]],[ink,brass,0x52437a,brass],12);
    for(const i of pairs){
      line([[u,v+1.46,w],[u+i*.58,v+1.62,w],[u+i*.73,v+2.07,w],[u+i*.73,v+4.13,w]],.125,brass,.51,7);
      gem(u+i*.73,v+4.17,w,.177,mint,7);
    }
    group('resonance');gem(u,v+2.35,w,.211,violet,7,.73,'resonanceglow');group();
    // A pair of lit niches frame the fork, leaving the vault wheel in shadow.
    for(const i of pairs){
      const x=3.63*i,z=-18.24,y=h(x,z);
      loft(x,y-.22,z,[[0,.28],[.39,.14],[.68,.37],[.79,.4]],[ink,brass,0x744958],7);
      gem(x,y+.73,z,.188,i<0?amber:mint,6);
      glow(x,y+.18,z+.19,1.64,i<0?amber:ice,.32);
    }
    for(let i=0;i<5;i++){
      const z=-22.4-i*2.52,x=-10+max(z+27,0)*.24,Y=h(x,z);
      for(const sign of pairs){
        const p=Array.from({length:10},(_,j)=>{
          const a=j*PI/18;
          return [x+sign*2.88*cos(a),Y-.38+5.23*sin(a),z-.61*sin(a*2)];
        });
        for(let j=0;j<9;j++)rod(p[j],p[j+1],.32-j*.025,0xb7b9db,.295-j*.025,7,.42);
        gem(...p[2],.145,cream,5);
      }
      gem(x,Y+4.89,z,.21,amber,5);
    }
    const [D,E,F]=site('bones');
    post(D,E-.1,F,.113,2.01,brass,.066,7);
    lantern(D,E+1.88,F,.82);
    // Mirror pool and the lamplight reflected in its mineral rim.
    const [A,B,C]=site('flame');
    for(let i=0;i<25;i++){
      const point=(j,k)=>[A+k*2.35*cos(tau*j/25),B+.045,C+k*1.79*sin(tau*j/25)];
      tri([A,B+.045,C],point(i,1),point(i+1,1),i%3?0x122349:0x193459,.6,[0,1,0]);
      rod(point(i,.81),point(i+1,.81),.019,0x3f79ab,.018,4,.85);
    }
    for(let i=0;i<13;i++){
      const a=i*tau/13,x=A+2.84*cos(a),z=C+2.23*sin(a);
      if(x<A)continue;
      const y=h(x,z),H=r(.52,1.87);
      loft(x,y-.22,z,[[0,.36],[H,.22,.17,.16],[H+.44,.019,.019,.2]],[0x504796,0x9272b1],5,.63);
    }
    if(s.trails.lamp<2){
      group('driftLamp');
      lantern(A,B+1.22,C,1.46,mint);
      line([[A-.29,B+1.47,C],[A-.15,B+2,C],[A+.14,B+2,C],[A+.29,B+1.47,C]],.037,brass);
      group();
    }else gem(A,B+.11,C,.13,violet);
    for(let i=0;i<186;i++){
      const x=r(-16,17),z=r(-49,6),d=edge(x,z);
      if(d<.2||d>1.17)continue;
      const y=h(x,z),H=r(.15,.55);
      post(x,y-.04,z,.044,H,0x515c88,.026,5);
      ball(x,y+H,z,.19,.113,.18,i%2?mint:violet,.81,6);
      glow(x,y+H,z,.74,violet,.48);
    }
    group('motes');
    for(let i=0;i<250;i++){
      const x=r(-14.5,17),z=r(-48,4);
      if(edge(x,z)>0)gem(...at(x,z,r(.36,4.25)),.027,i%3?ice:cream,0);
    }
    group();
  }
  function build(s){
    const a=builder(s);
    if(a.id!=='cave')a.sky();
    a.terrain();a.waylights();
    ({jungle,snow:winter,cave:caverns})[a.id](a);
    return a.finish();
  }
  function motion(s,t){
    const pillow=[0,.087*sin(t*1.58),0],spark=[0,.088*sin(t*2.4),0];
    const ring=[.29*sin(t*2.6),.33*cos(t*1.3),0];
    return {tish:[0,(s.trails.leaf===3?.017:.054)*sin(t*2.1),0],pillow,pillowglow:pillow,
      flag:[0,(s.trails.signal?.036:.096)*sin(t*3),0],wick:spark,wickglow:spark,
      resonance:ring,resonanceglow:ring,driftLamp:[.13*cos(t),.13*sin(t*1.86),0]};
  }
  // Skip entire instrument meshes behind the eye, even on a wide landscape phone.
  function visibility(s,cam,offsets,w,h){
    if(T.kind(s)!=='jungle')return;
    const {fwd}=View.frame(cam,w,h);
    for(const k of Object.keys(Garden.zones)){
      const [x,z]=T.origin(k),y=T.plans.jungle.nodes[k][3];
      if((x-cam[0])*fwd[0]+(y+2-cam[1])*fwd[1]+(z-cam[2])*fwd[2]< -11)offsets['deck_'+k]=false;
    }
  }
  return {build,motion,visibility};
})();
