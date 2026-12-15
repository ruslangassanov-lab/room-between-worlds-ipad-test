/* Integration for this room's embedded glTF 2.0 data. Load after mesh.js and view.js. */
(() => {
  'use strict';
  function parse(bytes) {
    const file=new DataView(bytes);
    const word=i=>file.getUint32(i,true), end=20+word(12), bin=end+8;
    if(word(0)!==0x46546c67 || word(4)!==2 || word(8)!==bytes.byteLength ||
       word(16)!==0x4e4f534a || word(end+4)!==0x004e4942 || word(end)+bin!==bytes.byteLength)
      throw Error('Invalid room GLB');
    const g=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,end-20)));
    const data=Object.create(null), anchors=Object.create(null), nodes=Object.create(null);
    const axles=[],batches=[], lengths=Object.create(null), offsets=Object.create(null);
    const channel=new Float32Array(256);
    for(let i=0;i<256;i++){
      const v=i/255;
      channel[i]=v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055;
    }
    function attr(idx,ArrayType,n,comp){
      const a=g.accessors[idx], v=g.bufferViews[a.bufferView];
      if(v.buffer!==0 || a.componentType!==comp || v.byteStride || a.sparse ||
        a.count*n*ArrayType.BYTES_PER_ELEMENT!==v.byteLength)throw Error('Unsupported room stream');
      return new ArrayType(bytes,bin+(v.byteOffset||0)+(a.byteOffset||0),n*a.count);
    }
    // Retain every triangle. Static mesh nodes share one VBO, movers and sheer stay separate.
    const split=new Set(['train','sheer']);
    function visit(i,parent,branch){
      const node=g.nodes[i], k=node.name;
      if(nodes[k]||node.rotation||node.matrix||node.scale)throw Error('Unexpected room transform');
      const o=(node.translation||[0,0,0]).map((v,j)=>v+parent[j]);
      nodes[k]=o;
      if(k.startsWith('hot_'))anchors[k.slice(4)]=o;
      const key=k==='rabbit'||k==='phones'?
        Actors.key('rabbit','plush',Mesh.plus(nodes.rabbit,[0,.184,0]),'',-1.812):
        branch==='train'?'train':split.has(k)?k:'solid';
      if(node.mesh!==undefined) for(const prim of g.meshes[node.mesh].primitives){
        batches.push({prim,key,o,k});
        lengths[key]=(lengths[key]||0)+g.accessors[prim.indices].count*10;
      }
      for(const child of node.children||[])visit(child,o,key);
    }
    for(const i of g.scenes[g.scene].nodes)visit(i,[0,0,0],null);
    for(const k of Object.keys(lengths)){
      data[k]=new Float32Array(lengths[k]); offsets[k]=0;
    }
    for(const {prim,key,o,k} of batches){
      const a=prim.attributes, m=g.materials[prim.material], mat=m.pbrMetallicRoughness;
      const xyz=attr(a.POSITION,Float32Array,3,5126), normal=attr(a.NORMAL,Float32Array,3,5126);
      const color=attr(a.COLOR_0,Uint8Array,4,5121), indices=attr(prim.indices,Uint16Array,1,5123);
      const dst=data[key];
      // Negative tags reserve the fourth channel for reflective surfaces in the room shader.
      const e=m.alphaMode==='BLEND'?mat.baseColorFactor[3]:m.name==='frost'?-3:
        mat.metallicFactor>.4?-2:m.emissiveFactor?.length?1:m.name==='Lacquer'?-1:0;
      let j=offsets[key];
      for(let t=0;t<indices.length;t++){
        const vi=indices[t], v=vi*3, c=vi*4;
        if(v>=xyz.length)throw Error('Index outside room mesh');
        dst[j++]=xyz[v]+o[0];dst[j++]=xyz[v+1]+o[1];dst[j++]=xyz[v+2]+o[2];
        dst[j++]=normal[v];dst[j++]=normal[v+1];dst[j++]=normal[v+2];
        dst[j++]=channel[color[c]];dst[j++]=channel[color[c+1]];dst[j++]=channel[color[c+2]];
        dst[j++]=e;
      }
      // Merge contiguous left/right primitives into one draw per moving axle.
      // Node origins are exported at wheel centres, with the rail on the XZ plane.
      if(key==='train'&&/^wheel/.test(k)){
        const [,y,z]=o,last=axles.at(-1),start=offsets[key]/10;
        if(last&&last.end===start&&last.y===y&&last.z===z)last.end=j/10;
        else axles.push({start,end:j/10,y,z,r:y-nodes.train[1]});
      }
      offsets[key]=j;
    }
    return {world:0,haze:0x9a95aa,sky:0x39314f,fog:.023,data,nodes,anchors,axles};
  }

  function effects(base,plan,s={}){
    const m=Mesh.workshop(), {glow,line,rod,box,shadow,group}=m;
    const h=base.anchors;
    for(const k of ['bed','cabinet','chair','wardrobe','fold','bag','shelf','kitchen','desk']){
      const [x,,z,w,,d]=plan.layout[k];shadow(x,.002,z,w*.88,d*.75,.47);
    }
    shadow(-1.401,.002,-1.521,.47,1.14,.42);
    shadow(.436,.085,.055,.315,.255,.34);
    shadow(.217,.013,1.025,.282,.186,.32);
    shadow(.4,.738,-2.31,.24,.14,.4);
    shadow(1.48,.740,.422,.25,.183,.47);
    shadow(1.52,.740,1.121,.189,.706,.46);
    shadow(1.336,.740,1.11,.099,.6,.35);
    const [ix,iy,iz]=h.ice, [x,y,z]=h.arch, [lx,ly,lz]=h.headlight;
    const awake=s.ice||s.tuned||s.sent;
    const blue=0xb6f8ff, amber=0xffb54a, dark=0x34304a;
    const at=(a,r,dx=0)=>[x-dx,y+.01+r*Math.sin(a),z+r*Math.cos(a)];
    group('signal');
    for(let j=0;j<2;j++){
      const r=.292+j*.056,arc=[[x,y-.338,z+r]];
      for(let i=0;i<=24;i++)arc.push(at(i*Math.PI/24,r));
      arc.push([x,y-.338,z-r]);line(arc,.011,dark,.24);
      if(awake)line(arc.map(([a,b,c])=>[a-.012,b,c]),.004,j?blue:amber,1);
    }
    for(let j=0;j<=16;j++){
      const a=Math.PI*j/16;rod(at(a,.274),at(a,.363),.009,dark,.009,5);
    }
    for(const sign of [-1,1]){
      for(let j=0;j<5;j++)box(x,y-.05-.066*j,z+sign*.32,.017,.016,.096,dark);
      line([[x,y-.34,z+sign*.32],[x,y-.23,z+sign*.191],[x,y-.186,z+sign*.096]],.009,dark);
    }
    const fork=[[ix-.025,iy-.017,iz+.100],[ix-.027,iy-.042,iz+.184],
      [ix+.037,iy-.04,iz+.223],[x-.03,y+.299,z-.258],at(Math.PI*.69,.345,.013)];
    line(fork,.0048,awake?amber:blue,1,6);
    for(const [a,b,c] of fork.slice(1,3))line([[a,b,c],[a-.012,b+.036,c+.026]],.004,blue,1);
    for(const [a,b,c] of [fork[0],fork[2]])glow(a-.028,b,c,.088,blue,.25);
    // First clue: motivated cool light attached to the physical foil, not a HUD arrow.
    const seeking=!s.ice&&!s.tuned&&!s.sent;
    glow(ix-.057,iy,iz,seeking?.255:.184,0x70d6ff,seeking?.23:.09);
    if(seeking){
      glow(ix-.071,iy+.008,iz,.108,0xbcecff,.29);
      for(const [dy,dz] of [[.107,0],[.063,.09],[-.054,.098],[-.098,-.017],[-.051,-.091],[.063,-.086]]){
        glow(ix-.074,iy+dy,iz+dz,.032,0xd7faff,.25);
      }
      // A tiny transient second corona is shown only by the optional intro.
      glow(ix-.076,iy,iz,.176,0xc3eeff,.28,'iceintroglow');
    }
    for(let i=0;i<5;i++){
      const dz=.171-.019*i;
      box(x-.002,y-.225+.011*i,z,.014,.006,2*dz,dark,.31);
    }
    // A shadow of the red engine below the three signal lights, seen head on.
    if(awake){
      group('ghost',true);
      const disk=(u,v,r,color,e=0,depth=.027)=>{
        rod([x-depth,y+u,z+v],[x-depth-.008,y+u,z+v],r,color,r,16,e);
      };
      box(x-.018,y-.086,z,.02,.157,.18,0xa82230,.65);
      box(x-.02,y-.009,z,.02,.02,.209,0xe04436,.74);
      box(x-.024,y+.014,z,.018,.036,.053,dark);
      box(x-.024,y+.035,z,.018,.011,.078,dark);
      for(const sign of [-1,1]){
        box(x-.035,y-.049,z+sign*.057,.01,.044,.036,amber,1);
        disk(-.158,.071*sign,.029,dark);
        disk(-.158,.071*sign,.012,amber,1,.038);
      }
      disk(-.097,0,.068,0xe36838,.25,.041);
      disk(-.097,0,.061,dark,.2,.05);
      disk(-.097,0,.023,amber,1,.061);
      glow(x-.08,y-.097,z,.119,amber,.55);
      for(const p of [at(.5*Math.PI,.32,.034),at(Math.PI,.32,.034),at(0,.32,.034)])glow(...p,.213,amber,.35);
      group('signal');
      // Three lights and a brass rail rising from the wall shadow.
      for(let i=-1;i<=1;i++){
        const center=[x-.034,y+.15-.04*Math.abs(i),z+.087*i];
        rod(center,[x-.052,center[1],center[2]],.025,i?blue:amber,.025,10,1);
        glow(x-.055,center[1],center[2],.104,i?blue:amber,.34);
      }
      for(const sign of [-1,1])line([[x-.012,y-.34,z+sign*.32],[x-.014,y-.23,z+sign*.191],[x-.014,y-.186,z+sign*.096]],.005,amber,1);
    }
    if(awake||s.focus==='clock'){
      // The room hands stay frozen. A separate light tells time on the tram dial.
      const [cx,cy,cz]=h.clock, dial=cz+.058;
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6,dx=Math.sin(a),dy=Math.cos(a);
        const point=r=>[cx+dx*r,cy+.002+dy*r,dial];
        const on=j===(s.hour??3);
        rod(point(on?.008:.064),point(.074),on?.004:.002,on?0x274862:dark,.002,5,.9);
        if(on){
          m.ball(...point(.065),.009,.009,.009,blue,1,7);
          glow(...point(.065),.037,blue,.58);
        }
      }
    }
    for(let i=0;i<3;i++)if(s.lights&(1<<i)){
      const [u,v,w]=h['pane'+i],count=[1,3,2][i];
      box(u+.022,v-.009,w,.004,.064,.05,0x682b25);
      for(let j=0;j<count;j++){
        box(u+.017,v-.009,w+((j+.5)/count-.5)*.05,.004,.059,.05/count-.005,0xffdb79,1);
      }
      glow(u-.03,v,w,.141,amber,.44);
    }
    glow(lx,ly,lz-.009,(s.tuned||s.sent)?.088:.047,amber,awake?.54:.38,'headglow');
    if(awake)glow(lx,ly,lz-.012,.027,0xffdf8f,.59,'headglow');
    for(let i of [-1,1])for(let j of [-1,1])glow(.005+i*.12,2.16,-.069+j*.096,.282,0xffc880,.18);
    // Points describe the impossible branch from the hanging foil down into the arch.
    const path=[...fork,at(Math.PI*.5,.345,.013),at(Math.PI*.28,.345,.013),
      at(0,.345,.013),[x-.025,y-.338,z+.32],[x-.027,y-.186,z+.096]];
    glow(0,0,0,.159,0x86edff,.72,'sparkglow');
    if(awake){
      for(const key of ['tile1','tile2','tile3','tile4']){
        const [u,,v]=h[key];
        glow(u,.018,v,.155,0x68f9ff,.31);
      }
    }
    if(Quest.reward(s,'room.loop')){
      // The alarm clock projects the pattern onto the underside of the ceiling.
      const ceiling=plan.layout.shell[4]-.028;
      const stars=[[-.54,-.27],[-.44,-.38],[-.37,-.29],[-.18,-.34],[-.14,-.46],[-.05,-.27],[-.11,-.09],
        [.018,.037],[.16,.07],[.28,-.022],[.47,-.047],[.54,-.171],[.427,-.209]];
      const pt=([a,b])=>[.37+a,ceiling,-2.13+b];
      line(stars.map(pt),.004,0xffbb43,.95);
      for(const q of stars){
        m.ball(...pt(q),.025,.014,.025,0xfff1a4,1,7);
        glow(...pt(q),.117,0xffbe55,.72);
      }
      const bag=[[.014,.061],[.231,.061],[.231,.258],[.014,.258],[.014,.061]];
      line(bag.map(pt),.008,0x91fcff,1);
      glow(...h.clock,.288,0xffc971,.64);
    }
    return {...base,path,data:{...base.data,...m.finish()}};
  }

  function motion(s={},progress){
    const z=progress==null?(s.sent?-.095:s.tuned?-.063:s.routed?-.028:0):-Math.max(0,Math.min(.095,progress));
    return {train:[0,0,z],headglow:[0,0,z],sparkglow:false,iceintroglow:false};
  }
  function targets(plan,s={}){
    const h=plan.hotspots, move=motion(s).train[2];
    const hit=(name,u,v,w)=>[...h[name],u,v,w];
    const out={ice:hit('ice',.069,.158,.165),shadow:hit('arch',.046,.404,.37),
      radio:hit('rabbit',.15,.22,.141),floor:hit('track',.36,.031,.353),
      clock:hit('clock',.111,.131,.069),book:hit('book',.143,.064,.108),
      safe:hit('safe',.073,.107,.079),door:hit('door',.4,1,.081),
      train:hit('train',.064,.083,.301),castle:hit('fort',.114,.291,.452)};
    out.train[2]+=move;return out;
  }
  function clear(plan,x,z,r=.116){
    const shell=plan.layout.shell;
    if(!Number.isFinite(x+z)||Math.abs(x)>shell[3]/2-r||Math.abs(z)>shell[5]/2-r)return false;
    for(const [u,,v,w,,d] of plan.collision){
      const a=Math.max(0,Math.abs(x-u)-w/2),b=Math.max(0,Math.abs(z-v)-d/2);
      if(a*a+b*b<r*r)return false;
    }
    return true;
  }
  function walk(plan,cam,x,z){
    const next=cam.slice(),dist=Math.hypot(x-cam[0],z-cam[2]);
    if(!Number.isFinite(dist)||dist>20)return next;
    const count=Math.ceil(dist/.035)||1,dx=(x-cam[0])/count,dz=(z-cam[2])/count;
    for(let i=0;i<count;i++){
      if(clear(plan,next[0]+dx,next[2]))next[0]+=dx;
      if(clear(plan,next[0],next[2]+dz))next[2]+=dz;
    }
    return next;
  }
  globalThis.RoomGLB={parse,effects,motion,targets,walk,clear};
})();
