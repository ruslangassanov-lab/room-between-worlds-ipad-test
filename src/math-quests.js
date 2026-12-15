// MathQuests · built from src/ with node build.mjs
(()=>{
'use strict'
const styles=":host{display:block;height:100%;width:100%;min-width:0;color-scheme:dark}*{box-sizing:border-box}[hidden],.error:empty{display:none!important}.pane{--accent:#ffda90;--shade:#38294a;--rim:#86714d;--rule:#ffffff30;width:100%;height:100%;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;align-items:center;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));font:1rem/1.39 system-ui,-apple-system,sans-serif;letter-spacing:normal;text-align:left;color:#fff5e0;background:radial-gradient(ellipse at top,var(--shade),#050b19ed 82%);overflow-wrap:anywhere;-webkit-text-size-adjust:100%;text-size-adjust:100%;}.garden{--accent:#94efd1;--shade:#133f40;--rim:#4c9781}.market{--accent:#ffc196;--shade:#43273b;--rim:#ad6f56}.room{--accent:#d2beff;--shade:#322459;--rim:#8e7ab4}.frame{position:relative;flex:none;width:min(100%,1040px);margin:auto;padding:clamp(14px,2.5%,28px);border:1px solid var(--rim);border-radius:24px;background:linear-gradient(145deg,var(--shade),#10182b 52%,#11172d);box-shadow:inset 0 0 0 5px #0e162866,inset 0 0 0 6px #ebd7aa30,0 16px 54px #0006;}header,.columns,footer{max-width:950px;margin:auto}header{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid var(--rule);padding-bottom:14px}header button{flex:none}.place{color:var(--accent);font-size:.82rem;text-transform:uppercase;letter-spacing:.13em;font-weight:650}.place:before{content:'✦';margin-right:.5em}h1,h2{font:normal clamp(1.65rem,3.5vw,2.35rem)/1.13 Georgia,serif;text-wrap:balance;margin:.15em 0 0}h2{font-size:clamp(1.45rem,2.8vw,1.9rem);color:var(--accent);margin-top:0}p,blockquote{margin:.65em 0}blockquote{border-left:2px solid var(--rim);padding-left:.8em;color:#ffdfaa;font:italic 1.08rem/1.36 Georgia,serif}.columns{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));align-items:center;gap:clamp(14px,3vw,34px);padding:18px 0}.board,.controls{width:100%;max-width:450px;min-width:0;margin:auto}.picture{position:relative;width:min(100%,440px);margin:auto;border-radius:20px;box-shadow:0 0 0 1px var(--rim),0 6px 12px #070d1d60}svg{display:block;width:100%;height:auto;border-radius:inherit}[data-bed]{cursor:pointer;touch-action:manipulation}.won [data-bed]{cursor:default}.caption,.label,.stock,.meter{font-size:.94rem;color:#dce1ed}.caption,.meter,.stock{text-align:center}.caption{margin:.7em auto 0}.label{margin:.5em 0 .28em}.meter{font-weight:600;color:var(--accent);margin:.65em 0}.note,.error,#extra{padding:10px 14px;background:#060c1f88;border-radius:12px;color:#ffe1a5;margin:10px 0 0}.error{position:sticky;top:0;background:#522139;color:white;z-index:2;margin:0 0 10px}.error button{margin-left:8px}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.row,.stock,.formula,.trace,.draws{display:flex;align-items:stretch;gap:7px;justify-content:center}.row>*{flex:1 1 0}.row+.row{margin-top:8px}button{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:.36em;min-width:44px;min-height:46px;padding:8px 11px;cursor:pointer;touch-action:manipulation;font:inherit;font-weight:550;line-height:1.25;text-align:center;overflow-wrap:anywhere;border:1px solid #71819a;background:linear-gradient(#293751,#1c2943);border-radius:12px;color:#fff4db;-webkit-tap-highlight-color:transparent;}button:active{background:#364d6d;box-shadow:inset 0 0 0 2px var(--accent)}button:disabled{opacity:.55;cursor:default}button[aria-pressed=true],button[aria-expanded=true]{background:#102039;color:white;border-color:var(--accent);box-shadow:inset 0 0 0 2px var(--accent)}button[aria-pressed=true]:after{content:'✓';position:absolute;top:-5px;right:0;background:var(--accent);color:#081628;border-radius:50%;font:bold 14px/17px system-ui;width:17px}button:focus-visible,h1:focus-visible,h2:focus-visible{outline:3px solid white;outline-offset:3px;z-index:1}h1:focus,h2:focus{outline:none}button.main{width:100%;padding:11px 14px;color:#111831;border:1px solid #fff4d0;background:var(--accent);font-weight:750;margin-top:12px}.row button.main{margin-top:0}button.text{width:100%;color:#ffe2ae}b{font:normal 1.32rem/1 system-ui,sans-serif}.bed{position:absolute;transform:translate(-50%,-50%);min-width:54px;padding:5px 7px;background:#10172c;color:white;border:2px solid #f6db9c;border-radius:18px;box-shadow:0 3px 4px #07162890}.inks,.tree,.draws{display:grid;gap:8px;grid-template-columns:1fr 1fr}.stock{flex-wrap:wrap;margin:12px 0 10px}.stock b{vertical-align:-.05em}.draws{grid-template-columns:repeat(6,1fr);gap:4px}.draws span,.trace span,.formula span{display:flex;align-items:center;justify-content:center;min-height:36px;border-radius:8px;background:#090e22a8;color:#bac6dd}.tree{text-align:center;gap:16px}.tree>div{background:linear-gradient(var(--rim),var(--rim)) 50% 50%/2px 90% no-repeat}.tree strong{background:#111b30;display:inline-block;padding:0 8px;color:#ffdab0}.tree button{width:100%;margin-top:6px;min-height:52px;flex-direction:column;gap:1px;padding:5px 8px}.tree span{font-size:.91rem;color:var(--accent)}.stub{padding:4px 12px 12px;margin-top:10px;border:1px dashed #e2a775;background:#36283d;border-radius:12px}.stub button{padding:7px 3px}.stub .row{gap:5px}.stamp{width:100%;margin-top:12px;color:#ffe3bf;background:#422534;border-color:var(--accent)}.trace{gap:8px;margin:12px 0}.trace>*{flex:1;min-width:0;position:relative}.trace button{min-width:44px;padding:5px}.trace span{font-size:1.1rem;background:#352b57;color:#f8e9ff}.trace>*+*:before{content:'';position:absolute;right:100%;width:9px;height:2px;background:var(--rim)}.formula{flex-wrap:wrap}.formula span{min-height:56px;gap:12px;flex:1 1 128px;color:#f4e3ff}.formula strong{font-size:1.25rem;color:var(--accent)}.lever span{font-size:1.6rem}footer{border-top:1px solid var(--rule);padding-top:12px}footer>.row{flex-wrap:wrap;justify-content:flex-end}footer>.row button{flex:0 1 auto;padding-inline:16px}.bubble{display:inline-grid;place-items:center;font-size:.81rem;padding:3px;border:1px solid currentColor;border-radius:6px 6px 6px 0}#extra{color:#fff3dc}.phrase{display:flex;width:100%;margin:.5em 0;color:var(--accent)}.won .picture{animation:dawn .4s ease-out}@keyframes dawn{from{opacity:.6;transform:translateY(4px)}}[data-static] *{animation:none!important}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}@media(max-width:500px){.pane{padding-inline:6px}.frame{padding:14px}header{gap:5px}h1{font-size:1.42rem}.place{letter-spacing:.06em;font-size:.76rem}.trace{gap:4px}.trace>*+*:before{width:5px}button{padding:8px}footer>.row{justify-content:center}}"

const VERSION = 1
const scenes = Object.freeze([
  {sceneId:'garden.voices',world:'garden',anchor:'glass',view:'garden',focus:'glass',change:'Лапки светятся по всей тропе от купола к реке.',place:'Лунная оранжерея',title:'Сад четырёх голосов',effect:'revealPawTrail'},
  {sceneId:'city.bells',world:'city',anchor:'bridge',view:'bridge',focus:'tram',change:'На мосту зажглись парные фонари. Фитиль поймал слово «Варежка».',place:'Медная пристань',title:'Таможня тёплых слов',effect:'lightWordBridge'},
  {sceneId:'market.tickets',world:'market',anchor:'platform',view:'platform',focus:'platform',change:'Ночной поезд ушёл в дюны. Тень заняла место у окна.',place:'Медная дорога',title:'Билеты на все пути',effect:'dispatchNightTrain'},
  {sceneId:'room.loop',world:'room',anchor:'clock',view:'desk',focus:'clock',change:'Крыша обсерватории открыта. На потолке светятся звёзды.',place:'Карманная обсерватория',title:'Последняя орбита',effect:'openStarShutter'}
].map(x=>Object.freeze(x)))
const scene = id => scenes.find(x=>x.sceneId===id)
const [G,B,T,L] = scenes.map(x=>x.sceneId)
const range = (n,hi) => Number.isInteger(n) && n>=0 && n<=hi
const list = (a,size,fn) => Array.isArray(a) && a.length===size && Object.keys(a).length===size &&
  Array.from(a).every((n,i)=>Object.hasOwn(a,i)&&fn(n,i))
const distinct = (a,maxIndex,maxSize) => Array.isArray(a) && a.length<=maxSize &&
  list(a,a.length,x=>range(x,maxIndex)) && new Set(a).size===a.length
const replace = (xs,i,x) => xs.map((v,j)=>i===j?x:v)
const hasBit = (mask,i) => (mask & 1<<i)!==0
const blank = () => [-1,-1,-1,-1]

const cycle = [[0,1],[1,2],[2,3],[3,0]]
const clique = [[0,1],[1,2],[2,0],[0,3],[1,3],[2,3]]
const borders = phase => phase===0?cycle:clique
const conflicts = (beds,phase) => borders(phase).filter(([a,b])=>beds[a]!==-1 && beds[a]===beds[b])
function colored(beds,phase){
  return range(phase,2) && list(beds,4,n=>range(n,phase+1)) && !conflicts(beds,phase).length
}

const bag = [5,4,3]
const sequences = ['202002001111','121211200000','012001201210'].map(s=>Array.from(s,Number))
const budgets = [7,8,9,10]
const load = mask => bag.reduce((sum,n,i)=>sum+(hasBit(mask,i)?n:0),0)
const without = i => 7 ^ (1<<i)
const minimum = 1+Math.max(load(without(0)),load(without(1)))
const lights = draws => draws.includes(0) && draws.includes(1)
const proof = masks => list(masks,2,(mask,i)=>mask===without(i))

const unpack = id => [Math.floor(id/6),Math.floor(id/2)%3,id%2]
const ticket = (time,route,lamp) => time*6+route*2+lamp
const allowed = id => range(id,11) && id%6!==3
const timetable = Array.from({length:12},(_,i)=>i).filter(allowed)
const complete = ids => timetable.every(n=>ids.includes(n))

const target = 5
const hop = n => n%2?n+3:n/2
const repeated = path => path.slice(0,-1).includes(path[path.length-1])
function validTrace(path){
  return Array.isArray(path) && path.length>0 && path.length<=5 &&
    list(path,path.length,(n,i)=>i===0?n===9:n===hop(path[i-1])&&!repeated(path.slice(0,i)))
}
function loopProof(s){
  const [a,b]=s.marks
  return s.marks.length===2 && a!==b && s.path[a]===s.path[b] && repeated(s.path) &&
    s.reachable===false && !s.path.includes(target)
}

function initial(sceneId=G){
  const s={v:VERSION,sceneId,hint:0,won:false}
  switch(sceneId){
    case G:return {...s,phase:0,ink:0,beds:blank()}
    case B:return {...s,order:0,drawn:0,budget:0,masks:[0,0]}
    case T:return {...s,draft:0,issued:[],rule:false}
    case L:return {...s,path:[9],marks:[],reachable:null,proven:false}
    default:throw new TypeError('Unknown MathQuests scene')
  }
}

function valid(s){
  if(!s||typeof s!=='object'||Array.isArray(s)||!scene(s.sceneId)||s.v!==VERSION||
     typeof s.won!=='boolean'||!range(s.hint,3))return false
  const keys=Object.keys(initial(s.sceneId))
  if(Object.keys(s).length!==keys.length||keys.some(k=>!Object.hasOwn(s,k)))return false
  switch(s.sceneId){
    case G:return range(s.phase,2)&&range(s.ink,s.phase+1)&&
      list(s.beds,4,n=>n===-1||range(n,s.phase+1))&&(!s.won||s.phase===2&&colored(s.beds,2))
    case B:return range(s.order,sequences.length-1)&&range(s.drawn,12)&&
      (s.budget===0||budgets.includes(s.budget))&&list(s.masks,2,n=>range(n,7))&&
      (!s.won||s.budget===minimum&&proof(s.masks))
    case T:return range(s.draft,11)&&typeof s.rule==='boolean'&&distinct(s.issued,11,timetable.length)&&
      s.issued.every(allowed)&&(!s.won||complete(s.issued))
    case L:return validTrace(s.path)&&distinct(s.marks,s.path.length-1,2)&&[true,false,null].includes(s.reachable)&&
      (repeated(s.path)||!s.marks.length&&s.reachable===null)&&typeof s.proven==='boolean'&&
      (!s.proven||loopProof(s))&&(!s.won||s.proven&&s.path[s.path.length-1]-1===target)
  }
}
function parseJSON(raw){
  if(typeof raw!=='string'||raw.length>2048)return null
  try{const s=JSON.parse(raw);return valid(s)?s:null}catch{return null}
}
const copy = x => JSON.parse(JSON.stringify(x))
function result(s){
  if(!valid(s)||!s.won)return null
  return {...scene(s.sceneId),snapshot:copy(s)}
}

function move(s,cmd,n){
  const out=(patch={},cue='',miss=false)=>({state:{...s,...patch},cue,miss})
  const fail=(cue,patch)=>out(patch,cue,true)
  const win=()=>out({won:true},'won')
  if(s.won)return out()

  switch(s.sceneId){
    case G:{
      const {beds,phase,ink}=s
      if(cmd==='ink'&&range(n,phase+1))return out({ink:n})
      if(cmd==='bed'&&range(n,3))return out({beds:replace(beds,n,beds[n]===ink?-1:ink)})
      if(cmd!=='test')break
      if(beds.includes(-1))return fail('dark')
      if(phase===1&&new Set(beds).size<3)return fail('unused')
      if(colored(beds,phase)){
        if(phase===0)return out({phase:1,ink:0,beds:blank(),hint:0},'grown')
        return win()
      }
      if(phase===1)return out({phase:2},'echo')
      return fail('clash')
    }
    case B:{
      const {masks,budget}=s
      if(cmd==='order'&&range(n,sequences.length-1))return out({order:n,drawn:0})
      if(cmd==='draw'&&s.drawn<12)return out({drawn:s.drawn+1})
      if(cmd==='budget'&&budgets.includes(n))return out({budget:n})
      if(cmd==='try'&&budget)return out({drawn:budget},lights(sequences[s.order].slice(0,budget))?'sample':'short')
      if(cmd==='group'&&range(n,5)){
        const row=Math.floor(n/3)
        return out({masks:replace(masks,row,masks[row]^(1<<(n%3)))})
      }
      if(cmd!=='test')break
      if(!budget)return fail('pick')
      if(masks.some((m,i)=>hasBit(m,i)))return fail('included')
      if(!proof(masks))return fail('more')
      if(budget<minimum){
        const order=sequences.findIndex(seq=>!lights(seq.slice(0,budget)))
        return fail('short',{order,drawn:budget})
      }
      if(budget>minimum)return fail('excess')
      return win()
    }
    case T:{
      const {issued,draft}=s
      if(cmd==='talk')return out({rule:true})
      if(cmd==='draft'&&range(n,11))return out({draft:n})
      if(cmd==='stamp'||cmd==='branch'&&range(n,5)){
        const ids=cmd==='stamp'?[draft]:[2*n,2*n+1]
        if(ids.some(id=>!allowed(id)))return fail('guard',{rule:true,draft:ids[ids.length-1]})
        const fresh=ids.filter(id=>!issued.includes(id))
        if(!fresh.length)return fail('duplicate')
        return out({issued:[...issued,...fresh],draft:fresh[0]},fresh.length===2?'both':'stamped')
      }
      if(cmd==='test')return complete(issued)?win():fail('missing')
      break
    }
    case L:{
      const {path,marks,proven}=s
      if(cmd==='undo'&&path.length>1)return out({path:path.slice(0,-1),marks:[],reachable:null,proven:false})
      if(!repeated(path)){
        if(cmd==='step')return out({path:[...path,hop(path[path.length-1])]})
        break
      }
      if(proven){
        if(cmd==='lever'&&path[path.length-1]-1===target)return win()
        break
      }
      if(cmd==='mark'&&range(n,path.length-1)){
        const next=marks.includes(n)?marks.filter(x=>x!==n):[...marks.slice(-1),n]
        return out({marks:next})
      }
      if(cmd==='reach'&&range(n,1))return out({reachable:!!n})
      if(cmd!=='test')break
      if(marks.length!==2)return fail('pair')
      if(path[marks[0]]!==path[marks[1]])return fail('different')
      if(s.reachable===null)return fail('decide')
      if(!loopProof(s))return fail('repeat')
      return out({proven:true},'switch')
    }
  }
  return out()
}


const palette=['#ffbb58','#77caff','#7ce2b3','#e5a1ff']
const centres=phase=>phase?[[220,108],[105,309],[335,309],[220,225]]:
  [[136,108],[304,108],[304,276],[136,276]]
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const path=(d,c,more='')=>`<path d="${d}" fill="${c}" ${more}/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const stars=(h,n=38)=>repeat(n,i=>dot((31+i*167)%438,(i*i*31+17)%h,i%4?.9:1.55,i%3?'#ffeecc':'#6dcad8'))
const shine=(x,y,r,c='#ffe9a7')=>dot(x,y,r,'url(#glow)')+dot(x,y,r*.16,c)
const stroke=(d,c,w=1,attr='')=>path(d,'none',`stroke="${c}" stroke-width="${w}" ${attr}`)
const gold='#ecc884',ink='#10182f',milk='#ffedb9'
const mirror=fn=>fn()+`<g transform="translate(440 0) scale(-1 1)">${fn()}</g>`

function conservatory(s){
  const hard=s.phase!==0
  const cells=hard?
    ['M220 10 329 199 294 182H146L111 199Z','M111 199 146 182 220 314V370H12Z',
     'M329 199 294 182 220 314V370H428Z','M146 182H294L220 314Z']:
    ['M52 24H220V192H52Z','M220 24H388V192H220Z','M220 192H388V360H220Z','M52 192H220V360H52Z']
  const seams=hard?['M111 199 146 182','M220 314V370','M294 182 329 199','M146 182H294',
    'M146 182 220 314','M294 182 220 314']:['M220 24V192','M220 192H388','M220 192V360','M52 192H220']
  const patterns=[dot(6,6,1.9,milk),stroke('M-3 3 3 -3M0 12 12 0M9 15 15 9',milk,1.5),
    stroke('M2 6H10M6 2V10',milk,1.7),stroke('M2 4 6 8 10 4',milk,1.6)]
  const fern=stroke('M5 340Q60 120 18 42M15 279Q54 93 141 21','#80c1ab',2)+
    repeat(8,i=>`<g transform="translate(${15+i*3} ${259-i*26}) rotate(${-24+i*3})">`+
      path('M0 0Q-25 -9 -17 -34Q0 -21 0 0M1 0Q20 -25 36 -21Q28 -3 1 0',i%2?'#297870':'#48a58c')+'</g>')
  const bad=conflicts(s.beds,s.phase)
  return `<defs>${patterns.map((p,i)=>`<pattern id="tex${i}" width="12" height="12" patternUnits="userSpaceOnUse">${p}</pattern>`).join('')}</defs>`+
    mirror(()=>fern+shine(43,52,22))+
    `<g stroke-linejoin="round">`+cells.map((d,i)=>{
      const x=s.beds[i],fill=x<0?'#17484b':palette[x]
      return `<g data-bed="${i}">`+path(d,'#092531')+path(d,fill,`fill-opacity="${x<0?.85:.56}" stroke="${gold}" stroke-width="3"`)+
        path(d,`url(#tex${x<0?0:x})`,x<0?'opacity=".1"':'opacity=".36"')+'</g>'
    }).join('')+'</g>'+
    '<g pointer-events="none">'+borders(s.phase).map(([a,b],i)=>bad.some(([u,v])=>a===u&&b===v)?
      stroke(seams[i],ink,9)+stroke(seams[i],'#fff4cd',5,'stroke-dasharray="6 4"'):'').join('')+
    (hard?[[146,182],[294,182],[220,314],[111,199],[329,199],[220,370]]:[[220,192]]).map(([x,y])=>dot(x,y,5,gold)+dot(x,y,2,ink)).join('')+
    (s.won?repeat(8,i=>`<g transform="translate(${65+i*42} ${335-i*25+(i%2)*12}) rotate(47)">`+
        shine(0,0,24)+dot(0,0,6,milk)+[-1,0,1].map(k=>dot(k*6,-10+2*k*k,2.7,milk)).join('')+'</g>')+
      path('M354 157Q334 139 337 103L357 117Q366 115 375 117L394 101Q397 154 367 160Q373 172 400 150Q438 122 417 101Q457 159 386 178Q358 184 354 157',ink)+
      shine(355,133,14)+shine(375,133,14):'')+'</g>'
}

function bridge(s){
  const draws=sequences[s.order].slice(0,s.drawn)
  const city=repeat(14,i=>{
    const x=i*33-10,y=30+(i*37)%57
    return path(`M${x} 125V${y}l16 -18 15 18V125`,i%2?'#3c3254':'#2e2e50')+
      repeat(6,j=>path(`M${x+6+j%3*8} ${y+6+13*Math.floor(j/3)}h4v8h-4Z`,(j+i)%3?'#94705d':milk))
  })
  const pier=path('M42 133V55H86V133M36 58Q65 18 64 6Q65 24 92 58Z',ink)+
    stroke('M35 58H93M40 118H88M44 65H84',gold,2)
  return shine(220,54,94)+dot(220,52,29,milk)+city+
    path('M0 151V106H440V151H330C300 101 140 101 110 151Z','#171e38')+
    stroke('M0 106H440M106 151C135 98 305 98 334 151',gold,3)+
    mirror(()=>pier)+[64,376].map((x,i)=>draws.includes(i)||s.won?shine(x,85,39,palette[i]):
      dot(x,85,6,'#637392')).join('')+
    repeat(9,i=>s.won?shine(100+i*30,102,24):dot(100+i*30,102,3,'#696283'))+
    path('M0 151H440V188H0Z','#183250')+
    repeat(22,i=>stroke(`M${(i*53)%415} ${154+(i*7)%32}h${8+i%6*4}`,s.won&&i%2?milk:'#4c7394',2))
}

function train(s){
  const x=s.won?194:70
  return shine(337,35,86)+dot(337,35,27,'#ffd697')+
    path('M0 94V42L70 68 156 9 237 73 264 51 310 78 402 21 440 48V94Z','#6a5057')+
    path('M98 49 156 9 207 49 169 34 159 43 138 31M360 47 402 21 440 48 404 38 398 42 388 33Z','#efe2cc')+
    stroke('M0 101H440M0 108H440',gold,4)+
    repeat(9,i=>stroke(`M${i*55} 136v-5q26 -40 54 0v5`,'#2e2031',9))+
    `<g transform="translate(${x} 0)">`+
    path('M-40 93V49H98V30H151V53H180L177 30H174V24H199V30H196L193 54Q229 67 210 88L231 94Z',ink)+
    stroke('M-41 51H98M-41 81H98M90 29H159M152 60H199M159 81H200',gold,3)+
    repeat(10,i=>path(`M${-35+i*13} 57h9v17h-9Z`,s.issued.length>i?milk:'#735b58'))+
    path('M110 39H146V59H110Z',milk)+repeat(6,i=>dot(-20+i*43,90,10,gold)+dot(-20+i*43,90,6,ink))+
    shine(215,75,25)+stroke('M182 16Q163 4 125 13T41 9',milk,4)+'</g>'
}

function orrery(s){
  const n=s.won?target:s.path[s.path.length-1]
  const angle=-(s.path.length+(s.won?1:0))*46
  const orbit=`<g transform="translate(220 121) rotate(${angle})">`+
    '<ellipse rx="186" ry="61" fill="none" stroke="#9581d8" stroke-width="2"/>'+
    dot(-147,38,12,'#dc9cb8')+shine(-146,38,26)+dot(132,-43,9,'#98def2')+'</g>'
  return mirror(()=>stroke('M17 186 71 112 112 130 163 38','#7279be',2)+
    shine(17,186,19)+shine(71,112,21)+shine(112,130,16)+shine(163,38,20))+
    orbit+`<g transform="translate(220 121)" stroke="${gold}" fill="none">
      <circle r="104" stroke-width="3"/><circle r="95"/><circle r="72" stroke-width="2"/>
      ${repeat(48,i=>stroke(`M0 92V${i%4?87:78}`,gold,i%4?1:3,`transform="rotate(${i*7.5})"`))}
    </g>`+shine(220,121,90)+dot(220,121,68,'#151834')+
    (s.won?path('M220 57 235 99 280 121 235 142 220 185 205 142 160 121 205 99Z','#66548f'):'')+
    `<text x="220" y="146" font-size="80" text-anchor="middle" fill="${milk}" font-family="serif">${n}</text>`+
    shine(220,17,17)+shine(220,225,17)
}
function art(s){
  const [h,sky,ground,draw]={
    [G]:[384,'#081e2f','#176658',conservatory],
    [B]:[188,'#141632','#9e5863',bridge],
    [T]:[132,'#2f223d','#ee9559',train],
    [L]:[242,'#15132f','#40306f',orrery]
  }[s.sceneId]
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 440 ${h}" width="440" height="${h}">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${ground}"/></linearGradient>
      <radialGradient id="glow"><stop stop-color="#fff5a2" stop-opacity=".85"/><stop offset="1" stop-color="#ffc16a" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="440" height="${h}" fill="url(#sky)"/>${stars(h)}${draw(s)}</svg>`
}


const letters=['А','Б','В','Г']
const lanterns=['Янтарь','Лазурь','Мята','Сирень']
const symbols=['●','◆','▲','✦']
const shapes=['круг','ромб','треугольник','звезда']
const cargo=['Янтарный колокол','Синий колокол','Серый камень']
const times=['Утро','Вечер'],routes=['Тоннель','Стекло','Дюны'],lamps=['Лёгкий','Тяжёлый']

const endings={
  [G]:['Свет лёг по следам','Из листьев выглянул ночной кот. Следы ведут от его хвоста к реке. «Я как раз шёл тебя искать. Задом наперёд».',
    'Три крайние грядки попарно соседствуют. Им нужны три разных огня. Центральная граничит со всеми тремя, поэтому без четвёртого огня не обойтись.'],
  [B]:['Мост вспомнил тепло','Огоньки добежали до другого берега. Из-под моста выкатилась сосулька и прошептала своё первое тёплое слово. «Варежка».',
    'Без янтарного можно вынуть всего 7 предметов, без синего — 8. На восьмом ещё можно остаться с пятью янтарными и тремя камнями. На девятом оба колокола уже точно есть.'],
  [T]:['Ночной поезд тронулся','Из последнего окна машет крошечный проводник. Это твоя тень. «Я догоню! Хочу хоть раз увидеть закат со своей стороны».',
    'Два времени, три пути и два фонаря дают 2 × 3 × 2 = 12 вариантов. Для стеклянного моста отпали два тяжёлых билета, по одному на каждое время. Осталось 10 разных.'],
  [L]:['Купол раскрылся','На пятой станции кто-то снял с неба крышку. По потолку пробежало созвездие Кота с чемоданом. Кажется, он успел на поезд.',
    'По обычному пути после 9 и 12 станция 6 всегда ведёт к 3, а 3 возвращает к 6. Станции 5 там нет. Только перевод стрелки изменил правило.']
}
const chats={
  [G]:['Следопыт','Look under the leaves.','Загляни под листья.',[
    ['Приподнять лист','Tiny paw prints!','Крошечные следы лап!'],
    ['Посмотреть вверх','Just a very tall fern.','Всего лишь очень высокий папоротник.']]],
  [B]:['Таможенник','Hang a bell on each side.','Повесь по колоколу с каждой стороны.',[
    ['Оба слева','The other tower is lonely.','Другой башне одиноко.'],
    ['По одному у башен','Now they can talk.','Теперь они могут поговорить.']]],
  [T]:['Проводница','Take the light lantern.','Возьми лёгкий фонарь.',[
    ['Беру бумажный','Perfect for the glass bridge.','В самый раз для стеклянного моста.'],
    ['Беру чугунный','My poor bridge!','Мой бедный мост!']]],
  [L]:['Звездочёт','Watch the station numbers.','Следи за номерами станций.',[
    ['Смотреть в телескоп','The stars can wait.','Звёзды подождут.'],
    ['Записать путь','Good. Keep the whole trail.','Здорово. Сохрани весь путь.']]]
}

const cues={
  dark:'На карте ещё есть пустые грядки.',
  unused:'В новой оранжерее есть ещё неиспользованный огонь. Попробуй все три.',
  grown:'Стекло раздвинулось. Появился новый узор с грядкой в середине.',
  echo:'Хор отозвался эхом. У стекла появился новый светляк. Какие грядки звучат одинаково?',
  clash:'На пунктире два одинаковых огня. Попробуй сменить один из них.',
  sample:'В этот раз оба на месте. А если мешок отдаст их в другом порядке?',
  short:'В этом порядке не хватает одного колокола. Посмотри, что удалось вытянуть.',
  pick:'Выбери лимит для мешка.',
  included:'В один из рядов попал тот самый колокол, которого там пока быть не должно.',
  more:'Можно взять ещё одну целую группу и по-прежнему не встретить нужный колокол.',
  excess:'Света хватит. Но можно ли обойтись меньшим лимитом?',
  guard:'Проводница не пробила билеты. Для стеклянного моста выбери подходящий фонарь отдельно.',
  duplicate:'Эти места уже в списке. Повторный оттиск не займёт ещё одно окно.',
  both:'На ветке появились два оттиска.',
  stamped:'Готово. Для билета открылось окно в вагоне.',
  missing:'Пассажиры ещё на платформе. Сверь пустые места на ветках с правилом проводницы.',
  pair:'Коснись двух остановок в записи пути.',
  different:'У выбранных остановок разные номера. Поищи одинаковые.',
  decide:'Укажи, можно ли попасть на станцию 5 по старому правилу.',
  repeat:'У каждой станции только один обычный выход. Проследи, куда он поведёт при следующем визите.'
}
const clashes=s=>conflicts(s.beds,s.phase).map(([a,b])=>letters[a]+'–'+letters[b]).join(', ')


function button(cmd,label,attrs=''){
  return `<button type="button" data-cmd="${cmd}" ${attrs}>${label}</button>`
}
const named=text=>`aria-label="${text}"`
const pressed=x=>`aria-pressed="${!!x}"`
const heading=t=>`<h2 tabindex="-1">${t}</h2>`
const row=(text,cls='')=>`<div class="row ${cls}">${text}</div>`
const confirm=text=>button('test',text,'class="main"')
const pick=(label,items,chosen,cmd)=>`<div role="group" aria-label="${label}">`+
  row(items.map((item,i)=>button(cmd+' '+i,item,pressed(chosen===i))).join(''))+'</div>'
const mark=i=>`<b aria-hidden="true" style="color:${palette[i]}">${symbols[i]}</b>`
const glyph=i=>i===2?'<b aria-hidden="true" style="color:#c8c9d1">■</b>':mark(i)
const imageOf=(s,content='')=>`<div class="picture">${art(s)}${content}</div>`

function garden(s){
  const {beds,ink,phase}=s
  const joined=letters.map((l,i)=>borders(phase).filter(pair=>pair.includes(i))
    .map(([a,b])=>letters[a===i?b:a]).join(', '))
  const spots=centres(phase).map(([x,y],i)=>{
    const v=beds[i]
    const desc=v<0?'пусто':lanterns[v]+', '+shapes[v]
    return button('bed '+i,`${letters[i]} ${v<0?'–':mark(v)}`,
      `class="bed" style="left:${x/4.4}%;top:${y/3.84}%" `+named('Грядка '+letters[i]+', '+desc+'. Соседи '+joined[i]))
  }).join('')
  const seams=clashes(s)
  const edges=borders(phase).map(([a,b])=>letters[a]+'–'+letters[b]).join(' · ')
  const left=imageOf(s,spots)+`<p class="caption">Общие стороны<br>${edges}</p>`
  const right=heading(phase?'Хор под куполом':'Разбуди ростки')+
    `<blockquote>${phase?'«Исчез мой кот. От него остались одни следы, да и те видны только при стройном хоре!»':'«Я пою, когда горю. А если за стенкой такой же голос, мы оба умолкаем». — Росток'}</blockquote>
    <p>Зажги каждую грядку. По разные стороны общей границы нужны разные огни. Касаться уголками можно.</p>
    <p class="label">Выбери огонь, затем касайся грядок. Повторное касание гасит тот же огонь.</p>`+
    `<div class="inks">${lanterns.slice(0,phase+2).map((text,i)=>
      button('ink '+i,mark(i)+' '+text,pressed(ink===i)+' '+named(text+', '+shapes[i]))).join('')}</div>`+
    `<p class="meter">${seams?'Пунктиром отмечено эхо. '+seams:'Горят грядки · '+beds.filter(v=>v>=0).length+' из 4'}</p>`+
    confirm('Послушать хор')
  return [left,right]
}

function bells(s){
  const {drawn,order,budget,masks}=s
  const test=sequences[order].slice(0,drawn)
  const left=imageOf(s)+`<div class="stock">${bag.map((qty,i)=>`<span>${glyph(i)} ${['Янтарных','Синих','Камней'][i]} <strong>${qty}</strong></span>`).join('')}</div>
    <div class="draws" role="img" aria-label="Вынуто ${drawn}. ${test.map(i=>cargo[i]).join(', ')}">`+
    sequences[order].map((v,i)=>`<span>${i<drawn?glyph(v):i+1}</span>`).join('')+'</div>'+
    `<p class="meter">Вынуто ${drawn} из 12 · Янтарных ${test.filter(x=>x===0).length} · Синих ${test.filter(x=>x===1).length}</p>
    <p class="label">Начать пробу заново с порядком</p>`+
    pick('Порядок в мешке',['А','Б','В'],order,'order')+
    row(button('draw','Тянуть по одному',drawn===12?'disabled':'')+
      button('try','До лимита',budget?'':'disabled'))
  const right=heading('Сколько хватит наверняка?')+
    `<p>Для моста нужны хотя бы один янтарный и один синий колокол. Тяни вслепую, без возврата.</p>
    <p class="label">Выбери наименьший лимит, которого хватит при любом порядке.</p>`+
    row(budgets.map(n=>button('budget '+n,n,pressed(budget===n))).join(''))+
    `<p>Собери два самых длинных ряда. В каждом отметь все группы, которые можно вынуть без указанного колокола.</p>`+
    masks.map((mask,i)=>{
      const absent=i?'Без синего':'Без янтарного'
      return `<div role="group" aria-label="${absent}"><div class="label">${absent} · ${load(mask)} шт.</div>`+
        row(bag.map((qty,j)=>button('group '+(3*i+j),glyph(j)+' × '+qty,
          named(absent+'. '+cargo[j]+' × '+qty)+' '+pressed(mask&(1<<j)))).join(''))+'</div>'
    }).join('')+confirm('Зажечь мост')
  return [left,right]
}

function tickets(s){
  const {draft,issued,rule}=s
  const parts=unpack(draft)
  const status=id=>issued.includes(id)?'✓':rule&&!allowed(id)?'×':'–'
  const tree=times.map((time,i)=>`<div><strong>${time}</strong>`+routes.map((r,j)=>{
    const k=3*i+j
    const desc=lamps.map((l,v)=>l+' '+({'✓':'пробит','×':'запрещён','–':'свободен'})[status(k*2+v)]).join(', ')
    return button('branch '+k,r+`<span>Л ${status(k*2)}　Т ${status(k*2+1)}</span>`,
      named(time+', '+r+'. '+desc+'. Пробить пару'))
  }).join('')+'</div>').join('')
  const left=imageOf(s)+`<div class="meter">Пробито билетов · ${issued.length}</div>
    <div class="tree">${tree}</div>
    <p class="caption">Л — лёгкий, Т — тяжёлый. ✓ — пробит${rule?', × — запрещён':''}.<br>Касание ветки пробивает пару, если разрешены оба.</p>`
  const right=heading('Заполни все окна')+
    '<p>Собери каждый разрешённый билет один раз. В билете одно время, один путь и один фонарь.</p>'+
    (rule?'<blockquote>«С тяжёлым фонарём на стеклянный мост не пущу. Даже если фонарь втянет живот!» — Проводница</blockquote>':
      button('talk','Спросить проводницу о мосте','class="text"'))+
    '<div class="stub">'+[times,routes,lamps].map((items,k)=>{
      const label=['Время','Путь','Фонарь'][k]
      return `<div class="label">${label}</div><div role="group" aria-label="${label}">`+
        row(items.map((v,j)=>button('draft '+ticket(...parts.map((n,i)=>i===k?j:n)),
          v,pressed(parts[k]===j)+' data-part="'+k+'-'+j+'"')).join(''))+'</div>'
    }).join('')+button('stamp','Пробить билет','class="stamp"')+'</div>'+confirm('Дать отправление')
  return [left,right]
}

function loop(s){
  const {marks,proven,reachable}=s
  const path=s.path
  const choose=repeated(path)&&!proven
  const trace=path.map((n,i)=>choose?button('mark '+i,n,
    named('Остановка '+(i+1)+', станция '+n)+' '+pressed(marks.includes(i))):`<span>${n}</span>`).join('')
  const left=imageOf(s)+`<p class="meter">Станция ${path[path.length-1]} · Цель ${target}</p>
    <div class="trace" role="group" aria-label="Запись пути">${trace}</div>`+
    (s.won?'':row((!choose&&!proven?button('step','Один шаг','class="main"'):'')+
      button('undo','Шаг назад',path.length===1?'disabled':'')))
  let right=heading(proven?'Новая стрелка':'Дойдём до пятой?')+
    `<blockquote>«Телескоп заперт на станции 5. На станции 9 нашлась только его тень». — Звездочёт</blockquote>
    <p>Правило зависит от номера станции.</p>
    <div class="formula"><span>Чётный <strong>÷ 2</strong></span><span>Нечётный <strong>+ 3</strong></span></div>`
  if(proven)right+='<p>Стрелка свободна. Разреши один особый переход на номер меньше.</p>'+
    button('lever','<span aria-hidden="true">⤵</span> Перевести стрелку на 5','class="main lever"')
  else if(choose)right+=`<p>Отметь в записи два посещения одной станции. Можно ли по обычному правилу когда-нибудь добраться до 5?</p>`+
    pick('Достижима ли станция 5?',['Нет','Да'],reachable===null?-1:Number(reachable),'reach')+confirm('Проверить путь')
  else right+='<p>Иди по шагу. Номера станций останутся в записи пути. Сравни их, когда поезд остановится.</p>'
  return [left,right]
}

function help(s,ui){
  const chat=ui.tool==='chat'
  const toggle=(id,title,open)=>button(id,title,`aria-expanded="${open}" aria-controls="extra"`)
  let panel=''
  if(chat){
    const [who,line,ru,answers]=chats[s.sceneId]
    const phrase=(en,gloss,i)=>button('gloss '+i,`<span lang="en">${en}</span>  · RU`,
      `class="phrase" aria-expanded="${ui.gloss[i]}"`)+(ui.gloss[i]?`<p>${gloss}</p>`:'')
    panel=`<strong>${who}</strong> · коснись фразы для перевода`+
      phrase(line,ru,0)+pick('Что сделать?',answers.map(x=>x[0]),ui.reply,'reply')+
      (ui.reply===null?'':phrase(...answers[ui.reply].slice(1),1))
  }
  return `<footer>${row(toggle('chat',chat?'Закрыть диалог':'<span class="bubble">EN</span> Диалог',chat))}`+
    `<div id="extra" ${panel?'':'hidden'}>${panel}</div></footer>`
}

function view(s,ui){
  const meta=scene(s.sceneId)
  let cards
  if(s.won){
    const [title,story,why]=endings[s.sceneId]
    cards=[imageOf(s)+(s.sceneId===L?'<p class="meter">'+s.path.join(' → ')+'　↘　'+target+'</p>':''),
      heading(title)+`<blockquote>${story}</blockquote><p>${why}</p>`+button('return','Вернуться в мир','class="main"')]
  }else cards=({[G]:garden,[B]:bells,[T]:tickets,[L]:loop})[s.sceneId](s)
  return `<header><div><div class="place">${meta.place}</div><h1 id="title" tabindex="-1">${meta.title}</h1></div>
    ${button('exit','← В мир')}</header>
    <div class="columns${s.won?' won':''}"><div class="board">${cards[0]}</div>
    <div class="controls">${cards[1]}
    ${cues[ui.cue]?`<p class="note">${cues[ui.cue]}</p>`:''}</div></div>`+help(s,ui)
}

function describe(s,ui){
  if(s.won)return endings[s.sceneId][0]
  const cue=cues[ui.cue]||''
  switch(s.sceneId){
    case G:return cue+' '+s.beds.map((x,i)=>letters[i]+' '+(lanterns[x]||'пусто')).join(', ')+
      (clashes(s)?'. Эхо '+clashes(s):'')+'. Выбран огонь '+lanterns[s.ink]
    case B:return cue+' Вынуто '+s.drawn+'. '+(s.drawn?cargo[sequences[s.order][s.drawn-1]]+'. ':'')+
      'Без янтарного '+load(s.masks[0])+', без синего '+load(s.masks[1])
    case T:return cue+' Билетов '+s.issued.length+'. '+unpack(s.draft).map((v,i)=>[times,routes,lamps][i][v]).join(', ')
    case L:return cue+' '+(s.proven?'Стрелка свободна. ':'')+'Путь '+s.path.join(', ')
  }
}


function mount(container,options={}){
  if(!container?.appendChild||!container.ownerDocument)throw new TypeError('Expected an element')
  const {sceneId,snapshot:input,onSave,onWin,onExit,motion}=options
  const data=input==null?initial(sceneId):typeof input==='string'?parseJSON(input):input
  if(!valid(data)||(sceneId!==undefined&&sceneId!==data.sceneId))throw new TypeError('Invalid MathQuests snapshot or scene')
  let s=copy(data),dead=false,leaving=false,revision=0
  const doc=container.ownerDocument,prior=doc.activeElement
  const host=doc.createElement('div')
  host.setAttribute('data-math-quests',s.sceneId)
  const root=host.attachShadow({mode:'open'})
  root.innerHTML=`<style>${styles}</style><section class="pane ${scene(s.sceneId).world}" lang="ru" aria-labelledby="title"
    ${motion==='reduced'?'data-static':''}><div class="frame"><div class="error" role="alert"></div>
    <div class="paper"></div><div class="sr" role="status" aria-atomic="true"></div></div></section>`
  const find=q=>root.querySelector(q)
  const pane=find('.pane'),paper=find('.paper'),live=find('[role="status"]'),error=find('.error')
  const ui={cue:'',tool:'',gloss:[false,false],reply:null}
  const snapshot=()=>copy(s)
  const exportJSON=()=>JSON.stringify(s)
  const issues={save:'',win:'',exit:''}
  function warn(key,msg){
    if(dead)return
    issues[key]=msg
    error.textContent=Object.values(issues).filter(Boolean).join(' ')
    if(issues.save){
      const retry=doc.createElement('button')
      retry.type='button'
      retry.dataset.cmd='retry'
      retry.textContent='Повторить запись'
      error.appendChild(retry)
    }
  }
  function notify(fn,payload,fail,ok=()=>{}){
    try{
      const answer=fn?.(payload)
      const done=v=>v===false?fail():ok()
      if(answer&&typeof answer.then==='function')Promise.resolve(answer).then(done,fail)
      else done(answer)
    }catch{fail()}
  }
  function save(){
    const at=++revision
    notify(onSave,snapshot(),
      ()=>{if(at===revision)warn('save','Ход не записан. Оставь панель открытой.')},
      ()=>{if(at===revision&&issues.save)warn('save','')})
  }
  function exit(){
    if(dead||leaving)return
    leaving=true
    notify(onExit,snapshot(),()=>{leaving=false;warn('exit','Возврат не удался. Попробуй ещё раз.')},destroy)
  }
  function reveal(el){
    if(!el)return
    const box=pane.getBoundingClientRect(),r=el.getBoundingClientRect()
    if(r.bottom>box.bottom-8)pane.scrollTop+=r.bottom-box.bottom+12
    if(r.top<box.top+8)pane.scrollTop+=r.top-box.top-12
  }
  function render(focus='',extra=false){
    const y=pane.scrollTop
    paper.innerHTML=view(s,ui)
    pane.scrollTop=focus==='#title'?0:y
    const dest=focus&&find(focus)
    const target=dest&&!dest.disabled?dest:find('h2')
    target.focus({preventScroll:true})
    if(focus!=='#title')reveal(target)
    if(extra)reveal(find('#extra'))
    if(ui.cue&&!extra)reveal(find('.note'))
    live.textContent=extra?find('#extra').textContent:describe(s,ui)
  }
  const byCmd=cmd=>'[data-cmd="'+cmd+'"]'
  function dispatch(command,el){
    if(dead||leaving)return
    let [cmd,arg]=command.split(' ')
    const n=Number(arg),before=exportJSON(),old=s
    let focus=el?.dataset.part?'[data-part="'+el.dataset.part+'"]':byCmd(command)
    if(cmd==='exit'||cmd==='return'){exit();return}
    if(cmd==='retry'){save();return}
    ui.cue=''
    if(cmd==='chat'){
      ui.tool=ui.tool==='chat'?'':'chat'
    }else if(cmd==='gloss')ui.gloss[n]=!ui.gloss[n]
    else if(cmd==='reply'){ui.reply=n;ui.gloss[1]=false}
    else{
      const action=move(s,cmd,n)
      s=action.state
      ui.cue=action.cue
      if(s.won||s.sceneId===G&&old.phase!==s.phase){
        ui.tool='';focus='#title'
      }else if(s.sceneId===L){
        if(cmd==='step'&&repeated(s.path))focus=byCmd('mark 0')
        if(cmd==='undo')focus=byCmd('step')
        if(s.proven)focus=byCmd('lever')
      }else if(cmd==='talk')focus='h2'
      if(cmd==='draw'&&s.drawn===12)focus=byCmd('order '+s.order)
    }
    const extra=['chat','gloss','reply'].includes(cmd)&&!!ui.tool
    render(focus,extra)
    if(before!==exportJSON())save()
    if(!old.won&&s.won)notify(onWin,result(s),()=>warn('win','Мир не ответил. Открой его снова с последним сохранением.'))
  }
  function click(e){
    e.stopPropagation()
    const el=e.target.closest('button[data-cmd],[data-bed]')
    if(!el||el.disabled)return
    if(el.dataset.bed!==undefined&&s.won)return
    dispatch(el.dataset.cmd||'bed '+el.dataset.bed,el)
  }
  function key(e){
    e.stopPropagation()
    if(e.key==='Escape'){
      e.preventDefault()
      if(e.repeat)return
      if(ui.tool)dispatch('chat')
      else exit()
    }
  }
  function destroy(){
    if(dead)return
    dead=true
    root.removeEventListener('keydown',key)
    root.removeEventListener('click',click)
    const restore=doc.activeElement===host
    host.remove()
    if(restore&&prior?.isConnected)prior.focus?.({preventScroll:true})
  }
  root.addEventListener('click',click)
  root.addEventListener('keydown',key)
  container.appendChild(host)
  render('#title')
  return Object.freeze({snapshot,exportJSON,result:()=>result(s),exit,destroy})
}

globalThis.MathQuests=Object.freeze({version:VERSION,scenes,initial,valid,parseJSON,result,mount})
})()
