import * as THREE from "../vendor/three.module.min.js";
import { OrbitControls } from "../vendor/OrbitControls.js";
import { GLTFLoader } from "../vendor/GLTFLoader.js";
import { MeshoptDecoder } from "../vendor/meshopt_decoder.module.js";

// preview: a slowly turning model inside a page that must still scroll.
export function createViewer(container, placements, { preview = false } = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(preview ? "#ffffff" : "#f5f6f8");
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 500);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8c4cc, 2.2));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(4, 6, 8);
  const back = new THREE.DirectionalLight(0xffffff, 1);
  back.position.set(-6, 3, -6);
  scene.add(key, back);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 3;
  controls.maxDistance = 60;
  if (preview) {
    controls.enableZoom = false;
    controls.autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.domElement.style.touchAction = "pan-y";
  }

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const cache = new Map();
  const organs = { heart: null, lungs: null };
  const wanted = { heart: null, lungs: null };
  let view = "both";

  function load(file) {
    if (!cache.has(file)) {
      const pending = loader.loadAsync(`models/${file}`).then((gltf) => {
        const placement = placements[file];
        const group = new THREE.Group();
        gltf.scene.position.set(...placement.offset);
        gltf.scene.rotation.set(...placement.rotation);
        gltf.scene.traverse((node) => { node.frustumCulled = false; });
        group.add(gltf.scene);
        const mixer = new THREE.AnimationMixer(gltf.scene);
        for (const clip of gltf.animations) mixer.clipAction(clip).play();
        return { group, mixer, size: placement.size };
      });
      pending.catch(() => cache.delete(file)); // allow a retry
      cache.set(file, pending);
    }
    return cache.get(file);
  }

  function applyView() {
    for (const name of ["heart", "lungs"]) {
      if (organs[name]) organs[name].group.visible = view === "both" || view === name;
    }
  }

  async function show(name, file, scale = [1, 1, 1]) {
    wanted[name] = file;
    const organ = await load(file);
    if (wanted[name] !== file) return; // a newer choice replaced this one
    if (organs[name] && organs[name] !== organ) scene.remove(organs[name].group);
    organs[name] = organ;
    organ.group.scale.set(...scale.map((v) => v * organ.size));
    scene.add(organ.group);
    applyView();
  }

  function setView(next) {
    view = next;
    applyView();
  }

  let framed = false;
  function resize() {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    if (!framed) {
      framed = true;
      camera.position.set(0, 0, 13 * Math.max(1, 1.05 / camera.aspect));
    }
  }
  new ResizeObserver(resize).observe(container);
  resize();

  const clock = new THREE.Clock();
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  renderer.setAnimationLoop(() => {
    const delta = Math.min(clock.getDelta(), 0.1);
    if (!still.matches) for (const organ of Object.values(organs)) organ?.mixer.update(delta);
    controls.update();
    renderer.render(scene, camera);
  });

  return { show, setView };
}
