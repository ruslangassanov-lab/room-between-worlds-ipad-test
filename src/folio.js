// HTML instruments over the live world. No scene image or sound is needed to solve them.
(() => {
'use strict';
const P=Passage,L=Libretto,{btn,main,p,note,cap,words,row,panel,iter}=UI;
const b=(cmd,t,cls='',attrs='')=>btn('late '+cmd,t,cls,attrs);
const move=(n,t,cls='',a='')=>b('move '+n,t,cls,a?'aria-label="'+a+'"':'');
const gold=t=>p(t,'gold'),help=()=>btn('menu notes','Записи');
const addr=(n,w=5)=>'АБВГДЕ'[n%w]+(1+Math.floor(n/w));
const grid=(w,t)=>'<div class="scroll"><div class="folio grid'+w+'">'+t+'</div></div>';
const cell=(t,cls='')=>'<span class="'+cls+'">'+t+'</span>';
const arrow=['↑','→','↓','←'],calls=['Капля','Свист','Чих'];
const times=['Лист','Соль','Пых','Клин','Мел'];
function paper(k,gloss=false){
  const [,sub,t,en,ru]=L.papers[k];
  return cap(sub)+t.split('\n').map(v=>p(v)).join('')+(gloss?
    '<details class="gloss"><summary><span lang="en">'+en+'</span> · перевод</summary>'+note(ru)+'</details>':'');
}
function survey(a){
  return p('Отметь три колодца в порядке звуков. Считай от А1 на западе и Д1 на востоке. Шаг по горизонтали занимает одну долю, по вертикали две. По диагонали звук не идёт.')+
    grid(5,iter(25,i=>move(i,a.includes(i)?'①②③'[a.indexOf(i)]:addr(i),a.includes(i)?'lit':'',addr(i)+(a.includes(i)?', '+calls[a.indexOf(i)]:''))))+
    cap('Запад / восток · замеры')+iter(3,i=>note(calls[i]+'　'+P.gauges.map(r=>r[i]).join(' / ')+'　'+(i<a.length?'→ '+addr(a[i]):'…')));
}
function relay(a){
  const times=P.relay(a);
  return p('Подбери для каждого голоса два времени прибытия. Слева площадь, справа мост. Поворот меняет пути (С = 1, П = 2). Петля добавляет одну долю обоим путям.')+
    iter(3,i=>cap(['Глашатай','Пекарь','Ветер'][i]+' · нужно 7 / '+P.second[i])+
      row(move(2*i,'↻ '+P.forks[a[2*i]].join(' / ')),move(2*i+1,'Петли +'+a[2*i+1]),gold('→ '+times[i].join(' / '))));
}
const smallShape=(i,r)=>{
  const points=P.shape(i,r);
  return '<span class="tile" aria-hidden="true">'+iter(9,j=>'<i class="'+(points.some(([x,y])=>x+3*y===j)?'ink':'')+'"></i>')+'</span>';
};
function press(a){
  const [i,r]=a,c=P.mould(a);
  return note('Закрой всё поле, кроме штифтов ×. Выбери осколок и укажи левый верхний угол его рамки, даже если он пуст. Осколки можно поворачивать и переставлять.')+
    grid(5,iter(5,j=>move(j+27,smallShape(j,i===j?r:0)+(j+1),i===j?'lit':a[j+2]>=0?'chosen':'','Форма '+(j+1)+', клетки в рамке '+P.shape(j,i===j?r:0).map(([x,y])=>addr(x+3*y,3)).join(', '))))+
    row(move(25,'↻ '+(r*90)+'°'),move(26,'Поднять '+(i+1)))+
    grid(5,c.map((v,n)=>move(n,v<0?'×':v||'·',v===i+1?'lit':v?'placed':'',addr(n)+(v<0?', штифт':v?', форма '+v:', пусто'))).join(''));
}
function cross(a){
  const {bank,time,far}=P.crossing(a),name=i=>times[i]+' '+P.costs[i];
  const shore=side=>times.map((_,j)=>j).filter(j=>!!(bank>>j&1)===side);
  const here=shore(far);
  return p('У фонаря 23 доли дыхания. Несут один или двое, тратят столько, сколько нужно более медленному. Пустой фонарь не вернётся. Переправь всех.')+
    cap(bank===31?'Все пятеро на том берегу. Нажми «Проверить».':'Осталось '+(23-time)+' · '+(far?'← назад':'туда →'))+
    note('Здесь　'+shore(false).map(name).join(' · '))+note('Там　'+shore(true).map(name).join(' · '))+
    (bank===31?'':row(...here.flatMap((i,n)=>here.slice(n).map(j=>move((1<<i)|(1<<j),name(i)+(i===j?'':' + '+name(j)))))))+
    note('Расход　'+(a.map(mask=>Math.max(...P.costs.filter((_,i)=>mask>>i&1))).join(' + ')||'—'));
}
function kite(a){
  const {at,seen}=P.flight(a);
  return words('«В море я не умею. В небе, может, получится?»')+p('Лети до скалы × или края. Собери три звезды на лету и остановись у причала ⚑.')+
    grid(6,iter(36,i=>cell(i===at?'◆':P.cliffs.includes(i)?'×':i===5?'⚑':P.stars.includes(i)&&!(seen>>P.stars.indexOf(i)&1)?'✧':'·',i===at?'lit':'')))+
    row(...arrow.map((t,i)=>move(i,t,'', ['Вверх','Вправо','Вниз','Влево'][i])))+
    note('Кит '+addr(at,6)+' · звёзды '+P.stars.filter((_,i)=>!(seen>>i&1)).map(n=>addr(n,6)).join(' ')+' · причал Е1. Скалы '+P.cliffs.map(n=>addr(n,6)).join(' '));
}
function trial(a){
  const suspect=['…','Пых','Соль','Мел'];
  return words('Кто поднял тесто свистом?')+p('Один из троих свистнул из дома. Ровно одно из этих показаний правдиво. Выбери, кто свистнул и кто сказал правду. Замеры счётчика есть в записи «Западное ухо».')+
    note('Пых «Я не свистел». Соль «Это Пых». Мел «Это Соль».')+
    row(move(0,'Свистел · '+suspect[a[0]]),move(1,'Правда · '+suspect[a[1]]));
}
function lights(a){
  const r=P.network(a),slots=[1,3,5,9,11,7,15,19,21,23];
  return p('Проведи ток от А1 ко всем домам. На щите число концов провода сейчас и нужное число. Касайся промежутка, чтобы поставить один или два провода либо убрать их. Провода не должны пересекаться.')+
    grid(5,iter(25,i=>{
      const j=P.houses.indexOf(i),k=slots.indexOf(i),vertical=[2,3,5,6,7].includes(k);
      if(j>=0)return cell(r.sum[j]+'/'+P.demand[j],r.sum[j]===P.demand[j]?'lit':'');
      if(k>=0)return move(k,(vertical?['┊','┃','║']:['┈','━','═'])[a[k]],'link',
        P.edges[k].map(h=>addr(P.houses[h])).join(' до ')+', проводов '+a[k]);
      return cell(i===12?(r.cross?'×':a[4]?'━':a[5]?'┃':'·'):i===13&&a[4]?'━':i===17&&a[5]?'┃':'');
    }))+note('Под током '+r.count+' / 8. '+(r.cross?'Провода касаются в центре!':'Пунктир — провода нет. В центре по одному переключателю на всю линию.'));
}
function sight(a,s){
  const r=P.skyline(a);
  const tool=n=>n?'Высота '+n:'Стереть';
  function ruler(side,i){
    return cell(P.sights[side][i],r[side][i]===P.sights[side][i]?'lit':'gold');
  }
  return p('По одной башне высоты 1, 2, 3 и 4 в каждой строке и столбце. Золото — сколько башен видно с края. Более высокая заслоняет все меньшие за собой.')+
    note('Выбери высоту, затем клетки. Повторный выбор вернёт перебор по кругу.')+
    cap(s.brush===undefined?'Высота по кругу':tool(s.brush))+
    '<div class="row" role="group" aria-label="Высота башни">'+[1,2,3,4,0].map(n=>
      b('brush '+n,n||tool(n),s.brush===n?'lit':'','aria-label="'+tool(n)+'" aria-pressed="'+(s.brush===n)+'"')).join('')+'</div>'+
    grid(6,cell('')+iter(4,i=>ruler(2,i))+cell('')+
      iter(4,i=>ruler(0,i)+iter(4,j=>move(4*i+j,a[4*i+j]||'·','',addr(4*i+j,4)+', высота '+a[4*i+j]))+ruler(1,i))+
      cell('')+iter(4,i=>ruler(3,i))+cell(''));
}
function registry(a){
  return p('Нажимай слева, чтобы выбрать имя, справа — вещь. Заполни четыре крючка без повторов.')+
    iter(4,i=>row(cap('№ '+(i+1)),move(i,P.people[a[i]],'','Крючок '+(i+1)+', имя '+P.people[a[i]]),move(4+i,P.things[a[4+i]],'','Крючок '+(i+1)+', вещь '+P.things[a[4+i]])))+
    ['mail','bill','stub'].map((doc,i)=>{
      const lines=L.papers[doc][2].split('\n');
      return note(lines[i===1?1:0]);
    }).join('');
}
function sort(a,s){
  const {bins,goal}=P.stacks(a,s.names),marks=['·','Зов','Вдох','Да'];
  return p('Сверяй голоса с подписями над ящиками. Можно двигать верхний свиток в любой неполный ящик. Вместимость три. Карман в конце пуст.')+
    grid(4,iter(4,i=>cell((i+1)+' · '+(marks[goal[i]]||'Карман'),'gold'))+
      iter(12,i=>cell(marks[bins[i%4][2-Math.floor(i/4)]||0],bins[i%4].length===3-Math.floor(i/4)?'chosen':'')))+
    row(...bins.flatMap((v,i)=>!v.length?[]:bins.map((w,j)=>j===i||w.length===3?'':move(4*i+j,(i+1)+' → '+(j+1)))))+
    note('Переносов '+a.length+' / 160. Отмена возвращает ход.');
}
function film(a,s){
  return p('Склей от ○ до ∞. Соедини одинаковые метки на стыках. Слева лицевая сторона полоски, справа обратная.')+
    gold('○　'+a.map(n=>P.strip(n).join(' – ')).join('　')+'　∞')+
    iter(7,i=>a.some(n=>n>>1===i)?'':row(...[2*i,2*i+1].map(n=>move(n,P.strip(n).join('　—　')))))+
    (!s.heard?note('Чтобы прочесть плёнку, поговори с Часовщиком. Собранные стыки сохранятся.'):'');
}
function cat(a){
  return words('«Это силуэт Сажи! Чтобы выманить его, нужно осветить все окна сразу».')+
    p('Каждая ручка переключает своё окно и соседей по сторонам. По диагонали свет не проходит.')+
    grid(3,P.windows(a).map((v,i)=>move(i,v?'☀':'·',v?'lit':'',addr(i,3)+(v?' свет':' темно'))).join(''));
}
function post(a){
  return words('«Можно я просто посижу рядом?» Подписи нет. На марке надпись «Согрей».')+
    p('Составь слово из пяти букв. Порядок подскажет «Листок в щели» в записях.')+
    gold(a.map(i=>P.letters[i]).join('　')||'·　·　·　·　·')+row(...P.letters.map((v,i)=>a.includes(i)?'':move(i,v)));
}
function seed(a){
  return p('Семя покрылось инеем. Чтобы позвать пассажира, выбери первый огонь с билета, имя и голос дерева. Нажимай на гнёзда, чтобы менять выбор.')+
    row(move(0,'Свет · '+P.origin[a[0]]),move(1,'Позвать · '+P.address[a[1]]),move(2,'Голос · '+P.tree[a[2]]))+
    note('Сад открывал дорогу между тем, кто зовёт, и тем, кто отвечает. Настройка останется, когда закроешь семя.');
}
function wire(a,s,h){
  const r=P.pulse(s,h.keeper),source=s.boards.seed[0];
  return p('Подбери пути туда и обратно, чтобы оба сигнала попали на крупные риски. С — одна доля, П — две. Считай оба прихода от нуля.')+
    row(move(0,'От семени · '+P.paths[0][a[0]]),move(1,'Обратно · '+P.paths[1][a[1]]))+
    note('Свет　'+['—','С','П'][source]+'　•　Печать　'+(s.names==='sign'?'С':'П'))+
    (source?gold('Туда　'+r.there+'　→　Обратно　'+r.back):note('Семя ждёт света.'))+
    note('Риски на стекле　Ⅰ Ⅱ Ⅲ ◇ Ⅴ Ⅵ ◇. Крупные риски на 4 и 7. Провода остаются на месте.');
}
const preview={
  stay:'Свет делает круг и возвращается на кухонный стол. Завтрак уцелеет. За окном так и не наступит утро.',
  dawn:'Впереди первое января. Бумажные острова сворачиваются в мою тетрадь. У поезда горит одно окно.',
  ride:'Из-под пальцев вдруг выдвигается ещё одна рельса. «Лев, поедешь?» На седьмой доле из-за стекла приходит чужое, совершенно живое «Да». В вагоне загораются два окна.'
};
function point(a,s,h){
  if(s.preview)return words(preview[s.preview])+note('Это проба. Отпусти рычаг, чтобы изменить выбор. Гудок запишет финал.')+
    row(b('cancel','Отпустить рычаг'),b('commit','Дать гудок','primary'));
  const r=P.pulse(s,h.keeper);
  return words('«Который путь?» Выбери направление и сделай пробный ход. До гудка можно передумать.')+
    row(move(1,'↶ К завтраку',a[0]===1?'chosen':''),move(2,'→ Через полночь',a[0]===2?'chosen':''))+
    note(!r.lives?'Вторая лампа темна.':!r.known?
      (r.nameOK?'Имя верное. В семени измени «Голос».':r.toneOK?'Голос верный. В семени измени имя в гнезде «Позвать».':
        'В семени проверь оба гнезда — «Позвать» и «Голос».'):
      r.there!==4?'На вдохе только обрывок имени.':r.back!==7?'Кто-то откликнулся, но щёлкнул замок.':'Обе лампы горят. Ручка дрожит у меня в ладони.')+
    (a[0]?b('pull','Пробный ход','primary'):'');
}
const instruments={survey,relay,press,cross,kite,case:trial,lights,sight,registry,sort,film,cat,post,seed,wire,point};
function decision(s,key){
  const opts={
    wind:['Последнее эхо','До города хватает на один раструб. Голоса пропавших долетят до всех островов, но рынок лишится сна. Или я спрячу звук под навесами. Соль придётся искать сестру самой.',
      ['fair','Объявить имена','Глашатаи протянули дорогу к причалу.'],['rest','Подарить тишину','Спящие отдали нам теневой путь от плёса к печи.']],
    names:['Как звать из города','Скоба может вернуть имена согласившихся на вывески или вручить их каждому в личном конверте. Согласие на ответ остаётся у владельца.',
      ['sign','Открыть вывески','Появилась улица с площади к ставням.'],['seal','Запечатать','Конверты ходят с площади прямо на галёрку.']],
    reply:['Без подписи','Лада сидит рядом. У неё в руках такой же конверт. Я могу впустить свой голос в город или просто побыть с ней.',
      ['send','Написать «Я здесь»','У каждого порога теперь есть часть тёплого письма.'],['keep','Сесть рядом','Лада оставила для меня стул у воды.']]
  }[key];
  const chosen=opts.slice(2).find(([v])=>v===s[key]);
  return panel(opts[0],chosen?words(chosen[2])+btn('close','Дальше'):words(opts[1])+
    note('Этот выбор останется на билете до повтора глав.')+row(...opts.slice(2).map(([v,t])=>b('choose '+v,t))));
}
const mapBtn=()=>btn('menu map','Карта');
const obj=k=>btn('open '+k,L.title(k));
const items=s=>row(...P.parts[s.zone].map(k=>s.read.includes(k)?
  btn('open '+k,L.title(k),'chosen','title="Прочесть ещё раз"'):obj(k)));
const route=(s,z)=>z===s.zone?gold(P.zones[z]+' · здесь'):
  P.exits(s).includes(z)?b('go '+z,'→ '+P.zones[z]):s.visited.includes(z)?b('map '+z,'↗ '+P.zones[z]):note(P.zones[z]+' · ещё не была');
function missing(s,k){
  return (P.needs[k]||[]).filter(v=>!s.read.includes(v)).map(v=>note(L.title(v)+' · '+P.zones[P.location(v)])).join('');
}
function object(h){
  const s=h.passage,k=s.panel,t=L.title(k);
  if(P.docs.includes(k))return panel(t,paper(k,true)+note('Скопировано в записи.')+row(btn('close','Закрыть'),help()));
  if(P.speakers.includes(k)){
    const a=L.talk(h);
    return panel(a[0],words(a[1+2*s.line])+row(...[1,2].filter(i=>i!==s.line).map(i=>b('talk '+i,a[2*i])),
      s.line?b('talk 0','С начала'):'',btn('close','До встречи')));
  }
  if(k==='horn'||k==='ledger'){
    const need=k==='horn'?'cross':'registry';
    return s.done[need]?decision(s,k==='horn'?'wind':'names'):
      panel(t,words(k==='horn'?'Внутри эхо заперлось на пять засовов.':'Книга прочно закрыта чужими корешками.')+obj(need));
  }
  if(k==='post'&&s.done.post)return decision(s,'reply');
  if(s.done[k])return panel(t,words(L.wins[k])+(k==='film'?L.tape.map(v=>p(v)).join(''):'')+row(btn('close','Дальше'),mapBtn()));
  if(s.ending&&!P.works[k])return panel(t,words('Этот рейс уже в альбоме. Можно вернуть стрелку к моменту отправления.')+row(b('rewind','К стрелке'),main('home','Домой')));
  const a=s.boards[k],long=['kite','cross','sort'].includes(k);
  const first=P.prerequisite(s,k);
  if(first)return panel(t,words(first==='survey'?'Сюда можно прилететь на ките. Но крыши подхватят только звук найденных колодцев.':'Кот привёл нас коротким путём. Сначала нужно подать свет с улицы в зал.')+
    note(P.titles[first]+' · '+P.zones[P.location(first)])+row(route(s,P.location(first)),mapBtn()));
  if(!P.ready(s,k))return panel(t,words(k==='post'?'Найди листок и вернись к письму, чтобы собрать слово из пяти букв.':
    'Собери недостающие улики. Коснись каждой находки, чтобы перенести её в записи.')+missing(s,k)+row(mapBtn(),help()));
  return panel(t,instruments[k](a,s,h)+(s.preview?'':row(P.works[k]?b('solve',k==='film'?'Прочесть плёнку':'Проверить','primary'):btn('close','Оставить'),
    b('undo','Назад на ход','',(long?a.length:s.undo[k].length)?'':'disabled'),b('reset','Сначала'),help())+
    UI.assistance(h)),k!=='point');
}
function ticket(h){
  if(!h.garden?.complete||h.scene==='beyond')return '';
  return row(main('beyond',h.passage?'На билет · '+P.zones[h.passage.zone]:'По парусу в Дюны эха'),
    h.passage?.ending?btn('menu coda','Альбом финалов'):'');
}
function signal(h,k){
  const s=h.passage;
  if(!h.garden?.complete)return '';
  if(h.scene==='city'&&['tram','gate','moth'].includes(k))return ticket(h);
  if(h.scene!=='room')return '';
  if(k==='ice'&&s?.done.survey)return gold('Между лучами тёплое стекло. Три крупинки отвечают засыпанным колодцам.');
  if(k==='book'&&s?.names)return gold(s.names==='sign'?'На полях появились чужие подписи. Среди них аккуратное «Лев».':'В тетради закрытый конверт. Внутри имя. На клапане след от чашки.');
  if(k!=='train')return '';
  if(s?.ending)return cap('Конец · '+L.endings[s.ending][0])+words(L.coda(h)[0])+p(L.coda(h)[1])+p(L.coda(h)[2])+
    row(main('menu coda','Что стало с остальными'),b('rewind','Снова к стрелке'))+ticket(h)+cap('Рейсы в памяти билета');
  return ticket(h);
}
const date=h=>h.passage?.ending&&h.passage.ending!=='stay'?'1 января · 00:00':'31 декабря · 23:59';
function notes(h){
  const s=h.passage;
  return words(L.aim(h))+row(mapBtn(),btn('menu side','Частные истории'))+
    (s.done.film?cap('Полная запись')+L.tape.map(t=>p(t)).join(''):'')+
    cap('Из моего билета')+note('Первый огонь · '+(h.keeper==='bell'?'звонок Девятого':'нить Шёлка')+'. Шесть лучей и седьмой в тени. В саду оклик и ответ создают дорогу.')+
    Instruments.notes(h.garden)+cap('Кальки и улики')+[...s.read].reverse().map(k=>paper(k,true)).join('')+
    (s.wind?note(decision(s,'wind').name+' · '+(s.wind==='fair'?'общий голос':'тишина на рынке')):'')+
    (s.names?note('Право ответа · '+(s.names==='sign'?'вывеска':'личный конверт')):'')+items(s);
}
function menu(h,key){
  const s=h.passage;
  if(!s)return null;
  if(key==='coda'&&s.ending)return panel(L.endings[s.ending][0],L.coda(h).map(t=>p(t)).join('')+
    cap('Мои финалы')+s.album.map(e=>'<details class="gloss"><summary>'+L.endings[e][0]+'</summary>'+
      L.endings[e].slice(1).map(v=>p(v)).join('')+'</details>').join('')+
    row(b('rewind','Снова к стрелке'),btn('menu again','Повторить от семени'),btn('close','К окну')));
  if(key==='again')return panel('Развернуть новый парус?',p('Сбросить Дюны, город и альбом финалов? Пристань, торг и сад останутся. Копию можно скачать в настройках.')+
    row(btn('back','Отмена'),main('again','Сыграть заново')));
  if(h.scene!=='beyond')return null;
  const z=s.zone,k=P.titles[s.panel]?s.panel:P.task(s);
  switch(key){
    case 'items':return panel(P.zones[z],p(L.cue(s))+items(s)+(Tracks.caveGate(h)?btn('open grotto','Спуск в пещеры','chosen'):'')+row(mapBtn(),btn('menu side','Частные истории'),btn('home','К поезду')));
    case 'map':return panel('Бумажный архипелаг',words(L.aim(h))+
      row(...['Оглядеться','По ступеням','К левому краю','К правому краю','Назад к входу',Atlas.extra(s)].filter(Boolean).map((v,i)=>btn('view '+Quest.views.beyond[i],v)))+
      [true,false].map(d=>cap(d?'Дюны эха':'Город фонарей')+row(...Object.keys(P.zones).filter(a=>P.desert(a)===d).map(a=>route(s,a)))).join('')+
      row(btn('menu side','Частные истории'),btn('garden','К саду'),btn('home','Комната'),s.ending?btn('menu coda','Альбом'):'',btn('menu again','Повторить от семени')));
    case 'side':return panel('Частные истории',['kite','case','cat','post'].map(t=>cap(L.title(t)+(Crystals.claimed(h,t)?'':' · +2 💎'))+
      note(t==='post'&&s.done.post&&!s.reply?'Открытка ждёт меня у воды.':s.done[t]?L.wins[t]:
        ({kite:'Кит на рынке не решается взлететь.',case:'В булочной только один свидетель сказал правду.',cat:'Лада потеряла кота вместе с памятью. Присмотреться к ставням.',post:'У пристани свечей кто-то ждёт письма.'})[t])+
      (z===P.location(t)?obj(t):route(s,P.location(t)))).join('')+mapBtn());
    case 'notes':return panel('Записи',btn('menu search','Найти в записях')+note(UI.purse(h))+notes(h));
    case 'hint':{
      const rules={
        survey:'Отмечай клетки по порядку звуков. Сверяй обе шкалы.',
        relay:'Развилка меняет пути. Петля задерживает оба выхода.',
        press:'Клеймо ставится в левый верхний угол рамки выбранной формы. Штифты должны остаться открытыми.',
        cross:'Фонарь несёт один или двое. Время определяется медленным участником.',
        lights:'Касание меняет число проводов. Сверяй концы и связность сети.',
        sight:'Высота меняется касанием. Числа снаружи показывают видимые башни.',
        registry:'Нажатие меняет имя или вещь. Сверь крючки с уликами в записях.',
        sort:'Переноси только верхний свиток в неполный ящик.',
        film:'Выбери сторону полоски и состыкуй её с предыдущей по метке.',
        seed:'Нажимай на гнёзда, чтобы менять настройки. Они сохраняются при выходе.',
        wire:'Счёт идёт от одного нуля. Сравни показания с рисками на стекле.',
        point:'Выбери направление и сделай пробный ход. До гудка можно отпустить рычаг.',
        cat:'Ручка переключает окно и соседей по сторонам.',
        post:s.done.post?(s.reply?'Ответ на письмо уже выбран.':'Реши, как ответить на письмо Лады.'):
          P.ready(s,'post')?'Сверься с листком в записях. Нажми пять букв по порядку.':'Найди листок в Переулке ставен и вернись к письму.',
        case:'Выбери подозреваемого и правдивого свидетеля. Сверь слова со счётчиком.',
        kite:'Выбирай направление. Кит летит до скалы или края.'
      };
      return panel('Цель и правила',words(rules[s.panel]||L.aim(h))+missing(s,k)+row(btn('back','Назад'),mapBtn()));
    }
  }
  return null;
}
function trail(h){
  return '<div class="cue trail"><div aria-live="polite" aria-atomic="true">'+
    '<span>'+L.aim(h)+'</span><span id="trail-aim" hidden>'+L.cue(h.passage)+'</span></div>'+
    btn('trail','След','','aria-controls="trail-aim" aria-expanded="false"')+'</div>';
}
function hud(h,problem){
  const s=h.passage,text=h.text||problem;
  const tools=btn('menu notes','✧ <span>Записи</span>','tool','aria-label="Записи"')+
    btn('menu hint','?','round','aria-label="Цель и правила"')+btn('menu settings','⚙','round','aria-label="Настройки"');
  return '<div class="hud'+(text?' textual':'')+'"><header><div class="brand">'+cap(L.heading(s.zone))+
    '<h1>'+P.zones[s.zone]+'</h1></div><nav>'+tools+'</nav></header>'+
    (text?'<section class="list">'+note(problem||'Текстовая сцена')+words(L.cue(s))+p(L.aim(h))+items(s)+'</section>':'')+
    '<footer>'+(text?'':trail(h))+'<nav class="dock" aria-label="Перемещение">'+main('menu items','Осмотреть')+
    (text&&Tracks.caveGate(h)?btn('wild enter','↓ В пещеры','chosen'):'')+
    P.exits(s).map(z=>b('go '+z,'↗ '+P.zones[z])).join('')+(Atlas.extra(s)?btn('view '+(h.view==='pass'?'approach':'pass'),h.view==='pass'?'Обратно':Atlas.extra(s)):'')+mapBtn()+'</nav></footer></div>';
}
function feedback(old,h,cmd){
  const s=h.passage,k=old.passage?.panel;
  if(cmd==='solve'){
    if(s.done[k])return L.wins[k];
    if(k==='film'&&!s.heard)return 'Часовщик ещё не рассказал свою часть.';
    return ({survey:'Две цифры у каждого звука. Проверь обе.',relay:'Время на площади и на мосту не совпадает с партитурой.',
      press:'Закрой все свободные клетки формы. Чёрные штифты оставь открытыми.',cross:'Переправь всех пятерых за 23 доли. На обратном пути фонарь тоже должен кто-то нести.',kite:'Нужны три звезды и остановка у флага.',
      case:'Сосчитай правдивые показания и проверь расстояние.',lights:'Проверь концы у каждого дома и общий ток.',
      sight:'Подсвеченные поля уже совпали. Проверь остальные направления.',registry:'Квитанции не сходятся. Проверь соседей и повторы.',
      sort:'Сравни свитки с подписями над ящиками. Перекладывать можно только верхний свиток в ящик со свободным местом.',film:'Проверь одинаковые метки на стыках. Если нужный знак справа, переверни полоску.',cat:'В окне осталась тень.',post:'Бумага всё ещё холодная.'})[k];
  }
  if(cmd==='move'&&k==='sight')return;
  if(cmd==='choose')return ({horn:s.wind==='rest'?'Открыт теневой путь к печи.':'Открыт путь глашатаев к причалу.',
    ledger:s.names==='sign'?'Новая улица связала площадь с переулком.':'С площади можно ехать на галёрку в конверте.',
    post:s.reply==='send'?'Ответ разлетелся по городу.':'Рядом с Ладой теперь стоит стул.'})[k];
  if(cmd==='move'&&JSON.stringify(old.passage.boards[k])===JSON.stringify(s.boards[k]))
    return ({press:'Форма задевает край, штифт или другой осколок.',cross:'Дыхания не хватит. Отмени ход и попробуй другую пару.',kite:'Дальше не пролететь. Попробуй другое направление.'})[k]||'Попробуй другой ход или отмени последний.';
}
const chime=(h,k)=>k==='commit'?[3,0,1,3]:k==='solve'||k==='choose'?[0,3]:P.desert(h.passage.zone)?[0,2,1]:[1,0];
globalThis.Folio={hud,paper,ticket,menu,object,feedback,signal,date,chime};
})();
