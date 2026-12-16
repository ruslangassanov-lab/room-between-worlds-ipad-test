// Run from the project root with Playwright and Google Chrome installed.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'reviews/shots';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const errors=[];
 try{
 const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true});
 page.setDefaultTimeout(45000);
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,320))}});
 const file=pathToFileURL(path.resolve(process.env.GAME||'index.html')).href;
 const get=id=>page.locator('[data-do="'+id+'"]');
 const tap=async id=>{await get(id).first().tap()};
 const wait=async id=>get(id).first().waitFor({state:'visible'});
 const check=async stage=>page.waitForFunction(n=>JSON.parse(localStorage.getItem('copper.ninth.1'))?.stage===n,stage);
 const shot=async label=>{await page.waitForTimeout(380);await page.screenshot({path:path.join(out,label+'.png')});console.log(label,await page.evaluate(()=>document.body.dataset.layer))};
 await page.goto(file);await wait('play');await shot('title');
 await tap('help');await tap('close');await tap('play');await shot('room');
 await tap('visit-train');await wait('accept');await shot('toy');
 await tap('accept');await tap('guide');await check(2);
 await tap('guide');await wait('skip');await check(3);await shot('port');
 for(const [id,question] of [['post','stars'],['rope','time'],['wick','storm']]){
   await tap('log');await tap('visit-'+id);await wait(question);await tap(question);await shot(id);await tap('close');
 }
 await tap('guide');await wait('why');await shot('mint');
 await tap('tea');await tap('serve');
 for(let i=0;i<3;i++)for(let j=0;j<5;j++)await tap('plus-'+i);
 await tap('serve');await tap('why');await tap('clue');await tap('guide');await wait('ring');
 await tap('note-1');await tap('ring');await tap('undo');
 await tap('note-2');await tap('note-0');await tap('note-1');await shot('bells');
 await page.setViewportSize({width:844,height:390});await shot('wide-bells');
 await page.setViewportSize({width:1024,height:768});await tap('ring');await check(5);
 await page.reload();await tap('play');await tap('guide');await wait('drive');
 await tap('drive');await shot('route');await tap('rail-0-1');await tap('drive');
 await wait('skip');await page.waitForTimeout(2200);await shot('depart');await check(6);
 await tap('run');await shot('ride');await wait('again');await shot('lost');
 await page.setViewportSize({width:390,height:844});await tap('easy');
 for(const [i,lane] of [0,2,1,2,0,1].entries()){
   await page.waitForFunction(n=>document.querySelector('#passed')?.textContent.startsWith(n+' /'),i);
   await tap('lane-'+lane);if(i===0)await shot('mobile-ride');
 }
 await wait('gift');await shot('letter');await tap('gift');await check(8);await shot('ending');
 await tap('choice');await tap('send');await check(8);
 const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('copper.ninth.1')));
 assert.equal(state.ending,'send');assert.equal(state.talks,15);assert.equal(state.tea,true);console.log(state);
 await tap('roam');await tap('pause');await tap('home');
 await page.setViewportSize({width:390,height:844});await shot('phone');await tap('new');await tap('reset');await shot('mobile-room');
 await tap('log');await shot('mobile-log');await tap('close');await tap('visit-train');await wait('accept');await shot('mobile-talk');
 assert.deepEqual(errors,[]);console.log('PASS');
 }catch(e){const page=browser.contexts()[0]?.pages()[0];if(page){console.error((await page.locator('body').innerText()).slice(0,700));await page.screenshot({path:path.join(out,'failure.png')})}throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,760));process.exitCode=1});
