// The same physical landmarks power touch picks, the reader and the field notebook.
globalThis.Guide=(()=>{
  'use strict';
  const T=Tracks,{btn,main,p,note,cap,words,row,panel}=UI;
  const wild=(k,label,cls='')=>btn('wild '+k,label,cls);
  const title=(s,k)=>T.plans[T.kind(s)].nodes[k][4];
  const regions={jungle:'Сад забытых имён',snow:'Снежная линия',cave:'Под галёркой'};
  const description={
    pier:'По левую руку спуск к лодке Ули, по правую — подъём по корням. Оба пути ведут к звоннице.',
    cove:'За раковиной Ули дремлет Тишь. По камням на восток можно подняться в кроны.',
    nest:'На ветке застрял серебряный лист. Золотые фонари ведут дальше, к домам на сваях.',
    crown:'На вершине три колокола. На западе тропа спускается к реке, на востоке виден стеклянный купол.',
    bank:'У реки стоят четыре дерева. Между корнями на восток уходит тропа к куполу, за спиной стволов — путь к парусу.',
    glass:'Из-под стекла виден весь лес. На западе за арками из корней растёт библиотека.',
    delta:'Река выходит в открытое море. Штурвал у трапа, за ним арка. Обратная дорога идёт вдоль реки.',
    market:'Слева за таможней лавка, справа трамвай. Иди между ними к гирляндам над улицей.',
    street:'Слева почтовый ящик, дальше у рельсов горит семафор.',
    rail:'За рельсами развилка. Слева высокий гребень с флюгером. Справа пологий спуск к озеру. Обе тропы ведут на север.',
    ridge:'Сверху видно станционные часы. Обойди утёс с запада, держись золотых огней.',
    mere:'Подо льдом замёрзло целое небо. Цепочка синих огней уходит на север к станции и на юг к переезду.',
    north:'У часов дежурный с флажком. У правой двери лежит посылка. На юг, за утёс, идут две тропы.',
    mouth:'На юге занавес и лестница к галёрке. Мимо смотрительницы вниз ведёт каменная тропа.',
    hall:'От камертона два хода к сейфу. Слева светлые рёбра над пропастью. Справа чёрная вода и редкие искры.',
    bridge:'Над головой звенят белые дуги. Медные кольца указывают на дверь сейфа.',
    dark:'Тропа ныряет под кристаллы. В воде у восточной стены мерцает огонёк.',
    lock:'Под большим колесом дверь сейфа. Обратный путь к красному занавесу идёт по рёбрам или через заводь.'
  };
  const routes={
    leaf:['Тишь','Уля спрятала колыбель у хора.','Подняться к гнезду на востоке за листом.','Отнести лист Тише в Бухту шёпота.','Сонный лист · у колыбели раскрылись цветы.'],
    parcel:['Потерянный адрес','Сугроб ищет свёрток с жёлтой лентой.','Зажечь сигнал и найти свёрток у часов.','Вернуть жёлтую посылку Сугробу на торг.','Северная почта · у лавки горят золотые звёзды.'],
    lamp:['Свет в заводи','Смотрительница ждёт у спуска с галёрки.','Найти лампу в Чёрной заводи.','Отнести лампу к лестнице на галёрку.','Эхо · загорелись чаши вдоль спуска.']
  };
  const delivery=s=>s.scene==='market'&&(s.trails.parcel===1||s.trails.parcel===2);
  const errand=s=>delivery(s)||T.kind(s)==='jungle'&&[1,2].includes(s.trails.leaf);
  const progress=(s,r=T.routeID(s))=>r==='parcel'&&delivery(s)?
    (s.trails.parcel===2?'Потерянный адрес · свёрток с собой.':s.trails.signal?'Потерянный адрес · сигнал горит.':'Потерянный адрес · к часам ведут обе тропы.'):
    routes[r][s.trails[r]+1];
  const describe=(s,k)=>k==='north'&&s.trails.parcel>=2?
    'У правой двери остался след от свёртка. К торгу ведут две тропы, через гребень и по льду.':description[k];
  function stamps(s){
    const count=Object.keys(routes).filter(k=>s.trails[k]===3).length;
    return cap('Марки на билете · '+count+' из 3')+
      Object.keys(routes).map(k=>s.trails[k]?p((s.trails[k]===3?'✦ ':'◇ ')+progress(s,k),s.trails[k]===3?'gold':'note'):'').join('')+
      note('Эти марки остаются на билете. Кристаллы хранятся отдельно.');
  }
  function task(s){
    if(T.kind(s)==='jungle'&&s.trails.leaf===1)return 'Найди в гнезде серебряный лист для Тиши.';
    if(T.kind(s)==='jungle'&&s.trails.leaf===2)return 'Верни лист Тише у колыбели в бухте.';
    if(T.kind(s)==='jungle')return Garden.aim(s.garden);
    if(T.kind(s)==='cave'&&s.trails.lamp===1)return 'В Чёрной заводи вытащи из воды лампу смотрительницы.';
    if(T.kind(s)==='cave'&&s.trails.lamp===2)return 'У лестницы на галёрку верни лампу смотрительнице.';
    if(T.kind(s)==='cave')return s.passage.zone==='vault'?'Найди красный занавес и поднимись на галёрку.':'Дойди до колеса у входа и открой дверь сейфа.';
    if(s.trails.parcel===1)return s.trails.signal?'Забери жёлтую посылку справа от часов.':'На Северной станции подними зелёный сигнал у дежурного.';
    if(s.trails.parcel===2)return 'Верни жёлтую посылку Сугробу на таможне Снежного торга.';
    return !s.manifest?'Возьми накладную в лавке писем слева на торге.':s.sent?'На торге открой перрон и нажми «Позвонить домой».':'Отправь четыре посылки на таможне по накладной.';
  }
  function freight(s){
    if(!T.nearby(s,'freight'))return '';
    const n=s.trails.parcel;
    return cap('Ещё одно дело · по желанию')+words([
      '«Северная станция прислала мне извещение. Адрес съел снег. Я бы сходил, да мне нельзя оставлять собственную тень без присмотра».',
      '«За переездом обойди утёс. У часов спроси жёлтый свёрток. С плюсом на боку. Это у нас солнце так рисуют».',
      '«Печать на месте. А почему внутри тикает? Неужели мне опять прислали весну?»',
      '«Это формочки для звёзд! Первую я повесил над лавкой. Остальные пока остывают».'
    ][n])+(n%2?'':wild('freight',n?'Отдать посылку':'Поискать посылку','chosen'));
  }
  const lines={
    box:['Внутри пахнет мандаринами. «Северному дежурному. Без зелёного сигнала не выдавать ни одного луча».','rail'],
    switcher:['Две таблички на одном винте. «К часам через гребень» и «К часам через лёд». С обратной стороны на обеих написано «К чаю».','north'],
    vane:['Ветер повернул медного петуха к часам. Под лапой зажат крошечный билет на обратный поезд.','north'],
    floe:['Гляжу в лёд. На дне точно такие же часы, как на станции. Только стрелки идут навстречу друг другу.','north'],
    bell:['Я касаюсь меди. Слева откликаются три белые арки. Справа кто-то отвечает одним всполохом.','dark'],
    bones:['На третьем ребре насечка в виде колеса. За поворотом точно такое же колесо запирает сейф.','lock']
  };
  function landmark(s,k){
    if(!T.nearby(s,k))return panel('Вдалеке',p('Подойди ближе к огоньку.'));
    const t=s.trails,name=T.names[k][4];
    if(lines[k]){
      const [text,to]=lines[k];
      return panel(name,words(text)+
        (k==='switcher'?(globalThis.FrostMail?.offer(s)||''):'')+wild('aim.'+to,'Смотреть в сторону цели · '+title(s,to)));
    }
    if(k==='loftExit'||k==='vaultExit'){
      const up=k==='loftExit';
      return panel(name,p(up?'За занавесом слышен шорох афиш. Ступени поднимаются прямо к певице.':
        'Колесо отпирается изнутри. За дверью царапает по бумаге перо Лады.')+
        row(wild(k,up?'Выйти на галёрку':'Войти в сейф','primary'),btn('close','Остаться в пещерах')));
    }
    if(k==='signal')return panel(name,words(t.signal?'«Цвет вернулся! Теперь видно даже адрес на жёлтой ленте».':
      'Заяц машет красным флажком. «Что толку от часов, если поезд в пурге их не видит? Помоги поднять зелёный огонь».')+
      (t.signal?note(t.parcel>=2?progress(s):'Смотри на небо над горами. Справа от часов лежит жёлтая посылка.'):wild(k,'Поднять сигнал','primary')));
    if(k==='bundle'&&!t.signal)return panel(name,p('Не видно ни одной буквы. Сначала помогу зайцу слева от часов.'));
    const giver=k==='tish'||k==='wick',n=t[T.routeID(s)];
    const stories={
      tish:['Улитёнок ворочается на голой доске. «Ветер утащил мою подушку на верхнюю ветку. Мама думает, что я репетирую. А я зеваю».',
        '«Серебряный лист. Большой, мягкий. В гнезде над восточной тропой».','«Это он! Слышишь, как тихо шуршит?»','Тишь спит. Вокруг колыбели беззвучно распускаются цветы.'],
      wick:['«Столько лет раздаю огоньки, а свой упустила. Видишь справа тёмный ход? На дне заводи осталась лампа».',
        '«У камертона сверни к редким синим искрам. Дальше иди вниз».','«Погрей стекло ладонью. Я поднесу фитиль».','«Видишь, как свет передаётся от чаши к чаше? Тут даже у огня есть эхо».']
    };
    const pickup={
      feather:['В плетёном гнезде серебряный лист. На черешке вышито «Тишь».','Забрать лист'],
      bundle:['Жёлтая лента оттаяла. На этикетке проступило «Сугробу. Вскрыть под звёздами».','Взять для Сугроба'],
      flame:['Огонёк под камнем повторяет каждый мой вдох. В латунном кольце ещё держится стекло.','Вытащить лампу']
    };
    const label=giver?(n===2?(k==='tish'?'Уложить Тишу':'Вернуть лампу'):'Помочь'):pickup[k][1];
    const can=giver?n===0||n===2:n<2;
    const message=giver?stories[k][n]:n<2?pickup[k][0]:progress(s);
    return panel(name,cap('По желанию')+words(message)+(can?wild(k,label,'primary'):note(progress(s)))+btn('close','Продолжить путь'));
  }
  function feedback(old,s,arg){
    if(old.trails.signal!==s.trails.signal)return 'Над хребтом зажглось полярное сияние. Посылка ждёт справа от часов.';
    const r=T.routeID(s);
    if(old.trails[r]!==s.trails[r])return (s.trails[r]===3?'Получена марка «'+routes[r][0]+'». ':'')+progress(s,r);
    if(arg==='enter')return describe(s,T.here(s));
    if(arg==='loftExit'||arg==='vaultExit')return Passage.zones[s.passage.zone];
    return '';
  }

  function local(s){
    const id=T.kind(s),k=T.here(s),locked=!T.unlocked(s,k);
    const targets=T.targets(s),buttons=Object.keys(targets).map(key=>btn('open '+key,UI.title(s,key)));
    let detail='';
    if(locked)detail=note('Здесь ещё тихо. '+Garden.aim(s.garden));
    else if(id==='jungle'&&k===s.garden.zone&&buttons.length)detail=note(Garden.sceneLine(s.garden));
    else if(id==='snow'&&k==='market')detail=note(delivery(s)?'Сугроб ждёт у таможни.':s.sent?'Поезд на перроне ждёт звонка.':'В лавке писем есть накладная. У Сугроба можно взять и отдельное поручение.');
    if(id==='jungle'&&buttons.length&&k===s.garden.zone&&targets.call){
      const i=Garden.callHere(s.garden);
      if(s.garden.heard>>i&1)detail+=note(Garden.echo(i));
    }
    if(id==='jungle'&&s.garden.complete)buttons.push(main('beyond',s.passage?'К билету':'В Дюны эха'));
    if(id==='snow'&&T.nearby(s,'freight'))buttons.push(btn('open customs','Посылка Сугроба','chosen'));
    return p(describe(s,k))+detail+(buttons.length?row(...buttons)+UI.extra(s):note('Подойди к огоньку или повернись к цели.'))+
      (id==='jungle'&&s.garden.zone==='pier'&&k==='pier'?btn('leave','К билету на пристани'):'');
  }
  function directions(s){
    return row(...T.adjacent(s).map(k=>wild('step.'+k,'Идти · '+title(s,k))));
  }
  function menu(s,key){
    if(key==='grotto'&&T.caveGate(s))return panel('Под галёркой',
      words('Свет под креслами качается в такт шагам. На перилах висит медная табличка «Два хода. Оба между галёркой и сейфом».')+
      row(wild('enter','Спуститься в пещеры','primary'),btn('close','Остаться')));
    const id=T.kind(s);
    if(!id)return null;
    const here=T.here(s),t=s.trails,place=title(s,here);
    if(key.startsWith('field.'))return landmark(s,key.slice(6));
    if(key==='items')return panel(place,local(s)+row(btn('menu trails','Тропы'),btn('menu controls','Управление')));
    if(key==='trails'||id==='cave'&&key==='map')return panel(regions[id],
      cap(place)+p(describe(s,here))+words(task(s))+note(progress(s))+
      cap('Повернуться к тропе')+note('Выбери ориентир. Стрелка подскажет поворот в обход препятствий. Веди круг управления, касайся земли или нажимай W A S D.')+
      row(...T.plans[id].spots.map(([k,a])=>wild('aim.'+k,a[4],k===T.destination(s)?'chosen':'')),t.pin?wild('unpin','Снова к заданию'):'')+
      row(btn('menu items','Осмотреть'),btn('menu notes','Записи'),id==='cave'?wild('surface','Назад ко входу · '+Passage.zones[s.passage.zone]):btn('menu map','Карта'),
        id==='jungle'?btn('leave','Медная пристань'):btn('home','В комнату'))+stamps(s));
    if(key==='hint'&&(delivery(s)||errand(s)&&!s.garden.panel))return panel('Цель и правила',cap((delivery(s)?'Потерянный адрес':'Лист для Тиши')+' · по желанию')+
      words(task(s))+p(describe(s,here))+row(btn('back','Назад'),btn('menu trails','Тропы')));
    if(id==='cave'&&key==='hint')return panel('Указатели под галёркой',words(task(s))+p(description[here])+note(progress(s))+btn('menu trails','Ориентиры'));
    if(key==='fieldnotes')return panel('Путевой лист',words(task(s))+p(describe(s,here))+note(progress(s))+stamps(s)+
      row(btn('menu notes','Все записи'),btn('menu search','Поиск'),btn('menu trails','Тропы')));
    return null;
  }
  const cue={
    pier:'Стекло и певчий цветок',cove:'Бухта шёпота',nest:'За листом Тиши',crown:'Звонница',glass:'Оранжерея',
    bank:'Речной архив',delta:'К парусу',north:'К часам станции',market:'К Сугробу',street:'Улица фонарей',
    rail:'К рельсам',ridge:'На гребень',mere:'К озеру',mouth:'К галёрке',lock:'К сейфу',dark:'За лампой',bridge:'К рёбрам',hall:'К камертону'
  };
  function arrow(s,c){
    const {yaw,range,goal}=T.bearing(s,c);
    const n=(Math.round((yaw-c[3])*4/Math.PI)%8+8)%8;
    const name=({
      post:'Возьми накладную',customs:s.trails.parcel===2?'К Сугробу':'Отправь посылки',platform:'К перрону',
      shade:'Совмести тени',call:goal==='pier'?'Послушай Каплю':goal==='bank'?'Послушай Перо':'Послушай Звезду',
      song:'Позвони в колокола',glass:'Зажги грядки',iva:'Расспроси Иву',reed:'Расспроси Скрипа',
      scars:'Осмотри стволы',tags:'Верни имена',route:'Возьмись за штурвал',end:s.garden?.complete?'В Дюны эха':'Возьми семя',
      tish:'К Тише',feather:'Найди лист',signal:'Зажги сигнал',bundle:'Забери посылку',wick:'Верни лампу'
    })[T.objective(s,goal)];
    const text=range<2.8?'Рядом':Math.round(range)+' м';
    return ['↑','↗','→','↘','↓','↙','←','↖'][n]+'　'+(name||cue[goal])+' · '+text;
  }
  function compass(hud,s,c){
    const n=hud.querySelector('[data-bearing]');
    if(n)n.textContent=arrow(s,c);
    const location=hud.querySelector('[data-place]');
    if(location)location.textContent=title(s,T.here(s,c));
  }
  function hud(s,problem){
    const id=T.kind(s),text=!!problem||s.text,k=T.here(s);
    const tools=btn('menu fieldnotes','✧ <span>Записи</span>','tool','aria-label="Записи"')+
      btn('menu hint','?','round','aria-label="Цель и правила"')+btn('menu settings','⚙','round','aria-label="Настройки"');
    const header='<header><div class="brand">'+cap(regions[id])+'<h1 data-place>'+title(s,k)+'</h1></div><nav>'+tools+'</nav></header>';
    const reader=text?'<section class="list">'+note(problem||'Текстовая сцена')+words(task(s))+note(progress(s))+local(s)+cap('Ближайшие тропы')+directions(s)+'</section>':'';
    const target=text?'':btn('wild face','<span data-bearing>'+arrow(s,T.pos(s))+'</span>','bearing','title="Повернуться к цели"');
    return '<div class="hud field'+(text?' textual':'')+'">'+header+reader+'<footer>'+target+
      '<nav class="dock" aria-label="Перемещение">'+main('menu items','Осмотреть')+
      (text?'':wild('look',s.trails.high?'К земле':'Обзор'))+btn('menu trails','Тропы')+
      '</nav></footer></div>';
  }
  return {task,delivery,errand,hud,compass,menu,stamps,feedback,freight};
})();
