import * as THREE from 'three';
import { createParticleData } from './geometry';

const vertexShader = `
  attribute vec3 destination;
  attribute float seed;
  uniform float progress;
  uniform float time;
  uniform float pixelRatio;
  varying float vLight;
  void main() {
    vec3 p = mix(position, destination, smoothstep(0.0, 1.0, progress));
    float stillness = 1.0 - progress * .75;
    p.z += sin(time * .42 + seed * 18.0) * .11 * stillness;
    p.y += sin(time * .28 + seed * 10.0) * .025 * stillness;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp((1.6 + seed * 2.0) * pixelRatio * (7.0 / -mv.z), 1.0, 5.0);
    vLight = .40 + seed * .60;
  }
`;
const fragmentShader = `
  varying float vLight;
  void main() {
    float d = length(gl_PointCoord - .5);
    if (d > .5) discard;
    vec3 violet = mix(vec3(.49, .23, .84), vec3(.84, .67, 1.0), vLight);
    gl_FragColor = vec4(violet, smoothstep(.5, .15, d) * vLight * .88);
  }
`;

export function createScene(host: HTMLElement, onFailure: () => void): (() => void) | undefined {
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' }); }
  catch { onFailure(); return; }
  const mobile = matchMedia('(max-width: 600px)').matches;
  const count = mobile ? 2000 : 6000;
  const data = createParticleData(count);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(data.start, 3));
  geometry.setAttribute('destination', new THREE.BufferAttribute(data.end, 3));
  geometry.setAttribute('seed', new THREE.BufferAttribute(data.seeds, 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 5);
  const ratio = Math.min(devicePixelRatio, mobile ? 1.25 : 1.5);
  const uniforms = { progress: { value: 0 }, time: { value: 0 }, pixelRatio: { value: ratio } };
  const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const particles = new THREE.Points(geometry, material);
  const scene = new THREE.Scene();
  scene.add(particles);
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 40);
  camera.position.z = 10;
  let cameraDistance = 10;
  renderer.setPixelRatio(ratio);
  renderer.setClearColor(0x050507, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);
  host.dataset.particleCount = String(count);
  let active = false;
  let disposed = false;
  let lost = false;
  let frame = 0;
  let lastTime = 0;
  let elapsed = 0;
  let frames = 0;
  let slowFrames = 0;
  let degraded = false;
  const pointer = { x: 0, y: 0 };
  const finePointer = matchMedia('(pointer: fine)');
  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    camera.aspect = width / height;
    cameraDistance = Math.max(10, 3.6 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect));
    camera.position.z = cameraDistance;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  const animate = (now: number) => {
    if (disposed || lost || !active || document.hidden) { frame = 0; return; }
    const delta = lastTime ? Math.min((now - lastTime) / 1000, .1) : 1 / 60;
    lastTime = now; elapsed += delta;
    const about = document.getElementById('about');
    const aboutTop = about?.getBoundingClientRect().top ?? innerHeight;
    const progress = THREE.MathUtils.clamp((innerHeight * .85 - aboutTop) / (innerHeight * .7), 0, 1);
    const damping = 1 - Math.exp(-5 * delta);
    uniforms.progress.value += (progress - uniforms.progress.value) * damping;
    uniforms.time.value = elapsed;
    particles.rotation.y += ((-.22 + pointer.x * .12 + Math.sin(elapsed * .15) * .07) * (1 - progress * .7) - particles.rotation.y) * damping;
    particles.rotation.x += (pointer.y * .06 - particles.rotation.x) * damping;
    // Portrait remains an HTML plane. The sculpture floats below the face and crosses its lower edge.
    particles.position.y = -1.15 * (1 - progress);
    camera.position.z += (cameraDistance + progress * .6 - camera.position.z) * damping;
    renderer.render(scene, camera);
    frames++;
    if (delta > .028) slowFrames++;
    if (frames === 150) {
      if (slowFrames > 55 && !degraded) {
        renderer.setPixelRatio(1); uniforms.pixelRatio.value = 1;
        geometry.setDrawRange(0, Math.floor(count * .55)); degraded = true;
        host.dataset.quality = 'reduced'; host.dataset.particleCount = String(Math.floor(count * .55));
      }
      frames = 0; slowFrames = 0;
    }
    host.dataset.progress = uniforms.progress.value.toFixed(2);
    frame = requestAnimationFrame(animate);
  };
  const resume = () => { if (!frame && active && !document.hidden && !lost && !disposed) { lastTime = 0; frame = requestAnimationFrame(animate); } };
  const pause = () => { cancelAnimationFrame(frame); frame = 0; };
  const visibility = () => { if (document.hidden) pause(); else resume(); };
  const observer = new IntersectionObserver(([entry]) => { active = entry?.isIntersecting ?? false; if (active) resume(); else pause(); host.dataset.rendering = active ? 'active' : 'paused'; }, { threshold: .01 });
  const resizeObserver = new ResizeObserver(resize);
  const pointerMove = (event: PointerEvent) => {
    if (!finePointer.matches) return;
    pointer.x = event.clientX / innerWidth * 2 - 1;
    pointer.y = event.clientY / innerHeight * 2 - 1;
  };
  const contextLost = (event: Event) => { event.preventDefault(); lost = true; pause(); onFailure(); };
  renderer.domElement.addEventListener('webglcontextlost', contextLost);
  window.addEventListener('pointermove', pointerMove, { passive: true });
  document.addEventListener('visibilitychange', visibility);
  observer.observe(host); resizeObserver.observe(host); resize();
  return () => {
    disposed = true; pause(); observer.disconnect(); resizeObserver.disconnect();
    window.removeEventListener('pointermove', pointerMove); document.removeEventListener('visibilitychange', visibility);
    renderer.domElement.removeEventListener('webglcontextlost', contextLost);
    scene.remove(particles); geometry.dispose(); material.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    delete host.dataset.progress; delete host.dataset.particleCount; delete host.dataset.quality; delete host.dataset.rendering;
  };
}
