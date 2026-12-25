import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export type CameraView = "isometric" | "front" | "rear" | "left" | "right" | "top";

type NavigationOptions = {
  root: HTMLElement;
  camera: THREE.PerspectiveCamera;
  canvas: HTMLCanvasElement;
  onModeChange: (free: boolean) => void;
  onRender: () => void;
};

export function createSceneCameraNavigation({
  root,
  camera,
  canvas,
  onModeChange,
  onRender,
}: NavigationOptions) {
  const controls = new OrbitControls(camera, canvas);
  controls.enabled = false;
  controls.enableDamping = false;
  controls.enablePan = true;
  controls.enableZoom = true;
  controls.enableRotate = true;
  controls.screenSpacePanning = true;
  controls.minDistance = 1.5;
  controls.maxDistance = 100;
  controls.minPolarAngle = 0.06;
  controls.maxPolarAngle = Math.PI / 2 - 0.025;
  controls.zoomSpeed = 0.85;
  controls.rotateSpeed = 0.7;
  controls.panSpeed = 0.7;

  let free = false;
  let selectedBounds: THREE.Box3 | null = null;

  const panel = document.createElement("div");
  panel.className = "scene-camera-controls";
  panel.setAttribute("aria-label", "Controles de cámara 3D");

  const modeButton = document.createElement("button");
  modeButton.type = "button";
  modeButton.className = "scene-camera-mode";
  modeButton.textContent = "EXPLORAR EN 3D";
  modeButton.setAttribute("aria-pressed", "false");
  modeButton.addEventListener("click", () => setFree(!free));
  panel.append(modeButton);

  const views = document.createElement("div");
  views.className = "scene-camera-views";
  views.hidden = true;
  const presets: Array<{ view: CameraView; label: string; title: string }> = [
    { view: "isometric", label: "ISO", title: "Vista isométrica" },
    { view: "front", label: "FRENTE", title: "Vista frontal" },
    { view: "rear", label: "ATRÁS", title: "Vista trasera" },
    { view: "left", label: "IZQ.", title: "Vista lateral izquierda" },
    { view: "right", label: "DCHA.", title: "Vista lateral derecha" },
    { view: "top", label: "PLANTA", title: "Vista en planta" },
  ];

  const fitView = (view: CameraView) => {
    if (!selectedBounds) return;
    const center = selectedBounds.getCenter(new THREE.Vector3());
    const sphere = selectedBounds.getBoundingSphere(new THREE.Sphere());
    const radius = Math.max(sphere.radius, 1.5);
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const distance = Math.max(4, radius / Math.sin(halfFov) * 1.2);
    const directions: Record<CameraView, THREE.Vector3> = {
      isometric: new THREE.Vector3(1, 0.72, 1),
      front: new THREE.Vector3(0, 0.16, 1),
      rear: new THREE.Vector3(0, 0.16, -1),
      left: new THREE.Vector3(-1, 0.16, 0),
      right: new THREE.Vector3(1, 0.16, 0),
      top: new THREE.Vector3(0, 1, 0),
    };
    camera.up.set(0, 1, 0);
    if (view === "top") camera.up.set(0, 0, -1);
    camera.position.copy(center).add(directions[view].normalize().multiplyScalar(distance));
    controls.target.copy(center);
    controls.minDistance = Math.max(1.2, radius * 0.12);
    controls.maxDistance = Math.max(45, radius * 5);
    controls.update();
    onRender();
  };

  presets.forEach(({ view, label, title }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.title = title;
    button.setAttribute("aria-label", title);
    button.addEventListener("click", () => fitView(view));
    views.append(button);
  });

  const resetButton = document.createElement("button");
  resetButton.type = "button";
  resetButton.className = "scene-camera-reset";
  resetButton.textContent = "REINICIAR VISTA";
  resetButton.addEventListener("click", () => fitView("isometric"));
  views.append(resetButton);
  panel.append(views);
  root.append(panel);

  const setFree = (enabled: boolean) => {
    if (free === enabled) return;
    free = enabled;
    controls.enabled = enabled;
    canvas.style.pointerEvents = enabled ? "auto" : "";
    canvas.style.touchAction = enabled ? "none" : "";
    modeButton.textContent = enabled ? "VOLVER AL RECORRIDO" : "EXPLORAR EN 3D";
    modeButton.setAttribute("aria-pressed", String(enabled));
    views.hidden = !enabled;
    if (enabled && selectedBounds) {
      controls.target.copy(selectedBounds.getCenter(new THREE.Vector3()));
      controls.update();
    }
    onModeChange(enabled);
    onRender();
  };

  const onControlsChange = () => onRender();
  controls.addEventListener("change", onControlsChange);

  return {
    isFree: () => free,
    setZone: (bounds: THREE.Box3, shouldFrame = false) => {
      selectedBounds = bounds;
      if (free && shouldFrame) fitView("isometric");
    },
    update: () => controls.update(),
    dispose: () => {
      controls.removeEventListener("change", onControlsChange);
      controls.dispose();
      panel.remove();
      canvas.style.pointerEvents = "";
      canvas.style.touchAction = "";
    },
  };
}
