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

const WAREHOUSE_BOUNDS = {
  minX: -24.5,
  maxX: 24.5,
  minY: 1.2,
  maxY: 22,
  minZ: -81,
  maxZ: 60,
};

const MOVEMENT_KEYS = new Set([
  "w",
  "a",
  "s",
  "d",
  "q",
  "e",
  "arrowup",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "shift",
  " ",
  "c",
]);

function clampWarehousePosition(pos: THREE.Vector3) {
  pos.x = THREE.MathUtils.clamp(pos.x, WAREHOUSE_BOUNDS.minX, WAREHOUSE_BOUNDS.maxX);
  pos.y = THREE.MathUtils.clamp(pos.y, WAREHOUSE_BOUNDS.minY, WAREHOUSE_BOUNDS.maxY);
  pos.z = THREE.MathUtils.clamp(pos.z, WAREHOUSE_BOUNDS.minZ, WAREHOUSE_BOUNDS.maxZ);
}

export function createSceneCameraNavigation({ root, camera, canvas, onModeChange, onInterestSelect, onRender }: NavigationOptions) {
  const controls = new OrbitControls(camera, canvas);
  controls.enabled = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = true;
  controls.enableZoom = true;
  controls.enableRotate = true;
  controls.screenSpacePanning = true;
  controls.minDistance = 1.5;
  controls.maxDistance = 120;
  controls.minPolarAngle = 0.06;
  controls.maxPolarAngle = Math.PI / 2 - 0.025;
  controls.zoomSpeed = 0.9;
  controls.rotateSpeed = 0.75;
  controls.panSpeed = 0.85;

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
  const touchMovement = new Set<string>();

  const panel = document.createElement("div");
  panel.className = "scene-camera-controls";
  panel.setAttribute("aria-label", "Controles de cámara 3D");

  const modeRow = document.createElement("div");
  modeRow.className = "scene-camera-mode-row";

  const modeButton = document.createElement("button");
  modeButton.type = "button";
  modeButton.className = "scene-camera-mode";
  modeButton.textContent = "RECORRIDO LIBRE";
  modeButton.setAttribute("aria-pressed", "false");
  modeButton.addEventListener("click", () => setFree(!free));
  modeRow.append(modeButton);

  const firstPersonButton = document.createElement("button");
  firstPersonButton.type = "button";
  firstPersonButton.textContent = "PRIMERA PERSONA";
  firstPersonButton.setAttribute("aria-pressed", "false");
  firstPersonButton.addEventListener("click", () => setFirstPerson(!firstPerson));
  modeRow.append(firstPersonButton);
  panel.append(modeRow);

  const navigationHint = document.createElement("p");
  navigationHint.className = "scene-navigation-hint";
  navigationHint.textContent = "Modo libre: WASD/flechas para mover · Q/E subir/bajar · Ratón: orbitar";
  navigationHint.hidden = true;
  panel.append(navigationHint);

  // Pad direccional en pantalla para moverse sin teclado (táctil o ratón) en modo libre.
  const movePad = document.createElement("div");
  movePad.className = "scene-move-pad";
  movePad.hidden = true;
  movePad.setAttribute("aria-label", "Desplazamiento en modo libre");

  const padButtons: Array<{ key: string; label: string; title: string }> = [
    { key: "q", label: "▲", title: "Subir (Q)" },
    { key: "w", label: "↑", title: "Avanzar (W)" },
    { key: "e", label: "▼", title: "Bajar (E)" },
    { key: "a", label: "←", title: "Izquierda (A)" },
    { key: "s", label: "↓", title: "Retroceder (S)" },
    { key: "d", label: "→", title: "Derecha (D)" },
  ];

  padButtons.forEach(({ key, label, title }) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    btn.title = title;
    btn.setAttribute("aria-label", title);
    const startHold = (ev: PointerEvent) => {
      ev.preventDefault();
      touchMovement.add(key);
      lastUpdate = performance.now();
      onRender();
    };
    const endHold = () => touchMovement.delete(key);
    btn.addEventListener("pointerdown", startHold);
    btn.addEventListener("pointerup", endHold);
    btn.addEventListener("pointerleave", endHold);
    btn.addEventListener("pointercancel", endHold);
    movePad.append(btn);
  });
  panel.append(movePad);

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
    const distance = Math.max(4, (radius / Math.sin(halfFov)) * 1.2);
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
    controls.maxDistance = Math.max(60, radius * 6);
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
  resetButton.textContent = "CENTRAR ZONA";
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

  const syncUiVisibility = () => {
    const activeFree = free || firstPerson;
    views.hidden = !activeFree;
    movePad.hidden = !activeFree;
    navigationHint.hidden = !activeFree;
    canvas.style.pointerEvents = activeFree ? "auto" : "";
    canvas.style.touchAction = activeFree ? "none" : "";
    modeButton.textContent = activeFree ? "VOLVER AL RECORRIDO" : "RECORRIDO LIBRE";
    modeButton.setAttribute("aria-pressed", String(activeFree));
  };

  const setFree = (enabled: boolean) => {
    if (free === enabled && !firstPerson) return;
    if (firstPerson) setFirstPerson(false);
    free = enabled;
    controls.enabled = enabled;
    if (!enabled) {
      movement.clear();
      touchMovement.clear();
    } else if (selectedBounds) {
      controls.target.copy(selectedBounds.getCenter(new THREE.Vector3()));
      controls.update();
    }
    navigationHint.textContent = "WASD / flechas: mover · Q/E: subir/bajar · Arrastra: orbitar · Rueda: zoom";
    syncUiVisibility();
    onModeChange(enabled);
    onRender();
  };

  const safeRequestPointerLock = () => {
    try {
      const result = canvas.requestPointerLock?.() as unknown as Promise<void> | undefined;
      if (result && typeof result.catch === "function") {
        result.catch(() => {
          navigationHint.textContent = "Primera persona: WASD/flechas para caminar · Arrastra sobre el modelo para mirar";
        });
      }
    } catch {
      navigationHint.textContent = "Primera persona: WASD/flechas para caminar · Arrastra sobre el modelo para mirar";
    }
  };

  const onPointerLockChange = () => {
    if (!firstPerson) return;
    navigationHint.textContent = document.pointerLockElement === canvas
      ? "WASD / flechas: caminar · Shift: rápido · Ratón: mirar · ESC: liberar"
      : "Primera persona: WASD/flechas para caminar · Arrastra o pulsa para mirar";
  };

  const applyLook = (deltaX: number, deltaY: number) => {
    yaw -= deltaX * 0.0024;
    pitch = THREE.MathUtils.clamp(pitch - deltaY * 0.0024, -Math.PI / 2.4, Math.PI / 2.4);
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
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // Ignorar si el navegador no soporta pointer capture en este elemento.
    }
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

  const onKeyDown = (event: KeyboardEvent) => {
    if (!free && !firstPerson) return;
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) {
      return;
    }
    const key = event.key.toLowerCase();
    if (!MOVEMENT_KEYS.has(key)) return;
    if (key !== "shift") event.preventDefault();
    movement.add(key);
    lastUpdate = performance.now();
    onRender();
  };

  const onKeyUp = (event: KeyboardEvent) => {
    movement.delete(event.key.toLowerCase());
  };

  const onWindowBlur = () => {
    movement.clear();
    touchMovement.clear();
  };

  const onPointerLockError = () => {
    if (firstPerson) {
      navigationHint.textContent = "Primera persona: WASD/flechas para caminar · Arrastra sobre el modelo para mirar";
    }
  };

  const setFirstPerson = (enabled: boolean) => {
    if (firstPerson === enabled) return;
    if (enabled) {
      const savedPosition = camera.position.clone();
      const direction = camera.getWorldDirection(new THREE.Vector3());
      yaw = Math.atan2(direction.x, -direction.z);
      pitch = THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(direction.y, -1, 1)), -Math.PI / 2.5, Math.PI / 2.5);
      const savedTarget = free ? controls.target.clone() : camera.position.clone().addScaledVector(direction, 10);
      firstPersonOrbitPose = { position: savedPosition, target: savedTarget, up: camera.up.clone() };
      if (selectedBounds) camera.position.y = Math.max(1.65, selectedBounds.min.y + 1.65);
      else camera.position.y = 1.65;
      clampWarehousePosition(camera.position);
      camera.up.set(0, 1, 0);
      const lookDir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
      camera.lookAt(camera.position.clone().add(lookDir));
      firstPerson = true;
      free = true;
      controls.enabled = false;
      firstPersonButton.setAttribute("aria-pressed", "true");
      firstPersonButton.textContent = "SALIR 1.ª PERSONA";
      const directionInPlane = new THREE.Vector3(Math.sin(yaw), 0, -Math.cos(yaw));
      controls.target.copy(camera.position).add(directionInPlane.multiplyScalar(10));
      navigationHint.textContent = "Primera persona: WASD/flechas para caminar · Arrastra sobre el modelo para mirar";
      syncUiVisibility();
      safeRequestPointerLock();
    } else {
      firstPerson = false;
      movement.clear();
      touchMovement.clear();
      if (document.pointerLockElement === canvas) document.exitPointerLock();
      if (firstPersonOrbitPose) setPose(firstPersonOrbitPose.position, firstPersonOrbitPose.target, firstPersonOrbitPose.up);
      firstPersonOrbitPose = null;
      controls.enabled = free;
      firstPersonButton.setAttribute("aria-pressed", "false");
      firstPersonButton.textContent = "PRIMERA PERSONA";
      navigationHint.textContent = "WASD / flechas: mover · Q/E: subir/bajar · Arrastra: orbitar · Rueda: zoom";
      syncUiVisibility();
    }
    onModeChange(free || firstPerson);
    onRender();
  };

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

  const isKeyActive = (key: string) => movement.has(key) || touchMovement.has(key);

  const hasActiveMovement = () => {
    for (const k of movement) {
      if (k !== "shift") return true;
    }
    return touchMovement.size > 0;
  };

  return {
    isFree: () => free || firstPerson,
    isMoving: () => (free || firstPerson) && hasActiveMovement(),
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
    focusZone: (bounds: THREE.Box3) => {
      selectedBounds = bounds;
      fitView("isometric");
    },
    update: () => {
      const now = performance.now();
      const delta = Math.min((now - lastUpdate) / 1000, 0.05);
      lastUpdate = now;
      const speedMultiplier = isKeyActive("shift") ? 2.1 : 1;

      if (firstPerson) {
        if (hasActiveMovement()) {
          const forward = new THREE.Vector3(Math.sin(yaw), 0, -Math.cos(yaw));
          const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
          const step = 7.5 * speedMultiplier * delta;
          if (isKeyActive("w") || isKeyActive("arrowup")) camera.position.addScaledVector(forward, step);
          if (isKeyActive("s") || isKeyActive("arrowdown")) camera.position.addScaledVector(forward, -step);
          if (isKeyActive("d") || isKeyActive("arrowright")) camera.position.addScaledVector(right, step);
          if (isKeyActive("a") || isKeyActive("arrowleft")) camera.position.addScaledVector(right, -step);
          if (isKeyActive("q") || isKeyActive(" ")) camera.position.y += step * 0.7;
          if (isKeyActive("e") || isKeyActive("c")) camera.position.y -= step * 0.7;
          clampWarehousePosition(camera.position);
        }
        const look = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
        camera.lookAt(camera.position.clone().add(look));
        controls.target.copy(camera.position).addScaledVector(look, 10);
        if (hasActiveMovement()) onRender();
      } else if (free) {
        if (hasActiveMovement()) {
          const forward = camera.getWorldDirection(new THREE.Vector3());
          forward.y = 0;
          if (forward.lengthSq() < 0.0001) forward.set(0, 0, -1);
          else forward.normalize();
          const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
          const step = 10 * speedMultiplier * delta;
          const offset = new THREE.Vector3();
          if (isKeyActive("w") || isKeyActive("arrowup")) offset.addScaledVector(forward, step);
          if (isKeyActive("s") || isKeyActive("arrowdown")) offset.addScaledVector(forward, -step);
          if (isKeyActive("d") || isKeyActive("arrowright")) offset.addScaledVector(right, step);
          if (isKeyActive("a") || isKeyActive("arrowleft")) offset.addScaledVector(right, -step);
          if (isKeyActive("q") || isKeyActive(" ")) offset.y += step * 0.75;
          if (isKeyActive("e") || isKeyActive("c")) offset.y -= step * 0.75;

          camera.position.add(offset);
          controls.target.add(offset);
          clampWarehousePosition(camera.position);
          clampWarehousePosition(controls.target);
          onRender();
        }
        controls.update();
      }
    },
    dispose: () => {
      if (document.pointerLockElement === canvas) document.exitPointerLock();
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
