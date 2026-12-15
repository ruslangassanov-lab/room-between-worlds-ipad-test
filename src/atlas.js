// Local frames in metres. Decks meet level landings at z=1 and z=4.
// Height, prop bases, camera eye, touch bounds and ray tests use the same section.
(() => {
'use strict';
const {cos,sin,PI}=Math,{tau}=Mesh;
const rise={fold:-1.1,souk:.56,flats:-1.58,roof:1.9,kiln:.84,span:1.22,
  landing:-1.3,lane:1.62,loft:-1.85,vault:-.94,court:.81,dial:1.38,terminus:.45};
const clamp=(v,l,r)=>Math.max(l,Math.min(v,r));
const annex={souk:[1.1,'В булочную'],roof:[3.02,'На верхнюю террасу'],kiln:[-1.42,'В мастерскую'],
  lane:[2.73,'К почтовым ставням'],court:[1.87,'На трибуну']};
const floor=(z,t)=>rise[z]*clamp((4-t)/3,0,1)+(annex[z]?.[0]||0)*clamp((t-9)/5,0,1);
const overpass=s=>s.zone==='span'&&s.done.cross;
const extra=s=>overpass(s)?'Через стеклянный мост':annex[s.zone]?.[1];
function level(s,t){
  if(overpass(s)&&t< -5.52)return rise.span+.104+1.21*sin(clamp((-5.76-t)/(.536*29),0,1)*PI);
  return floor(s.zone,t);
}
const pins={
  fold:{skiff:[-3.84,.12],chart:[.88,-4.24],silk:[3.83,-1.27,2.1]},
  souk:{baker:[-3.88,-.72],west:[3.89,.6,1.85],kite:[.1,-4.11,2],case:[-.76,16.9]},
  flats:{east:[-4.1,-1.57,1.8],survey:[0,-4.55],rill:[3.88,.1]},
  roof:{singer:[-3.83,.56],relay:[.05,-4.39,1.97],score:[1.16,17.42]},
  kiln:{smith:[3.97,.25],press:[-.34,-4.42],stamp:[-1.32,16.89]},
  span:{skiff:[3.88,-1.1],cross:[.02,-4.5],horn:[-4.11,.25,1.8]},
  landing:{boat:[-3.99,-1],charter:[.48,-4.21],post:[3.81,.48]},
  lane:{scribe:[3.8,.26],lights:[.41,-4.3,1.95],cat:[-3.87,-.37],mail:[-.69,16.57]},
  loft:{singer:[-3.89,.52],sight:[-.21,-4.28],bill:[3.92,-.94]},
  vault:{scribe:[-4.09,.47],registry:[0,-4.5],stub:[3.91,.73],ledger:[-4.11,4.3]},
  court:{boat:[-3.86,.42],sort:[0,-4.42],silk:[3.96,-1.56,2.13],code:[.89,17.1]},
  dial:{keeper:[4.11,-.39],film:[.14,-4.21],shard:[-3.89,.5]},
  terminus:{seed:[-3.96,.1],point:[0,-4.28],wire:[3.81,-.65],keeper:[-3.84,4.09],silk:[3.98,4.08,2.28]}
};
const layout=s=>overpass(s)?{skiff:pins.span.skiff,cross:[1.84,-4.5],horn:[0,-16.77,1.9]}:pins[s.zone];
const targets=s=>Object.fromEntries(Object.entries(layout(s)).map(([k,[x,z,y]])=>{
  const human=Passage.speakers.includes(k);
  return [k,[x,level(s,z)+(y||(human?1.49:1.27)),z,human?.53:.74,human?.81:.66,.58]];
}));
function pose(s,id='approach'){
  const zone=s.zone,h=rise[zone],at=(x,z)=>[x,level(s,z)+1.62,z];
  const high=['kiln','dial','terminus','roof','lane'].includes(zone);
  if(id==='approach'){
    const [x,t]=({souk:[.83,6.35],flats:[-1.44,6.42],kiln:[1.13,5.68],lane:[-.31,6.38],
      court:[1.29,5.45],vault:[-1.51,5.61],loft:[1.15,6.66],dial:[.42,6.41]})[zone]||[-.32,7.36];
    return View.look(at(x,t),[0,h+(high?2.54:1.76),-3.8],62);
  }
  if(id==='pass'){
    if(overpass(s))return View.look(at(.08,-12.95),[0,h+2.01,-16.77],64);
    if(annex[zone])return View.look(at(-.21,12.92),[0,annex[zone][0]+1.46,17.13],64);
  }
  if(id==='rise')return View.look(at(.08,-1.22),[0,h+2.17,-5.7],65);
  if(id==='turnback'&&annex[zone])return View.look(at(-.15,5.81),[0,annex[zone][0]+1.88,16.54],62);
  if(id==='turnback')return View.look(at(-.46,-1.8),[0,2.4,8.2],63);
  if(id==='closeup'&&s.preview){
    // Leave the lever in the foreground with the dial and rails visible behind it.
    return View.look(at(-.56,.86),[-.12,h+2.18,-6.8],59);
  }
  if(id==='closeup'&&s.panel){
    const t=targets(s)[s.panel].slice(0,3),[x,,z]=t;
    const eye=z>10?at(x*.47,z-2.78):Math.abs(x)>2?at(x*.34,z+.96):at(x*.72,z+3.26);
    return View.look(eye,t,54);
  }
  const i=id==='left'?-1:1;
  return View.look(at(-i*.65,5.46),[i*4,1.48+h*.51,1.59],64);
}
function walk(s,cam,x,z){
  const next=cam.slice();
  next[2]=clamp(z,overpass(s)?-15.31:-2.38,annex[s.zone]?15.43:7.86);
  const half=next[2]< -2.6?.87:next[2]>8.64&&next[2]<14.32?1.39:2.86;
  next[0]=clamp(x,-half,half);
  next[1]=level(s,next[2])+1.62;
  next[4]=clamp(next[4],-.7,.58);
  return next;
}
function floorHit(s,cam,ray){
  for(let i=1;i<=88;i++){
    const d=i*.18;
    if(cam[1]+d*ray[1]<=level(s,cam[2]+d*ray[2]))return d;
  }
  return 16;
}
const key=s=>['beyond-'+s.zone,...Object.keys(s.done).filter(k=>s.done[k]),s.wind,s.names,s.reply,s.ending,
  s.read.filter(k=>Passage.location(k)===s.zone).join('.'),s.preview,
  s.zone==='terminus'&&s.boards.seed.join('')+s.boards.wire.join('')+s.boards.point.join('')].join(',');
const motion=ms=>({drift:[sin(ms*.0004)*.68,sin(ms*.0013)*.14,0],
  walkby:[sin(ms*.0006)*.79,0,0],motes:[.22*sin(ms*.0006),.17*sin(ms*.001),0]});
function studio(host){
  const s=host.passage,z=s.zone,h=rise[z],noon=Passage.desert(z);
  const m=Mesh.workshop(),{box,post,rod,quad,tri,ball,line,glow,shadow,group}=m;
  const rand=Mesh.random(327+Object.keys(rise).indexOf(z)*77);
  const cream=0xffedb2,gold=0xf5ab47,coral=0xe0453e,teal=0x187883,ink=0x24203d,mint=0x79ffee;
  const wood=noon?0x9c4842:0x552c48;
  const on=(x,y,t)=>[x,y+level(s,t),t];
  const lamp=(x,y,t,r=.12,c=cream)=>{
    ball(x,y,t,r,r,r,c,1,7);glow(x,y,t+r,r*5.7,c,.55);
  };
  function ring(x,y,t,r,w,c,e=.15,n=24){
    line(Array.from({length:n+1},(_,i)=>[x+r*cos(tau*i/n),y+r*sin(tau*i/n),t]),w,c,e,5);
  }
  function rope(a,b,dip,flags=false){
    let prev=a;
    for(let i=1;i<=12;i++){
      const v=Mesh.mix(a,b,i/12);v[1]-=dip*sin(i*PI/12);
      rod(prev,v,.021,wood,.021,4);
      if(flags){
        const p=Mesh.mix(prev,v,.42);p[1]-=.4+.27*rand();p[2]+=.28;
        tri(prev,p,v,[cream,teal,coral,gold][i%4],.24);
      }
      prev=v;
    }
  }
  function floorboards(){
    const woodDeck=['fold','span','landing','loft','terminus'].includes(z);
    const c=({souk:0xc88154,flats:0xf9bd72,roof:0x68b4ad,kiln:0xbd5540,lane:0x29496a,
      court:0x753554,dial:0x272542,terminus:0x463150})[z]||(woodDeck?(noon?0xc47743:0x74435b):noon?0xf9b978:z==='vault'?0x37536b:0x443765);
    // Broad landings, stepped spine, side pavement, inlaid brass strips.
    const width=z==='span'?4.83:5.48;
    function slab(a,b,y,col){
      box(0,y-.32,(a+b)/2,width*2,.64,b-a,col);
      for(const i of [-1,1]){
        box(i*width,y-.24,(a+b)/2,.17,.59,b-a,wood);
        if(!['flats','lane','roof','vault','souk'].includes(z))for(const x of [1.32,1.49])box(i*x,y+.009,(a+b)/2,.044,.024,b-a,gold,.4);
      }
    }
    for(const [a,b,y] of [[-5.62,1,h],[4,9,0]]){
      slab(a,b,y,c);
      if(z==='flats'){
        // Outcrops of glass sand, embedded in a solid crossing.
        for(let i=0;i<82;i++){
          const x=rand()*10-5,t=a+rand()*(b-a);
          box(x,y+.011,t,.04+rand()*.713,.014,.036,i%7?0xffde8a:teal,.35,.08*sin(i));
          if(i%11===0)glow(x,y+.037,t,.32,cream,.52);
        }
        continue;
      }
      const n=woodDeck?15:7;
      for(let j=0;j<n;j++){
        const t=a+(b-a)*j/n,w=(b-a)/n;
        box(0,y+.004,t,width*2,.009,.022,wood,.44);
        if(woodDeck){
          for(let l=0;l<5;l++)box((rand()-.5)*9,y+.012,t+w*rand(),.28+rand()*.83,.009,.012,wood,.3);
        }else for(let i=-3;i<=3;i++){
          const x=i*1.52+(j%2?.54:-.15);
          box(x,y+.005,t+w*.5,.019,.012,w,wood);
          if(rand()>.46)box(x+.5,y+.006,t+w*.47,.88,.01,w*.71,noon?0xffce8c:0x645175,.14,.015);
        }
        for(const i of [-1,1]){
          const x=i*(woodDeck?2.38:1.98);
          box(x,y+.018,t+w*.5,.154,.032,.154,gold,.54,.785);
        }
      }
      if(z==='souk'||z==='lane'||z==='vault'){
        box(0,y+.024,(a+b)*.5,2.75,.035,b-a,z==='vault'?ink:z==='souk'?0xba2b40:0x15666c);
        for(let i=0;i<12;i++){
          const t=a+(b-a)*(i+.5)/12;
          for(const j of [-1,1])box(j*1.161,y+.047,t,.187,.014,.187,i%2?gold:cream,.42,.785);
          if(i%3===1){
            box(0,y+.043,t,.704,.015,.704,cream,.41,.785);
            box(0,y+.057,t,.512,.015,.512,z==='souk'?teal:0x8c3354,.31,.785);
            box(0,y+.07,t,.203,.016,.203,gold,.34);
          }
        }
      }
      if(z==='roof'||z==='dial'){
        const t=(a+b)*.5;
        for(const [w,C] of [[1.87,gold],[1.75,ink],[1.48,teal]])post(0,y+.013,t,w,.06-.024*w,C,w,16,.22);
        for(let j=0;j<12;j++){
          const u=tau*j/12;
          tri([.354*cos(u-.51),y+.067,t+.354*sin(u-.51)],[1.45*cos(u),y+.067,t+1.45*sin(u)],[.354*cos(u+.51),y+.067,t+.354*sin(u+.51)],j%2?gold:cream,.68);
        }
      }
      for(const x of [-4.3,4.3])box(x,y-3.26,(a+b)/2,.69,6.21,b-a-.2,wood);
    }
    for(let i=0;i<12;i++){
      const y=h*(1-(i+.5)/12),t=1+i*.25;
      slab(t,t+.25,y,c);
      if(['souk','lane','vault'].includes(z))box(0,y-.066,t+.01,2.75,.195,.25,z==='vault'?ink:z==='souk'?0xba2b40:0x15666c);
      box(0,y+.031,t+.216,6.34,.018,.042,woodDeck?gold:z==='flats'?mint:wood,.26);
      for(const sign of [-1,1])box(sign*3.1,y+.018,t+.12,.106,.036,.13,i%3?gold:mint,.84);
    }
    for(const i of [-1,1]){
      const x=i*3.32;
      for(const t of [1,2.5,4]){
        const y=floor(z,t);
        post(x,y-.19,t,.083,.98,wood,.063,7);
        lamp(x,y+.81,t,.09,noon?cream:mint);
      }
      rod([x,h+.7,1],[x,.7,4],.052,gold);
      for(const t of [-5.23,-2.53,.61,4.3,6.37,8.7]){
        const y=floor(z,t);
        post(i*width,y-.43,t,.14,1.31,wood,.096,7);
        post(i*width,y+.72,t,.139,.11,gold);
      }
    }
    if(annex[z]){
      const [H]=annex[z],stone=noon?0xc47743:0x583857;
      for(let j=0;j<20;j++){
        const t=9.125+j*.25,y=level(s,t);
        box(0,y-.123,t,3.8,.244,.25,stone);
        box(0,y+.004,t-.10,3.67,.019,.04,noon?gold:mint,.47);
        for(const i of [-1,1])if(!(j%4)){
          post(i*1.79,y-.24,t,.079,1.13,ink);
          lamp(i*1.79,y+.9,t,.103,noon?cream:mint);
        }
      }
      for(const i of [-1,1]){
        rod([i*1.79,.784,9],[i*1.79,H+.784,14],.053,gold);
        post(3.21*i,H-6.7,17.01,.36,9.82,wood,.14,8);
        crowd(2.42*i,H,16.48+i*.34,2+i);
        rope([i*3.23,H+2.86,17.04],[0,H+3.18,18.42],.24,true);
        lamp(i*3.21,H+3.21,17.01,.162);
      }
      box(0,H-.288,16.49,7.22,.576,5.04,stone);
      for(let j=0;j<14;j++)box(0,H+.009,14.18+j*.357,7.18,.023,.039,wood);
      if(z==='lane'||z==='souk'||z==='kiln'){
        box(0,H+1.26,18.53,7.03,2.52,.47,z==='lane'?ink:wood);
        for(let i=0;i<9;i++){
          const x=(i-4)*.737;
          box(x,H+1.64,18.264,.57,.971,.154,i%2?teal:coral);
          box(x,H+1.64,18.142,.268,.702,.109,i%2?cream:gold,.77);
          box(x,H+2.69,17.66,.745,.16,2.58,i%2?teal:cream);
          if(z==='souk')ball(x,H+1.017,17.998,.247,.118,.15,gold,.3,7);
        }
      }
    }
    for(const [k,[x,t]] of Object.entries(layout(s))){
      if(k!=='silk')shadow(x,level(s,t)+.075,t+.04,1.078,.817,.76);
    }
  }
  function person(k,x,y,t){
    const palette={
      skiff:[teal,cream,0x985442],singer:[0x30659f,coral,0xb05d44],baker:[coral,cream,0xd38758],
      rill:[0x173b58,0xffac20,0xa65f50],smith:[0x5c3051,0x35d5b9,0x814031],
      scribe:[0x2d6171,0xe66b68,0xefa371],boat:[0x973447,mint,0x82423b],keeper:[0x165461,0xe69539,0xd5996f]
    };
    if(k==='silk'){Scenes.silk(m,x,y+pins[z][k][2],t,.91,'');return;}
    if(noon){
      m.group('sheer');
      quad([x-.31,y+.07,t+.132],[x+.34,y+.07,t+.132],[x+1.66,y+.07,t-.562],[x+.798,y+.07,t-.683],0x592943,.35);
      m.group();
    }
    const [coat,scarf,skin]=palette[k],w=k==='baker'?.48:k==='keeper'?.39:.35;
    const part=Actors.rig(m,k,k==='keeper'?'lev':'');
    const hands=()=>part('carry',[x,y+1.23,t]);
    const raised=(k==='singer'&&s.wind)||(k==='skiff'&&s.done.kite)||(k==='boat'&&s.done.cat)||(k==='scribe'&&s.names);
    for(const i of [-1,1]){
      part();
      const a=x+i*.162,j=i===1&&raised?.28:0;
      ball(a,y+.095,t+.046,.131,.102,.198,ink,0,7);
      post(a,y+.11,t,.108,.54,0x402643,.123,7);
      hands();
      rod([x+i*.25,y+1.23,t],[x+i*(w+.118),y+.77+j,t+.14],.133,coat,.102,8);
      rod([x+i*(w+.118),y+.77+j,t+.14],[x+i*w,y+1.01+j*2,t+.38],.113,coat,.099,8);
      ball(x+i*w,y+1.02+j*2,t+.38,.105,.118,.101,skin,0,8);
    }
    part();
    post(x,y+.38,t,w,.9,coat,.252,12);
    post(x,y+.4,t,w+.015,.075,scarf,w+.008,12);
    post(x,y+.764,t,w*.9,.099,ink,w*.878,12);
    for(let i=0;i<3;i++)ball(x,y+.91+.118*i,t+w*.802,.034,.034,.027,gold,.5,6);
    ball(x,y+1.266,t,.358,.141,.32,scarf,0,10);
    line([[x+.17,y+1.28,t+.25],[x+.25,y+1.05,t+.344],[x+.16,y+.71,t+.41]],.068,scarf);
    part('head',[x,y+1.288,t]);
    ball(x,y+1.612,t,.367,.386,.333,k==='keeper'?0xa4a4b8:ink,.04,12);
    ball(x,y+1.555,t+.077,.32,.294,.307,skin,.18,12);
    for(const i of [-1,1]){
      ball(x+i*.129,y+1.604,t+.35,.064,.083,.045,ink,.2,9);
      ball(x+i*.121,y+1.635,t+.391,.021,.022,.017,cream,.92,6);
      ball(x+i*.222,y+1.497,t+.287,.058,.029,.031,0xed795a,.27,7);
      ball(x+i*.33,y+1.517,t+.101,.066,.094,.069,skin,.12,7);
      ball(x+i*.345,y+1.413,t+.111,.039,.079,.04,gold,.55,7);
      if(k==='keeper'||k==='scribe')ring(x+i*.132,y+1.601,t+.414,.114,.017,gold,.61,12);
    }
    ball(x,y+1.52,t+.38,.047,.048,.053,skin,.13,7);
    line([[x-.082,y+1.447,t+.357],[x,y+1.425,t+.366],[x+.078,y+1.451,t+.359]],.014,ink);
    if(k==='keeper'){
      ball(x,y+1.333,t+.287,.224,.146,.119,0xd3c2b9,.32,10);
      for(const i of [-1,1])ball(x+i*.099,y+1.464,t+.382,.117,.05,.052,0xf5dfc2,.24,7,-.21*i);
      post(x,y+1.866,t,.39,.066,ink,.4,14);post(x,y+1.909,t,.28,.306,coat,.324,12);
      post(x,y+1.96,t,.303,.064,gold,.311,12);
      ring(x,y+2.057,t+.316,.119,.022,gold,.7,12);
      hands();post(x-w,y+.986,t+.515,.124,.234,cream,.16,10);
      post(x-w,y+1.22,t+.515,.136,.01,wood);
      for(let j=0;j<3;j++)line([[x-w+.05*j,y+1.23,t+.51],[x-w+.05*j-.04,y+1.31,t+.5],[x-w+.05*j,y+1.43,t+.52]],.012,cream,.72);
    }else if(k==='baker'){
      post(x,y+1.79,t,.348,.31,cream,.294,10);
      for(let i=-1;i<=1;i++)ball(x+.216*i,y+2.098-.069*i*i,t,.237,.245,.233,cream,.05,9);
      hands();box(x,y+.885,t+.463,.98,.047,.28,wood);
      for(const i of [-1,0,1])ball(x+i*.279,y+1.017,t+.464,.141,.124,.161,gold,.25,8);
    }else if(k==='rill'){
      ring(x,y+1.58,t+.306,.437,.056,gold,.44);
      ring(x,y+1.58,t+.315,.37,.025,teal);
      post(x,y+1.93,t,.172,.177,gold,.11,8);
      line([[x,y+2.06,t],[x+.53,y+2.38,t],[x+.51,y+.42,t-.34]],.053,ink);
    }else if(k==='scribe'||k==='boat'){
      post(x,y+1.79,t,.461,.194,coat,.274,12);
      for(const i of [-1,1]){
        ball(x+i*.246,y+2.049,t,.103,.341,.118,scarf,.4,8,-i*.38);
        lamp(x+i*.37,y+2.395,t,.049);
      }
      if(k==='scribe'){
        hands();box(x,y+1.024,t+.468,.624,.413,.073,coral);
        box(x,y+1.039,t+.514,.51,.317,.044,cream);
      }else{hands();line([[x-w,y+1,t+.4],[x-.58,y+2.49,t+.4],[x-.91,y+2.37,t+.4]],.029,gold);}
    }else{
      for(let i=0;i<3;i++)ball(x,y+1.84+i*.101,t,.441-i*.047,.176,.377-i*.022,i===1?coat:scarf,.11,10,i%2?.13:-.13);
      ball(x,y+1.926,t+.39,.078,.115,.041,gold,.6,8);
      if(k==='singer'){
        for(let i=0;i<4;i++)ball(x+.16+i*.056,y+2.275,t,.063,.193+.056*i,.046,i%2?gold:coral,.25,7,-.48);
      }else if(k==='smith'){
        hands();rod([x-w,y+.94,t+.437],[x-w-.22,y+1.87,t+.414],.036,ink);lamp(x-w-.22,y+1.883,t+.414,.143,gold);
      }else post(x,y+2.1,t,.097,.238,gold,0,7);
    }
    part();
  }
  // Far citizens have no separate fingers, faces, or texture cost.
  function crowd(x,y,t,j=0){
    const c=[teal,coral,0x713351,0x38549b,0xda812c][j%5],r=.18+rand()*.1,a=1+rand()*.39;
    post(x,y,t,r,a,c,.122,6);
    post(x,y+a*.76,t,r*.81,.095,gold,r*.7,6);
    // All independently voiced residents, including the two levels of
    // the bridge, the five annexes and the low boat beside the landing.
    const near=Talk.resident(z,x,y,t);
    const part=Actors.rig(m,near);
    if(near)part('head',[x,y+a-.02,t]);
    ball(x,y+a+.081,t,r*.82,.23,r*.86,noon?0x743c42:ink,.03,6);
    post(x,y+a+.218,t,r*1.14,j%2?.22:.11,noon?cream:c,.048,7);
    for(const i of [-1,1])box(x+i*.067,y+a+.104,t+r*.8,.041,.046,.039,cream,.94);
    if(near){
      part();
      if(j%2)part('wave',[x,y+a*.73,t]);
    }
    if(j%2)rod([x,y+a*.73,t],[x+r*1.47,y+a*(j%3?.98:1.28),t+.138],.073,c,.045,5);
    if(near)part();
  }
  function page(x,y,t,book=false,copied=false){
    post(x,y,t,.487,.184,wood,.401,8);post(x,y+.114,t,.234,.792,wood,.143,7);
    box(x,y+.945,t,1.205,.149,.71,gold);
    for(const i of [-1,1]){
      const X=x+i*.264,dir=t>10?-1:1;
      box(X,y+1.312,t,.537,.706,.126,book?coral:ink,0,i*.16);
      box(X,y+1.325,t+.075*dir,.479,.637,.043,copied?mint:cream,.59,i*.16);
      for(let l=0;l<5;l++)box(X,y+1.515-.084*l,t+.12*dir,l%2?.361:.258,.025,.02,l===0?coral:wood,.52,i*.16);
      post(x+i*.56,y+.98,t,.05,.774,gold,.052,7);
      lamp(x+i*.56,y+1.749,t,copied?.13:.073,copied?mint:cream);
    }
    glow(x,y+1.29,t+.166,.95,gold,.27);
  }
  return {s,h,z,m,host,rand,noon,on,pins:layout(s),person,lamp,ring,crowd,page,rope,floorboards,cream,gold,coral,teal,ink,mint,wood};
}
function build(host){
  const a=studio(host);
  a.floorboards();
  const settings=(a.noon?Scenes.dunes:Scenes.lanterns)(a);
  for(const [k,[x,t]] of Object.entries(a.pins)){
    const pos=a.on(x,0,t);
    if(k==='keeper')a.m.group('lev',true);
    if(Passage.speakers.includes(k))a.person(k,...pos);
    if(k==='keeper')a.m.group();
    if((Passage.docs.includes(k)&&!['west','east'].includes(k))||k==='ledger')a.page(...pos,k==='ledger',a.s.read.includes(k));
  }
  // The fragment stays pinned until the buried chart is resolved, even after reload.
  if(a.z==='fold'&&!a.s.read.includes('chart')&&!a.s.done.survey){
    a.m.group('fragment',true);
    a.m.tri([.62,.37,-4.01],[1.19,.28,-4.01],[.71,-.12,-3.91],a.cream,.94);
    a.m.tri([.71,-.12,-3.91],[1.19,.28,-4.01],[1.24,-.05,-4.01],a.gold,.99);
    a.m.line([[.69,.29,-3.98],[.78,.125,-3.928],[1.06,.196,-3.953]],.021,0xc9373b,.8);
    a.lamp(.91,.25,-3.89,.062,a.coral);
    for(let i=0;i<3;i++)a.lamp(.03+i*.83,-1.01,-3.31+i*.45,.081,a.mint);
    a.m.group();
  }
  return {...settings,data:a.m.finish()};
}
// Optional overlay in world space. Keep the host's furniture builders untouched.
function signals(host,base){
  const s=host.passage,m=Mesh.workshop(),{box,line,ball,glow,post}=m;
  const Layout=RoomPlan.layout;
  const [x,y,t]=Layout.ice,[u,v,w]=Layout.book,[a,,c]=Layout.red;
  const gold=0xffbc49,blue=0x5dfff1;
  if(s.done.survey)for(let i=-1;i<=1;i++){
    const f=i*.144;
    line([[x-.04,y+.041,t],[x-.046,y+.155,t+f*.42],[x-.054,y+.223,t+f]],.007,gold,.99);
    ball(x-.054,y+.223,t+f,.026,.047,.03,blue,1,7);glow(x-.09,y+.223,t+f,.122,gold,.66);
  }
  if(s.names){
    box(u-.047,v+.044,w-.02,.222,.014,.128,s.names==='seal'?0xffd9a1:blue,.85,-.13);
    for(const i of [-1,1])line([[u-.15,v+.053,w+i*.054-.02],[u-.052,v+.054,w-.021],[u+.056,v+.054,w+i*.054-.02]],.003,0xa24250);
    post(u-.047,v+.056,w-.02,.019,.011,0xd53549);
  }
  if(s.wind){
    for(let i=0;i<2;i++){
      const X=Layout.cabinet[0]-Layout.cabinet[3]/2+.066,T=c-.54+i*.89,Y=Layout.cabinet[1]+Layout.cabinet[4]*.5;
      const lit=!i||s.ending==='ride',light=s.wind==='fair'?gold:blue;
      post(X,Y,T,.047,.084,0x563147,.026);
      post(X,Y+.082,T,.045,.099,lit?light:0x493450,.041,8,lit?1:.1);
      post(X,Y+.178,T,.062,.07,0xbe4a47,0,8);
      if(lit)glow(X-.05,Y+.129,T,.26,light,.8);
    }
  }
  if(s.ending){
    const arcColor=s.ending==='ride'?blue:s.ending==='stay'?0xff7566:gold;
    for(let j=0;j<21;j++){
      const angle=Math.PI*j/20,X=a-.086,Y=RoomPlan.hotspots.pane2[1]+.27*sin(angle),T=c-.089+.43*cos(angle);
      ball(X,Y,T,.012,.014,.012,arcColor,1,6);glow(X,Y,T,.061,arcColor,.57);
    }
  }
  const add=m.finish(),data={...base.data};
  // Keep the large static room buffers shared when adding a souvenir.
  for(const [k,extra] of Object.entries(add))data['souvenir_'+k]=extra;
  return {...base,data};
}
globalThis.Atlas={extra,level,walk,floorHit,targets,pose,motion,key,signals,build};
})();
