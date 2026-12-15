// One night run on the snow line. Only the lantern pin crosses the save boundary.
globalThis.FrostMail=(()=>{
  'use strict';
  const available=s=>s?.scene==='market'&&!!s.keeper&&!s.frostMail;
  const reward=s=>available(s)?{...s,frostMail:true}:s;
  const arrived=(before,after,command)=>command==='frostMail'&&available(before)&&
    after?.scene==='market'&&after.frostMail===true;
  const message='Фитиль привёз почту! Искорки зажгли гирлянду у лавки. На билете сияет значок «Полярный фонарь».';
  const badge=s=>s.frostMail?UI.cap('✦ Полярный фонарь')+
    UI.note('Фитиль прислал перо в конверте. С тех пор над лавкой писем светятся ручные снежинки.'):'';
  const offer=s=>available(s)?UI.btn('frostMail','Проводить почтовый поезд · по желанию','chosen'):badge(s);

  // The awning is 3.58 m wide. A bracket ties the swinging glass drops to its brass lip.
  function lights(m,s,x,y,z){
    if(!s.frostMail)return;
    const gold=0xffbd62;
    m.box(x,y,z,2.88,.056,.16,gold,.78);
    for(let i=-3;i<=3;i++){
      const u=x+i*.44,v=y-.48+i*i*.028,c=i%2?0x75fff1:0xffe399,r=i?.128:.18;
      m.post(u,v,z,.018,y-v,gold,.018,5,.65);
      m.post(u,v+r*.7,z,.084,.06,gold,.045,6,.83);
      m.post(u,v,z,r,r*.81,c,.05,6,1);
      m.post(u,v-r*1.35,z,.012,r*1.35,c,r,6,1);
      m.glow(u,v,z+.11,r*4,c,.64);
    }
  }

  // Time in seconds. A full signal precedes every dive. The Queen sends two
  // streams at once, leaving a single channel for the lantern to guide her.
  const signals=[[4.5,0],[8.5,2],[12,1],[16,2],[19.5,0],[23,1],[29,2],[32.4,0],[35.8,2],[39.2,1]];
  const end=42, names=['Почта','Фитиль','Гудок'];
  const start=()=>({t:0,i:0,warm:3,lit:-1,from:1,at:-1,hit:null,phase:'run'});
  const boss=g=>g.i>=6;
  const remaining=g=>(signals[g.i]?.[0]??Infinity)-g.t;
  const channel=g=>signals[g.i]?.[1];
  const ready=g=>remaining(g)<=2;
  const response=g=>g.i>0&&g.t-signals[g.i-1][0]<.86;
  function position(g){
    if(g.lit===-1)return g.from;
    const u=Math.min(1,(g.t-g.at)/.24);
    return g.from+(g.lit-g.from)*u*(2-u);
  }
  function shine(g,lane){
    if(g.phase!=='run'||!ready(g)||lane===g.lit)return;
    g.from=position(g);g.lit=lane;g.at=g.t;
  }
  function advance(g,dt){
    if(g.phase!=='run')return;
    g.t=Math.min(end,g.t+dt);
    if(remaining(g)<=0){
      g.hit=g.lit===channel(g);
      if(!g.hit)g.warm--;
      if(!g.warm)g.phase='retry';
      if(g.lit!==-1)g.from=g.lit;
      g.lit=-1;g.i++;
    }
    if(g.t>=end)g.phase='arrived';
  }
  function cue(g){
    if(response(g))return g.hit?'✦ Свет пойман!':'Окно заиндевело';
    if(g.i===signals.length)return 'Подъезжаем к станции!';
    if(g.i===6&&remaining(g)>3)return 'Королева метели! Ищи просвет';
    const target=(channel(g)+1)+' · '+names[channel(g)];
    return (ready(g)?boss(g)?'В просвет! ':'Свет! ':'Жди · ')+target;
  }

  // Side elevation of the postal line. All distances in a 720 × 336 viewport.
  // Axles roll at the sleeper speed. The distant village moves more slowly.
  function draw(c,g,still){
    const {sin,cos,PI}=Math,t=still?0:g.t,xAt=i=>120+i*240;
    const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h);};
    function oval(x,y,w,h,k){
      c.fillStyle=k;c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fill();
    }
    function path(k,p,w=0){
      c.beginPath();c.moveTo(p[0],p[1]);
      for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);
      if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke();}
      else{c.closePath();c.fillStyle=k;c.fill();}
    }
    function halo(x,y,r,k){
      const f=c.createRadialGradient(x,y,0,x,y,r);
      f.addColorStop(0,k+'aa');f.addColorStop(1,k+'00');oval(x,y,r,r,f);
    }
    function star(x,y,r,k){
      path(k,[x,y-r,x+r*.23,y-r*.24,x+r*.76,y,x+r*.23,y+r*.24,x,y+r,x-r*.23,y+r*.24,x-r*.76,y,x-r*.23,y-r*.24]);
    }
    const ink='#111934',snow='#e2f6ff',sun='#ffda78',mint='#84ffef',red='#c33946';
    c.save();c.scale(c.canvas.width/720,c.canvas.height/336);c.lineJoin='round';c.lineCap='round';
    const sky=c.createLinearGradient(0,0,0,265);
    sky.addColorStop(0,'#101335');sky.addColorStop(.64,'#395780');sky.addColorStop(1,'#dc9d9a');
    rect(0,0,720,336,sky);
    halo(625,59,88,'#77c3ff');oval(625,59,27,27,'#ffe9b7');
    for(let i=0;i<42;i++)star(i*89%720,10+i*41%138,i%7?1.8:5,'#fffae0');
    // The last two seconds are a smooth brake into the station.
    const brake=Math.max(0,t-40),d=125*(t-brake*brake/4);
    for(let i=0;i<8;i++){
      const k=i+Math.floor(d*.048/150),x=i*150-d*.048%150-120,y=86+31*sin(k*7);
      path('#354873',[x-140,235,x,y,x+170,235]);
      path('#829bbe',[x-44,y+45,x,y,x+50,y+44,x+13,y+29,x-2,y+39,x-11,y+25]);
    }
    for(let i=0;i<12;i++){
      const x=i*90-(d*.32%180),y=162+(i%2)*35;
      rect(x-32,y,64,96,'#273154');path('#19233f',[x-44,y,x,y-50,x+44,y]);
      path('#9cc6e3',[x-43,y,x,y-51,x+43,y],6);
      for(let j=-1;j<=1;j++)rect(x+j*17-4,y+12,8,16,sun);
    }
    rect(0,252,720,84,'#accbe7');
    for(let i=0;i<7;i++){
      const x=i*140-d*.68%140-48;
      for(let j=0;j<3;j++){
        const w=24+10*j,y=137+30*j;
        path('#113356',[x-w,y+54,x,y,x+w,y+54]);
        path('#729dc2',[x-w,y+54,x,y,x+w*.4,y+27,x-4,y+16]);
      }
    }
    if(g.t>=35){
      const x=still?360:360+(5125-d)*.75;
      rect(x-272,96,544,185,'#713646');
      path('#422238',[x-310,100,x,31,x+310,100]);
      path(snow,[x-310,100,x,31,x+310,100],11);
      for(let j=-3;j<=3;j++){
        rect(x+73*j-22,115,44,114,'#ffb35a');rect(x+73*j-2,115,4,114,'#992e36');
        halo(x+73*j,118,69,'#ff942c');
      }
      oval(x,78,32,32,ink);oval(x,78,27,27,sun);path(ink,[x,56,x,78,x+14,88],4);
    }
    for(let i=0;i<75;i++){
      const x=(i*127+720-(t*(i%3+1)*11)%720)%720,y=(i*31+t*(i%4+13))%270;
      oval(x,y,1+i%2,1+i%2,'#ffffffaa');
    }
    rect(0,293,720,9,ink);
    for(let j=0;j<24;j++)rect(32*j-d%32,302,22,8,'#465070');
    rect(0,294,720,3,'#fec460');
    oval(354,310,370,10,'#4e679e77');
    rect(45,253,618,10,ink);
    for(let i=0;i<5;i++){
      const u=(t*.93+i/5)%1;
      oval(663-u*u*98,166-68*u,5+u*13,5+u*9,'#defaff62');
    }
    // Hand-painted coach sides, lit compartments and a tiny postal owl.
    for(let j=0;j<3;j++){
      const x=xAt(j),h=j===2?54:95;
      c.save();c.translate(x,still?0:1.4*sin(t*7+j));
      for(const i of [-1,1]){
        const a=i*64;
        oval(a,274,21,21,ink);oval(a,274,16,16,'#a45145');oval(a,274,11,11,ink);
        const angle=d/21;
        path(sun,[a,274,a+12*cos(angle),274+12*sin(angle)],4);
        oval(a,274,4,4,sun);
      }
      path('#da9457',[-64+10*cos(d/21),274+10*sin(d/21),64+10*cos(d/21),274+10*sin(d/21)],4);
      rect(-107,237,214,31,ink);rect(-103,239,206,21,red);rect(-102,252,204,4,sun);
      const left=j===2?-98:-95;
      rect(left,180,h*2,66,j===1?'#164757':'#9f2d43');
      rect(left-6,176,h*2+12,10,ink);rect(left-6,171,h*2+12,7,snow);
      if(j===2){
        rect(10,203,79,41,'#145467');rect(14,206,69,6,'#42b9be');
        rect(52,176,22,29,ink);rect(46,170,34,11,'#aa3746');rect(46,170,34,4,sun);
        for(let l=0;l<3;l++)rect(20+l*28,202,5,39,sun);
        oval(89,220,10,22,ink);oval(94,220,7,15,sun);
        halo(96,219,47,'#ffae43');
      }
      for(let i=-1;i<=(j===2?-1:1);i++){
        const u=i*60;
        rect(u-25,189,50,48,ink);
        rect(u-21,193,42,40,sun);
        rect(u-21,194,42,8,'#f99e54');
        if(!i&&!j){
          rect(-25,197,50,34,'#fff6d8');path('#cd4240',[-24,198,0,216,24,198],3);oval(0,216,5,5,red);
        }else if(!i&&j===1){
          oval(0,220,23,22,'#774235');
          for(const k of [-1,1]){
            oval(k*10,215,11,12,snow);
            oval(k*10+2,215,5,6,ink);oval(k*10+3,213,2,2,snow);
          }
          path('#ff8c26',[-6,221,6,221,0,229]);rect(-18,186,36,13,ink);
          rect(-20,196,40,4,sun);rect(-24,199,48,4,ink);rect(-20,232,40,6,red);
        }else{
          rect(u-2,192,4,42,'#713543');rect(u-22,209,44,3,'#713543');
        }
      }
      rect(left,239,h*2,5,sun);
      for(let rivet=-90;rivet<=90;rivet+=30)oval(rivet,247,2,2,sun);
      if(j>=g.warm){
        rect(-92,184,100,58,'#b8e4ffd4');star(-47,211,22,snow);
      }
      c.restore();
    }

    function spirit(x,y,r,queen,warm){
      const a=warm?sun:queen?'#ffb5ea':mint;
      halo(x,y,r*2.35,a);
      c.save();c.translate(x,y);c.scale(r/32,r/32);
      for(let i=-1;i<=1;i++)oval(18*i,15+4*sin(6*t+i),14,16,a);
      oval(0,-2,32,30,a);oval(0,-7,26,22,snow);
      for(const k of [-1,1]){
        oval(11*k,-7,4.4,6,ink);oval(18*k,3,5,3,'#ff9b98');
        path(a,[k*22,2,k*48,-10,k*33,12]);
      }
      path(ink,[-4,3,0,6,4,3],2);
      if(queen){
        path(sun,[-21,-24,-26,-43,-10,-34,0,-49,10,-34,26,-43,21,-24]);
        star(0,-32,7,red);
      }
      c.restore();
    }
    const lane=channel(g),delta=remaining(g),last=g.i===signals.length;
    const bob=still?0:5*sin(4*t),rush=still?0:Math.max(0,1-delta/2)**2;
    if(response(g)){
      const u=still?.25:(g.t-signals[g.i-1][0])/.86,x=xAt(signals[g.i-1][1]);
      spirit(x,110-u*82,28,boss(g)&&g.i>6,g.hit);
      for(let j=0;j<10;j++)star(x+98*u*cos(j*PI/5),137+62*u*sin(j*PI/5),9-6*u,g.hit?sun:snow);
    }else if(last){
      for(let j=0;j<3;j++)spirit(xAt(j)+(j===1?92:0),87+bob*(j-1),27,j===1,true);
    }else{
      const a=xAt(lane);
      if(boss(g)){
        for(let j=0;j<3;j++)if(lane!==j){
          const x=xAt(j);
          halo(x,95,115,'#9166ed');
          for(let k=-1;k<=1;k++){
            const l=x+k*47,v=still?0:sin(t*5+k)*9;
            path('#ccbcff',[l-12+v,32,l+8,78,l-6-v,106,l,122+22*rush],5);
            star(l,122+22*rush,11,snow);
          }
        }
        spirit(360+(a-360)*rush,70+26*rush+bob,37,true,false);
      }else{
        const x=a+(still?0:Math.min(1,delta*.75)*sin(t*3)*63);
        spirit(x,51+bob+58*rush,30,false,false);
      }
      if(rush<.65)path(ready(g)?sun:snow,[a-15,122,a,132,a+15,122],5);
    }
    const px=xAt(still&&g.lit>=0?g.lit:position(g)),lit=g.lit>=0||g.hit&&response(g);
    if(lit){
      const arc=[];
      for(let j=0;j<=32;j++)arc.push(px-108*cos(PI*j/32),178-74*sin(PI*j/32));
      path('#ffda783d',arc);path(sun,arc,5);halo(px,152,92,'#ffac34');
    }
    rect(px-14,142,28,26,ink);rect(px-10,144,20,20,lit?sun:mint);
    rect(px-17,139,34,5,'#e89643');rect(px-17,165,34,5,'#e89643');
    if(!last&&ready(g)&&!still){
      rect(0,326,720,10,ink);rect(0,326,360*delta,10,sun);
    }
    c.restore();
  }

  const quiet=[
    [0,2,'Фитиль укутал письма шарфом. Зажги фонарь над сумкой с почтой.','Прикрыть письма'],
    [2,11,'На крыше дрожит крошечная искорка. Подсвети ей тёплое окно Фитиля.','Согреть искорку'],
    [6,28,'Королева метели ищет свою малышку. Между вихрями справа остался просвет.','Провести свет к гудку'],
    [10,end,'У часов встретились две снежинки. Теперь вся стайка хочет жить над лавкой писем.','Повесить гирлянду']
  ];
  const css=`
  .fmail{height:100%;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;
    background:radial-gradient(ellipse at top,#234762,#10192f 77%);text-align:center;
    padding:var(--top) var(--right) var(--bottom) var(--left)}
  .fmail article{flex:none;margin:auto;width:min(100%,810px);display:grid;grid-template-columns:minmax(0,1fr);gap:12px;align-items:center}
  .fmail article.play{width:min(100%,920px,max(280px,calc(214dvh - 390px)))}
  .fmail canvas{width:100%;height:auto;border-radius:16px;box-shadow:0 0 0 1px #bde8ff60,0 6px 16px #08112255}
  .fmail .fm-bar,.fmail .fm-buttons{display:flex;gap:8px;align-items:center}
  .fmail .fm-bar strong{flex:1;text-align:left;color:var(--honey)}
  .fmail .fm-buttons button{flex:1;padding-inline:5px;min-height:54px}
  .fmail button[data-lane]{background:#1d3451;border:2px solid #86aabc}
  .fmail button[data-lane].chosen{background:#ffda8c;color:#271a29;border-color:#fff3be}
  .fmail button[data-lane][aria-pressed=true]{box-shadow:inset 0 0 0 4px #154a67;outline:2px solid var(--ice)}
  .fmail button{padding:.45rem .7rem}
  .fmail button:focus-visible{outline:3px solid white;outline-offset:3px}
  .fmail p{max-width:56ch;margin:auto;text-wrap:pretty;line-height:1.35}
  .fmail .fm-call{font-weight:bold;color:var(--ice);font-size:clamp(1rem,3vmin,1.3rem)}
  @media(max-height:500px){
    .fmail article{gap:6px}
    .fmail article:not(.play){grid-template-columns:38% minmax(0,1fr)}
    .fmail article:not(.play) canvas{grid-column:1;grid-row:2/5}
    .fmail .fm-bar{grid-column:1/-1}
    .fmail .fm-buttons button{min-height:46px}
  }
  @media(max-width:510px){
    .fmail .fm-buttons,.fmail .fm-bar{gap:6px}
    .fmail button{font-size:.91rem;padding:.38rem}
    .fmail .fm-bar strong{font-size:.88rem}
    .fmail article:not(.play) .fm-buttons{flex-direction:column}
    .fmail article:not(.play) .fm-buttons button{width:100%}
  }`;
  function mount(dialog,s,done){
    const host=document.createElement('div'),pref=matchMedia('(prefers-reduced-motion: reduce)');
    host.className='fmail';
    host.innerHTML=`<style>${css}</style><article>
      <div class="fm-bar"><strong></strong><button data-act="pause" hidden>Пауза</button><button data-act="exit">Выйти</button></div>
      <canvas width="1080" height="504" aria-hidden="true"></canvas>
      <p class="fm-call" role="status" aria-atomic="true"></p><p class="note"></p>
      <div class="fm-buttons"></div></article>`;
    const el=q=>host.querySelector(q),article=el('article'),title=el('strong'),call=el('.fm-call'),
      note=el('.note'),buttons=el('.fm-buttons'),pause=el('[data-act="pause"]'),canvas=el('canvas');
    const ctx=canvas.getContext('2d'),oldLabel=dialog.getAttribute('aria-label');
    let g=start(),mode='',step=0,raf=0,prev=null,closed=false;
    const reduced=()=>pref.matches||s.motion==='reduced'||s.text;
    const button=(cmd,label,primary=false)=>'<button data-act="'+cmd+'" class="'+(primary?'primary':'')+'">'+label+'</button>';
    const help=button('quiet','Без спешки');
    let lastFrame='';
    function paint(){
      if(canvas.hidden)return;
      const still=reduced()||mode!=='run';
      const frame=still?[mode,g.i,g.lit,g.from,g.warm,cue(g),g.t>=35].join():'';
      if(still&&frame===lastFrame)return;
      lastFrame=frame;draw(ctx,g,still);
    }
    function say(node,text){if(node.textContent!==text)node.textContent=text;}
    function show(){
      const time=Math.ceil(end-g.t);
      say(title,'Тепло '+g.warm+'/3 · '+time+' с');
      say(call,cue(g));
      for(const [i,b] of Array.from(buttons.children).entries()){
        b.classList.toggle('chosen',ready(g)&&i===channel(g));
        const pressed=String(i===g.lit);
        if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
      }
      paint();
    }
    function tick(now){
      raf=0;
      if(closed||mode!=='run')return;
      if(!dialog.open||!host.isConnected){exit();return;}
      if(document.hidden){suspend();return;}
      if(prev===null)prev=now;
      const dt=now-prev;
      if(dt>=32){
        advance(g,Math.min(dt,100)/1000);prev=now;
        if(g.phase==='retry'){screen('retry');return;}
        if(g.phase==='arrived'){finish(true);return;}
        show();
      }
      raf=requestAnimationFrame(tick);
    }
    function screen(next){
      cancelAnimationFrame(raf);raf=0;prev=null;mode=next;
      article.classList.toggle('play',mode==='run');
      pause.hidden=mode!=='run';note.hidden=mode==='run';
      if(mode==='run'){
        buttons.innerHTML=names.map((n,i)=>'<button data-lane="'+i+'" aria-keyshortcuts="'+(i+1)+'">'+(i+1)+' · '+n+'</button>').join('');
        show();raf=requestAnimationFrame(tick);
      }else if(mode==='quiet'){
        const [i,t,text,label]=quiet[step];
        g={...start(),i,t,from:channel({i})??1};
        title.textContent='Без спешки · '+(step+1)+' из 4';
        call.textContent=text;note.textContent='Можно остановиться в любой момент.';
        buttons.innerHTML=button('next',label,true);
      }else{
        title.textContent='Полярный фонарь';
        const retry=mode==='retry',held=mode==='pause';
        call.textContent=retry?'Фитиль греет крылья на разъезде.':held?'Поезд ждёт тебя.':'«Помоги довезти письма! Искорки так и норовят заморозить чернила».';
        note.textContent='На «Свет!» и «В просвет!» нажми кнопку с указанным номером или клавишу 1, 2 или 3. После трёх промахов поезд остановится погреться.';
        const play=button('run',retry?'Ещё раз':held?'Продолжить':'В путь · 42 с',!reduced());
        buttons.innerHTML=reduced()?button('quiet','Без спешки',true)+play:play+help;
      }
      if(mode!=='run')paint();
      host.scrollTop=0;buttons.firstElementChild.focus({preventScroll:true});
    }
    function suspend(){if(!closed&&mode==='run')screen('pause');}
    function visibility(){if(document.hidden)suspend();}
    function finish(won){
      if(closed)return;
      closed=true;cancelAnimationFrame(raf);
      window.removeEventListener('blur',suspend);
      window.removeEventListener('pagehide',exit);
      document.removeEventListener('visibilitychange',visibility);
      dialog.removeEventListener('keydown',key);
      dialog.removeEventListener('close',onClose);
      host.removeEventListener('click',click);host.remove();
      dialog.setAttribute('aria-label',oldLabel);
      done(won);
    }
    function exit(){finish(false);}
    function onClose(){if(!dialog.open)exit();}
    function light(i){
      if(mode!=='run'||closed||document.hidden||!dialog.open)return;
      shine(g,i);show();
    }
    function key(e){
      if(closed||e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();return;}
      if(e.key==='Escape'){e.preventDefault();if(!e.repeat)exit();return;}
      if(mode!=='run')return;
      if(/^[123]$/.test(e.key)){
        e.preventDefault();if(!e.repeat)light(Number(e.key)-1);
      }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        if(!e.repeat){
          const n=Number(document.activeElement?.dataset?.lane??1);
          buttons.children[(n+(e.key==='ArrowLeft'?2:1))%3].focus();
        }
      }
    }
    function click(e){
      const b=e.target.closest('button');
      if(!b||closed||document.hidden||!dialog.open||!host.contains(b))return;
      if(b.dataset.lane!==undefined){light(Number(b.dataset.lane));return;}
      switch(b.dataset.act){
        case 'exit':exit();break;
        case 'pause':suspend();break;
        case 'run':if(mode!=='pause')g=start();screen('run');break;
        case 'quiet':step=0;screen('quiet');break;
        case 'next':if(++step===quiet.length)finish(true);else screen('quiet');break;
      }
    }
    dialog.appendChild(host);
    try{
      dialog.setAttribute('aria-label','Полярный фонарь');
      canvas.hidden=!ctx||s.text;
      screen('intro');
    }catch(error){
      host.remove();dialog.setAttribute('aria-label',oldLabel);throw error;
    }
    dialog.addEventListener('keydown',key);
    dialog.addEventListener('close',onClose);
    host.addEventListener('click',click);
    document.addEventListener('visibilitychange',visibility);
    window.addEventListener('blur',suspend);
    window.addEventListener('pagehide',exit);
    return {exit};
  }
  return Object.freeze({mount,available,reward,arrived,message,badge,offer,lights});
})();
