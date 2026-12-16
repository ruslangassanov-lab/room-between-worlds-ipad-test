// Browser acceptance for cinematic playback in both editions.
// GAME points to the extracted site, SINGLE to the single-file build.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'reviews/shots';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const errors=[];
 const pg=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true});
 pg.setDefaultTimeout(38000);
 pg.on('pageerror',e=>errors.push(e.message));
 pg.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 const get=id=>pg.locator('[data-do="'+id+'"]').first();
 const tap=id=>get(id).tap();
 const shot=name=>pg.screenshot({path:path.join(out,name+'.png')});
 const go=async file=>{await pg.goto(pathToFileURL(path.resolve(file)).href);await get('play').waitFor()};
 const play=async (name,delay=1,muted=false)=>{
   const v=pg.locator('#reel video');
   await v.waitFor({state:'visible'});
   await pg.waitForFunction(t=>document.querySelector('#reel video')?.currentTime>=t,delay);
   const meta=await v.evaluate(o=>[o.videoWidth,o.videoHeight,o.duration,o.muted,o.currentTime,o.currentSrc.slice(0,5)]);
   console.log(name,meta);
   assert.deepEqual(meta.slice(0,2),[1920,1080]);assert.equal(meta[3],muted);
   assert(Math.abs(meta[2]-(name.includes('clock')?8:10))<.04);
   await shot(name);
 };
 const stage=()=>pg.evaluate(()=>JSON.parse(localStorage.getItem('copper.ninth.1'))?.stage);
 const setStage=async stage=>{
   await pg.evaluate(stage=>localStorage.setItem('copper.ninth.1',JSON.stringify({stage,stars:5})),stage);
   await pg.reload();await tap('play');await tap('guide');
 };
 await go(process.env.GAME||'index.html');
 await tap('cinema');await shot('catalogue');
 await tap('replay-clock');await play('archive-clock',.7);await pg.keyboard.press('Escape');
 await tap('sound');await tap('replay-crossing');await play('archive-crossing',3,true);await tap('skip');
 await tap('sound');await tap('home');assert.equal(await stage(),undefined);
 await setStage(2);await play('story-clock',5.81);await get('log').waitFor();assert.equal(await stage(),3);
 await setStage(5);await tap('rail-0-1');await tap('drive');await play('story-crossing',7.45);
 await get('run').waitFor();assert.equal(await stage(),6);
 assert.equal(await pg.evaluate(()=>JSON.parse(localStorage.getItem('copper.ninth.1')).stars),5);
 await pg.setViewportSize({width:844,height:390});
 await go(process.env.SINGLE||'dist/Девятый.html');await tap('cinema');await tap('replay-clock');await play('solo-clock',3.3);await tap('skip');
 await tap('replay-crossing');await play('solo-crossing',4);await get('replay-clock').waitFor();
 await pg.emulateMedia({reducedMotion:'reduce'});
 await pg.addInitScript(()=>{
   window.videoStarted=false;
   document.addEventListener('play',e=>{if(e.target instanceof HTMLVideoElement)window.videoStarted=true},true);
 });
 await setStage(2);
 // The diary remains available while walking to the door.
 await pg.waitForFunction(()=>JSON.parse(localStorage.getItem('copper.ninth.1'))?.stage===3);
 await get('log').waitFor();
 assert.equal(await pg.evaluate(()=>window.videoStarted),false);
 assert.equal(await stage(),3);assert.equal(await pg.locator('video').count(),0);
 assert.deepEqual(errors,[]);console.log('PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,840));process.exitCode=1});
