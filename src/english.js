// Two optional slips in the existing actor panels. Only accepted lines persist.
globalThis.English=(()=>{
  'use strict';
  const {btn,main,panel,p,note,row}=UI;
  const slips={
    labels:{
      title:'Ярлыки Фитиля',
      gift:'✦ Марка «Носок-экспресс» · «Второй носок едет следующим поездом!»',
      lines:[
        {
          cue:'Фитиль нашёл в мешке конверт. Выбери артикль для первой строки ярлыка.',
          text:'I found ___ envelope.',
          options:['a','an','the'],answer:'an',
          retry:'Попробуй ещё. Конверт назван впервые. Произнеси envelope. Какой звук слышен в начале?',
          yes:'Верно! Перед гласным звуком — an envelope, перед согласным — a train.'
        },{
          cue:'В том самом конверте что-то мягкое. Закончи ярлык.',
          text:'I found an envelope. There’s a sock in ___ envelope.',
          options:['a','an','the'],answer:'the',
          retry:'Вспомни первую строчку. Фитиль говорит про тот же конверт или нашёл другой?',
          yes:'Точно! The envelope — тот самый конверт, о котором мы уже знаем.'
        }
      ]
    },
    diary:{
      title:'Дневник Ивы',
      gift:'✦ Листок с каплей · «Передай Кролику, что наушники — плохой зонт. Проверила!»',
      lines:[
        {
          cue:'Помоги Иве вести дневник. Сначала запиши, что она делает каждый день.',
          text:'I ___ the flowers every day.',
          options:['water','am watering'],answer:'water',
          retry:'Попробуй ещё. Every day значит «каждый день». Это обычное дело или один миг?',
          yes:'Верно! I water — так Ива говорит о привычке. Она поливает цветы каждый день.'
        },{
          cue:'Брызги летят прямо на Иву! Как она опишет то, что происходит сейчас?',
          text:'Look! The flowers ___ me now!',
          options:['water','are watering'],answer:'are watering',
          retry:'Обрати внимание на now. Ива описывает то, что видит прямо сейчас.',
          yes:'Точно! Are watering — поливают прямо сейчас. На этот раз цветы поливают Иву!'
        }
      ]
    }
  };
  function here(s){
    if(s.scene==='city'&&s.focus==='courier')return 'labels';
    if(s.scene==='garden'&&s.garden.zone==='pier'&&s.garden.panel==='iva'&&Tracks.targets(s).iva)return 'diary';
    return '';
  }
  const count=(s,id)=>s.english?.[id]||0;
  function offer(s){
    const id=here(s);
    if(!id)return '';
    const n=count(s,id),slip=slips[id];
    return n===slip.lines.length?note(slip.gift):
      btn('english '+id,(n?'Продолжить · ':'По желанию · ')+slip.title+' на английском');
  }
  function view(s,page){
    const id=here(s),slip=slips[id],n=count(s,id);
    const ok=page==='english.ok',i=ok?n-1:n,line=slip.lines[i];
    const sentence=ok?line.text.replace('___',line.answer):line.text;
    const phrase=p('<span lang="en">'+sentence+'</span>','quote');
    const back=btn('back',ok&&n===2?'Готово':'Отложить');
    const feedback=text=>'<p class="gold" role="status">'+text+'</p>';
    const body=ok?phrase+feedback(line.yes)+(n===2?note(slip.gift)+back:row(main('english next','Дальше'),back)):
      p(line.cue)+phrase+(page==='english.retry'?feedback(line.retry):'')+
      row(...line.options.map((word,j)=>btn('english '+id+i+' '+j,word,'','lang="en"')))+back;
    return panel(slip.title+' · '+(i+1)+'/2',body,true);
  }
  // The token binds a click to one actor and one line, including on double taps.
  function play(s,page,token,choice){
    const id=here(s),n=count(s,id);
    if(!id||n>=2)return;
    if((!page&&token===id)||(page==='english.ok'&&token==='next'))return {state:s,page:'english'};
    if(!['english','english.retry'].includes(page)||token!==id+n)return;
    const line=slips[id].lines[n];
    const word=line.options.find((_,i)=>String(i)===choice);
    if(!word)return;
    if(word!==line.answer)return {state:s,page:'english.retry'};
    const english={labels:0,diary:0,...s.english,[id]:n+1};
    return {state:{...s,english},page:'english.ok'};
  }
  return {offer,view,play};
})();
