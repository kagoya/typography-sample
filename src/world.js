import * as THREE from 'three';
import { createParticleField, createAtmosphere } from './particles.js';

export function createWorld(canvas, stage) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); }
  catch { canvas.hidden = true; return { render() {}, resize() {} }; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xf2f7ed, .026);
  const camera = new THREE.PerspectiveCamera(36, 16 / 9, .1, 100);
  camera.position.set(0, 0, 24);
  scene.add(new THREE.AmbientLight(0xffffff, 2));
  const sun = new THREE.DirectionalLight(0xfff9dc, 3);
  sun.position.set(-5, 9, 10); scene.add(sun);
  const group = new THREE.Group(); scene.add(group);
  let seed = 853;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // Broad translucent arcs create a luminous, vaulted space around the words.
  for (let i = 0; i < 7; i++) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(7 + i * .72, .012 + i * .003, 6, 160, Math.PI * 1.65),
      new THREE.MeshBasicMaterial({ color: i % 2 ? 0xb8c9b9 : 0xffffff, transparent: true, opacity: .24 - i * .018, depthWrite: false }));
    arc.position.set(-.5, -.2, -5 - i * .8);
    arc.rotation.set(.35 + i * .08, -.3 + i * .025, .35 + i * .1);
    group.add(arc);
  }

  const petals = [];
  const petalGeo = new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI * .8);
  for (let i = 0; i < 28; i++) {
    const material = new THREE.MeshPhysicalMaterial({ color: i % 3 ? 0xf7faf0 : 0xdce9e3,
      roughness: .4, metalness: 0, transparent: true, opacity: .18 + rand() * .18,
      side: THREE.DoubleSide, depthWrite: false });
    const mesh = new THREE.Mesh(petalGeo, material);
    const base = new THREE.Vector3((rand() - .5) * 34, (rand() - .5) * 19, -12 + rand() * 20);
    if (Math.abs(base.x) < 6 && Math.abs(base.y) < 3) base.y -= 6;
    mesh.position.copy(base);
    mesh.scale.set(.2 + rand() * .8, .6 + rand() * 1.6, .035);
    mesh.rotation.set(rand() * 4, rand() * 4, rand() * 6);
    scene.add(mesh); petals.push({ mesh, base, phase: rand() * 7 });
  }

  const particleField = createParticleField(scene, renderer.getPixelRatio());
  const atmosphere = createAtmosphere(scene);

  const rays = new THREE.Mesh(new THREE.PlaneGeometry(60, 36), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.NormalBlending,
    uniforms: { time: { value: 0 }, strength: { value: .2 } },
    vertexShader: 'varying vec2 uv0; void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 uv0;uniform float time;uniform float strength;void main(){vec2 p=uv0-vec2(.35,1.2);float angle=atan(p.x,-p.y);float r=pow(max(0.,sin(angle*28.+time*.035)),14.);float r2=pow(max(0.,sin(angle*47.-time*.02)),24.);float a=(r+r2*.35)*strength*smoothstep(1.4,.1,length(p));gl_FragColor=vec4(1.,1.,.94,a);}',
  })); rays.position.z = -13; scene.add(rays);
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage); resize();
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); canvas.hidden = true; });
  return {
    resize,
    render(time, gentle, pointer, context = {}) {
      const ambient = context.ambientTime ?? time;
      const t = gentle ? 0 : ambient;
      const mode = context.mode ?? 0, progress = context.progress ?? 0;
      group.rotation.z = Math.sin(t * .035) * .07;
      group.rotation.y = Math.sin(t * .022) * .06;
      particleField.update(ambient, mode, progress, gentle);
      atmosphere.update(t, mode, progress);
      petals.forEach(({ mesh, base, phase }) => {
        const flow = gentle ? 0 : Math.sin(progress * Math.PI);
        mesh.position.x = base.x + Math.sin(t * .08 + phase) * .65 + (mode === 5 ? -base.x * .12 * flow : 0);
        mesh.position.y = base.y + Math.sin(t * .11 + phase) * .6 + (mode === 4 ? Math.sin(t * .25 + base.x) * .7 * flow : 0);
        mesh.position.z = base.z + Math.sin(t * .05 + phase) * .7;
        mesh.rotation.z = phase + t * .025;
        mesh.rotation.y = phase + Math.sin(t * .07) * .3;
      });
      camera.position.x += ((gentle ? 0 : pointer.x * .3) - camera.position.x) * .025;
      camera.position.y += ((gentle ? 0 : pointer.y * .2) - camera.position.y) * .025;
      camera.lookAt(0, 0, 0);
      rays.material.uniforms.time.value = t;
      rays.material.uniforms.strength.value = .38 + Math.sin(t * .2) * .12 + (mode === 2 ? Math.sin(progress * Math.PI) * .3 : 0);
      renderer.render(scene, camera);
    },
  };
}
