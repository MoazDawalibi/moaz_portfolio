import * as THREE from "three";
import { createParticleData, createFilamentData } from "./geometry";

const vertexShader = `
attribute vec3 destination; attribute float seed;
uniform float progress; uniform float time; uniform float pixelRatio;
varying float vLight; varying float vDepth;
void main(){
 float blend=smoothstep(0.,1.,progress);
 vec3 p=mix(position,destination,blend);
 p.z+=sin(time*.35+position.y*2.)*.035*(1.-blend);
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp((1.7+seed*1.8)*pixelRatio*(8./-mv.z),1.,5.);
 vDepth=clamp((p.z+1.8)/3.6,0.,1.);
 vLight=.37+seed*.63;
}`;
const pointFragment = `
varying float vLight; varying float vDepth;
void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;
vec3 color=mix(vec3(.27,.045,.56),vec3(.91,.72,1.),vDepth*.68+vLight*.32);
gl_FragColor=vec4(color,smoothstep(.5,.1,d)*vLight*.96);}`;
const lineFragment = `
varying float vLight; varying float vDepth;
void main(){vec3 c=mix(vec3(.26,.045,.58),vec3(.82,.50,1.),vDepth);gl_FragColor=vec4(c,.25+vDepth*.34);}`;

export function createScene(
  host: HTMLElement,
  onFailure: () => void,
): (() => void) | undefined {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });
  } catch {
    onFailure();
    return;
  }
  const mobile = matchMedia("(max-width:600px)").matches;
  const count = mobile ? 2000 : 6000,
    ratio = Math.min(devicePixelRatio, mobile ? 1.25 : 1.5);
  const data = createParticleData(count),
    filaments = createFilamentData(mobile ? 10 : 18, mobile ? 200 : 360);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(data.start, 3));
  geometry.setAttribute("destination", new THREE.BufferAttribute(data.end, 3));
  geometry.setAttribute("seed", new THREE.BufferAttribute(data.seeds, 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 5);
  const uniforms = {
    progress: { value: 0 },
    time: { value: 0 },
    pixelRatio: { value: ratio },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader: pointFragment,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geometry, material);
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(filaments.start, 3),
  );
  lineGeometry.setAttribute(
    "destination",
    new THREE.BufferAttribute(filaments.end, 3),
  );
  lineGeometry.setAttribute(
    "seed",
    new THREE.BufferAttribute(
      new Float32Array(filaments.start.length / 3).fill(0.5),
      1,
    ),
  );
  lineGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 5);
  const lineMaterial = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader: lineFragment,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
  const sculpture = new THREE.Group();
  sculpture.add(points, lines);
  const scene = new THREE.Scene();
  scene.add(sculpture);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
  let cameraDistance = 10;
  renderer.setPixelRatio(ratio);
  renderer.setClearColor(0x050507, 0);
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);
  host.dataset.particleCount = String(count);
  host.dataset.drawCalls = "2";
  let active = false,
    disposed = false,
    lost = false,
    frame = 0,
    lastTime = 0,
    elapsed = 0,
    frames = 0,
    slowFrames = 0,
    degraded = false;
  const pointer = { x: 0, y: 0 };
  const finePointer = matchMedia("(pointer:fine)");
  const rtl = document.documentElement.dir === "rtl";
  const about = document.getElementById("about");
  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    camera.aspect = width / height;
    cameraDistance = Math.max(
      mobile ? 10.8 : 9.5,
      3.25 /
        (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect),
    );
    camera.position.z = cameraDistance;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  const animate = (now: number) => {
    if (disposed || lost || !active || document.hidden) {
      frame = 0;
      return;
    }
    const delta = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 1 / 60;
    lastTime = now;
    elapsed += delta;
    const top = about?.getBoundingClientRect().top ?? innerHeight;
    const target = THREE.MathUtils.clamp(
      (innerHeight * 0.92 - top) / (innerHeight * 0.7),
      0,
      1,
    );
    const damping = 1 - Math.exp(-5 * delta);
    uniforms.progress.value += (target - uniforms.progress.value) * damping;
    const progress = uniforms.progress.value;
    uniforms.time.value = elapsed;
    sculpture.rotation.y +=
      (-0.25 +
        progress * 0.65 +
        pointer.x * 0.1 +
        Math.sin(elapsed * 0.16) * 0.035 -
        sculpture.rotation.y) *
      damping;
    sculpture.rotation.x +=
      (0.12 + progress * 0.46 + pointer.y * 0.035 - sculpture.rotation.x) *
      damping;
    sculpture.rotation.z +=
      (-0.1 * (1 - progress) - sculpture.rotation.z) * damping;
    sculpture.position.x =
      (rtl ? -1 : 1) * (mobile ? 0 : 0.15 + progress * 2.2);
    sculpture.position.y = mobile
      ? 0.35 - progress * 2.15
      : -0.3 + progress * 0.15;
    camera.position.z +=
      (cameraDistance + progress * (mobile ? 1 : 1.5) - camera.position.z) *
      damping;

    renderer.render(scene, camera);
    frames++;
    if (delta > 0.028) slowFrames++;
    if (frames === 150) {
      if (slowFrames > 55 && !degraded) {
        renderer.setPixelRatio(1);
        uniforms.pixelRatio.value = 1;
        geometry.setDrawRange(0, Math.floor(count * 0.55));
        lines.visible = false;
        degraded = true;
        host.dataset.quality = "reduced";
        host.dataset.drawCalls = "1";
        host.dataset.particleCount = String(Math.floor(count * 0.55));
      }
      frames = 0;
      slowFrames = 0;
    }
    host.dataset.progress = progress.toFixed(2);
    frame = requestAnimationFrame(animate);
  };
  const resume = () => {
    if (!frame && active && !document.hidden && !lost && !disposed) {
      lastTime = 0;
      frame = requestAnimationFrame(animate);
    }
  };
  const pause = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const visibility = () => {
    if (document.hidden) pause();
    else resume();
  };
  const observer = new IntersectionObserver(
    ([entry]) => {
      active = entry?.isIntersecting ?? false;
      if (active) resume();
      else pause();
      host.dataset.rendering = active ? "active" : "paused";
    },
    { threshold: 0.01 },
  );
  const resizeObserver = new ResizeObserver(resize);
  const pointerMove = (event: PointerEvent) => {
    if (!finePointer.matches) return;
    pointer.x = (event.clientX / innerWidth) * 2 - 1;
    pointer.y = (event.clientY / innerHeight) * 2 - 1;
  };
  const contextLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    pause();
    onFailure();
  };
  renderer.domElement.addEventListener("webglcontextlost", contextLost);
  window.addEventListener("pointermove", pointerMove, { passive: true });
  document.addEventListener("visibilitychange", visibility);
  observer.observe(host);
  resizeObserver.observe(host);
  resize();
  return () => {
    disposed = true;
    pause();
    observer.disconnect();
    resizeObserver.disconnect();
    window.removeEventListener("pointermove", pointerMove);
    document.removeEventListener("visibilitychange", visibility);
    renderer.domElement.removeEventListener("webglcontextlost", contextLost);
    scene.remove(sculpture);
    geometry.dispose();
    material.dispose();
    lineGeometry.dispose();
    lineMaterial.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    for (const key of [
      "progress",
      "particleCount",
      "quality",
      "rendering",
      "drawCalls",
    ])
      delete host.dataset[key];
  };
}
