// Flat controls are the in-game instruments. All locations are rendered by WebGL.
(() => {
  'use strict';
  const G=Garden;
  const {p,note,cap,words,row,iter,btn,panel}=UI;
  const b=(cmd,body,cls='',attrs='')=>btn('g '+cmd,body,cls,attrs);
  const gold=text=>p(text,'gold');
  const label=text=>'aria-label="'+text+'"';
  const seq=values=>values.map(i=>G.notes[i]).join(' · ');
  const beat=values=>'<div class="beats" role="img" aria-label="'+seq(values)+'">'+values.map(i=>G.beats[i]).join('　')+'</div>';
  const addr=n=>'АБВГДЕ'[n%6]+(1+Math.floor(n/6));
  const code=v=>[v>>1,v&1];
  const sig=v=>code(v).map(i=>G.beats[i]).join(' ');
  const evidence=s=>G.records.map(([name,f],i)=>p(name+' · '+((s.evidence>>i)&1?f:
    ['Расспросить о деревьях.','Узнать голоса.','Осмотреть кору у архива.'][i]))).join('');
  function notes(s){
    return (s.listened?p('Мой голос из чашки обрывается на щелчке. Три круга, два, один.'):'')+
      (s.echo?p('Часы отрезали конец записи.'):'')+
      (s.done.shade?cap('Певчие цветы')+G.calls.map((c,i)=>s.heard>>i&1?
        row(btn('play '+i,c.name+' ▷'),beat(c.beats))+note(seq(c.beats)):
        note(c.name+' · '+G.zones[c.from]+' · ещё не слышала')).join(''):'')+
      (s.done.glass?cap('Вниз по реке')+evidence(s):'')+
      (s.done.tags?iter(4,i=>{
        const v=s.boards.tags[i+4]-4;
        return p((i+1)+' · '+G.names[s.boards.tags[i]]+' — '+G.voices[v]+' '+sig(v));
      }):'')+
      (s.accepted?note(s.done.choir?'Уля получила право возить пассажиров. В хоре теперь платят за тишину.':
        'В бухте Тише нужно место на четвёртом взмахе.'):'')+
      (s.complete?gold('В кармане семя сада. Следующая остановка — Бумажный архипелаг.'):'');
  }
  function map(s){
    return words(G.aim(s))+cap('Дороги и знакомые места')+row(...Object.entries(G.zones).map(([z,name])=>{
      if(z===s.zone)return p(name+' · я здесь','gold');
      if(s.visited.includes(z))return b('map '+z,name+' ↗');
      if(G.neighbors(s).includes(z))return b('go '+z,name+' →');
      const from=G.exits(s,z).filter(([a,k])=>s.visited.includes(a)&&G.openRoad(s,k)).map(([a])=>G.zones[a]);
      return note(name+' · '+(from.length?'вход через '+from.join(', '):'путь спит'));
    }))+row(btn('leave','К билету на пристани'));
  }
  function hint(s){
    const rules={
      shade:'Стрелки показывают направление, подписи — положение листьев. Диски можно менять местами.',
      song:'Стрелки задают направление чтения. Крайние доли соседних откликов звучат вместе.',
      tags:'Выбирай имя и голос для каждого ствола. Занятые бирки меняются местами.',
      glass:'Касание меняет наклон стекла. Проба росой показывает путь лучей.',
      route:'Имя выбирает протоку по голосу. По пройденному камню нельзя идти снова.',
      choir:'Каждое нажатие сдвигает партию по кругу. Нижняя строка считает голоса.'
    };
    return words(rules[s.panel]||G.aim(s))+row(btn('back','Назад'),btn('menu map','Карта'));
  }
  function talk(s){
    const k=s.panel;
    if(k==='scars')return panel('Четыре ствола',gold('Ⅰ　　 Ⅱ　　 Ⅲ　　 Ⅳ　→')+
      p(s.done.glass?G.records[2][1]+' Считаю по течению слева направо.':'Зарубки холодные, следы под ними затянуло корой. Нужен свет из оранжереи.'));
    if(k==='call'){
      const i=G.callHere(s),c=G.calls[i];
      return panel(c.name,beat(c.beats)+p(seq(c.beats))+note('Я зарисовала этот отклик в тетради.')+btn('play '+i,'Повторить отклик'));
    }
    const a=G.dialogue(s);
    return panel(a[0],words(a[1+2*s.line])+(k==='voice'?gold('●●●　 ●●　 ●'):'')+
      row(...[1,2].filter(i=>i!==s.line).map(i=>b('talk '+i,a[i*2])),
        s.line?b('talk 0','С начала'):'',
        k==='snail'&&!s.done.choir?b('accept',s.accepted?'К хору':'Помочь Уле','primary'):'',
        k==='end'&&!s.complete?b('finish','Взять семя и завершить главу','primary'):'',
        s.complete&&k==='end'?btn('beyond','Развернуть карту дюн','primary'):'',
        k==='tram'||s.complete?btn('leave','К билету на пристани'):''));
  }
  const orientation=['↑','↗','→','↘','↓','↙','←','↖'];
  const facing=['вверх','вверх вправо','вправо','вниз вправо','вниз','вниз влево','влево','вверх влево'];
  const leaf=k=>['слева','с двух сторон','справа'][k>>3];
  function shade(a,s,peek){
    function leafIcon(k){
      return '<div class="leaf"><strong>'+orientation[k%8]+'</strong>'+leaf(k)+'</div>';
    }
    return p('Совмести тени с золотыми оттисками. Сравни, где боковые листья и куда смотрит остриё. Поворот на ⅛ сдвигает соседа справа в обратную сторону.')+
      '<div class="thirds">'+a.map((k,i)=>b('turn '+i,'<div class="gold">'+leafIcon(G.wax[i])+'</div>'+
        (peek?'':leafIcon(k))+'↻ '+(i+1),'disk',label('Диск '+(i+1)+'. Оттиск '+leaf(G.wax[i])+', '+facing[G.wax[i]%8]+'. Тень '+leaf(k)+', '+facing[k%8]+'. Повернуть'))).join('')+'</div>'+
      row(b('swap 0','1 ⇄ 2'),btn('peek',peek?'Вернуть тени':'Только золото'),b('swap 1','2 ⇄ 3'));
  }
  function song(a,s){
    return gold('Перо →　 Капля ←　 Звезда →')+
      p('Читай подвески слева направо. Стрелка ведёт по трём долям цветка. Соседние мелодии делят крайний удар.')+
      note('Собрано откликов '+G.calls.filter((_,i)=>s.heard>>i&1).length+' из 3. Всего семь долей.')+
      beat(a)+row(...G.notes.map((v,i)=>b('beat '+i,G.beats[i]+' '+v,'',a.length>=7?'disabled':'')))+
      row(btn('listen','Прослушать'),btn('menu notes','Сверить отклики'));
  }
  function glass(a,s){
    const trial=G.experiment(a);
    const marks=['│','╱','╲'], names=['прямо','наклон вправо','наклон влево'];
    const cell=n=>{
      const idx=G.beds.indexOf(n),tag=addr(n),lens=idx>=0;
      const symbol=lens?marks[a[idx]]:G.shoots.includes(n)?'♠':G.dew.includes(n)?'◊':n===6?'☾→':n===30?'☀→':n===4?'☾':n===3?'☀':'·';
      const cls='glasscell'+(G.shoots.includes(n)?' danger':'')+
        (s.tried&&trial.rays[0].path.includes(n)?' moon':'')+(s.tried&&trial.rays[1].path.includes(n)?' sun':'');
      return lens?b('turn '+idx,symbol,cls,label(tag+', стекло '+names[a[idx]])):'<span class="'+cls+'">'+symbol+'</span>';
    };
    return p('Направь лучи к своим корням наверху. Освети все четыре капли ◊ и обойди побеги ♠.')+
      '<div class="scroll"><div class="glassboard">'+iter(36,cell)+'</div></div>'+
      note('│ пропускает прямо. По ходу вправо ╱ поворачивает вверх, ╲ вниз. Лучи могут пересекаться.')+
      p('Луна из А2 к Д1, Солнце из А6 к Г1. Капли на '+G.dew.map(addr).join(', ')+'. Побеги на '+G.shoots.map(addr).join(', ')+'. Столбцы А–Е, строки сверху вниз.',s.text?'note':'sr')+
      (s.tried?trial.rays.map((r,i)=>note((i?'Солнце':'Луна')+' · '+r.end+(s.text?' · '+r.path.map(addr).join(' → '):''))).join('')+gold('Капли в свете '+trial.drops.length+' из 4'):'')+
      b('test','Проба росой');
  }
  function tags(a,s){
    return p('Дай каждому дереву имя и голос. Течение от первого к четвёртому. Занятые бирки меняются местами.')+
      iter(4,i=>'<div class="tag"><b>'+(i+1)+'</b>'+[0,4].map(j=>
        '<select data-tag="'+(i+j)+'" aria-label="Ствол '+(i+1)+', '+(j?'голос':'имя')+'"><option value="-1">'+(j?'Голос':'Имя')+'</option>'+
        (j?G.voices:G.names).map((word,l)=>'<option value="'+(j+l)+'"'+(a[i+j]===j+l?' selected':'')+'>'+word+'</option>').join('')+'</select>').join('')+'</div>')+evidence(s);
  }
  function choir(a){
    const total=G.chorus(a);
    return p('Сдвигай партии по кругу. На четвёртый взмах для Тиши нужна тишина. На остальных пусть звучит ровно один голос.')+
      '<div class="choir"><span>1</span><span>2</span><span>3</span><b>4</b><span>5</span><span>6</span><span>7</span><span></span>'+
      a.map((n,j)=>iter(7,i=>'<span>'+(i===n||i===(n+j+1)%7?'●':'·')+'</span>')+
        b('turn '+j,'↻','',label('Сдвинуть партию '+(j+1)+', удары '+(n+1)+' и '+((n+j+1)%7+1)))).join('')+
      total.map(n=>'<b>'+n+'</b>').join('')+'</div>'+btn('listen','Дать взмах');
  }
  function route(a,s){
    const here=a.at(-1),at=n=>G.lamps.includes(n)?'✧'.repeat(3-G.lamps.indexOf(n)):n===11?'Выход':n+1;
    const edge=(u,v)=>G.edges.find(([i,j])=>i===u&&j===v);
    return p('Называй деревья, чтобы идти по протокам с их голосом. Звуки на воде всегда читаются слева направо. Камень за спиной тонет.')+
      note('Узлы по огням　3 → 2 → 1. Затем к выходу.')+
      '<div class="scroll"><div class="river">'+iter(35,k=>{
        const x=k%7,y=Math.floor(k/7),n=Math.floor(x/2)+Math.floor(y/2)*4;
        if(y%2&&x%2)return '<i></i>';
        if(y%2||x%2)return '<small>'+sig(edge(n,n+(x%2?1:4))[2])+'</small>';
        return '<span class="'+(n===here?'lit':a.includes(n)?'spent':'')+'">'+at(n)+'</span>';
      })+'</div></div>'+note('Путь　'+a.map(at).join(' → '))+
      note('Отсюда　'+G.channels(here).map(([n,v])=>at(n)+' · '+seq(code(v))).join(' / '))+
      (s.text?'<details><summary>Все протоки</summary>'+note(G.edges.map(([i,j,k])=>at(i)+' ↔ '+at(j)+' · '+seq(code(k))).join('. '))+'</details>':'')+
      '<div class="pairs">'+G.names.map((name,i)=>{
        const v=a&&s.boards.tags[s.boards.tags.indexOf(i)+4]-4;
        return b('sail '+i,name+'<small>'+G.voices[v]+' '+sig(v)+'</small>');
      }).join('')+'</div>';
  }
  function instrument(s,peek,host){
    const k=s.panel;
    if(!G.locks[k])return talk(s);
    if(s.done[k])return panel(G.locks[k],words(G.response[k])+btn('close','К саду'));
    if(!G.ready(s,k))return panel(G.locks[k],k==='choir'?words('«Сынок исполняет тишину. Ему бы хоть раз выступить одному».')+b('accept','Помочь Уле'):p('Кора ещё спит. Загляни в оранжерею.'));
    const a=s.boards[k],check=k==='glass'?s.tried&&G.experiment(a).ok:k!=='route'||a.at(-1)===11;
    const what={shade:'Поднять луну',song:'Позвонить',choir:'Начать прослушивание',tags:'Позвать рощу',route:'Открыть устье',glass:'Впустить свет'};
    return panel(G.locks[k],({shade,song,glass,route,choir,tags})[k](a,s,peek)+
      row(check?b('solve',what[k],'primary'):'',b('undo','Отменить','',s.undo[k].length?'':'disabled'),b('reset','Сначала'),btn('menu notes','Записи'))+
      (host?UI.assistance(host):''),true);
  }
  globalThis.Instruments={notes,hint,map,instrument};
})();
