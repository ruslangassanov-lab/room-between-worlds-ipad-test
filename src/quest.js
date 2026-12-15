// The same rules drive touch, keyboard and text play. No timers in the puzzle state.
(() => {
  'use strict';
  const version = 9;
  const legacy = ['between-worlds-quay-test.save.a', 'between-worlds-quay-test.save.b'];
  const slots = ['between-worlds-quay-test.3d.a','between-worlds-quay-test.3d.b'];
  const signal = [3, 2, 1];
  // Bits go clockwise from north. A rail has exactly two ends.
  const railStart = [3, 12, 9, 10, 10, 10, 6, 12, 9];
  const directions = [1, 2, 4, 8];
  const sections = ['ice','floor','book','clock','castle','train','radio','door'];
  const places = ['tram', 'tower', 'moth','gate','courier','ferryman','tea'];
  const market = ['customs', 'post', 'platform'];
  const extras = () => ({ manifest: false, parcels: [], sent: false });
  // A short call, two voices at once, then a long call. The middle row
  // is a chord, so its two passengers can trade seats.
  const dispatchOrder = ['pie','scarf','letter','tea'];
  const correctLoad = parcels => parcels.length === 4 &&
    parcels[0] === dispatchOrder[0] && parcels[3] === dispatchOrder[3];
  const extension = () => ({ice:false, floor:false, boarding:[0,0,0,0], routed:false, garden:null, view:'entrance'});
  const boardingOK = a => a.join('')==='1322';
  const additions=()=>({camera:null,puzzles:{},skin:'amber'});
  const views = {beyond:['approach','rise','left','right','turnback','pass','closeup'],
    room:['entrance','center','reverse','desk','tape','shelf','flake','signal','overview','toys','nose','exit','stars'],
    city:['quay','bridge','tram','tower','moth','station','postman','moor','kiosk'],market:['market','stall','platform'],garden:['garden','root','west','east']};
  const initial = () => ({
    trails: Tracks.empty(),
    frostMail:false,
    crystals: Crystals.empty(),
    scene: 'room', line: 2, focus: '', hour: 3, book: false, lights: 0,
    wheels: [0, 0, 0], tuned: false, rails: [...railStart], read: false,
    memory: 0, keeper: '', sound: true, motion: 'system', text: false, ...extras(), ...extension(), ...additions(), passage:null,
  });
  const targets = s => s.scene === 'market' ? market : s.scene === 'city' ? places :
    s.scene==='garden'||s.scene==='beyond' ? [] : sections;
  const answer = wheels => signal.every((n, i) => n === wheels[i]);
  const ready = s => s.routed && s.hour === 0 && s.book && s.lights === 7;
  function trace(rails) {
    const path = [];
    let index = 0;
    let input = 8;
    while (index >= 0 && index < 9 && (rails[index] & input) && !path.includes(index)) {
      path.push(index);
      const output = rails[index] ^ input;
      if (output === 2 && index % 3 === 2) {
        return { path, solved: index === 8 && path.length === 9 };
      }
      if (output === 8 && index % 3 === 0) break;
      const d = directions.indexOf(output);
      input = directions[(d + 2) % 4];
      index += [-3, 1, 3, -1][d];
    }
    return { path, solved: false };
  }
  function task(s) {
    if (s.scene === 'beyond') return Passage.task(s.passage);
    if (s.scene === 'garden') return Garden.task(s.garden);
    if (s.scene === 'market') return s.sent ? 'platform' : s.manifest ? 'customs' : 'post';
    if (s.scene === 'room' && s.keeper) return s.sent ? 'home' : 'radio';
    if (s.keeper) return 'end';
    if (s.scene === 'city') {
      if (!trace(s.rails).solved) return 'tram';
      return s.read ? 'moth' : 'tower';
    }
    if (s.tuned) return 'dive';
    if (!s.ice) return 'ice';
    if (!s.floor) return 'floor';
    if (!s.book) return 'book';
    if (!s.routed) return 'boarding';
    if (s.hour) return 'clock';
    return s.lights !== 7 ? 'castle' : 'train';
  }
  function change(s, action, arg) {
    const n = Number(arg);
    function patch(data){
      const next={...s,...data};
      if('view' in data&&(action!=='chapter'||data.garden.zone!==s.garden.zone))next.camera=null;
      if(s.scene==='beyond'&&next.scene!=='beyond'&&next.passage?.panel)
        next.passage=Passage.change(next.passage,'back',null,s.keeper);
      return Tracks.transition(s,next,action);
    }
    const city = s.scene === 'city';
    const room = s.scene === 'room';
    const snow = s.scene === 'market';
    const connected = city && trace(s.rails).solved;
    if(s.scene==='garden'&&action==='chapter'){
      if(!Array.isArray(arg)||arg[0]==='hint')return s;
      const g=Garden.change(s.garden,...arg);
      if(!Garden.valid(g))return s;
      return Crystals.award(s,patch({garden:g,view:g.zone===s.garden.zone?s.view:'garden'}),'choir');
    }
    switch (action) {
      case 'wild':return typeof arg==='string'?Crystals.award(s,Tracks.change(s,arg),Tracks.routeID(s)):s;
      case 'beyond':
        if(s.garden?.complete&&(room||city||snow||s.scene==='garden')){
          const passage=s.passage||Passage.fresh();
          return patch({scene:'beyond',passage,view:'approach',line:2,focus:'',
            garden:{...s.garden,panel:'',drawer:'',line:0}});
        }
        break;
      case 'again':
        if(s.passage&&s.garden?.complete)return patch({scene:'beyond',passage:Passage.fresh(),view:'approach',line:2,focus:''});
        break;
      case 'late':{
        if(!Array.isArray(arg)||arg[0]==='hint'||s.scene!=='beyond'&&!(arg[0]==='rewind'&&s.passage?.ending))break;
        const passage=Passage.change(s.passage,arg[0],arg[1],s.keeper);
        if(passage.ending&&!s.passage.ending)return patch({passage,scene:'room',view:'toys',focus:'train',line:2});
        // Collect a document where the player stands, without a round trip to the entrance.
        if(passage.read.length>s.passage.read.length&&!s.passage.panel&&!s.trails.cave)return patch({passage});
        const view=passage.zone!==s.passage.zone||arg[0]==='rewind'?'approach':
          passage.panel?'closeup':
          !s.passage.done.cross&&passage.done.cross?'rise':
          s.view==='closeup'?'approach':s.view;
        return Crystals.award(s,patch({passage,scene:'beyond',view,focus:'',line:2}),s.passage.panel);
      }
      case 'view':
        if(views[s.scene].includes(arg)&&arg!=='closeup'&&(arg!=='pass'||Atlas.extra(s.passage)))return patch({view:arg});
        break;
      case 'garden':
        if((city||s.scene==='beyond')&&s.keeper){
          const g=s.garden||Garden.fresh(s);
          return patch({scene:'garden',view:'garden',focus:'',garden:g,line:2});
        }
        break;
      case 'leave':
        if(s.scene==='garden')return patch({scene:'city',view:'quay',focus:'',line:2});
        break;
      case 'board':
        if(room&&s.ice&&s.floor&&s.book&&!s.routed&&integer(n,3)){
          const boarding=[...s.boarding];
          boarding[n]=(boarding[n]+1)%4;
          return patch({boarding});
        }
        break;
      case 'couple':
        if(room&&s.ice&&s.floor&&s.book&&boardingOK(s.boarding))return patch({routed:true});
        break;
      case 'open':
        if (targets(s).includes(arg)) {
          return patch({
            // First contact records the clue in the notebook and leaves the room playable.
            // A second inspection opens the full entry, including audio replay.
            focus: room&&['ice','floor','book'].includes(arg)&&!s[arg]?'':arg, line:2, ice:s.ice||arg==='ice', floor:s.floor||arg==='floor', manifest: s.manifest || arg === 'post', book: s.book || arg === 'book', read: s.read || arg === 'tower',
          });
        }
        break;
      case 'close': return patch({ focus: '' });
      case 'line': return patch({ line: Math.min(2, s.line + 1) });
      case 'wind':
        if (room && s.hour && (n === 5 || n === -2)) {
          const hour = (s.hour + n + 12) % 12;
          return patch({ hour, lights: hour ? 0 : 5, line: hour ? s.line : 2 });
        }
        break;
      case 'light':
        if (room && !s.hour && s.lights !== 7 && [0,1,2].includes(n)) {
          return patch({ lights: s.lights ^ [3,7,6][n] });
        }
        break;
      case 'wheel': {
        if (!room || !s.routed || s.tuned || !/^[0-2][+-]$/.test(arg)) break;
        const wheels = [...s.wheels];
        const i = Number(arg[0]);
        wheels[i] = (wheels[i] + (arg[1] === '+' ? 1 : 4)) % 5;
        return patch({ wheels });
      }
      case 'swap':
        if (room && s.routed && !s.tuned && [0,1].includes(n)) {
          const wheels = [...s.wheels];
          [wheels[n], wheels[n+1]] = [wheels[n+1], wheels[n]];
          return patch({ wheels });
        }
        break;
      case 'send':
        if (room && ready(s) && answer(s.wheels)) return patch({ tuned: true, focus: '' });
        break;
      case 'dive':
        if (room && s.tuned) return patch({ scene: 'city', view:'quay', line: 2, focus: '' });
        break;
      case 'home':
        if (!room && s.keeper) return patch({ scene:'room', view:'toys', line:2, focus:'' });
        break;
      case 'ride':
        if (room && s.keeper) return patch({ scene:'market', view:'market', line:s.sent ? 2 : 0, focus:'' });
        break;
      case 'load':
        if (snow && !s.sent && dispatchOrder.includes(arg) && !s.parcels.includes(arg)) {
          return patch({ parcels:[...s.parcels,arg] });
        }
        break;
      case 'undo':
        if (snow && !s.sent && s.parcels.length) return patch({ parcels:s.parcels.slice(0,-1) });
        break;
      case 'deliver':
        if (snow && !s.sent && s.manifest && correctLoad(s.parcels)) return patch({ sent:true, line:2 });
        break;
      case 'crystal': return Crystals.change(s,arg);
      case 'turn':
        if (city && !connected && Number.isInteger(n) && n >= 0 && n < 9) {
          const rails = [...s.rails];
          rails[n] = ((rails[n] << 1) & 15) | (rails[n] >> 3);
          if(!trace(rails).solved)return patch({rails});
          const next=patch({rails,line:2,focus:''});
          // The arriving tram occupies the end of the old walking aisle.
          if(s.camera)next.camera=Stage.walk(next,s.camera,s.camera[0],s.camera[2]);
          return next;
        }
        break;
      case 'rewire':
        if (city && !connected) return patch({ rails: [...railStart] });
        break;
      case 'remember':
        if (connected && s.read && s.memory < 3) return patch({ memory: 3 });
        break;
      case 'keep':
        if (city && !s.keeper && s.memory === 3 && ['silk', 'bell'].includes(arg)) {
          return patch({ keeper: arg, line: 2, focus:'' });
        }
        break;
      case 'sound': case 'motion': case 'text': {
        const value=action==='motion'?(s.motion==='system'?'reduced':'system'):!s[action];
        return patch({[action]:value,garden:s.garden?{...s.garden,[action]:value}:null});
      }
      case 'skin': return patch({skin:s.skin==='amber'?'moon':'amber'});
      case 'reset': return { ...initial(), sound: s.sound, motion: s.motion, text: s.text,skin:s.skin };
    }
    return s;
  }

  const integer = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
  const array = (value, length, fn) => Array.isArray(value) && value.length === length && value.every(fn);
  // The host exposes only mechanisms whose scene and anchor are already playable.
  const available=s=>s.scene==='city'&&trace(s.rails).solved?'city.bells':
    s.scene==='garden'&&s.garden.zone==='glass'?'garden.voices':
    s.scene==='market'&&s.sent?'market.tickets':s.scene==='room'&&s.keeper?'room.loop':'';
  function validPuzzles(map){
    return !!map&&typeof map==='object'&&!Array.isArray(map)&&
      Object.entries(map).every(([id,v])=>MathQuests.valid(v)&&v.sceneId===id);
  }
  const reward=(s,id=available(s))=>id&&s.puzzles?.[id]?MathQuests.result(s.puzzles[id]):null;
  function validEnglish(s){
    const e=s.english;
    return e&&typeof e==='object'&&!Array.isArray(e)&&Object.keys(e).length===2&&
      integer(e.labels,2)&&integer(e.diary,2)&&(!e.labels||s.tuned)&&(!e.diary||!!s.garden);
  }
  function valid(s) {
    if (!s || !['room','city','market','garden','beyond'].includes(s.scene) || !views[s.scene].includes(s.view) ||
        s.scene==='beyond'&&(!s.passage||s.line!==2||(s.view==='closeup')!==!!s.passage.panel) ||
        typeof s.frostMail!=='boolean'||s.frostMail&&!s.keeper||
        !Tracks.valid(s)||
        !['amber','moon'].includes(s.skin)||!validPuzzles(s.puzzles)||
        s.scene==='beyond'&&s.view==='pass'&&!Atlas.extra(s.passage)||
        s.passage!==null&&(!s.garden?.complete||!Passage.valid(s.passage,s.keeper)||
          s.scene!=='beyond'&&s.passage.panel!=='') ||
        !['routed','floor','ice'].every(k=>typeof s[k]==='boolean') || !array(s.boarding,4,n=>integer(n,3)) ||
        s.boarding.some(Boolean)&&(!s.ice||!s.floor||!s.book) ||
        s.routed&&(!s.ice||!s.floor||!s.book||!boardingOK(s.boarding)) ||
        s.focus==='ice'&&!s.ice || s.focus==='floor'&&!s.floor ||
        (s.scene==='garden'&&!s.garden) ||
        s.garden!==null&&(!s.keeper||!Garden.valid(s.garden)||['keeper','sound','motion','text'].some(k=>s[k]!==s.garden[k])) ||
        ('english' in s&&!validEnglish(s)) ||
        Object.keys(s).length !== Object.keys(initial()).length+Number('english' in s) ||
        !Array.isArray(s.parcels) || s.parcels.length > dispatchOrder.length ||
        !s.parcels.every(item => dispatchOrder.includes(item)) ||
        new Set(s.parcels).size !== s.parcels.length ||
        !['', ...targets(s)].includes(s.focus) || !integer(s.line, 2) || !integer(s.hour, 11) ||
        !['system', 'reduced'].includes(s.motion) || !integer(s.memory, 3) ||
        !['', 'bell', 'silk'].includes(s.keeper) ||
        !integer(s.lights,7) || !['sound','text','tuned','read','book','manifest','sent'].every(k => typeof s[k] === 'boolean') ||
        !array(s.wheels, 3, n => integer(n, 4)) ||
        !array(s.rails, 9, (mask, i) => (railStart[i] === 10 ? [10,5] : [3,6,9,12]).includes(mask))) {
      return false;
    }
    if(s.keeper&&!s.tuned||!s.routed&&s.wheels.some(Boolean))return false;
    // A won mechanism must belong to an unlocked part of this ticket.
    if(reward(s,'market.tickets')&&!s.sent||reward(s,'room.loop')&&!s.keeper||
       reward(s,'city.bells')&&!trace(s.rails).solved||reward(s,'garden.voices')&&!s.garden?.visited.includes('glass'))return false;
    if(s.camera!==null&&!Stage.safeCamera(s,s.camera))return false;
    if (s.lights !== 0 && s.hour !== 0 || s.tuned && (!ready(s) || !answer(s.wheels))) return false;
    if (s.scene !== 'room' && !s.tuned || s.scene === 'room' && !s.keeper && (s.read || s.memory)) return false;
    if (!s.keeper && (s.scene === 'market' || s.manifest || s.sent || s.parcels.length)) return false;
    if (s.sent && (!s.manifest || !correctLoad(s.parcels))) return false;
    if ((s.focus === 'post' && !s.manifest) || (s.focus === 'book' && !s.book) ||
        (s.focus === 'tower' && !s.read)) return false;
    if (s.memory && (!trace(s.rails).solved || !s.read) || s.keeper && s.memory !== 3) return false;
    return Crystals.consistent(s);
  }
  // Only game fields cross the local file boundary. Old slots are upgraded
  // in memory; no page load or duplicate lifecycle event rotates the backup.
  function decode(raw) {
    if (typeof raw !== 'string' || raw.length > 65536) return null;
    try {
      const { version:v, seq, state, english, brush } = JSON.parse(raw);
      if (![1,2,3,4,5,6,7,8,version].includes(v) || !Number.isSafeInteger(seq) || seq < 1 ||
          seq >= Number.MAX_SAFE_INTEGER || !state) return null;
      if (v === 1 && (Object.keys(extras()).some(k => k in state) ||
          state.scene === 'market' || (state.scene === 'room' && state.keeper))) return null;
      if('english' in state || (english!==undefined&&v!==9))return null;
      let value = v === 1 ? { ...state, ...extras() } : state;
      if(v<4){
        if('view' in value || 'garden' in value || v<3 && Object.keys(extension()).some(k=>k in value))return null;
        const aliases=new Map([['plug','train'],['mirror','castle'],['shelf','ice']]);
        const focus=aliases.get(value.focus)||value.focus;
        const view=({ice:'flake',floor:'tape',book:'desk',clock:'desk',castle:'toys',train:'toys',radio:'toys',
          tram:'tram',tower:'tower',moth:'moth',post:'stall',platform:'platform'})[focus]||
          ({room:'entrance',city:'quay',market:'market'})[value.scene];
        value=v===3?{...value,garden:null,view,focus}:{...value,...extension(),view,focus,ice:!!value.tuned||focus==='ice',floor:!!value.tuned||focus==='floor',
          routed:!!value.tuned,boarding:value.tuned?[1,3,2,2]:[0,0,0,0]};
      }
      // Two independent v5 branches. Never guess which half to discard in a hybrid.
      if(v<6){
        const hasTrip='passage' in value;
        const integrated=Object.keys(additions()).filter(k=>k in value).length;
        if(v<5){
          if(hasTrip||integrated||value.scene==='beyond')return null;
          value={...value,...additions(),passage:null};
        }else if(hasTrip&&!integrated)value={...value,...additions()};
        else if(!hasTrip&&integrated===3)value={...value,passage:null};
        else return null;
      }
      if(v<7){
        if('crystals' in value)return null;
        value={...value,crystals:Crystals.empty()};
      }
      if(v<8){
        if('frostMail' in value)return null;
        value=Tracks.upgrade({...value,frostMail:false});
      }
      if(v<9){
        if(!value||!Crystals.valid(value.crystals,true))return null;
        value=Crystals.retire(value);
      }
      if(english!==undefined)value={...value,english};
      if(value.passage&&Object.hasOwn(value.passage,'brush'))return null;
      if(brush!==undefined){
        if(v!==9||!value.passage)return null;
        value.passage.brush=brush;
      }
      return valid(value) ? { state:value, seq } : null;
    } catch { return null; }
  }
  // Keep the strict v9 state shape readable by older builds. An absent
  // brush means ordinary cycling, including for every pre-palette save.
  function encode({english,...state},seq){
    const brush=state.passage?.brush;
    if(brush!==undefined){
      state.passage={...state.passage};
      delete state.passage.brush;
    }
    return JSON.stringify({version,seq,state,english,brush});
  }
  const exportSave = state => valid(state) ? encode(state,1) : '';
  // A standalone garden export can be attached to a ticket with the same keeper.
  function importSave(raw,host){
    const full=decode(raw)?.state;
    if(full)return full;
    if(!host?.keeper||typeof raw!=='string'||raw.length>65536)return null;
    try{
      const data=JSON.parse(raw);
      const g=data.snapshot||data;
      if(!Garden.valid(g)||g.keeper!==host.keeper)return null;
      const garden={...g,drawer:'',motion:host.motion,sound:host.sound,text:host.text};
      const next=Tracks.transition(host,{...host,garden,camera:null,scene:'garden',view:'garden',line:2,focus:''},'garden');
      const imported=Crystals.retire(next);
      return valid(imported)?imported:null;
    }catch{return null;}
  }
  function journal(getStore) {
    let store;
    let seq = 0;
    let current = 1;
    let issue = '';
    let locked = false;
    let state = initial();
    let previous;
    const unavailable = 'Сохранение недоступно. Прогресс останется только в этой вкладке. Скачай копию в настройках.';
    const newer = 'Сохранение из более новой версии. Запись отключена.';
    function read() {
      return slots.map((key,index) => {
        const raw = store.getItem(key);
        if (raw === null) return null;
        try {
          const v = JSON.parse(raw)?.version;
          if (v > version) { locked = true; issue = newer; }
        } catch { return false; }
        const value = decode(raw);
        return value ? { ...value,index } : false;
      }).filter(copy => copy !== null).sort((a,b) => (b.seq || 0) - (a.seq || 0));
    }
    try {
      store = getStore();
      const copies = read();
      if (!copies.length) {
        const old=legacy.map(key=>decode(store.getItem(key))).filter(Boolean).sort((a,b)=>b.seq-a.seq)[0];
        if(old)state=old.state;
      }
      if (copies[0]) {
        ({ seq, state, index: current } = copies[0]);
        if (copies[1]?.seq !== seq) previous = copies[1]?.state;
      }
      if (!locked && copies.includes(false)) issue = seq ? 'Восстановлена запасная копия.' : 'Сохранение повреждено. Начинаем сначала.';
    } catch { issue = unavailable; }
    function write(value, reset = false) {
      if (locked || !valid(value)) return false;
      if (!reset && seq && JSON.stringify(value) === JSON.stringify(state)) return true;
      try {
        const best = read()[0];
        if (locked) return false;
        if (best && (best.seq > seq || (best.seq === seq && JSON.stringify(best.state) !== JSON.stringify(state)))) {
          issue = 'В другой вкладке есть изменения. Скачай копию и обнови страницу.';
          locked = true;
          return false;
        }
        const data = encode(value,seq+1);
        const put = key => {
          store.setItem(key,data);
          if (store.getItem(key) !== data) throw new Error();
        };
        const next = 1-current;
        put(slots[next]);
        previous = !reset && seq ? state : null;
        state = value;
        current = next;
        seq++;
        if (reset) put(slots[1-current]);
        issue = '';
        return true;
      } catch {
        issue = unavailable;
        return false;
      }
    }
    return { get state(){return state;}, get backup(){return previous;}, write, get issue(){return issue;} };
  }
  globalThis.Quest = { version, available, reward, views, initial, change, ready, task, trace, targets, journal, valid, signal, exportSave, importSave };
})();
