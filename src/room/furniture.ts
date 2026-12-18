import * as THREE from 'three';
import { PROFILE } from '../data/profile';
import {
  createBookSpineTexture,
  createClockDialTexture,
  createContactShadowTexture,
  createCvStandTexture,
  createGamePosterTexture,
  createNameplateTexture,
  createOakFloorTextures,
  createPhoneScreenTexture,
  createPlasterWallTexture,
  createPrimaryMonitorTexture,
  createRugTexture,
  createSecondaryMonitorTexture,
  createWindowSkyTexture,
  type LiveMonitorCanvas,
  type LiveWindowSky,
} from './textures';
import type { StationId } from './roomState';

export type InteractiveAction =
  | { type: 'station'; station: StationId }
  | { type: 'toggle-lights' }
  | { type: 'toggle-lamp' }
  | { type: 'cycle-fan' }
  | { type: 'toggle-rocket' }
  | { type: 'spin-chair' }
  | { type: 'spin-globe' }
  | { type: 'clink-mug' }
  | { type: 'toggle-pc' };

export interface RoomHandles {
  interactables: THREE.Object3D[];
  primaryMonitor: LiveMonitorCanvas;
  windowSky: LiveWindowSky;
  fanBlades: THREE.Group;
  fanLightMat: THREE.MeshStandardMaterial;
  pcFanGroup: THREE.Group;
  pcLedMat: THREE.MeshStandardMaterial;
  pcAccentLight: THREE.PointLight;
  switchRocker: THREE.Mesh;
  deskLampHead: THREE.Group;
  deskLampBulbMat: THREE.MeshStandardMaterial;
  deskLampLight: THREE.SpotLight;
  floorLampBulbMat: THREE.MeshStandardMaterial;
  floorLampLight: THREE.PointLight;
  pictureLightMat: THREE.MeshStandardMaterial;
  pictureLight: THREE.PointLight;
  chairPivot: THREE.Group;
  globePivot: THREE.Group;
  mugGroup: THREE.Group;
  miniCube: THREE.Mesh;
  rocketGroup: THREE.Group;
  rocketFlame: THREE.Group;
  rocketLight: THREE.PointLight;
  rocketBaseY: number;
  clockHour: THREE.Group;
  clockMin: THREE.Group;
  clockSec: THREE.Group;
  curtainLeft: THREE.Mesh;
  curtainRight: THREE.Mesh;
  plantCanopy: THREE.Group;
  steamPuffs: THREE.Mesh[];
  dustPoints: THREE.Points;
  portraitFallbackMat: THREE.MeshStandardMaterial;
  books: { mesh: THREE.Mesh; baseX: number }[];
  texturesToDispose: THREE.Texture[];
  exhaustParticles: THREE.Points;
  ledStripMat: THREE.MeshStandardMaterial;
}

function tagInteractive(obj: THREE.Object3D, action: InteractiveAction, label: string) {
  obj.userData.action = action;
  obj.userData.label = label;
}

function makeContactShadow(
  texture: THREE.CanvasTexture,
  w: number,
  d: number,
  x: number,
  y: number,
  z: number,
  opacity = 0.42,
): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  return mesh;
}

export function buildRoom(
  scene: THREE.Scene,
  anisotropy: number,
  shadowEnabled: boolean,
): RoomHandles {
  const interactables: THREE.Object3D[] = [];
  const texturesToDispose: THREE.Texture[] = [];
  const shadowTex = createContactShadowTexture();
  texturesToDispose.push(shadowTex);

  const registerProxy = (
    parent: THREE.Object3D,
    size: [number, number, number],
    pos: [number, number, number],
    action: InteractiveAction,
    label: string,
  ) => {
    const proxy = new THREE.Mesh(
      new THREE.BoxGeometry(size[0], size[1], size[2]),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    proxy.position.set(pos[0], pos[1], pos[2]);
    tagInteractive(proxy, action, label);
    parent.add(proxy);
    interactables.push(proxy);
    return proxy;
  };

  // Shared PBR Materials
  const floorTex = createOakFloorTextures(anisotropy);
  texturesToDispose.push(floorTex.map, floorTex.bumpMap, floorTex.roughnessMap);

  const wallPlaster = createPlasterWallTexture(anisotropy, '#4d4741');
  const wallAccent = createPlasterWallTexture(anisotropy, '#333a43');
  texturesToDispose.push(
    wallPlaster.map,
    wallPlaster.bumpMap,
    wallAccent.map,
    wallAccent.bumpMap,
  );

  const rugTex = createRugTexture(anisotropy);
  texturesToDispose.push(rugTex);

  const matFloor = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: floorTex.map,
    bumpMap: floorTex.bumpMap,
    bumpScale: 0.014,
    roughnessMap: floorTex.roughnessMap,
    roughness: 0.68,
    metalness: 0.04,
  });

  const matWallMain = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: wallPlaster.map,
    bumpMap: wallPlaster.bumpMap,
    bumpScale: 0.008,
    roughness: 0.92,
    metalness: 0.0,
  });

  const matWallBack = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: wallAccent.map,
    bumpMap: wallAccent.bumpMap,
    bumpScale: 0.008,
    roughness: 0.9,
    metalness: 0.0,
  });

  const matCeiling = new THREE.MeshStandardMaterial({
    color: 0x35322e,
    roughness: 0.95,
    metalness: 0.0,
  });

  const matWalnut = new THREE.MeshStandardMaterial({
    color: 0x5c3c24,
    roughness: 0.56,
    metalness: 0.05,
  });

  const matDarkOak = new THREE.MeshStandardMaterial({
    color: 0x3c281b,
    roughness: 0.65,
    metalness: 0.04,
  });

  const matBlackSteel = new THREE.MeshStandardMaterial({
    color: 0x1c1e22,
    roughness: 0.36,
    metalness: 0.85,
  });

  const matBrushedBrass = new THREE.MeshPhysicalMaterial({
    color: 0xc89a4d,
    roughness: 0.24,
    metalness: 0.94,
    clearcoat: 0.25,
  });

  const matChrome = new THREE.MeshStandardMaterial({
    color: 0xd0d4d8,
    roughness: 0.18,
    metalness: 0.96,
  });

  const matCreamMatte = new THREE.MeshStandardMaterial({
    color: 0xe9e1d4,
    roughness: 0.84,
    metalness: 0.0,
  });

  const matLeather = new THREE.MeshStandardMaterial({
    color: 0x262321,
    roughness: 0.62,
    metalness: 0.08,
  });

  const matMeshFabric = new THREE.MeshStandardMaterial({
    color: 0x2f3339,
    roughness: 0.88,
    metalness: 0.04,
  });

  const matTrim = new THREE.MeshStandardMaterial({
    color: 0x24201c,
    roughness: 0.6,
    metalness: 0.08,
  });

  const setShadows = (mesh: THREE.Mesh, cast = true, receive = true) => {
    if (!shadowEnabled) return;
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
  };

  // =========================================================================
  // 1. ARCHITECTURAL SHELL (Floor, Walls, Recessed Window, Door, Baseboards)
  // =========================================================================
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 6.2), matFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0.1);
  setShadows(floor, false, true);
  scene.add(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 6.2), matCeiling);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 3.6, 0.1);
  scene.add(ceiling);

  // Subtle cutaway floor slab edge underneath
  const slab = new THREE.Mesh(new THREE.BoxGeometry(7.68, 0.16, 6.24), matTrim);
  slab.position.set(0, -0.085, 0.1);
  scene.add(slab);

  // Left wall (x = -3.8)
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 3.6), matWallMain);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-3.8, 1.8, 0.1);
  setShadows(leftWall, false, true);
  scene.add(leftWall);

  // Right wall (x = +3.8)
  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 3.6), matWallMain);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(3.8, 1.8, 0.1);
  setShadows(rightWall, false, true);
  scene.add(rightWall);

  // Back wall built around window opening (window: x from -0.25 to +2.15, y from 1.1 to 2.58)
  const backLeft = new THREE.Mesh(new THREE.BoxGeometry(3.55, 3.6, 0.18), matWallBack);
  backLeft.position.set(-2.025, 1.8, -3.09);
  setShadows(backLeft, false, true);
  scene.add(backLeft);

  const backRight = new THREE.Mesh(new THREE.BoxGeometry(1.65, 3.6, 0.18), matWallBack);
  backRight.position.set(2.975, 1.8, -3.09);
  setShadows(backRight, false, true);
  scene.add(backRight);

  const backBottom = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 0.18), matWallBack);
  backBottom.position.set(0.95, 0.55, -3.09);
  setShadows(backBottom, false, true);
  scene.add(backBottom);

  const backTop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.02, 0.18), matWallBack);
  backTop.position.set(0.95, 3.09, -3.09);
  setShadows(backTop, false, true);
  scene.add(backTop);

  // Slim architectural front-edge molding strips (never occludes angled views)
  const leftEdgeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.6, 0.05), matTrim);
  leftEdgeTrim.position.set(-3.8, 1.8, 3.2);
  scene.add(leftEdgeTrim);

  const rightEdgeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.6, 0.05), matTrim);
  rightEdgeTrim.position.set(3.8, 1.8, 3.2);
  scene.add(rightEdgeTrim);

  // Baseboards & crown molding
  const baseBack = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.13, 0.04), matTrim);
  baseBack.position.set(0, 0.065, -2.98);
  scene.add(baseBack);
  const baseLeft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.13, 6.2), matTrim);
  baseLeft.position.set(-3.78, 0.065, 0.1);
  scene.add(baseLeft);
  const baseRight = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.13, 6.2), matTrim);
  baseRight.position.set(3.78, 0.065, 0.1);
  scene.add(baseRight);

  // Woven Area Rug (offset Y by >= 0.015 to avoid z-fighting)
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.9, 0.022, 2.9),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: rugTex,
      roughness: 0.94,
      metalness: 0.0,
    }),
  );
  rug.position.set(0.0, 0.011, -0.78);
  setShadows(rug, false, true);
  scene.add(rug);

  // =========================================================================
  // 2. WINDOW WITH YEREVAN / MOUNT ARARAT SKY & MOVING CURTAINS
  // =========================================================================
  const windowSky = createWindowSkyTexture(anisotropy);
  texturesToDispose.push(windowSky.texture);
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 2.15),
    new THREE.MeshBasicMaterial({ map: windowSky.texture }),
  );
  skyPlane.position.set(0.95, 1.88, -3.32);
  scene.add(skyPlane);

  const windowGroup = new THREE.Group();
  windowGroup.position.set(0.95, 1.84, -3.02);

  // Frame perimeter + mullions
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.09, 0.22), matTrim);
  frameTop.position.set(0, 0.76, 0);
  const frameBot = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.07, 0.34), matWalnut);
  frameBot.position.set(0, -0.76, 0.06);
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.56, 0.22), matTrim);
  frameL.position.set(-1.21, 0, 0);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.56, 0.22), matTrim);
  frameR.position.set(1.21, 0, 0);
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.46, 0.08), matTrim);
  mullionV.position.set(0, 0, -0.02);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.045, 0.08), matTrim);
  mullionH.position.set(0, 0.08, -0.02);
  windowGroup.add(frameTop, frameBot, frameL, frameR, mullionV, mullionH);

  // Subtle translucent glass pane (no heavy transmission pass!)
  const glassPane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.34, 1.45),
    new THREE.MeshStandardMaterial({
      color: 0xcce0f5,
      transparent: true,
      opacity: 0.09,
      roughness: 0.08,
      metalness: 0.2,
      depthWrite: false,
    }),
  );
  glassPane.position.set(0, 0, -0.06);
  windowGroup.add(glassPane);

  // Curtain rod + softly pleated swaying drapes (kept clear of wall clock!)
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.66, 12), matBrushedBrass);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, 0.9, 0.13);
  windowGroup.add(rod);

  const curtainMat = new THREE.MeshStandardMaterial({
    color: 0x67615a,
    roughness: 0.94,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const pleatGeo = new THREE.CylinderGeometry(0.065, 0.075, 1.72, 10);
  const makeCurtainSide = (centerX: number) => {
    const group = new THREE.Mesh(new THREE.BoxGeometry(0.001, 0.001, 0.001), new THREE.MeshBasicMaterial({ visible: false }));
    group.position.set(centerX, 0.88, 0.14);
    for (let i = -1; i <= 1; i += 1) {
      const fold = new THREE.Mesh(pleatGeo, curtainMat);
      fold.position.set(i * 0.095, -0.86, i === 0 ? 0.025 : 0);
      fold.scale.set(1.0, 1.0, 0.55);
      group.add(fold);
    }
    return group;
  };
  const curtainLeft = makeCurtainSide(-1.14);
  const curtainRight = makeCurtainSide(1.14);
  windowGroup.add(curtainLeft, curtainRight);

  scene.add(windowGroup);

  // Small succulent on window sill
  const sillPot = new THREE.Group();
  sillPot.position.set(1.78, 1.12, -2.92);
  const potBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.048, 0.09, 12),
    new THREE.MeshStandardMaterial({ color: 0xaa6242, roughness: 0.88 }),
  );
  potBody.position.y = 0.045;
  sillPot.add(potBody);
  const succMat = new THREE.MeshStandardMaterial({ color: 0x4b7752, roughness: 0.7 });
  for (let i = 0; i < 6; i += 1) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.08, 6), succMat);
    const a = (i / 6) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.024, 0.11, Math.sin(a) * 0.024);
    leaf.rotation.z = -Math.cos(a) * 0.55;
    leaf.rotation.x = Math.sin(a) * 0.55;
    sillPot.add(leaf);
  }
  scene.add(sillPot);

  // =========================================================================
  // 3. DOOR WITH SOLID JAMBS & PHYSICAL WALL LIGHT SWITCH
  // =========================================================================
  const doorGroup = new THREE.Group();
  doorGroup.position.set(-3.77, 0, 1.65);
  doorGroup.rotation.y = Math.PI / 2;

  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.24, 0.05), matDarkOak);
  doorPanel.position.set(0, 1.12, 0.02);
  const doorJambL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.34, 0.09), matTrim);
  doorJambL.position.set(-0.525, 1.17, 0.02);
  const doorJambR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.34, 0.09), matTrim);
  doorJambR.position.set(0.525, 1.17, 0.02);
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.1, 0.09), matTrim);
  doorHeader.position.set(0, 2.29, 0.02);
  const doorInset1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.85, 0.02), matWalnut);
  doorInset1.position.set(0, 1.62, 0.048);
  const doorInset2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.72, 0.02), matWalnut);
  doorInset2.position.set(0, 0.58, 0.048);
  const handleBackplate = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.015), matBrushedBrass);
  handleBackplate.position.set(0.36, 1.02, 0.052);
  const handleLever = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.13, 10), matBrushedBrass);
  handleLever.rotation.z = Math.PI / 2;
  handleLever.position.set(0.31, 1.04, 0.08);
  doorGroup.add(doorPanel, doorJambL, doorJambR, doorHeader, doorInset1, doorInset2, handleBackplate, handleLever);
  scene.add(doorGroup);

  // Wall light switch plate next to door
  const switchGroup = new THREE.Group();
  switchGroup.position.set(-3.76, 1.28, 0.78);
  switchGroup.rotation.y = Math.PI / 2;
  const switchPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.024), matCreamMatte);
  const switchRocker = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.03), matWalnut);
  switchRocker.position.set(0, 0, 0.015);
  switchRocker.rotation.x = -0.22;
  switchGroup.add(switchPlate, switchRocker);
  registerProxy(switchGroup, [0.24, 0.34, 0.14], [0, 0, 0.04], { type: 'toggle-lights' }, 'Room Light Switch');
  scene.add(switchGroup);

  // =========================================================================
  // 4. WALL GALLERY FRAME (User's Real Photo) + Brass Picture Lamp
  // =========================================================================
  const portraitGroup = new THREE.Group();
  portraitGroup.position.set(-1.85, 2.08, -2.96);

  const frameOuterW = 0.92;
  const frameOuterH = 1.16;
  const frameBacking = new THREE.Mesh(new THREE.BoxGeometry(frameOuterW, frameOuterH, 0.04), matTrim);
  const fTop = new THREE.Mesh(new THREE.BoxGeometry(frameOuterW + 0.08, 0.055, 0.075), matWalnut);
  fTop.position.set(0, frameOuterH / 2 + 0.01, 0.02);
  const fBot = new THREE.Mesh(new THREE.BoxGeometry(frameOuterW + 0.08, 0.055, 0.075), matWalnut);
  fBot.position.set(0, -frameOuterH / 2 - 0.01, 0.02);
  const fL = new THREE.Mesh(new THREE.BoxGeometry(0.055, frameOuterH + 0.08, 0.075), matWalnut);
  fL.position.set(-frameOuterW / 2 - 0.01, 0, 0.02);
  const fR = new THREE.Mesh(new THREE.BoxGeometry(0.055, frameOuterH + 0.08, 0.075), matWalnut);
  fR.position.set(frameOuterW / 2 + 0.01, 0, 0.02);

  // Brass inner fillet
  const brassMatBorder = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.08, 0.045), matBrushedBrass);
  brassMatBorder.position.set(0, 0, 0.008);
  // Cream mat board
  const matBoard = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.04, 0.048), matCreamMatte);
  matBoard.position.set(0, 0, 0.012);

  // Load real attached portrait photo with graceful fallback
  const portraitFallbackMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.42,
    metalness: 0.04,
  });
  const loader = new THREE.TextureLoader();
  loader.load(
    PROFILE.portraitPath,
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = anisotropy;
      tex.needsUpdate = true;
      portraitFallbackMat.map = tex;
      portraitFallbackMat.needsUpdate = true;
      texturesToDispose.push(tex);
    },
    undefined,
    () => {
      // Fallback painted placeholder if asset unreachable
      portraitFallbackMat.color.set(0x3a3f47);
    },
  );
  const photoMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.9), portraitFallbackMat);
  photoMesh.position.set(0, 0.01, 0.039);

  // Museum engraved nameplate
  const nameplateTex = createNameplateTexture(anisotropy, 'Michael Balyan', 'Yerevan · Software Developer');
  texturesToDispose.push(nameplateTex);
  const nameplate = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.1, 0.015),
    new THREE.MeshStandardMaterial({ map: nameplateTex, roughness: 0.4, metalness: 0.4 }),
  );
  nameplate.position.set(0, -0.71, 0.015);

  // Brass picture light above frame
  const picBase = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.04), matBrushedBrass);
  picBase.position.set(0, 0.72, 0.015);
  const picArm = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.18, 10), matBrushedBrass);
  picArm.rotation.x = Math.PI / 2;
  picArm.position.set(0, 0.72, 0.1);
  const picShade = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.48, 14), matBrushedBrass);
  picShade.rotation.z = Math.PI / 2;
  picShade.position.set(0, 0.72, 0.19);
  const pictureLightMat = new THREE.MeshStandardMaterial({
    color: 0xffe4b8,
    emissive: 0xffb85c,
    emissiveIntensity: 1.6,
    roughness: 0.3,
  });
  const picBulb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.012, 0.022), pictureLightMat);
  picBulb.position.set(0, 0.695, 0.19);

  const pictureLight = new THREE.PointLight(0xffcb88, 1.15, 2.8, 2);
  pictureLight.position.set(0, 0.62, 0.28);

  portraitGroup.add(
    frameBacking,
    fTop,
    fBot,
    fL,
    fR,
    brassMatBorder,
    matBoard,
    photoMesh,
    nameplate,
    picBase,
    picArm,
    picShade,
    picBulb,
    pictureLight,
  );
  registerProxy(
    portraitGroup,
    [1.04, 1.32, 0.18],
    [0, 0, 0.05],
    { type: 'station', station: 'portrait' },
    'Framed Portrait — Michael Balyan',
  );
  scene.add(portraitGroup);

  // =========================================================================
  // 5. LIVE ANALOG WALL CLOCK (Positioned cleanly clear of curtain rod & lamp)
  // =========================================================================
  const clockGroup = new THREE.Group();
  clockGroup.position.set(-0.92, 2.66, -2.97);
  const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 32), matWalnut);
  clockRim.rotation.x = Math.PI / 2;
  const clockBrassRing = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.012, 12, 36), matBrushedBrass);
  clockBrassRing.position.z = 0.024;
  const dialTex = createClockDialTexture(anisotropy);
  texturesToDispose.push(dialTex);
  const dial = new THREE.Mesh(
    new THREE.CircleGeometry(0.22, 32),
    new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.45 }),
  );
  dial.position.z = 0.026;

  const clockHour = new THREE.Group();
  clockHour.position.z = 0.032;
  const hHand = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.11, 0.006), matBlackSteel);
  hHand.position.y = 0.045;
  clockHour.add(hHand);

  const clockMin = new THREE.Group();
  clockMin.position.z = 0.036;
  const mHand = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.155, 0.006), matBlackSteel);
  mHand.position.y = 0.068;
  clockMin.add(mHand);

  const clockSec = new THREE.Group();
  clockSec.position.z = 0.04;
  const sHand = new THREE.Mesh(
    new THREE.BoxGeometry(0.005, 0.175, 0.004),
    new THREE.MeshStandardMaterial({ color: 0xd9822b, roughness: 0.4 }),
  );
  sHand.position.y = 0.072;
  clockSec.add(sHand);

  const clockPin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.016, 12), matBrushedBrass);
  clockPin.rotation.x = Math.PI / 2;
  clockPin.position.z = 0.04;

  clockGroup.add(clockRim, clockBrassRing, dial, clockHour, clockMin, clockSec, clockPin);
  scene.add(clockGroup);

  // =========================================================================
  // 6. DEVELOPER DESK, DUAL MONITORS, CV STAND, PHONE, LAMP, KEYBOARD, MUG
  // =========================================================================
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0.0, 0, -2.02);

  // Thick walnut tabletop (top surface = 0.78m)
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.055, 0.92), matWalnut);
  deskTop.position.set(0, 0.7525, 0);
  setShadows(deskTop, true, true);
  deskGroup.add(deskTop);

  // Dual steel T-legs with feet and crossbar
  for (const side of [-1, 1]) {
    const lx = side * 1.12;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.78), matBlackSteel);
    foot.position.set(lx, 0.0175, 0);
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.71, 0.12), matBlackSteel);
    col.position.set(lx, 0.37, -0.05);
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.68), matBlackSteel);
    bracket.position.set(lx, 0.715, 0);
    setShadows(col, true, true);
    deskGroup.add(foot, col, bracket);
  }
  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.05, 0.05), matBlackSteel);
  crossbar.position.set(0, 0.56, -0.24);
  deskGroup.add(crossbar);

  // Subtle LED under-desk strip along back edge
  const ledStripMat = new THREE.MeshStandardMaterial({
    color: 0xffc682,
    emissive: 0xd9822b,
    emissiveIntensity: 1.4,
    roughness: 0.3,
  });
  const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.016, 0.018), ledStripMat);
  ledStrip.position.set(0, 0.715, -0.45);
  deskGroup.add(ledStrip);

  // Contact shadow under desk
  scene.add(makeContactShadow(shadowTex, 3.0, 1.35, 0, 0.024, -2.02, 0.38));

  // Desk mat
  const deskMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 0.008, 0.46),
    new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.94, metalness: 0.0 }),
  );
  deskMat.position.set(-0.1, 0.784, 0.18);
  setShadows(deskMat, false, true);
  deskGroup.add(deskMat);

  // Primary wide monitor (Michael Balyan — Software Developer)
  const monGroup = new THREE.Group();
  monGroup.position.set(-0.16, 0.78, -0.22);
  const monBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.018, 0.2), matBlackSteel);
  monBase.position.y = 0.009;
  const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.04), matBlackSteel);
  monStand.position.set(0, 0.18, -0.05);
  const monChassis = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.59, 0.042), matBlackSteel);
  monChassis.position.set(0, 0.48, 0);
  setShadows(monChassis, true, false);
  const primaryMonitor = createPrimaryMonitorTexture(anisotropy);
  texturesToDispose.push(primaryMonitor.texture);
  const monScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.96, 0.535),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: primaryMonitor.texture,
      emissive: 0xffffff,
      emissiveMap: primaryMonitor.texture,
      emissiveIntensity: 0.75,
      roughness: 0.18,
      metalness: 0.1,
    }),
  );
  monScreen.position.set(0, 0.48, 0.023);
  monGroup.add(monBase, monStand, monChassis, monScreen);
  registerProxy(
    monGroup,
    [1.06, 0.64, 0.2],
    [0, 0.48, 0.02],
    { type: 'station', station: 'profile' },
    'Primary Monitor — Profile',
  );
  deskGroup.add(monGroup);

  // Vertical secondary monitor (Projects & Games)
  const secGroup = new THREE.Group();
  secGroup.position.set(0.58, 0.78, -0.14);
  secGroup.rotation.y = -0.34;
  const secBase = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.016, 0.18), matBlackSteel);
  secBase.position.y = 0.008;
  const secStand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.036), matBlackSteel);
  secStand.position.set(0, 0.19, -0.04);
  const secChassis = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.62, 0.038), matBlackSteel);
  secChassis.position.set(0, 0.49, 0);
  setShadows(secChassis, true, false);
  const secTex = createSecondaryMonitorTexture(anisotropy);
  texturesToDispose.push(secTex);
  const secScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.37, 0.565),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: secTex,
      emissive: 0xffffff,
      emissiveMap: secTex,
      emissiveIntensity: 0.72,
      roughness: 0.2,
    }),
  );
  secScreen.position.set(0, 0.49, 0.021);
  secGroup.add(secBase, secStand, secChassis, secScreen);
  registerProxy(
    secGroup,
    [0.45, 0.66, 0.18],
    [0, 0.48, 0.02],
    { type: 'station', station: 'projects' },
    'Secondary Monitor — Projects & Games',
  );
  deskGroup.add(secGroup);

  // Mechanical keyboard (composite rows)
  const kbGroup = new THREE.Group();
  kbGroup.position.set(-0.18, 0.788, 0.22);
  const kbBody = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.024, 0.16), matBlackSteel);
  kbBody.position.y = 0.012;
  kbBody.rotation.x = 0.06;
  kbGroup.add(kbBody);
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x3b3f47, roughness: 0.55 });
  const accentKeyMat = new THREE.MeshStandardMaterial({ color: 0xd9822b, roughness: 0.45 });
  for (let r = 0; r < 4; r += 1) {
    const rowMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.012, 0.024),
      r === 0 ? accentKeyMat : keyMat,
    );
    rowMesh.position.set(0, 0.026 + (3 - r) * 0.002, -0.05 + r * 0.032);
    rowMesh.rotation.x = 0.06;
    kbGroup.add(rowMesh);
  }
  deskGroup.add(kbGroup);

  // Wireless mouse
  const mouse = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 14, 10),
    matLeather,
  );
  mouse.scale.set(0.85, 0.58, 1.38);
  mouse.position.set(0.24, 0.8, 0.23);
  deskGroup.add(mouse);

  // Acrylic Desktop CV Stand (Michael's CV Miniature + link to PDF!)
  const cvStandGroup = new THREE.Group();
  cvStandGroup.position.set(0.98, 0.78, 0.14);
  cvStandGroup.rotation.y = -0.38;
  const cvBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.028, 0.14), matWalnut);
  cvBase.position.y = 0.014;
  const cvAcrylic = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.42, 0.018),
    new THREE.MeshStandardMaterial({
      color: 0xdbe6f0,
      transparent: true,
      opacity: 0.45,
      roughness: 0.12,
      metalness: 0.1,
    }),
  );
  cvAcrylic.position.set(0, 0.22, -0.015);
  cvAcrylic.rotation.x = -0.22;

  const cvTex = createCvStandTexture(anisotropy);
  texturesToDispose.push(cvTex);
  const cvSheet = new THREE.Mesh(
    new THREE.PlaneGeometry(0.275, 0.39),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: cvTex,
      roughness: 0.42,
      emissive: 0xffffff,
      emissiveMap: cvTex,
      emissiveIntensity: 0.16,
    }),
  );
  cvSheet.position.set(0, 0.22, -0.004);
  cvSheet.rotation.x = -0.22;
  cvStandGroup.add(cvBase, cvAcrylic, cvSheet);
  registerProxy(
    cvStandGroup,
    [0.36, 0.46, 0.2],
    [0, 0.23, 0],
    { type: 'station', station: 'cv' },
    'CV Stand — Open & Download PDF',
  );
  deskGroup.add(cvStandGroup);

  // Smartphone on charging dock
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(-1.02, 0.78, 0.24);
  phoneGroup.rotation.y = 0.36;
  const dockBase = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.12), matBlackSteel);
  dockBase.position.y = 0.011;
  const dockBack = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.12, 0.016), matBlackSteel);
  dockBack.position.set(0, 0.068, -0.032);
  dockBack.rotation.x = -0.28;
  const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.195, 0.012), matChrome);
  phoneBody.position.set(0, 0.112, -0.008);
  phoneBody.rotation.x = -0.28;
  const phoneTex = createPhoneScreenTexture(anisotropy);
  texturesToDispose.push(phoneTex);
  const phoneScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.086, 0.18),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: phoneTex,
      emissive: 0xffffff,
      emissiveMap: phoneTex,
      emissiveIntensity: 0.7,
      roughness: 0.15,
    }),
  );
  phoneScreen.position.set(0, 0.112, 0.0);
  phoneScreen.rotation.x = -0.28;
  phoneGroup.add(dockBase, dockBack, phoneBody, phoneScreen);
  registerProxy(
    phoneGroup,
    [0.2, 0.26, 0.2],
    [0, 0.12, 0],
    { type: 'station', station: 'contact' },
    'Smartphone — Contact Info',
  );
  deskGroup.add(phoneGroup);

  // Articulated Architect Desk Lamp
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-0.92, 0.78, -0.24);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.125, 0.03, 20), matBlackSteel);
  lampBase.position.y = 0.015;
  const lampLower = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 10), matBrushedBrass);
  lampLower.position.set(-0.04, 0.21, -0.02);
  lampLower.rotation.z = 0.2;
  const lampJoint = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), matBrushedBrass);
  lampJoint.position.set(-0.08, 0.41, -0.02);
  const deskLampHead = new THREE.Group();
  deskLampHead.position.set(-0.08, 0.41, -0.02);
  const lampUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.36, 10), matBrushedBrass);
  lampUpper.position.set(0.14, 0.1, 0.06);
  lampUpper.rotation.z = -1.04;
  lampUpper.rotation.y = -0.35;
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.17, 18, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x2a2d32,
      roughness: 0.42,
      metalness: 0.75,
      side: THREE.DoubleSide,
    }),
  );
  shade.position.set(0.28, 0.14, 0.12);
  shade.rotation.z = 0.35;
  const deskLampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff0d2,
    emissive: 0xffb35c,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), deskLampBulbMat);
  bulb.position.set(0.295, 0.095, 0.12);

  const deskLampLight = new THREE.SpotLight(0xffcb80, 6.2, 5.2, Math.PI / 3, 0.55, 1.5);
  deskLampLight.position.set(0.295, 0.1, 0.12);
  deskLampLight.target.position.set(0.42, -0.68, 0.36);
  deskLampHead.add(lampUpper, shade, bulb, deskLampLight, deskLampLight.target);
  lampGroup.add(lampBase, lampLower, lampJoint, deskLampHead);
  registerProxy(
    lampGroup,
    [0.42, 0.62, 0.38],
    [0.12, 0.34, 0.04],
    { type: 'toggle-lamp' },
    'Desk Lamp Toggle',
  );
  deskGroup.add(lampGroup);

  // Ceramic Coffee Mug with saucer + rising steam puffs
  const mugGroup = new THREE.Group();
  mugGroup.position.set(-0.62, 0.78, 0.28);
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.012, 18), matCreamMatte);
  saucer.position.y = 0.006;
  const mugBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.04, 0.1, 18),
    new THREE.MeshStandardMaterial({ color: 0xc26c3a, roughness: 0.35, metalness: 0.05 }),
  );
  mugBody.position.y = 0.062;
  const mugCoffee = new THREE.Mesh(
    new THREE.CircleGeometry(0.038, 16),
    new THREE.MeshStandardMaterial({ color: 0x2c1b12, roughness: 0.15 }),
  );
  mugCoffee.rotation.x = -Math.PI / 2;
  mugCoffee.position.y = 0.108;
  const mugHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.028, 0.007, 8, 16, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xc26c3a, roughness: 0.35 }),
  );
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.042, 0.065, 0);
  mugGroup.add(saucer, mugBody, mugCoffee, mugHandle);

  const steamPuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i += 1) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 8, 6),
      new THREE.MeshBasicMaterial({
        color: 0xf4efe8,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      }),
    );
    puff.position.set(0, 0.15 + i * 0.08, 0);
    puff.userData.phase = i * 0.25;
    mugGroup.add(puff);
    steamPuffs.push(puff);
  }
  registerProxy(
    mugGroup,
    [0.16, 0.18, 0.16],
    [0, 0.08, 0],
    { type: 'clink-mug' },
    'Coffee Mug',
  );
  deskGroup.add(mugGroup);

  scene.add(deskGroup);

  // =========================================================================
  // 7. PC TOWER WITH TEMPERED GLASS & SPINNING FAN
  // =========================================================================
  const pcGroup = new THREE.Group();
  pcGroup.position.set(-1.62, 0, -2.02);
  scene.add(makeContactShadow(shadowTex, 0.65, 0.85, -1.62, 0.024, -2.02, 0.45));

  const pcCase = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.56, 0.54), matBlackSteel);
  pcCase.position.y = 0.295;
  setShadows(pcCase, true, true);
  const pcFrontTrim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 0.02), matTrim);
  pcFrontTrim.position.set(0, 0.295, 0.275);
  const pcLedMat = new THREE.MeshStandardMaterial({
    color: 0xe59843,
    emissive: 0xd9822b,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const pcLedBar = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.36, 0.012), pcLedMat);
  pcLedBar.position.set(0.085, 0.3, 0.285);

  // Interior glass viewing recess + spinning fan
  const pcRecess = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.44, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x0e1014, roughness: 0.5 }),
  );
  pcRecess.position.set(0.125, 0.3, 0);
  const pcFanGroup = new THREE.Group();
  pcFanGroup.position.set(0.14, 0.32, 0.08);
  const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.016, 12), matBrushedBrass);
  fanHub.rotation.z = Math.PI / 2;
  pcFanGroup.add(fanHub);
  for (let i = 0; i < 6; i += 1) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.095, 0.032), matChrome);
    const a = (i / 6) * Math.PI * 2;
    blade.position.set(0, Math.cos(a) * 0.055, Math.sin(a) * 0.055);
    blade.rotation.x = a;
    pcFanGroup.add(blade);
  }
  const pcGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.45, 0.47),
    new THREE.MeshStandardMaterial({
      color: 0xaabccc,
      transparent: true,
      opacity: 0.14,
      roughness: 0.08,
      depthWrite: false,
    }),
  );
  pcGlass.rotation.y = Math.PI / 2;
  pcGlass.position.set(0.138, 0.3, 0);

  const pcAccentLight = new THREE.PointLight(0xd9822b, 0.85, 1.4, 2);
  pcAccentLight.position.set(0.24, 0.32, 0.06);

  pcGroup.add(pcCase, pcFrontTrim, pcLedBar, pcRecess, pcFanGroup, pcGlass, pcAccentLight);
  registerProxy(
    pcGroup,
    [0.36, 0.62, 0.62],
    [0, 0.3, 0],
    { type: 'toggle-pc' },
    'PC Tower — Boost Fans',
  );
  scene.add(pcGroup);

  // =========================================================================
  // 8. ERGONOMIC SWIVEL DESK CHAIR
  // =========================================================================
  const chairGroup = new THREE.Group();
  chairGroup.position.set(-0.18, 0, -0.92);
  scene.add(makeContactShadow(shadowTex, 0.95, 0.95, -0.18, 0.025, -0.92, 0.44));

  // 5-star wheeled base (stationary)
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.34), matBlackSteel);
    arm.position.set(Math.sin(a) * 0.16, 0.075, Math.cos(a) * 0.16);
    arm.rotation.y = a;
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.024, 12), matTrim);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(a) * 0.31, 0.028, Math.cos(a) * 0.31);
    chairGroup.add(arm, wheel);
  }
  const gasLift = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.42, 14), matChrome);
  gasLift.position.y = 0.28;
  chairGroup.add(gasLift);

  // Pivoting upper seat assembly
  const chairPivot = new THREE.Group();
  chairPivot.position.y = 0.49;
  chairPivot.rotation.y = 0.46; // Inviting angled pose
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.085, 0.54), matLeather);
  seat.position.set(0, 0.02, 0);
  setShadows(seat, true, true);
  const backSpine = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.05), matBlackSteel);
  backSpine.position.set(0, 0.3, 0.28);
  backSpine.rotation.x = 0.12;
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.58, 0.06), matMeshFabric);
  backrest.position.set(0, 0.42, 0.25);
  backrest.rotation.x = 0.12;
  setShadows(backrest, true, true);
  const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.06), matLeather);
  headrest.position.set(0, 0.78, 0.28);
  headrest.rotation.x = -0.1;

  for (const side of [-1, 1]) {
    const armPost = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.24, 0.036), matBlackSteel);
    armPost.position.set(side * 0.29, 0.15, 0.02);
    const armPad = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.028, 0.28), matLeather);
    armPad.position.set(side * 0.29, 0.275, -0.02);
    chairPivot.add(armPost, armPad);
  }
  chairPivot.add(seat, backSpine, backrest, headrest);
  chairGroup.add(chairPivot);
  registerProxy(
    chairGroup,
    [0.72, 1.25, 0.72],
    [0, 0.65, 0],
    { type: 'spin-chair' },
    'Desk Chair — Spin',
  );
  scene.add(chairGroup);

  // =========================================================================
  // 9. TALL WALNUT BOOKSHELF (Education YSCI, Stack, Languages, Spinning Globe)
  // =========================================================================
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(-3.46, 0, -0.78);
  scene.add(makeContactShadow(shadowTex, 0.9, 2.3, -3.46, 0.022, -0.78, 0.4));

  const sW = 0.42; // X depth
  const sL = 2.04; // Z width
  const sH = 2.28; // Y height
  const sideA = new THREE.Mesh(new THREE.BoxGeometry(sW, sH, 0.05), matDarkOak);
  sideA.position.set(0, sH / 2, -sL / 2 + 0.025);
  const sideB = new THREE.Mesh(new THREE.BoxGeometry(sW, sH, 0.05), matDarkOak);
  sideB.position.set(0, sH / 2, sL / 2 - 0.025);
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.04, sH, sL), matTrim);
  backPanel.position.set(-sW / 2 + 0.02, sH / 2, 0);
  setShadows(sideA, true, true);
  setShadows(sideB, true, true);
  shelfGroup.add(sideA, sideB, backPanel);

  const shelfHeights = [0.08, 0.62, 1.16, 1.7, 2.24];
  shelfHeights.forEach((sy) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(sW, 0.045, sL - 0.04), matWalnut);
    plank.position.set(0, sy, 0);
    setShadows(plank, true, true);
    shelfGroup.add(plank);
  });

  // Labeled Books with clickable spines
  const booksSpec = [
    { label: 'JAVA OOP', color: '#8f3926', shelf: 2, z: -0.72, h: 0.36 },
    { label: 'C# .NET', color: '#2b4f6c', shelf: 2, z: -0.61, h: 0.33 },
    { label: 'SPRING', color: '#3b6647', shelf: 2, z: -0.5, h: 0.35 },
    { label: 'CLEAN CODE', color: '#6b4f34', shelf: 2, z: -0.39, h: 0.34 },
    { label: 'MYSQL', color: '#2d5c66', shelf: 2, z: -0.28, h: 0.31 },
    { label: 'MONGODB', color: '#395a3d', shelf: 2, z: -0.18, h: 0.32 },
    { label: 'YSCI 2027', color: '#7a2e45', shelf: 1, z: -0.68, h: 0.37 },
    { label: 'ENGLISH B1', color: '#2f4566', shelf: 1, z: -0.56, h: 0.34 },
    { label: 'RUSSIAN', color: '#5b4363', shelf: 1, z: -0.45, h: 0.32 },
    { label: 'ALGORITHMS', color: '#9c6326', shelf: 1, z: -0.34, h: 0.35 },
  ];
  const books: { mesh: THREE.Mesh; baseX: number }[] = [];
  const bookPageMat = new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.9 });
  booksSpec.forEach((b) => {
    const spineTex = createBookSpineTexture(anisotropy, b.label, b.color);
    texturesToDispose.push(spineTex);
    const coverMat = new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.78 });
    const spineMat = new THREE.MeshStandardMaterial({ map: spineTex, roughness: 0.7 });
    // Box faces: +X (facing room!), -X, +Y, -Y, +Z, -Z
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, b.h, 0.088), [
      spineMat,
      bookPageMat,
      bookPageMat,
      bookPageMat,
      coverMat,
      coverMat,
    ]);
    const yBase = shelfHeights[b.shelf] + 0.0225;
    mesh.position.set(0.03, yBase + b.h / 2, b.z);
    setShadows(mesh, true, true);
    shelfGroup.add(mesh);
    books.push({ mesh, baseX: 0.03 });
  });

  // Spinning Brass Globe on middle shelf
  const globeStand = new THREE.Group();
  globeStand.position.set(0.02, shelfHeights[2] + 0.0225, 0.56);
  const gBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.026, 20), matBrushedBrass);
  gBase.position.y = 0.013;
  const gStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.12, 10), matBrushedBrass);
  gStem.position.y = 0.075;
  const gArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.155, 0.01, 10, 28, Math.PI),
    matBrushedBrass,
  );
  gArc.position.y = 0.23;
  gArc.rotation.z = -Math.PI / 2;
  const globePivot = new THREE.Group();
  globePivot.position.y = 0.23;
  const globeSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.132, 24, 18),
    new THREE.MeshStandardMaterial({ color: 0x3b6376, roughness: 0.42, metalness: 0.18 }),
  );
  const eqRing = new THREE.Mesh(new THREE.TorusGeometry(0.134, 0.004, 8, 28), matBrushedBrass);
  eqRing.rotation.x = Math.PI / 2;
  globePivot.add(globeSphere, eqRing);
  globeStand.add(gBase, gStem, gArc, globePivot);
  registerProxy(
    globeStand,
    [0.32, 0.42, 0.32],
    [0, 0.2, 0],
    { type: 'spin-globe' },
    'Globe — Spin',
  );
  shelfGroup.add(globeStand);

  // Decorative floating 2048 amber cube sculpture on upper shelf
  const miniCube = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.18, 0.18),
    new THREE.MeshPhysicalMaterial({
      color: 0xd9822b,
      roughness: 0.22,
      metalness: 0.45,
      clearcoat: 0.8,
    }),
  );
  miniCube.position.set(0.02, shelfHeights[3] + 0.2, 0.42);
  shelfGroup.add(miniCube);

  // Register bookshelf clickable proxy (excluding the globe zone so globe clicks cleanly)
  registerProxy(
    shelfGroup,
    [0.5, 2.25, 1.3],
    [0.05, 1.12, -0.35],
    { type: 'station', station: 'shelf' },
    'Bookshelf — Education & Tech Stack',
  );
  scene.add(shelfGroup);

  // =========================================================================
  // 10. SIDE PEDESTAL & LAUNCHABLE INTERACTIVE ROCKET (NO SpaceMobile!)
  // =========================================================================
  const pedGroup = new THREE.Group();
  pedGroup.position.set(2.55, 0, -1.92);
  scene.add(makeContactShadow(shadowTex, 1.0, 1.0, 2.55, 0.024, -1.92, 0.46));

  const pedTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.045, 0.76), matWalnut);
  pedTop.position.y = 0.7575;
  setShadows(pedTop, true, true);
  const pedBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.74, 16), matBlackSteel);
  pedBody.position.y = 0.37;
  setShadows(pedBody, true, true);
  pedGroup.add(pedTop, pedBody);

  // Launch pad ring on pedestal
  const padRing = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.024, 24), matBrushedBrass);
  padRing.position.y = 0.792;
  pedGroup.add(padRing);
  scene.add(pedGroup);

  // Rocket composite group (bottom rests flush at y = 0.805)
  const rocketBaseY = 0.805;
  const rocketGroup = new THREE.Group();
  rocketGroup.position.set(2.55, rocketBaseY, -1.92);

  const hullMat = new THREE.MeshPhysicalMaterial({
    color: 0xeae5dc,
    roughness: 0.28,
    metalness: 0.12,
    clearcoat: 0.65,
  });
  const rocketAccentMat = new THREE.MeshStandardMaterial({
    color: 0xc8552b,
    roughness: 0.36,
    metalness: 0.2,
  });

  // Nozzle + skirt
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.088, 0.09, 18), matBlackSteel);
  nozzle.position.y = 0.045;
  // Lower stage fuselage
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.128, 0.56, 24), hullMat);
  fuselage.position.y = 0.36;
  setShadows(fuselage, true, false);
  // Metallic collar band
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.042, 24), matBrushedBrass);
  band.position.y = 0.58;
  // Nosecone
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.28, 24), rocketAccentMat);
  nose.position.y = 0.78;
  // Porthole window
  const portRing = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 10, 20), matBrushedBrass);
  portRing.position.set(0, 0.43, 0.118);
  const portGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.04, 18),
    new THREE.MeshStandardMaterial({
      color: 0x62b4d9,
      emissive: 0x2b6e8c,
      emissiveIntensity: 0.65,
      roughness: 0.12,
      metalness: 0.3,
    }),
  );
  portGlass.position.set(0, 0.43, 0.122);

  // 4 Swept Fins
  for (let i = 0; i < 4; i += 1) {
    const finAngle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.22, 0.14), rocketAccentMat);
    fin.position.set(Math.sin(finAngle) * 0.16, 0.16, Math.cos(finAngle) * 0.16);
    fin.rotation.y = finAngle;
    rocketGroup.add(fin);
  }

  // Thruster flame cone (hidden when docked)
  const rocketFlame = new THREE.Group();
  rocketFlame.visible = false;
  const outerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.088, 0.44, 16),
    new THREE.MeshBasicMaterial({
      color: 0xf27d2e,
      transparent: true,
      opacity: 0.82,
    }),
  );
  outerFlame.rotation.x = Math.PI;
  outerFlame.position.y = -0.2;
  const innerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.048, 0.26, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff0c2 }),
  );
  innerFlame.rotation.x = Math.PI;
  innerFlame.position.y = -0.11;
  rocketFlame.add(outerFlame, innerFlame);

  const rocketLight = new THREE.PointLight(0xff9b42, 0, 4.5, 2);
  rocketLight.position.y = -0.25;

  rocketGroup.add(nozzle, fuselage, band, nose, portRing, portGlass, rocketFlame, rocketLight);
  registerProxy(
    rocketGroup,
    [0.52, 1.05, 0.52],
    [0, 0.48, 0],
    { type: 'toggle-rocket' },
    'Interactive Rocket — Launch & Future Lab',
  );
  scene.add(rocketGroup);

  // Exhaust smoke particle ring buffer (zero GC)
  const exhaustCount = 36;
  const exhaustPos = new Float32Array(exhaustCount * 3);
  for (let i = 0; i < exhaustCount; i += 1) {
    exhaustPos[i * 3] = 2.55;
    exhaustPos[i * 3 + 1] = -10; // Hidden below floor until launched
    exhaustPos[i * 3 + 2] = -1.92;
  }
  const exhaustGeo = new THREE.BufferGeometry();
  exhaustGeo.setAttribute('position', new THREE.BufferAttribute(exhaustPos, 3));
  const exhaustParticles = new THREE.Points(
    exhaustGeo,
    new THREE.PointsMaterial({
      color: 0xf2c99b,
      size: 0.14,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
  );
  exhaustParticles.frustumCulled = false;
  scene.add(exhaustParticles);

  // =========================================================================
  // 11. RIGHT WALL FRAMED GAME POSTERS (AirSlash & 2048 Flow)
  // =========================================================================
  const buildPoster = (
    variant: 'airslash' | '2048',
    zPos: number,
    label: string,
  ) => {
    const pGroup = new THREE.Group();
    pGroup.position.set(3.75, 1.92, zPos);
    pGroup.rotation.y = -Math.PI / 2;
    const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.14, 0.045), matBlackSteel);
    const pTex = createGamePosterTexture(anisotropy, variant);
    texturesToDispose.push(pTex);
    const pArt = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 1.02),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: pTex,
        roughness: 0.32,
        emissive: 0xffffff,
        emissiveMap: pTex,
        emissiveIntensity: 0.14,
      }),
    );
    pArt.position.z = 0.025;
    pGroup.add(pFrame, pArt);
    registerProxy(
      pGroup,
      [0.92, 1.2, 0.14],
      [0, 0, 0.04],
      { type: 'station', station: 'projects' },
      label,
    );
    scene.add(pGroup);
  };
  buildPoster('airslash', -1.35, 'AirSlash Game Poster');
  buildPoster('2048', -0.05, '2048 Flow Game Poster');

  // =========================================================================
  // 12. TRIPOD FLOOR LAMP (Right-back corner)
  // =========================================================================
  const floorLamp = new THREE.Group();
  floorLamp.position.set(3.25, 0, -2.35);
  scene.add(makeContactShadow(shadowTex, 0.9, 0.9, 3.25, 0.022, -2.35, 0.35));
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 1.48, 10), matWalnut);
    leg.position.set(Math.cos(a) * 0.14, 0.72, Math.sin(a) * 0.14);
    leg.rotation.z = Math.cos(a) * 0.16;
    leg.rotation.x = -Math.sin(a) * 0.16;
    floorLamp.add(leg);
  }
  const fShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.25, 0.34, 24, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xe6d6be,
      emissive: 0xd99b52,
      emissiveIntensity: 0.45,
      roughness: 0.85,
      side: THREE.DoubleSide,
    }),
  );
  fShade.position.y = 1.56;
  const floorLampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe8c2,
    emissive: 0xffb35c,
    emissiveIntensity: 1.8,
  });
  const fBulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), floorLampBulbMat);
  fBulb.position.y = 1.5;
  const floorLampLight = new THREE.PointLight(0xffcb8a, 4.2, 7.5, 2);
  floorLampLight.position.y = 1.52;
  floorLamp.add(fShade, fBulb, floorLampLight);
  scene.add(floorLamp);

  // =========================================================================
  // 13. LARGE POTTED PLANT (Gently swaying in ceiling fan breeze)
  // =========================================================================
  const plantGroup = new THREE.Group();
  plantGroup.position.set(3.2, 0, 1.05);
  scene.add(makeContactShadow(shadowTex, 0.85, 0.85, 3.2, 0.022, 1.05, 0.42));

  const pSaucer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.22, 0.03, 20),
    new THREE.MeshStandardMaterial({ color: 0x8f4e34, roughness: 0.88 }),
  );
  pSaucer.position.y = 0.015;
  const pPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.16, 0.36, 20),
    new THREE.MeshStandardMaterial({ color: 0xa65f42, roughness: 0.86 }),
  );
  pPot.position.y = 0.2;
  setShadows(pPot, true, true);
  const pSoil = new THREE.Mesh(
    new THREE.CircleGeometry(0.21, 18),
    new THREE.MeshStandardMaterial({ color: 0x2c2017, roughness: 0.96 }),
  );
  pSoil.rotation.x = -Math.PI / 2;
  pSoil.position.y = 0.37;
  plantGroup.add(pSaucer, pPot, pSoil);

  const plantCanopy = new THREE.Group();
  plantCanopy.position.y = 0.36;
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b593c, roughness: 0.78 });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x426e45,
    roughness: 0.48,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const h = 0.45 + (i % 3) * 0.18;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, h, 8), stemMat);
    stem.position.set(Math.cos(a) * 0.08, h * 0.48, Math.sin(a) * 0.08);
    stem.rotation.z = -Math.cos(a) * 0.32;
    stem.rotation.x = Math.sin(a) * 0.32;
    plantCanopy.add(stem);

    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), leafMat);
    leaf.scale.set(0.8, 0.12, 1.35);
    leaf.position.set(Math.cos(a) * (0.18 + (i % 2) * 0.06), h * 0.92, Math.sin(a) * (0.18 + (i % 2) * 0.06));
    leaf.rotation.y = -a + Math.PI / 2;
    leaf.rotation.x = 0.35;
    plantCanopy.add(leaf);
  }
  plantGroup.add(plantCanopy);
  scene.add(plantGroup);

  // =========================================================================
  // 14. COMPOSITE 5-BLADE CEILING FAN (Rotates based on fanSpeed!)
  // =========================================================================
  const fanGroup = new THREE.Group();
  fanGroup.position.set(0.0, 3.6, -0.2);
  const fanCanopy = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.08, 20), matBlackSteel);
  fanCanopy.position.y = -0.04;
  const fanRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 12), matBlackSteel);
  fanRod.position.y = -0.22;
  const fanBlades = new THREE.Group();
  fanBlades.position.y = -0.4;
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.1, 24), matBrushedBrass);
  fanBlades.add(motor);
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.rotation.y = a;
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.015, 0.22), matBlackSteel);
    bracket.position.set(0, 0, 0.2);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.016, 0.72), matWalnut);
    blade.position.set(0, 0, 0.56);
    blade.rotation.z = 0.14;
    holder.add(bracket, blade);
    fanBlades.add(holder);
  }
  const fanLightMat = new THREE.MeshStandardMaterial({
    color: 0xf7eee0,
    emissive: 0xffd194,
    emissiveIntensity: 0.4,
    roughness: 0.25,
  });
  const fanGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 12), fanLightMat);
  fanGlobe.scale.set(1, 0.55, 1);
  fanGlobe.position.y = -0.075;
  fanBlades.add(fanGlobe);

  fanGroup.add(fanCanopy, fanRod, fanBlades);
  registerProxy(
    fanGroup,
    [1.6, 0.36, 1.6],
    [0, -0.4, 0],
    { type: 'cycle-fan' },
    'Ceiling Fan — Cycle Speed',
  );
  scene.add(fanGroup);

  // =========================================================================
  // 15. FLOATING DUST MOTES (Ambient living atmosphere)
  // =========================================================================
  const dustCount = 55;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i += 1) {
    dustPos[i * 3] = (((i * 73) % 100) / 100 - 0.5) * 6.2;
    dustPos[i * 3 + 1] = 0.3 + ((i * 37) % 100) / 100 * 2.8;
    dustPos[i * 3 + 2] = (((i * 59) % 100) / 100 - 0.5) * 4.8 - 0.3;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustPoints = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      color: 0xffe4be,
      size: 0.032,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    }),
  );
  scene.add(dustPoints);

  return {
    interactables,
    primaryMonitor,
    windowSky,
    fanBlades,
    fanLightMat,
    pcFanGroup,
    pcLedMat,
    pcAccentLight,
    switchRocker,
    deskLampHead,
    deskLampBulbMat,
    deskLampLight,
    floorLampBulbMat,
    floorLampLight,
    pictureLightMat,
    pictureLight,
    chairPivot,
    globePivot,
    mugGroup,
    miniCube,
    rocketGroup,
    rocketFlame,
    rocketLight,
    rocketBaseY,
    clockHour,
    clockMin,
    clockSec,
    curtainLeft,
    curtainRight,
    plantCanopy,
    steamPuffs,
    dustPoints,
    portraitFallbackMat,
    books,
    texturesToDispose,
    exhaustParticles,
    ledStripMat,
  };
}
