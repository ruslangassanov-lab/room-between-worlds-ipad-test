// The paper ticket. All moves, including those on optional boards, pass through this reducer.
(() => {
'use strict';
const zones={
  fold:'Причал складок',souk:'Рынок теней',flats:'Стеклянный плёс',
  roof:'Город на крышах',kiln:'Печь семи ветров',span:'Поющий пролёт',
  landing:'Пристань свечей',lane:'Переулок ставен',loft:'Галёрка',
  vault:'Сейф под креслами',court:'Площадь подписей',dial:'Изнанка часов',terminus:'Второй перрон'
};
const desert=z=>Object.keys(zones).indexOf(z)<6;
const roads=[
  ['fold','souk'],['fold','flats'],['souk','flats'],['flats','roof','survey'],
  ['souk','roof','relay'],['roof','kiln','relay'],['kiln','span','press'],
  ['fold','roof','kite'],['fold','span','fair'],['flats','kiln','rest'],
  ['span','landing','wind'],['landing','lane'],['lane','loft','lights'],
  ['loft','vault','sight'],['vault','court','names'],['landing','vault','registry'],
  ['lane','court','sign'],['loft','court','seal'],['landing','loft','cat'],
  ['court','dial','sort'],['dial','terminus','film'],['landing','terminus','film']
];
const exits=(s,z=s.zone)=>roads.filter(([a,b,k])=>(a===z||b===z)&&
  (!k||s.done[k]||s.wind===k||s.names===k||k==='wind'&&s.wind||k==='names'&&s.names))
  .map(([a,b])=>a===z?b:a);
const parts={
  fold:['skiff','chart','silk'],souk:['baker','west','kite','case'],flats:['east','survey','rill'],
  roof:['singer','relay','score'],kiln:['smith','press','stamp'],span:['skiff','cross','horn'],
  landing:['boat','charter','post'],lane:['scribe','lights','cat','mail'],loft:['singer','sight','bill'],
  vault:['scribe','registry','stub','ledger'],court:['boat','sort','silk','code'],
  dial:['keeper','film','shard'],terminus:['seed','point','wire','keeper','silk']
};
const speakers=['skiff','silk','baker','rill','singer','smith','boat','scribe','keeper'];
const docs=['chart','west','east','score','stamp','charter','mail','bill','stub','code','shard'];
const needs={survey:['chart','west','east'],relay:['score'],press:['stamp'],lights:['charter'],
  sight:['bill'],registry:['mail','bill','stub'],sort:['code'],film:['shard'],post:['mail'],case:['west']};
const titles={survey:'Карта под песком',relay:'Крыши поют',press:'Форма для ветра',cross:'На одном дыхании',
  kite:'Кит без моря',case:'Дело о свисте',lights:'Городская сеть',sight:'Из ложи мэра',
  registry:'Имена напрокат',sort:'Голоса по ящикам',film:'Монтажная',cat:'Кот в негативе',post:'Письмо в никуда',
  seed:'Семя сада',wire:'Обратная жила',point:'Стрелка времени'};
const boards=()=>({
  survey:[],relay:[0,0,0,0,0,0],press:[0,0,-1,-1,-1,-1,-1],cross:[],kite:[],case:[0,0],
  lights:Array(10).fill(0),sight:Array(16).fill(0),registry:Array(8).fill(0),
  sort:[],film:[],cat:[0,0,0,0,0,0,0,0,0],post:[],seed:[0,0,0],wire:[0,0],point:[0]
});
const all=f=>Object.fromEntries(Object.keys(titles).map(k=>[k,f(k)]));
const fresh=()=>({version:1,zone:'fold',visited:['fold'],panel:'',line:0,read:[],boards:boards(),
  hints:all(()=>0),undo:all(()=>[]),done:all(()=>false),wind:'',names:'',reply:'',heard:false,
  preview:'',ending:'',album:[]});
const copy=s=>JSON.parse(JSON.stringify(s));
const has=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
const int=(n,m)=>Number.isInteger(n)&&n>=0&&n<=m;
const vec=(a,n,m)=>Array.isArray(a)&&a.length===n&&a.every(v=>int(v,m));
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const setOf=(a,items)=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(k=>items.includes(k));
const fields=(s,base)=>!!s&&typeof s==='object'&&!Array.isArray(s)&&same(Object.keys(s).sort(),Object.keys(base).sort());
const choice={wind:['fair','rest'],names:['sign','seal'],reply:['send','keep']};
const story=['survey','relay','press','cross','wind','lights','sight','registry','names','sort','film'];
const task=s=>story.find(k=>!(s.done[k]||s[k]))||(s.ending?'coda':'point');
// The whale and the cat open scenic shortcuts ahead of the story. Players can
// examine the next machine early, but need the previous result to certify it.
const prerequisite=(s,k)=>k==='relay'&&!s.done.survey?'survey':k==='sight'&&!s.done.lights?'lights':'';
const location=k=>Object.keys(parts).find(z=>parts[z].includes(k==='wind'?'horn':k==='names'?'ledger':k));
const ready=(s,k)=>(needs[k]||[]).every(doc=>s.read.includes(doc));
const length=path=>[...path].reduce((n,c)=>n+(c==='С'?1:2),0); // glass, sand
const gauges=[[5,5,10],[7,3,6]];
const measure=n=>[0,4].map(x=>Math.abs(n%5-x)+2*Math.floor(n/5));
// Each fork has two outlets. A coil delays BOTH arrivals equally.
const forks=[['СП','С'],['П','СП'],['СП','П']];
const second=[5,8,6];
function relay(b){
  return [0,1,2].map(i=>forks[b[2*i]].map(p=>length(p)+b[2*i+1]));
}
// Local coordinates are rotated about a corner and rebased to the bounding box.
const tiles=[[0,1,2,5],[0,1,5,10],[1,6,10,11],[0,1,2,6],[0,5,6,7]];
const holes=[6,7,17,23,24];
function shape(i,r){
  const points=tiles[i].map(n=>{
    let x=n%5,y=Math.floor(n/5);
    for(let j=0;j<r;j++)[x,y]=[-y,x];
    return [x,y];
  });
  const a=Math.min(...points.map(p=>p[0])),b=Math.min(...points.map(p=>p[1]));
  return points.map(([x,y])=>[x-a,y-b]);
}
function mould(b){
  const cells=Array(25).fill(0);
  for(const n of holes)cells[n]=-1;
  for(let i=0;i<5;i++){
    const v=b[i+2];if(v===-1)continue;
    const x=v%5,y=Math.floor(v%25/5);
    for(const [u,w] of shape(i,Math.floor(v/25))){
      const n=x+u+(y+w)*5;
      if(u+x>4||y+w>4||cells[n])return null;
      cells[n]=i+1;
    }
  }
  return cells;
}
const costs=[1,2,4,7,11];
function crossing(b){
  let bank=0,time=0;
  for(const [i,mask] of b.entries()){
    if(!int(mask,31)||!mask||((i%2?bank:~bank)&mask)!==mask)return null;
    const group=costs.filter((_,j)=>mask>>j&1);
    if(group.length>2)return null;
    bank^=mask;time+=Math.max(...group);
    if(time>23)return null;
  }
  return {bank,time,far:b.length%2===1};
}
const cliffs=[20,16,3,26,6,13,17], stars=[2,34,22];
function flight(b){
  let at=30,seen=0;
  for(const v of b){
    const from=at;
    while(true){
      const next=at+[-6,1,6,-1][v];
      if(!int(next,35)||cliffs.includes(next)||v%2&&Math.abs(next%6-at%6)>1)break;
      at=next;
      if(stars.includes(at))seen|=1<<stars.indexOf(at);
    }
    if(from===at)return null;
  }
  return {at,seen};
}
const houses=[0,2,4,10,14,20,22,24],demand=[1,1,2,4,5,2,2,3];
const edges=[[0,1],[1,2],[0,3],[2,4],[3,4],[1,6],[3,5],[4,7],[5,6],[6,7]];
function network(b){
  const sum=demand.map(()=>0),lit=new Set([0]);
  edges.forEach(([a,c],i)=>{sum[a]+=b[i];sum[c]+=b[i];});
  for(const n of lit)edges.forEach(([a,c],i)=>{if(b[i]&&(a===n||c===n))lit.add(a===n?c:a);});
  return {sum,count:lit.size,cross:!!(b[4]*b[5])};
}
const sights=[[2,3,1,2],[2,2,3,1],[3,1,2,2],[2,3,3,1]];
const visible=row=>row.filter((v,i)=>v>Math.max(0,...row.slice(0,i))).length;
function skyline(b){
  const rows=sights.map((_,i)=>b.slice(i*4,i*4+4));
  const cols=sights.map((_,j)=>rows.map(row=>row[j]));
  return [rows,cols].flatMap(lines=>[false,true].map(flip=>lines.map(a=>
    new Set(a).size!==4||a.includes(0)?0:visible(flip?[...a].reverse():a))));
}
const people=['—','Ася','Лев','Тихон','Блик'],things=['—','Соль','Чашка','Тень','Узел'];
function register(b){
  const [a,l,t,f]=people.slice(1).map((_,i)=>b.indexOf(i+1));
  const [salt,cup,shadow,knot]=things.slice(1).map((_,i)=>b.indexOf(i+1,4)-4);
  return !b.includes(0)&&l===a+1&&f>t&&a!==0&&cup===l&&shadow===0&&salt+2===knot;
}
function stacks(b,names){
  const bins=[[1,3,2],[2,1,3],[3,2,1],[]];
  for(const n of b){
    const a=bins[n>>2],c=bins[n%4];
    if(!a.length||a===c||c.length>=3)return null;
    c.push(a.pop());
  }
  return {bins,goal:names==='seal'?[3,1,2]:[2,3,1]};
}
const strips=[['Ⅰ','☕'],['Ⅱ','Ⅲ'],['✧','∞'],['☕','☾'],['Ⅲ','○'],['☾','✧'],['Ⅰ','Ⅱ']];
const strip=n=>n%2?[...strips[n>>1]].reverse():strips[n>>1];
const stencil=[1,0,1,1,1,1,0,1,0];
const windows=b=>stencil.map((v,i)=>b.reduce((n,x,j)=>n^(x&&
  Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))<=1?1:0),v));
const letters=['П','О','Т','Е','Л'];
const tree=['—','Свист','Шорох','Гул','Звон'];
const origin=['—','Звонок','Нить'],address=['—','Часовщик','Лев','Девятый','Шёлк'];
const paths=[['С','П','СП','ПП'],['С','СС','ПС','ПП']];
function pulse(s,keeper){
  const [source,name,tone]=s.boards.seed,[a,b]=s.boards.wire;
  const start=source===1?1:source===2?2:0;
  const there=start+length(paths[0][a]),back=there+length(paths[1][b])+(s.names==='seal'?2:1);
  const lives=source===(keeper==='silk'?2:1),nameOK=name===2,toneOK=tone===1,known=nameOK&&toneOK;
  return {there,back,lives,nameOK,toneOK,known,answer:lives&&known&&there===4&&back===7};
}
const outcome=(s,keeper)=>s.boards.point[0]===1?'stay':s.boards.point[0]===2?
  (pulse(s,keeper).answer?'ride':'dawn'):'';
const works={
  survey:b=>b.length===3&&b.every((n,i)=>measure(n).every((v,j)=>v===gauges[j][i])),
  relay:b=>relay(b).every(([a,c],i)=>a===7&&c===second[i]),
  press:b=>!mould(b).includes(0),cross:b=>crossing(b).bank===31,
  kite:b=>flight(b).at===5&&flight(b).seen===7,case:b=>b[0]===1&&b[1]===2,
  lights:b=>{const t=network(b);return !t.cross&&t.count===8&&same(t.sum,demand);},
  sight:b=>skyline(b).every((a,i)=>same(a,sights[i])),registry:register,
  sort:(b,s)=>{const {bins,goal}=stacks(b,s.names);return goal.every((x,i)=>bins[i].length===3&&bins[i].every(v=>v===x));},
  film:b=>b.length===7&&b.every((n,i)=>strip(n)[0]===(i?strip(b[i-1])[1]:'○'))&&strip(b[6])[1]==='∞',
  cat:b=>windows(b).every(v=>v===1),post:b=>b.map(i=>letters[i]).join('')==='ТЕПЛО'
};
function boardOK(k,b,s){
  if(!Array.isArray(b))return false;
  const bounded=(l,m)=>b.length<=l&&vec(b,b.length,m);
  const distinct=a=>new Set(a).size===a.length;
  switch(k){
    case 'survey':return bounded(3,24)&&distinct(b);
    case 'relay':return b.length===6&&b.every((x,i)=>int(x,i%2?6:2));
    case 'press':return b.length===7&&int(b[0],4)&&int(b[1],3)&&b.slice(2).every(v=>v===-1||int(v,99))&&!!mould(b);
    case 'cross':return bounded(23,31)&&!!crossing(b);
    case 'kite':return bounded(200,3)&&!!flight(b);
    case 'case':return vec(b,2,3);
    case 'lights':return vec(b,10,2);
    case 'sight':return vec(b,16,4);
    case 'registry':return vec(b,8,4);
    case 'sort':return bounded(160,15)&&!!stacks(b,s.names);
    case 'film':return bounded(7,13)&&distinct(b.map(n=>n>>1));
    case 'cat':return vec(b,9,1);
    case 'post':return bounded(5,4)&&distinct(b);
    case 'seed':return b.length===3&&int(b[0],2)&&int(b[1],4)&&int(b[2],4);
    case 'wire':return vec(b,2,3);
    case 'point':return vec(b,1,2);
  }
  return false;
}
const endings=['stay','ride','dawn'];
function valid(s,keeper){
  const base=fresh();
  if(s&&has(s,'brush'))base.brush=0;
  if(!fields(s,base)||s.version!==1||!['boards','undo','hints','done'].every(k=>fields(s[k],titles))||
    !setOf(s.visited,Object.keys(zones))||s.visited[0]!=='fold'||!s.visited.includes(s.zone)||
    !setOf(s.read,docs)||s.read.some(k=>!s.visited.includes(location(k)))||
    !['',...parts[s.zone]].includes(s.panel)||!int(s.line,speakers.includes(s.panel)?2:0)||
    typeof s.heard!=='boolean'||s.heard&&!s.visited.includes('dial')||
    !setOf(s.album,endings)||!['',...endings].includes(s.ending)||!['',...endings].includes(s.preview))return false;
  if(has(s,'brush')&&(!int(s.brush,4)||s.panel!=='sight'||s.done.sight||!ready(s,'sight')||prerequisite(s,'sight')))return false;
  for(const key in choice)if(!['',...choice[key]].includes(s[key]))return false;
  let gap=false;
  for(const k of story){
    if(!(s.done[k]||s[k]))gap=true;
    else if(gap)return false;
  }
  if(s.reply&&!s.done.post||s.done.film&&!s.heard)return false;
  if((s.album.length||s.ending)&&(!s.done.film||!s.visited.includes('terminus')))return false;
  const seen=new Set(['fold']);
  for(const z of seen)for(const to of exits(s,z))if(s.visited.includes(to))seen.add(to);
  if(seen.size!==s.visited.length)return false;
  const initial=boards();
  for(const k of Object.keys(titles)){
    const b=s.boards[k],h=s.undo[k],d=s.done[k];
    if(!boardOK(k,b,s)||!Array.isArray(h)||h.length>32||!h.every(a=>boardOK(k,a,s))||
      !int(s.hints[k],3)||typeof d!=='boolean'||
      d&&(!works[k]||!works[k](b,s)||h.length)||
      (d||h.length||!same(initial[k],b))&&(!ready(s,k)||!s.visited.includes(location(k)))||
      s.hints[k]&&!s.visited.includes(location(k)))return false;
  }
  if(s.preview&&(s.panel!=='point'||s.ending||s.preview!==outcome(s,keeper)))return false;
  return !s.ending||s.album.includes(s.ending)&&s.ending===outcome(s,keeper);
}
const close=s=>{s.panel=s.preview='';s.line=0;delete s.brush;};
function change(prev,action,arg,keeper){
  const s=copy(prev),k=s.panel,b=s.boards[k],n=Number(arg);
  const active=b&&!s.done[k]&&ready(s,k)&&(!s.ending||!!works[k]);
  function edit(a){
    if(!active||!boardOK(k,a,s)||same(a,b))return;
    // The path itself is undo history for long traversals.
    if(!['sort','kite','cross'].includes(k))s.undo[k]=[...s.undo[k].slice(-31),b];
    s.boards[k]=a;s.preview='';
  }
  function visit(z){
    close(s);s.zone=z;
    if(!s.visited.includes(z))s.visited.push(z);
  }
  switch(action){
    case 'back':close(s);break;
    case 'go':if(!k&&exits(s).includes(arg))visit(arg);break;
    case 'map':if(!k&&s.visited.includes(arg))visit(arg);break;
    case 'open':
      if(parts[s.zone].includes(arg)){
        close(s);s.panel=arg;
        // The first touch takes the imprint. Inspect again to read the whole page.
        if(docs.includes(arg)&&!s.read.includes(arg)){s.read.push(arg);close(s);}
        if(arg==='keeper'&&s.zone==='dial')s.heard=true;
      }break;
    case 'talk':if(speakers.includes(k)&&int(n,2))s.line=n;break;
    case 'choose':{
      const key=k==='horn'&&s.done.cross?'wind':k==='ledger'&&s.done.registry?'names':k==='post'&&s.done.post?'reply':'';
      if(key&&!s[key]&&choice[key].includes(arg)){s[key]=arg;close(s);}
      break;
    }
    case 'brush':
      if(k==='sight'&&active&&!prerequisite(s,k)&&int(n,4)&&(arg===n||arg===String(n))){
        if(s.brush===n)delete s.brush;
        else s.brush=n;
      }break;
    case 'move':
      if(!active||!int(n,99))break;
      if(k==='sight'&&(prerequisite(s,k)||n>=16||(arg!==n&&arg!==String(n))))break;
      if(['cross','kite','sort','post','survey','film'].includes(k))edit([...b,n]);
      else if(k==='press'){
        const [i,r]=b;
        if(n===25)edit(b.map((v,j)=>j===1?(r+1)%4:v));
        else if(n===26)edit(b.map((v,j)=>j===i+2?-1:v));
        else if(n>=27&&n<=31)edit([n-27,0,...b.slice(2)]);
        else if(n<25)edit(b.map((v,j)=>j===i+2?r*25+n:v));
      }else if(k==='sight'&&has(s,'brush'))edit(b.map((v,i)=>i===n?s.brush:v));
      else if(k==='point')edit([n]);
      else if(k==='registry'&&n>=10){
        const i=Math.floor(n/10)-1,v=n%10;
        edit(b.map((x,j)=>i===j?v:x));
      }else{
        const mod=({relay:n%2?7:3,lights:3,sight:5,case:4,cat:2,seed:n?5:3,wire:4,registry:5})[k];
        if(mod)edit(b.map((v,i)=>i===n?(v+1)%mod:v));
      }break;
    case 'reset':if(active){edit(boards()[k]);s.preview='';delete s.brush;}break;
    case 'undo':
      if(active){
        if(['sort','kite','cross'].includes(k))b.pop();
        else if(s.undo[k].length)s.boards[k]=s.undo[k].pop();
        s.preview='';
      }break;
    case 'solve':
      if(active&&!prerequisite(s,k)&&works[k]&&works[k](b,s)&&(k!=='film'||s.heard)){
        s.done[k]=true;s.undo[k]=[];
        if(k!=='post')close(s);
      }break;
    case 'pull':if(k==='point'&&!s.ending)s.preview=outcome(s,keeper);break;
    case 'cancel':s.preview='';break;
    case 'commit':
      if(k==='point'&&s.preview&&!s.ending&&s.preview===outcome(s,keeper)){
        s.ending=s.preview;
        if(!s.album.includes(s.ending))s.album.push(s.ending);
        close(s);
      }break;
    case 'rewind':
      if(s.ending){s.ending='';s.boards.point=[0];s.undo.point=[];visit('terminus');}
      break;
  }
  return valid(s,keeper)?s:prev;
}
globalThis.Passage={zones,roads,prerequisite,parts,exits,location,desert,task,docs,needs,speakers,titles,fresh,change,valid,ready,works,
  length,gauges,measure,forks,second,relay,mould,shape,costs,crossing,cliffs,stars,flight,houses,demand,edges,network,
  sights,skyline,people,things,stacks,strip,strips,letters,windows,tree,origin,address,paths,pulse,outcome};
})();
