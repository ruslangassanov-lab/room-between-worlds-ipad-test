// Read the same journal as the game. A look around or a preference isn't a story beat.
globalThis.Departure = (() => {
  'use strict';
  const read=()=>Quest.journal(()=>window.localStorage);
  const started='between-worlds-quay-test.departed:'+location.pathname;
  function progress(s){
    const fresh=Quest.initial();
    return Object.keys(fresh).some(key=>
      !['sound','motion','text','skin','view','camera','focus','line'].includes(key) &&
      JSON.stringify(s[key])!==JSON.stringify(fresh[key]));
  }
  function enter(play){
    Music.init();
    const $=id=>document.getElementById(id);
    const cover=$('departure'),start=$('depart'),options=$('preferences'),dialog=$('travel');
    const changed=new Set();
    let state=read().state;
    function refresh(){
      start.textContent=progress(state)?'Продолжить':'Начать игру';
      cover.classList.toggle('quiet',state.motion==='reduced');
      for(const [button,on] of [[$('bell'),state.sound],[$('still'),state.motion==='reduced']]){
        button.setAttribute('aria-pressed',String(on));
        button.querySelector('span').textContent=on?'Вкл':'Выкл';
      }
    }
    function sync(){
      const journal=read();
      let next=journal.state;
      for(const key of changed)if(next[key]!==state[key])next=Quest.change(next,key);
      state=next;
      refresh();
      return journal;
    }
    function begin(event){
      const journal=sync();
      window.removeEventListener('storage',sync);
      cover.remove();
      document.querySelector('main').hidden=false;
      // Only a new departure from the title, never resume or a look already saved.
      let first=!reload&&!journal.issue&&!progress(state)&&state.view==='entrance'&&
        !state.camera&&!state.focus&&state.line===2;
      try{if(sessionStorage.getItem(started)==='1')first=false;}catch{}
      if(state.sound!==journal.state.sound)journal.write(state);
      play(journal,state,first,event?.isTrusted===true);
      try{sessionStorage.setItem(started,'1');}catch{}
    }
    let reload=false;
    try{
      reload=performance.getEntriesByType('navigation')[0]?.type==='reload' &&
        sessionStorage.getItem(started)==='1';
    }catch{}
    if(reload){begin();return;}
    window.addEventListener('storage',sync);
    for(const [id,key] of [['bell','sound'],['still','motion']]){
      $(id).onclick=()=>{
        changed.add(key);
        state=Quest.change(state,key);
        refresh();
      };
    }
    options.onclick=()=>dialog.showModal();
    $('return-ticket').onclick=()=>dialog.close();
    dialog.onclose=()=>options.focus({preventScroll:true});
    start.onclick=begin;
    refresh();
    options.disabled=start.disabled=false;
    start.focus({preventScroll:true});
  }
  return {enter};
})();
