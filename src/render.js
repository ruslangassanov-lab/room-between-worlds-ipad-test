// Self-contained WebGL 1. Static world geometry is uploaded once per scene revision.
(() => {
  'use strict';
  const vertex=`
  attribute vec3 pos, normal;
  attribute vec4 pigment;
  uniform mat4 joint;
  uniform float jointMode, lampScale;
  uniform mat4 vp;
  uniform vec3 eye, right, up, haze, offset, axle;
  uniform float fog, world, clay, moonlit;
  uniform mediump float mode;
  varying lowp vec4 tint;
  varying mediump vec2 uv;
  void main(){
    vec3 p=pos+offset, n=normal;
    if(axle.z!=0.){
      float c=cos(axle.z), s=sin(axle.z);
      mat2 roll=mat2(c,s,-s,c);
      p.yz+=roll*(pos.yz-axle.xy)-(pos.yz-axle.xy);
      n.yz=roll*n.yz;
    }
    uv=normal.xy;
    // A soft neck for the single-piece rabbit. Its feet remain in the GLB rest pose.
    float weight=1.;
    if(jointMode!=0.){
      if(jointMode>1.5)weight=smoothstep(.86,.95,pos.y);
      p+=((joint*vec4(pos,1.)).xyz-pos)*weight;
    }
    if(mode>1.5 && mode<2.5) p+=(right*uv.x+up*uv.y)*normal.z*lampScale;
    gl_Position=vp*vec4(p,1.);
    vec3 v=eye-p;
    float depth=length(v);
    float mist=smoothstep(0.0,1.0,clamp(depth*fog,0.0,1.0));
    if(mode>.5 && mode<2.5){
      tint=vec4(pigment.rgb,pigment.a*(1.-mist));
      return;
    }
    if(pigment.a>1.5){
      tint=vec4(pigment.rgb,1.);
      if(pigment.a>2.5)tint.rgb=mix(haze,pigment.rgb,smoothstep(-.13,.46,normalize(p).y));
      return;
    }
    vec3 base=mix(pigment.rgb,vec3(.78),clay);
    if(jointMode!=0.)n=mix(n,mat3(joint)*n,weight);
    vec3 shade, spec=vec3(0.);
    float edge=pow(1.-clamp(dot(n,normalize(v)),0.,1.),3.);
    if(world<.5){
      vec3 bulb=vec3(.005,2.185,-.069)-p;
      vec3 windowLight=vec3(-.016,1.58,-2.82)-p;
      float warm=(.25+max(0.,dot(n,normalize(bulb))))/(1.+.27*dot(bulb,bulb));
      float blue=(.17+max(0.,dot(n,normalize(windowLight))))/(1.+.22*dot(windowLight,windowLight));
      float floorAO=.68+.32*smoothstep(-.1,.54,p.y);
      // Warm ceiling bounce, cool glazing and a small pool of reflected brass light.
      vec3 amber=vec3(.91,.606,.309)*(1.-.52*moonlit);
      vec3 sky=vec3(.28,.537,.92)*(1.+.19*moonlit);
      shade=(vec3(.426,.398,.504)+n.y*vec3(.11,.11,.123)+warm*amber+blue*sky)*floorAO;
      shade+=vec3(.096,.081,.055)*max(0.,2.4-abs(p.x)-abs(p.z)*.62)*max(0.,n.y);
      vec3 lamp=vec3(1.295,.87,.82)-p;
      shade+=vec3(.48,.215,.056)*(.2+max(0.,dot(n,normalize(lamp))))/(1.+18.*dot(lamp,lamp));
      if(pigment.a<0.){
        float metal=step(1.5,-pigment.a),foil=step(2.5,-pigment.a);
        vec3 refl=reflect(-normalize(v),n);
        float glint=pow(max(0.,dot(refl,normalize(bulb))),13.);
        float gleam=pow(max(0.,dot(refl,normalize(windowLight))),8.);
        spec=(vec3(.99,.78,.51)*glint+vec3(.54,.79,1.)*gleam)*(.11+.26*metal+.21*foil);
        spec+=foil*(vec3(.22,.31,.41)+edge*.23);
      }
    }else{
      vec3 key=normalize(vec3(-.57,.82,-.37));
      float moon=max(0.,dot(n,key));
      shade=vec3(.51,.481,.628)+moon*vec3(.254,.42,.55)+vec3(.16,.095,.07)*max(n.x,0.);
      shade+=.18*max(0.,n.y);
      if(world<1.5){
        vec2 delta=vec2(abs(p.x)-3.266,mod(p.z+.56,3.876)-1.938);
        shade+=vec3(.54,.249,.078)*max(n.y,0.)/(1.+dot(delta,delta));
      }
      float lamp=1./(1.+.58*dot(p-vec3(0.,2.,-1.),p-vec3(0.,2.,-1.)));
      shade+=lamp*vec3(.44,.268,.095);
      if(world>1.5)shade+=vec3(-.11,.03,.10);
      if(world>2.5 && world<3.5){
        float sun=max(0.,dot(n,normalize(vec3(-.66,.86,.54))));
        float bounce=max(n.x,0.)+.3*max(-n.y,0.);
        shade=vec3(.69,.64,.76)+sun*vec3(.61,.55,.37)+bounce*vec3(.21,.105,.04);
      }else if(world>4.5){
        float torch=1./(1.+.102*depth*depth);
        shade=vec3(.31,.36,.62)+vec3(.26,.39,.45)*max(0.,n.y);
        shade+=vec3(.91,.55,.31)*torch*(.38+.62*max(0.,dot(n,normalize(v))));
      }else if(world>3.5){
        float rim=max(0.,dot(n,normalize(vec3(.48,.63,-.52))));
        vec3 delta=vec3(abs(p.x)-4.,p.y-2.6,mod(p.z+1.,4.)-2.);
        float fire=1./(1.+.32*dot(delta,delta));
        shade=vec3(.44,.49,.79)+rim*vec3(.19,.42,.49)+fire*vec3(.73,.34,.11);
        shade+=lamp*vec3(.7,.44,.17)+.13*max(0.,n.y);
      }
    }
    vec3 light=base*shade+edge*vec3(.052,.073,.092);
    light=mix(light,base,clamp(pigment.a,0.,1.)*(1.-clay))+spec*(1.-clay);
    light*=mix(vec3(1.),vec3(.844,.944,1.13),moonlit*(1.-clay));
    tint=vec4(mix(light,haze,mist),mode>2.5?pigment.a:1.);
  }`;
  const fragment=`
  precision mediump float;
  varying lowp vec4 tint;
  varying mediump vec2 uv;
  uniform mediump float mode;
  void main(){
    vec4 c=tint;
    if(mode>.5 && mode<2.5){
      float a=max(0.,1.-dot(uv,uv));
      c.a*=a*a;
      if(mode>1.5)c.a*=a*a;
    }
    gl_FragColor=c;
  }`;
  function create(gl){
    const program=gl.createProgram();
    function attach(type,src){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src); gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader); gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,vertex);
    attach(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const U={},A=['pos','normal','pigment'].map(k=>gl.getAttribLocation(program,k));
    for(const k of ['vp','eye','right','up','haze','fog','world','offset','axle','mode','clay','moonlit'])U[k]=gl.getUniformLocation(program,k);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    A.forEach(i=>gl.enableVertexAttribArray(i));
    for(const k of ['joint','jointMode','lampScale'])U[k]=gl.getUniformLocation(program,k);
    const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
    let draws=[],settings;
    // Props live only for one shot. Keep the world resident, including on skip.
    function batch(id,floats,source){
      const buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,floats,gl.STATIC_DRAW);
      const mode=id==="sheer"?3:id.endsWith('mist')?1.75:id.endsWith('shadow')?1:id.endsWith('glow')?2:0;
      return {id,buffer,source,count:floats.length/10,mode};
    }
    function props(data={}){
      draws=draws.filter(d=>{
        if(d.prop)gl.deleteBuffer(d.buffer);
        return !d.prop;
      });
      for(const [id,floats] of Object.entries(data))draws.push({...batch(id,floats,null),prop:true});
      draws.sort((a,b)=>a.mode-b.mode);
    }
    function upload(scene){
      const {world,haze,sky,fog}=scene;
      settings={world,haze,sky,fog,axles:scene.axles};
      // Effect changes leave the immutable model VBOs resident.
      const old=new Map();
      for(const d of draws){
        if(d.source&&d.source===scene.data[d.id])old.set(d.id,d);
        else gl.deleteBuffer(d.buffer);
      }
      draws=Object.entries(scene.data).map(([id,floats])=>{
        if(old.has(id))return old.get(id);
        const draw=batch(id,floats,world===0?floats:null);
        draw.joint=Actors.parse(id);
        return draw;
      }).sort((a,b)=>a.mode-b.mode);
    }
    function draw(cam,w,h,motion={},clay=false,moonlit=false){
      const {vp,eye,right,up}=View.frame(cam,w,h);
      gl.viewport(0,0,w,h);
      gl.clearColor(...Mesh.rgb(settings.sky),1);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(U.vp,false,vp);
      for(const [key,value] of Object.entries({eye,right,up,haze:Mesh.rgb(settings.haze)}))gl.uniform3fv(U[key],value);
      gl.uniform1f(U.fog,settings.fog);
      gl.uniform1f(U.world,settings.world);
      gl.uniform1f(U.clay,clay?1:0);
      gl.uniform1f(U.moonlit,moonlit?1:0);
      let mode=-1,lastJoint;
      for(const d of draws){
        const j=d.joint,owner=j?.parent||d.id;
        const walker=j?.walking;
        if(motion[owner]===false||clay&&d.mode===2||
           walker&&(!motion.actors?.walker||motion.actors.walker.hidden))continue;
        const joint=j&&Actors.transform(j,motion.actors)||identity;
        if(lastJoint!==joint){
          gl.uniformMatrix4fv(U.joint,false,joint);
          gl.uniform1f(U.jointMode,joint===identity?0:j.part==='plush'?2:1);
          lastJoint=joint;
        }
        if(d.mode!==mode){
          mode=d.mode;
          gl.uniform1f(U.mode,mode);
          gl.depthMask(mode===0);
          if(mode===0)gl.disable(gl.BLEND);
          else{gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,mode===2?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);}
        }
        if(mode===2)gl.uniform1f(U.lampScale,Actors.lamp(d.id,motion.actors));
        gl.uniform3fv(U.offset,motion[owner]||[0,0,0]);
        gl.bindBuffer(gl.ARRAY_BUFFER,d.buffer);
        A.forEach((a,i)=>gl.vertexAttribPointer(a,i===2?4:3,gl.FLOAT,false,40,i*12));
        if(d.id==='train'&&settings.axles&&motion.train?.[2]){
          let start=0;
          for(const a of settings.axles){
            if(start<a.start)gl.drawArrays(gl.TRIANGLES,start,a.start-start);
            gl.uniform3fv(U.axle,[a.y,a.z,motion.train[2]/a.r]);
            gl.drawArrays(gl.TRIANGLES,a.start,a.end-a.start);
            gl.uniform3fv(U.axle,[0,0,0]);
            start=a.end;
          }
          if(start<d.count)gl.drawArrays(gl.TRIANGLES,start,d.count-start);
        }else gl.drawArrays(gl.TRIANGLES,0,d.count);
      }
    }
    return {upload,draw,props};
  }
  globalThis.Render={create,vertex,fragment};
})();
