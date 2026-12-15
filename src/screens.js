(() => {
  'use strict';
  const labels={
    beyond:'Бумажный архипелаг',room:'Комната между мирами',city:'Медная пристань',market:'Снежный торг',garden:'Сад забытых имён',
    ice:'Серебряная снежинка',floor:'Классики',clock:'Будильник',book:'Тетрадь',castle:'Замок',
    radio:'Кролик',train:'Красный поезд',door:'Белая дверь',gate:'Двери вокзала',tram:'Девятый',
    ferryman:'Канат · паромщик',tea:'Мята · чайная',courier:'Фитиль',tower:'Часовая башня',moth:'Шёлк',customs:'Таможня',post:'Лавка писем',platform:'Перрон',
    settings:'Настройки',reset:'Начать сначала?',restore:'Загрузить копию?',hint:'Цель и правила',notes:'Записи',
    items:'Осмотреть',map:'Куда пойти',replay:'Перехваченный разговор',controls:'Как играть'
  };
  const names={entrance:'От порога',center:'На ковёр',reverse:'К окну',desk:'К столу',tape:'К ленте',
    signal:'К арке',overview:'К стене с игрушками',shelf:'К стеллажу',flake:'К снежинке',toys:'К игрушкам',nose:'К рельсам',exit:'К двери',
    stars:'К звёздам',moor:'К канатам',kiosk:'В чайную',postman:'К почтальону',quay:'На пристань',bridge:'На мост',tram:'К трамваю',tower:'К башне',moth:'К Шёлку',station:'К вокзалу',
    market:'На площадь',stall:'К лавке',platform:'К перрону',west:'Налево',east:'Направо',garden:'Назад на настил',root:'Шаг вперёд'};
  const btn=(cmd,body,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-go="'+cmd+'" '+attrs+'>'+body+'</button>';
  const main=(cmd,text)=>btn(cmd,text,'primary');
  const obj=(key,name)=>btn('open '+key,name||labels[key]);
  const row=(...items)=>'<div class="row">'+items.join('')+'</div>';
  const p=(s,cls='')=>'<p class="'+cls+'">'+s+'</p>';
  const note=text=>p(text,'note');
  const words=text=>p(text,'quote');
  const cap=text=>'<div class="cap">'+text+'</div>';
  const iter=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const panel=(name,body,large=false)=>({name,body,large});
  const garden=s=>s.scene==='garden';
  const places=s=>s.scene==='beyond'?Passage.parts[s.passage.zone]:garden(s)?Garden.spotKeys[s.garden.zone].filter(k=>Garden.visible(s.garden,k)):Quest.targets(s);
  const title=(s,k)=>k==='grotto'?'Спуск в пещеры':Tracks.kind(s)&&Tracks.names[k]?Tracks.names[k][4]:
    s.scene==='beyond'?Libretto.title(k):garden(s)?Garden.title(s.garden,k):labels[k];
  const letter=s=>Crystals.pending(s)?btn('menu letter','Письмо у окна · +2 💎','crystal chosen'):'';
  const items=s=>row(...places(s).map(k=>obj(k,title(s,k))),letter(s));
  const spots=s=>row(...Quest.views[s.scene].map(k=>btn('view '+k,names[k],k===s.view?'chosen':'')));
  const lines={
    room:[
      ['Последняя минута','«Не дай наступить Новому году».','Из крошечной трубы поезда доносится мой голос. До полуночи минута. Я успеваю досчитать до ста. Всё ещё минута.'],
      ['Голос из завтра','«Здесь уже завтра. Третий год подряд».','В окне снег застыл на полпути к земле. У снежинки на полке шесть лучей. Почему же тень упирается в седьмой?']
    ],
    city:[
      ['Девятый　·　почтовый трамвай','«Ты поменьше, чем я думал!»','«Вижу тебя каждый год. Обычно одно твоё ухо закрывает весь небосвод».'],
      ['Девятый','«Про огонёк звал я. Про Новый год — нет».','«Я так кричать не могу. У меня от крика двери открываются. Шёлк утащил первый свет города, а я застрял на разводном мосту».']
    ],
    market:[
      ['Сугроб　·　старший таможенник','«Сдайте тёплые слова!»','«Я тут на посту уже на полголовы короче, чем в декабре».'],
      ['Сугроб','«В посылках застряло приглашение».','«Узнай, кому оно. А я постою в тени собственного носа».']
    ]
  };
  const objective={
    ice:'Осмотри серебряную снежинку над игрушечной кухней.',
    floor:'Осмотри бирюзовые классики на полу у ковра.',
    book:'Открой тетрадь на столе у окна, рядом с будильником.',
    boarding:'Открой красный поезд у замка. Назначь гудок каждому из четырёх билетов.',
    clock:'На будильнике выставь 12. Тогда заработают башни замка.',
    castle:'Зажги все три сигнальные башни замка. Они покажут числа для шифра.',
    train:'Введи три числа в кабине красного поезда. Сверь маршрут с тетрадью и окнами замка.',
    dive:'Шифр принят. Дай гудок, чтобы пройти через фару на Медную пристань.',
    tram:'Подойди к Девятому. Соедини рельсы через все девять плиток от входа до выхода.',
    tower:'Подойди к краю моста и прочти письмо на Часовой башне.',
    moth:'Поговори с Шёлком справа от башни. Реши, кому доверить огонёк.',
    end:'Открой билет у Шёлка или Девятого и выбери «В Сад забытых имён».',
    radio:'Осмотри кролика в наушниках. Через него можно поехать на Снежный торг.',
    home:'Открой красный поезд, чтобы вернуться на Медную пристань.',
    post:'Возьми накладную в лавке писем слева.',
    customs:'Отправь четыре посылки. Разложи их по четырём местам согласно накладной.',
    platform:'На Снежном торге открой перрон справа и нажми «Позвонить домой».'
  };
  function roomBrief(s){
    const count=[s.ice,s.floor,s.book].filter(Boolean).length;
    const task=Quest.task(s);
    const action={
      ice:'Снежинка на стеллаже светится. Подойди и коснись её',
      floor:(count===1?'Первая улика найдена. ':'')+'Осмотри бирюзовые классики на полу',
      book:'Открой тетрадь на столе у окна',
      boarding:'Открой красный поезд и назначь гудок каждому билету'
    }[task]||objective[task];
    return '<strong>Разгадай шифр поезда · Улики '+count+'/3</strong><br>'+action;
  }
  const visibleGoal=s=>s.scene==='room'&&!s.keeper&&!s.tuned?roomBrief(s):goal(s);
  const goal=s=>Guide.errand(s)?Guide.task(s):s.scene==='beyond'||s.garden?.complete&&['room','city'].includes(s.scene)?Libretto.aim(s):garden(s)?Garden.aim(s.garden):objective[Quest.task(s)];
  const desc=s=>garden(s)?Garden.describe(s.garden):s.scene==='room'?
    'От белой двери вижу окно. Слева кровать с красным перчиком, справа замок с поездом. Дальше стеллаж и стол. На полу бирюзовая лента.':
    s.scene==='city'?'Слева красный почтовый трамвай, впереди башня, справа почтальон с письмом, за ним над каналом мотылёк. За спиной двери вокзала. По обе стороны от дверей настилы ведут к рынку и огибают вокзал. За зданием их соединяет галерея с часами.':
    'Слева лавка писем, впереди таможня, справа обратный поезд.';
  const nav=s=>garden(s)?Garden.neighbors(s.garden).map(z=>btn('g go '+z,'↗ '+Garden.zones[z])).join(''):
    ({room:['reverse','signal','toys','exit'],city:['bridge','tram','tower','station'],market:['stall','platform']})[s.scene]
    .map(k=>btn('view '+(k===s.view?Quest.views[s.scene][0]:k),names[k===s.view?Quest.views[s.scene][0]:k])).join('');
  function extra(s){
    const id=Quest.available(s);
    if(!id)return '';
    const {title}=MathQuests.scenes.find(row=>row.sceneId===id);
    const win=Quest.reward(s);
    return row(btn('puzzle '+id,(win?'✦ ':s.puzzles[id]?'Продолжить · ':'◇ ')+title+(win?'':' · +2 💎'),win?'chosen':''),
      win?btn('practice '+id,'Ещё раз · без записи'):'')+
      (win?note(win.change):'');
  }
  function hud(s,problem){
    if(Tracks.kind(s)&&(s.scene!=='market'||s.line===2))return Guide.hud(s,problem);
    if(s.scene==='beyond')return Folio.hud(s,problem);
    const text=!!problem||s.text;
    const place=garden(s)?Garden.zones[s.garden.zone]:labels[s.scene];
    const intro=!garden(s)&&s.scene==='market'&&s.line<2;
    const tools=btn('menu notes','✧ <span>Записи</span>','tool','aria-label="Записи"')+
      btn('menu hint','?','round','aria-label="Цель и правила"')+btn('menu settings','⚙','round','aria-label="Настройки"');
    const header='<header><div class="brand">'+cap(s.scene==='room'?Folio.date(s):garden(s)?labels.garden:Folio.date(s).slice(-5)+' · Ночная линия')+
      '<h1>'+place+'</h1></div><nav>'+tools+'</nav></header>';
    const top=text?'<section class="list">'+(problem?note(problem):cap('Текстовая сцена'))+p(desc(s))+p(visibleGoal(s),'gold')+items(s)+extra(s)+'</section>':'';
    let footer;
    if(intro){
      const [tag,line,body]=lines[s.scene][s.line];
      footer='<section class="intro">'+cap(tag)+words(line)+p(body)+row(main('line',s.line?'Осмотреться':'Дальше'),s.line?'':btn('dismiss','Пропустить'))+'</section>';
    }else{
      const brief=visibleGoal(s);
      const onward=garden(s)&&s.garden.complete?main('beyond',s.passage?'К билету':'В Дюны эха'):'';
      const ready=s.scene==='room'&&s.tuned&&!s.keeper;
      const whistle=!ready?'':text?main('dive','Дать гудок и отправиться на Медную пристань'):
        btn('dive','<i aria-hidden="true"></i>Дать гудок →','primary whistle',
          'aria-label="Дать гудок и отправиться на Медную пристань"');
      footer=(!text&&brief?p(ready?'Шифр принят. Сдвинь ручку вправо или нажми, чтобы отправиться.':brief,'cue'):'')+
        '<nav class="dock" aria-label="Перемещение">'+whistle+main('menu items','Осмотреть')+nav(s)+onward+btn('menu map',garden(s)?'Карта':'Куда идти')+'</nav>';
    }
    return '<div class="hud'+(text?' textual':'')+'">'+header+top+'<footer>'+footer+'</footer></div>';
  }

  const tape=()=>'<div class="tape" role="img" aria-label="От стола к ковру один, затем два, затем рядом три слева и четыре справа."><b>3</b><b>4</b><b>2</b><b>1</b></div>'+cap('Со стороны стола');
  const rhythm=()=>p('● Короткий　 ·　 ●● Аккорд　 ·　 ━ Долгий','gold')+btn('listen','Повторить гудки');
  const schedule='Короткий забирает ближайший к столу ряд. В два голоса зовут целый парный ряд. Долгий достаётся оставшемуся.';
  const route='Сначала Луна, потом Звезда, в конце Кольцо. За каждое светлое окно своей башни станция ждёт одну вспышку.';
  const towerNames=['○ Кольцо','☾ Луна','✧ Звезда'];
  const windows=[1,3,2];
  const manifest='Чай ждут на втором перроне. Письмо — на последнем по номеру. Шарф едет в одном ряду с письмом. На месте адреса пирога — жирное пятно.';
  function castle(s){
    const lit=i=>!!(s.lights&(1<<i));
    return p(s.hour?'Окна в пяти башнях погасли. На трёх крышах медные знаки. На воротах мелким почерком выведено «Первый рейс в полночь».':
      s.lights===7?'Три станции проснулись. Число окон я запомню.': 'Каждый знак переключает свет в своей башне и у ближайших соседей со знаками. Нужно зажечь все три.')+
      '<div class="thirds">'+iter(3,i=>btn('light '+i,towerNames[i]+'<strong>'+(lit(i)?'▮'.repeat(windows[i]):'—')+'</strong>',
        lit(i)?'lit':'','aria-label="'+towerNames[i]+(lit(i)?', окон '+windows[i]:', темно')+'" '+(s.hour||s.lights===7?'disabled':'')))+'</div>'+
      (s.sent?note('В двух остальных башнях тают снежинки. Из одной торчит кончик шарфа.'):'')+
      row(s.hour?obj('clock'):s.lights===7?obj('train'):'',btn('menu notes','Записи'));
  }
  function train(s){
    if(s.tuned)return words(s.keeper?'«Билет при тебе? Хорошо. Я в прошлый раз вместо него проверил закладку».':
      '«Вижу тебя! Не наступи на дома. Они у нас с пылинку».')+p('Вместо отражения в фаре качается медный фонарь.')+
      row(main('dive',s.keeper?'Снова на пристань':'Дать гудок и отправиться'),s.keeper?btn('ride','На Снежный торг'):letter(s));
    if(!s.ice||!s.floor||!s.book)return words('Под колёсами что-то шуршит. Четыре билета, три гудка. Двум пассажирам разрешили ехать вместе.')+
      note('Найди три улики: снежинку, классики и тетрадь. Открой то, чего ещё не хватает.')+row(...['ice','floor','book'].filter(k=>!s[k]).map(k=>obj(k)));
    if(!s.routed){
      const types=['—','Короткий','Аккорд','Долгий'];
      return p('Назначь каждому билету свой гудок. Нажми на билет, чтобы сменить гудок. Номер билета совпадает с клеткой классиков. Сверь ряды с расписанием в «Уликах». Выбери «Проверить посадку», когда заполнишь все четыре.')+
        '<div class="pairs">'+iter(4,i=>btn('board '+i,'Билет '+(i+1)+'<strong>'+types[s.boarding[i]]+'</strong>'))+'</div>'+
        row(main('couple','Проверить посадку'),btn('menu notes','Улики'))+
        '<details><summary>Классики и расписание</summary>'+tape()+p(schedule)+rhythm()+'</details>';
    }
    if(!Quest.ready(s))return words('Билеты готовы. Выставь 12 на будильнике и зажги три башни замка.')+row(s.hour?obj('clock'):obj('castle'));
    return words('Введи три числа. Для каждой станции посчитай светящиеся окна её башни. Порядок указан в тетради в «Записях».')+
      '<div class="thirds">'+iter(3,i=>'<div>'+cap('Группа '+(i+1))+
        btn('wheel '+i+'+',s.wheels[i],'wheel','aria-label="Группа '+(i+1)+', вспышек '+s.wheels[i]+'. Прибавить"')+
        btn('wheel '+i+'-','−','wide','aria-label="Убавить в группе '+(i+1)+'"')+'</div>')+'</div>'+
      row(btn('swap 0','1 ⇄ 2'),btn('swap 1','2 ⇄ 3'),btn('menu notes','Записи'))+
      row(main('send','Ответить светом'))+note('Число прибавляет вспышку, «−» убавляет. Стрелки меняют числа местами.');
  }
  function ticket(s){
    return cap('Билет № 0001　·　Два места у окна')+words('Медная пристань → Сад забытых имён')+
      p(s.keeper==='silk'?'Шёлк прячет огонёк в нить. Она тянется до самой башни. На перроне остывают два стакана чая.':'Первый звонок Девятого впервые за три года звучит до конца. У дверей вагона остывают два стакана чая.')+
      note('На обороте — мой почерк. «На следующей станции не верь моему голосу».')+
      row(main('garden',s.garden?'Продолжить в саду':'В Сад забытых имён'),btn('home','Вернуться в комнату'));
  }
  const memory=[
    ['Шёлк','«Вор, да? Пусть так. Когда часовщик возвращает вчерашний день, всё начинается с первого огонька. Я его выдернул. Только поэтому мы с тобой сейчас разговариваем».','Открыть кокон'],
    ['Первая память города','На кухонном столе мальчик ставит на рельсы первый трамвай. «Когда научишься ездить один, куплю билет и поеду с тобой». Внутри вагона загорается крошечная лампа.','Прислушаться'],
    ['Девятый','«Так вот почему я всегда оставляю ему место у окна. Он обещал поехать со мной. Отнесёшь ему второй билет?»','Взять билеты'],
    ['Шёлк','«Спрячем память там, где стрелки до неё не дотянутся. Где ей будет лучше?»']
  ];
  // Name the service before payment. Only the result message describes the change.
  const helpers={
    boarding:['Кролик','Разметить пустые билеты в первой паре','В первой паре появились гудки. Сверь остальные билеты с классиками.'],
    clock:['Кролик','Подвести стрелку на один ход до полуночи','Стрелка теперь на двух. Остался один ход.'],
    castle:['Кролик','Подготовить башни до последнего нажатия','Теперь светится только Кольцо. Осталось одно нажатие.'],
    signal:['Кролик','Настроить пустые группы в первой паре','В первой паре появились вспышки. Сверь остальные числа с окнами.'],
    tram:['Девятый','Собрать мост до последнего поворота','Рельсы переставлены. Остался один поворот. Проверь стыки.'],
    customs:['Сугроб','Погрузить две посылки','Два места заняты. Проверь накладную перед следующей отправкой.'],
    shade:['Ива','Совместить две тени','Две тени совпали с золотом. Сравни остриё третьей.'],
    song:['Шёлк','Записать первые четыре доли','Четыре доли записаны. Продолжи по стрелкам.'],
    glass:['Ива','Повернуть пять стёкол','Пять стёкол повёрнуты. Проверь лучи пробой росой.'],
    tags:['Скрип','Подписать два ствола','У первых двух стволов появились имена и голоса.'],
    route:['Девятый','Провести через два узла','Два узла позади. Дальше веди по голосам.'],
    choir:['Уля','Сдвинуть вторую партию','Вторая партия на месте. Послушай, где голоса ещё совпадают.'],
    survey:['Рябь','Отметить два колодца','Два колодца отмечены. Сверь последний звук с обоими замерами.'],
    relay:['Соль','Настроить два голоса','Глашатай и пекарь готовы. Проверь приходы ветра.'],
    press:['Клин','Уложить три осколка','Первые три осколка в форме. Осталось уложить два.'],
    cross:['Лист','Провести первые четыре перехода','Четыре перехода позади. Проверь берега и запас дыхания.'],
    lights:['Лада','Соединить верхние дома','Верхняя часть сети собрана. Проверь, куда ещё не дошёл ток.'],
    sight:['Соль','Построить два ряда','Два верхних ряда готовы. Сверь высоты со всех сторон.'],
    registry:['Скоба','Разобрать два крючка','Первые два крючка подписаны. Проверь оставшиеся вещи.'],
    sort:['Скоба','Сделать десять переносов','Сделано десять переносов. Сверь свитки с подписями над ящиками.'],
    film:['Часовщик','Склеить четыре полоски','Начало плёнки склеено. Продолжи по меткам.'],
    seed:['Шёлк','Настроить два гнезда','Свет и обращение выбраны. Остался голос.'],
    wire:['Девятый','Настроить прямую жилу','Прямая жила настроена под свет билета. Проверь обратный путь.'],
    kite:['Лист','Провести кита через первые скалы','Кит миновал первые скалы. Сверь оставшиеся звёзды с картой.'],
    cat:['Лада','Повернуть пять ручек','Пять ручек повёрнуты. Проверь, где ещё темно.'],
    post:['Лада','Сложить начало письма','Три буквы на месте. Продолжи по листку.']
  };
  const wireNote=['Девятый','Разобрать задержку печати','«Из промежутка между двумя рисками вычти время печати. Остаток приходится только на обратную жилу».'];
  const helper=(s,k)=>k==='wire'&&s.passage.names==='seal'?wireNote:helpers[k];
  const purse=s=>'У тебя '+Crystals.balance(s.crystals)+' 💎';
  function earnTip(s){
    if(Crystals.pending(s))return note('Кролик даст 2 💎 за доставку письма. Можно продолжить и без помощи.')+row(letter(s));
    if(s.scene==='garden'&&!Crystals.claimed(s,'leaf')&&s.trails.leaf!==3)return note('За поручение Тиши в бухте дают 2 💎.');
    if(s.scene==='market'&&!s.frostMail)return note('Проводи почтовый поезд из лавки писем и получи 2 💎.');
    if(s.scene==='beyond'&&['kite','case','cat','post'].some(k=>!Crystals.claimed(s,k)))return note('За новую частную историю дают 2 💎.');
    return note('Можно решить самостоятельно. Правила открываются по «?».');
  }
  function assistance(s){
    const k=Crystals.current(s);
    if(!k)return '';
    const [who,what,result]=helper(s,k),plan=Crystals.offer(s);
    if(!plan){
      if(Crystals.paid(s,k))return note(who+' · помощь оплачена'+(helper(s,k)===wireNote?' '+result:''));
      return s.scene==='beyond'||garden(s)?note('Помощь доступна на исходном поле. «Сначала» сбросит твои ходы.'):'';
    }
    if(!plan.available)return note(who+' · '+what+' · '+plan.cost+' 💎. '+purse(s)+'.')+earnTip(s);
    return row(btn('menu assist',who+' · '+what+' · '+(plan.repeat?'уже оплачено':plan.cost+' 💎'),'crystal pay'));
  }
  function confirmHelp(s){
    const plan=Crystals.offer(s);
    if(!plan?.available)return panel('Помощь',note(purse(s))+btn('back','Назад'));
    const {k,cost,repeat}=plan,[who,what]=helper(s,k);
    return panel(who+' · '+what,words(helper(s,k)===wireNote?'«Объясню один расчёт. Провода трогать не буду».':
      '«Я помогу с частью работы. Последний ход за тобой».')+
      note(purse(s)+(repeat?' · повтор без списания.':' · останется '+(Crystals.balance(s.crystals)-cost)+' 💎. Повтор для этой задачи уже включён.'))+
      (s.scene==='room'&&!repeat?note('Позже на мосту за помощь попросят 2 💎. Все задачи можно пройти самостоятельно.'):'')+
      row(btn('back','Не сейчас','crystal'),btn('crystal '+(repeat?'rebuild':'pay')+':'+k,repeat?'Повторить':'Потратить '+cost+' 💎','crystal pay')));
  }
  function changed(s,k){
    const [who,,message]=helper(s,k);
    return who+' · '+message+' '+purse(s)+'.';
  }
  const rails=s=>{
    const {path,solved}=Quest.trace(s.rails);
    if(solved)return words('«Вот и конечная! Я раньше боялся этого слова. Тут мне всегда стирали память».')+
      row(s.read?obj('moth','К Шёлку'):obj('tower','Взять письмо'));
    const direction=['вверх','вправо','вниз','влево'];
    const glyph={3:'┗',6:'┏',12:'┓',9:'┛',5:'┃',10:'━'};
    const last=Crystals.paid(s)&&Crystals.prepared(s);
    return (last?'':p('Поворачивай рельсы. Соедини вход слева вверху с выходом справа внизу через все девять плиток.'))+
      '<div class="railbox">'+cap('Вход →')+'<div class="thirds">'+s.rails.map((mask,i)=>{
        const status=direction.filter((_,k)=>mask&(1<<k)).join(' и '),on=path.includes(i);
        const marked=last&&i===8;
        return btn('turn '+i,glyph[mask]+(s.text?'<small>'+status+'</small>':'')+(marked?'<small>№ 9 · Ход</small>':''),
          'rail'+(on?' lit':'')+(marked?' last-turn':''),
          'aria-label="Плитка '+(i+1)+', '+status+(on?', под током':'')+(marked?', последний ход':'')+'. Повернуть"');
      }).join('')+'</div>'+cap('→ Выход')+'</div>'+
      note(last?'Свет дошёл до последней плитки. Выход справа ещё закрыт.':'Свет на '+path.length+' из 9'+(path.length?'　·　'+path.map(i=>i+1).join(' → '):''))+btn('rewire','Вернуть плитки');
  };
  function customs(s){
    if(s.sent&&Guide.delivery(s))return '';
    if(s.sent)return words('«Заходи». Сугроб держит слово двумя варежками. «Это мне? Я думал, контрабанда».')+
      note('В лавке открыли форточку. Сугроб занял два места у окна. На втором лежит его шапка.')+obj('platform');
    const goods={tea:'Чай',scarf:'Шарф',pie:'Пирог',letter:'Письмо'},slot=i=>goods[s.parcels[i]]||'…';
    return words('«Перроны как клетки на полу. Отправляй посылки по гудкам. Если пирог доедет целым, я выпишу тебе медаль. Если нет, вилку».')+
      note('Нажми на посылку, чтобы занять следующее место. Две средние едут вместе. «Шаг назад» убирает последнюю посылку.')+
      p('● '+slot(0)+'　 ●● '+slot(1)+' + '+slot(2)+'　 ━ '+slot(3),'gold')+
      row(...Object.keys(goods).filter(k=>!s.parcels.includes(k)).map(k=>btn('load '+k,goods[k])))+
      row(s.parcels.length?btn('undo','Шаг назад'):'',s.manifest?s.parcels.length===4?main('deliver','Отправить'):'':obj('post','За накладной'),btn('menu notes','Схема и улики'));
  }
  function object(s){
    const solved=Quest.trace(s.rails).solved;
    const k=s.focus;
    const views={
      ice:()=>words('Шесть лучей из мишуры. А седьмой есть только у тени. Она загибается над рельсами аркой.')+
        p('От стола к ковру по шпалам бежит серебряная дорожка. Сначала одна искра, потом две одновременно, потом длинная полоса.')+
        rhythm()+row(obj('floor','Проследить путь'),obj('radio','К наушникам')),
      floor:()=>tape()+p('Клетки похожи на перроны. Колёсики пересекли два ряда поодиночке и в последнем раздвоились.')+row(obj('book'),obj('train')),
      book:()=>cap('Ночной рейс　·　посадка')+p(schedule)+cap('Ответ со станций')+p(route)+
        note('На полях мелко «В полночь проснутся башни. Поставь будильник трамвая на 12. Время в комнате не изменится».')+row(obj('clock'),obj('train'),letter(s)),
      clock:()=>words(s.hour?'Огонёк на '+s.hour+'.':Folio.date(s).startsWith('1 января')?'Наконец оба циферблата показывают полночь.':'Двенадцать. А в комнате всё ещё 23:59.')+
        (s.keeper?note('Кролик оставил под циферблатом карманную обсерваторию. «У меня звёзды в очереди. Никак до пятой станции не доедут».')+extra(s)+(Quest.reward(s)?btn('view stars','Отыскать Кота на потолке'):''):'')+
        (s.hour?p('Нужно перевести будильник трамвая на 12. Один ключ сдвигает стрелку на пять часов вперёд, другой на два назад.')+
        row(btn('wind 5','↻　+5 ч'),btn('wind -2','↺　−2 ч')):p('Из замка донёсся звон. В двух башнях зажглись окна.')+obj('castle')),
      radio:()=>words(s.keeper?(s.sent?'«Сугроб просит добавки. Я про пирог. И немножко про приглашение».':'«Снежная почта конфискует тёплые слова. По-моему, кому-то холодно».'):
        '«Я начальник тишины. Отвечаю за паузы между гудками. Слушай, по-моему, в одной кто-то живёт».')+
        rhythm()+note('«Аккорд — два голоса разом. Тому, кто говорит из завтра, приходится дышать между ними».')+
        row(s.keeper?main('ride','На Снежный торг'):obj('ice'),obj('train')),
      castle:()=>castle(s),train:()=>train(s),
      door:()=>words(s.keeper?'За дверью звенит станционный колокол. В коридор теперь поместилась вся пристань.':'За дверью слышно, как кто-то снова и снова ставит чашку на стол. Время остановилось и там.')+
        row(s.keeper?obj('train','К поезду на пристань'):obj('train'),btn('view entrance','Вернуться к порогу')),
      gate:()=>s.keeper?ticket(s):p('За дверями — моя комната. На ручке висит пустой компостер. Нужен билет Девятого.')+row(obj('tram'),obj('moth')),
      ferryman:()=>words(s.keeper?
        '«Сверху просили отправить пустую посылку. А она тяжёлая. Там все слова, которые он не успел сказать».':
        solved?'«Вон он, Девятый, у башни! А мне теперь что поднимать, кроме настроения?»':
        '«Кричат, что мост цел. Глянь, в какую сторону у меня рельсы смотрят!»'),
      tea:()=>words(s.sent?'«Сугроб прислал открытку. После слова “заходи” поставил сугроб восклицательных знаков».':
        s.keeper?'«Проездной на двоих? Тот, кто всё время опаздывает, пьёт с лимоном. Не забудь».':
        Quest.reward(s)?'«На чайнике тёплые варежки. Вода наконец закипела!»':
        '«Я налила две чашки. Одну трамваю, вторую тому, кто обещал с ним поехать».'),
      courier:()=>words(Quest.reward(s)?'«Варежка! Моё первое тёплое слово. Будь добра, скажи его ещё раз. У меня две лапы».':
        solved?'«Девятый проехал. Теперь бы фонари зажечь. В мешке два вида колокольчиков. И камни. Это на случай, если письмо захочет улететь».':
        '«Срочная почта! Третий год везу письмо через мост. Не подскажешь, когда у вас кончается слово “срочно”?»')+
        (solved?extra(s):''),
      tram:()=>(s.keeper?ticket(s):rails(s))+extra(s),
      tower:()=>cap('Письмо часовщика　·　без даты')+words('«Девятый, ты уже умеешь ездить без меня. Завтра тебя отправят на дальнюю линию. Я собрал тебе чемодан, дошёл до перрона и…')+
        p('Снова перевёл стрелки. Всего на день назад. Хотел ещё раз позавтракать с тобой».')+
        note('Под письмом пачка точно таких же. На нижнем конверте вышито «Тысяча девяносто пять завтраков».')+row(solved?obj('moth'):obj('tram')),
      moth:()=>{
        if(s.keeper)return ticket(s);
        if(!solved)return words('«Не подходи. Я его не отдам». На нитке под крыльями дрожит крошечная искра. Между нами разведён мост.');
        if(!s.read)return words('«Сначала прочти письмо. Я больше не хочу врать за него».');
        const [,what,next]=memory[s.memory];
        if(s.memory===3)return words('Девятый берёг второе место для мальчика, который обещал поехать с ним.')+
          cap('Кому доверить первый огонёк?')+row(main('keep bell','Звонку Девятого'),btn('keep silk','Нити Шёлка'),btn('close','Решу позже'))+
          '<details><summary>Послушать память</summary>'+memory.slice(1,3).map(([name,line])=>cap(name)+words(line)).join('')+'</details>';
        return words(what)+main('remember',next);
      },
      customs:()=>customs(s)+Guide.freight(s),
      post:()=>cap('Накладная')+words(s.sent?'Фитиль шепчет «На перроне ждут билеты для одной очень плоской пассажирки».':'Фитиль машет накладной. «Сугроб, распишись!» — «У меня почерк тает. Давай я поставлю отпечаток морковки».')+p(manifest)+note(s.sent?'На двери мелом «Сугроб дома».':'«Как увижу его, кричу “Заходи!”. На границе слово отбирают».')+FrostMail.offer(s),
      platform:()=>words(Quest.reward(s)?'«Тень умчалась! Оставила две крошки и целый закат. Дёрни за звонок, и я вытяну тебя домой за гудок».':
        '«Кролик на связи. Слышишь звонок у рельсов? Он всегда ведёт домой. Даже если поезд отправится без тебя».')+
        (s.sent?note('Фитиль развернул расписание. «Проверь, всё ли на месте. Только не штампуй дважды, мне за каждый билет ставят по печати на лоб».')+extra(s):'')+
        row(main('home','Позвонить домой'))
    };
    const speaker=k==='moth'&&solved&&s.read&&!s.keeper?memory[s.memory][0]:
      k==='customs'?'Сугроб · таможня':k==='post'?'Фитиль · лавка писем':labels[k];
    return panel(speaker,Folio.signal(s,k)+views[k]()+assistance(s));
  }


  function hint(s){
    if(s.garden?.complete&&['room','city'].includes(s.scene))return words(goal(s))+Folio.ticket(s);
    if(garden(s))return Instruments.hint(s.garden)+Folio.ticket(s);
    const k=Crystals.current(s),task=k==='signal'?'train':k||Quest.task(s);
    const dest=({boarding:'train',dive:'train',end:'moth',home:'train'})[task]||task;
    const rules={
      boarding:'Нажатие меняет гудок билета. Сравни номера клеток и расписание в записях.',
      clock:'Ключи двигают стрелку вперёд и назад по кругу.',
      castle:'Знак переключает свою башню и соседние башни со знаками.',
      train:'Числа меняют вспышки, стрелки меняют группы местами.',
      tram:'Поворачивай плитки касанием. Путь должен пройти через все девять. Свет показывает соединённый участок.',
      customs:'Нажатие занимает следующее место. Можно снять последнюю посылку.'
    }[task];
    return words(objective[task])+(rules?note(rules):'')+row(s.focus===dest?btn('back','К задаче'):obj(dest));
  }
  const settings=(s,backup)=>Music.controls()+row(...[['sound','Звуковые эффекты',s.sound],['motion','Меньше движения',s.motion==='reduced'],['text','Текстовая сцена',s.text]].map(([k,t,on])=>
    btn(k,t+' · '+(on?'вкл':'выкл'),on?'chosen':'','aria-pressed="'+on+'"')))+
    row(btn('skin',s.skin==='moon'?'Свет · лунный':'Свет · вечерний','chosen'))+
    note('Системное ограничение движения действует всегда. Мелодии можно прочесть по знакам.')+
    row(btn('menu controls','Как играть'))+cap('Сохранение на устройстве')+
    p('Прогресс записывается после действий. При очистке браузера данные могут исчезнуть. Скачай копию, чтобы перенести игру.')+
    row(btn('export','Скачать сохранение'),btn('import','Загрузить файл'),backup?btn('backup','Предыдущий шаг'):'')+
    row(btn('menu reset','Начать заново'),main('close','Готово'));
  function menu(s,key,_unused,backup,preview){
    const field=Guide.menu(s,key);
    if(field)return field;
    if(key==='search'){
      // Index the places, clues and conversations already available on this ticket.
      const pages=[];
      const add=(name,body)=>pages.push('<article data-entry>'+cap(name)+body+'</article>');
      add('Сейчас',words(goal(s))+row(btn('menu map','Карта'),btn('menu items','Осмотреть')));
      if(s.keeper)add('Памятные марки',Guide.stamps(s));
      if(s.ice)add('Снежинка · гудки',rhythm());
      if(s.floor)add('Классики · перроны',tape());
      if(s.book)add('Тетрадь · расписание',p(schedule)+p(route));
      if(s.read)add('Из башни',p('Часовщик повторяет последний день перед отъездом Девятого.'));
      if(s.memory===3)add('Кокон',memory.slice(1,3).map(([name,line])=>cap(name)+words(line)).join(''));
      if(s.keeper)add('Первый огонёк',p(s.keeper==='silk'?'В нити Шёлка.':'В звонке Девятого.'));
      if(s.manifest)add('Лавка писем · накладная',p(manifest));
      for(const meta of MathQuests.scenes){
        const r=Quest.reward(s,meta.sceneId);
        if(r)add(r.title,p(r.change));
      }
      if(s.garden){
        const g=s.garden;
        for(const z of g.visited)add(Garden.zones[z],p(Garden.describe({...g,zone:z}))+
          (garden(s)&&z!==g.zone?btn('g map '+z,'На настил'):''));
        for(const [k,done] of Object.entries(g.done))if(done)add(Garden.locks[k],p(Garden.response[k]));
      }
      if(s.passage){
        const t=s.passage;
        for(const z of t.visited)add(Passage.zones[z],p(Libretto.cue({...t,zone:z}))+
          (s.scene==='beyond'&&z!==t.zone?btn('late map '+z,'По билету'):''));
        for(const doc of t.read)add(Libretto.title(doc),Folio.paper(doc,true));
        for(const [k,done] of Object.entries(t.done))if(done)add(Libretto.title(k),p(Libretto.wins[k]));
      }
      return panel('Поиск по записям','<input id="find" type="search" autocomplete="off" placeholder="Имя, место, находка…" aria-label="Поиск по записям">'+
        '<small id="found" role="status">Всего записей · '+pages.length+'</small>'+pages.join(''));
    }
    const late=Folio.menu(s,key);
    if(late)return late;
    switch(key){
      case 'roads':return HudLayout.roads(s);
      case 'letter':return panel('Письмо у окна',Crystals.pending(s)?
        cap('Необязательно · награда 2 кристалла')+words('«Куда отнести письмо Кролика? Снег размыл адрес!»')+
        p('К конверту прилипла серебряная нитка. Такая же мишура свисает с подоконника.')+
        row(btn('crystal books','К книжной полке','crystal'),btn('crystal train','К поезду','crystal'),btn('crystal window','Под окно','crystal'))+
        btn('back','Отложить','crystal'):
        words('«Как раз вовремя! Это приглашение на чай. Держи два кристалла за доставку!»')+
        p('Письмо у Кролика · у меня '+Crystals.balance(s.crystals)+' 💎','gold')+main('back','Вернуться'));
      case 'assist':return confirmHelp(s);
      case 'items':return panel(labels.items,p(desc(s))+items(s)+extra(s)+(garden(s)?row(btn('leave','К билету на пристани')):'')+row(btn('menu map','Куда пойти'),btn('menu controls','Управление')));
      case 'map':return panel(labels.map,Folio.ticket(s)+spots(s)+(garden(s)?Instruments.map(s.garden):'')+items(s));
      case 'controls':return panel(labels.controls,p('Двигай круг, чтобы идти. Другим пальцем поворачивай вид. Можно коснуться пола или огонька на предмете. На настиле подойди к указателю со стрелками и коснись его. В «Осмотреть» можно повернуться к огоньку. Чтобы поговорить, подойди к собеседнику. В текстовой сцене выбирай место из списка.')+
        p('Правила открываются по «?». За письмо у окна и новые побочные задания дают по 2 💎. У задачи можно попросить героя сделать часть работы. Цена видна до подтверждения. Повтор той же помощи уже оплачен.')+
        p('«Осмотреть» открывает список. Стрелки поворачивают камеру, W, A, S, D двигают, Tab и Enter выбирают, Escape возвращает. Масштаб страницы можно менять двумя пальцами.')+
        note('Последняя минута не закончится, пока ты решаешь загадки.')+btn('menu items','Осмотреть'));
      case 'notes':return panel(labels.notes,btn('menu search','Найти в записях')+note(purse(s))+
        (s.scene==='room'&&!s.tuned?p(Animatics.overview().summary):'')+words(goal(s))+Folio.ticket(s)+FrostMail.badge(s)+['city.bells','garden.voices','room.loop','market.tickets'].map(id=>Quest.reward(s,id)).filter(Boolean)
        .map(r=>cap(r.title)+p(r.change)).join('')+(garden(s)?Instruments.notes(s.garden):
        (s.ice?cap('В тени')+rhythm():'')+(s.floor?tape():'')+(s.book?p(schedule)+p(route):'')+
        (s.lights===7&&s.scene==='room'&&!s.tuned?obj('castle','Осмотреть окна замка'):'')+
        (s.read?p('Часовщик повторяет последний день перед отъездом Девятого.'):'')+
        (s.keeper?p('Первый огонёк хранится '+(s.keeper==='silk'?'в нити Шёлка.':'в звонке Девятого.')):'')+
        (s.manifest?cap('Накладная')+p(manifest):'')+row(btn('menu replay','Повторить разговор')))+items(s));
      case 'replay':return panel(labels.replay,lines[s.scene].map(([a,b,c])=>cap(a)+words(b)+p(c)).join(''));
      case 'hint':return panel(labels.hint,hint(s));
      case 'settings':return panel(labels.settings,settings(s,backup),true);
      case 'reset':return panel(labels.reset,p('Заменить прогресс всей поездки, включая собранные финалы? Настройки останутся.')+row(btn('menu settings','Отмена'),main('reset','Сбросить прогресс')));
      case 'restore':return panel(labels.restore,cap(labels[preview.scene])+p(goal(preview))+note('Прогресс и настройки игры заменятся данными копии. Музыка и сторона джойстика останутся прежними.')+row(btn('menu settings','Отмена'),main('restore','Загрузить')));
    }
  }
  globalThis.UI={extra,labels,btn,main,row,p,note,words,cap,iter,panel,places,title,hud,object,menu,assistance,changed,purse};
})();
