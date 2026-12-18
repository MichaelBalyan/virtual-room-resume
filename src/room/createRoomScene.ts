import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildRoom, type InteractiveAction, type RoomHandles } from './furniture';
import {
  CAMERA_PRESETS,
  computeFanAngularSpeed,
  computeRocketTargetHeight,
  type CameraPresetId,
  type LightingMode,
  type RoomState,
} from './roomState';

export interface SceneCallbacks {
  onAction: (action: InteractiveAction) => void;
  onHoverChange: (label: string | null) => void;
  onContextLost: () => void;
}

export interface RoomSceneController {
  syncState: (state: RoomState, mode: 'title' | 'playing') => void;
  flyToPreset: (preset: CameraPresetId) => void;
  triggerChairSpin: () => void;
  triggerGlobeSpin: () => void;
  triggerMugClink: () => void;
  dispose: () => void;
}

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _pointer = new THREE.Vector2();
const _colorBgNight = new THREE.Color(0x13161e);
const _colorBgEvening = new THREE.Color(0x231d21);
const _colorBgDay = new THREE.Color(0x2b3440);
const _colorTargetBg = new THREE.Color();

export function createRoomScene(
  container: HTMLElement,
  initialState: RoomState,
  initialMode: 'title' | 'playing',
  callbacks: SceneCallbacks,
): RoomSceneController {
  const isSoftwareGl = detectSoftwareGl();

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 240);
  renderer.setSize(width, height);
  renderer.domElement.setAttribute('data-testid', 'room-canvas');
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = _colorBgNight.clone();
  scene.fog = new THREE.Fog(0x13161e, 11.5, 22);

  // Studio environment reflections on every device
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envTarget.texture;
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 45);
  camera.position.set(
    CAMERA_PRESETS.overview.position.x,
    CAMERA_PRESETS.overview.position.y,
    CAMERA_PRESETS.overview.position.z,
  );

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.target.set(
    CAMERA_PRESETS.overview.target.x,
    CAMERA_PRESETS.overview.target.y,
    CAMERA_PRESETS.overview.target.z,
  );
  controls.minDistance = 1.05;
  controls.maxDistance = 7.4;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minAzimuthAngle = -0.62;
  controls.maxAzimuthAngle = 0.62;
  controls.update();

  // Lighting Rig (warm/cool contrast, <= 1 shadow caster)
  const hemiLight = new THREE.HemisphereLight(0x88a8d8, 0x3b2c20, 0.72);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffe6c7, 1.15);
  keyLight.position.set(3.2, 5.4, 4.2);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.8;
    keyLight.shadow.camera.far = 16;
    const d = 5.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
  }
  scene.add(keyLight);

  // Window fill light (casts mood tint from Yerevan window)
  const windowLight = new THREE.DirectionalLight(0x6e9ad4, 0.85);
  windowLight.position.set(1.2, 2.5, -5.0);
  scene.add(windowLight);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const handles: RoomHandles = buildRoom(scene, maxAniso, !isSoftwareGl);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Mutable live simulation state (never recreates renderer)
  let roomState: RoomState = { ...initialState };
  let appMode: 'title' | 'playing' = initialMode;
  let lastLightingMode: LightingMode = initialState.lightingMode;
  handles.windowSky.setMode(roomState.lightingMode);

  let cameraTransitionActive = false;
  let chairVel = 0;
  let globeVel = 0.28;
  let mugWobble = 0;
  let currentFanSpeed = computeFanAngularSpeed(roomState.fanSpeed);
  let lastMonitorDraw = -1;
  let exhaustCursor = 0;
  let exhaustTimer = 0;
  let disposed = false;
  let frameId = 0;
  let lastHoverLabel: string | null = null;
  let pointerDownPos = { x: 0, y: 0 };
  let lastHoverCheck = 0;

  const raycaster = new THREE.Raycaster();

  // Cancel scripted camera fly-to when user grabs controls
  controls.addEventListener('start', () => {
    cameraTransitionActive = false;
  });

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    callbacks.onContextLost();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

  const updatePointer = (clientX: number, clientY: number) => {
    const rect = renderer.domElement.getBoundingClientRect();
    _pointer.x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    _pointer.y = -((clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
  };

  const handlePointerDown = (e: PointerEvent) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (appMode !== 'playing') return;
    const now = performance.now();
    if (now - lastHoverCheck < 55) return;
    lastHoverCheck = now;

    updatePointer(e.clientX, e.clientY);
    raycaster.setFromCamera(_pointer, camera);
    const hits = raycaster.intersectObjects(handles.interactables, false);
    const label = hits.length > 0 ? String(hits[0].object.userData.label || '') : null;
    if (label !== lastHoverLabel) {
      lastHoverLabel = label;
      renderer.domElement.style.cursor = label ? 'pointer' : 'grab';
      callbacks.onHoverChange(label);
    }
  };

  const handlePointerUp = (e: PointerEvent) => {
    if (appMode !== 'playing') return;
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    // Ignore orbit drags
    if (dx * dx + dy * dy > 36) return;

    updatePointer(e.clientX, e.clientY);
    raycaster.setFromCamera(_pointer, camera);
    const hits = raycaster.intersectObjects(handles.interactables, false);
    if (hits.length > 0) {
      const action = hits[0].object.userData.action as InteractiveAction | undefined;
      if (action) {
        callbacks.onAction(action);
      }
    }
  };

  renderer.domElement.addEventListener('pointerdown', handlePointerDown);
  renderer.domElement.addEventListener('pointermove', handlePointerMove);
  renderer.domElement.addEventListener('pointerup', handlePointerUp);

  const handleResize = () => {
    if (disposed) return;
    const w = Math.max(container.clientWidth, 320);
    const h = Math.max(container.clientHeight, 240);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);

  const afterDraw = (cb: () => void) => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || !gl.fenceSync) {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (status === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 6);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 6);
  };

  let prevTime = performance.now();
  const startTime = prevTime;

  const updateClockHands = () => {
    const now = new Date();
    const sec = now.getSeconds() + now.getMilliseconds() / 1000;
    const min = now.getMinutes() + sec / 60;
    const hr = (now.getHours() % 12) + min / 60;
    handles.clockSec.rotation.z = -(sec / 60) * Math.PI * 2;
    handles.clockMin.rotation.z = -(min / 60) * Math.PI * 2;
    handles.clockHour.rotation.z = -(hr / 12) * Math.PI * 2;
  };

  const stepLighting = (dt: number) => {
    const mode = roomState.lightingMode;
    let targetHemi = 0.65;
    let targetKey = 0.85;
    let targetWindow = 0.72;
    let targetFloorLamp = 4.6;
    let targetPicLight = 1.25;
    let targetFanGlow = 0.25;
    let targetSwitchRot = -0.22;
    let targetWindowHex = 0x6c9bd6;
    let targetKeyHex = 0xd8e2f0;
    let targetExposure = 1.08;

    if (mode === 'night') {
      _colorTargetBg.copy(_colorBgNight);
      targetHemi = 0.7;
      targetKey = 0.78;
      targetWindow = 0.85;
      targetFloorLamp = 5.0;
      targetPicLight = 1.4;
      targetFanGlow = 0.35;
      targetSwitchRot = -0.24;
      targetWindowHex = 0x6998d4;
      targetKeyHex = 0xcfdbf0;
      targetExposure = 1.12;
    } else if (mode === 'evening') {
      _colorTargetBg.copy(_colorBgEvening);
      targetHemi = 0.88;
      targetKey = 1.28;
      targetWindow = 1.25;
      targetFloorLamp = 3.8;
      targetPicLight = 1.1;
      targetFanGlow = 0.9;
      targetSwitchRot = 0.0;
      targetWindowHex = 0xf29f5e;
      targetKeyHex = 0xffe0b8;
      targetExposure = 1.14;
    } else {
      _colorTargetBg.copy(_colorBgDay);
      targetHemi = 1.25;
      targetKey = 1.85;
      targetWindow = 1.5;
      targetFloorLamp = 1.1;
      targetPicLight = 0.55;
      targetFanGlow = 0.1;
      targetSwitchRot = 0.24;
      targetWindowHex = 0xdceeff;
      targetKeyHex = 0xfff8eb;
      targetExposure = 1.1;
    }

    const k = Math.min(dt * 4.5, 1);
    (scene.background as THREE.Color).lerp(_colorTargetBg, k);
    (scene.fog as THREE.Fog).color.copy(scene.background as THREE.Color);

    hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, targetHemi, 4.5, dt);
    keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, targetKey, 4.5, dt);
    windowLight.intensity = THREE.MathUtils.damp(windowLight.intensity, targetWindow, 4.5, dt);
    windowLight.color.lerp(new THREE.Color(targetWindowHex), k);
    keyLight.color.lerp(new THREE.Color(targetKeyHex), k);
    renderer.toneMappingExposure = THREE.MathUtils.damp(
      renderer.toneMappingExposure,
      targetExposure,
      4.5,
      dt,
    );

    handles.floorLampLight.intensity = THREE.MathUtils.damp(
      handles.floorLampLight.intensity,
      targetFloorLamp,
      5,
      dt,
    );
    handles.floorLampBulbMat.emissiveIntensity = THREE.MathUtils.damp(
      handles.floorLampBulbMat.emissiveIntensity,
      mode === 'day' ? 0.35 : 1.75,
      5,
      dt,
    );
    handles.pictureLight.intensity = THREE.MathUtils.damp(
      handles.pictureLight.intensity,
      targetPicLight,
      5,
      dt,
    );
    handles.pictureLightMat.emissiveIntensity = THREE.MathUtils.damp(
      handles.pictureLightMat.emissiveIntensity,
      mode === 'day' ? 0.4 : 1.55,
      5,
      dt,
    );
    handles.fanLightMat.emissiveIntensity = THREE.MathUtils.damp(
      handles.fanLightMat.emissiveIntensity,
      targetFanGlow,
      5,
      dt,
    );
    handles.ledStripMat.emissiveIntensity = THREE.MathUtils.damp(
      handles.ledStripMat.emissiveIntensity,
      mode === 'day' ? 0.55 : 1.45,
      5,
      dt,
    );

    // Desk lamp independent toggle
    const lampIntensity = roomState.deskLampOn ? 6.4 : 0;
    handles.deskLampLight.intensity = THREE.MathUtils.damp(
      handles.deskLampLight.intensity,
      lampIntensity,
      7,
      dt,
    );
    handles.deskLampBulbMat.emissiveIntensity = THREE.MathUtils.damp(
      handles.deskLampBulbMat.emissiveIntensity,
      roomState.deskLampOn ? 2.2 : 0.08,
      7,
      dt,
    );
    handles.deskLampHead.rotation.x = THREE.MathUtils.damp(
      handles.deskLampHead.rotation.x,
      roomState.deskLampOn ? 0 : -0.18,
      6,
      dt,
    );

    // Wall switch physical rocker angle
    handles.switchRocker.rotation.x = THREE.MathUtils.damp(
      handles.switchRocker.rotation.x,
      targetSwitchRot,
      10,
      dt,
    );
  };

  const stepAnimations = (elapsed: number, dt: number) => {
    // Live wall clock
    updateClockHands();

    // Primary monitor cursor blink (~2Hz refresh)
    if (Math.floor(elapsed * 2) !== lastMonitorDraw) {
      lastMonitorDraw = Math.floor(elapsed * 2);
      handles.primaryMonitor.update(elapsed, roomState.lightingMode);
    }

    // Ceiling fan
    const targetFan = computeFanAngularSpeed(roomState.fanSpeed);
    currentFanSpeed = THREE.MathUtils.damp(currentFanSpeed, targetFan, 2.5, dt);
    handles.fanBlades.rotation.y += currentFanSpeed * dt;

    // PC fan + boost LED
    const pcRate = roomState.pcBoost ? 16.0 : 5.2;
    handles.pcFanGroup.rotation.x += pcRate * dt;
    handles.pcLedMat.emissiveIntensity = THREE.MathUtils.damp(
      handles.pcLedMat.emissiveIntensity,
      roomState.pcBoost ? 2.6 : 1.35,
      6,
      dt,
    );
    handles.pcAccentLight.intensity = THREE.MathUtils.damp(
      handles.pcAccentLight.intensity,
      roomState.pcBoost ? 1.85 : 0.85,
      6,
      dt,
    );

    // Subtle breeze on curtains & plant leaves scales with ceiling fan
    const breezeAmp = 0.025 + currentFanSpeed * 0.008;
    handles.curtainLeft.rotation.z = Math.sin(elapsed * 0.9) * breezeAmp;
    handles.curtainRight.rotation.z = -Math.sin(elapsed * 0.9 + 0.8) * breezeAmp;
    handles.plantCanopy.rotation.z = Math.sin(elapsed * 1.15) * breezeAmp * 1.35;
    handles.plantCanopy.rotation.x = Math.cos(elapsed * 0.85) * breezeAmp * 0.85;

    // Steaming coffee mug wisps
    handles.steamPuffs.forEach((puff) => {
      const p = ((elapsed * 0.35 + Number(puff.userData.phase || 0)) % 1);
      puff.position.y = 0.13 + p * 0.34;
      puff.position.x = Math.sin(elapsed * 1.8 + p * 5) * 0.024;
      const scale = 0.65 + p * 1.25;
      puff.scale.set(scale, scale, scale);
      (puff.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.24;
    });

    // Mug wobble on click
    if (Math.abs(mugWobble) > 0.001) {
      handles.mugGroup.rotation.z = Math.sin(elapsed * 28) * mugWobble;
      mugWobble = THREE.MathUtils.damp(mugWobble, 0, 5.5, dt);
    } else {
      handles.mugGroup.rotation.z = 0;
    }

    // Chair swivel impulse
    if (Math.abs(chairVel) > 0.01) {
      handles.chairPivot.rotation.y += chairVel * dt;
      chairVel = THREE.MathUtils.damp(chairVel, 0, 2.6, dt);
    }

    // Globe slow idle + click spin
    handles.globePivot.rotation.y += globeVel * dt;
    globeVel = THREE.MathUtils.damp(globeVel, 0.22, 1.5, dt);

    // Floating decorative 2048 amber cube on bookshelf
    handles.miniCube.rotation.y = elapsed * 0.6;
    handles.miniCube.rotation.x = Math.sin(elapsed * 0.5) * 0.22;
    handles.miniCube.position.y = 1.92 + Math.sin(elapsed * 1.4) * 0.028;

    // Interactive Launchable Rocket
    const targetRocketY = computeRocketTargetHeight(
      roomState.rocketLaunched,
      elapsed,
      handles.rocketBaseY,
    );
    handles.rocketGroup.position.y = THREE.MathUtils.damp(
      handles.rocketGroup.position.y,
      targetRocketY,
      roomState.rocketLaunched ? 2.4 : 3.2,
      dt,
    );
    if (roomState.rocketLaunched) {
      handles.rocketGroup.rotation.y += dt * 0.9;
      handles.rocketFlame.visible = true;
      const flicker = 0.88 + Math.sin(elapsed * 32) * 0.14;
      handles.rocketFlame.scale.set(1, flicker, 1);
      handles.rocketLight.intensity = 3.2 + Math.sin(elapsed * 24) * 0.6;

      // Update exhaust smoke ring buffer in-place
      exhaustTimer += dt;
      const posAttr = handles.exhaustParticles.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      if (exhaustTimer > 0.03) {
        exhaustTimer = 0;
        const idx = exhaustCursor * 3;
        arr[idx] = 2.55 + (Math.random() - 0.5) * 0.14;
        arr[idx + 1] = handles.rocketGroup.position.y - 0.12;
        arr[idx + 2] = -1.92 + (Math.random() - 0.5) * 0.14;
        exhaustCursor = (exhaustCursor + 1) % (arr.length / 3);
      }
      for (let i = 0; i < arr.length; i += 3) {
        if (arr[i + 1] > -5) {
          arr[i + 1] -= dt * 1.45;
          if (arr[i + 1] < 0.72) arr[i + 1] = -10;
        }
      }
      posAttr.needsUpdate = true;
    } else {
      handles.rocketGroup.rotation.y = THREE.MathUtils.damp(
        handles.rocketGroup.rotation.y,
        0,
        3.5,
        dt,
      );
      const isDescending = handles.rocketGroup.position.y > handles.rocketBaseY + 0.06;
      handles.rocketFlame.visible = isDescending;
      handles.rocketLight.intensity = THREE.MathUtils.damp(
        handles.rocketLight.intensity,
        isDescending ? 1.4 : 0,
        6,
        dt,
      );
    }

    // Gentle floating dust motes drift
    handles.dustPoints.rotation.y = elapsed * 0.018;
    handles.dustPoints.position.y = Math.sin(elapsed * 0.35) * 0.08;
  };

  const stepCamera = (elapsed: number, dt: number) => {
    if (appMode === 'title') {
      // Gentle living showcase pan on Title Screen
      const swayX = Math.sin(elapsed * 0.22) * 0.45;
      const swayY = Math.cos(elapsed * 0.18) * 0.12;
      _desiredCamPos.set(
        CAMERA_PRESETS.overview.position.x + swayX,
        CAMERA_PRESETS.overview.position.y + swayY,
        CAMERA_PRESETS.overview.position.z,
      );
      camera.position.lerp(_desiredCamPos, Math.min(dt * 1.8, 1));
      controls.target.lerp(
        _desiredTarget.set(
          CAMERA_PRESETS.overview.target.x - 0.15,
          CAMERA_PRESETS.overview.target.y,
          CAMERA_PRESETS.overview.target.z,
        ),
        Math.min(dt * 2, 1),
      );
      controls.update();
      return;
    }

    if (cameraTransitionActive) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, 4.8, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, 4.8, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, 4.8, dt);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, 5.2, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, 5.2, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, 5.2, dt);

      const distPos = camera.position.distanceTo(_desiredCamPos);
      const distTgt = controls.target.distanceTo(_desiredTarget);
      if (distPos < 0.025 && distTgt < 0.025) {
        cameraTransitionActive = false;
      }
    }

    controls.update();
  };

  function tick() {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min((now - prevTime) / 1000, 0.05);
    prevTime = now;
    const elapsed = (now - startTime) / 1000;

    stepLighting(dt);
    stepAnimations(elapsed, dt);
    stepCamera(elapsed, dt);

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  return {
    syncState(state: RoomState, mode: 'title' | 'playing') {
      roomState = { ...state };
      const enteredPlaying = appMode === 'title' && mode === 'playing';
      appMode = mode;
      if (state.lightingMode !== lastLightingMode) {
        lastLightingMode = state.lightingMode;
        handles.windowSky.setMode(state.lightingMode);
      }
      if (enteredPlaying) {
        const preset = CAMERA_PRESETS.overview;
        _desiredCamPos.set(preset.position.x, preset.position.y, preset.position.z);
        _desiredTarget.set(preset.target.x, preset.target.y, preset.target.z);
        cameraTransitionActive = true;
      }
    },
    flyToPreset(presetId: CameraPresetId) {
      const preset = CAMERA_PRESETS[presetId];
      _desiredCamPos.set(preset.position.x, preset.position.y, preset.position.z);
      _desiredTarget.set(preset.target.x, preset.target.y, preset.target.z);
      cameraTransitionActive = true;
    },
    triggerChairSpin() {
      chairVel = 5.4;
    },
    triggerGlobeSpin() {
      globeVel = 7.2;
    },
    triggerMugClink() {
      mugWobble = 0.22;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      handles.texturesToDispose.forEach((t) => t.dispose());
      envTarget.dispose();
      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh || (child as THREE.Points).isPoints) {
          const obj = child as THREE.Mesh;
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
