// Presentation only. All cuts are selected from accepted journal edges.
// One Stage clock samples absolute poses. No timers, inputs, saves or audio here.
(() => {
  'use strict';
  const {look,ease,poses}=View,{mix,plus,sub,tau}=Mesh;
  const {sin,cos,PI}=Math;
  const gold=0xffb647,cream=0xffedb5,mint=0x75fff2,red=0xc9373b,ink=0x212441;
  const zero=[0,0,0];
  const ramp=(t,a,b)=>ease(Math.max(0,Math.min(1,(t-a)/(b-a))));
  function arc(a,b,t,h){
    const p=mix(a,b,t);
    p[1]+=4*t*(1-t)*h;
    return p;
  }
  const actor=(id,v)=>({[id]:v,[id+'glow']:v,[id+'shadow']:v});
  function props(make){
    return ()=>{
      const m=Mesh.workshop();
      make(m);
      return m.finish();
    };
  }
  function star(m,id,r,c=cream){
    m.group(id,true);
    m.ball(0,0,0,r,r,r,c,1,9);
    m.glow(0,0,r,r*6,c,.7);
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      m.rod(zero,[r*1.94*cos(a),r*1.94*sin(a),0],r*.23,c,0,5,1);
    }
  }
  function clockHand(m){
    m.group('hand',true);
    m.rod([0,.27,0],[0,2.4,0],.062,ink,.028,8);
    m.rod([0,.29,0],zero,.14,ink,0,6);
    m.rod([0,.34,-.07],[0,.34,.07],.112,gold,.112,10,.88);
    m.rod([0,.34,.071],[0,.34,.09],.063,red);
    m.glow(0,.34,.1,.48,red,.58);
  }
  // The missing piece is recognisable on both sides of the chapter break.
  function corner(m){
    m.group('corner',true);
    m.tri([-.3,.2,0],[.27,.11,0],[-.21,-.29,.1],cream,.94);
    m.tri([-.21,-.29,.1],[.27,.11,0],[.32,-.22,0],gold,.99);
    m.line([[-.23,.12,.028],[-.14,-.045,.082],[.14,.026,.057]],.021,red,.8);
    m.glow(0,0,.1,.52,gold,.46);
  }
  // Closed C1 camera spline inside the navigable aisle. Endpoints share
  // the exact gameplay pose. Duplicated end tangents ease to rest.
  const entrance=poses.entrance;
  const tour=[
    entrance,
    look([.01,1.56,1.16],[-.54,.82,-1.16],67),
    look([-.13,1.53,.03],[.22,1.16,-2.29],63),
    look([.094,1.37,-.92],[.89,1.39,-1.76],62),
    look([.16,1.52,-.65],[1.31,1.64,-.59],62),
    look([.09,1.32,.19],[1.36,1.09,.77],58),
    look([.19,1.15,1.04],[1.36,.98,.79],54),
    look([.14,1.39,1.91],[1.19,1.16,.41],64),
    entrance
  ];
  function flight(t){
    if(t<=0||t>=1)return entrance.slice();
    const u=t*(tour.length-1),i=Math.floor(u),v=u-i;
    const a=tour[i],b=tour[i+1];
    return a.map((n,j)=>{
      const m=i?(b[j]-tour[i-1][j])*.5:0;
      const k=tour[i+2]?(tour[i+2][j]-n)*.5:0;
      return n+(b[j]-n)*ease(v)+v*(1-v)*(m*(1-v)-k*v);
    });
  }
  const opening=[
    'До полуночи минута. Из игрушечного поезда доносится твой голос: «Не дай наступить Новому году».',
    'Чтобы узнать, что случилось, найди три улики и разгадай шифр поезда.'
  ];
  const overview=()=>({
    id:'overview',duration:6400,impact:.52,
    summary:opening.join(' '),captions:opening,
    frame(t){
      const offset=RoomGLB.motion();
      // One gentle highlight as the camera passes the bookcase. Never flashes on Continue.
      offset.iceintroglow=t>.41&&t<.55?[0,0,0]:false;
      return [flight(t),offset];
    }
  });

  // Distances in room units, measured from the exported chassis and lamp.
  const coupling=look([1.095,.936,.665],[1.343345,.807,.869],39);
  const exhaust=props(m=>{
    // Diffuse vapour above the stack, two sizes of glowing cinders at rail level.
    for(let i=0;i<5;i++){
      m.group('puff'+i,true);
      for(const x of [-1,0,1])m.glow(.009*x,.006*x*x,0,.017+.004*i,0xc6ebff,.46,'mist');
    }
    for(let i=0;i<3;i++){
      m.group('coal'+i,true);
      for(let j=0;j<4;j++){
        const z=j*.008,y=(j%3)*.002;
        m.rod([0,y,z],[0,y+.001,z+.004],.0009,cream,.0003,4,1);
        m.glow(0,y,z,.009,gold,.57);
      }
    }
  });
  function fire(distance,t){
    const motion=RoomGLB.motion({},distance);
    const [x,y,z]=Room.geometry().nodes.train;
    for(let i=0;i<5;i++){
      const u=(t-i*.108)/.57;
      motion['puff'+i+'mist']=u<0||u>=1?false:
        [x-.022*u,y+.119+.113*u,z-distance+.044+.079*u*u];
    }
    for(let i=0;i<3;i++){
      const u=(t-.055-i*.17)/.29;
      Object.assign(motion,actor('coal'+i,u<0||u>=1?false:
        [x-.028-.035*u,y+.002+.048*u*(1-u),z-distance+.045+.036*i+.062*u]));
    }
    return motion;
  }
  // The headlamp becomes a full-size aperture. A brass envelope on the
  // sliding gates splits at its fold and the mail blows out onto the quay.
  function threshold(m,z){
    for(const d of [-1,1]){
      m.group('leaf'+d,true);
      m.box(d*1.1,1.16,z,2.2,3.8,.092,0x144358,.52);
      for(let j=0;j<7;j++){
        m.box(d*(.15+j*.3),1.16,z+.047,.279,3.67,.019,0x196071,.34);
      }
      for(const x of [.027,.54,.598,1.13])m.box(x*d,1.16,z+.062,.024,3.8,.018,gold,.74);
      for(const y of [.64,1.68])m.box(d*1.1,y,z+.065,2.2,.036,.023,0xc97948,.8);
      // One half-envelope per leaf, including its half of the wax seal.
      m.box(d*.202,1.16,z+.078,.396,.47,.026,cream,.92);
      for(const y of [.94,1.38])m.rod([0,1.12,z+.099],[d*.396,y,z+.099],.014,0xbc6835,.014,6,.86);
      for(let j=0;j<12;j++){
        const point=k=>[d*.111*sin(k*PI/12),1.12+.111*cos(k*PI/12),z+.12];
        m.tri([0,1.12,z+.124],point(j),point(j+1),red,.91);
      }
      m.glow(d*.074,1.12,z+.139,.26,gold,.24);
    }
  }
  const gates={
    room:()=>{
      // A tiny railway inside the lamp. The rings and the tracks at the
      // entrance of the full-size tunnel share this vanishing point.
      const m=Mesh.workshop();
      m.group('lens',true);
      m.rod([0,0,.002],zero,.012,ink,.012,32,.93);
      const ring=(r,z,w,c)=>{
        const arc=Array.from({length:33},(_,i)=>[r*cos(i*PI/16),r*sin(i*PI/16),z]);
        m.line(arc,w,c,.96,5);
      };
      ring(.0115,-.0002,.0011,gold);
      for(let j=0;j<4;j++){
        const r=.0092*(.64**j),z=-.002+.00045*j;
        ring(r,z,.00025,j>1?cream:mint);
        for(const d of [-1,1]){
          m.ball(d*r*.86,0,z,.00049,.00086,.00042,cream,1,6);
          m.glow(d*r*.86,0,z-.0005,.003,gold,.82);
        }
      }
      for(const d of [-1,1])m.rod([0,0,-.0004],[d*.005,-.009,-.0024],.00006,gold,.00038,5,1);
      m.glow(0,0,-.001,.005,gold,.94);
      return {...exhaust(),...m.finish()};
    },
    tunnel:props(m=>{
      threshold(m,-21.95);
      const rng=Mesh.random(17);
      for(let i=0;i<2;i++){
        m.group('sleet'+i,true);
        for(let j=0;j<138;j++){
          const x=(rng()>.5?-1:1)*(.39+rng()*.91),y=rng()*3.8,z=6-rng()*26;
          m.rod([x,y,z],[x+.009,y-.028,z+.05+i*.045],.009,0xc4faff,.001,3,.94);
        }
      }
      m.group('bezel');
      for(const [z,r,c] of [[6.24,.85,red],[6.04,.74,ink],[5.87,.71,gold]]){
        const ring=Array.from({length:33},(_,i)=>[r*cos(i*PI/16),1.16+r*sin(i*PI/16),z]);
        m.line(ring,.109,c,.77,7);
      }
    }),
    city:props(m=>{
      threshold(m,6.55);
      for(let i=0;i<5;i++){
        m.group('letter'+i,true);
        const point=(x,y)=>[x,y+.32*x*sin(i*2),x*cos(i*2)*.7];
        m.quad(point(-.15,-.095),point(.15,-.095),point(.15,.095),point(-.15,.095),cream,.96);
        m.line([point(-.15,.095),point(0,-.021),point(.15,.095)],.008,0xb36a40,.8);
        m.ball(0,-.021,.008,.024,.024,.012,red,.82,6);
      }
    })
  };
  function crossing(t,initial){
    if(t<.32){
      const u=t/.32,k=ramp(u,.025,.97);
      const distance=-initial+(RoomPlan.safeTravel+initial)*ramp(u,0,.76);
      const lamp=plus(RoomPlan.hotspots.headlight,[0,0,-distance]);
      const eye=mix(coupling.slice(0,3),plus(lamp,[0,0,-.042]),k);
      eye[2]-=.062*sin(PI*k);
      const target=mix([1.343345,.807,.869],lamp,ramp(u,0,.7));
      const motion=fire(distance,u);
      const reveal=ramp(u,.64,.91);
      Object.assign(motion,actor('lens',reveal?plus(lamp,[0,0,.003-.011*reveal]):false));
      if(reveal>.65)motion.headglow=false;
      return ['room',look(eye,target,39+7*k),motion];
    }
    if(t<.71){
      const u=(t-.32)/.39;
      // Ease the last few sleepers to a stop on the exact same envelope.
      const z=7.96-29.06*(ease(u)+.35*u*(1-u)**2);
      const bank=sin(PI*u)**2;
      const eye=[.11*bank,1.16-.58*bank,z];
      const aim=[0,1.16-.51*bank,z-5];
      return ['tunnel',look(eye,aim,46+18*ramp(u,0,.26)-8*ramp(u,.77,1)),
        {sleet0:[.05*u,-.83*u,0],sleet1:[-.12*u,-1.62*u,0]}];
    }
    const u=(t-.71)/.29,open=ramp(u,.01,.58);
    const motion={};
    for(const d of [-1,1])Object.assign(motion,actor('leaf'+d,open===1?false:[2.38*d*open,0,0]));
    for(let i=0;i<5;i++){
      const v=(u-.22-i*.058)/.53;
      const dest=i===2?[2.17,.82,2.36]:[(i%2?1:-1)*(3+i*.6),2.6+i*.38,-1.4];
      motion['letter'+i]=v<0||v>=1?false:arc([(i%2?1:-1)*.41,1.02+i*.067,6.27],dest,v,.26+i*.14);
    }
    return ['city',View.tween(look([0,1.16,7.4],[0,1.16,2.4],56),poses.quay,ramp(u,.12,1)),motion];
  }

  // Follow the page from the book to Skoba's raised hand. The same geometry
  // stays in the archive and is reconstructed directly from the signed ticket.
  const lectern=[-4.11,1.38,4.58],hand=[-3.74,.64,.94];
  function destination(privateMail,j){
    return privateMail?[-3.13+j*.55,1.15+.18*(j%2),.08]:[-4.82+j*.89,2.09,.04];
  }
  function registerShot(privateMail){
    return {
      duration:2100,impact:.475,summary:privateMail?
        'Скоба запечатала имена. Конверты уходят с площади на галёрку.':'На вывесках проступили имена. С площади теперь можно пройти в переулок.',
      props:props(m=>{
        m.group('pageTurn',true);
        envelope(m,0,0,0,.81,false);
      }),
      frame(t){
        const motion={},take=ramp(t,.02,.49),u=ramp(t,.04,.69);
        Object.assign(motion,actor('pageTurn',t<.49?arc(lectern,hand,take,.92):false));
        for(let j=0;j<4;j++){
          const target=destination(privateMail,j),s=ramp(t,.45+j*.072,.747+j*.072);
          const pos=privateMail?arc(hand,target,s,.57):plus(target,[0,2.67*(1-s),0]);
          Object.assign(motion,actor('dispatch'+j,s?sub(pos,target):false));
        }
        const eye=mix([-3.22,1.91,5.93],[-3.19,1.1,2.77],ramp(t,0,.62));
        eye[0]+=1.17*sin(PI*ramp(t,0,.62));
        const target=mix(arc(lectern,hand,take,.92),privateMail?[-3.13,.91,.59]:[-3.55,1.34,.39],ramp(t,.39,.87));
        return [look(eye,target,49+14*u),motion];
      }
    };
  }
  function envelope(m,x,y,z,k,sealed=true){
    m.box(x,y,z,.69*k,.412*k,.05,cream,.94);
    m.line([[x-.331*k,y+.189*k,z+.03],[x,y-.021*k,z+.031],[x+.331*k,y+.189*k,z+.03]],.014,0xa34338,.8);
    if(sealed)m.rod([x,y,z+.03],[x,y,z+.087],.068,red,.062,10,.79);
    m.glow(x,y,z+.07,.66*k,sealed?mint:gold,.34);
  }
  const shots={
    frostMail:{
      duration:2230,impact:.73,summary:'Почтовый вагон пробился сквозь снег. На перроне вспыхнула гирлянда.',
      props:props(m=>{
        for(let i=0;i<5;i++)star(m,'bulb'+i,.067,i%2?mint:cream);
      }),
      frame(t){
        const k=ramp(t,0,.81),z=-5.4*(1-k);
        const motion={...actor('mailcar',[0,0,z]),flurries:[.56*t,-.86*t,0]};
        for(let i=0;i<5;i++)Object.assign(motion,actor('bulb'+i,
          t>.59+.058*i?[2.67+.35*i,2.25+.046*(i-2)**2,z-.25]:false));
        return [look(mix([.3,1.76,3.87],[2.12,1.63,3.37],k),[3.378,1.49,z-1.11],56),motion];
      }
    },
    portal:{
      duration:2440,impact:.55,summary:'Тень снежинки открыла арку. Гудки поезда — короткий, аккорд, долгий.',
      props:props(m=>{
        const [x,y,z]=RoomPlan.hotspots.arch;
        for(let i=0;i<3;i++){
          m.group('rim'+i,true);
          for(let j=0;j<9;j++){
            const a=(i*9+j)*PI/26;
            m.ball(x-.038,y+.01+.318*sin(a),z+.318*cos(a),.009,.009,.009,cream,1,6);
            if(j%2)m.glow(x-.054,y+.01+.318*sin(a),z+.318*cos(a),.097,gold,.64);
          }
        }
      }),
      frame(t,to,path){
        const k=ramp(t,0,.53),q=k*(path.length-1),i=Math.min(Math.floor(q),path.length-2);
        const spark=mix(path[i],path[i+1],q-i);
        const p=ramp(t,.37,.81)-ramp(t,.83,1);
        const eye=mix([.47,1.76,-.77],[.75,1.48,-.19],ramp(t,0,.9));
        const aim=mix([1.25,1.8,-.867],[1.55,1.493,-.30],ramp(t,.04,.48));
        const offsets={...RoomGLB.motion(),sparkglow:k<1?spark:false,...actor('ghost',[.145*(1-ramp(t,.29,.49))-.225*p,.043*p,0])};
        for(let j=0;j<3;j++)Object.assign(offsets,actor('rim'+j,t>.19+.095*j?zero:false));
        return [look(eye,aim,49),offsets];
      }
    },
    signal:{
      duration:1120,impact:.42,summary:'Колёса повернулись. В фаре красного поезда видна Медная пристань.',
      props:exhaust,
      frame(t){
        const start=look([1.047,.968,.612],[1.343345,.81,.938],41);
        return [View.tween(start,coupling,t),fire(.028+.035*ramp(t,0,.79),t)];
      }
    },
    dive:{duration:4900,impact:.76,sets:gates,
      summary:'Под гудок рельсы выросли. Сквозь снег — на Медную пристань! Слева у моста застрял Девятый.'},
    bridge:{
      duration:2940,impact:.374,summary:'Поперечная платформа состыковала рельсы. Девятый проехал к часам.',
      props:props(m=>{
        // Four rollers lock from the water side back to the tram.
        for(let i=0;i<4;i++){
          const z=-2.83+i*1.27;
          m.group('bolt'+i,true);
          for(const d of [-1,1]){
            m.box(d*.87,.057,z,.26,.092,.218,ink);
            m.post(d*.87,.106,z,.093,.044,gold,.074,6,.86);
            m.glow(d*.87,.17,z,.49,mint,.9);
          }
        }
        for(const d of [-1,1]){
          m.group('runner'+d,true);
          for(let j=0;j<7;j++){
            const z=.078*j;
            m.rod([0,.02,z],[0,.02,z+.069],.032-j*.003,cream,.028-j*.003,5,1);
            m.glow(0,.04,z,.36-j*.035,mint,.77);
          }
        }
      }),
      frame(t){
        const lock=ramp(t,.018,.37),roll=ramp(t,.39,.933);
        const x=-1.933*(1-lock),z=-.832-4.658*roll;
        const h=z< -2.95?.146*(1-((z+6.42)/3.47)**2):0;
        const motion={...actor('ninth',[x,h-.139,z+5.49]),traverse:[x,0,0],carriageTable:[x,0,0],
          ...actor('silk',[0,.19*sin(roll*PI),0]),relay0glow:false,
          relay1glow:lock>.95?zero:false,relay2glow:roll>.76?zero:false};
        for(let i=0;i<4;i++){
          const u=ramp(t,.33+i*.029,.399+i*.029);
          Object.assign(motion,actor('bolt'+i,[x,-.21*(1-u),0]));
        }
        for(const d of [-1,1]){
          const v=ramp(t,.33,.79),s=-2.91-6.64*v;
          Object.assign(motion,actor('runner'+d,!v||v===1?false:
            [.676*d,.135+.146*(1-((s+6.42)/3.47)**2),s]));
        }
        // Look along the seam, then follow the light down the rails from the deck.
        if(t<.407){
          const eye=mix([1.09,1.48,-5.27],[.56,.68,-4.41],lock);
          return [look(eye,[x*.54,.47,-2.16],63),motion];
        }
        const sweep=ramp(t,.43,.98);
        const eye=mix([.64,1.46,3.51],[.27,1.85,.26],sweep);
        const aim=[0,1.31+1.55*ramp(t,.66,.97),z];
        return [look(eye,aim,62-6*sweep),motion];
      }
    },
    silk:{
      duration:2220,impact:.52,summary:'В коконе горел первый огонёк. Мальчик обещал поехать с Девятым. Теперь у меня два билета.',
      props:props(m=>{
        star(m,'spark',.047);
        for(const i of [-1,1]){
          m.group('fare'+i,true);
          m.box(0,0,0,.29,.45,.04,cream,.86);
          for(let j=0;j<3;j++)m.box(0,.08-j*.058,.033,.184,.023,.02,red,.9);
          m.ball(0,-.12,.033,.06,.06,.021,0xb16a2a,.86,8);
        }
        for(const side of [-1,1]){
          m.group('shell'+side,true);
          for(let i=0;i<8;i++){
            const y=(i-3.5)*.045,r=.12*Math.sqrt(1-(y/.19)**2);
            m.ball(side*r*.49,y,0,r*.58,.039,r,i%2?mint:cream,.72,8);
          }
        }
      }),
      frame(t){
        const k=ramp(t,0,.52),opening=ramp(t,.36,.72);
        const moth=[-.81*(1-k),.46*(1-k)+.082*sin(t*8),-1.6*(1-k)];
        const p=plus([2.221,1.369,-1.69],moth);
        const eye=mix([.76,1.68,.79],[1.42,1.66,.49],ramp(t,.05,.72));
        const pos=arc(p,[2.10,1.8,-1.07],ramp(t,.46,.91),.145);
        const motion={...actor('silk',moth),...actor('spark',pos),pair:false};
        for(const d of [-1,1]){
          const u=ramp(t,.44,.88);
          motion['fare'+d]=u?arc(p,[1.892+d*.184,1.42,-.77],u,.17):false;
        }
        for(const side of [-1,1])Object.assign(motion,actor('shell'+side,plus(p,[side*.47*opening,-.31*opening,.098])));
        return [look(eye,mix(plus(p,[0,.57,0]),[2.15,1.865,-1.46],ramp(t,.21,.76)),56),motion];
      }
    },
    garden:{
      duration:2260,impact:.72,summary:'Девятый вышел из зарослей и остановился у деревянной пристани. К вагону слетелись светлячки.',
      frame(t){
        const k=ramp(t,0,.82),z=-.88-4.9*(1-k);
        const drift=[-.49*sin(t*5),.43*cos(t*5),1.28*(1-k)];
        return [look(mix([-.26,1.35,3.8],[-1.42,1.63,3.13],k),[-2.81,1.39,z+.76],58),
          {...actor('coach',[0,0,z+.88]),...actor('fireflies',drift)}];
      }
    },
    seed:{
      duration:2270,impact:.59,summary:'Семя вылетело из паруса. Стрелка часов срезала угол карты, и ветер унёс его в Дюны.',
      props:props(m=>{
        clockHand(m);corner(m);star(m,'seed',.136,mint);
        for(let j=0;j<3;j++){
          m.group('map'+j,true);
          const x=.56+j*.19,y=2.86-j*.44;
          m.line([[x,y,-4.839],[x+.23,y-.16,-4.826],[x+.19,y-.44,-4.831]],.034,red,.8);
          m.ball(x,y,-4.823,.063,.063,.041,mint,1);
          m.glow(x,y,-4.79,.28,mint,.8);
        }
      }),
      frame(t){
        const k=ramp(t,.08,.56),cut=ramp(t,.37,.59),fly=ramp(t,.59,1);
        const seed=arc([.61,1.62,-4.66],[1.48,1.13,.26],k,.66);
        const hand=[1.51,3.38-2.01*cut,-4.52];
        const scrap=arc([1.63,1.37,-4.75],[2.74,3.41,-2.61],fly,.54);
        const motion={...actor('seed',t>.79?false:seed),...actor('hand',hand),...actor('corner',scrap)};
        for(let j=0;j<3;j++)Object.assign(motion,actor('map'+j,t>.08+.1*j?zero:false));
        const eye=mix([.21,2.13,-1.47],[1.87,1.97,1.93],ramp(t,.1,.56));
        return [look(eye,mix([1,2.13,-4.73],scrap,ramp(t,.45,.93)),53),motion];
      }
    },
    pursuit:{
      duration:2680,impact:.69,summary:'Стрелка настигла клочок карты и пригвоздила его к пюпитру. На песке вспыхнули три метки.',
      props:props(m=>{
        clockHand(m);corner(m);
        for(let j=0;j<3;j++)star(m,'mark'+j,.081,mint);
      }),
      frame(t){
        const k=ramp(t,0,.67),strike=ramp(t,.41,.69);
        const scrap=arc([-.97,1.17,2.73],[.92,.17,-4.01],k,.85);
        const hand=arc([-.87,3.5,2.91],[.91,.094,-3.93],strike,.48);
        const motion={...actor('fragment',false),...actor('hand',hand),...actor('corner',scrap),drift:[t*1.9,0,0]};
        for(let j=0;j<3;j++){
          const q=ramp(t,.69+j*.045,.9+j*.043);
          Object.assign(motion,actor('mark'+j,q?arc(scrap,[.03+j*.83,-1.01,-3.31+j*.45],q,.46):false));
        }
        const eye=mix([-.31,1.94,5.87],[.24,.8,-.52],ramp(t,.06,.93));
        return [look(eye,mix(scrap,[.89,-.29,-3.92],ramp(t,.6,.96)),51),motion];
      }
    },
    parcel:{
      duration:2040,impact:.5,summary:'Посылка перелетела от лавки к Сугробу. Он подхватил её и прошёл через таможню.',
      props:props(m=>{
        star(m,'twinkle',.056);
        m.group('wrap',true);
        m.box(0,0,0,.411,.28,.284,red,.59);
        m.box(0,0,0,.073,.291,.296,cream,1);
        m.box(0,0,0,.422,.052,.296,gold,1);
        for(const i of [-1,1])m.ball(i*.065,.18,0,.083,.045,.042,gold,.94,7,i*.42);
      }),
      frame(t){
        const k=ramp(t,.05,.5),step=ramp(t,.53,.94);
        const body=[1.596*(1-step),.12*Math.abs(sin(step*PI*3)), -1.258*(1-step)];
        const box=arc([-1.89,1.49,-.61],plus([-.72,1.196,.703],body),k,1.12);
        const eye=mix([-.91,1.8,3.46],[-1.42,1.52,3.56],step);
        return [look(eye,mix([-.61,1.52,-.65],[-1.21,1.24,.42],step),55),
          {...actor('snowman',body),parcel:sub(box,[-1.89,1.49,-.61]),flurries:[t*.37,-t*.77,0],
            ...actor('wrap',box),...actor('twinkle',plus(box,[0,.18,.099]))}];
      }
    },
    landing:{
      duration:2200,impact:.66,summary:'Лодка с бумажным фонарём вошла в бухту. От её огня зажглись свечи на воде.',
      props:props(m=>{
        for(let i=0;i<5;i++){
          m.group('wick'+i,true);
          m.post(0,0,0,.085,.29,cream);
          m.ball(0,.348,0,.048,.118,.048,gold,1);
          m.glow(0,.4,0,.52,gold,.75);
        }
      }),
      frame(t){
        const k=ramp(t,.01,.84),x=6.7*(1-k);
        const motion={walkby:[x,.087*sin(t*9),0]};
        for(let i=0;i<5;i++)Object.assign(motion,actor('wick'+i,
          t>.38+.071*i?[-.84-.73*i,-2.45+.056*sin(t*7+i),-6.94]:false));
        return [look(mix([.42,3.92,-1.56],[-1.21,2.37,-2.9],k),[x-2.51,-.53,-8.7],62),motion];
      }
    },
    sign:registerShot(false),
    seal:registerShot(true),
    film:{
      duration:2660,impact:.61,
      summary:'Семь полосок сошлись. Мой голос из завтра. «Не дай наступить Новому году… во второй раз».',
      captions:['«Не дай наступить Новому году…»','«…во второй раз».'],
      props:props(m=>{
        star(m,'voice',.086);
        // Thread the torn end of the recording into the actual hub of the clock.
        for(let j=0;j<14;j++){
          m.group('loop'+j,true);
          const edge=(i,d)=>{
            const a=i/14;
            return [.14+.67*sin(a*tau*1.5)+d*.154,2.44+2.39*a+1.26*sin(PI*a),-3.87-5.15*a];
          };
          const a=edge(j,-1),b=edge(j,1),c=edge(j+1,1),d=edge(j+1,-1);
          m.quad(a,b,c,d,0x333055,.78);
          m.rod(a,d,.019,gold,.019,4,.93);m.rod(b,c,.019,gold,.019,4,.93);
          for(const v of [.15,.85])m.ball(...mix(mix(a,d,.42),mix(b,c,.42),v),.026,.03,.028,cream,1,6);
        }
      }),
      frame(t){
        const rise=ramp(t,.2,.79),u=ramp(t,.29,.8),motion={};
        for(let j=0;j<7;j++){
          const k=1-ramp(t,j*.039,j*.039+.165);
          motion['splice'+j]=[(j-3)*k*.23,k*(.61+.106*(j%3)),k*.46];
        }
        for(let j=0;j<14;j++)motion['loop'+j]=u*14>j?zero:false;
        const point=[.14+.67*sin(u*tau*1.5),2.44+2.39*u+1.26*sin(u*PI),-3.82-5.15*u];
        Object.assign(motion,actor('voice',u===1?false:point));
        // Two wings made from the offcuts in the space inside the dial.
        const spread=ramp(t,.6,.87);
        for(const i of [-1,1])Object.assign(motion,actor('offcut'+i,spread?[i*(spread-1)*1.13,0,0]:false));
        const eye=mix([.14,2.9,-1.69],[.45,3.54,-1.92],rise);
        return [look(eye,mix([.14,2.58,-4.13],[.13,4.87,-9.43],rise),48+19*rise),motion];
      }
    },
    terminus:{
      duration:2130,impact:.7,summary:'Из кольца часов подошёл Девятый. У Второго перрона загорелись два огня.',
      props:props(m=>{for(const i of [-1,1])star(m,'stop'+i,.116);}),
      frame(t){
        const k=ramp(t,0,.8),z=-6.22*(1-k);
        const motion=actor('express',[0,0,z]);
        for(const i of [-1,1])Object.assign(motion,actor('stop'+i,t>.65+i*.07?[-3.216+i*.625,.911,-5.45]:false));
        return [look(mix([-2.08,2.45,-2.08],[-2.64,1.57,-1.79],k),[-3.216,2.18-k*.75,z-6.51],58),motion];
      }
    },
    stay:{
      source:true,duration:2780,impact:.45,summary:'Ложка остановила стрелку. За завтраком Девятый подвинул Льву сахарницу.',
      props:props(m=>{
        clockHand(m);
        m.group('breakfast');
        m.post(0,-1.1,0,.22,1.03,ink,.18);
        m.post(0,-.116,0,1.04,.105,0x9a4033,1.07,24);
        m.post(0,-.042,0,1.08,.033,gold,1.08,24);
        m.post(0,-.009,0,1.03,.024,0xfcbb83,1.03,24);
        for(const x of [-.61,.61]){
          m.post(x,.013,0,.252,.029,cream,.273,16);
          m.post(x,.039,0,.128,.26,0x1d8b8b,.196,16);
          m.post(x,.29,0,.2,.022,gold,.2,16,.68);
          m.post(x,.314,0,.17,.004,0x72362c,.17,16);
          m.line([[x,.23,0],[x*1.45,.24,0],[x*1.46,.11,0],[x,.102,0]],.028,gold);
        }
        m.group('steam',true);
        for(const x of [-.61,.61])for(let i=0;i<6;i++)m.glow(x+.036*sin(i*1.8),i*.052,0,.138,cream,.34);
        m.group('spoon',true);
        m.ball(0,0,0,.169,.035,.109,cream,.87);
        m.rod([0,0,0],[.75,.066,0],.024,gold,.052,9,.83);
        m.group('sugar',true);
        m.post(0,0,0,.129,.19,red,.218,14);
        m.post(0,.18,0,.22,.025,gold,.23,14);
        for(let i=-1;i<2;i++)m.box(i*.086,.223,0,.084,.093,.092,cream,.89,i*.42);
      }),
      frame(t){
        const base=[-3.07,1.16,-3.42],k=ramp(t,.1,.45),u=ramp(t,.51,.93);
        return [look(mix([-3.08,1.94,-1.09],[-2.69,2.19,-1.51],u),[-3.18,1.65,-3.52],54),
          {breakfast:base,...actor('lev',sub([-3.77,.45,-4.32],[-3.84,0,4.09])),
            hand:plus(base,[0,1.6-1.14*k+.16*u,.12]),spoon:plus(base,[1.34*(1-ramp(t,.06,.41)),.458,.12]),
            sugar:plus(base,[.33-.58*u,.02,-.52+u*.88]),steam:plus(base,[0,.36+.17*u,0])}];
      }
    },
    dawn:{
      source:true,duration:2830,impact:.66,summary:'Поезд ушёл без Льва. Ему в руку опустился билет с оборванным краем.',
      props:props(m=>{
        m.group('ticket',true);
        m.box(0,0,0,.373,.192,.021,cream,.94);
        for(let j=-2;j<=2;j++)m.box(j*.069,.104,0,.039,.027,.02,cream,.96);
        m.box(-.129,0,.015,.013,.191,.014,red,.92);
        for(let j=-1;j<2;j++)m.box(.036,.041*j,.015,j?.132:.214,.016,.012,ink);
        m.glow(0,0,.04,.48,gold,.58);
      }),
      frame(t){
        const k=ramp(t,.09,.92),u=ramp(t,.07,.63);
        const lev=[-2.11-.08*u,.45+.039*Math.sin(PI*u*2),-4.1];
        const slip=arc([-3.216,1.82,-5.39],plus(lev,[.39,1.12,.485]),ramp(t,.19,.82),1.08);
        return [look(mix([-2.89,2.07,-.44],[-1.97,1.93,-1.82],ramp(t,.22,.98)),mix([-2.72,1.77,-4.13],plus(lev,[.16,1.43,0]),u),51),
          {...actor('express',[0,0,-12*k]),...actor('lev',sub(lev,[-3.84,0,4.09])),...actor('ticket',slip)}];
      }
    },
    ride:{
      source:true,duration:3030,impact:.54,summary:'Лев успел сесть. Двери закрылись, и Девятый увёз обоих за полночь.',
      props:props(m=>{
        for(const i of [-1,1]){
          m.group('door'+i,true);
          m.box(0,1.42,0,.84,2.03,.076,red);
          m.box(0,1.84,.041,.72,.926,.032,ink);
          m.box(0,1.84,.067,.632,.822,.024,i===1?0x30516b:cream,.92);
          if(i===1){
            m.group('second',true);
            m.box(0,1.84,.087,.632,.822,.024,mint,.96);
            m.glow(0,1.84,.13,.96,mint,.66);
            m.group('door'+i,true);
          }
          for(const y of [.5,1.28,2.39])m.box(0,y,.07,.83,.068,.047,gold,.71);
          m.post(-i*.32,.864,.12,.028,.287,gold);
          m.glow(0,1.84,.115,.81,gold,.53);
        }
        star(m,'answer',.126,mint);
      }),
      frame(t){
        const u=ramp(t,0,.36),k=ramp(t,.31,.55),z=-11*ramp(t,.57,1);
        const lev=[-2.19-1.026*u,.45+.046*Math.abs(sin(PI*3*u)),-4.1-.94*u];
        const motion={...actor('express',[0,0,z]),...actor('lev',k===1?false:sub(lev,[-3.84,0,4.09])),
          ...actor('answer',arc([-2.37,1.48,-2.5],[-3.216,1.06,-4.24+z],ramp(t,.09,.55),.46))};
        for(const i of [-1,1])Object.assign(motion,actor('door'+i,[-3.216+i*(1.16-.74*k),.12,-4.61+z]));
        Object.assign(motion,actor('second',t<.54?false:[-3.216+1.16-.74*k,.12,-4.61+z]));
        return [look(mix([-3.1,1.97,-.66],[-3.04,2.28,-2.05],ramp(t,.38,.98)),[-3.21,1.72-z*.13,-5.16+z],54),motion];
      }
    }
  };

  // Visible state stays in the same scene buffers as the mechanisms. None of
  // these groups owns a hit target, a save bit or an input handler.
  function revision(s){
    if(s.scene==='city'&&(s.read||s.memory))return [s.read,s.memory,s.keeper].join(',');
    if(s.scene==='garden')return s.garden.heard||'';
    if(s.scene==='beyond')return s.passage.read.join('.')+s.passage.preview;
    return '';
  }
  function dress(s,scene){
    if(!['city','garden','beyond'].includes(s.scene)||Tracks.kind(s)==='cave')return scene;
    const m=Mesh.workshop(),p=s.passage;
    const {box,rod,line,glow,post,ball,group}=m;
    const dark=0x203050,copper=0xc37738;
    if(s.scene==='city'){
      if(Quest.trace(s.rails).solved){
        group('carriageTable',true);
        for(let i=0;i<9;i++){
          const z=7.906-.458*(i+15);
          box(0,.026,z,1.98,.039,.41,0x293d58,.28);
          for(const d of [-1,1]){
            box(.928*d,.059,z,.105,.034,.359,gold,.67);
            post(.93*d,.078,z,.035,.021,cream,.033,6,.86);
          }
        }
        group('rack');
        for(const z of [-2.56,.94]){
          box(-.97,.012,z,3.98,.014,.165,copper,.68);
          for(let j=0;j<20;j++)box(.915-j*.199,.022,z,.081,.014,.149,dark);
        }
        for(const d of [-1,1]){
          box(d*.676,.074,-3,.091,.087,.208,cream,.94);
          glow(d*.676,.134,-3,.37,gold,.38);
        }
      }
      if(s.read)for(let j=0;j<4;j++){
        group('letterPile'+j,true);envelope(m,-.68+j*.33,3.36+j*.112,-7.42-j*.053,1.06);
      }
      if(s.memory===3){
        group('pair');
        for(const i of [-1,1]){
          box(i*.184,1.38,-3.795,.29,.45,.04,cream,.9);
          for(let j=0;j<3;j++)box(i*.184,1.46-j*.058,-3.763,.184,.023,.02,red,.9);
          ball(i*.184,1.26,-3.762,.06,.06,.021,copper,.86,8);
        }
      }
      if(s.keeper){
        group('kept',true);
        if(s.keeper==='bell'){
          post(.59,2.73,-4.32,.236,.297,gold,.114,12,.87);
          post(.59,2.72,-4.32,.255,.063,cream,.244,12,1);
          ball(.59,2.68,-4.32,.064,.11,.064,copper,.76);
          glow(.59,2.74,-4.1,.95,gold,.71);
        }else{
          for(let j=0;j<2;j++)line(Array.from({length:25},(_,i)=>{
            const k=i/24;
            return [2.22-2*k,1.37+3.38*k-1.11*sin(k*PI)+j*.064,-1.75-5.73*k];
          }),.018,j?cream:mint,.98);
        }
      }
    }else if(s.scene==='garden'){
      const g=s.garden;
      if(g.done.shade){
        group('moonRise',true);
        const [x,y,z]=Scenes.markers.pier.shade;
        ball(x,y+1,z,.283,.283,.178,0xffd770,1,16);
        ball(x+.117,y+1.062,z+.053,.211,.211,.146,0x225871,.46,16);
        glow(x,y+1,z,.99,gold,.5);
      }
      Garden.calls.forEach(({from,beats},j)=>{
        if(!(g.heard>>j&1))return;
        const [dx,dz]=Tracks.origin(from);
        const [x,y,z]=plus(Scenes.markers[from].call,[dx,Tracks.plans.jungle.nodes[from][3],dz]);
        group('tune'+j,true);
        for(let i=0;i<3;i++){
          const n=beats[i],X=x+.33*(i-1),Y=y+.69;
          if(n===2)line([[X,Y-.09,z],[X+.094,Y,z],[X,Y+.09,z],[X-.094,Y,z],[X,Y-.09,z]],.02,cream,.9);
          else ball(X,Y,z,n?.144:.064,.065,.069,n?gold:mint,.95,9);
        }
      });
    }else{
      const z=p.zone,h=Atlas.level(p,-4);
      for(const id of p.read){
        const q=Atlas.targets(p)[id];if(!q)continue;
        group('wax',true);
        rod([q[0],q[1]+.58,q[2]],[q[0],q[1]+.58,q[2]+.16],.15,red,.133,10,.89);
        line([[-.074,0],[0,-.061],[.08,.067]].map(([x,y])=>[x+q[0],y+q[1]+.58,q[2]+.167]),.023,cream,1);
      }
      if(z==='span'&&p.wind){
        const fair=p.wind==='fair',y=Atlas.level(p,-16.77)+1.95;
        group('echo',true);
        if(fair){
          for(let j=0;j<3;j++){
            const Y=y+.69+j*.31;
            line([[-1.42,Y-.36,-16.01],[0,Y,-16.01],[1.42,Y-.36,-16.01]],.073,gold,.98);
          }
        }else{
          for(let i=-3;i<=3;i++){
            const x=i*.23;
            box(x,y,-15.58,.218,1.69-.12*i*i,.09,i%2?0x276969:0x303464,.67);
            ball(x,y-.8+.06*i*i,-15.52,.063,.078,.061,mint,.96,6);
          }
        }
      }
      if(z==='vault'&&p.names){
        const mail=p.names==='seal';
        group('beam');
        box(-3.49,mail?1.64:2.79,-.025,3.43,.092,.146,copper,.72);
        for(const x of [-5.13,-1.85])post(x,h,-.025,.064,(mail?1.7:2.85)-h,copper);
        for(let j=0;j<4;j++){
          const [x,y,t]=destination(mail,j);
          group('dispatch'+j,true);
          if(mail){
            box(x,y,t,.522,.49,.125,0x186074);
            envelope(m,x,y,t+.087,.686);
            post(x,y+.21,t,.023,1.65-y-.21,gold);
          }else{
            box(x,y,t,.769,1.23,.143,red,.77);
            box(x,y,t+.073,.676,1.13,.027,0x8a2036,.82);
            for(const i of [-1,1])box(x,y+i*.512,t+.098,.58,.034,.018,gold,.91);
            for(let i=0;i<=j;i++)box(x,y+.117*(j-2*i),t+.101,i%2?.277:.418,.083,.034,cream,1);
            glow(x,y,t+.154,.86,gold,.45);
          }
        }
      }
      if(z==='dial'&&p.done.film){
        for(const d of [-1,1]){
          group('offcut'+d,true);
          for(const i of [-1,1]){
            const a=[.13+d*.13,4.79,-8.84],b=[.13+d*(i>0?2.58:1.75),4.79+i*(i>0?1.57:1.28),-8.81];
            const c=[b[0]+d*.14,b[1]-i*1.41,-8.85];
            m.tri(a,b,c,0x23627c,.88);line([a,b,c,a],.052,mint,.97);
            ball(...mix(a,mix(b,c,.4),.7),.232,.244,.079,gold,.94,9);
          }
        }
      }
      if(z==='terminus'){
        const r=Passage.pulse(p,s.keeper);
        group('witness',true);
        for(let j=0;j<2;j++){
          const y=h+1.28+j*.55,hit=!!p.boards.seed[0]&&(j?r.back===7:r.there===4);
          box(.959,y,-4.13,.58,.393,.07,dark,.75);
          const n=j?7:4;
          for(let i=0;i<n;i++)box(.959+(i-(n-1)/2)*.07,y,-4.08,.041,hit?.226:.057,.029,hit?mint:gold,.96);
        }
        if(p.preview){
          group('trial',true);
          const ring=p.preview==='stay';
          for(let j=0;j<(r.answer&&!ring?2:1);j++){
            const x=ring?-.441:.441+j*.38;
            line(Array.from({length:25},(_,i)=>{
              const u=i/24;
              return ring?[x+.39*sin(u*tau),2.17+.39*(1-cos(u*tau)),-4.11]:
                [x+(j?.43:-.43)*u,2.17+1.06*sin(PI*u),-4.1-5*u];
            }),.051,ring?0xff7967:j?mint:gold,.99);
          }
        }
      }
    }
    const add=m.finish();
    return Object.keys(add).length?{...scene,data:{...scene.data,...add}}:scene;
  }
  const waves={
    shade:['moonRise',1,[0,-.92,0]],song:['bell',3,[0,-.19,0]],glass:['bloom',3,[0,0,-.41]],
    tags:['tag',4,[0,.77,0]],route:['canvas',1,[0,-2.39,0]],survey:['well',3,[0,-.97,0]],
    relay:['canopy',1,[0,1.55,0]],press:['casting',1,[0,-3.67,0]],cross:['span',3,[0,-1.83,0]],
    lights:['window',5,[0,0,-.56]],sight:['skyline',4,[0,-1.16,0]],registry:['hook',4,[0,-.81,0]],
    sort:['case',3,[0,0,.68]],letter:['letterPile',4,[0,-.51,-.89]],document:['wax',1,[0,.55,0]]
  };
  function reaction(a,b,cmd){
    if(!a||!cmd||a===b||a.scene!==b.scene)return;
    const p=b.passage,g=b.garden;
    if(cmd==='open'){
      if(!a.read&&b.read)return 'letter';
      if(g&&g.heard!==a.garden.heard)return 'tune'+Garden.callHere(g);
      if(p&&p.read.length>a.passage.read.length)return 'document';
    }
    if(cmd==='keep'&&b.keeper&&!a.keeper)return b.keeper;
    if(cmd==='late'&&p.reply&&!a.passage.reply)return p.reply;
    if(cmd==='late'&&p.wind&&!a.passage.wind)return p.wind;
    if(cmd==='late'&&p.preview&&!a.passage.preview)return 'trial';
    if(cmd==='late'&&a.passage.panel==='wire'&&a.passage.boards.wire.join()!==p.boards.wire.join())return 'witness';
    if(cmd==='g'||cmd==='late'){
      const k=cmd==='g'?a.garden.panel:a.passage.panel;
      if(waves[k]&&!(cmd==='g'?a.garden:a.passage).done[k]&&(cmd==='g'?g:p).done[k])return k;
    }
  }
  function sample(key,t,motion){
    const link=(name,v)=>Object.assign(motion,actor(name,v));
    if(waves[key]){
      const [name,n,v]=waves[key];
      for(let j=0;j<n;j++){
        const i=key==='lights'?n-1-j:j;
        const k=ramp(t,.51*j/n,.55+.51*j/n);
        link(name+(n>1?i:''),Mesh.mul(v,key==='song'?sin(PI*k*3)*(1-k):1-k));
      }
    }else if(key==='fair'||key==='rest'){
      link('mouth',[0,0,-.25*sin(PI*t)]);
      link('echo',key==='rest'?[0,1.78*(1-ramp(t,.1,.76)),0]:[0,-.7*(1-t),-.6*(1-t)]);
    }else if(key==='silk'||key==='bell'){
      link('kept',key==='bell'?[0,.22*sin(t*PI*4)*(1-t),0]:[0,-.18*sin(t*PI),0]);
    }else if(key==='send'){
      for(let j=0;j<4;j++){
        const u=1-ramp(t,j*.097,.69+j*.097);
        link('reply'+j,[0,-(1+j)*u,1.5*j*u]);
      }
    }else if(key==='keep')link('chair',[-.71*(1-ramp(t,0,.62)),0,0]);
    else if(key==='witness')link(key,[.29*(1-ramp(t,0,.52)),0,0]);
    else if(key==='trial')link(key,[0,-.64*(1-ramp(t,0,.73)),0]);
    else link(key,[0,-.49*(1-ramp(t,0,.76)),0]);
  }
  function discovery(k){
    return ({
      chart:'На стекле шаг стоит одну долю, на песке две. Карта в записях.',
      west:'Западное ухо · 5, 5, 10. Замеры в записях.',
      east:'Восточное ухо · 7, 3, 6. Оба замера рядом с картой.',
      score:'Площадь ждёт общий аккорд на седьмой доле. Партитура в записях.',
      stamp:'Под перчаткой пять осколков. Чёрные штифты надо оставить свободными.',
      charter:'От первого дома ток должен дойти до всех восьми. Устав в записях.',
      mail:'Ася стояла рядом со Львом. Письмо и улики в записях.',
      bill:'С галёрки высокая башня заслоняет низкие. Афиша в записях.',
      stub:'Чашку сдали на имя Льва. Корешок в записях.',
      code:'Лишь сам человек может ответить. Оттиск и задержки в записях.',
      shard:'Седьмой стук освобождает замок. Осколок в записях.'
    })[k]||'Улика в записях.';
  }
  function edge(a,b,cmd){
    if(cmd==='frostMail'&&globalThis.FrostMail?.arrived?.(a,b,cmd))return 'frostMail';
    switch(cmd){
      case 'open':
        if(!a.ice&&b.ice)return 'portal';

        break;
      case 'send':if(!a.tuned&&b.tuned)return 'signal';break;
      case 'dive':if(a.scene==='room'&&b.scene==='city'&&!a.keeper)return 'dive';break;
      case 'turn':if(!Quest.trace(a.rails).solved&&Quest.trace(b.rails).solved)return 'bridge';break;
      case 'remember':if(!a.memory&&b.memory===3)return 'silk';break;
      case 'garden':if(!a.garden&&b.garden)return 'garden';break;
      case 'g':if(!a.garden.complete&&b.garden.complete)return 'seed';break;
      case 'deliver':if(!a.sent&&b.sent)return 'parcel';break;
      case 'beyond':if(!a.passage&&b.passage)return 'pursuit';break;
      case 'late':{
        const p=a.passage,q=b.passage;
        if(!p||!q)break;
        if(!p.names&&q.names)return q.names;
        if(!p.done.film&&q.done.film)return 'film';
        if(!p.ending&&q.ending&&!p.album.includes(q.ending))return q.ending;
        if(['landing','terminus'].includes(q.zone)&&!p.visited.includes(q.zone))return q.zone;
      }
    }
  }
  function select(before,after,command){
    if(before===after||['init','restore','reset','again'].includes(command))return null;
    const id=edge(before,after,command);
    const custom=globalThis.WorldBeats?.select?.(before,after,command,id);
    if(custom)return custom;
    if(!id)return null;
    const beat={id,...shots[id]};
    // Stock cutaway when the walking world uses different coordinates.
    if(id==='frostMail')beat.set=()=>Scenes.market({...after,dispatched:false});
    if(globalThis.Tracks?.kind?.(after)){
      // The pier is already at the origin of the continuous garden.
      if(id==='seed'){
        const [x,z]=Tracks.origin('delta'),base=[x,Tracks.plans.jungle.nodes.delta[3],z];
        beat.frame=t=>{
          const [pose,motion]=shots.seed.frame(t);
          for(const [k,v] of Object.entries(motion))if(v)motion[k]=plus(v,base);
          return [[...plus(base,pose),...pose.slice(3)],motion];
        };
      }
      if(id==='parcel')beat.set=()=>Scenes.market(after);
    }
    return beat;
  }
  function cue({id,duration},phase){
    window.dispatchEvent(new CustomEvent('storybeat',{detail:{id,phase,duration}}));
  }
  globalThis.Animatics={select,cue,overview,crossing,coupling,revision,dress,reaction,sample,discovery};
})();
