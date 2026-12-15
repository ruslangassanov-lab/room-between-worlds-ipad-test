// Night Line. Local listening and handedness preferences never enter a ticket.
globalThis.Music=(()=>{
  'use strict';
  const key='between-worlds-quay-test.preferences.v1';
  const prefs={music:true,volume:42,side:'right',speech:true};
  let local=true;
  try{
    const v=JSON.parse(localStorage.getItem(key));
    if(typeof v?.music==='boolean')prefs.music=v.music;
    if(Number.isInteger(v?.volume)&&v.volume>=0&&v.volume<=100)prefs.volume=v.volume;
    if(typeof v?.speech==='boolean')prefs.speech=v.speech;
    if(v?.side==='left')prefs.side='left';
  }catch{ /* Unavailable storage or an unreadable old preference. */ }

  // Eight bars per air. Each row gives the bass, three middle voices and
  // a six-pulse treble line in MIDI pitches. Zero leaves the strings ringing.
  const airs={
    // Snow at the window. The rising fifth returns at the second platform.
    snow:{pulse:.71,echo:.46,pattern:[0,1,2,0,3,0],bars:[
      [38,50,57,64, 69,0,76,78,0,0],
      [35,50,54,61, 0,76,73,0,69,0],
      [31,50,59,66, 71,0,74,0,69,0],
      [33,52,57,62, 64,0,0,0,0,66],
      [38,50,57,64, 69,0,76,78,81,0],
      [42,49,57,64, 0,76,0,73,0,0],
      [31,50,57,59, 71,74,0,69,0,66],
      [33,52,57,61, 64,0,0,0,0,0]
    ]},
    // Copper quay and snow market. Three soft offbeats against the long two.
    brass:{pulse:.54,echo:.33,pattern:[0,2,0,3,0,1],bars:[
      [36,48,55,64, 67,0,0,64,67,0],
      [40,50,55,59, 71,0,74,0,0,0],
      [41,48,57,64, 0,72,0,69,67,0],
      [38,48,53,57, 65,0,0,64,0,0],
      [33,48,55,60, 67,0,0,64,67,69],
      [29,48,57,64, 72,0,76,0,0,72],
      [38,48,53,60, 69,0,65,0,64,0],
      [31,50,55,60, 62,0,0,0,0,0]
    ]},
    // Garden. A descending answer between the two banks.
    leaves:{pulse:.68,echo:.6,pattern:[1,0,3,2,0,0],bars:[
      [33,52,59,64, 0,76,74,0,69,0],
      [36,48,55,62, 0,67,0,0,0,0],
      [31,50,57,59, 0,74,71,0,67,0],
      [40,52,59,62, 64,0,0,0,0,67],
      [41,48,55,64, 0,76,74,0,69,0],
      [36,48,55,62, 0,79,0,76,0,0],
      [31,50,57,59, 74,0,0,0,71,67],
      [33,52,55,60, 69,0,0,0,0,0]
    ]},
    // Echo dunes. The flat second falls back onto the open fifth.
    sand:{pulse:.61,echo:.51,pattern:[1,0,0,2,3,0],bars:[
      [40,47,52,59, 71,72,0,71,0,64],
      [41,48,53,57, 65,0,0,0,69,0],
      [40,47,52,59, 68,0,65,64,0,0],
      [38,50,57,60, 0,0,0,62,65,69],
      [40,47,52,59, 71,72,0,76,0,0],
      [36,48,55,62, 0,74,72,0,67,0],
      [41,48,53,57, 69,0,0,65,0,0],
      [40,47,52,59, 64,0,0,0,0,0]
    ]},
    // Lanterns. A waltz in contrary motion, with one empty bar of melody.
    lamps:{pulse:.58,echo:.4,pattern:[0,0,2,0,3,1],bars:[
      [35,50,54,61, 74,0,73,0,66,0],
      [33,52,57,61, 69,0,0,0,0,73],
      [31,50,55,59, 71,0,67,0,66,0],
      [30,49,54,57, 0,0,0,0,0,0],
      [35,50,54,61, 74,0,73,0,66,0],
      [38,50,57,64, 76,0,0,0,74,0],
      [40,50,55,59, 71,0,67,0,64,66],
      [30,49,54,59, 66,0,0,0,0,0]
    ]}
  };
  function theme(s){
    if(s.scene==='garden'||s.scene==='jungle')return 'leaves';
    if(s.scene==='cave')return 'lamps';
    if(s.scene==='city'||s.scene==='market')return 'brass';
    if(s.scene==='beyond'&&s.passage.zone!=='terminus')
      return Passage.desert(s.passage.zone)?'sand':'lamps';
    return 'snow';
  }

  let ctx,master,cues,story,waves,part,timer,sleep,hold=0;
  let name='snow',bright=true,quiet=false,hidden=document.hidden;
  const audible=()=>prefs.music&&prefs.volume>0&&!hidden;
  function approach(param,value,time){
    param.cancelScheduledValues(ctx.currentTime);
    param.setTargetAtTime(value,ctx.currentTime,time);
  }
  function connect(){
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return;
    ctx=new Context();
    master=ctx.createGain();master.gain.value=0;
    story=ctx.createGain();story.gain.value=speaking?.16:quiet?.38:1;
    cues=ctx.createGain();
    cues.connect(story);story.connect(master);master.connect(ctx.destination);
    const wave=partials=>ctx.createPeriodicWave(new Float32Array(partials.length),new Float32Array(partials));
    waves={
      bow:wave([0,1,.41,.19,.09,.08,.04,.021]),
      reed:wave([0,1,.08,.36,.04,.12,.02,.055]),
      felt:wave([0,1,.31,.14,.07,.043]),
      wire:wave([0,1,.53,.13,.22,.07,.09,.02,.04])
    };
  }
  function level(){
    approach(master.gain,audible()?prefs.volume/100:0,.022);
  }
  function pan(destination,x){
    const node=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
    if(node.pan)node.pan.value=x;
    node.connect(destination);
    return node;
  }
  function begin(){
    const now=ctx.currentTime,air=airs[name];
    if(part)approach(part.bus.gain,0,.49);
    const bus=ctx.createGain();
    bus.gain.value=0;bus.connect(cues);
    approach(bus.gain,1,part?.59:.16);
    const echo=ctx.createDelay(2),wet=ctx.createGain();
    echo.delayTime.value=air.pulse*1.5;wet.gain.value=air.echo;
    echo.connect(wet);wet.connect(pan(bus,-.47));
    const keys=pan(bus,.24);
    keys.connect(echo);
    part={name,air,bus,keys,strings:[pan(bus,-.4),pan(bus,.43)],i:0,next:now+.03};
  }
  function tone(out,wave,pitch,cents,t,attack,decay,gain){
    const osc=ctx.createOscillator(),env=ctx.createGain();
    osc.setPeriodicWave(waves[wave]);
    osc.frequency.value=440*2**((pitch-69+cents/100)/12);
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(gain,t+attack);
    if(decay>6)env.gain.exponentialRampToValueAtTime(gain*.24,t+attack+decay*.38);
    env.gain.exponentialRampToValueAtTime(.00001,t+attack+decay);
    osc.connect(env);env.connect(out);
    osc.start(t);osc.stop(t+attack+decay+.01);
  }
  function pulse(i,t){
    const {air,bus,strings,keys}=part;
    const k=i%6,bar=air.bars[Math.floor(i/6)%8],beat=air.pulse;
    const answer=Math.floor(i/48)%2;
    if(!k){
      tone(bus,'bow',bar[0],0,t,.32,beat*15,.047);
      for(let j=1;j<=3;j++){
        const color=name==='lamps'||name==='leaves'?'reed':'bow';
        tone(strings[j%2],color,bar[j],-4,t+j*.047,beat*1.7,beat*13,.017);
        tone(strings[1-j%2],'bow',bar[j],4,t+j*.063,beat*2,beat*12,.014);
      }
    }
    const a=air.pattern[k],pitch=bar[4+k];
    if(a)tone(strings[1],'felt',bar[a]+(answer?12:0),2,t+.023,.041,beat*5,.024);
    if(pitch){
      // A soft key with a short, brighter strike and a slower singing tail.
      tone(keys,bright||name==='sand'?'wire':'felt',pitch,0,t,.018,beat*5.7,k===0?.069:.056);
      tone(keys,'felt',pitch+12,-6,t,.009,beat*1.45,bright?.022:.012);
      tone(strings[0],'reed',pitch,4,t,.16,beat*5,.021);
    }
  }
  function schedule(){
    if(!audible())return;
    if(part?.name!==name)begin();
    // Look ahead through expensive scene changes. Never replay a backlog.
    const now=ctx.currentTime;
    if(part.next<now)part.next=now+.02;
    while(part.next<now+1.35){
      pulse(part.i++,part.next);
      part.next+=part.air.pulse;
    }
  }
  function wake(){
    if(!audible())return;
    try{
      if(!ctx)connect();
      if(!ctx)return;
      clearTimeout(sleep);
      if(ctx.state!=='running')ctx.resume().catch(()=>{});
      if(!timer){
        level();schedule();
        timer=setInterval(schedule,220);
      }
    }catch{ /* A later gesture can retry. Effects use a separate context. */ }
  }
  function update(){
    if(audible()){
      if(timer)level();
      wake();return;
    }
    if(ctx)level();
    clearInterval(timer);timer=0;clearTimeout(sleep);
    if(!ctx)return;
    const rest=()=>ctx.suspend().catch(()=>{});
    if(hidden)rest();
    else sleep=setTimeout(rest,200);
  }
  function visibility(away){
    hidden=away;
    if(away)playing?.stop();
    if(ctx)update();
  }
  function duck(seconds){
    if(!ctx||!audible())return;
    hold=Math.max(hold,ctx.currentTime+seconds);
    approach(cues.gain,.075,.009);
    cues.gain.setTargetAtTime(1,hold,.28);
  }
  function scene(s,cinematic){
    name=theme(s);
    bright=s.scene==='market'||s.scene==='beyond'||(s.scene==='garden'&&s.garden.zone==='glass');
    if(quiet!==!!cinematic){
      quiet=!!cinematic;
      if(story&&!speaking)approach(story.gain,quiet?.38:1,quiet?.055:.45);
    }
    if(timer&&part.name!==name)schedule();
  }

  // Only these bundled clips can play. Captions and replay survive a blocked play().
  const clips={
    train:['assets/voice-train.mp3','Слышишь? Это Девятый. Он не должен ходить после полуночи.'],
    iva:['assets/voice-iva.mp3','Не спеши. Послушай, как отвечают листья.'],
    postman:['assets/voice-postman.mp3','Я посылку донесу. Только придержи для меня фонарь.']
  };
  const heard=new Set();
  let playing,speaking=false;
  function stopSpeech(){
    if(!playing)return;
    playing.stop();
    playing.row.remove();
    playing=null;
  }
  function speak(id,host,delay=0){
    stopSpeech();
    if(!host||hidden||!Object.hasOwn(clips,id))return;
    const [file,text]=clips[id];
    const row=document.createElement('div'),caption=document.createElement('p');
    const button=document.createElement('button');
    row.className='spoken';
    caption.setAttribute('role','status');caption.textContent=text;
    // Keep the caption even on a browser without an MPEG audio decoder.
    const playable=prefs.speech&&document.createElement('audio').canPlayType?.('audio/mpeg')!=='';
    button.type='button';button.hidden=!playable;
    row.append(caption,button);host.prepend(row);
    let audio,pending;
    function stop(){
      clearTimeout(pending);
      if(audio){
        audio.onended=audio.onerror=null;
        audio.pause();audio=null;speaking=false;
        if(story)approach(story.gain,quiet?.38:1,.3);
      }
      button.textContent='Послушать';button.onclick=play;
    }
    function play(){
      if(!playable||!prefs.speech||hidden||playing?.row!==row)return;
      button.textContent='Пропустить';button.onclick=stop;
      try{
        const current=audio=new Audio(file);
        current.volume=.33;speaking=true;
        const done=()=>{if(current===audio)stop();};
        current.onended=current.onerror=done;
        if(story)approach(story.gain,.16,.035);
        current.play().catch(done);
      }catch{stop();}
    }
    playing={row,stop};
    stop();
    if(!playable||heard.has(id)||window.navigator?.userActivation?.hasBeenActive===false)return;
    heard.add(id);
    if(delay){
      button.textContent='Пропустить';button.onclick=stop;
      pending=setTimeout(play,delay);
    }else play();
  }

  function controls(){
    return `<div class="listening">
      <button type="button" data-pref="music" aria-label="Музыка" aria-pressed="${prefs.music}">Музыка <span>${prefs.music?'Вкл':'Выкл'}</span></button>
      <label>Громкость музыки <span aria-hidden="true">${prefs.volume}%</span>
        <input type="range" min="0" max="100" step="1" value="${prefs.volume}" aria-valuetext="${prefs.volume}%" data-pref="volume">
      </label>
      <div role="group" aria-label="Джойстик"><span>Джойстик</span>
        <button type="button" data-pref="left" aria-pressed="${prefs.side==='left'}">Слева</button>
        <button type="button" data-pref="right" aria-pressed="${prefs.side==='right'}">Справа</button>
      </div>
      <button type="button" data-pref="speech" aria-label="Озвучка реплик" aria-pressed="${prefs.speech}">Озвучка реплик <span>${prefs.speech?'Вкл':'Выкл'}</span></button>
      <p class="note">Текст реплик виден и без озвучки.</p>
      <p class="note" role="status" ${local?'hidden':''}>Настройки доступны только в этой вкладке.</p>
    </div>`;
  }
  function applySide(){
    const left=prefs.side==='left';
    document.getElementById('stick').dataset.side=prefs.side;
    document.getElementById('world').setAttribute('aria-label',
      'Круг '+(left?'слева':'справа')+' для ходьбы. Веди по сцене, чтобы оглядеться. Коснись пола, чтобы подойти, или выбери предмет в меню.');
  }
  function save(group){
    try{localStorage.setItem(key,JSON.stringify(prefs));local=true;}catch{local=false;}
    group.querySelector('[role=status]').hidden=local;
  }
  function init(){
    applySide();
    document.getElementById('title-prefs').innerHTML=controls();
    for(const event of ['pointerdown','pointerup','touchend','keydown','click'])
      document.addEventListener(event,e=>{if(e.isTrusted)wake();},{capture:true,passive:true});
    document.addEventListener('visibilitychange',()=>visibility(document.hidden));
    window.addEventListener('pagehide',()=>visibility(true));
    window.addEventListener('pageshow',()=>visibility(document.hidden));
    document.addEventListener('click',e=>{
      const button=e.target.closest('.listening button[data-pref]');
      if(!button)return;
      const group=button.closest('.listening'),option=button.dataset.pref;
      if(option==='music'||option==='speech'){
        prefs[option]=!prefs[option];
        button.setAttribute('aria-pressed',String(prefs[option]));
        button.querySelector('span').textContent=prefs[option]?'Вкл':'Выкл';
        if(option==='music')update();
        else if(!prefs.speech)stopSpeech();
      }else{
        prefs.side=option;
        for(const b of group.querySelectorAll('[role=group] button'))
          b.setAttribute('aria-pressed',String(b===button));
        applySide();
      }
      save(group);
    });
    document.addEventListener('input',e=>{
      const slider=e.target;
      if(slider.dataset.pref!=='volume')return;
      prefs.volume=slider.valueAsNumber;
      slider.setAttribute('aria-valuetext',prefs.volume+'%');
      slider.parentElement.querySelector('span').textContent=prefs.volume+'%';
      update();save(slider.closest('.listening'));
    });
  }
  return {init,controls,scene,duck,speak,stopSpeech};
})();

// Environmental sound belongs to the effects channel. Synthesize only on
// entering a new acoustic space. Short grains use the same local noise source.
globalThis.Ambience=(()=>{
  'use strict';
  let ctx,bed,space,foot,last=-1,side=1;
  function region(s,transit){
    if(transit&&s.scene==='city')return 'train';
    const z=globalThis.Tracks?.kind(s)||(s.scene==='beyond'?s.passage.zone:s.scene);
    if(z==='room')return 'room';
    if(['vault','cave','dial'].includes(z))return 'cave';
    if(['garden','jungle'].includes(z))return 'vines';
    if(['snow','market'].includes(z))return 'snow';
    if(['city','terminus','tunnel','train'].includes(z))return 'train';
    return 'wind';
  }
  function texture(kind,step=false){
    const rate=22050,n=Math.round(rate*(step?.34:8));
    const buffer=ctx.createBuffer(1,n,rate),out=buffer.getChannelData(0);
    let seed=12719,low=0,mid=0;
    for(let i=0;i<n;i++){
      seed=seed*16807%2147483647;
      const t=i/rate,x=seed/1073741824-1;
      low+=.032*(x-low);mid+=.26*(x-mid);
      const air=mid-low;
      if(step){
        const grit=kind==='snow'?(x-mid)*(.45+.38*Math.sin(141*t)):.15*air;
        out[i]=(low+.44*mid+grit)*Math.min(1,t*120)*Math.exp(-18*t)*.084;
        continue;
      }
      const swell=kind==='room'||kind==='cave'?1:.68+.23*Math.sin(1.57*t)+.09*Math.sin(3.92*t);
      let v=low*.018;
      if(kind==='snow'||kind==='wind')v+=swell*(.005*air+.038*low);
      if(kind==='train'){
        const beat=t%.68;
        const wheels=Math.exp(-34*beat)+.63*Math.exp(-42*Math.abs(beat-.155));
        v+=wheels*(low*.089+air*.023)+swell*.003*Math.sin(2*Math.PI*62*t);
      }
      if(kind==='vines'){
        const d=t%2.61;
        v+=air*.004*swell;
        if(d<.58)v+=.0031*Math.sin(d*(14950+3100*d))*Math.sin(22*d)**4*Math.sin(Math.PI*d/.58);
      }
      if(kind==='cave'){
        for(const offset of [0,.16,.34]){
          const d=t%3.8-.42-offset;
          if(d>0&&d<.65)v+=.008*Math.exp(-offset*6-d*10)*Math.sin(d*(2480-54*Math.exp(-40*d)));
        }
      }
      out[i]=v*Math.min(1,t*5,(n-i-1)*5/rate);
    }
    return buffer;
  }
  function scene(context,s,transit){
    if(!context){ctx=bed=foot=space=null;return;}
    const kind=region(s,transit);
    if(ctx===context&&space===kind)return;
    try{
      ctx=context;
      const t=ctx.currentTime;
      if(bed){
        bed.fade.gain.setTargetAtTime(0,t,.17);
        bed.source.stop(t+1);
      }
      const fade=ctx.createGain(),source=ctx.createBufferSource();
      source.buffer=texture(kind);source.loop=true;
      fade.gain.value=0;fade.gain.setTargetAtTime(1,t,.28);
      source.connect(fade);fade.connect(ctx.destination);source.start();
      bed={source,fade};space=kind;last=-1;foot=null;
    }catch{bed=null;}
  }
  function spatial(context,x){
    if(!context.createStereoPanner)return context.destination;
    const node=context.createStereoPanner();
    node.pan.value=Math.max(-.72,Math.min(.72,x));
    node.connect(context.destination);
    return node;
  }
  function step(a,b){
    if(a&&b&&Math.hypot(a[0]-b[0],a[2]-b[2])>=.0005)grain();
  }
  function grain(x){
    if(!bed||ctx.state!=='running'||ctx.currentTime-last<.38)return;
    last=ctx.currentTime;
    try{
      const source=ctx.createBufferSource();
      source.buffer=foot??=texture(space,true);
      side=-side;source.playbackRate.value=(x===undefined?1:1.52)+side*.056;
      source.connect(spatial(ctx,x??side*.24));source.start();
      if(space==='cave'){
        const echo=ctx.createDelay(),fade=ctx.createGain();
        echo.delayTime.value=.17;fade.gain.value=.29;
        source.connect(echo);echo.connect(fade);fade.connect(spatial(ctx,-side*.5));
      }
    }catch{ /* Walking and interactions never require audio. */ }
  }
  function direction(s,id){
    try{
      const eye=s.camera||(globalThis.Tracks?.kind(s)?Tracks.pos(s):s.scene==='beyond'?Atlas.pose(s.passage,s.view):View.poses[s.view]);
      const target=Stage.targets(s)[id];
      if(target&&eye)return Math.sin(Math.atan2(target[0]-eye[0],eye[2]-target[2])-eye[3]);
    }catch{}
    return 0;
  }
  return {scene,step,tap:grain,direction,spatial};
})();
