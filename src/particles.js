import * as THREE from 'three';

export function createParticleField(scene, pixelRatio) {
  let seed = 971;
  const random = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
  const layers = [], compact = innerWidth < 600;
  // Independent near/middle/far depth ranges produce real perspective and parallax.
  const specs = [
    { count: compact ? 550 : 1000, x: 58, y: 32, z: [-34, -9], size: 2.8, opacity: .7, speed: .28, front: 0 },
    { count: compact ? 240 : 520, x: 36, y: 20, z: [-10, 12], size: 6.5, opacity: .56, speed: .6, front: 0 },
    { count: compact ? 24 : 48, x: 20, y: 12, z: [12, 20], size: 18, opacity: .19, speed: 1, front: 1 },
  ];
  for (const spec of specs) {
    const position = new Float32Array(spec.count * 3), seeds = new Float32Array(spec.count * 3);
    for (let i = 0; i < spec.count; i++) {
      position.set([(random() - .5) * spec.x, (random() - .5) * spec.y, spec.z[0] + random() * (spec.z[1] - spec.z[0])], i * 3);
      seeds.set([random() * Math.PI * 2, .5 + random() * 1.5, random()], i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
    geometry.setAttribute('seeds', new THREE.BufferAttribute(seeds, 3));
    const material = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false,
      uniforms: { uTime: { value: 0 }, uMode: { value: 0 }, uProgress: { value: 0 },
        uSize: { value: spec.size * pixelRatio }, uOpacity: { value: spec.opacity },
        uSpeed: { value: spec.speed }, uFront: { value: spec.front }, uGentle: { value: 0 } },
      vertexShader: `
        attribute vec3 seeds;uniform float uTime,uMode,uProgress,uSize,uSpeed,uFront,uGentle;
        varying float vSeed,vGlow;
        void main(){
          float t=uTime*uSpeed;vec3 p=position;
          p.x+=sin(t*.12+seeds.x)*.8;p.y+=sin(t*.17+seeds.x*1.7)*.7;p.z+=sin(t*.09+seeds.x)*1.4;
          float flow=smoothstep(0.,.2,uProgress)*(1.-smoothstep(.82,1.,uProgress));
          flow*=1.-uFront*.8;float a=seeds.x+uProgress*1.8;vec3 target=p;
          if(uMode>.5&&uMode<1.5){target=vec3(sin(a)*(3.+seeds.z*9.),cos(a)*(1.6+seeds.z*4.),p.z);}
          else if(uMode>1.5&&uMode<2.5){target.y+=uProgress*5.-1.5;}
          else if(uMode>2.5&&uMode<3.5){target.x+=uProgress*6.-2.;target.y+=sin(p.x*1.8+seeds.x)*.15;}
          else if(uMode>3.5&&uMode<4.5){target.y+=sin(p.x*.55+t*.6)*1.8;target.x+=uProgress*3.;}
          else if(uMode>4.5&&uMode<5.5){target=vec3(sin(a)*(5.+seeds.z*2.),cos(a)*(2.6+seeds.z),p.z*.65);}
          else if(uMode>5.5){float r=2.+seeds.z*8.-uProgress*1.2;target=vec3(sin(a)*r,cos(a)*r*.65,p.z*.7);}
          p=mix(p,target,flow*(1.-uGentle)*.7);vec4 view=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*view;gl_PointSize=clamp(uSize*seeds.y*20./max(2.,-view.z),1.,140.);
          vSeed=seeds.z;vGlow=.72+.28*sin(t*.55+seeds.x);
        }`,
      fragmentShader: `
        uniform float uOpacity,uFront;varying float vSeed,vGlow;
        void main(){
          float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;
          float halo=exp(-d*d*5.),core=exp(-d*d*38.),rim=exp(-pow((d-.64)*6.,2.));
          vec3 tint=mix(vec3(.39,.65,.59),vec3(.78,.76,.51),vSeed*.65);
          vec3 color=mix(tint,vec3(1.,1.,.94),core);float alpha=(halo*.42+core*.7)*uOpacity*vGlow;
          if(uFront>.5){color=mix(vec3(.65,.79,.73),vec3(1.,1.,.95),halo);alpha=(halo*.45+rim*.65)*uOpacity;}
          gl_FragColor=vec4(color,alpha);
        }`,
    });
    const points = new THREE.Points(geometry, material); points.frustumCulled = false;
    points.renderOrder = 3 + spec.front; scene.add(points); layers.push(points);
  }
  return { update(ambientTime, mode, progress, gentle) {
    layers.forEach(points => { const u = points.material.uniforms;
      u.uTime.value = gentle ? 0 : ambientTime; u.uMode.value = mode;
      u.uProgress.value = progress; u.uGentle.value = gentle ? 1 : 0;
    });
  } };
}

export function createAtmosphere(scene) {
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uMode: { value: 0 }, uProgress: { value: 0 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
      varying vec2 vUv;uniform float uTime,uMode,uProgress;
      void main(){
        vec2 p=vUv-.5;float breathe=.82+.18*sin(uTime*.23);
        vec2 q=p+vec2(sin(uTime*.065)*.1,cos(uTime*.08)*.06);
        float mist=sin(q.x*7.+sin(q.y*5.+uTime*.09))*cos(q.y*8.-uTime*.07);
        float center=exp(-dot(q*vec2(1.,1.4),q*vec2(1.,1.4))*12.);
        float glow=0.,envelope=sin(clamp(uProgress,0.,1.)*3.14159);
        if(uMode>1.5&&uMode<2.5){float h=p.y+.32-uProgress*.12;glow=exp(-h*h*180.)*.75;}
        if(uMode>4.5&&uMode<5.5){float r=length(p*vec2(1.,1.6));glow=exp(-pow((r-.25+uProgress*.05)*20.,2.))*.5;}
        if(uMode>5.5){float r=length(p*vec2(1.,1.6));float radius=.06+uProgress*.22;glow=exp(-pow((r-radius)*22.,2.))*.5+center*.4;}
        float alpha=(.1+mist*.07+center*.08+glow*envelope)*breathe;
        gl_FragColor=vec4(mix(vec3(.82,.91,.88),vec3(1.,.99,.89),center+glow*.25),alpha);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(48, 27), material);
  mesh.position.z = -2; mesh.renderOrder = 1; scene.add(mesh);
  return { update(time, mode, progress) { material.uniforms.uTime.value = time; material.uniforms.uMode.value = mode; material.uniforms.uProgress.value = progress; } };
}
