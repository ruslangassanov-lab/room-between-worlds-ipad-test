// Metric plans. A node is a standing place, not a scene transition. X east, -Z north.
// A corridor is the union of swept discs. All three walks share the same triangulated
// height field for feet, the ground surface, line of sight and taps.
globalThis.Tracks=(()=>{
  'use strict';
  const {min,max,sin,cos,hypot,atan2,abs,floor,ceil}=Math;
  const clamp=(n,a=0,b=1)=>max(a,min(b,n)),sq=n=>n*n;
  const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
  const empty=()=>({cave:false,high:false,leaf:0,parcel:0,lamp:0,signal:false,pin:''});
  const kind=s=>s.scene==='garden'?'jungle':s.scene==='market'?'snow':
    s.scene==='beyond'&&s.trails?.cave?'cave':'';
  // x,z, clearing radius, datum, title. On the six decks the original prop
  // origins are 3.6 m north of this point (the first one is still at 0,0).
  const plans={
    jungle:{
      bounds:[-32,21,-67,13],
      nodes:{
        pier:[0,3.6,7.7,0,'Корневая пристань'],
        cove:[-18,-9,7.6,.35,'Бухта шёпота'],
        nest:[10,-9,3.3,3.25,'Гнездо Тиши'],
        crown:[0,-21,7.7,6.1,'Город в кронах'],
        bank:[-18,-33,7.8,1.3,'Речной архив'],
        glass:[4,-42,7.9,3.7,'Лунная оранжерея'],
        delta:[-16,-54,7.7,.1,'Устье имён']
      },
      roads:[
        ['pier','cove',4.2,[-7,2],[-12,-1]],
        ['pier','nest',3.3,[5,2],[9,-3]],
        ['nest','crown',2.2,[8,-15],[5,-19]],
        ['cove','crown',3.6,[-12,-11],[-8,-16]],
        ['crown','bank',3.4,[-6,-21],[-11,-26]],
        ['crown','glass',2.5,[6,-22],[11,-30],[10,-37]],
        ['bank','glass',3.7,[-11,-34],[-5,-38]],
        ['bank','delta',3.6,[-23,-35],[-24,-43],[-20,-50]],
        ['cove','bank',1.8,[-22,-10],[-23,-20],[-22,-28]]
      ]
    },
    snow:{
      bounds:[-33,33,-79,14],
      nodes:{
        market:[0,4.94,5.1,0,'Снежный торг'], street:[0,-12,4.9,0,'Улица фонарей'],
        rail:[0,-25,7.6,.4,'Переезд'], ridge:[-15,-43,9.3,7.9,'Волчий гребень'],
        mere:[15,-43,10.4,-1.7,'Озеро подо льдом'], north:[0,-63,9.8,2.1,'Северная станция']
      },
      roads:[
        ['market','street',3.2,[0,-3]],['street','rail',4.6,[1,-18]],
        ['rail','ridge',8.4,[-10,-32]],['rail','mere',8.9,[10,-32]],
        ['ridge','north',8.2,[-11,-54]],['mere','north',8.8,[11,-54]]
      ]
    },
    cave:{
      bounds:[-22,25,-57,12],
      nodes:{
        mouth:[0,2,5.5,0,'Лестница галёрки'], hall:[0,-13,7.3,-4.5,'Зал отголосков'],
        bridge:[-10,-27,4.2,-2.3,'Поющие рёбра'], dark:[12,-28,6.7,-9.6,'Чёрная заводь'],
        lock:[0,-45,6.8,-4.1,'Ворота сейфа']
      },
      roads:[
        ['mouth','hall',3.5,[-1,-5]],['hall','bridge',2.7,[-8,-20]],
        ['hall','dark',2.8,[7,-17],[11,-21]],
        ['bridge','lock',2.6,[-10,-35],[-4,-42]],['dark','lock',3.4,[14,-36],[8,-42]]
      ]
    }
  };
  const pads={jungle:['pier','cove','crown','glass','bank','delta']};
  function origin(z){
    const [x,t]=plans.jungle.nodes[z];
    return [x,t-3.6];
  }
  // Body clearances include a 22 cm margin; maintain the old approach aisle.
  // Rectangles are centre/half extents. A missing fourth entry denotes a disc.
  const barriers={
    pier:[[-2.81,-.96,1.32,2.08],[-.94,.45,.82],[.61,-.81,1.23,.58],[2.78,-1.29,.89],[-.18,-2.36,.45]],
    cove:[[-2.16,-.87,1.54,.87],[.56,-1.41,1.33,.55],[2.62,-1.65,.62]],
    crown:[[-2.09,-1.66,1.04],[.13,-1.32,1.7,.52],[2.28,-.99,.65]],
    glass:[[0,-1.37,1.51,.59],[2.77,-1.55,.8],[-2.54,-1.31,.74]],
    bank:[[-2.46,-1.48,.88],[.11,-1.66,2,.99],[0,-3.3,1.94,.62],[2.54,-1.1,.71]],
    delta:[[-2.72,-.9,1.36,2.14],[.66,.26,.81],[0,-5,2.46,.86]]
  };
  const furniture={
    jungle:[[11.5,-9.7,1.16],[-13.4,-8.6,1.18],[-5,-28,.83],[4,-30,.83],[-4,-14,.83],[3,-12,.83],[-11,-20,.83]],
    snow:[[-2.8,-1.77,2.06,1.88],[3.38,-2,1.46,2.86],[-1.42,-.19,1.04,1.4],
      [-3,.34,.65],[1.84,.1,.76],[1.53,-1.6,.53],[0,-68,6.68,3.04],
      [-2.26,-64,.9],[2.65,-64.7,.94],[3.55,-24.6,.65],[-17,-43.5,1.18],[17,-44.3,1.08],
      [-3.23,-11.9,.78],[0,-42,6.9]],
    cave:[[-2,-.12,.88],[2,-11.4,1.32],[14,-29,.9],[0,-48.3,3.2,.61],[0,6.05,3.1,.55],[-11.8,-27,.61]]
  };
  for(const z of pads.jungle){
    const [x,t]=origin(z);
    for(const [a,b,...rest] of barriers[z])furniture.jungle.push([x+a,t+b,...rest]);
    if(z==='glass'){
      for(let j=0;j<6;j++)furniture.jungle.push([x+5.73*cos(j*Math.PI/3),t-1+5.73*sin(j*Math.PI/3),.52]);
    }else if(z!=='delta')for(const i of [-1,1])furniture.jungle.push([x+3.99*i,t-2.27,.4]);
  }
  for(let i=0;i<5;i++){
    const z=-22.4-i*2.52,x=-10+max(z+27,0)*.24;
    for(const sign of [-1,1])furniture.cave.push([x+sign*2.77,z-.29,.68]);
  }
  for(let i=0;i<13;i++){
    const a=Mesh.tau*i/13,x=14+2.84*cos(a),z=-29+2.23*sin(a);
    if(x>=14)furniture.cave.push([x,z,.56]);
  }
  for(const i of [-1,1]){
    for(const z of [-8,-14,-19])furniture.snow.push([i*2.83,z,.48]);
    for(const z of [-8,-13,-18])furniture.snow.push([i*6.6,z,2.89,2.52]);
  }
  for(const [id,p] of Object.entries(plans)){
    p.segments=[];
    for(const [a,b,width,...via] of p.roads){
      const road=[p.nodes[a],...via,p.nodes[b]];
      for(let j=1;j<road.length;j++){
        const [x,z]=road[j-1],[u,v]=road[j],dx=u-x,dz=v-z;
        p.segments.push({x,z,dx,dz,width,l2:dx*dx+dz*dz,a,b});
      }
    }
    p.spots=Object.entries(p.nodes);
    p.props=furniture[id];
  }
  function section(id,x,z,boat=true){
    let edge=-200,path=200;
    const plan=plans[id];
    for(const [key,[a,b,r]] of plan.spots){
      const d=Math.sqrt(sq(x-a)+sq(z-b+(id==='jungle'&&key!=='nest'?1.5:0)));
      edge=max(edge,r-d);
    }
    for(const q of plan.segments){
      if(!boat&&q.a==='cove'&&q.b==='bank')continue;
      const t=clamp(((x-q.x)*q.dx+(z-q.z)*q.dz)/q.l2);
      const d=Math.sqrt(sq(x-q.x-q.dx*t)+sq(z-q.z-q.dz*t));
      path=min(path,d);
      edge=max(edge,q.width-d);
    }
    if(id==='snow'){
      if(z> -4)edge=min(edge,7.85-z,4.34-abs(x));
      edge=min(edge,hypot(x,z+42)-6.65);
    }
    return {edge:edge+.26*sin(.74*x+.49*z)*cos(z*.91),path};
  }
  function elevation(id,x,z){
    if(id==='snow'){
      const d=-z;
      return .4*smooth((d-17)/6)+1.7*smooth((d-28)/29)+
        (9.88*smooth((11-x)/22)-3.03)*smooth((d-27)/15)*smooth((60-d)/16)+
        smooth((d-26)/7)*smooth((60-d)/6)*(.32*sin(x*.53+z*.27)+.19*sin(z*.82-x*.05))+
        9.1*smooth((6.94-hypot(x,z+42))/6);
    }
    let numerator=0,denominator=0;
    for(const [key,[a,b,r,h]] of plans[id].spots){
      const d=hypot(x-a,z-b+(id==='jungle'&&key!=='nest'?1.5:0));
      const flat=id==='jungle'&&key!=='nest'?6.62:r*.48;
      if(d<flat)return h;
      const k=1/sq(.22+d-flat);
      numerator+=h*k;denominator+=k;
    }
    return numerator/denominator;
  }
  // Cached integer samples. Interpolate the same diagonal used by Landscape.
  const grids=new Map();
  function grid(id,boat){
    const tag=id+(id==='jungle'&&boat?'+':'');
    if(grids.has(tag))return grids.get(tag);
    const [l,r,n,b]=plans[id].bounds,w=r-l+1;
    const ix=(x,z)=>x-l+(z-n)*w,points=[];
    for(let z=n;z<=b;z++)for(let x=l;x<=r;x++){
      const {edge,path}=section(id,x,z,boat);
      let h=elevation(id,x,z);
      if(id==='jungle')h-=smooth((-.55-edge)/2.25)*(h+1.9);
      if(id==='snow')h+=smooth((.25-edge)/4)*(3+1.2*sin(x*.62+z*.27));
      points.push({x,z,h,edge,path});
    }
    const at=(x,z)=>points[ix(x,z)];
    function height(x,z){
      const a=clamp(floor(x),l,r-1),c=clamp(floor(z),n,b-1),u=x-a,v=z-c;
      const h=at(a,c).h,k=at(a+1,c+1).h;
      return h+(k-h)*min(u,v)+abs(u-v)*((u>v?at(a+1,c):at(a,c+1)).h-h);
    }
    const g={l,r,n,b,points,w,ix,at,height};
    grids.set(tag,g);
    return g;
  }
  const boat=s=>!!(s.garden?.done.choir&&s.garden.done.shade);
  const surface=s=>grid(kind(s),boat(s));
  function clear(s,x,z,margin=0){
    const id=kind(s),p=plans[id];
    if(!p||!Number.isFinite(x)||!Number.isFinite(z))return false;
    const [l,r,n,b]=p.bounds;
    if(x<=l||x>=r||z<=n||z>=b||section(id,x,z,boat(s)).edge<.43+margin)return false;
    for(const [a,t,w,d] of p.props){
      if(d?abs(a-x)<w+margin&&abs(t-z)<d+margin:sq(a-x)+sq(t-z)<sq(w+margin))return false;
    }
    return true;
  }
  const eyes=(s,x,z)=>surface(s).height(x,z)+(s.trails.high?(kind(s)==='cave'?7.4:10.4):1.58);
  function camera(s,x,z,yaw=0,pitch=-.065){
    return [x,eyes(s,x,z),z,yaw,s.trails.high?-.65:pitch,s.trails.high?69:64];
  }
  function spawn(s,k){
    const id=kind(s),[x,z]=plans[id].nodes[k];
    if(id==='cave'&&k==='mouth')return camera(s,.34,3.8,-.25,-.16);
    return camera(s,x,z,id==='cave'&&k==='lock'?Math.PI:0);
  }
  function preset(s){
    const id=kind(s);
    if(id==='cave')return spawn(s,s.passage.zone==='vault'?'lock':'mouth');
    const base=View.poses[s.view],out=base.slice();
    if(id==='jungle'){
      const [x,z]=origin(s.garden.zone);
      out[0]+=x;out[2]+=z;
    }
    if(!clear(s,out[0],out[2]))return spawn(s,id==='snow'?'market':s.garden.zone);
    out[1]=eyes(s,out[0],out[2]);
    return out;
  }
  const pos=s=>s.camera||preset(s);
  function safe(s,c){
    return clear(s,c[0],c[2])&&abs(c[1]-eyes(s,c[0],c[2]))<.0001;
  }
  function walk(s,cam,x,z,slide=true){
    const out=cam.slice(),dist=hypot(x-cam[0],z-cam[2]);
    if(!Number.isFinite(dist))return out;
    const steps=max(1,ceil(dist/.1)),dx=(x-cam[0])/steps,dz=(z-cam[2])/steps;
    for(let i=0;i<min(steps,120);i++){
      const u=out[0]+dx,v=out[2]+dz;
      if(clear(s,u,v)){out[0]=u;out[2]=v;}
      else if(slide&&dx&&clear(s,u,out[2]))out[0]=u;
      else if(slide&&dz&&clear(s,out[0],v))out[2]=v;
      else break;
    }
    out[1]=eyes(s,out[0],out[2]);
    return out;
  }
  function hit(s,c,ray){
    const g=surface(s);
    for(let t=.12;t<24;t+=.12){
      const x=c[0]+t*ray[0],z=c[2]+t*ray[2];
      if(c[1]+t*ray[1]<=g.height(x,z)||hypot(x-c[0],z-c[2])>8)return t;
    }
    return 8;
  }
  function nearest(s,c=pos(s)){
    let best=Infinity,key='';
    for(const [n,[x,z]] of plans[kind(s)].spots){
      const d=hypot(c[0]-x,c[2]-z);
      if(d<best){key=n;best=d;}
    }
    return {key,d:best};
  }
  const here=(s,c)=>nearest(s,c).key;
  function unlocked(s,k){
    if(kind(s)!=='jungle'||k==='nest')return true;
    const seen=new Set(['pier']);
    for(const n of seen)for(const [to,lock] of Garden.exits(s.garden,n)){
      if(Garden.openRoad(s.garden,lock))seen.add(to);
    }
    return seen.has(k);
  }
  function land(s,camera){
    const next={...s,camera};
    if(kind(s)){
      const {key,d}=nearest(s,camera);
      if(kind(s)==='jungle'&&key!=='nest'&&d<=7.6&&key!==s.garden.zone&&unlocked(s,key)){
        const garden={...s.garden,zone:key,panel:'',drawer:'',line:0};
        if(!garden.visited.includes(key))garden.visited=[...garden.visited,key];
        next.garden=garden;next.view='garden';
      }
      if(s.trails.pin===key&&d<2.8)next.trails={...s.trails,pin:''};
    }
    return next;
  }

  // A pickup and its return live on the ticket, independently of crystal receipts.
  // 0 unseen, 1 commissioned, 2 in hand, 3 returned (one permanent stamp).
  const marks={
    jungle:{
      tish:['cove',-13.4,-8.6,.96,'Тишь · пустая колыбель'],
      feather:['nest',11.5,-9.7,1.3,'Лист-подушка']
    },
    snow:{
      freight:['market',-1.42,.02,1.58,'Сугроб · потерянный адрес'],
      box:['street',-3.23,-11.9,1.35,'Почтовый ящик'],
      switcher:['rail',3.55,-24.6,1.7,'Семафор'],
      vane:['ridge',-17,-43.5,1.48,'Флюгер'],
      floe:['mere',17,-44.3,1.24,'Ледяное окно'],
      signal:['north',-2.26,-64,1.6,'Дежурный станции'],
      bundle:['north',2.65,-64.7,1.15,'Жёлтая посылка']
    },
    cave:{
      loftExit:['mouth',0,5.87,1.6,'Лестница на галёрку'],
      wick:['mouth',-2,-.12,1.32,'Смотрительница фитилей'],
      bell:['hall',2,-11.4,1.55,'Камертон'],
      bones:['bridge',-11.8,-27,1.56,'Костяной указатель'],
      flame:['dark',14,-29,1.16,'Затонувшая лампа'],
      vaultExit:['lock',0,-48.12,1.6,'Дверь сейфа']
    }
  };
  const names=Object.assign({},...Object.values(marks));
  function nearby(s,k,c=pos(s)){
    const info=marks[kind(s)]?.[k];
    return !!info&&hypot(c[0]-info[1],c[2]-info[2])<5.7;
  }
  function targets(s){
    const id=kind(s),c=pos(s),g=surface(s),out={};
    const {key,d}=nearest(s,c);
    if(id==='jungle'&&key===s.garden.zone&&d<7.7){
      const [x,t]=origin(key);
      for(const k of Garden.spotKeys[key]){
        if(!Garden.visible(s.garden,k))continue;
        const [u,h,v]=Scenes.markers[key][k];
        out[k]=[x+u,plans.jungle.nodes[key][3]+h,t+v,.53,.61,.53];
      }
    }
    if(id==='snow'&&key==='market'&&d<=8){
      out.customs=[s.sent?-1.596:-1.22,1.24,s.sent?.41:.06,.73,1.15,.59];
      out.post=[-2.773,1.45,-1.03,1.31,1.24,.7];
      out.platform=Quest.reward(s,'market.tickets')?[2.42,1.58,.24,.315,.45,.28]:[3.378,1.352,-.537,1,1.4,1.1];
    }
    for(const [k,[,x,z,y]] of Object.entries(marks[id])){
      if(k==='freight'||k==='bundle'&&s.trails.parcel>=2||!nearby(s,k,c))continue; // shared with the customs dialogue
      out[k]=[x,g.height(x,z)+y,z,.67,.91,.65];
    }
    return out;
  }
  const routeID=s=>kind(s)==='jungle'?'leaf':kind(s)==='snow'?'parcel':'lamp';
  const caveGate=s=>s.scene==='beyond'&&s.passage?.done.sight&&['loft','vault'].includes(s.passage.zone);
  function destination(s){
    const t=s.trails,id=kind(s);
    if(t.pin)return t.pin;
    if(id==='snow')return t.parcel===1?'north':'market';
    if(id==='cave')return t.lamp===1?'dark':t.lamp===2?'mouth':s.passage.zone==='vault'?'mouth':'lock';
    const g=s.garden;
    if(t.leaf===1)return 'nest';
    if(t.leaf===2)return 'cove';
    if(!g.done.shade||!(g.heard&1))return 'pier';
    if(!(g.heard&4))return 'crown';
    if(!(g.heard&2))return 'bank';
    if(!g.done.song)return 'crown';
    if(!g.done.glass||!(g.evidence&1))return 'glass';
    return g.done.tags?'delta':'bank';
  }
  function objective(s,k){
    const g=s.garden,t=s.trails;
    if(kind(s)==='snow')return ({north:t.signal?'bundle':'signal',market:t.parcel===2?'customs':!s.manifest?'post':s.sent?'platform':'customs',ridge:'vane',mere:'floe',rail:'switcher',street:'box'})[k];
    if(kind(s)==='cave')return ({mouth:t.lamp===2?'wick':'loftExit',lock:'vaultExit',bridge:'bones',hall:'bell',dark:'flame'})[k];
    return ({pier:g.done.shade?'call':'shade',cove:'tish',nest:'feather',crown:g.heard&4?'song':'call',
      bank:!(g.heard&2)?'call':!(g.evidence&2)?'reed':!(g.evidence&4)?'scars':'tags',
      glass:g.done.glass?'iva':'glass',delta:g.done.route?'end':'route'})[k];
  }
  // Breadth-first flow over the actual walkable grid. Used for bearing only.
  // A bearing turns the head, never moves the player or bypasses an obstruction.
  let flow;
  function bearing(s,c=pos(s),goal=destination(s)){
    const id=kind(s),g=surface(s),[x,z]=plans[id].nodes[goal];
    const range=hypot(x-c[0],z-c[2]);
    if(!flow||flow.grid!==g||flow.goal!==goal){
      const dist=new Int16Array(g.points.length).fill(-1),next=new Int16Array(g.points.length).fill(-1),q=[];
      const origin=g.ix(Math.round(x),Math.round(z));
      dist[origin]=0;q.push(origin);
      for(let j=0;j<q.length;j++){
        const a=q[j];
        for(const k of [a-1,a+1,a-g.w,a+g.w]){
          if(dist[k]!==-1)continue;
          const p=g.points[k];
          if(clear(s,p.x,p.z,.32)){dist[k]=dist[a]+1;next[k]=a;q.push(k);}
          else dist[k]=-2;
        }
      }
      flow={grid:g,goal,dist,next};
    }
    let best=Infinity,index=-1;
    const px=Math.round(c[0]),pz=Math.round(c[2]);
    const visible=(u,v)=>{
      const dx=u-c[0],dz=v-c[2],n=ceil(hypot(dx,dz)/.16);
      for(let j=1;j<n;j++)if(!clear(s,c[0]+dx*j/n,c[2]+dz*j/n,min(.22,j*.036)))return false;
      return true;
    };
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      const u=px+i,v=pz+j;
      if(u<=g.l||u>=g.r||v<=g.n||v>=g.b)continue;
      const d=flow.dist[g.ix(u,v)];
      if(d<0)continue;
      const score=d+1.12*hypot(c[0]-u,c[2]-v);
      if(score>=best)continue;
      if(visible(u,v)){index=g.ix(u,v);best=score;}
    }
    for(let j=0;j<6&&flow.next[index]>=0;j++){
      const k=flow.next[index],p=g.points[k];
      if(!visible(p.x,p.z))break;
      index=k;
    }
    const {x:u,z:v}=g.points[index]||{x,z};
    const focus=range<2.8&&targets(s)[objective(s,goal)];
    const yaw=focus?atan2(focus[0]-c[0],c[2]-focus[2]):range<2.8?0:atan2(u-c[0],c[2]-v);
    return {yaw,range,goal};
  }
  function change(s,action){
    const id=kind(s),t=s.trails;
    const set=(props,cam=s.camera)=>({...s,camera:cam,trails:{...t,...props}});
    if(action==='enter'&&!id&&caveGate(s)&&!s.passage.panel)
      return {...set({cave:true,high:false,pin:''},null),view:'approach'};
    if(!id)return s;
    if(action==='look'){
      const c=pos(s).slice(),n=set({high:!t.high},c);
      c[1]=eyes(n,c[0],c[2]);c[4]=t.high?-.075:-.64;c[5]=t.high?64:69;
      return n;
    }
    const plan=plans[id],c=pos(s);
    if(action==='face'||action.startsWith('aim.')){
      const goal=action==='face'?destination(s):action.slice(4);
      if(!Object.hasOwn(plan.nodes,goal))return s;
      const {yaw}=bearing(s,c,goal);
      return set(action==='face'?{}:{pin:goal},camera(s,c[0],c[2],yaw));
    }
    if(action==='unpin')return set({pin:''});
    if(action.startsWith('step.')){
      const k=action.slice(5);
      if(!adjacent(s).includes(k))return s;
      return land(s,spawn(s,k));
    }
    if(id==='cave'){
      if(action==='surface')return {...set({cave:false,high:false,pin:''},null),view:'approach'};
      if(['loftExit','vaultExit'].includes(action)&&nearby(s,action)){
        const zone=action==='loftExit'?'loft':'vault';
        const passage=s.passage.zone===zone?s.passage:Passage.change(s.passage,'go',zone,s.keeper);
        if(passage.zone===zone)return {...set({cave:false,high:false,pin:''},null),view:'approach',passage};
      }
    }
    if(!nearby(s,action))return s;
    if(action==='signal'&&!t.signal)return set({signal:true,pin:''});
    const route=routeID(s),progress=t[route];
    const [giver,item]=({leaf:['tish','feather'],parcel:['freight','bundle'],lamp:['wick','flame']})[route];
    if(action===giver&&(progress===0||progress===2))return set({[route]:progress+1,pin:''});
    if(action===item&&progress<2&&(id!=='snow'||t.signal))return set({[route]:2,pin:''});
    return s;
  }
  function adjacent(s){
    const k=here(s);
    return plans[kind(s)].roads.filter(([a,b])=>(a===k||b===k)&&(a!=='cove'||b!=='bank'||boat(s)))
      .map(([a,b])=>a===k?b:a);
  }
  function valid(s){
    const t=s.trails;
    if(!t||typeof t!=='object'||Array.isArray(t)||Object.keys(t).length!==7||
       !['cave','signal','high'].every(k=>typeof t[k]==='boolean')||
       !['leaf','parcel','lamp'].every(k=>Number.isInteger(t[k])&&t[k]>=0&&t[k]<=3)||
       typeof t.pin!=='string'||t.pin&&(!kind(s)||!Object.hasOwn(plans[kind(s)].nodes,t.pin))||
       t.high&&(!kind(s)||!s.camera)||t.cave&&(!caveGate(s)||s.passage.panel||s.view!=='approach')||
       t.lamp&&(!s.passage||t.lamp!==3&&!s.passage.done.sight)||t.leaf&&!s.garden||(t.signal||t.parcel)&&!s.keeper||
       t.parcel>=2&&!t.signal)return false;
    return true;
  }
  function transition(s,next,action){
    const t=s.trails;
    const changed=s.scene!==next.scene||action==='again'||action==='late'&&t.cave;
    if(changed||!next.camera&&(t.pin||t.high)){
      next.trails={...t,high:false,pin:'',cave:changed?false:t.cave};
      if(action==='again'&&t.lamp!==3)next.trails.lamp=0;
      if(changed)next.camera=null;
    }
    return next;
  }
  function upgrade(s){
    if('trails' in s)return null;
    const n={...s,trails:empty()};
    if(!kind(n)||!s.camera)return n;
    // Validate the old local pose before rebasing it. Never reinterpret a
    // malformed import as a request to move to a convenient default.
    if(!Stage.safeCamera(s,s.camera,true))return null;
    const c=s.camera.slice();
    if(s.scene==='garden'){
      const [x,z]=origin(s.garden.zone);
      c[0]+=x;c[2]+=z;
    }
    if(!clear(n,c[0],c[2])){
      const base=preset(n);
      c[0]=base[0];c[2]=base[2];
    }
    c[1]=eyes(n,c[0],c[2]);n.camera=c;
    return n;
  }
  const key=s=>{
    const id=kind(s),t=s.trails;
    const revision=id==='jungle'?[...Object.keys(s.garden.done).filter(k=>s.garden.done[k]),
      s.garden.complete,s.garden.heard,!!Quest.reward(s,'garden.voices'),t.leaf]:
      id==='snow'?[s.sent,!!Quest.reward(s,'market.tickets'),t.signal,t.parcel,!!s.frostMail]:[t.lamp,s.passage.names];
    return [id,...revision].join(',');
  };
  return {kind,empty,valid,transition,upgrade,plans,origin,section,surface,clear,eyes,walk,hit,
    safe,camera,spawn,preset,pos,nearest,here,land,marks,names,unlocked,targets,nearby,boat,
    caveGate,destination,objective,routeID,bearing,change,adjacent,key};
})();
