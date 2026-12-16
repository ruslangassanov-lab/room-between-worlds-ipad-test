// Fixed-time HDR photography. The game plays the result without the off-line render cost.
window.setupFilm=(name,width,height)=>{
  const T=THREE;
  const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,powerPreference:'high-performance'});
  renderer.setSize(width,height,false);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  renderer.info.autoReset=false;
  document.body.append(renderer.domElement);
  const clip=window[name]();
  const camera=clip.camera;
  camera.aspect=width/height;
  const frame=new T.WebGLRenderTarget(width,height,{
    type:T.HalfFloatType,depthTexture:new T.DepthTexture(width,height),
    generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
  });
  const scene=new T.Scene(), flat=new T.OrthographicCamera(-1,1,1,-1,0,2);
  flat.position.z=1;
  const params={src:{value:frame.texture},zmap:{value:frame.depthTexture},lens:{value:new T.Vector4()},clock:{value:0},flash:{value:0},gain:{value:1},streak:{value:0}};
  const film=new T.ShaderMaterial({
    uniforms:params,depthWrite:false,depthTest:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
    varying vec2 v;
    uniform sampler2D src, zmap;
    uniform float clock,flash,gain,streak;
    uniform vec4 lens;
    vec3 imageAt(vec2 uv,float lod){return textureLod(src,uv,lod).rgb;}
    float depthAt(vec2 uv){
      float z=texture2D(zmap,uv).r;
      return lens.x*lens.y / (lens.y-z*(lens.y-lens.x));
    }
    void main(){
      vec2 uv=v, center=uv-.5;
      if(abs(center.y)>.435){gl_FragColor=vec4(0.,0.,0.,1.);return;}
      float d=depthAt(uv);
      float coc=clamp(abs(d-lens.z)/max(d,.09)*lens.w,0.,1.);
      float lod=clamp(3.9*coc,0.,3.9);
      vec3 c=imageAt(uv,lod)*2.;
      vec2 dir=vec2(1.,0.);
      for(int i=1;i<=8;i++){
        dir=mat2(-.737,.675,-.675,-.737)*dir;
        vec2 tap=uv+dir*vec2(.004,.0071)*coc*sqrt(float(i))+center*streak*(float(i)-4.5);
        c+=imageAt(tap,max(0.,lod-.85));
      }
      c*=.1;
      vec3 glow=imageAt(uv,4.)*.34+imageAt(uv,5.6)*.31+imageAt(uv,7.)*.35;
      vec3 shaft=imageAt(uv+vec2(.058,0),5.)+imageAt(uv-vec2(.058,0),5.);
      c+=max(vec3(0.),glow-.121)*.43+max(vec3(0.),shaft-.9)*.043;
      c*=gain*(1.-dot(center,center)*.98);
      c+=vec3(.85,.89,1.)*flash;
      // Shoulder for the hot core of the lamp. Retain the cold tint of the shadows.
      c=max(c,vec3(0.));
      c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
      c=pow(clamp(c,0.,1.),vec3(.47));
      c+=vec3(.006,.021,.047)*pow(1.-c,vec3(3.));
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))+clock*4.795));
      c+=.014*(grain-.5);
      gl_FragColor=vec4(c,1.);
    }`
  });
  scene.add(new T.Mesh(new T.PlaneGeometry(2,2),film));
  window.takeFrame=time=>{
    const f=clip.update(time)||{};
    renderer.info.reset();
    params.clock.value=time;
    params.lens.value.set(camera.near,camera.far,f.focus||7,f.dof??0);
    params.gain.value=f.exposure??.98;
    params.flash.value=f.flash??0;
    params.streak.value=f.streak??.00018;
    renderer.setRenderTarget(frame);
    renderer.render(clip.scene,camera);
    renderer.setRenderTarget(null);
    renderer.render(scene,flat);
    return renderer.domElement.toDataURL('image/jpeg',.965).split(',')[1];
  };
  window.stats=()=>renderer.info.render;
};
