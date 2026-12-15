// Frozen chapter-one rules and dialogue. No dependency on its stage or scene coordinates.
(() => {
'use strict';
// The same transitions serve the illustrated stage, text mode and keyboard.
const VERSION = 1;
const zones = {
  pier:'Корневая пристань', cove:'Бухта шёпота', crown:'Город в кронах',
  glass:'Лунная оранжерея', bank:'Речной архив', delta:'Устье имён'
};
const locks = {
  shade:'Тени листьев', song:'Звонница', glass:'Стеклянные грядки',
  tags:'Имена и голоса', route:'Фарватер', choir:'Место для тишины'
};
const links = [
  ['pier','cove'], ['pier','crown','shade'], ['cove','crown','shade'],
  ['crown','bank'], ['crown','glass','song'], ['glass','bank','song'],
  ['bank','delta','tags'], ['bank','cove','choir']
];
const exits = (s,z=s.zone) => links.filter(([a,b])=>a===z||b===z)
  .map(([a,b,k])=>[a===z?b:a,k]);
const openRoad = (s,k) => !k || s.done[k] && (k!=='choir'||s.done.shade);
const neighbors = s => exits(s).filter(([,k])=>openRoad(s,k)).map(([z])=>z);
const names = ['Искра','Пух','Иней','Ливень'];
const voices = ['Свист','Шорох','Гул','Звон'];
const notes = ['Короткий','Долгий','Пауза'];
const marks = ['●','▬','○'];
const calls = [
  {from:'pier',name:'Капля',beats:[1,2,0]},
  {from:'bank',name:'Перо',beats:[1,0,0]},
  {from:'crown',name:'Звезда',beats:[1,1,0]}
];
// A shared boundary sounds just once. The middle plaque is seen in a mirror.
const spans = [[1,false],[0,true],[2,false]];
const phrases = spans.map(([i,mirror])=>mirror?[...calls[i].beats].reverse():calls[i].beats);
const melody = phrases.flatMap((p,i)=>i?p.slice(1):p);
const wax = [2*8+3, 5, 1*8+6]; // shape * 8 + eighth turns clockwise
const beds = [8,26,24,12,16,34,22,19,1];
const shoots = [9,23,35], roots = [4,3], dew = [18,15,28,2];
const lamps = [0,9,2];
const edges = [];
for(let i=0;i<12;i++){
  const y=Math.floor(i/4), x=i%4;
  if(x<3) edges.push([i,i+1,[1,3][(x+y)%2]]);
  if(y<2) edges.push([i,i+4,[0,2][(y+x)%2]]);
}
const channels = n => edges.filter(([a,b])=>n===a||n===b)
  .map(([a,b,v])=>[a===n?b:a,v]);
const branch = (path,voice) => channels(path.at(-1)).find(([,v])=>v===voice)?.[0];
function legalStep(path,to) {
  if(to===undefined || path.includes(to) || path.includes(11)) return false;
  const next=lamps.find(n=>!path.includes(n));
  return (!lamps.includes(to)||to===next) && (to!==11||next===undefined);
}
function trace(glass,beam) {
  let n=beam?30:6, dir=1;
  const seen=new Set(), path=[];
  while(n>=0 && n<36){
    const tag=n*4+dir;
    if(seen.has(tag))return {path,end:'петля'};
    seen.add(tag); path.push(n);
    if(shoots.includes(n))return {path,end:'ожог'};
    if(roots.includes(n))return {path,end:roots[beam]===n?'корень':'чужой корень'};
    const lens=glass[beds.indexOf(n)];
    // N,E,S,W. A slash reflects N to E, a backslash N to W.
    if(lens) dir^=lens===1?1:3;
    if((dir===1&&n%6===5)||(dir===3&&n%6===0))break;
    n += [-6,1,6,-1][dir];
  }
  return {path,end:'за краем'};
}
function experiment(glass) {
  const rays=[0,1].map(b=>trace(glass,b));
  const drops=dew.filter(n=>rays.some(r=>r.path.includes(n)));
  return {rays,drops,ok:drops.length===dew.length && rays.every(r=>r.end==='корень')};
}
function chorus(row) {
  return Array.from({length:7},(_,i)=>row.reduce((sum,n,j)=>sum+
    Number(i===n||i===(n+j+1)%7),0));
}
function fits(tags) {
  const [spark,fluff,frost,rain,whistle,rustle,hum,bell] =
    [...names,...voices].map((_,i)=>tags.indexOf(i));
  return !tags.includes(-1) && frost===rain+1 && Math.abs(fluff-spark)>1 &&
    spark===rustle-4 && Math.abs(hum-whistle)===2 && bell===5 && hum-4<frost;
}
const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const initialBoards=()=>({
  shade:[1,12,23], song:[], glass:[0,2,0,2,0,0,1,0,2], tags:Array(8).fill(-1),
  route:[8], choir:[0,0,0]
});
const all=(f)=>Object.fromEntries(Object.keys(locks).map(k=>[k,f(k)]));
function fresh({keeper,sound,motion,text}={}) {
  return {chapter:'garden',version:VERSION,keeper:keeper==='silk'?'silk':'bell',
    sound:sound===true, motion:motion==='reduced'?'reduced':'system', text:text===true,
    zone:'pier',visited:['pier'],panel:'',drawer:'',line:0,
    boards:initialBoards(), done:all(()=>false), undo:all(()=>[]), hints:all(()=>0),
    heard:0, evidence:0, tried:false, accepted:false, listened:false, echo:false, complete:false};
}
const copy=o=>JSON.parse(JSON.stringify(o));
const works={
  shade:s=>equal(s.boards.shade,wax),
  song:s=>s.heard===7 && equal(s.boards.song,melody),
  glass:s=>s.tried&&experiment(s.boards.glass).ok,
  tags:s=>s.evidence===7&&fits(s.boards.tags),
  route:s=>s.boards.route.at(-1)===11,
  choir:s=>chorus(s.boards.choir).every((n,i)=>n===Number(i!==3))
};
const task=s=>['shade','song','glass','tags','route'].find(k=>!s.done[k])||'';
const spotKeys={
  pier:['tram','voice','shade','iva','call'],
  cove:['snail','choir','shell'],
  crown:['song','call','silk'],
  glass:['glass','iva','pod'],
  bank:['reed','call','scars','tags'],
  delta:['route','end','tram']
};
const visible=(s,key)=>spotKeys[s.zone].includes(key)&&
  (key!=='tram'||s.zone!=='pier'||!s.done.tags)&&(key!=='end'||s.done.route)&&(key!=='call'||s.done.shade);
const ready=(s,k)=>k==='tags'?s.done.glass:k==='choir'?s.accepted:true;
const num=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
const unique=a=>new Set(a).size===a.length;
const array=(a,len,f)=>Array.isArray(a)&&a.length===len&&a.every(f);
function boardOK(k,b){
  if(!Array.isArray(b))return false;
  switch(k){
    case 'shade': return array(b,3,x=>num(x,23))&&unique(b.map(x=>x>>3));
    case 'song': return b.length<=7&&b.every(x=>num(x,2));
    case 'glass': return array(b,9,x=>num(x,2));
    case 'tags': return array(b,8,(x,i)=>x===-1||num(x,7)&&(x>>2)===(i>>2))&&unique(b.filter(x=>x!==-1));
    case 'choir': return array(b,3,x=>num(x,6));
    case 'route': return b.length<=12&&b[0]===8&&b.every((to,i)=>!i||
      (channels(b[i-1]).some(([n])=>n===to)&&legalStep(b.slice(0,i),to)));
  }
  return false;
}
const sameKeys=(a,b)=>!!a&&typeof a==='object'&&!Array.isArray(a)&&
  equal(Object.keys(a).sort(),Object.keys(b).sort());
function valid(s) {
  const base=fresh();
  if(!sameKeys(s,base)||s.chapter!=='garden'||s.version!==VERSION||
    !['bell','silk'].includes(s.keeper)||!['system','reduced'].includes(s.motion)||
    !Object.keys(base).every(k=>typeof base[k]===typeof s[k])||
    !num(s.heard,7)||!num(s.evidence,7)||!num(s.line,2)||
    !['','map','journal','settings'].includes(s.drawer))return false;
  for(const key of ['boards','undo','hints','done'])if(!sameKeys(s[key],locks))return false;
  for(const k of Object.keys(locks)){
    if(typeof s.done[k]!=='boolean'||!boardOK(k,s.boards[k])||
      !Array.isArray(s.undo[k])||s.undo[k].length>40||!s.undo[k].every(b=>boardOK(k,b))||
      !num(s.hints[k],2)||s.done[k]&&!works[k](s))return false;
  }
  const d=s.done;
  if((d.song||s.heard)&&!d.shade||(d.glass||s.tried)&&!d.song||
    (d.tags||s.evidence)&&!d.glass||d.route&&!d.tags||s.complete&&!d.route||
    d.choir&&!s.accepted)return false;
  const reachable=new Set(['pier']);
  for(const z of reachable) for(const [to,k] of exits(s,z))if(openRoad(s,k))reachable.add(to);
  return Array.isArray(s.visited)&&s.visited[0]==='pier'&&unique(s.visited)&&
    s.visited.every(z=>reachable.has(z))&&s.visited.includes(s.zone)&&
    (!s.panel||visible(s,s.panel))&&(!s.line||['iva','reed','snail','silk','tram','voice','pod','shell','end'].includes(s.panel));
}
const active=(s,k)=>s.panel===k&&ready(s,k)&&!s.done[k];
function change(prev,action,arg) {
  const s=copy(prev), k=s.panel, b=s.boards[k], n=Number(arg);
  function edit(next){
    if(!b||!active(s,k)||!boardOK(k,next)||equal(next,b))return;
    s.undo[k]=[...s.undo[k].slice(-39),b];s.boards[k]=next;
    if(k==='glass')s.tried=false;
  }
  function visit(to){
    s.zone=to;
    if(!s.visited.includes(to))s.visited.push(to);
    s.drawer=s.panel='';s.line=0;
  }
  switch(action){
    case 'go': if(!s.drawer&&!k&&neighbors(s).includes(arg))visit(arg);break;
    case 'jump': if(s.drawer==='map'&&s.visited.includes(arg))visit(arg);break;
    case 'drawer': if(['settings','journal','map'].includes(arg))s.drawer=arg;break;
    case 'back': if(s.drawer)s.drawer='';else {s.panel='';s.line=0;}break;
    case 'open':
      if(s.drawer||!visible(s,arg))break;
      s.panel=arg;s.line=0;
      if(arg==='call')s.heard|=1<<calls.findIndex(c=>c.from===s.zone);
      if(arg==='voice')s.listened=true;
      if(arg==='scars'&&s.done.glass)s.evidence|=4;
      break;
    case 'talk':
      if(num(n,2)&&['iva','reed','snail','silk','tram','voice','pod','shell','end'].includes(k)){
        s.line=n;
        if(n===1&&s.done.glass)s.evidence|=k==='iva'?1:k==='reed'?2:0;
        if(k==='voice'&&n===2||k==='pod'&&n===1)s.echo=true;
      }break;
    case 'accept': if(k==='snail'||k==='choir'){s.accepted=true;s.panel='choir';s.line=0;}break;
    case 'turn':
      if(k==='shade'&&num(n,2)){
        const move=(x,a)=>(x&~7)+((x+a+8)%8);
        edit(b.map((x,i)=>i===n?move(x,1):i===n+1?move(x,-1):x));
      }else if(k==='glass'&&num(n,8))edit(b.map((x,i)=>i===n?(x+1)%3:x));
      else if(k==='choir'&&num(n,2))edit(b.map((x,i)=>i===n?(x+1)%7:x));
      break;
    case 'swap':
      if(k==='shade'&&num(n,1)){
        const a=[...b];[a[n],a[n+1]]=[a[n+1],a[n]];edit(a);
      }break;
    case 'beat': if(k==='song'&&num(n,2))edit([...b,n]);break;
    case 'tag':
      if(k==='tags'&&/^[0-7]:([0-7]|-1)$/.test(arg)){
        const [i,v]=arg.split(':').map(Number);
        edit(b.map((x,j)=>j===i?v:v!==-1&&v===x?b[i]:x));
      }break;
    case 'sail':
      if(k==='route'&&num(n,3)){
        const to=branch(b,s.boards.tags[4+s.boards.tags.indexOf(n)]-4);
        if(legalStep(b,to))edit([...b,to]);
      }break;
    case 'undo':
      if(b&&active(s,k)&&s.undo[k].length){
        s.boards[k]=s.undo[k].pop();if(k==='glass')s.tried=false;
      }break;
    case 'reset': if(b)edit(initialBoards()[k]);break;
    case 'test': if(k==='glass'&&active(s,k))s.tried=true;break;
    case 'solve':
      if(b&&active(s,k)&&works[k](s)){
        s.done[k]=true;s.undo[k]=[];s.panel='';
      }break;
    case 'finish':
      if(k==='end'&&s.done.route){s.complete=true;s.panel='';s.line=0;}break;
    case 'sound':case 'text': s[action]=!s[action];break;
    case 'motion': s.motion=s.motion==='system'?'reduced':'system';break;
  }
  return s;
}
function outcome(s) {
  return s.complete?{chapter:'garden',version:VERSION,keeper:s.keeper,
    souvenir:'listening-seed',ferry:s.done.choir,ticket:'paper-isles',snapshot:copy(s)}:null;
}

const spotNames={
  tram:'Девятый',voice:'Чашка чая',shade:'Лунное стекло',iva:'Ива',snail:'Уля',
  choir:'Хор',shell:'Колокол',song:'Звонница',silk:'Шёлк',glass:'Грядки',pod:'Кокон',
  reed:'Скрип',scars:'Стволы',tags:'Бирки',route:'Штурвал',end:'Бумажный парус'
};
const callHere=s=>calls.findIndex(c=>c.from===s.zone);
const title=(s,key)=>key==='call'?calls[callHere(s)].name:spotNames[key];
const records=[
  ['Ива','Ливень растёт прямо перед Инеем. Пух и Искра не соседи.'],
  ['Скрип','Искре принадлежит шорох. Гул слышно раньше, чем встретишь Иней.'],
  ['Следы','На втором стволе след колокольчика, это звон. Между гулом и свистом ровно один ствол.']
];
const tape='«Сорви все бирки», — скажут часы моим голосом. Дай мне договорить.';
const response={
  shade:'Три тени легли в золото. Из воды встаёт мост. По берегам вспыхнули певчие цветы.',
  song:'Подо мной от звонка к звонку загораются доски. Тропа тянется к оранжерее.',
  glass:'По жилам листьев бежит луна. У реки трескается кора. Ива снимает с ушей два лепестка.',
  tags:'Четыре голоса сплели течение в рельсы. Из последнего ствола прорастает слово «Устье».',
  route:'Последний узел развязан. На краю воды расправляется парус из письма.',
  choir:'На четвёртом взмахе всё смолкло. Уля выдыхает. На её лодке раскрываются кувшинки.'
};
const echo=i=>calls[i].name+' · '+calls[i].beats.map(v=>marks[v]+' '+notes[v].toLowerCase()).join(' · ');
function aim(s){
  if(task(s)==='song'){
    const left=calls.filter((_,i)=>!(s.heard>>i&1));
    return left.length?'Коснись цветка, чтобы записать отклик. Ищи огоньки — '+left.map(c=>c.name+' ('+zones[c.from]+')').join(', ')+'.':
      'Все три отклика в записях. В Городе в кронах открой Звонницу, собери семь долей и нажми «Позвонить».';
  }
  return ({
    shade:'На Корневой пристани поверни три тени и поменяй диски местами, чтобы тени совпали с оттисками. Проверь кнопкой «Поднять луну».',
    glass:'В Лунной оранжерее на грядках освети четыре капли и доведи оба луча до своих корней. Проверь путь кнопкой «Проба росой».',
    tags:'Узнай у Ивы и Скрипа про деревья, осмотри стволы у архива. Подбери имя и голос для каждого ствола.',
    route:'В Устье выбери «Штурвал». Пройди три узла от большего числа огней к меньшему, затем веди Девятого к парусу.',
    '':s.complete?'Семя у тебя. В Устье разверни карту дюн на бумажном парусе.':'В Устье открой бумажный парус и возьми семя сада.'
  })[task(s)];
}
function sceneLine(s){
  const d=s.done;
  return {
    pier:d.tags?'По рельсам бегут крохотные листочки. Девятый уже в Устье.':
      d.shade?'В воде плывёт моя тень. Над ней цветёт Капля. По мосту уже можно идти.':
      s.listened?'На билете мой почерк. «На следующей станции не верь моему голосу».':
      'На билете всё ещё 23:59. Из остывшего чая доносится мой голос. «Сорви все бирки».',
    cove:d.choir?(d.shade?'Уля машет рожками. Отсюда теперь один взмах весла до архива.':'Паром готов. Осталось поднять мост на пристани, чтобы под ним проплыть.'):
      'Под панцирем что-то тикает. Улитка прижимает рожки к губам.',
    crown:d.song?'Звонница поёт даже под моими шагами. За последним огнём сияет стеклянный купол.':
      'Домики гудят, как раковины. На полпути к куполу кончаются доски.',
    glass:d.glass?'В корнях горят две луны. Ива напевает четыре имени.':
      'На стекле иней. Капля катится по нему вверх, прыгает вбок и застывает над побегом.',
    bank:d.tags?'Скрип зачеркивает «утеряны» и осторожно выводит «откликнулись».':
      d.glass?'Свет добрался до стволов. Из трещин сыплются медные опилки.':
      'Книги здесь растут корешками вверх. Внизу четыре голых ствола и ни одной подписи.',
    delta:s.complete?'В кармане щекотно. Семя учится повторять стук колёс.':
      d.route?'Строки плывут по бумажному парусу. Почерк меняется на мой.':
      'Колёса Девятого касаются воды. Над рекой три узла. На билете дрожит знакомый ритм.'
  }[s.zone];
}
function describe(s) {
  const d=s.done;
  return {
    pier:'Слева '+(d.tags?'пустые рельсы':'медный трамвай')+', справа садовница Ива над круглым стеклом. На камне чашка чая. '+(d.shade?'Под луной мост и певчий цветок.':'Ветви над водой разомкнуты.'),
    cove:'В красной заводи покачивается паром. За штурвалом улитка. Справа колокол и хор из семи раковин. '+(d.choir?'На носу цветы, колокол молчит.':'Колокол звенит через каждые семь взмахов.'),
    crown:'Среди верхушек деревьев город на сваях. Слева Шёлк, справа цветок Звезда. Впереди три колокола и '+(d.song?'светящийся мост.':'тёмный настил.'),
    glass:'В стеклянном куполе между Ивой и коконом парят хрустальные грядки. '+(d.glass?'Внутри распустились бирюзовые лилии.':'Внутри свёрнутые листья.'),
    bank:'Архивариус Скрип у дерева с книжными полками. Река течёт слева направо мимо четырёх стволов. '+(d.tags?'На коре светятся имена.':d.glass?'Кора светится. Под ней медные следы.':'Кора тёмная.')+(d.choir?' У причала паром Ули.':''),
    delta:'Я стою у штурвала. На воде светятся узлы пути. '+(d.route?'В арке плывёт бумажный корабль.':'Арку стягивают нити.')+(d.choir?' Уля плывёт рядом.':'')
  }[s.zone];
}
// Each conversation is a hub with two replayable branches. Closing is always safe.
function dialogue(s){
  const d=s.done;
  switch(s.panel){
    case 'tram':return ['Девятый · дальняя линия',
      s.zone==='delta'?'«На пристани я оставил расписание. Первый раз в жизни понятия не имею, опоздал ли я. Удивительно приятно».':
      '«Слышишь? Это уже не я. На Медной пристани я звонил сам. А второй голос влез между гудками. С тех пор боюсь икнуть. Двери-то на обе стороны».',
      'Чей здесь чай?', '«Часовщика. Он опять не сел. Сунул мне в фару стакан и попросил подождать минутку. До Нового года как раз минута. Я на всякий случай уехал».',
      'А второе место?',d.choir?'«Уля уже продала на него три билета для тишины. Та утверждает, что помещается и стоя».':
        '«Свободно. Раньше я клал туда чемодан. Вдруг он придёт, а я скажу, что мест нет? Вот я и сижу теперь на чемодане. Всеми восемью колёсами».'];
    case 'voice':return ['Чай · голос со дна',
      '«Сорви все бирки». По чаю пробегают три круга, два, один. Щёлк. «Сорви все бирки». «Сорви…» Конец фразы каждый раз тонет в одном и том же щелчке.',
      'Перевернуть билет','«На следующей станции не верь моему голосу». Чернила высохли, а последняя буква ещё вдавливается в бумагу.',
      'Накрыть чашку ладонью','Из-под ладони еле слышно «…скажут ча…». Кто-то обрезает фразу. На ободке отпечаток часового колеса.'];
    case 'iva':return ['Ива · садовница',
      d.tags?'«Пух опять чихнул на Искру. Я сажала их подальше друг от друга. Забыла про ветер».':
      d.glass?'«Наконец-то корни заговорили! Четыре дерева, четыре имени и четыре голоса. Скрип помнит голоса. Я помню, кто на кого жаловался».':
      '«Сорвать бирки? Я однажды перепутала два имени. Мужа три дня поливали по утрам. Он, между прочим, доволен. Так что сначала сверь тени с золотом».',
      d.glass?'Кто где рос?':'Почему молчат деревья?',
      d.glass?'«По течению Ливень рос прямо перед Инеем. Ливень лил, Иней тут же замерзал. А Пух и Искра? Соседями я бы их не посадила. У меня один сад».':
      '«Как только гаснут корни в оранжерее, кора затягивает следы. Я помню ссору, а кто с кем — хоть компостом корми».',
      'Кому нужна моя тень?','«Тени здесь помнят, как звали листья до того, как их срезали. Мы их обводим по ночам. Днём я бы тоже обводила, но который год жду рассвета».'];
    case 'reed':return ['Скрип · папирус, старший архивариус',
      d.tags?'«Первый за три года читатель, который вернул все четыре тома! Можно, я вас засушу? В смысле, для доски почёта».':
      '«Разрешение на шорох есть? Прекрасно. Для выдачи разрешения на шорох мне придётся перелистнуть бланк. Прикройте меня».',
      d.glass?'Что помнишь о голосах?':'Мне нужны голоса',
      d.glass?'«Искра шуршала, как моя самая запретная страница. И если идти по течению, гул слышно раньше, чем дойдёшь до Инея. Я проверял ушами. Вот этими полями».':
      '«Сухие чернила молчат. Зажги оба корня в оранжерее. А пока можешь послушать Перо. Оно у меня вместо дверного звонка».',
      'Что было до архива?','«Река. Никто не знал, как перебраться. Потом кто-то окликнул друга на том берегу. Под ногой появился первый камень. Вот и вся наша первая запись».'];
    case 'snail':return ['Уля · капитан парома',
      d.choir?'«Тишь внесли в список музыкантов! С окладом в три листа. Я первый раз получаю жалованье за то, что мой сын спит».':
      '«У сына сегодня прослушивание. Его зовут Тишь. Лучший исполнитель пауз в бухте. Только хор всё время вступает на его месте».',
      'Как услышать паузу?', '«Дирижёр машет семь раз. Тишь выходит на четвёртый. Пусть в остальные шесть каждый раз звучит один голос. Если получится, повезу вас с ветерком. С попутным. Встречный я обгоняю».',
      'Почему не уплыть?', '«Без разрешения хора я пассажиров не беру. По документам мой паром — бас. Стоит мне отчалить, и у них уплывает целая партия».'];
    case 'silk':return ['Шёлк · на проводе',
      d.route?'«Ты позвала. Он ответил. Нить больше не нужна».':'«Три. Два. Один. Щёлк. Каждый раз откусывает хвост».',
      'Ты спрятал голос?', '«Хвост. Не голос». Шёлк разворачивает крыло. На изнанке десятки крошечных узелков. «До купола. Дальше не хватило нитки».',
      'Зачем тебе наши слова?', '«Берегу. А пока берегу, их никто не слышит». Он выдёргивает нитку из собственного крыла. «Подержи. Я могу передумать».'];
    case 'pod':return ['Кокон · пропущенная дорожка',
      'В стекле застряли три звуковые волны. Три витка, два, один. Там, где часы захлопывают минуту, Шёлк подхватил конец фразы.',
      'Свести обе половины','Я слышу себя целиком. '+tape+' Часы успевали передать только первые три слова.',
      'Поднести к свету','На тонкой плёнке вдоль шва отпечатан ободок стакана. Часы крутили одну и ту же запись, пока чай не остыл.'];
    case 'shell':return ['Судовой колокол',
      d.choir?'Колокол качается, но в четвёртой доле помещается целая бухта. Кажется, я слышу, как Тишь перевернулся на другой бок.':
      'За семь взмахов на латуни вспыхивают семь точек. Вместо четвёртой — крошечный след от подушки.',
      'Заглянуть внутрь','«БАС. Не трогать до отплытия». Ниже мелко нацарапано «Особенно тебе, Уля».',
      'Послушать воду',d.choir?'В воде до сих пор звучит конец фразы. '+tape:'Эхо спотыкается о четвёртый удар. Кто-то пытается вставить слово.'];
    case 'end':return ['У окна · первая память сада',
      'Первый росток на берегу зовёт второго. Тот отзывается, и между ними вырастает дорога. Я слышу целую фразу, которую часы обрывали после трёх слов. '+tape,
      'Развернуть парус','Это письмо часовщика. «Девятый, я всё ждал, что ты позовёшь меня с собой. А ты ведь звонил. Я сам каждый раз переводил стрелки раньше, чем ты успевал спросить».',
      'Положить семя в карман',d.choir?'Между двумя гудками Уля держит для нас паузу. В ней издалека доносится «Да». Девятый отпирает вторую дверь. На парусе проступает карта Бумажного архипелага.':
      '«Поедешь?» Девятый оставляет дверь открытой и ждёт ответа. Семя повторяет его вопрос. На парусе проступает карта Бумажного архипелага.'];
  }
}
globalThis.Garden={fresh,change,valid,outcome,neighbors,visible,exits,openRoad,zones,locks,spotKeys,
  title,echo,aim,sceneLine,describe,dialogue,records,response,calls,callHere,beats:marks,notes,
  names,voices,task,chorus,channels,edges,wax,experiment,beds,roots,dew,shoots,lamps,ready};
})();
