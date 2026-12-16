(() => {
  'use strict';
  const {T,V,pi}=SetKit;
  const $=s=>document.querySelector(s), canvas=$('#world'),hud=$('#hud'),panel=$('#panel'),pins=$('#pins'),stick=$('#stick'),flash=$('#flash');
  const saveKey='copper.ninth.1';
  const fresh=()=>({stage:0,stars:0,tea:false,ending:'',talks:0});
  let s=fresh(),hasSave=false,volatile=false,muted=false;
  try{
    muted=localStorage.getItem('copper.mute')==='1';
    const a=JSON.parse(localStorage.getItem(saveKey));
    if(a&&Number.isInteger(a.stage)&&a.stage>=0&&a.stage<=8){
      s.stage=a.stage;
      s.stars=Number.isInteger(a.stars)?a.stars&7:0;
      s.talks=Number.isInteger(a.talks)?a.talks&15:0;
      s.tea=a.tea===true;
      s.ending=['gift','send'].includes(a.ending)?a.ending:'';
      hasSave=true;
    }
  }catch{volatile=true}
  function save(){
    hasSave=true;
    try{localStorage.setItem(saveKey,JSON.stringify(s))}catch{volatile=true}
  }
  score.mute(muted);
  const icons={
    cinema:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M7 4v16M17 4v16M2 9h5m-5 6h5M17 9h5m-5 6h5"/>',
    watch:'<path d="M7 4l12 8-12 8z" fill="currentColor"/>',
    sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
    silent:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
    book:'<path d="M12 6C8 3 5 4 2 4v15c3-1 6-1 10 1 4-2 7-2 10-1V4c-3 0-6-1-10 2v14"/>',
    go:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    star:'<path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/>',
    target:'<circle cx="12" cy="12" r="10"/><path d="m16 7-2.5 6.5L7 17l2.5-6.5z"/>',
    pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
    help:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 116 0c0 3-3 2-3 5m0 3v.2"/>',
    talk:'<path d="M5 17C-1 12 4 4 12 4c12 0 13 14 0 14H9l-5 3z"/><path d="M7 11h.2m4.7 0h.2m4.7 0h.2" stroke-width="2.4"/>'
  };
  const icon=id=>'<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[id]+'</svg>';
  const btn=(id,label,cls='')=>'<button data-do="'+id+'" class="'+cls+'">'+label+'</button>';
  const round=(id,label,glyph)=>'<button data-do="'+id+'" class="round" aria-label="'+label+'">'+icon(glyph)+'</button>';
  const sound=()=>round('sound',muted?'Включить звук':'Выключить звук',muted?'silent':'sound');
  const close=()=>round('close','Закрыть','close');
  let renderer;
  try{
    renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  }catch{
    panel.innerHTML='<section><h2>Нужен WebGL 2</h2><p>Открой игру в браузере с поддержкой трёхмерной графики.</p><a href="classic.html">Первая версия</a></section>';
    return;
  }
  const camera=new T.PerspectiveCamera(60,1,.022,122),port=harbor();
  let room,ride,mode='title',overlay='',talker='',where='port',t=0,last=0,dt=0,walk=null,film=null,depart=0,notice=0,trail=0;
  let cam=View.poses.entrance.slice(),ratio=1,hold=0,low=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size(){
    ratio=innerWidth/innerHeight;camera.aspect=ratio;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,Math.sqrt((low?850000:1550000)/(innerWidth*innerHeight))));
    renderer.setSize(innerWidth,innerHeight,false);
    camera.updateProjectionMatrix();
  }
  size();window.addEventListener('resize',size);
  function pose(a){
    camera.position.set(a[0],a[1],a[2]);camera.rotation.set(a[4],-a[3],0,'YXZ');
    const fov=a[5]+Math.min(22,Math.max(0,1.05-ratio)*36);
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    camera.updateMatrixWorld();
  }
  function say(txt,seconds=3.1){
    const hint=$('#hint');hint.textContent=txt;hint.classList.toggle('show',!!txt);
    notice=t+seconds;
  }
  const keys=new Set(),drag=new Map(),joystick=[0,0];
  function release(){
    keys.clear();drag.clear();joystick.fill(0);stick.firstElementChild.style.transform='';
  }
  function layer(name,html=''){
    overlay=name;panel.className=name;panel.innerHTML=html;release();
    if(name){say('');walk=null}
    if(!['talk','letter'].includes(name))talker='';
    display();
  }
  const crest=`<svg class="crest" viewBox="0 0 300 82" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
    <g id="wing"><path d="M122 37Q100 19 54 29Q27 35 6 25Q23 50 72 43L112 42M117 47Q99 44 43 50Q64 63 96 53L121 51M124 55Q112 55 74 64Q104 71 128 60"/><path fill="currentColor" d="m18 33 90 4-53 2zM67 52l43-3-18 4z"/></g><use href="#wing" transform="translate(300 0) scale(-1 1)"/>
    <circle cx="150" cy="42" r="28"/><circle cx="150" cy="42" r="23"/><path d="M150 3v16m0 46v14M123 42h10m34 0h10"/><path fill="currentColor" d="M150 21l4 16 11 5-11 4-4 17-4-17-11-4 11-5z"/></svg>`;
  function title(){
    mode='title';where='port';depart=0;film=walk=null;score.scene('room');
    layer('cover',`<div class="book">
      ${crest}<div class="eyebrow">Комната между мирами</div>
      <h1>Девятый</h1>
      <div class="subtitle">Тайна последней минуты</div>
      <div class="menu">${btn('play',(hasSave?'Продолжить':'Начать игру')+icon('go'),'gold play')}
      <div class="links">${hasSave?btn('new','Сначала'):''}${btn('help',icon('help')+'Как играть')}${btn('cinema',icon('cinema')+'Кино')}</div></div>
      </div><div class="sound">${sound()}</div>`);
  }
  const names={train:'Девятый',ice:'Снежинка',door:'Дверь',rabbit:'Кролик',clock:'Будильник',mint:'Мята',post:'Почтальон',rope:'Канат',wick:'Фитиль',bell:'Звонница',switch:'Стрелка',car:'Девятый'};
  const goals=['train','ice','door','mint','bell','switch','ride','end','end'];
  const tasks=['Разбуди красный поезд','Коснись снежинки','Открой дверь','Найди Мяту в чайной','Позвони в три колокола','Переведи стрелку','Проведи свет','Открой письмо','Последняя минута'];
  const directions=[
    'Поезд стоит справа от кролика, на низкой тумбе.',
    'На стеллаже между столом и игрушечной кухней блестит снежинка. Она годится вместо билета.',
    'Обернись к двери. Теперь за ней Медная пристань.',
    'Перейди канал по мосту. У чайной с зелёным навесом тебя ждёт Мята.',
    'Вернись на берег с рельсами. Звонница за трамваем. Медь звучит сразу после стекла. Серебро не первое.',
    'Рядом с трамваем есть рычаг с красной ручкой. Выбери путь, который займёт ровно восемь минут.'
  ];
  const totalStars=()=>[1,2,4].filter(i=>s.stars&i).length;
  function display(){
    const playing=mode==='walk'&&!overlay, active=mode==='ride'&&!overlay;
    document.body.dataset.mode=mode;document.body.dataset.layer=overlay;
    stick.hidden=!playing;pins.hidden=!playing;
    if(!playing)pins.replaceChildren();
    hud.innerHTML=playing?`<div class="top">${btn('guide',icon('target')+'<span><small>'+(where==='room'?'Комната Вероники':'Медная пристань')+'</small>'+tasks[s.stage]+'</span>','task')}<div>${round('log','Дневник','book')}${round('pause','Пауза','pause')}</div></div>`:
      mode==='film'?`<div class="skip">${btn('skip','Пропустить '+icon('go'))}</div>`:active?rideHtml():'';
  }
  function modal(name,kicker,heading,body,buttons='',skippable=true){
    layer(name,`<section>${skippable?close():''}<small>${kicker}</small><h2>${heading}</h2>${body}<div class="actions">${buttons}</div></section>`);
  }
  function journal(){
    const tour=s.stage===3||s.stage===4||s.stage===5;
    const contacts=tour?'<div class="visits">'+Object.keys(port.folks).map((id,i)=>btn('visit-'+id,((s.talks>>i)&1?'✓ ':'')+names[id])).join('')+'</div>':'';
    modal('log',where==='room'?'Комната Вероники':'Медная пристань',tasks[s.stage],
      '<p>'+directions[s.stage]+'</p>'+(s.stage>=3?'<div class="collect">Звёзды почты · '+totalStars()+' / 3<br>Чаепитие · '+(s.tea?'пряники готовы':'поговори с Мятой')+'</div><p>'+(totalStars()===3?'Собраны все звёзды. В конце тебя ждёт ещё одна открытка.':'Ищи золотые звёзды у дальних концов улиц по обе стороны канала. К кому зайдём в гости?')+'</p>':'<p>В городе за дверью часы застыли в 23:59. Девятому нужно доставить последнюю минуту до полуночи.</p>')+contacts,
      btn('guide','Отвести к цели '+icon('go'),'gold'));
  }
  function pause(){
    modal('pause','Девятый','Пауза','<p>'+(volatile?'Сохранение доступно только до закрытия страницы.':'Пройденные этапы сохраняются автоматически.')+'</p>',
      btn('close','Продолжить','gold')+sound()+btn('help','Как играть')+btn('home','В меню'));
    score.suspend(true);
  }
  function help(){
    modal('help','Управление','Как играть',`
      <p>Проведи по экрану, чтобы осмотреться. Правый джойстик двигает тебя. На компьютере ходи клавишами WASD или стрелками.</p>
      <p>Коснись земли, чтобы пройти. Нажми на огонёк над вещью или жителем, чтобы подойти и заговорить.</p>
      <p>Заблудилась? Нажми на цель вверху слева. Игра проведёт тебя к ней. В дневнике есть подсказки.</p>`,
      btn('close','Понятно','gold')+(mode==='title'?'<a href="classic.html">Первая версия игры</a>':''));
  }
  function change(stage){s.stage=stage;save();display()}
  const spawn=()=>View.look([2.35,1.58,11.23],[-.65,2.1,-4],62);
  function enter(){
    if(!room)room=bedroom();
    mode='walk';depart=0;
    where=s.stage<=2||s.stage>=7?'room':'port';
    cam=where==='room'?View.poses.entrance.slice():spawn();
    score.scene(where);
    if(!s.stage&&ratio<1)cam=View.look([.103,1.42,2.284],[1.3,1,.25],65);
    if(s.stage===1)cam=View.poses.toys.slice();
    if(s.stage===2)cam=View.poses.exit.slice();
    if(s.stage===4)cam=View.look([-10.5,1.58,-2],[2,1.45,-2],64);
    if(s.stage===5)cam=View.look([7,1.58,-12],[4.3,1.3,-4],64);
    layer('');
    if(!s.stage){score.fx('whistle');say('Вероника, твой поезд свистит! Нажми на «Девятый».',5)}
    if(s.stage===6)ready();
    if(s.stage>=7){cam=View.poses.toys.slice();ending()}
  }
  const reels={
    clock:{src:'quay/clock.mp4',title:'Сердце полуночи',seconds:8},
    crossing:{src:'quay/crossing.mp4',title:'Над бездной',seconds:10}
  };
  const screen=$('#reel');
  function cinema(){
    mode='title';
    const list=Object.entries(reels).map(([id,r])=>btn('replay-'+id,
      icon('watch')+'<span>'+r.title+'</span><small>'+r.seconds+' с</small>','replay')).join('');
    modal('cinema','Девятый','Кино',list,btn('home','В меню')+sound());
  }
  // Load just the next shot during the 3D approach. Replays always start
  // directly in the button gesture, including with reduced motion enabled.
  function preload(f,id){
    const v=f.video=document.createElement('video');
    f.reel=reels[id];
    v.playsInline=true;v.setAttribute('playsinline','');
    v.setAttribute('webkit-playsinline','');
    v.disablePictureInPicture=true;
    v.setAttribute('aria-label',f.reel.title);
    v.preload='auto';v.muted=muted;v.src=f.reel.src;
  }
  function unload(f){
    const v=f.video;
    if(!v)return;
    f.video=null;
    clearTimeout(f.timer);
    v.onended=v.onplaying=v.onerror=null;
    v.pause();v.removeAttribute('src');v.load();
    if(f.screening){
      f.screening=false;screen.hidden=true;screen.replaceChildren();
      score.suspend(false);
    }
  }
  function projectReel(f){
    const v=f.video;
    const current=()=>film===f&&f.video===v;
    function advance(failed=false){
      if(!current())return;
      if(f.at===1||!f.draw){
        finish();
        if(failed&&!f.draw)panel.querySelector('section').insertAdjacentHTML('beforeend',
          '<p role="status">Не удалось открыть «'+f.reel.title+'». Попробуй ещё раз.</p>');
      }else{
        unload(f);
        f.start=t-f.at*f.duration;
      }
    }
    if(v.error){advance(true);return}
    f.screening=true;
    score.suspend(true);
    flash.style.opacity=0;
    const prompt=document.createElement('div');
    prompt.setAttribute('role','status');
    prompt.textContent=f.reel.title;
    screen.replaceChildren(v,prompt);screen.hidden=false;
    function timeout(ms){
      clearTimeout(f.timer);
      f.timer=setTimeout(()=>advance(true),ms);
    }
    v.onended=()=>advance();
    v.onerror=()=>advance(true);
    v.onplaying=()=>{
      prompt.hidden=true;
      timeout((f.reel.seconds+4)*1000);
    };
    f.resume=async (gesture=false)=>{
      if(!current()||document.hidden)return;
      timeout(6000);
      try{
        await v.play();
      }catch(err){
        if(!current()||document.hidden)return;
        if(err.name!=='NotAllowedError'||gesture){advance(true);return}
        // iOS may require a new gesture after the fly-through.
        prompt.innerHTML=btn('watch',icon('watch')+'Смотреть «'+f.reel.title+'»','gold');
        prompt.hidden=false;
        timeout(30000);
      }
    };
    f.resume();
  }
  function replay(id){
    mode='film';film={done:cinema};layer('');
    preload(film,id);projectReel(film);
  }
  function movie(seconds,draw,done,id,at=1){
    mode='film';film={start:t,duration:reduced?.15:seconds,draw,done};layer('');
    if(id&&!reduced){film.at=at;preload(film,id)}
  }
  function finish(){
    if(!film)return;
    const f=film;film=null;unload(f);flash.style.opacity=0;f.done();
  }
  function portal(){
    const from=cam.slice();score.fx('portal');
    let outside=false;
    movie(5.1,u=>{
      const v=Math.max(0,(u-.32)/.68);
      flash.style.opacity=Math.max(0,1-Math.abs(u-.32)*8);
      if(u<.32){
        cam=View.tween(from,View.look([.45,1.28,2.58],[.45,1.28,3.54],83),u/.32);
      }else{
        if(!outside){score.fx('whistle');score.scene('port');outside=true}
        where='port';
        const k=View.ease(v);
        cam=View.look([-4.48+6.83*k,7.8-6.22*k,3.5+7.73*k],[-2.5+1.85*k,4.2-2.1*k,-9+5*k],58+4*k);
      }
    },()=>{change(3);enter();say('Ищи зелёный навес за мостом. Или нажми на цель слева.',5)},'clock',.32);
  }
  function departure(){
    const from=cam.slice();
    score.fx('switch');let called=false;
    movie(5.6,u=>{
      const v=Math.max(0,(u-.14)/.86);
      if(v>0&&!called){score.fx('depart');called=true}
      depart=.001+26*v*v;
      const shot=View.look([1.54+.81*v,1.22+.42*Math.cos(v*pi),-2+5*v],[4.8,1.37,-8+depart],63);
      cam=View.tween(from,shot,Math.min(1,u*4));
      flash.style.opacity=Math.max(0,(u-.9)*10);
    },()=>{change(6);depart=26;ready()},'crossing');
  }
  function homecoming(){
    where='room';score.scene('end');score.fx('portal');change(7);
    movie(3.35,u=>{
      cam=View.tween(View.poses.nose,View.poses.toys,u);
      flash.style.opacity=Math.max(0,1-u*4);
    },()=>{cam=View.poses.toys.slice();ending()});
  }
  // Named interaction points are shared by walking, projections and dialogue.
  const roomSpots={train:['toys','red'],ice:['flake','ice'],door:['exit','door'],rabbit:['toys','rabbit'],clock:['desk','clock']};
  function targets(){
    if(where==='room')return Object.fromEntries(Object.entries(roomSpots).map(([id,[pose,k]])=>[id,{at:RoomPlan.hotspots[k],pose:View.poses[pose]}]));
    const out={
      bell:{at:[8.48,1.96,-13],stop:ratio<.87?[4.65,-13.6]:[6.28,-13]},
      switch:{at:[3.19,1.13,-3.52],stop:[2.01,-2.36]},
      car:{at:[4.8,1.93,-7.39],stop:[4.8,-5.45]}
    };
    for(const [id,o] of Object.entries(port.folks)){
      const {x,z}=o.root.position;
      out[id]={at:[x,1.49,z],stop:id==='mint'?[x+1.91,z]:id==='rope'?[x-1.08,z+1.6]:id==='post'?[x< -4?x+1.84:x-1.84,z]:[x-1.89,z]};
    }
    // The star bobs, but its touch target stays still.
    port.stamps.forEach(({position:{x,z}},i)=>{
      if(!(s.stars&1<<i))out['star'+i]={at:[x,1.08,z],stop:[x,z>0?z-1:z+1]};
    });
    return out;
  }
  function clear(x,z){
    if(where==='room')return Room.clear(x,z);
    if(x< -14.04||x>9.48||Math.abs(z)>18.82)return false;
    if(x<.5&&x> -8.5&&Math.abs(z+2)>1.59&&Math.abs(z-12)>1.59)return false;
    if(Math.abs(x-4.8)<1.36&&Math.abs(z+10)<2.95)return false;
    if(Math.abs(x-3.19)<.46&&Math.abs(z+4)<.67)return false;
    if(x>8.04&&Math.abs(z+13)<1.81)return false;
    for(const [u,v] of [[-13,6],[-13,-11],[8,14],[8,-17],[-12,16]])if(Math.abs(x-u)<1.18&&Math.abs(z-v)<.83)return false;
    return true;
  }
  function line(a,b){
    const steps=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/(where==='room'?.032:.13));
    for(let i=1;i<=steps;i++)if(!clear(a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps))return false;
    return true;
  }
  // Visibility graph: bridge ends and the four corners of each obstacle.
  function path(from,to){
    if(line(from,to))return [to];
    const nodes=[from,to];
    if(where==='room'){
      // Narrow turns behind the bean bag and at the door.
      nodes.push([-1.03,-1.06],[-1.03,-2.61],[1.04,1.75]);
      for(const [x,,z] of Object.values(View.poses))if(Room.clear(x,z))nodes.push([x,z]);
    }else{
      for(const x of [-9,.86])for(const z of [-2,12])nodes.push([x,z]);
      for(const [x,z,w,d] of [[4.8,-10,1.57,3.2],[3.19,-4,.64,.85],[-13,6,1.33,1],[-13,-11,1.33,1],[8,14,1.33,1],[8,-17,1.33,1],[-12,16,1.33,1],[8.48,-13,.68,2]]){
        for(const a of [-w,w])for(const b of [-d,d])if(clear(x+a,z+b))nodes.push([x+a,z+b]);
      }
    }
    const costs=nodes.map(()=>Infinity),prev=[],used=new Set();
    costs[0]=0;
    for(;;){
      let i=-1;
      costs.forEach((n,j)=>{if(n<(costs[i]??Infinity)&&!used.has(j))i=j});
      if(i<0)return null;
      if(i===1)break;
      used.add(i);
      for(let j=1;j<nodes.length;j++){
        const d=costs[i]+Math.hypot(nodes[i][0]-nodes[j][0],nodes[i][1]-nodes[j][1]);
        if(!used.has(j)&&d<costs[j]&&line(nodes[i],nodes[j])){costs[j]=d;prev[j]=i}
      }
    }
    const out=[];
    for(let j=1;j;j=prev[j])out.unshift(nodes[j]);
    return out;
  }
  function travel(id,stop){
    if(mode!=='walk')return;
    if(overlay)layer('');
    say('');
    const obj=targets()[id],p=obj?.pose;
    const dest=stop||obj?.stop||(p&&[p[0],p[2]]);
    if(!dest||!clear(...dest))return;
    const nodes=path([cam[0],cam[2]],dest);
    if(!nodes){say('Отсюда не пройти. Подойди чуть ближе.');return}
    let end=p||(id?View.look([dest[0],1.56,dest[1]],obj.at,id==='switch'?54:58):null);
    if(id==='bell')end=View.look([dest[0],1.56,dest[1]],[8.48,1.21,-13],67);
    if(port.folks[id])end=View.look([dest[0],1.49,dest[1]],[obj.at[0],1.17,obj.at[2]],55);
    if(id==='train'&&ratio>=1)end=View.look([.23,1.22,.878],[1.39,.89,.902],54);
    walk={id,nodes,end};
    if(id)score.fx('tap');
  }
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  function step(){
    if(t>trail){score.fx('step');trail=t+.39}
  }
  function move(){
    const down=(key,code)=>Number(keys.has(key)||keys.has(code));
    const dx=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+joystick[0];
    const dz=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')-joystick[1];
    if(dx||dz){
      walk=null;
      const speed=(where==='room'?1.26:3.85)*dt/Math.max(1,Math.hypot(dx,dz)),j=cam[3];
      const x=cam[0]+(Math.cos(j)*dx+Math.sin(j)*dz)*speed;
      const z=cam[2]+(Math.sin(j)*dx-Math.cos(j)*dz)*speed;
      if(clear(x,cam[2]))cam[0]=x;
      if(clear(cam[0],z))cam[2]=z;
      cam[1]=where==='room'?1.42:1.56;cam[5]=63;
      step();
    }
    if(!walk)return;
    const w=walk, [x,z]=w.nodes[0],a=x-cam[0],b=z-cam[2],d=Math.hypot(a,b);
    const dist=Math.min(d,dt*(where==='room'?1.67:5.25)),final=w.nodes.length===1;
    const align=final&&w.end&&d<(where==='room'?.8:2.1);
    const aim=align?w.end:[x,where==='room'?1.42:1.56,z,Math.atan2(a,-b),-.052,63];
    for(const k of [1,3,4,5]){
      const delta=k===3?wrap(aim[k]-cam[k]):aim[k]-cam[k];
      cam[k]+=delta*(1-Math.exp(-dt*7));
    }
    if(d>.003){cam[0]+=a*dist/d;cam[2]+=b*dist/d;step()}
    if(d<=dist+.003){
      if(!final){w.nodes.shift();return}
      if(w.end&&(Math.abs(wrap(w.end[3]-cam[3]))>.032||Math.abs(w.end[4]-cam[4])>.032))return;
      walk=null;
      if(w.end)cam=w.end.slice();
      if(w.id)interact(w.id);
    }
  }
  const point=V();
  function project(){
    const shown=new Set(),zones=[],goal=goals[s.stage],all=targets();
    for(const id of [goal,...Object.keys(all).filter(id=>id!==goal)]){
      const o=all[id];if(!o)continue;
      point.set(...o.at);
      const d=camera.position.distanceTo(point);
      if(id!==goal&&d>(where==='room'?2.9:8.75))continue;
      const person=!!port.folks[id];
      point.y+=person?.43:where==='room'?.065:.28;point.project(camera);
      if(point.z>1||point.z< -1)continue;
      let x=(1+point.x)*innerWidth/2,y=(1-point.y)*innerHeight/2;
      if(x<0||x>innerWidth||y<0||y>innerHeight)continue;
      const big=id===goal||person||d<1.6;
      const r=big?67:26;
      x=T.MathUtils.clamp(x,r,innerWidth-r);y=T.MathUtils.clamp(y,103,innerHeight-35);
      if(x>innerWidth-145&&y>innerHeight-147)continue;
      if(zones.some(([X,Y,R])=>Math.abs(X-x)<r+R&&Math.abs(Y-y)<49))continue;
      zones.push([x,y,r]);shown.add(id);
      let el=pins.querySelector('[data-id="'+id+'"]');
      const label=names[id]||'Звезда';
      if(!el){
        el=document.createElement('button');el.dataset.id=id;el.setAttribute('aria-label',label);
        el.dataset.do='visit-'+id;el.innerHTML=icon(person?'talk':'star')+'<span>'+label+'</span>';pins.append(el);
      }
      el.className=(id===goal?'active ':'')+(big?'':'mini');
      el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%)';
    }
    for(const el of [...pins.children])if(!shown.has(el.dataset.id))el.remove();
  }
  function speak(actor,msg,options=[]){
    talker=actor;
    layer('talk',`<article><small>${names[actor]}</small><p>${msg}</p>
      <div class="actions">${options.map(([a,b],i)=>btn(a,b,i?'':'gold')).join('')}${btn('close','Отойти')}</div></article>`);
  }
  function interact(id){
    if(id.startsWith('star')){
      s.stars|=1<<Number(id.slice(-1));score.fx('spark');save();
      say(totalStars()===3?'Все три звезды! Почтальон вложит в письмо открытку.':'Почтовая звезда · '+totalStars()+' из 3');return;
    }
    score.fx('paper');
    if(port.folks[id]){
      const bit=1<<Object.keys(port.folks).indexOf(id);s.talks|=bit;save();
    }
    switch(id){
      case 'train':
        return speak(id,s.stage===0?'Вероника! На пристани застряло письмо. В нём последняя минута дня. Без неё навсегда останется 23:59. Поможешь мне его доставить?':s.stage===1?'Снежинка на стеллаже — твой билет.':'Билет у тебя. Открой дверь комнаты.',s.stage===0?[['accept','Где мой билет?']]:[['guide','Покажи']]);
      case 'rabbit':return speak(id,'Наушники? Это чтобы не слышать, как поезд храпит. Вчера во сне объявил мою подушку конечной остановкой.',[['guide','Куда дальше?']]);
      case 'clock':return speak(id,'Без одной минуты двенадцать. Я уже триста раз посчитал до шестидесяти. Больше не буду.',[['guide','Проверю поезд']]);
      case 'ice':
        if(s.stage===1){change(2);score.fx('spark');say('Билет принят. Дверь ведёт на пристань.',4);return}
        return say(s.stage===0?'Сначала разбуди поезд.':'Билет светится. Открой дверь.');
      case 'door':return s.stage===2?portal():say('Нужен билет. О нём знает Девятый.');
      case 'mint':
        if(s.stage===3)return speak(id,'Здравствуй, Вероника! Я Мята. С тех пор как часы встали, у меня не остыл ни один чай. Хорошо для чая, ужасно для тех, кто ждёт завтра.',[['why','Что случилось с поездом?'],...(!s.tea?[['tea','Помочь с чаем?']]:[])]);
        return speak(id,s.tea?'А пряники разошлись за минуту. Которой у нас, между прочим, нет.':'Наш машинист боится темноты. Да, он сова. Нет, я ему этого не говорила.',[['clue','Напомни сигнал'],...(!s.tea?[['tea','Помочь с чаем?']]:[])]);
      case 'post':return speak(id,'Адрес на письме удивительный. «Веронике. Вчера. Доставить завтра». Третий раз иду по этому мосту, вдруг вчера на другом берегу.',[['stars','А что ты ищешь?']]);
      case 'wick':return speak(id,'Я Фитиль. Стаж тридцать зим и один пожар. Маленький. На торте. Загадал желание, а задуть забыл.',[['storm','А если начнётся метель?']]);
      case 'rope':return speak(id,'Зовут Канат. Я завязываю такие узлы, что даже море не может уйти. Вот уже который год оно здесь.',[['time','Когда откроют мост?']]);
      case 'bell':
        if(s.stage===4){instructions='';return bellPuzzle()}
        return say(s.stage===3?'Мята знает, в каком порядке звонить.':'Сигнал дан. Пора переводить стрелку.');
      case 'car':return speak(id,'Там наверху в конверте кто-то стучит. Я думал, тикает минута. А она выстукивает твоё имя.',[['guide','Пойдём']]);
      case 'switch':instructions='';return s.stage===5?routePuzzle():say(s.stage===3?'Сначала спроси Мяту, почему стоит поезд.':'Колокола должны разбудить машиниста.');
    }
  }
  function clue(){
    speak('mint','Стекло будит медь. Ударь в медный колокол сразу после стеклянного. Серебряный не должен звучать первым. По одному удару в каждый.',[['guide',s.stage===4?'К звоннице':'К стрелке']]);
  }
  let notes=[],route=[0,0,0],tea=[0,0,0],instructions='';
  const metals=['Медь','Серебро','Стекло'],forks=[[2,4],[1,5],[3,6]];
  const strip=html=>'<div class="strip">'+html+'</div>';
  function bellPuzzle(){
    const html=strip(metals.map((name,i)=>btn('note-'+i,'<b class="bell b'+i+'"></b>'+name+(notes.includes(i)?' · '+(notes.indexOf(i)+1):''),'option')).join(''));
    modal('bells','Сигнал машинисту','Разбуди сову',
      '<p>По удару в каждый колокол. Медь звучит сразу после стекла. Серебро не первое.</p>'+html+
      '<output>'+(instructions||notes.map(i=>metals[i]).join(' → ')||'Коснись первого колокола')+'</output>',
      btn('undo','Назад')+btn('ring','Дать сигнал','gold'));
  }
  function routePuzzle(){
    const switches=forks.map((a,i)=>'<div class="fork"><small>Путь '+(i+1)+'</small>'+a.map((v,k)=>btn('rail-'+i+'-'+k,v+' мин',k===route[i]?'on':'')).join('')+'</div>');
    modal('switches','Диспетчерская','Успей к мосту',
      '<p>Мост откроется ровно через 8 минут. Выбери по одному отрезку на каждой развилке, чтобы прибыть в этот миг.</p>'+strip(switches.join('<i>›</i>'))+
      '<output>'+(instructions||'Установи стрелки и проверь путь')+'</output>',
      btn('drive','Перевести стрелку '+icon('go'),'gold'));
  }
  function teaPuzzle(){
    if(s.tea)return speak('mint','Уже всё разложено! Приходи завтра. Надеюсь, оно всё-таки настанет.');
    modal('tea','Просьба Мяты','Три блюдца',
      '<p>В шести коробках было по четыре пряника. Девять съели. Разложи остальные поровну на три блюдца.</p>'+
      strip(tea.map((v,i)=>'<div class="plate"><b>'+v+'</b><div>'+btn('minus-'+i,'−')+btn('plus-'+i,'+')+'</div></div>').join(''))+
      '<output>'+(instructions||'Сколько пряников получит каждый?')+'</output>',btn('serve','Подать к чаю','gold'));
  }
  let rideState;
  function ready(easy=false){
    if(!ride)ride=blizzard();
    mode='ride';ride.reset(easy);rideState=null;
    score.scene('ride');
    modal('ready','Ночная линия','Береги огонёк','<p>Две дороги заметает. Перед каждым порывом выбери дорожку <strong>без креста</strong>. Если искорка уже там, оставь её на месте.</p><p>Касайся полос внизу или нажимай 1, 2, 3. У тебя три деления тепла.</p>',
      btn('run','Поехали','gold')+btn('easy','Медленнее'),false);
  }
  const rideHtml=()=>`<div class="top race"><div class="meter"><b id="heat">◆ ◆ ◆</b><span id="passed">0 / 6</span></div>${round('pause','Пауза','pause')}</div>
    <div id="lanes">${['Слева','По центру','Справа'].map((l,i)=>btn('lane-'+i,l,i===1?'on':'')).join('')}</div>`;
  function run(){
    const next=ride.update(t,overlay?0:dt,camera);
    if(overlay)return;
    const prev=rideState;
    if(!prev||prev.passed!==next.passed){
      if(prev)score.fx(prev.heat>next.heat?'bad':'spark');
      if(!next.result)score.fx('wind');
    }
    $('#heat').textContent='◆ '.repeat(next.heat)+'◇ '.repeat(3-next.heat);
    $('#passed').textContent=next.passed+' / '+next.total;
    [...$('#lanes').children].forEach((el,i)=>el.classList.toggle('on',i===next.lane));
    rideState=next;
    if(next.result==='lose')modal('lost','Ночная линия','Огонёк погас','<p>Переведи свет на полосу без снежного креста. Повтор начнётся здесь, в метели.</p>',
      btn('again','Ещё раз','gold')+btn('easy','Медленнее')+btn('home','В меню'),false);
    if(next.result==='win')homecoming();
  }
  function ending(){
    mode='end';score.scene('end');score.fx('paper');
    if(!s.ending){
      modal('letter','Штемпель · Завтра','Веронике, вчера',
        '<p>«Привет! Это я, ты из завтра. Вчера я сказала папе “потом”, когда он позвал поиграть. И спрятала последнюю минуту в поезд, чтобы всегда успеть.</p><p>Теперь знаю, что с ней делать. А ты?»</p>',
        btn('gift','Позвать папу','gold')+btn('send','Отправить минуту дальше'),false);
    }else{
      const gift=s.ending==='gift';
      modal('final','00:00  ·  Медная пристань',gift?'Ещё одну партию':'С обратным билетом',
        '<p>'+(gift?'«Папа, у тебя есть минутка?» Из-за двери ответили, что есть даже семь. В эту ночь поезд опоздал ровно на одну партию в шашки.':'Вероника написала на конверте «Тому, кто не успел». Утром на тумбе лежал билет на двоих. С открытой датой.')+'</p>'+
        (totalStars()===3?'<p class="postcard">Открытка от совы ⟡ «Вероника, спасибо за звёзды. Теперь мне видно дорогу даже с закрытыми глазами. Шучу. Глаза открыты».</p>':'')+
        '<div class="collect">Звёзды · '+totalStars()+' / 3　 Встречи · '+(s.talks.toString(2).split('1').length-1)+' / 4　'+(s.tea?'Чай подан':'')+'</div>',
        btn('roam','Гулять по пристани','gold')+btn('choice','Другой финал')+btn('home','В меню'),false);
    }
  }
  const actions={
    cinema,watch(){if(film?.screening)film.resume(true)},
    play(){score.start();save();enter()},
    new(){modal('new','Новая поездка','Начать сначала?','<p>Сохранение «Девятого» заменится с начала новой игры.</p>',btn('reset','Начать сначала','gold')+btn('home','Отмена'))},
    reset(){s=fresh();notes=[];route=[0,0,0];tea=[0,0,0];actions.play()},
    sound(){
      muted=!muted;score.mute(muted);score.start();
      try{localStorage.setItem('copper.mute',muted?'1':'0')}catch{}
      $('[data-do="sound"]').outerHTML=sound();
    },
    close(){score.suspend(false);if(mode==='title')title();else layer('')},
    home(){score.suspend(false);title()},
    guide(){travel(goals[s.stage])},skip:finish,pause,help,log:journal,
    accept(){change(1);score.fx('whistle');speak('train','Видишь снежинку на стеллаже? Сними её. Только варежки не надевай. Билет должен растаять у тебя в ладони.',[['guide','К снежинке']])},
    why(){change(4);speak('mint','Машинист заснул за рулём. Он сова. Уверяет, что просто долго моргает. А без его поезда письмо так и не попадёт к тебе.',[['clue','Как его разбудить?']])},
    clue,
    time(){speak('rope','Через восемь минут. У моста свой будильник, пружинный. Если приедешь раньше, угодишь в депо. Позже — будешь ждать до завтра.')},
    storm(){speak('wick','Смотри на кресты в снегу. Их всегда два. Веди огонёк туда, где креста нет. И не дуй на него, это я тебе как специалист говорю.')},
    stars(){speak('post','Три золотые звезды с моей фуражки. Одна за чайной у дальних ящиков, две на другом конце канала по обе стороны от моста. Найдёшь все — пришлю открытку!')},
    tea(){instructions='';teaPuzzle()},
    undo(){notes.pop();instructions='';bellPuzzle()},
    ring(){
      if(notes.join('')==='201'){
        notes=[];score.fx('whistle');layer('');change(5);say('Сова проснулась! Теперь переведи стрелку у рельсов.',4);
      }else{
        instructions=notes.length<3?'Нужны все три удара.':notes[0]===1?'Серебро не может быть первым.':'Медь должна идти сразу за стеклом.';
        score.fx('bad');bellPuzzle();
      }
    },
    drive(){
      const sum=route.reduce((a,k,i)=>a+forks[i][k],0);
      if(sum===8){instructions='';departure();return}
      score.fx('bad');instructions=sum+' мин · '+(sum<8?'Слишком рано. Удлини путь.':'Мост уже закроется. Сократи путь.');routePuzzle();
    },
    serve(){
      if(tea.every(v=>v===5)){
        s.tea=true;save();score.fx('good');
        speak('mint','По пять! Для машиниста, почтальона и тебя. Я бы тоже взяла, но… Угадай, кто съел те девять?',s.stage===3?[['why','А почему стоит поезд?']]:[]);return;
      }
      score.fx('bad');instructions=tea.reduce((a,b)=>a+b,0)===15?'Всего верно! Теперь раздели поровну.':'Сначала посчитай, сколько осталось из 24 после чаепития.';teaPuzzle();
    },
    run(){layer('');score.fx('depart')},
    again(){ready();actions.run()},easy(){ready(true);actions.run()},
    gift(){s.ending='gift';change(8);ending()},send(){s.ending='send';change(8);ending()},
    choice(){s.ending='';change(7);ending()},
    roam(){s.stage=5;save();enter();say('Можно искать звёзды и зайти на чай. Стрелка снова запустит поезд.',5)}
  };
  document.addEventListener('click',e=>{
    const action=e.target.closest('button')?.dataset.do;if(!action)return;
    score.start();
    if(actions[action]){actions[action]();return}
    const [part,id,n]=action.split('-'),i=Number(id);
    if(part==='replay'&&reels[id]){replay(id);return}
    instructions='';
    if(part==='visit')travel(id);
    if(part==='lane')ride.move(i);
    if(part==='note'){
      if(!notes.includes(i))notes.push(i);else instructions='Этот колокол уже звучал. Кнопка «Назад» убирает последний удар.';
      port.bell(i,t);score.fx('bell'+(i+1));bellPuzzle();
    }
    if(part==='rail'){route[i]=Number(n);score.fx('switch');routePuzzle()}
    if(part==='plus'||part==='minus'){tea[i]=T.MathUtils.clamp(tea[i]+(part==='plus'?1:-1),0,24);score.fx('tap');teaPuzzle()}
  });
  function stickAt(e){
    const r=stick.getBoundingClientRect();
    let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    const d=Math.max(1,Math.hypot(x,y)/(r.width*.34));x/=d;y/=d;
    joystick[0]=x/(r.width*.34);joystick[1]=y/(r.width*.34);
    stick.firstElementChild.style.transform='translate('+x+'px,'+y+'px)';
  }
  for(const el of [stick,canvas]){
    el.onpointerdown=e=>{
      if(mode!=='walk'||overlay||e.button!==0)return;
      walk=null;say('');el.setPointerCapture(e.pointerId);
      drag.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:0,el});
      if(el===stick)stickAt(e);
    };
    el.onpointermove=e=>{
      const a=drag.get(e.pointerId);if(!a)return;
      if(el===stick){stickAt(e);return}
      const dx=e.clientX-a.x,dy=e.clientY-a.y;
      a.x=e.clientX;a.y=e.clientY;a.moved+=Math.hypot(dx,dy);
      cam[3]-=dx*3.1/Math.max(520,innerWidth);
      cam[4]=T.MathUtils.clamp(cam[4]+dy*2.15/Math.max(450,innerHeight),-1.28,1.21);
    };
    el.onpointerup=el.onpointercancel=e=>{
      const a=drag.get(e.pointerId);if(!a)return;
      drag.delete(e.pointerId);
      if(el===stick){joystick.fill(0);el.firstElementChild.style.transform='';return}
      if(e.type==='pointercancel'||a.moved>8)return;
      const ray=V(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,.3).unproject(camera).sub(camera.position).normalize();
      if(ray.y>=-.025)return;
      const end=camera.position.clone().addScaledVector(ray,-cam[1]/ray.y);
      if(clear(end.x,end.z))travel(null,[end.x,end.z]);else say('Выбери свободное место на земле.',1.8);
    };
  }
  addEventListener('keydown',e=>{
    if(e.code==='Escape'&&!e.repeat){
      if(overlay){if(panel.querySelector('[data-do="close"]'))actions.close()}
      else if(mode==='walk'||mode==='ride')pause();else if(mode==='film')finish();
    }
    if(overlay)return;
    if(mode==='ride'&&/^[123]$/.test(e.key))ride.move(+e.key-1);
    if(mode==='walk'){
      if(e.code==='Space'&&!e.repeat){e.preventDefault();actions.guide()}
      else keys.add(e.code);
    }
  });
  addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',release);
  document.addEventListener('visibilitychange',()=>{
    release();last=0;
    if(film?.screening){
      if(document.hidden){clearTimeout(film.timer);film.video.pause()}
      else film.resume();
    }
    if(document.hidden&&mode==='ride'&&!overlay)pause();
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();say('Восстанавливаем изображение…',90)});
  canvas.addEventListener('webglcontextrestored',()=>location.reload());
  function frame(now){
    const delta=last?(now-last)*.001:.016;last=now;
    if(film?.screening){requestAnimationFrame(frame);return}
    dt=Math.min(.06,delta);t+=dt;
    if(!low&&delta>.046&&++hold>65){low=1;size()}
    if(notice&&t>notice){say('');notice=0}
    if(mode==='film'){
      const u=T.MathUtils.clamp((t-film.start)/film.duration,0,1);
      if(film.video&&u>=film.at){projectReel(film);requestAnimationFrame(frame);return}
      film.draw(u);if(u===1)finish();
    }
    if(mode==='ride')run();
    if(mode!=='ride'){
      if(mode==='walk'&&!overlay)move();
      // Keep the bell mechanisms visible beside the panel on a landscape phone.
      if(overlay==='bells'&&innerHeight<=540&&ratio>1.5){
        const a=innerWidth*.22;
        if(!camera.view?.enabled||camera.view.offsetX!==a)camera.setViewOffset(innerWidth,innerHeight,a,0,innerWidth,innerHeight);
      }else if(camera.view?.enabled){camera.clearViewOffset();camera.aspect=ratio;camera.updateProjectionMatrix()}
      const page=mode==='title';
      if(page){
        const pan=reduced?0:Math.sin(t*.21)*.17;
        cam=ratio<.91?View.look([2.35+pan,1.76,1.98],[4.28,2.77,-9.6],48):
          View.look([1.37+pan,1.43,-1.45],[2.67,2.11,-9.05],53);
      }
      pose(cam);
      const scene=where==='port'?port:room;
      scene.update(t,dt,{...s,title:page,depart},camera.position,talker||walk?.id);
      if(mode==='walk'&&!overlay)project();
      renderer.render(scene.scene,camera);
    }else renderer.render(ride.scene,camera);
    requestAnimationFrame(frame);
  }
  title();requestAnimationFrame(frame);
})();
