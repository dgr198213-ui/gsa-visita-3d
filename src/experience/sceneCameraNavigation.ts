import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { StorageSystemId } from "../data/storageSystems";

export type CameraView = "isometric" | "front" | "rear" | "left" | "right" | "top";
export type NavigationInterest = { id: string; title: string };

export function preserveViewAcrossZones(
  cameraPosition: THREE.Vector3,
  target: THREE.Vector3,
  previousCenter: THREE.Vector3,
  nextCenter: THREE.Vector3,
) {
  const offset = nextCenter.clone().sub(previousCenter);
  return { cameraPosition: cameraPosition.clone().add(offset), target: target.clone().add(offset) };
}

type NavigationOptions = {
  root: HTMLElement;
  camera: THREE.PerspectiveCamera;
  canvas: HTMLCanvasElement;
  onModeChange: (free: boolean) => void;
  onInterestSelect: (systemId: StorageSystemId, id: string) => void;
  onRender: () => void;
};

export function createSceneCameraNavigation({ root, camera, canvas, onModeChange, onInterestSelect, onRender }: NavigationOptions) {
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
  let firstPerson = false;
  let selectedBounds: THREE.Box3 | null = null;
  let previousCenter: THREE.Vector3 | null = null;
  let firstPersonOrbitPose: { position: THREE.Vector3; target: THREE.Vector3; up: THREE.Vector3 } | null = null;
  let yaw = 0;
  let pitch = 0;
  let lastUpdate = performance.now();
  let dragPointerId: number | null = null;
  let lastPointer = { x: 0, y: 0 };
  const movement = new Set<string>();

  const panel = document.createElement("div");
  panel.className = "scene-camera-controls";
  panel.setAttribute("aria-label", "Controles de cámara 3D");

  const modeButton = document.createElement("button");
  modeButton.type = "button";
  modeButton.className = "scene-camera-mode";
  modeButton.textContent = "RECORRIDO LIBRE";
  modeButton.setAttribute("aria-pressed", "false");
  modeButton.addEventListener("click", () => setFree(!free));
  panel.append(modeButton);

  const firstPersonButton = document.createElement("button");
  firstPersonButton.type = "button";
  firstPersonButton.textContent = "MODO PRIMERA PERSONA";
  firstPersonButton.setAttribute("aria-pressed", "false");
  firstPersonButton.addEventListener("click", () => setFirstPerson(!firstPerson));
  panel.append(firstPersonButton);

  const navigationHint = document.createElement("p");
  navigationHint.className = "scene-navigation-hint";
  navigationHint.textContent = "Órbita: arrastra · Zoom: rueda · Desplaza: botón derecho";
  panel.append(navigationHint);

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

  const setPose = (position: THREE.Vector3, target: THREE.Vector3, up = new THREE.Vector3(0, 1, 0)) => {
    camera.up.copy(up);
    camera.position.copy(position);
    controls.target.copy(target);
    controls.update();
    onRender();
  };

  const fitView = (view: CameraView) => {
    if (!selectedBounds) return;
    if (firstPerson) setFirstPerson(false);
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
    const up = view === "top" ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0);
    controls.minDistance = Math.max(1.2, radius * 0.12);
    controls.maxDistance = Math.max(45, radius * 5);
    setPose(center.clone().add(directions[view].normalize().multiplyScalar(distance)), center, up);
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

  const interestsPanel = document.createElement("div");
  interestsPanel.className = "scene-camera-interests";
  interestsPanel.setAttribute("aria-label", "Puntos de interés del sistema");
  const interestsTitle = document.createElement("span");
  interestsTitle.textContent = "PUNTOS DE INTERÉS";
  interestsPanel.append(interestsTitle);
  const interestsList = document.createElement("div");
  interestsList.className = "scene-camera-interest-list";
  interestsPanel.append(interestsList);
  panel.append(interestsPanel);

  const setFree = (enabled: boolean) => {
    if (free === enabled && !firstPerson) return;
    if (firstPerson) setFirstPerson(false);
    free = enabled;
    controls.enabled = enabled;
    canvas.style.pointerEvents = enabled ? "auto" : "";
    canvas.style.touchAction = enabled ? "none" : "";
    modeButton.textContent = enabled ? "VOLVER AL RECORRIDO" : "RECORRIDO LIBRE";
    modeButton.setAttribute("aria-pressed", String(enabled));
    views.hidden = !enabled;
    if (enabled && selectedBounds) {
      controls.target.copy(selectedBounds.getCenter(new THREE.Vector3()));
      controls.update();
    }
    onModeChange(enabled);
    onRender();
  };

  const onPointerLockChange = () => {
    if (!firstPerson) return;
    navigationHint.textContent = document.pointerLockElement === canvas
      ? "WASD / flechas: caminar · Ratón: mirar · ESC: liberar ratón"
      : "Primera persona activa · Pulsa sobre el modelo para mirar con el ratón · WASD: caminar";
  };
  const applyLook = (deltaX: number, deltaY: number) => {
    yaw -= deltaX * .002;
    pitch = THREE.MathUtils.clamp(pitch - deltaY * .002, -Math.PI / 2.5, Math.PI / 2.5);
    const direction = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    camera.lookAt(camera.position.clone().add(direction));
    onRender();
  };
  const onMouseMove = (event: MouseEvent) => {
    if (firstPerson && document.pointerLockElement === canvas) applyLook(event.movementX, event.movementY);
  };
  const onPointerDown = (event: PointerEvent) => {
    if (!firstPerson || document.pointerLockElement === canvas) return;
    dragPointerId = event.pointerId;
    lastPointer = { x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!firstPerson || dragPointerId !== event.pointerId) return;
    const dx = event.clientX - lastPointer.x;
    const dy = event.clientY - lastPointer.y;
    lastPointer = { x: event.clientX, y: event.clientY };
    applyLook(dx, dy);
  };
  const onPointerEnd = (event: PointerEvent) => {
    if (dragPointerId === event.pointerId) dragPointerId = null;
  };
  const onCanvasClick = () => {
    if (firstPerson && document.pointerLockElement !== canvas) canvas.requestPointerLock();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (!firstPerson) return;
    const key = event.key.toLowerCase();
    if (!["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) return;
    event.preventDefault();
    movement.add(key);
    onRender();
  };
  const onKeyUp = (event: KeyboardEvent) => movement.delete(event.key.toLowerCase());
  const onWindowBlur = () => movement.clear();
  const onPointerLockError = () => {
    navigationHint.textContent = "Primera persona activa · Usa WASD y arrastra sobre el modelo para mirar";
  };
  const setFirstPerson = (enabled: boolean) => {
    if (firstPerson === enabled) return;
    if (enabled) {
      const savedPosition = camera.position.clone();
      const direction = camera.getWorldDirection(new THREE.Vector3());
      yaw = Math.atan2(direction.x, -direction.z);
      pitch = Math.asin(THREE.MathUtils.clamp(direction.y, -1, 1));
      if (selectedBounds) camera.position.y = Math.max(1.65, selectedBounds.min.y + 1.65);
      const savedTarget = free ? controls.target.clone() : camera.position.clone().addScaledVector(direction, 10);
      firstPersonOrbitPose = { position: savedPosition, target: savedTarget, up: camera.up.clone() };
      camera.up.set(0, 1, 0);
      camera.lookAt(camera.position.clone().add(direction));
      firstPerson = true;
      free = true;
      controls.enabled = false;
      canvas.style.pointerEvents = "auto";
      canvas.style.touchAction = "none";
      modeButton.textContent = "VOLVER AL RECORRIDO";
      modeButton.setAttribute("aria-pressed", "true");
      firstPersonButton.setAttribute("aria-pressed", "true");
      firstPersonButton.textContent = "SALIR DE PRIMERA PERSONA";
      views.hidden = false;
      const directionInPlane = new THREE.Vector3(Math.sin(yaw), 0, -Math.cos(yaw));
      controls.target.copy(camera.position).add(directionInPlane.multiplyScalar(10));
      canvas.requestPointerLock();
    } else {
      firstPerson = false;
      movement.clear();
      if (document.pointerLockElement === canvas) document.exitPointerLock();
      if (firstPersonOrbitPose) setPose(firstPersonOrbitPose.position, firstPersonOrbitPose.target, firstPersonOrbitPose.up);
      firstPersonOrbitPose = null;
      controls.enabled = free;
      canvas.style.pointerEvents = free ? "auto" : "";
      canvas.style.touchAction = free ? "none" : "";
      modeButton.textContent = free ? "VOLVER AL RECORRIDO" : "RECORRIDO LIBRE";
      modeButton.setAttribute("aria-pressed", String(free));
      firstPersonButton.setAttribute("aria-pressed", "false");
      firstPersonButton.textContent = "MODO PRIMERA PERSONA";
      views.hidden = !free;
    }
    navigationHint.textContent = enabled
      ? "Primera persona activa · Pulsa sobre el modelo para mirar con el ratón · WASD: caminar"
      : "Órbita: arrastra · Zoom: rueda · Desplaza: botón derecho";
    onModeChange(free || firstPerson);
    onRender();
  };

  canvas.addEventListener("click", onCanvasClick);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerEnd);
  canvas.addEventListener("pointercancel", onPointerEnd);
  document.addEventListener("pointerlockchange", onPointerLockChange);
  document.addEventListener("pointerlockerror", onPointerLockError);
  document.addEventListener("mousemove", onMouseMove);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onWindowBlur);

  const setInterests = (systemId: StorageSystemId, interests: NavigationInterest[]) => {
    interestsList.replaceChildren();
    interests.forEach((interest) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = interest.title;
      button.addEventListener("click", () => onInterestSelect(systemId, interest.id));
      interestsList.append(button);
    });
    interestsPanel.hidden = interests.length === 0;
  };

  const onControlsChange = () => onRender();
  controls.addEventListener("change", onControlsChange);

  return {
    isFree: () => free || firstPerson,
    setZone: (bounds: THREE.Box3, systemId?: StorageSystemId, interests: NavigationInterest[] = []) => {
      const nextCenter = bounds.getCenter(new THREE.Vector3());
      if (previousCenter && (free || firstPerson)) {
        const pose = preserveViewAcrossZones(camera.position, controls.target, previousCenter, nextCenter);
        camera.position.copy(pose.cameraPosition);
        controls.target.copy(pose.target);
      }
      selectedBounds = bounds;
      previousCenter = nextCenter;
      if (systemId) setInterests(systemId, interests);
      onRender();
    },
    update: () => {
      const now = performance.now();
      const delta = Math.min((now - lastUpdate) / 1000, .05);
      lastUpdate = now;
      if (firstPerson && movement.size) {
        const forward = new THREE.Vector3(Math.sin(yaw), 0, -Math.cos(yaw));
        const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
        const step = 6 * delta;
        if (movement.has("w") || movement.has("arrowup")) camera.position.addScaledVector(forward, step);
        if (movement.has("s") || movement.has("arrowdown")) camera.position.addScaledVector(forward, -step);
        if (movement.has("d") || movement.has("arrowright")) camera.position.addScaledVector(right, step);
        if (movement.has("a") || movement.has("arrowleft")) camera.position.addScaledVector(right, -step);
        camera.position.x = THREE.MathUtils.clamp(camera.position.x, -24, 24);
        camera.position.z = THREE.MathUtils.clamp(camera.position.z, -76, 58);
        const look = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
        camera.lookAt(camera.position.clone().add(look));
        controls.target.copy(camera.position).addScaledVector(look, 10);
        onRender();
      } else if (free) {
        controls.update();
      }
    },
    dispose: () => {
      if (document.pointerLockElement === canvas) document.exitPointerLock();
      canvas.removeEventListener("click", onCanvasClick);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerEnd);
      canvas.removeEventListener("pointercancel", onPointerEnd);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      document.removeEventListener("pointerlockerror", onPointerLockError);
      document.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onWindowBlur);
      controls.removeEventListener("change", onControlsChange);
      controls.dispose();
      panel.remove();
      canvas.style.pointerEvents = "";
      canvas.style.touchAction = "";
    },
  };
}
