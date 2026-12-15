// A ticket has a finite set of rewards and one receipt per service. Never save a balance.
(() => {
  'use strict';
  const letter='room.window-map', tram='help.switchyard', price=2;
  const math=['city.bells','room.loop','market.tickets','garden.voices'];
  const stamps=['leaf','parcel','lamp'], stories=['kite','case','cat','post'];
  const replayable=['choir',...stories];
  const rewards=[letter,...math,...stamps,'frostMail',...replayable];
  const garden=['shade','song','glass','tags','route','choir'];
  const late=['survey','relay','press','cross','lights','sight','registry','sort','film','seed','wire','kite','cat','post'];
  const services=['boarding','clock','castle','signal','tram','customs',...garden,...late];
  const receipt=k=>k==='tram'?tram:'help.'+k;
  const ids=services.map(receipt);
  const empty=()=>({earned:[],spent:[]});
  const unique=(list,allowed)=>Array.isArray(list)&&list.length<=allowed.length&&
    new Set(list).size===list.length&&Array.from(list).every(k=>allowed.includes(k));
  const total=c=>2*c.earned.length-c.spent.reduce((sum,id)=>sum+(id===tram?price:1),0);
  function valid(c,legacy=false){
    return !!c&&typeof c==='object'&&!Array.isArray(c)&&Object.hasOwn(c,'earned')&&Object.hasOwn(c,'spent')&&
      Object.keys(c).every(k=>['earned','spent','retired'].includes(k))&&
      unique(c.earned,legacy?[letter]:rewards)&&unique(c.spent,legacy?[tram]:ids)&&
      (!Object.hasOwn(c,'retired')||!legacy&&unique(c.retired,replayable)&&c.retired.every(k=>!c.earned.includes(k)))&&
      total(c)>=0&&total(c)<=2*rewards.length;
  }
  const balance=c=>valid(c)?total(c):0;
  const paid=(s,k='tram')=>s.crystals.spent.includes(receipt(k));
  const claimed=(s,k)=>s.crystals.earned.includes(k)||!!s.crystals.retired?.includes(k);
  const pending=s=>s.scene==='room'&&!s.keeper&&!claimed(s,letter);
  function completed(s,k){
    if(math.includes(k))return !!s.puzzles[k]?.won;
    if(stamps.includes(k))return s.trails[k]===3;
    if(k==='frostMail')return s.frostMail;
    return k==='choir'?!!s.garden?.done.choir:!!s.passage?.done[k];
  }
  // Old completions never mint currency, even after replay or a chapter-only import.
  function retire(s){
    const old=replayable.filter(k=>completed(s,k)&&!claimed(s,k));
    return old.length?{...s,crystals:{...s.crystals,retired:[...(s.crystals.retired||[]),...old]}}:s;
  }
  function consistent(s){
    const c=s.crystals;
    if(!valid(c))return false;
    const reachable=k=>k==='choir'?!!s.garden:!!s.passage;
    return c.earned.every(k=>k===letter||(replayable.includes(k)?reachable(k):completed(s,k)))&&
      (c.retired||[]).every(reachable)&&replayable.every(k=>!completed(s,k)||claimed(s,k))&&
      c.spent.every(id=>{
        const k=services[ids.indexOf(id)];
        if(garden.includes(k))return !!s.garden;
        if(late.includes(k))return !!s.passage;
        if(k==='tram')return s.scene==='city'||!!s.keeper;
        if(k==='boarding')return s.book&&s.ice&&s.floor;
        if(k==='signal')return Quest.ready(s);
        if(k==='castle')return !s.hour;
        if(k==='customs')return s.manifest;
        return true;
      });
  }
  const credit=(s,k)=>({...s,crystals:{...s.crystals,earned:[...s.crystals.earned,k]}});
  function award(before,after,k){
    if(!rewards.includes(k)||k===letter||claimed(before,k)||completed(before,k)||!completed(after,k))return after;
    return credit(after,k);
  }
  const same=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
  // One fixed partial arrangement per mechanism. No progressive reveals on repeat.
  const railGoal=[12,6,12,5,5,5,3,9,3];
  const near=[...railGoal.slice(0,8),9];
  const prepared=s=>same(s.rails,near);
  function current(s){
    if(s.scene==='room'&&!s.keeper&&!s.tuned){
      if(s.focus==='train'&&s.ice&&s.floor&&s.book)return !s.routed?'boarding':Quest.ready(s)?'signal':'';
      if(s.focus==='clock'&&s.hour)return 'clock';
      if(s.focus==='castle'&&!s.hour&&s.lights!==7)return 'castle';
    }
    if(s.scene==='city'&&s.focus==='tram'&&Quest.task(s)==='tram')return 'tram';
    if(s.scene==='market'&&s.focus==='customs'&&s.manifest&&!s.sent)return 'customs';
    if(s.scene==='garden'){
      const g=s.garden,k=g.panel;
      if(garden.includes(k)&&!g.drawer&&!g.done[k]&&Garden.ready(g,k)&&
        (k!=='song'||g.heard===7)&&(k!=='tags'||g.evidence===7))return k;
    }
    if(s.scene==='beyond'){
      const t=s.passage,k=t.panel;
      if(late.includes(k)&&!t.preview&&!t.done[k]&&(!t.ending||Passage.works[k])&&
        Passage.ready(t,k)&&!Passage.prerequisite(t,k)&&(k!=='film'||t.heard))return k;
    }
    return '';
  }
  function roomPlan(s,k){
    if(k==='boarding'||k==='signal'){
      const board=k==='boarding',key=board?'boarding':'wheels';
      const a=s[key],marks=board?[1,3]:Quest.signal.slice(0,2);
      // Leave an empty control, never replace a player's choice.
      if(a.slice(2).every(Boolean))return;
      const b=a.map((n,i)=>n||marks[i]||0);
      if(!same(a,b))return {[key]:b};
    }
    // Both targets are one legal button away. Refuse an equally short position.
    if(k==='clock'&&![2,7].includes(s.hour))return {hour:2};
    if(k==='castle'&&![4,0,1].includes(s.lights))return {lights:1};
    if(k==='customs'&&!s.parcels.length)return {parcels:['pie','scarf']};
    if(k==='tram'){
      const wrong=s.rails.flatMap((m,i)=>m===railGoal[i]?[]:[i]);
      if(!wrong.length||(wrong.length===1&&!paid(s)))return;
      // Preserve correct tiles, including a player-aligned exit.
      const last=wrong.at(-1),v=railGoal[last];
      const rails=[...railGoal];
      rails[last]=(v>>1)|((v&1)<<3);
      if(!same(rails,s.rails)&&!Quest.trace(rails).solved)return {rails};
    }
  }
  // Start only on untouched or explicitly reset chapter boards. Keep undo local.
  function chapterPlan(s,k){
    const first=garden.includes(k),field=first?'garden':'passage',t=s[field],a=t.boards[k];
    const start=(first?Garden:Passage).fresh().boards[k];
    if(!same(a,start))return;
    // The seal already sets the return leg correctly. Moving the other
    // switch would finish this trial, so sell only a named calculation tip.
    if(k==='wire'&&t.names==='seal')return paid(s,k)?null:{};
    const partial={
      shade:[19,5,12],song:[1,0,0,2],glass:[2,1,2,1,1,0,1,0,2],
      tags:[1,3,-1,-1,6,7,-1,-1],route:[8,4,0,1,5,9],choir:[0,4,0],
      survey:[11,8],relay:[0,4,1,5,0,0],press:[0,0,0,3,8,-1,-1],
      cross:[3,1,24,2],lights:[0,1,1,1,2,0,0,0,0,0],
      sight:[1,4,2,3,2,3,4,1,0,0,0,0,0,0,0,0],registry:[3,1,0,0,3,1,0,0],
      sort:t.names==='seal'?[3,3,3,4,4,4,9,13,9,11]:[3,4,7,7,1,1,1,12,11,8],
      film:[9,3,13,0],kite:[1,0,3,0,3,0,1],cat:[1,0,1,1,1,1,0,0,0],post:[2,3,0],
      seed:[s.keeper==='bell'?1:2,2,0],
      wire:[s.keeper==='bell'?2:1,0]
    };
    const b=partial[k];
    if(!b||same(a,b))return;
    const next={...t,boards:{...t.boards,[k]:b}};
    if(!['cross','sort','kite'].includes(k))next.undo={...t.undo,[k]:[...t.undo[k].slice(first?-39:-31),a]};
    if(k==='glass')next.tried=false;
    if(first){
      const test=k==='glass'?{...next,tried:true}:next;
      if(Garden.change(test,'solve').done[k])return;
    }else if(Passage.works[k]?Passage.works[k](b,next):Passage.pulse(next,s.keeper).answer)return;
    return {[field]:next};
  }
  function planFor(s){
    const k=current(s);
    if(!k)return null;
    const repeat=paid(s,k),cost=repeat?0:k==='tram'?price:1;
    const patch=garden.includes(k)||late.includes(k)?chapterPlan(s,k):roomPlan(s,k);
    if(!patch)return null;
    return {k,repeat,cost,patch,available:balance(s.crystals)>=cost};
  }
  function offer(s){
    const plan=planFor(s);
    if(!plan)return null;
    const {k,cost,repeat,available}=plan;
    return {k,cost,repeat,available};
  }
  const canHelp=s=>!!offer(s)?.available;
  function change(s,choice){
    if(!Quest.valid(s))return s;
    if(choice==='window'&&pending(s))return credit(s,letter);
    const plan=planFor(s);
    if(!plan?.available)return s;
    const {k,repeat,patch}=plan,cmd=repeat?'rebuild':'pay';
    // Unqualified commands belong exclusively to the original tram contract.
    if(choice!==cmd+':'+k&&!(k==='tram'&&choice===cmd))return s;
    const c=s.crystals;
    const next={...s,...patch,crystals:repeat?c:{...c,spent:[...c.spent,receipt(k)]}};
    return Quest.valid(next)?next:s;
  }
  globalThis.Crystals=Object.freeze({empty,valid,balance,pending,paid,price,prepared,canHelp,change,
    current,offer,award,claimed,retire,consistent});
})();
