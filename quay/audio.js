/* The pocket railway. All sounds are made here, after the first gesture. */
(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx, output, room, limiter, music, effects, clock, sleep, bank;
  let requested = false, paused = false, muted = false, name = 'room';
  let beat = 0, when = 0, foot = 0;
  const recent = new Map();
  const audible = () => requested && !paused && !muted && !document.hidden;
  const rate = 24000, tau = 2 * Math.PI;
  const rand = () => Math.random() * 2 - 1;
  const ratio = n => Math.pow(2, n / 12);

  // Base note, length, attack, then [frequency ratio, amplitude, decay].
  // The high partials of a struck tine die away faster than its body.
  const tones = {
    tine: [76, 2.45, .004, [[1,.53,.49],[1.002,.19,.44],[2.012,.12,.19],[5.41,.05,.077],[7.83,.03,.046]]],
    harp: [60, 2.3, .011, [[1,.48,.41],[2.001,.23,.33],[3.01,.12,.19],[4.02,.04,.14],[6.06,.04,.06]]],
    bass: [43, 1.6, .026, [[1,.45,.36],[2,.29,.26],[3,.09,.19],[4,.06,.12],[5.03,.04,.061]]],
    pipe: [69, 1.6, .085, [[1,.61,2.4],[2,.077,1.3],[3,.063,.76],[4,.012,.42]]],
    bell: [69, 3.4, .005, [[.5,.15,.82],[1,.42,.71],[1.006,.12,.76],[1.18,.083,.32],[2.01,.12,.41],[2.72,.064,.24],[4.08,.04,.17]]],
    horn: [69, 2, .14, [[1,.42,3],[1.008,.19,2],[1.5,.094,1.3],[2.01,.08,1.1],[3,.036,.84]]],
    wood: [54, .23, .003, [[1,.56,.052],[2.31,.2,.031],[4.73,.09,.022],[7.68,.06,.019]]]
  };

  // Interpolation keeps the first chord cheap enough to build on a touch event.
  const sine = Float32Array.from({length:4097}, (_,i) => Math.sin(i*tau/4096));
  function sample(id) {
    if (bank[id]) return bank[id];
    const [note, length, attack, partials] = tones[id] || [0, 4];
    const b = ctx.createBuffer(1, rate * length, rate), data = b.getChannelData(0);
    if (!partials) {
      for (let i=0; i<data.length; ++i) data[i] = rand();
    } else {
      const wind = id === 'pipe' || id === 'horn';
      const freq = tau * 440 * ratio(note - 69) / rate;
      const phases = new Float64Array(data.length);
      const bendFall = Math.exp(-1 / (attack * rate)), pickFall = Math.exp(-120/rate);
      let phase = 0, bend = wind ? -.054 : .008, breath = 0, pick = .18;
      for (let i=0; i<data.length; ++i) {
        const t = i / rate;
        // A little pitch bend at the onset, and a delayed vibrato for wind instruments.
        phase += freq * (1 + bend + (wind ? .003 * Math.sin(31*t) * Math.min(1, 3*t) : 0));
        phases[i] = phase;
        bend *= bendFall;
        breath = breath * .74 + rand() * .26;
        data[i] = breath * (wind ? .045 : pick);
        pick *= pickFall;
      }
      for (const [multiple, level, decay] of partials) {
        const fall = Math.exp(-1 / (rate * decay)), scale = multiple*4096/tau;
        let amp = level;
        for (let i=0; i<data.length && amp>1e-6; ++i) {
          const x = phases[i] * scale, j = x & 4095;
          data[i] += amp * (sine[j] + (x-(x|0)) * (sine[j+1]-sine[j]));
          amp *= fall;
        }
      }
      for (let i=0; i<data.length; ++i) {
        const t = i / rate;
        const fade = Math.min(1, t / attack, (length-t) / (wind ? .51 : .1));
        data[i] *= fade * fade * (3 - 2*fade);
      }
    }
    bank[id] = b;
    return b;
  }

  function gain(out, value) {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(out);
    return node;
  }
  function fade(node, value, seconds) {
    node.gain.cancelScheduledValues(ctx.currentTime);
    node.gain.setTargetAtTime(value, ctx.currentTime, seconds);
  }
  function bus(value) {
    const node = gain(limiter, value);
    node.connect(room);
    return node;
  }
  function retire(node) {
    if (!node) return;
    fade(node, 0, .13);
    setTimeout(() => node.disconnect(), 850);
  }

  function open() {
    ctx = new AC();
    bank = Object.create(null);
    output = gain(ctx.destination, 0);
    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.knee.value = 9;
    limiter.ratio.value = 6;
    limiter.attack.value = .004;
    limiter.release.value = .21;
    limiter.connect(output);

    // One shared stereo impulse with a short pre-delay and a dark late tail.
    const sr = ctx.sampleRate, ir = ctx.createBuffer(2, Math.floor(.94*sr), sr);
    for (let c=0; c<2; ++c) {
      const data = ir.getChannelData(c);
      let tail = 0;
      for (let i=Math.floor((.021 + .003*c)*sr); i<data.length; ++i) {
        tail = .79*tail + .21*rand();
        data[i] = tail * Math.exp(-6.5*i/sr);
      }
    }
    room = ctx.createConvolver();
    room.buffer = ir;
    room.connect(gain(limiter, .56));
  }

  function panTo(out, pan) {
    if (!pan || !ctx.createStereoPanner) return out;
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    p.connect(out);
    return p;
  }
  function play(out, id, note, at, volume, pan = 0, duration) {
    const src = ctx.createBufferSource();
    src.buffer = sample(id);
    src.playbackRate.value = ratio(note - tones[id][0] + rand()*.025);
    const env = gain(panTo(out, pan), volume);
    src.connect(env);
    src.start(at);
    if (duration) {
      env.gain.setTargetAtTime(.00001, at+duration, .064);
      src.stop(at+duration+.47);
    }
  }
  function air(out, at, length, hz, level, attack, pan = 0, q = .65) {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    src.buffer = sample('noise');
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = q;
    const env = gain(panTo(out, pan), 0);
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(level, at+attack);
    env.gain.exponentialRampToValueAtTime(.00001, at+length);
    src.connect(filter);
    filter.connect(env);
    src.start(at, Math.random()*(4-length), length);
  }

  // Six eighths per bar. The little D–A–B call follows Veronika out to sea.
  // Chords give the plucked bass and three fingers of the harp.
  const chords = {
    D:[38,57,62,66], G:[43,55,59,62], A:[45,57,61,64], Bm:[35,54,59,62],
    Fsm:[42,54,57,61], Em:[40,55,59,64], Df:[42,57,62,66], Ga:[45,55,59,62]
  };
  const home = [
    ['D',74,0,81,83,0,81], ['G',78,0,0,0,0,74], ['Em',76,0,79,78,0,74], ['A',73],
    ['Bm',74,0,81,83,0,86], ['Fsm',81,0,0,0,0,78], ['G',79,0,78,74], ['D'],
    ['G',71,0,74,79,0,81], ['Df',78,0,0,74], ['Em',76,0,79,83,0,81], ['A',76],
    ['Bm',74,0,73,71], ['G',0,0,71,74,0,76], ['Ga',79,0,78,76], ['D',74]
  ];
  const harbour = [
    ['G',71,0,74,79,0,78], ['D',74,0,0,69,0,71], ['Em',67,0,71,76], ['A',73,0,0,0,0,69],
    ['D',74,0,81,83,0,81], ['Bm',78,0,74,71], ['Em',76,0,78,79,0,74], ['A',76],
    ['G',79,0,78,76], ['Df',74,0,73,69,0,71], ['Bm',74,0,78,76,0,74], ['A'],
    ['Em',71,0,74,76,0,79], ['G',83,0,0,81,0,79], ['A',76,0,73,69], ['D',74]
  ];
  const storm = [
    ['Bm',71,0,78,79,0,78], ['G',74], ['Em',71,0,74,76], ['Fsm',73],
    ['Bm',71,0,78,83], ['G',79,0,78,74], ['Em',76,0,74,71,0,69], ['A',73]
  ];
  const sheets = {
    room: [.48, home], port: [.315, harbour], ride: [.215, storm], end: [.41, home]
  };

  function pulse(i, t) {
    const [unit, bars] = sheets[name], bar = Math.floor(i/6), slot = i%6;
    const [chord,...line] = bars[bar%bars.length], [bass, ...hand] = chords[chord];
    const alt = Math.floor(bar/bars.length)%2;
    const note = line[slot], ride = name === 'ride', port = name === 'port';
    const quiet = name === 'room', cadence = name === 'end';
    const touch = (1 + rand()*.055) * (slot === 0 ? 1 : slot === 3 ? .88 : .73);

    if (note && !(alt && bar%4 === 3)) {
      const pipe = ride || (port && (bar%8<4) !== !!alt) || (cadence && bar%8>=4);
      const next = line.findIndex((v,j) => j>slot && v);
      const hold = ((next < 0 ? 6 : next) - slot) * unit;
      play(music, pipe ? 'pipe' : 'tine', note - (ride ? 12 : 0), t,
        (pipe ? .085 : .115)*touch, .17, pipe ? hold*.72 : undefined);
      if (cadence && slot === 0) play(music, 'harp', note-12, t+.038, .094, -.28);
    }
    if (!slot && (!quiet || bar%2 === 0))
      play(music, 'bass', bass, t, quiet ? .057 : .145, -.07);
    if (port && slot === 3) play(music, 'bass', bass+7, t, .068, -.09);
    const pattern = quiet ? [0,-1,1,-1,2,-1] : ride ? [0,1,2,0,2,1] : [0,-1,2,1,-1,2];
    let finger = pattern[slot];
    if (finger >= 0) {
      if (alt && slot !== 0) finger = 2-finger;
      play(music, 'harp', hand[finger], t+.015+rand()*.009, (quiet ? .056 : .089)*touch, -.34);
    }
    if (port && slot === 0 && bar%2 === 0)
      air(music, t, 3.45, 490+rand()*130, .037, .9, rand()*.45);
    if (ride) {
      if (!slot) air(music, t, 3.4, 420+rand()*145, .062, .97, rand()*.42, 1.45);
      if (slot%3 === 0) {
        play(music, 'wood', 43, t, .123, -.29);
        play(music, 'wood', 52, t+.084, .062, .32);
        air(music, t, .29, 1280, .053, .012, -.17);
      }
    }
  }
  function tick() {
    if (!audible() || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (when < now) when = now+.024;
    while (when < now+.32) {
      pulse(beat++, when);
      when += sheets[name][0];
    }
  }
  function newMusic() {
    retire(music);
    music = bus(0);
    fade(music, 1, .14);
    beat = 0;
    when = ctx.currentTime+.065;
    tick();
  }

  function sync() {
    clearTimeout(sleep);
    if (!audible()) {
      if (!ctx || !clock) return;
      clearInterval(clock);
      clock = null;
      fade(output, 0, .022);
      retire(music);
      retire(effects);
      music = effects = null;
      recent.clear();
      sleep = setTimeout(() => {
        if (!audible()) ctx.suspend().catch(() => {});
      }, 160);
      return;
    }
    if (!AC) return;
    try {
      if (!ctx) open();
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      if (clock) return;
      effects = bus(1);
      fade(output, .84, .045);
      newMusic();
      clock = setInterval(tick, 88);
    } catch {
      // A blocked or unavailable audio device must never block the game.
      clearInterval(clock);
      clock = null;
    }
  }
  function fx(id) {
    if (!clock || !audible() || !effects) return;
    const t = ctx.currentTime+.008;
    const gap = id === 'step' ? .19 : id === 'spark' ? .1 : .038;
    if (recent.has(id) && t-recent.get(id)<gap) return;
    recent.set(id,t);
    const hit = (sound, n, vol, offset=0, pan=0, hold) =>
      play(effects,sound,n,t+offset,vol,pan,hold);
    const glint = (notes, spacing, vol) => notes.forEach((n,j) =>
      hit('tine', n, vol*(1-.067*j), j*spacing, -.28+.56*j/notes.length));
    switch (id) {
      case 'tap': hit('wood', 75, .125); break;
      case 'good': glint([74,78,81,86], .096, .183); hit('harp',62,.13); break;
      case 'bad': hit('harp',66,.164); hit('harp',62,.14,.161); break;
      case 'bell1': hit('bell',62,.265); break;
      case 'bell2': hit('bell',69,.25); break;
      case 'bell3': hit('tine',78,.28); hit('bell',78,.095); break;
      case 'switch':
        hit('wood',51,.25); hit('wood',47,.2,.123);
        air(effects,t+.022,.2,1640,.14,.018);
        break;
      case 'portal':
        air(effects,t,2.5,780,.132,.7,-.19);
        glint([62,69,74,76,78,81,86], .106, .14);
        hit('bell',62,.173,.72,.26);
        break;
      case 'spark': glint([81,86],.057,.115); break;
      case 'step': {
        const side = (++foot%2 ? 1 : -1)*.18;
        hit('wood',40+rand()*2,.067,0,side);
        air(effects,t,.19,name === 'port' ? 764 : 435,.069,.021,side);
        break;
      }
      case 'wind': air(effects,t,1.85,635,.14,.47,-.28,1.35); break;
      case 'paper':
        air(effects,t,.18,2960,.088,.035,-.21);
        air(effects,t+.081,.32,1820,.092,.073,.22);
        break;
      case 'whistle':
      case 'depart':
        air(effects,t,1.65,1370,.083,.11,.24);
        hit('horn',69,.15,.033,.29,.36);
        hit('horn',74,.144,.49,.15,.82);
        if (id === 'depart') {
          hit('bell',62,.137);
          for (let j=0; j<5; ++j) {
            const offset = .67+j*(.47-.029*j);
            hit('wood',43,.14,offset,-.16);
            air(effects,t+offset,.39,840,.102,.017,.19);
          }
        }
        break;
    }
  }

  window.score = {
    start() { requested = true; sync(); },
    mute(value) { muted = !!value; sync(); },
    suspend(value) { paused = !!value; sync(); },
    scene(value) {
      if (name === value || !Object.prototype.hasOwnProperty.call(sheets, value)) return;
      name = value;
      if (clock) newMusic();
    },
    fx
  };
  document.addEventListener('visibilitychange', sync);
})();
