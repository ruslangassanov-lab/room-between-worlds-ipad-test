Departure.enter((journal,s,first,activated) => {
  'use strict';
  const $=id=>document.getElementById(id);
  const panel=$('panel'),hud=$('hud'),content=$('content'),heading=$('heading');
  let menus=[],peek=false,preview=null,voice,swipe,ignoreClick=0;
  let previousFocus=null,currentKey='',tipTimer;
  let interlude=null,chat=null,compassExplained=false;
  const talks=Talk.session();
  function resume(skipped){
    const pending=interlude;
    interlude=null;
    refresh();
    if(!pending)return;
    const {beat,msg}=pending;
    if(!panel.open)(hud.querySelector('[data-go="dive"]')||hud.querySelector('footer button:not([disabled])'))?.focus({preventScroll:true});
    notify(journal.issue||(skipped?beat.summary:msg));
  }
  const stage=Stage.stage($,execute,resume,camera=>{
    Ambience.step(s.camera||(Tracks.kind(s)?Tracks.pos(s):s.scene==='beyond'?Atlas.pose(s.passage,s.view):View.poses[s.view]),camera);
    const next=Tracks.land(s,camera);
    if(Quest.valid(next)){
      s=next;
      if(Tracks.kind(s))refresh('walk');
      if(!journal.write(s))notify(journal.issue);
    }
    return s;
  });
  const mechanism=$('mechanism');
  let activePuzzle=null;
  function playPuzzle(id,practice=false){
    if(activePuzzle||!id||id!==Quest.available(s))return;
    if(practice&&!Quest.reward(s,id))return;
    stage.finish();
    const back=document.activeElement;
    const earned=s.crystals.earned.length;
    mechanism.showModal();
    try{
      activePuzzle=MathQuests.mount(mechanism,{
        sceneId:id,snapshot:practice?undefined:s.puzzles[id],motion:s.motion,
        onSave(snapshot){
          if(practice)return true;
          const next=Crystals.award(s,{...s,puzzles:{...s.puzzles,[id]:snapshot}},id);
          if(id!==snapshot.sceneId||!Quest.valid(next))return false;
          if(!journal.write(next))return false;
          s=next;
          return true;
        },
        onWin(){sound([0,3,1]);},
        onExit(){
          const old=s,result=Quest.reward(s,id);
          activePuzzle=null;mechanism.close();
          if(result&&!practice){
            clear();
            action('view',id==='room.loop'?'stars':result.view);
          }
          const bonus=s.crystals.earned.length>earned?' +2 💎. '+UI.purse(s)+'.':'';
          saved(old,'puzzle',practice?'Пробная поездка. На билете всё осталось как было.':(result?.change||'')+bonus);
          if(!result)Array.from(document.querySelectorAll('button[data-go]')).find(b=>
            b.dataset.go===back?.dataset?.go&&b.getClientRects().length)?.focus({preventScroll:true});
        }
      });
    }catch{
      mechanism.close();notify('Не удалось открыть механизм. Остальной путь доступен.');
    }
  }
  mechanism.addEventListener('cancel',e=>{e.preventDefault();activePuzzle?.exit();});
  function effects(){
    if(!activated||!s.sound||document.hidden)return;
    try{
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return;
      if(!voice)voice=new Context();
      if(voice.state!=='running')voice.resume().catch(()=>{});
      Ambience.scene(voice,s,stage.transit);
    }catch{ /* Controls stay usable when the browser denies audio. */ }
  }
  for(const event of ['pointerdown','pointerup','touchend','keydown','click'])
    document.addEventListener(event,e=>{if(e.isTrusted){activated=true;effects();}},{capture:true,passive:true});
  let storyActive=false;
  window.addEventListener('storybeat',({detail})=>{
    if(detail.id==='dive'&&detail.phase==='impact')sound([3],.24);
    if(detail.phase==='impact'){
      const hit={bridge:[3],silk:[1],film:[3,1],seal:[0],sign:[3],seed:[1],parcel:[3]}[detail.id];
      if(hit)sound(hit);
    }
    if(detail.phase==='start'){
      storyActive=true;
      Music.stopSpeech();
      Music.scene(s,true);
      Ambience.scene(voice,s,true);
    }else if(storyActive&&(detail.phase==='end'||detail.phase==='skip')){
      storyActive=false;
      Music.scene(s,false);
      Ambience.scene(voice,s,false);
    }
  });
  function sound(seq=[0],x=0,whistle=false){
    if(!s.sound||document.hidden)return;
    try{
      effects();
      if(!voice)return;
      const out=x?Ambience.spatial(voice,x):voice.destination;
      Music.duck(.15+seq.length*.485);
      seq.forEach((v,i)=>{
        if(v===2)return;
        for(const hz of v===3?[523,659]:[v===1?392:523]){
          const osc=voice.createOscillator(),gain=voice.createGain(),t=voice.currentTime+.036+i*.485;
          const len=whistle?(i?.37:.32):v===1?.405:.162;
          osc.type='sine';osc.frequency.value=hz;
          if(whistle){
            osc.frequency.setValueAtTime(hz*.89,t);
            osc.frequency.exponentialRampToValueAtTime(hz,t+.074);
            osc.frequency.exponentialRampToValueAtTime(hz*.97,t+len);
          }
          gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.065,t+.021);
          gain.gain.exponentialRampToValueAtTime(.0001,t+len);
          osc.connect(gain);gain.connect(out);osc.start(t);osc.stop(t+len+.01);
        }
      });
    }catch{notify('Без звука. Ритм можно прочитать по знакам.');}
  }
  function notify(message){
    clearTimeout(tipTimer);
    const target=panel.open?$('feedback'):$('message');
    target.textContent=message;target.hidden=!message;
    if(message)tipTimer=setTimeout(()=>{target.hidden=true;},message.length>130?15000:6800);
  }
  const inPassage=()=>s.scene==='beyond';
  const inGarden=()=>s.scene==='garden';
  const chapter=(a,b)=>{s=Quest.change(s,'chapter',[a,b]);};
  const action=(a,b)=>{s=Quest.change(s,a,b);};
  function clear(){
    menus=[];peek=false;
    if(inPassage()){if(s.passage.panel)action('late',['back']);}
    else if(inGarden()){
      if(s.garden.drawer)chapter('back');
      if(s.garden.panel)chapter('back');
    }else if(s.focus)action('close');
  }
  function dialogue(){
    if(chat)return Talk.view(chat);
    const m=menus.at(-1);
    if(m?.startsWith('english'))return English.view(s,m);
    if(m)return UI.menu(s,m,0,journal.backup,preview);
    if(inPassage())return s.passage.panel?Folio.object(s):null;
    if(inGarden()){
      const v=s.garden.panel?Instruments.instrument(s.garden,peek,s):null;
      if(v&&s.garden.panel==='glass')v.body=UI.extra(s)+v.body;
      if(v&&s.garden.panel==='iva')v.body+=English.offer(s);
      return v;
    }
    const v=s.focus?UI.object(s):null;
    if(v&&s.focus==='courier')v.body+=English.offer(s);
    return v;
  }
  function showTrail(button,open){
    button.setAttribute('aria-expanded',String(open));
    button.closest('.trail').classList.toggle('revealed',open);
    $('trail-aim').hidden=!open;
    stage.resize();
  }
  function speaking(key){
    return ['ferryman','tea','courier','moth','iva','reed','snail','silk','field.signal','field.tish','field.wick'].includes(key)||
        inGarden()&&key==='tram'||s.scene==='market'&&(['post','platform'].includes(key)||key==='customs'&&s.sent)||
        inPassage()&&Passage.speakers.includes(key);
  }
  function refresh(why=''){
    const last=document.activeElement,cmd=last?.dataset?.go,tag=last?.dataset?.tag;
    const view=dialogue(),key=chat?'chat.'+chat.id+'.'+chat.page:menus.at(-1)||(inPassage()?s.passage.panel:inGarden()?s.garden.panel:s.focus);
    const sheet=key==='point'&&s.passage?.preview?'trial':key;
    const changed=currentKey!==sheet;
    const intro=s.scene==='market'&&s.line<2;
    const film=inPassage()&&(s.passage.preview||s.passage.panel==='film');
    Music.scene(s,stage.transit||intro||film||key==='coda'||key==='replay'||(s.passage?.ending&&key==='train'));
    if(!s.sound&&voice){voice.close().catch(()=>{});voice=null;}
    Ambience.scene(voice,s,stage.transit);
    if(!panel.open&&view)previousFocus=cmd;
    currentKey=sheet;
    hud.hidden=stage.transit;
    if(!stage.transit){
      hud.innerHTML=UI.hud(s,stage.problem);
      HudLayout.arrange(hud,s);
    }
    document.body.classList.toggle('moon',s.skin==='moon');
    document.body.classList.toggle('reading',!!view);
    document.body.classList.toggle('text',s.text||!!stage.problem);
    document.body.classList.toggle('reduced',s.motion==='reduced');
    $('feedback').hidden=true;$('message').hidden=true;
    if(view){
      const offset=content.scrollTop;
      heading.textContent=view.name;
      const walking=HudLayout.walking(s,stage.problem);
      const conversation=!!chat||speaking(key);
      panel.classList.toggle('conversation',walking&&conversation);
      const options=conversation||walking&&key!=='items'?'':Talk.options(s,stage.problem,key,stage.actors);
      const end=conversation&&!chat&&!view.body.includes('data-go="close"')?UI.row(UI.btn('close','До встречи')):'';
      content.innerHTML=view.body+options+end;
      // A dialogue never offers another speaker, including in the text scene.
      if(conversation)for(const button of content.querySelectorAll('button[data-go]')){
        if(/^(open|orient|chat|view) /.test(button.dataset.go))button.remove();
      }
      HudLayout.sheet(content,s,key,stage.problem);
      $('help').hidden=!!chat||!!menus.length;
      panel.classList.toggle('large',!!view.large);
      if(!panel.open)panel.showModal();
      let next;
      if(!changed){
        if(cmd)next=Array.from(panel.querySelectorAll('button')).find(b=>b.dataset.go===cmd&&!b.disabled);
        if(tag!==undefined)next=panel.querySelector('[data-tag="'+tag+'"]');
      }
      (next||heading).focus({preventScroll:true});
      content.scrollTop=changed?0:offset;
    }else if(panel.open){
      panel.close();
      content.innerHTML='';
      const back=Array.from(hud.querySelectorAll('button')).find(b=>b.dataset.go===previousFocus);
      (back||hud.querySelector('[data-go="menu items"]'))?.focus({preventScroll:true});
    }else if(cmd&&why!=='dive'){
      Array.from(hud.querySelectorAll('button')).find(b=>b.dataset.go===cmd)?.focus({preventScroll:true});
    }
    if(!view&&!stage.transit&&(why==='dive'||s.scene==='room'&&['send','open','couple','wind','light'].includes(why)))
      (hud.querySelector('[data-go="dive"]')||hud.querySelector('[data-go="menu items"]'))?.focus({preventScroll:true});
    if(journal.issue)notify(journal.issue);
  }
  function showBeat(beat,why,msg){
    // The reducer and journal have finished. Suspend only the presentation.
    clearTimeout(tipTimer);
    interlude={beat,msg};
    swipe=null;
    if(panel.open)panel.close();
    hud.hidden=true;
    $('message').hidden=true;
    document.body.classList.remove('reading');
    stage.update(s,why,beat);
    if(stage.transit)$('skip').focus({preventScroll:true});
  }
  function saved(old,why,msg){
    if(old!==s){
      // A solved puzzle or a closed panel must not move the player's feet.
      if(HudLayout.walking(old,stage.problem)&&old.scene===s.scene&&old.passage?.zone===s.passage?.zone&&
         Tracks.kind(old)===Tracks.kind(s)&&!['restore','reset','again','wild','orient'].includes(why)){
        const cam=Stage.preset(old);
        if(!s.camera&&Stage.safeCamera(s,cam)){
          const automatic=Stage.preset(s);
          if(cam.some((n,i)=>n!==automatic[i]))s={...s,camera:cam};
        }
        // Keep the new span or the trial train in sight even from a side approach.
        if(inPassage()&&!s.trails.cave){
          if(!old.passage.done.cross&&s.passage.done.cross)s=HudLayout.turn(s,'horn');
          if(!old.passage.preview&&s.passage.preview){
            const eye=Stage.preset(s).slice(0,3);
            s={...s,camera:View.look(eye,[0,Atlas.level(s.passage,-7)+1.98,-7],65)};
          }
        }
      }
      if(!Quest.valid(s)){s=old;msg='Этот ход недоступен.';}
      else if(!journal.write(s,why==='reset')&&
        (why==='crystal'||why==='turn'&&Crystals.paid(old))){
        s=old;
        msg=journal.issue||'Ход не сохранён. Попробуй ещё раз.';
      }
      if(s!==old&&why==='crystal'&&menus.at(-1)==='assist')menus.pop();
      if(s!==old&&why==='turn'&&!s.focus){msg='Рельсы сошлись. Девятый ждёт под часами.';}
    }
    if(why!=='crystal'&&why!=='restore'&&s.crystals.earned.length>old.crystals.earned.length)
      msg='+2 💎 · '+UI.purse(s)+'. '+(msg||'');
    const beat=Animatics.select(old,s,why);
    if(beat&&['film','sign','seal','seed','silk','pursuit'].includes(beat.id))msg=beat.summary;
    if(beat&&stage.canPlay(s))return showBeat(beat,why,msg);
    refresh(why);
    stage.update(s,why);
    hud.hidden=stage.transit;
    if(stage.transit){Music.scene(s,true);Ambience.scene(voice,s,true);$('skip').focus({preventScroll:true});}
    if(why==='open'&&panel.open&&!stage.transit){
      if(s.scene==='room'&&s.focus==='radio'&&!s.keeper)Music.speak('train',content,s.sound?1550:0);
      if(inGarden()&&s.garden.panel==='iva')Music.speak('iva',content);
      if(s.scene==='market'&&!s.frostMail&&(s.focus==='post'||menus.at(-1)==='field.switcher'))
        Music.speak('postman',content);
    }
    if(beat)Animatics.cue(beat,'skip');
    if(beat||msg)notify(journal.issue||beat?.summary||msg);
  }
  function exportFile(){
    const data=Quest.exportSave(s);
    if(!data)return;
    const a=document.createElement('a');
    const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));
    a.href=url;a.download='night-line-v'+Quest.version+'.json';
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),40000);
  }
  function execute(command){
    resetPull();
    Music.stopSpeech();
    if(stage.transit){if(command==='skip')stage.finish();return;}
    if(activePuzzle)return;
    stage.pause();
    const old=s;
    let [cmd,arg,value]=command.split(' '),msg='';
    // A chat is a temporary sheet over the current menu or quest. Do not
    // run the reducer, cue a story beat, reframe the camera or write a slot.
    if(!s.text&&!stage.problem&&cmd==='view')return;
    if(panel.open&&speaking(currentKey)&&['open','orient','view','chat'].includes(cmd))return;
    if(chat||cmd==='chat'||cmd==='chatNext'){
      if(!chat&&cmd==='chat')chat=talks.start(s,stage.problem,arg,stage.actors);
      else if(chat&&cmd==='chatNext')chat.page=1;
      else if(chat&&(cmd==='back'||cmd==='close')){
        chat=null;
        if(cmd==='close')menus=[];
      }else return;
      stage.talk?.(chat?.id);
      refresh();stage.resize();return;
    }
    if(cmd==='hint'||arg==='hint'&&['g','late'].includes(cmd))return;
    const menu=k=>{menus.push(k);};
    if(HudLayout.walking(s,stage.problem)&&!HudLayout.allowed(s,command,menus.at(-1))){
      if(cmd==='open'&&Number.isFinite(HudLayout.range(s,arg)))cmd='orient';
      else return;
    }
    if(cmd==='open'&&arg==='waypost'){cmd='menu';arg='roads';}
    switch(cmd){
      case 'orient':{
        clear();
        s=HudLayout.turn(s,arg);
        const d=Math.ceil(HudLayout.range(s,arg));
        if(Number.isFinite(d))msg=s.trails.high?'Спустись кнопкой «К земле».':
          (arg==='waypost'?'Указатель':UI.title(s,arg))+' · '+d+' м. '+(HudLayout.near(s,arg)?'Коснись огонька.':'Подойди к огоньку.');
        break;
      }
      case 'frostMail':
        if(!panel.open||!FrostMail.available(s))return;
        stage.finish();
        swipe=null;
        try{
          mechanism.showModal();
          activePuzzle=FrostMail.mount(mechanism,s,won=>{
            activePuzzle=null;
            mechanism.close();
            if(!won||!FrostMail.available(s)){stage.resize();return;}
            clear();
            s=Crystals.award(s,FrostMail.reward(s),'frostMail');
            saved(old,'frostMail',FrostMail.message);
            if(journal.issue)notify(journal.issue);
          });
        }catch{
          mechanism.close();notify('Фонарь пока не зажёгся. Можно продолжать путь.');
        }
        return;
      case 'practice':playPuzzle(arg,true);return;
      case 'puzzle':playPuzzle(arg);return;
      case 'english':{
        if(!panel.open)return;
        const step=English.play(s,menus.at(-1),arg,value);
        if(!step||!Quest.valid(step.state))return;
        if(menus.length)menus.pop();
        menu(step.page);
        s=step.state;
        break;
      }
      case 'menu':
        if(arg?.startsWith('english'))return;
        if(arg==='letter'&&!Crystals.pending(s)||arg==='assist'&&(menus.length||!Crystals.canHelp(s)))return;
        menu(arg);break;
      case 'crystal':
        if(menus.at(-1)==='assist'){
          const plan=Crystals.offer(s);
          if(!plan?.available||arg!==(plan.repeat?'rebuild':'pay')+':'+plan.k)return;
          action(cmd,arg);
          if(s!==old)msg=UI.changed(s,plan.k);
        }else{
          if(menus.at(-1)!=='letter'||!Crystals.pending(s))return;
          if(arg!=='window'){notify('Кролика здесь нет. Посмотри, откуда тянется мишура.');return;}
          action(cmd,arg);
        }
        break;
      case 'back':if(menus.length){menus.pop();}else clear();break;
      case 'close':clear();break;
      case 'dismiss':action('line');action('line');break;
      case 'view':clear();action('view',arg);break;
      case 'wild':
        clear();action(cmd,arg);
        msg=Guide.feedback(old,s,arg);
        if(msg)sound([0,3,1]);
        else if(arg==='face'&&!compassExplained&&Tracks.kind(s)&&!s.text&&!stage.problem){
          const key='between-worlds-quay-test.compass:'+location.pathname;
          try{compassExplained=sessionStorage.getItem(key)==='1';}catch{}
          if(!compassExplained){
            msg='Стрелка поворачивает вид. Чтобы идти, коснись земли или двигай круг.';
            compassExplained=true;
            try{sessionStorage.setItem(key,'1');}catch{}
          }
        }
        break;
      case 'open':{
        const pan=Ambience.direction(s,arg);
        clear();
        if(arg==='grotto'&&Tracks.caveGate(s)){Ambience.tap(pan);menu('grotto');break;}
        if(Tracks.kind(s)&&Object.hasOwn(Tracks.names,arg)){Ambience.tap(pan);menu('field.'+arg);break;}
        if(inPassage()){
          action('late',['open',arg]);
          if(Passage.docs.includes(arg)){
            sound([0],pan);
            if(s.passage.read.length>old.passage.read.length)msg=Libretto.discovery(arg);
          }
        }else if(inGarden()){
          chapter('open',arg);
          const x=Scenes.markers[s.garden.zone][arg][0];
          if(!Tracks.kind(s))action('view',x>1.3?'east':x< -1.3?'west':'garden');
          if(arg==='call'&&s.garden.panel==='call'){
            const i=Garden.callHere(s.garden);
            sound(Garden.calls[i].beats,pan);
            // Stay on the path on first contact. The same flower replays on request.
            if(old.garden.heard!==s.garden.heard){
              chapter('back');
              msg=Garden.echo(i)+'. Звонница · огней '+Garden.calls.filter((_,n)=>s.garden.heard>>n&1).length+' из 3.';
            }
          }
        }else{
          action('open',arg);
          if(!Tracks.kind(s)&&!HudLayout.walking(old,stage.problem))action('view',Stage.focus[arg]);
          if(arg==='ice'||arg==='radio')sound([0,3,1],pan);
          if(!old[arg]&&s[arg]&&!s.focus)msg={
            ice:'Снежинка отбила ритм. ● Короткий · ●● Аккорд · ━ Долгий',
            floor:'От стола к ковру · 1, потом 2, затем 3 и 4 рядом.',
            book:'Расписание гудков и порядок станций теперь в записях.'
          }[arg];
        }
        // A nearby speaker selected via Inspect may be behind the player.
        // Leave the upper part of the frame for the actor above the dialogue.
        if(HudLayout.walking(old,stage.problem)&&
           (old.scene==='city'&&['moth','courier','ferryman','tea'].includes(arg)||
            inGarden()&&['iva','reed','snail','silk','tram'].includes(arg)||
            inPassage()&&Passage.speakers.includes(arg))){
          const camera=HudLayout.turn(old,arg).camera?.slice();
          if(camera){
            camera[4]=Math.max(-1.3,camera[4]-.31);
            if(Stage.safeCamera(s,camera))s={...s,camera};
          }
        }
        if(!['ice','radio','call'].includes(arg)&&!Passage.docs.includes(arg))Ambience.tap(pan);
        break;
      }
      case 'peek':peek=!peek;break;
      case 'g': {
        const g=s.garden;
        if(!inGarden())return;
        if(arg==='go'||arg==='map'){
          clear();
          if(arg==='go')chapter('go',value);
          else{chapter('drawer','map');chapter('jump',value);}
          if(g.zone===s.garden.zone)msg='Дорога пока закрыта.';
        }else{
          chapter(arg,value);
          if(arg==='beat')sound([Number(value)]);
          if(arg==='test')sound([0,1]);
          if(arg==='solve'){
            if(s.garden.done[g.panel]){msg=Garden.response[g.panel];sound([0,3,1]);}
            else msg=({
              shade:'Стекло дрогнуло. Сравни боковые листья и острия.',
              song:g.heard!==7?'Нужны отклики всех трёх цветов.':'Читай по стрелкам. Последний удар одного цветка и первый удар следующего занимают одну долю.',
              tags:g.evidence!==7?'Нужны три свидетельства. Загляни в записи.':'Сверь улики в записях. У каждого ствола должно быть своё имя и свой голос.',
              choir:'На четвёртом взмахе нужна тишина, на остальных по одному голосу.'
            })[g.panel]||'Попробуй другой путь.';
          }
          if(arg==='sail'&&g.boards.route.length===s.garden.boards.route.length)msg='Здесь так не пройти. Проверь порядок огней и свободные камни.';
          if(arg==='finish'&&s.garden.complete){msg='Семя у тебя. Разверни карту дюн на парусе в Устье.';sound([3,1]);}
        }
        break;
      }
      case 'late':{
        if(!inPassage()&&arg!=='rewind')return;
        if(['go','map','rewind'].includes(arg))clear();
        action('late',[arg,value]);
        msg=Folio.feedback(old,s,arg);
        if(['go','map','choose','pull','commit','solve'].includes(arg)){
          const quiet=arg==='choose'&&['rest','seal','keep'].includes(value);
          sound(quiet?[1]:Folio.chime(s,arg));
        }
        if(arg==='move'&&old.passage.panel==='wire'&&s.passage.boards.seed[0]){
          const r=Passage.pulse(s.passage,s.keeper);
          sound((value==='0'?r.there===4:r.back===7)?[3]:[0]);
        }
        break;
      }
      case 'listen':
        if(!s.sound)notify('Эффекты выключены. Ритм показан в знаках.');
        else if(inGarden()){
          const b=s.garden.boards;
          sound(s.garden.panel==='choir'?Garden.chorus(b.choir).map(n=>n>1?3:n?0:2):b.song);
        }else sound([0,3,1]);
        return;
      case 'play':
        sound(Garden.calls[Number(arg)].beats);
        if(!s.sound)notify('Эффекты выключены. Ритм показан в знаках.');
        return;
      case 'export':exportFile();return;
      case 'import':$('file').click();return;
      case 'backup':if(journal.backup){preview=journal.backup;menu('restore');}break;
      case 'restore':
        if(preview){s=preview;preview=null;menus=[];peek=false;}
        break;
      case 'reset':menus=[];preview=null;action(cmd);break;
      case 'beyond':case 'again':case 'home':case 'garden':case 'leave':case 'dive':case 'ride':
        if(inPassage())clear();
        if(cmd==='beyond'||cmd==='again')sound([1,0,3]);
        if(cmd==='dive'){
          if(s.keeper)sound([0,3,1]);else sound([1,3],-.19,true);
          if(!s.keeper)msg='Девятый: «Эй, слева! Я застрял на мосту!»';
        }
        menus=[];action(cmd);break;
      default:
        action(cmd,arg);
        if(cmd==='sound'&&s.sound)sound([0,3,1]);
        if(['light','wind','turn','board','wheel'].includes(cmd))sound();
        if(cmd==='couple')msg=s.routed?'Сцепка встала на место.':'Сверь билеты с клетками классиков. У двух билетов из одного ряда должен быть одинаковый гудок.';
        if(cmd==='send'){
          if(s.tuned){sound([0,3,1]);action('view','nose');}
          else msg='Сверь число вспышек с окнами каждой башни. Вводи числа в порядке из тетради, а не слева направо по замку.';
        }
        if(cmd==='deliver')msg=s.sent?'Слово доставлено!':'Проверь первый и последний грузы. По накладной шарф и письмо должны ехать в одном ряду.';
        if(cmd==='keep'&&!old.keeper&&s.keeper)sound(arg==='bell'?[3]:[1,0]);
    }
    // On success uncover the changed object. No extra acknowledgement or cut.
    if(s!==old&&s.scene==='room'&&s.focus){
      if(cmd==='couple'&&!old.routed&&s.routed)action('close');
      if(cmd==='wind'&&old.hour&&!s.hour){action('close');msg='Полночь. В замке зажглись две башни.';}
      if(cmd==='light'&&old.lights!==7&&s.lights===7){action('close');msg='Горят все три башни. Сосчитай окна.';}
    }
    // First discoveries belong to the walk. Keep the complete entry on reinspection.
    if(s!==old&&cmd==='open'){
      if(s.scene==='city'&&!old.read&&s.read){
        clear();msg='Под письмом ещё целая пачка. Часовщик вернул вчера ради завтрака с Девятым. И так 1095 раз.';
      }
    }
    if(cmd==='keep'&&!old.keeper&&s.keeper)msg=s.keeper==='bell'?'Звенит Девятый. Свет в звонке. Билет в сад у трамвая.':'Огонёк бежит по нити Шёлка. Билет в сад у трамвая.';
    if(cmd==='late'&&arg==='choose'&&old.passage.wind!==s.passage.wind)
      msg=s.passage.wind==='fair'?'Раструб разнёс имена. Рынок проснулся. Открыта дорога глашатаев.':'Раструб стих. Соль ищет сестру сама. Открыт теневой путь к печи.';
    if(s!==old&&['restore','reset','again'].includes(cmd))talks.reset();
    saved(old,cmd,msg);
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-go]');
    if(!button||button.disabled)return;
    if(button===cancelledPull&&e.detail){cancelledPull=null;return;}
    if(performance.now()<ignoreClick&&button.classList.contains('wheel'))return;
    if(button.dataset.go==='trail'){
      showTrail(button,button.getAttribute('aria-expanded')!=='true');
      return;
    }
    execute(button.dataset.go);
  });
  // A captured handle remains clickable with touch, keyboard and switch input.
  // Release a short drag to cancel. A full stroke commits at release.
  let pull=null,cancelledPull=null;
  function resetPull(){
    if(!pull)return;
    const {button,id}=pull;
    pull=null;
    button.style.setProperty('--travel','0px');
    try{button.releasePointerCapture(id);}catch{}
  }
  hud.addEventListener('pointerdown',e=>{
    const button=e.target.closest('.whistle');
    if(!button||pull||e.button!==0||stage.transit)return;
    cancelledPull=null;
    pull={button,id:e.pointerId,x:e.clientX,travel:0};
    try{button.setPointerCapture(e.pointerId);}catch{resetPull();}
  });
  hud.addEventListener('pointermove',e=>{
    if(pull?.id!==e.pointerId)return;
    pull.travel=Math.max(0,Math.min(42,e.clientX-pull.x));
    pull.button.style.setProperty('--travel',pull.travel+'px');
    if(Math.abs(e.clientX-pull.x)>7)pull.dragged=true;
  });
  hud.addEventListener('pointerup',e=>{
    if(pull?.id!==e.pointerId)return;
    const {button,travel,dragged}=pull;
    resetPull();
    if(dragged){
      // A synthesized click after release must not also start or skip a trip.
      cancelledPull=button;
      if(travel>=32)execute('dive');
    }
  });
  for(const name of ['pointercancel','lostpointercapture'])hud.addEventListener(name,e=>{
    if(pull?.id===e.pointerId){cancelledPull=pull.button;resetPull();}
  });
  window.addEventListener('blur',resetPull);
  content.addEventListener('input',e=>{
    if(e.target.id!=='find')return;
    const words=v=>v.toLowerCase().replaceAll('ё','е').trim();
    const terms=words(e.target.value).split(/\s+/);
    let count=0;
    for(const entry of content.querySelectorAll('[data-entry]')){
      const text=words(entry.textContent);
      entry.hidden=!terms.every(term=>text.includes(term));
      if(!entry.hidden)count++;
    }
    $('found').textContent=count?'Найдено · '+count:'Здесь пока нет такой записи.';
  });
  document.addEventListener('change',e=>{
    if(e.target.dataset.tag!==undefined)execute('g tag '+e.target.dataset.tag+':'+e.target.value);
  });
  content.addEventListener('pointerdown',e=>{
    const wheel=e.target.closest('.wheel');
    if(wheel){swipe=[wheel.dataset.go,e.clientY];try{wheel.setPointerCapture(e.pointerId);}catch{}}
  });
  content.addEventListener('pointercancel',()=>{swipe=null;});
  content.addEventListener('pointerup',e=>{
    if(!swipe)return;
    const [cmd,y]=swipe;swipe=null;
    if(Math.abs(y-e.clientY)>21){
      ignoreClick=performance.now()+360;execute(cmd.slice(0,-1)+(y>e.clientY?'+':'-'));
    }
  });
  $('file').addEventListener('change',async e=>{
    const f=e.target.files?.[0];e.target.value='';
    if(!f)return;
    let parsed;
    try{if(f.size<=65536)parsed=Quest.importSave(await f.text(),s);}catch{}
    if(!parsed){notify('Копия повреждена или от другой версии. Прогресс не изменён.');return;}
    preview=parsed;execute('menu restore');
  });
  document.addEventListener('keydown',e=>{
    if(activePuzzle)return;
    if(e.key==='Escape'&&stage.transit){e.preventDefault();stage.finish();}
    else if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&stage.keyboard(e.key))e.preventDefault();
  });
  panel.addEventListener('cancel',e=>{e.preventDefault();execute('back');});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){swipe=null;stage.finish();voice?.suspend().catch(()=>{});}else{
      if(s.sound)voice?.resume().catch(()=>{});
      stage.resize();
    }
  });
  window.addEventListener('pageshow',stage.resize);
  for(const k of ['blur','orientationchange','resize'])window.addEventListener(k,()=>{swipe=null;});
  refresh();
  const tour=first&&Animatics.overview();
  if(tour&&stage.canPlay(s))showBeat(tour,'init');
  else{
    stage.update(s,'init');
    if(tour){Animatics.cue(tour,'skip');notify(tour.summary);}
  }
  if(activated)effects();
});
