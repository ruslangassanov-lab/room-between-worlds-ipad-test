// node cinema/render.cjs clock OUTPUT_DIR [--proof] [--start=N] [--end=N]
// Requires Playwright, Chrome. Output is a resumable sequence for FFmpeg.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
module.exports=async function render(name,output,opts=[]){
 const preview=opts.includes('--proof');
 const duration={clock:8,crossing:10}[name];
 if(!duration)throw Error('clock or crossing required');
 const option=(flag,d)=>Number(opts.find(s=>s.startsWith('--'+flag+'='))?.split('=')[1]??d);
 const width=option('width',preview?960:1920),height=width*9/16;
 const dir=path.join(output,name+(preview?'-proof':''));
 fs.mkdirSync(dir,{recursive:true});
 const fps=60,first=option('start',0),end=option('end',duration*fps);
 const times=preview?(name==='clock'?[.08,1.58,2.54,2.63,3.8,5.28,5.45,6.6,7.37,7.86]:
 [.06,1.6,2.32,2.55,4,6.5,6.69,7.43,8.94,9.87]):
 Array.from({length:end-first},(_,i)=>(i+first)/fps);
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
   const pg=await b.newPage({viewport:{width,height}});
   const errors=[];
   pg.on('pageerror',e=>errors.push(e.message));
   pg.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   await pg.goto(pathToFileURL(path.join(__dirname,'stage.html')).href);
   await pg.evaluate(a=>window.setupFilm(...a),[name,width,height]);
   const start=Date.now();let count=0;
   for(const time of times){
     const file=path.join(dir,String(Math.round(time*fps)).padStart(4,'0')+'.jpg');
     if(!preview&&fs.existsSync(file)&&fs.statSync(file).size>5000)continue;
     const data=await pg.evaluate(t=>takeFrame(t),time);
     if(errors.length)throw Error(errors.join('\n').slice(-2600));
     const jpg=Buffer.from(data,'base64');
     if(jpg.length<2000||jpg.readUInt16BE(jpg.length-2)!==0xffd9)throw Error('Bad JPEG '+time);
     fs.writeFileSync(file+'.part',jpg);fs.renameSync(file+'.part',file);
     if(count++===0)console.log(name,await pg.evaluate(()=>stats()));
     if(count%30===0)console.log(file,((Date.now()-start)/count).toFixed(1)+' ms/frame');
   }
   console.log(name,count,'frames',Date.now()-start,'ms');
 }finally{await b.close()}
};
if(require.main===module)module.exports(process.argv[2],process.argv[3],process.argv.slice(4)).catch(e=>{console.error(e);process.exitCode=1});
