globalThis.HudLayout=(()=>{
  'use strict';
  // Older tickets and device preferences stay readable. The old switch no
  // longer controls any navigation. Keep the shared title markup untouched.
  if(typeof document!=='undefined'){
    for(const id of ['quick-travel','quick-note']){
      const el=document.getElementById(id);
      if(el){el.hidden=true;el.disabled=true;el.remove?.();}
    }
  }
  const reach=2.8;
  const field=s=>globalThis.Tracks?.kind(s);
  // A station on the forward landing of each disconnected deck. Continuous
  // trails have their own physical crossings, compass and interaction ranges.
  function sign(s){
    if(field(s))return null;
    if(s.scene==='garden')return [1.32,1.48,1.18,.44,.49,.19];
    if(s.scene==='beyond')return [1.48,Atlas.level(s.passage,-2.62)+1.48,-2.62,.44,.49,.19];
    return null;
  }
  function scenery(s,scene){
    const target=sign(s);
    if(!target)return scene;
    const [x,y,z]=target,m=Mesh.workshop(),brass=0xffc674;
    m.group('waypost');
    m.post(x,y-1.49,z,.18,.16,brass,.12);
    m.post(x,y-1.36,z,.085,1.73,0x552c48,.067);
    for(const dir of [-1,1]){
      const h=y+dir*.16;
      m.box(x,h,z,.83,.26,.13,0x126267,.28);
      for(const side of [-1,1]){
        const face=z+side*.075;
        m.rod([x-dir*.31,h,face],[x+dir*.28,h,face],.025,brass,.025,5,.9);
        for(const v of [-1,1])m.rod([x+dir*.15,h+v*.083,face],[x+dir*.3,h,face],.029,brass,.029,5,1);
      }
    }
    m.post(x,y+.34,z,.15,.18,brass,.12,8,1);
    m.post(x,y+.52,z,.17,.12,0x126267,0);
    m.glow(x,y+.43,z+.12,.83,brass,.48,'wayglow');
    return {...scene,data:{...scene.data,...m.finish()}};
  }
  function distance(s,camera){
    const [x,,z]=sign(s);
    const c=camera||s.camera||(s.scene==='garden'?View.poses[s.view]:Atlas.pose(s.passage,s.view));
    return Math.hypot(c[0]-x,c[2]-z);
  }
  function exits(s){
    const garden=s.scene==='garden';
    const zones=garden?Garden.zones:Passage.zones;
    const keys=garden?Garden.neighbors(s.garden):Passage.exits(s.passage);
    return keys.map(k=>UI.btn((garden?'g go ':'late go ')+k,zones[k])).join('');
  }
  function roads(s){
    const d=distance(s);
    const body=d<reach?UI.row(exits(s))+UI.row(UI.btn('garden','Парус в сад'),UI.btn('home','Поезд домой')):
      UI.p('Подойди к зелёному указателю с золотыми стрелками на краю настила. До него '+Math.ceil(d)+' м.')+
      UI.main('orient waypost','Повернуться к указателю');
    return UI.panel('Указатель',body);
  }
  function arrange(hud,s){
    const dock=hud.querySelector('.dock');
    if(!dock||hud.querySelector('.textual'))return;
    // Keep the original inspect, chapter and quest buttons, including their classes.
    for(const button of dock.querySelectorAll('button[data-go]')){
      const cmd=button.dataset.go;
      if(/^(view |g go |late go |menu map$)/.test(cmd))button.remove();
    }
    if(sign(s))dock.insertAdjacentHTML('beforeend',UI.btn('menu roads','Пути','chosen','hidden aria-haspopup="dialog"'));
  }
  // Called on release, keyboard step and resize, before measuring the footer.
  function proximity(hud,s,camera){
    const button=hud.querySelector('[data-go="menu roads"]');
    if(button)button.hidden=!sign(s)||distance(s,camera)>=reach;
  }
  // The initial room and its first departure have their own guided interaction.
  const walking=(s,problem)=>!s.text&&!problem&&(s.scene!=='room'||!!s.keeper);
  const target=(s,k)=>k==='waypost'?sign(s):Stage.targets(s)[k];
  function range(s,k){
    const t=target(s,k),c=Stage.preset(s);
    if(!t)return Infinity;
    // The letter hangs over water. Read it from the end of the repaired bridge.
    if(s.scene==='city'&&k==='tower')return Math.hypot(c[0]-.25,c[2]+3.15);
    // The paper sail is offshore. Its mooring is beside the wheel on the bank.
    if(s.scene==='garden'&&k==='end')return Math.hypot(c[0]-t[0],c[2]-t[2]-4.76);
    return Math.hypot(c[0]-t[0],c[2]-t[2]);
  }
  function near(s,k){
    if(field(s)&&s.trails.high)return false;
    const r=s.scene==='room'?1.8:s.scene==='city'&&k==='tower'?1.35:reach;
    return range(s,k)<r;
  }
  function turn(s,k){
    const c=Stage.preset(s),t=target(s,k);
    if(!t)return s;
    const cam=View.look(c.slice(0,3),t.slice(0,3),c[5]);
    cam[4]=Math.max(-1.3,Math.min(1.2,cam[4]));
    return Stage.safeCamera(s,cam)?{...s,camera:cam}:s;
  }
  // One decision for rendered controls and dispatched commands, including pins.
  function allowed(s,cmd,key){
    const [op,k]=cmd.split(' ');
    const atPost=key==='roads'&&sign(s)&&distance(s)<reach;
    const ticket=s.scene==='city'&&['tram','gate','moth'].includes(s.focus)&&near(s,s.focus);
    if(op==='view'||op==='quick'||cmd==='menu places')return false;
    if(op==='open')return near(s,k);
    if(cmd==='menu roads')return !!sign(s);
    if(op==='wild'){
      if(k==='surface'||k.startsWith('step.'))return false;
      if(k==='enter')return near(s,'grotto');
      if(k==='freight')return near(s,'customs');
      if(Tracks.names[k])return near(s,k);
    }
    if(op==='late'||op==='g'){
      if(k==='map'||k==='jump')return false;
      if(k==='go')return op==='late'&&atPost;
    }
    if(op==='puzzle'||op==='practice')return near(s,({city:'courier',market:'platform',garden:'glass',room:'clock'})[s.scene]);
    if(op==='frostMail')return near(s,'post')||near(s,'switcher');
    if(op==='leave')return near(s,'tram');
    if(op==='garden')return ticket||atPost;
    if(op==='home')return ticket||atPost||s.scene==='market'&&s.focus==='platform'&&near(s,'platform');
    if(op==='beyond')return ticket||s.scene==='garden'&&near(s,'end')||s.scene==='room'&&s.focus==='train'&&near(s,'train');
    if(op==='dive')return near(s,'train');
    if(op==='ride')return near(s,'radio')||near(s,'train');
    return true;
  }
  function sheet(content,s,key,problem){
    if(s.text||problem)return;
    if(!walking(s,problem)){
      for(const button of content.querySelectorAll('button[data-go]')){
        if(button.dataset.go.startsWith('view '))button.remove();
      }
      return;
    }
    if(sign(s)&&(key==='items'||key==='map')){
      content.insertAdjacentHTML('afterbegin',UI.btn('menu roads',distance(s)<reach?'Указатель · выбрать путь':'Где указатель?','chosen'));
    }
    const list=key==='items';
    if(list)content.insertAdjacentHTML('afterbegin',UI.note(field(s)&&s.trails.high?
      'Для разговора или осмотра спустись кнопкой «К земле».':
      'К дальнему огоньку можно повернуться. Подойди и коснись его, чтобы действовать.'));
    for(const button of content.querySelectorAll('button[data-go]')){
      const cmd=button.dataset.go,[op,k]=cmd.split(' ');
      if(op==='open'&&(!list||!near(s,k))){
        if(!target(s,k)){button.remove();continue;}
        const name=UI.title(s,k);
        // No chain of remote conversations or automatic close-ups.
        if(!list&&!['map','hint','side','search','notes'].includes(key)){
          if(['ferryman','tea','courier','post','platform'].includes(key)&&s.scene!=='beyond'){
            button.remove();continue;
          }
          const note=document.createElement('span');
          note.className='note';note.textContent='Подойди к огоньку «'+name+'».';
          button.replaceWith(note);continue;
        }
        button.dataset.go='orient '+k;
        button.textContent='Повернуться · '+name+' · '+Math.ceil(range(s,k))+' м';
        button.title='Повернуться на месте';
        continue;
      }
      if(allowed(s,cmd,key))continue;
      if((op==='g'||op==='late')&&['go','map'].includes(k)&&key!=='search'){
        const name=document.createElement('span');
        name.className='note';name.textContent=button.textContent;
        button.replaceWith(name);
      }else button.remove();
    }
  }
  return {sign,scenery,arrange,proximity,sheet,roads,walking,allowed,near,range,turn};
})();
