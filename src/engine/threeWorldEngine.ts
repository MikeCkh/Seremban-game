import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BUILDINGS } from '../data/buildings';
import { BUS_STOPS } from '../data/busStops';
import { CORE_BX, CORE_BY } from '../data/mapConstants';
import {
  CatEntity,
  Direction,
  FishingState,
  FloatingToast,
  ForageNode,
  GameState,
  NPCRuntime,
  SaveData,
  TileKind,
  TrafficCar,
} from '../types/game';
import { createSkyDome3D, SkyDome3D } from './threeAtmosphere';
import {
  applyStudioEnvironment,
  createMaterialPalette,
  createStudioRenderer,
  detectSoftwareGl,
  MaterialPalette,
} from './threeMaterials';
import {
  CatRig,
  CharacterRig,
  createCat3D,
  createCharacter3D,
  createForageMesh3D,
  createKTMTrain3D,
  createVehicle3D,
  directionToYaw,
  VehicleRig,
} from './threeModels';
import { buildIndoorRoom3D, buildOutdoorWorld3D, BuiltWorld3D } from './threeSceneBuilder';
import { PasarMalam3DSystem } from './threePasarMalam';
import { WildlifeEmitterSystem } from './threeWildlife';
import {
  createLightingSample,
  evaluateTimeOfDayLighting,
  LightingSample,
} from './timeLighting';

export type CameraPreset = 'iso' | 'chase' | 'aerial';

export interface ProceduralLamppost {
  id: string;
  tx: number;
  ty: number;
  x: number;
  z: number;
  yaw: number;
  headX: number;
  headZ: number;
  manualOverride: boolean | null;
  isOn: boolean;
}

export interface ThreeEngineCallbacks {
  onStepSimulation: (dt: number) => void;
  onLightningStrike?: () => void;
  onClickLamppost?: (lampId: string, isOn: boolean, x: number, z: number) => void;
  onClickBusStop?: (busStopId: string) => void;
  onClickPasarMalam?: (eventId: string) => void;
  getSimSnapshot: () => {
    gameState: GameState;
    save: SaveData;
    npcs: NPCRuntime[];
    cats: CatEntity[];
    trafficCars: TrafficCar[];
    forageNodes: ForageNode[];
    toasts: FloatingToast[];
    fishing: FishingState;
    trainY: number;
    timeSec: number;
    isMoving: boolean;
    playerAnimFrame: number;
  };
}

const _vec3 = new THREE.Vector3();
const _vec2 = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _hitSphere = new THREE.Sphere(new THREE.Vector3(), 0.72);
const _dummy = new THREE.Object3D();
const _skyColor = new THREE.Color();
const _sunColor = new THREE.Color();
const _hemiSky = new THREE.Color();
const _hemiGround = new THREE.Color();
const _tmpColorA = new THREE.Color();
const _tmpColorB = new THREE.Color();
const _drizzleSky = new THREE.Color(0x78909c);
const _stormSkyDay = new THREE.Color(0x2e3b4e);
const _stormSkyNight = new THREE.Color(0x070b14);
const _lightningSky = new THREE.Color(0xcbd5e1);
const _drizzleRainColor = new THREE.Color(0xbae6fd);
const _stormRainColor = new THREE.Color(0xcbd5e1);
const _skyZenithColor = new THREE.Color(0x1d4ed8);
const _dayZenith = new THREE.Color(0x1d4ed8);
const _twilightZenith = new THREE.Color(0x312e81);
const _nightZenith = new THREE.Color(0x040916);
const _stormZenith = new THREE.Color(0x1e293b);
const _sunDirVec = new THREE.Vector3(0.45, 0.7, 0.45);

function createLampPoolTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
  grad.addColorStop(0.45, 'rgba(251, 191, 36, 0.34)');
  grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function isMajorRoadTile(tile: TileKind | undefined): boolean {
  return tile === 'road' || tile === 'highway';
}

function findAdjacentRoadYaw(map: TileKind[][], tx: number, ty: number): number | null {
  const dirs: [number, number][] = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];
  for (const [dx, dy] of dirs) {
    if (isMajorRoadTile(map[ty + dy]?.[tx + dx])) {
      return Math.atan2(dx, dy);
    }
  }
  return null;
}

function computeRoadsideLampposts(map: TileKind[][]): ProceduralLamppost[] {
  const lamps: ProceduralLamppost[] = [];
  const h = map.length;
  const w = map[0]?.length || 0;

  // Spatial bucket grid (cell size 12) for fast O(1) spacing checks
  const cellSize = 12;
  const buckets = new Map<string, ProceduralLamppost[]>();
  const addLamp = (tx: number, ty: number, yaw: number) => {
    const x = tx + 0.5;
    const z = ty + 0.5;
    const headX = x + Math.sin(yaw) * 0.38;
    const headZ = z + Math.cos(yaw) * 0.38;
    const lamp: ProceduralLamppost = {
      id: `lamp_${tx}_${ty}`,
      tx,
      ty,
      x,
      z,
      yaw,
      headX,
      headZ,
      manualOverride: null,
      isOn: false,
    };
    lamps.push(lamp);
    const key = `${Math.floor(tx / cellSize)},${Math.floor(ty / cellSize)}`;
    const list = buckets.get(key);
    if (list) list.push(lamp);
    else buckets.set(key, [lamp]);
  };

  const hasNearbyLamp = (tx: number, ty: number, minDist: number): boolean => {
    const cx = Math.floor(tx / cellSize);
    const cy = Math.floor(ty / cellSize);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const list = buckets.get(`${cx + dx},${cy + dy}`);
        if (!list) continue;
        for (const l of list) {
          if (Math.hypot(tx - l.tx, ty - l.ty) < minDist) return true;
        }
      }
    }
    return false;
  };

  // 1. Preserve explicit map 'lamp' tiles first
  for (let ty = 1; ty < h - 1; ty++) {
    for (let tx = 1; tx < w - 1; tx++) {
      if (map[ty][tx] === 'lamp') {
        const yaw = findAdjacentRoadYaw(map, tx, ty) ?? 0;
        addLamp(tx, ty, yaw);
      }
    }
  }

  // 2. Procedurally place lampposts along major roads ('road' & 'highway') on adjacent sidewalks
  for (let ty = 2; ty < h - 2; ty++) {
    for (let tx = 2; tx < w - 2; tx++) {
      if (map[ty][tx] !== 'sidewalk') continue;
      if (Math.hypot(tx - (189 + CORE_BX), ty - (88 + CORE_BY)) < 2.2) continue;

      const roadYaw = findAdjacentRoadYaw(map, tx, ty);
      if (roadYaw === null) continue;

      // Rhythmic spacing preference along horizontal & vertical avenues
      if ((tx % 12 !== 2 && ty % 12 !== 2) || (tx + ty) % 2 !== 0) continue;

      // Clear of building doors, crosswalks, bridges, and toll gates
      let clear = true;
      for (let dy = -1; dy <= 1 && clear; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nt = map[ty + dy]?.[tx + dx];
          if (
            nt === 'door' ||
            nt === 'road_crosswalk' ||
            nt === 'bridge' ||
            nt === 'toll_gate' ||
            nt === 'bus_stop'
          ) {
            clear = false;
            break;
          }
        }
      }
      if (!clear) continue;
      if (hasNearbyLamp(tx, ty, 11)) continue;

      addLamp(tx, ty, roadYaw);
    }
  }

  return lamps;
}

function lerpAngle(current: number, target: number, t: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

export class ThreeWorldEngine {
  private container: HTMLElement;
  private labelCanvas: HTMLCanvasElement;
  private labelCtx: CanvasRenderingContext2D | null;
  private callbacks: ThreeEngineCallbacks;

  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private outputPass: OutputPass | null = null;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private palette: MaterialPalette;
  private envTex: THREE.Texture;
  private skyDome: SkyDome3D;

  private ambientLight: THREE.AmbientLight;
  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;
  private fog: THREE.FogExp2;

  private outdoorWorld: BuiltWorld3D;
  private indoorSceneId: string | null = null;
  private indoorGroup: { group: THREE.Group; dispose: () => void } | null = null;

  // Dynamic Actor Rigs
  private playerOutfitIdx = -1;
  private playerCharRig: CharacterRig | null = null;
  private playerCarRig: VehicleRig;
  private playerKapcaiRig: VehicleRig;
  private playerYaw = 0;

  private npcRigs = new Map<string, CharacterRig>();
  private catRigs = new Map<string, CatRig>();
  private carRigs = new Map<string, VehicleRig>();
  private forageRigs = new Map<string, { group: THREE.Group; itemMesh: THREE.Object3D; dispose: () => void }>();
  private trainRig: { group: THREE.Group; dispose: () => void };

  // Fishing 3D props
  private fishingGroup: THREE.Group;
  private bobberMesh: THREE.Mesh;
  private rippleMesh: THREE.Mesh;
  private fishingLine: THREE.Line;
  private fishingLineGeo: THREE.BufferGeometry;

  // Weather & Night Particles
  private rainLines: THREE.LineSegments;
  private rainGeo: THREE.BufferGeometry;
  private rainMat: THREE.LineBasicMaterial;
  private rainSplashes: THREE.Points;
  private rainSplashGeo: THREE.BufferGeometry;
  private rainSplashMat: THREE.PointsMaterial;
  private rainSplashAges: Float32Array;
  private sunMotes: THREE.Points;
  private sunMoteGeo: THREE.BufferGeometry;
  private sunMoteMat: THREE.PointsMaterial;
  private fireflies: THREE.Points;
  private fireflyGeo: THREE.BufferGeometry;
  private fireflyMat: THREE.PointsMaterial;
  private wildlifeSystem: WildlifeEmitterSystem;
  private pasarMalamSystem: PasarMalam3DSystem;

  // Smoothed Atmosphere & Dynamic Weather + Time-of-Day Lighting State
  private lightingSample: LightingSample = createLightingSample();
  private sunnyBlend = 1;
  private drizzleBlend = 0;
  private stormBlend = 0;
  private curSkyColor = new THREE.Color(0x8ecae6);
  private curAmbientColor = new THREE.Color(0xfff8ed);
  private curSunColor = new THREE.Color(0xfff4d6);
  private curHemiSky = new THREE.Color(0xcbe8ff);
  private curHemiGround = new THREE.Color(0x3b6e35);
  private curRimColor = new THREE.Color(0x93c5fd);
  private curFogDensity = 0.0016;
  private curAmbientIntensity = 0.36;
  private curKeyIntensity = 1.25;
  private curHemiIntensity = 0.46;
  private curRimIntensity = 0.24;
  private rainWetness = 0;
  private lightningFlash = 0;
  private lightningTimer = 4.5;

  // Camera state
  private cameraPreset: CameraPreset = 'iso';
  private camYaw = 0;
  private camYawTarget = 0;
  private camPitch = 0.78;
  private camPitchTarget = 0.78;
  private camDist = 16;
  private camDistTarget = 16;
  private camFocus = new THREE.Vector3(189 + CORE_BX, 0.8, 88 + CORE_BY);
  private wasNight = false;

  // Procedural Interactive Roadside Lampposts
  private lampposts: ProceduralLamppost[] = [];
  private lamppostTileSet = new Set<string>();
  private lamppostGroup: THREE.Group;
  private lamppostGeos: THREE.BufferGeometry[] = [];
  private lampPoolTex: THREE.CanvasTexture;
  private lampPoolMat: THREE.MeshBasicMaterial;
  private lampHeadOffInst: THREE.InstancedMesh | null = null;
  private lampHeadOnInst: THREE.InstancedMesh | null = null;
  private lampPoolInst: THREE.InstancedMesh | null = null;
  private lampPointLights: THREE.PointLight[] = [];
  private lamppostDirty = true;
  private prevAutoLampOn = false;
  private activeSceneId = 'outdoor';
  private activeGameState: GameState = 'TITLE_MENU';

  // Drag / Zoom interaction
  private isDragging = false;
  private pointerDownX = 0;
  private pointerDownY = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Loop & Responsive Sizing
  private rafId = 0;
  private timeoutId = 0;
  private destroyed = false;
  private clock = new THREE.Clock();
  private resizeObserver: ResizeObserver | null = null;
  private viewportAspect = 16 / 9;

  constructor(
    container: HTMLElement,
    labelCanvas: HTMLCanvasElement,
    outdoorMap: TileKind[][],
    callbacks: ThreeEngineCallbacks
  ) {
    this.container = container;
    this.labelCanvas = labelCanvas;
    this.labelCtx = labelCanvas.getContext('2d');
    this.callbacks = callbacks;

    this.isSoftwareGl = detectSoftwareGl();
    this.renderer = createStudioRenderer(container, this.isSoftwareGl);
    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(0x9ecae1, 0.0016);
    this.scene.fog = this.fog;
    this.scene.background = new THREE.Color(0x9ecae1);

    const w = container.clientWidth || window.innerWidth;
    const h = Math.max(1, container.clientHeight || window.innerHeight);
    this.viewportAspect = w / h;
    const initFov = this.viewportAspect < 1 ? THREE.MathUtils.clamp(46 + (1 - this.viewportAspect) * 26, 46, 63) : 46;
    this.camera = new THREE.PerspectiveCamera(initFov, this.viewportAspect, 0.3, 360);

    this.palette = createMaterialPalette(this.renderer, this.isSoftwareGl);
    this.envTex = applyStudioEnvironment(this.renderer, this.scene);
    this.skyDome = createSkyDome3D();
    this.scene.add(this.skyDome.mesh);

    // 3-Point Tropical Lighting Rig + Dynamic Time-of-Day Ambient Light
    this.ambientLight = new THREE.AmbientLight(0xfff8ed, 0.72);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xcbe8ff, 0x3b6e35, 0.82);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff4d6, 1.55);
    this.keyLight.position.set(18, 28, 16);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 2048;
    this.keyLight.shadow.mapSize.height = 2048;
    const d = 24;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 85;
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.normalBias = 0.025;
    this.keyLight.shadow.radius = 2.4;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.rimLight = new THREE.DirectionalLight(0x93c5fd, 0.38);
    this.rimLight.position.set(-15, 14, -18);
    this.scene.add(this.rimLight);

    // Build Outdoor Seremban World once and keep ready
    this.outdoorWorld = buildOutdoorWorld3D(outdoorMap, this.renderer, this.palette, this.isSoftwareGl);
    this.scene.add(this.outdoorWorld.group);

    if (!this.isSoftwareGl) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rt = new THREE.WebGLRenderTarget(
        Math.max(1, Math.floor(w * dpr)),
        Math.max(1, Math.floor(h * dpr)),
        {
          type: THREE.HalfFloatType,
          samples: 4,
        }
      );
      this.composer = new EffectComposer(this.renderer, rt);
      this.composer.setPixelRatio(dpr);
      this.composer.setSize(w, h);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(1, Math.floor(w / 2)), Math.max(1, Math.floor(h / 2))),
        0.16,
        0.38,
        1.15
      );
      this.composer.addPass(this.bloomPass);
      this.outputPass = new OutputPass();
      this.composer.addPass(this.outputPass);
    }

    // Build Procedural Interactive Roadside Lampposts along major roads
    this.lamppostGroup = new THREE.Group();
    this.lampPoolTex = createLampPoolTexture();
    this.lampPoolMat = new THREE.MeshBasicMaterial({
      map: this.lampPoolTex,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.initProceduralLampposts(outdoorMap);
    this.scene.add(this.lamppostGroup);

    // Build Player Vehicles & Train
    this.playerCarRig = createVehicle3D('myvi', '#0ea5e9', this.palette);
    this.playerCarRig.group.visible = false;
    this.scene.add(this.playerCarRig.group);

    this.playerKapcaiRig = createVehicle3D('kapcai', '#dc2626', this.palette);
    this.playerKapcaiRig.group.visible = false;
    this.scene.add(this.playerKapcaiRig.group);

    this.trainRig = createKTMTrain3D(this.palette);
    this.scene.add(this.trainRig.group);

    // Fishing Bobber + Line
    this.fishingGroup = new THREE.Group();
    this.fishingGroup.visible = false;
    const bobGeo = new THREE.SphereGeometry(0.14, 10, 10);
    const bobMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });
    this.bobberMesh = new THREE.Mesh(bobGeo, bobMat);
    const ripGeo = new THREE.RingGeometry(0.16, 0.24, 18);
    ripGeo.rotateX(-Math.PI / 2);
    const ripMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    });
    this.rippleMesh = new THREE.Mesh(ripGeo, ripMat);
    this.fishingLineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
    ]);
    this.fishingLine = new THREE.Line(
      this.fishingLineGeo,
      new THREE.LineBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.8 })
    );
    this.fishingGroup.add(this.bobberMesh, this.rippleMesh, this.fishingLine);
    this.scene.add(this.fishingGroup);

    // 3D Dynamic Rain Streaks (supports gentle Drizzle up to torrential Stormy downpour)
    const maxRainCount = 640;
    const rainPos = new Float32Array(maxRainCount * 2 * 3);
    for (let i = 0; i < maxRainCount; i++) {
      const rx = (Math.random() - 0.5) * 48;
      const ry = Math.random() * 19;
      const rz = (Math.random() - 0.5) * 48;
      rainPos[i * 6 + 0] = rx;
      rainPos[i * 6 + 1] = ry;
      rainPos[i * 6 + 2] = rz;
      rainPos[i * 6 + 3] = rx - 0.24;
      rainPos[i * 6 + 4] = ry - 0.85;
      rainPos[i * 6 + 5] = rz - 0.06;
    }
    this.rainGeo = new THREE.BufferGeometry();
    this.rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    this.rainGeo.setDrawRange(0, 0);
    this.rainMat = new THREE.LineBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.rainLines = new THREE.LineSegments(this.rainGeo, this.rainMat);
    this.rainLines.visible = false;
    this.rainLines.frustumCulled = false;
    this.scene.add(this.rainLines);

    // 3D Ground Rain Splashes (pop along ground level during Drizzle & Stormy)
    const splashCount = 140;
    const splashPos = new Float32Array(splashCount * 3);
    this.rainSplashAges = new Float32Array(splashCount);
    for (let i = 0; i < splashCount; i++) {
      splashPos[i * 3 + 0] = (Math.random() - 0.5) * 38;
      splashPos[i * 3 + 1] = 0.08 + Math.random() * 0.25;
      splashPos[i * 3 + 2] = (Math.random() - 0.5) * 38;
      this.rainSplashAges[i] = Math.random();
    }
    this.rainSplashGeo = new THREE.BufferGeometry();
    this.rainSplashGeo.setAttribute('position', new THREE.BufferAttribute(splashPos, 3));
    this.rainSplashGeo.setDrawRange(0, 0);
    this.rainSplashMat = new THREE.PointsMaterial({
      color: 0xe0f2fe,
      size: 0.14,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.rainSplashes = new THREE.Points(this.rainSplashGeo, this.rainSplashMat);
    this.rainSplashes.visible = false;
    this.rainSplashes.frustumCulled = false;
    this.scene.add(this.rainSplashes);

    // Sunny Floating Pollen / Sunbeam Motes
    const moteCount = 110;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3 + 0] = (Math.random() - 0.5) * 42;
      motePos[i * 3 + 1] = 0.5 + Math.random() * 5.8;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 42;
    }
    this.sunMoteGeo = new THREE.BufferGeometry();
    this.sunMoteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    this.sunMoteMat = new THREE.PointsMaterial({
      color: 0xfef08a,
      size: 0.16,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    this.sunMotes = new THREE.Points(this.sunMoteGeo, this.sunMoteMat);
    this.sunMotes.visible = true;
    this.sunMotes.frustumCulled = false;
    this.scene.add(this.sunMotes);

    // Night Fireflies
    const ffCount = 48;
    const ffPos = new Float32Array(ffCount * 3);
    for (let i = 0; i < ffCount; i++) {
      ffPos[i * 3 + 0] = (Math.random() - 0.5) * 38;
      ffPos[i * 3 + 1] = 0.5 + Math.random() * 2.5;
      ffPos[i * 3 + 2] = (Math.random() - 0.5) * 38;
    }
    this.fireflyGeo = new THREE.BufferGeometry();
    this.fireflyGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    this.fireflyMat = new THREE.PointsMaterial({
      color: 0xfde047,
      size: 0.22,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    this.fireflies = new THREE.Points(this.fireflyGeo, this.fireflyMat);
    this.fireflies.visible = false;
    this.fireflies.frustumCulled = false;
    this.scene.add(this.fireflies);

    // Procedural Ambient Wildlife Particle Emitters (Garden Butterflies + Taman Tasik / Lake Birds)
    this.wildlifeSystem = new WildlifeEmitterSystem(outdoorMap);
    this.scene.add(this.wildlifeSystem.group);

    // Scheduled Pasar Malam Pop-Up Night Market
    this.pasarMalamSystem = new PasarMalam3DSystem();
    this.scene.add(this.pasarMalamSystem.group);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.attachEvents();
    this.startLoop();
  }

  public setCameraPreset(preset: CameraPreset) {
    this.cameraPreset = preset;
    if (preset === 'iso') {
      this.camPitchTarget = 0.78;
      this.camDistTarget = 16;
    } else if (preset === 'chase') {
      this.camPitchTarget = 0.42;
      this.camDistTarget = 9.5;
    } else {
      this.camPitchTarget = 1.14;
      this.camDistTarget = 28;
    }
  }

  public rotateCameraYaw(deltaRad: number) {
    this.camYawTarget += deltaRad;
  }

  public resetCameraAngle() {
    this.camYawTarget = 0;
    this.setCameraPreset(this.cameraPreset);
  }

  public getCameraYaw(): number {
    return this.camYaw;
  }

  public getCameraPreset(): CameraPreset {
    return this.cameraPreset;
  }

  private attachEvents() {
    window.addEventListener('resize', this.onResize);
    window.visualViewport?.addEventListener('resize', this.onResize);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.onResize());
      this.resizeObserver.observe(this.container);
    }
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('wheel', this.onWheel, { passive: true });
    dom.addEventListener('contextmenu', this.onContextMenu);
    dom.addEventListener('webglcontextlost', this.onContextLost);
  }

  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private onContextLost = (e: Event) => {
    e.preventDefault();
  };

  private initProceduralLampposts(outdoorMap: TileKind[][]) {
    this.lampposts = computeRoadsideLampposts(outdoorMap);
    for (const l of this.lampposts) {
      this.lamppostTileSet.add(`${l.tx},${l.ty}`);
    }
    const count = this.lampposts.length;
    if (count === 0) return;

    const baseGeo = new THREE.CylinderGeometry(0.11, 0.14, 0.24, 8);
    const postGeo = new THREE.CylinderGeometry(0.045, 0.075, 2.35, 8);
    const armGeo = new THREE.BoxGeometry(0.06, 0.06, 0.48);
    const headOffGeo = new THREE.SphereGeometry(0.16, 10, 8);
    const headOnGeo = new THREE.SphereGeometry(0.17, 10, 8);
    const poolGeo = new THREE.CircleGeometry(1.85, 16);
    poolGeo.rotateX(-Math.PI / 2);
    this.lamppostGeos.push(baseGeo, postGeo, armGeo, headOffGeo, headOnGeo, poolGeo);

    const baseInst = new THREE.InstancedMesh(baseGeo, this.palette.metalDark, count);
    baseInst.castShadow = !this.isSoftwareGl;
    baseInst.receiveShadow = true;

    const postInst = new THREE.InstancedMesh(postGeo, this.palette.metalDark, count);
    postInst.castShadow = !this.isSoftwareGl;

    const armInst = new THREE.InstancedMesh(armGeo, this.palette.metalDark, count);
    armInst.castShadow = !this.isSoftwareGl;

    this.lampHeadOffInst = new THREE.InstancedMesh(headOffGeo, this.palette.lampHeadDay, count);
    this.lampHeadOnInst = new THREE.InstancedMesh(headOnGeo, this.palette.lampHeadNight, count);
    this.lampPoolInst = new THREE.InstancedMesh(poolGeo, this.lampPoolMat, count);

    for (let i = 0; i < count; i++) {
      const l = this.lampposts[i];
      _dummy.rotation.set(0, l.yaw, 0);
      _dummy.scale.set(1, 1, 1);

      _dummy.position.set(l.x, 0.12, l.z);
      _dummy.updateMatrix();
      baseInst.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(l.x, 1.18, l.z);
      _dummy.updateMatrix();
      postInst.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(l.x + Math.sin(l.yaw) * 0.19, 2.34, l.z + Math.cos(l.yaw) * 0.19);
      _dummy.updateMatrix();
      armInst.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(l.headX, 2.24, l.headZ);
      _dummy.updateMatrix();
      this.lampHeadOffInst.setMatrixAt(i, _dummy.matrix);

      _dummy.scale.set(0, 0, 0);
      _dummy.updateMatrix();
      this.lampHeadOnInst.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(l.headX, 0.028, l.headZ);
      _dummy.updateMatrix();
      this.lampPoolInst.setMatrixAt(i, _dummy.matrix);
    }

    baseInst.instanceMatrix.needsUpdate = true;
    postInst.instanceMatrix.needsUpdate = true;
    armInst.instanceMatrix.needsUpdate = true;
    this.lampHeadOffInst.instanceMatrix.needsUpdate = true;
    this.lampHeadOnInst.instanceMatrix.needsUpdate = true;
    this.lampPoolInst.instanceMatrix.needsUpdate = true;

    this.lamppostGroup.add(
      baseInst,
      postInst,
      armInst,
      this.lampHeadOffInst,
      this.lampHeadOnInst,
      this.lampPoolInst
    );

    // Pooled warm dynamic PointLights assigned to the nearest active ON lampposts
    for (let i = 0; i < 6; i++) {
      const pt = new THREE.PointLight(0xfde68a, 0, 10.5, 1.7);
      pt.castShadow = false;
      this.lamppostGroup.add(pt);
      this.lampPointLights.push(pt);
    }
  }

  public isLamppostSolidAt(tx: number, ty: number): boolean {
    return this.lamppostTileSet.has(`${tx},${ty}`);
  }

  public getNearestLamppost(
    wx: number,
    wz: number,
    maxDist = 1.75
  ): { id: string; x: number; z: number; isOn: boolean } | null {
    let best: ProceduralLamppost | null = null;
    let bestDist = maxDist;
    for (const l of this.lampposts) {
      const d = Math.hypot(l.x - wx, l.z - wz);
      if (d < bestDist) {
        bestDist = d;
        best = l;
      }
    }
    return best ? { id: best.id, x: best.x, z: best.z, isOn: best.isOn } : null;
  }

  public toggleLamppost(id: string): boolean | null {
    const lamp = this.lampposts.find((l) => l.id === id);
    if (!lamp) return null;
    const nextOn = !lamp.isOn;
    lamp.manualOverride = nextOn;
    lamp.isOn = nextOn;
    this.lamppostDirty = true;
    return nextOn;
  }

  private pickLamppostAtClient(clientX: number, clientY: number): ProceduralLamppost | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    _vec2.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    _raycaster.setFromCamera(_vec2, this.camera);
    let best: ProceduralLamppost | null = null;
    let bestDistSq = Infinity;
    for (const l of this.lampposts) {
      const dx = l.x - this.camFocus.x;
      const dz = l.z - this.camFocus.z;
      if (dx * dx + dz * dz > 1225) continue; // within 35 units
      _hitSphere.center.set(l.x, 1.3, l.z);
      if (_raycaster.ray.intersectsSphere(_hitSphere)) {
        const dSq = _raycaster.ray.origin.distanceToSquared(_hitSphere.center);
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          best = l;
        }
      }
    }
    return best;
  }

  private pickBusStopAtClient(clientX: number, clientY: number) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    _vec2.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    _raycaster.setFromCamera(_vec2, this.camera);
    let best: (typeof BUS_STOPS)[number] | null = null;
    let bestDistSq = Infinity;
    for (const bs of BUS_STOPS) {
      const wx = bs.x + 0.5;
      const wz = bs.y + 0.5;
      const dx = wx - this.camFocus.x;
      const dz = wz - this.camFocus.z;
      if (dx * dx + dz * dz > 1225) continue;
      _hitSphere.center.set(wx, 1.0, wz);
      if (_raycaster.ray.intersectsSphere(_hitSphere)) {
        const dSq = _raycaster.ray.origin.distanceToSquared(_hitSphere.center);
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          best = bs;
        }
      }
    }
    return best;
  }

  private onPointerDown = (e: PointerEvent) => {
    this.isDragging = true;
    this.pointerDownX = e.clientX;
    this.pointerDownY = e.clientY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.isDragging) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.camYawTarget -= dx * 0.0065;
    this.camPitchTarget = THREE.MathUtils.clamp(this.camPitchTarget + dy * 0.0045, 0.28, 1.32);
  };

  private onPointerUp = (e: PointerEvent) => {
    const moved = Math.hypot(e.clientX - this.pointerDownX, e.clientY - this.pointerDownY);
    this.isDragging = false;
    if (
      moved < 6 &&
      e.button === 0 &&
      this.activeSceneId === 'outdoor' &&
      this.activeGameState === 'PLAYING'
    ) {
      const pmHit = this.pickPasarMalamAtClient(e.clientX, e.clientY);
      if (pmHit) {
        this.callbacks.onClickPasarMalam?.(pmHit.id);
        return;
      }
      const busHit = this.pickBusStopAtClient(e.clientX, e.clientY);
      if (busHit) {
        this.callbacks.onClickBusStop?.(busHit.id);
        return;
      }
      const hit = this.pickLamppostAtClient(e.clientX, e.clientY);
      if (hit) {
        const nextOn = this.toggleLamppost(hit.id);
        if (nextOn !== null) {
          this.callbacks.onClickLamppost?.(hit.id, nextOn, hit.tx, hit.ty);
        }
      }
    }
  };

  private pickPasarMalamAtClient(clientX: number, clientY: number) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    _vec2.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    _raycaster.setFromCamera(_vec2, this.camera);
    return this.pasarMalamSystem.raycastHit(_raycaster, _hitSphere);
  }

  private onWheel = (e: WheelEvent) => {
    this.camDistTarget = THREE.MathUtils.clamp(this.camDistTarget + e.deltaY * 0.012, 6, 40);
  };

  private onResize = () => {
    if (this.destroyed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.viewportAspect = w / h;
    // Automatically widen vertical FOV slightly on portrait phone screens so street width stays legible
    this.camera.fov =
      this.viewportAspect < 1
        ? THREE.MathUtils.clamp(46 + (1 - this.viewportAspect) * 26, 46, 63)
        : 46;
    this.camera.aspect = this.viewportAspect;
    this.camera.updateProjectionMatrix();
    const dpr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(dpr);
    if (this.composer) {
      this.composer.setPixelRatio(dpr);
      this.composer.setSize(w, h);
    }
    if (this.bloomPass) {
      this.bloomPass.resolution.set(Math.max(1, Math.floor(w / 2)), Math.max(1, Math.floor(h / 2)));
    }
  };

  private ensurePlayerRig(outfitIndex: number) {
    if (this.playerCharRig && this.playerOutfitIdx === outfitIndex) return;
    if (this.playerCharRig) {
      this.scene.remove(this.playerCharRig.group);
      this.playerCharRig.dispose();
    }
    const outfits = [
      { shirt: '#0d9488', pants: '#1e293b', hair: '#1e293b', skin: '#d9a074' },
      { shirt: '#e11d48', pants: '#334155', hair: '#1e293b', skin: '#e8b892' },
      { shirt: '#eab308', pants: '#1e293b', hair: '#1e293b', skin: '#c98e5b' },
      { shirt: '#2563eb', pants: '#0f172a', hair: '#1f2937', skin: '#f2c9a0' },
    ];
    const outfit = outfits[outfitIndex % outfits.length];
    this.playerOutfitIdx = outfitIndex;
    this.playerCharRig = createCharacter3D(
      {
        skin: outfit.skin,
        hair: outfit.hair,
        shirt: outfit.shirt,
        pants: outfit.pants,
        hat: 'none',
      },
      this.palette,
      false
    );
    this.scene.add(this.playerCharRig.group);
  }

  private syncActiveScene(sceneId: string) {
    this.activeSceneId = sceneId;
    const isOutdoor = sceneId === 'outdoor';
    this.outdoorWorld.group.visible = isOutdoor;
    this.lamppostGroup.visible = isOutdoor;
    this.trainRig.group.visible = isOutdoor;

    if (isOutdoor) {
      if (this.indoorGroup) {
        this.scene.remove(this.indoorGroup.group);
        this.indoorGroup.dispose();
        this.indoorGroup = null;
        this.indoorSceneId = null;
      }
    } else {
      if (this.indoorSceneId !== sceneId) {
        if (this.indoorGroup) {
          this.scene.remove(this.indoorGroup.group);
          this.indoorGroup.dispose();
        }
        const b = BUILDINGS[sceneId];
        if (b) {
          this.indoorGroup = buildIndoorRoom3D(b.tiles, this.renderer, this.palette);
          this.scene.add(this.indoorGroup.group);
          this.indoorSceneId = sceneId;
        }
      }
    }
  }

  private updateAtmosphere(
    day: number,
    minutes: number,
    weather: string,
    sceneId: string,
    timeSec: number,
    dt: number,
    gameState: GameState
  ) {
    const hour = (minutes % 1440) / 60;
    const isOutdoor = sceneId === 'outdoor';
    const isNight = isOutdoor && (hour >= 19.2 || hour < 5.5);

    this.palette.sharedShaderUniforms.uTime.value = timeSec;

    if (!isOutdoor) {
      this.curSkyColor.setHex(0x141c17);
      this.scene.background = this.curSkyColor;
      this.scene.environmentIntensity = 0.34;
      this.fog.color.copy(this.curSkyColor);
      this.fog.density = 0.0005;
      this.skyDome.mesh.visible = false;
      this.ambientLight.color.setHex(0xfef3c7);
      this.ambientLight.intensity = 0.38;
      this.keyLight.intensity = 0.95;
      this.keyLight.color.setHex(0xfff1d6);
      this.hemiLight.intensity = 0.5;
      this.hemiLight.color.setHex(0xfef3c7);
      this.hemiLight.groundColor.setHex(0x78350f);
      this.rimLight.color.setHex(0xfde68a);
      this.rimLight.intensity = 0.24;
      this.rainLines.visible = false;
      this.rainSplashes.visible = false;
      this.sunMotes.visible = false;
      this.fireflies.visible = false;
      this.wildlifeSystem.update(dt, timeSec, this.camFocus.x, this.camFocus.z, hour, 0, 0, 0, false);
      this.pasarMalamSystem.update(dt, timeSec, day, minutes, this.camFocus.x, this.camFocus.z, false);
      this.lightningFlash = 0;
      return;
    }

    // Smooth weather state blends (Sunny -> Drizzle -> Stormy transition over ~2s)
    const targetSunny = weather === 'Sunny' ? 1 : 0;
    const targetDrizzle = weather === 'Drizzle' ? 1 : 0;
    const targetStorm = weather === 'Stormy' ? 1 : 0;
    this.sunnyBlend = THREE.MathUtils.damp(this.sunnyBlend, targetSunny, 1.6, dt);
    this.drizzleBlend = THREE.MathUtils.damp(this.drizzleBlend, targetDrizzle, 1.6, dt);
    this.stormBlend = THREE.MathUtils.damp(this.stormBlend, targetStorm, 1.6, dt);

    // Evaluate continuous Time-of-Day Ambient Intensity & Color Temperature from `gameState.minutes`
    const tod = evaluateTimeOfDayLighting(minutes, this.lightingSample);
    _skyColor.copy(tod.skyColor);
    _sunColor.copy(tod.sunColor);
    _hemiSky.copy(tod.hemiSkyColor);
    _hemiGround.copy(tod.hemiGroundColor);

    const baseAmbient = tod.ambientIntensity;
    const baseKey = tod.keyIntensity;
    const baseHemi = tod.hemiIntensity;
    const baseRim = tod.rimIntensity;

    // Apply Drizzle sky & color temperature shift (soft cool overcast)
    if (this.drizzleBlend > 0.001) {
      _tmpColorA.copy(_drizzleSky);
      if (isNight) _tmpColorA.multiplyScalar(0.28);
      else if (hour >= 17.2 && hour < 19.5) _tmpColorA.multiplyScalar(0.65);
      _skyColor.lerp(_tmpColorA, this.drizzleBlend * 0.85);
      _sunColor.lerp(_tmpColorB.setHex(0xe2e8f0), this.drizzleBlend * 0.65);
      _hemiSky.lerp(_tmpColorB.setHex(0x94a3b8), this.drizzleBlend * 0.62);
      tod.ambientColor.lerp(_tmpColorB.setHex(0xcbd5e1), this.drizzleBlend * 0.45);
    }

    // Apply Stormy sky & color temperature shift (deep cool monsoon blue-slate)
    if (this.stormBlend > 0.001) {
      _tmpColorA.copy(isNight ? _stormSkyNight : _stormSkyDay);
      if (!isNight && hour >= 17.2 && hour < 19.5) _tmpColorA.multiplyScalar(0.7);
      _skyColor.lerp(_tmpColorA, this.stormBlend * 0.94);
      _sunColor.lerp(_tmpColorB.setHex(0x94a3b8), this.stormBlend * 0.85);
      _hemiSky.lerp(_tmpColorB.setHex(0x475569), this.stormBlend * 0.82);
      _hemiGround.lerp(_tmpColorB.setHex(0x1a261b), this.stormBlend * 0.5);
      tod.ambientColor.lerp(_tmpColorB.setHex(0x64748b), this.stormBlend * 0.65);
    }

    // Occasional lightning flash pulses during Stormy weather
    if (this.stormBlend > 0.55) {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningTimer = 4.5 + Math.random() * 5.5;
        this.lightningFlash = 0.75 + Math.random() * 0.25;
        if (gameState === 'PLAYING' && Math.random() < 0.75) {
          this.callbacks.onLightningStrike?.();
        }
      }
    } else {
      this.lightningTimer = 3.5;
    }
    this.lightningFlash *= Math.exp(-9.5 * dt);
    if (this.lightningFlash < 0.005) this.lightningFlash = 0;

    // Weather-modulated ambient, sun, hemisphere & crisp clear-air fog targets
    const weatherAmbientMult = (this.sunnyBlend * 1.0 + this.drizzleBlend * 0.82 + this.stormBlend * 0.6) * 0.48;
    const weatherKeyMult = (this.sunnyBlend * 1.0 + this.drizzleBlend * 0.68 + this.stormBlend * 0.36) * 0.88;
    const weatherHemiMult = (this.sunnyBlend * 1.0 + this.drizzleBlend * 0.84 + this.stormBlend * 0.62) * 0.56;
    const targetFogDensity =
      this.sunnyBlend * 0.0016 + this.drizzleBlend * 0.0046 + this.stormBlend * 0.0086;

    this.curAmbientIntensity = THREE.MathUtils.damp(
      this.curAmbientIntensity,
      baseAmbient * weatherAmbientMult + this.lightningFlash * 0.7,
      6,
      dt
    );
    this.curKeyIntensity = THREE.MathUtils.damp(
      this.curKeyIntensity,
      baseKey * weatherKeyMult + this.lightningFlash * 1.55,
      6,
      dt
    );
    this.curHemiIntensity = THREE.MathUtils.damp(
      this.curHemiIntensity,
      baseHemi * weatherHemiMult + this.lightningFlash * 0.6,
      6,
      dt
    );
    this.curRimIntensity = THREE.MathUtils.damp(
      this.curRimIntensity,
      baseRim * 0.65 * (1 - this.stormBlend * 0.35) + this.lightningFlash * 0.9,
      6,
      dt
    );
    this.curFogDensity = THREE.MathUtils.damp(this.curFogDensity, targetFogDensity, 2.2, dt);

    // Blend final sky, ambient color temp & fog colors with transient lightning flash
    const colorLerp = 1 - Math.exp(-4.5 * dt);
    this.curSkyColor.lerp(_skyColor, colorLerp);
    this.curAmbientColor.lerp(tod.ambientColor, colorLerp);
    this.curSunColor.lerp(_sunColor, colorLerp);
    this.curHemiSky.lerp(_hemiSky, colorLerp);
    this.curHemiGround.lerp(_hemiGround, colorLerp);
    this.curRimColor.lerp(tod.rimColor, colorLerp);

    _tmpColorA.copy(this.curSkyColor);
    _tmpColorB.copy(this.curAmbientColor);
    if (this.lightningFlash > 0.01) {
      _tmpColorA.lerp(_lightningSky, Math.min(0.68, this.lightningFlash * 0.68));
      _tmpColorB.lerp(_lightningSky, Math.min(0.65, this.lightningFlash * 0.65));
    }

    this.scene.background = _tmpColorA;
    this.fog.color.copy(_tmpColorA);
    this.fog.density = this.curFogDensity;
    this.ambientLight.color.copy(_tmpColorB);
    this.ambientLight.intensity = this.curAmbientIntensity;
    this.keyLight.color.copy(this.curSunColor);
    this.keyLight.intensity = this.curKeyIntensity;
    this.hemiLight.color.copy(this.curHemiSky);
    this.hemiLight.groundColor.copy(this.curHemiGround);
    this.hemiLight.intensity = this.curHemiIntensity;
    this.rimLight.color.copy(this.curRimColor);
    this.rimLight.intensity = this.curRimIntensity;

    // Synchronize procedural sky dome, wind sway, and rain-wet road PBR reflections
    const nightFactor =
      hour >= 19.6 || hour < 5.0
        ? 1.0
        : hour >= 18.0
        ? (hour - 18.0) / 1.6
        : hour < 6.4
        ? 1.0 - (hour - 5.0) / 1.4
        : 0.0;
    const twilightFactor =
      (hour >= 5.2 && hour < 7.2) || (hour >= 17.3 && hour < 19.3) ? 1.0 : 0.0;
    this.scene.environmentIntensity = THREE.MathUtils.lerp(0.36, 0.22, nightFactor);

    _sunDirVec.set(tod.sunDirX, tod.sunDirY, tod.sunDirZ).normalize();
    this.palette.sharedShaderUniforms.uSunDir.value.copy(_sunDirVec);
    this.palette.sharedShaderUniforms.uWindStrength.value =
      0.14 + this.drizzleBlend * 0.48 + this.stormBlend * 1.15;

    const targetWetness = Math.min(1, this.drizzleBlend * 0.72 + this.stormBlend);
    this.rainWetness = THREE.MathUtils.damp(this.rainWetness, targetWetness, 1.4, dt);
    const groundRough = THREE.MathUtils.lerp(0.92, 0.28, this.rainWetness);
    const groundEnv = THREE.MathUtils.lerp(0.24, 0.85, this.rainWetness);
    for (const gMat of this.outdoorWorld.groundMaterials) {
      gMat.roughness = groundRough;
      gMat.envMapIntensity = groundEnv;
    }

    _skyZenithColor.copy(_dayZenith);
    if (twilightFactor > 0) _skyZenithColor.lerp(_twilightZenith, 0.62);
    if (nightFactor > 0) _skyZenithColor.lerp(_nightZenith, nightFactor);
    if (this.stormBlend + this.drizzleBlend > 0.01) {
      _skyZenithColor.lerp(_stormZenith, Math.min(0.9, this.drizzleBlend * 0.55 + this.stormBlend * 0.9));
    }
    const cloudDensity =
      0.28 * this.sunnyBlend + 0.72 * this.drizzleBlend + 0.96 * this.stormBlend;

    this.skyDome.update({
      center: this.camFocus,
      timeSec,
      sunDir: _sunDirVec,
      zenithColor: _skyZenithColor,
      horizonColor: _tmpColorA,
      sunColor: this.curSunColor,
      cloudDensity,
      nightFactor,
      lightningFlash: this.lightningFlash,
      visible: true,
    });

    // Swap day/night emissive materials only on transition
    if (isNight !== this.wasNight) {
      this.wasNight = isNight;
      for (const m of this.outdoorWorld.windowPaneMeshes) {
        m.material = isNight ? this.palette.windowNight : this.palette.windowDay;
      }
      this.palette.headlightMat.emissiveIntensity = isNight ? 2.2 : 0.4;
    }

    // Time-of-day automatic toggle for procedural roadside lampposts + pooled PointLights
    const autoLampOn = hour >= 18.2 || hour < 6.2;
    if (autoLampOn !== this.prevAutoLampOn) {
      this.prevAutoLampOn = autoLampOn;
      for (const l of this.lampposts) {
        l.manualOverride = null;
      }
      this.lamppostDirty = true;
    }

    if (this.lamppostDirty && this.lampHeadOffInst && this.lampHeadOnInst && this.lampPoolInst) {
      this.lamppostDirty = false;
      for (let i = 0; i < this.lampposts.length; i++) {
        const l = this.lampposts[i];
        l.isOn = l.manualOverride !== null ? l.manualOverride : autoLampOn;
        _dummy.rotation.set(0, l.yaw, 0);

        _dummy.position.set(l.headX, 2.24, l.headZ);
        if (l.isOn) _dummy.scale.set(0, 0, 0);
        else _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        this.lampHeadOffInst.setMatrixAt(i, _dummy.matrix);

        if (l.isOn) _dummy.scale.set(1, 1, 1);
        else _dummy.scale.set(0, 0, 0);
        _dummy.updateMatrix();
        this.lampHeadOnInst.setMatrixAt(i, _dummy.matrix);

        _dummy.position.set(l.headX, 0.028, l.headZ);
        _dummy.updateMatrix();
        this.lampPoolInst.setMatrixAt(i, _dummy.matrix);
      }
      this.lampHeadOffInst.instanceMatrix.needsUpdate = true;
      this.lampHeadOnInst.instanceMatrix.needsUpdate = true;
      this.lampPoolInst.instanceMatrix.needsUpdate = true;
    }

    // Assign 6 pooled PointLights to nearest ON lampposts around the camera focus (zero GC)
    const lightCount = this.lampPointLights.length;
    if (lightCount > 0) {
      for (let slot = 0; slot < lightCount; slot++) {
        this.lampPointLights[slot].intensity = 0;
      }
      let assigned = 0;
      const maxDistSq = 28 * 28;
      // Simple selection of up to 6 nearest ON lampposts
      const usedIdx = [-1, -1, -1, -1, -1, -1];
      for (let slot = 0; slot < lightCount; slot++) {
        let bestIdx = -1;
        let bestD2 = maxDistSq;
        for (let i = 0; i < this.lampposts.length; i++) {
          const l = this.lampposts[i];
          if (!l.isOn) continue;
          let already = false;
          for (let k = 0; k < assigned; k++) {
            if (usedIdx[k] === i) {
              already = true;
              break;
            }
          }
          if (already) continue;
          const dx = l.headX - this.camFocus.x;
          const dz = l.headZ - this.camFocus.z;
          const d2 = dx * dx + dz * dz;
          if (d2 < bestD2) {
            bestD2 = d2;
            bestIdx = i;
          }
        }
        if (bestIdx === -1) break;
        usedIdx[assigned++] = bestIdx;
        const chosen = this.lampposts[bestIdx];
        const pt = this.lampPointLights[slot];
        pt.position.set(chosen.headX, 2.1, chosen.headZ);
        pt.intensity = 2.8;
      }
    }

    // 1. Dynamic Rain Streaks (Drizzle + Stormy)
    const rainStrength = Math.min(1, this.drizzleBlend + this.stormBlend);
    if (rainStrength > 0.02) {
      this.rainLines.visible = true;
      this.rainLines.position.set(this.camFocus.x, 0, this.camFocus.z);

      const stormRatio = this.stormBlend / Math.max(0.001, this.drizzleBlend + this.stormBlend);
      const activeStreaks = Math.round(
        THREE.MathUtils.lerp(220, 640, stormRatio) * Math.min(1, rainStrength * 1.15)
      );
      this.rainGeo.setDrawRange(0, activeStreaks * 2);
      this.rainMat.color.copy(_drizzleRainColor).lerp(_stormRainColor, stormRatio);
      this.rainMat.opacity = this.drizzleBlend * 0.48 + this.stormBlend * 0.82;

      const fallSpeed = THREE.MathUtils.lerp(13.5, 29.0, stormRatio) * dt;
      const windX = THREE.MathUtils.lerp(2.4, 9.5, stormRatio) * dt;
      const windZ = THREE.MathUtils.lerp(0.6, 2.8, stormRatio) * dt;
      const streakDx = THREE.MathUtils.lerp(-0.22, -0.68, stormRatio);
      const streakDy = THREE.MathUtils.lerp(-0.78, -1.42, stormRatio);
      const streakDz = THREE.MathUtils.lerp(-0.05, -0.18, stormRatio);

      const posAttr = this.rainGeo.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const limit = activeStreaks * 6;
      for (let i = 0; i < limit; i += 6) {
        arr[i + 0] -= windX;
        arr[i + 1] -= fallSpeed;
        arr[i + 2] -= windZ;

        if (arr[i + 1] < 0) {
          arr[i + 0] = (Math.random() - 0.5) * 48;
          arr[i + 1] = 15 + Math.random() * 5;
          arr[i + 2] = (Math.random() - 0.5) * 48;
        } else {
          if (arr[i + 0] < -24) arr[i + 0] += 48;
          if (arr[i + 2] < -24) arr[i + 2] += 48;
        }
        arr[i + 3] = arr[i + 0] + streakDx;
        arr[i + 4] = arr[i + 1] + streakDy;
        arr[i + 5] = arr[i + 2] + streakDz;
      }
      posAttr.needsUpdate = true;

      // 2. Ground Rain Splashes
      this.rainSplashes.visible = true;
      this.rainSplashes.position.set(this.camFocus.x, 0, this.camFocus.z);
      const activeSplashes = Math.round(
        THREE.MathUtils.lerp(48, 140, stormRatio) * Math.min(1, rainStrength * 1.15)
      );
      this.rainSplashGeo.setDrawRange(0, activeSplashes);
      this.rainSplashMat.opacity = (this.drizzleBlend * 0.4 + this.stormBlend * 0.7) * 0.9;

      const splashAttr = this.rainSplashGeo.getAttribute('position') as THREE.BufferAttribute;
      const sArr = splashAttr.array as Float32Array;
      const splashRate = THREE.MathUtils.lerp(2.2, 4.0, stormRatio) * dt;
      for (let i = 0; i < activeSplashes; i++) {
        this.rainSplashAges[i] += splashRate;
        if (this.rainSplashAges[i] >= 1) {
          this.rainSplashAges[i] = 0;
          sArr[i * 3 + 0] = (Math.random() - 0.5) * 38;
          sArr[i * 3 + 1] = 0.06;
          sArr[i * 3 + 2] = (Math.random() - 0.5) * 38;
        } else {
          const a = this.rainSplashAges[i];
          sArr[i * 3 + 1] = 0.06 + Math.sin(a * Math.PI) * (0.22 + stormRatio * 0.18);
        }
      }
      splashAttr.needsUpdate = true;
    } else {
      this.rainLines.visible = false;
      this.rainSplashes.visible = false;
    }

    // 3. Sunny Floating Pollen / Sunbeam Motes (visible outdoors in Sunny weather)
    const moteAlpha = this.sunnyBlend * (isNight ? 0.15 : 0.68);
    if (moteAlpha > 0.03) {
      this.sunMotes.visible = true;
      this.sunMotes.position.set(this.camFocus.x, 0, this.camFocus.z);
      this.sunMoteMat.opacity = moteAlpha;

      const mAttr = this.sunMoteGeo.getAttribute('position') as THREE.BufferAttribute;
      const mArr = mAttr.array as Float32Array;
      for (let i = 0; i < mArr.length; i += 3) {
        mArr[i + 0] += Math.sin(timeSec * 0.7 + i) * 0.45 * dt;
        mArr[i + 1] += (0.28 + (i % 5) * 0.04) * dt;
        mArr[i + 2] += Math.cos(timeSec * 0.6 + i * 0.5) * 0.35 * dt;
        if (mArr[i + 1] > 6.5) {
          mArr[i + 0] = (Math.random() - 0.5) * 42;
          mArr[i + 1] = 0.4;
          mArr[i + 2] = (Math.random() - 0.5) * 42;
        }
      }
      mAttr.needsUpdate = true;
    } else {
      this.sunMotes.visible = false;
    }

    // 4. Night Fireflies (calm evenings/nights, quieter during storms)
    const fireflyAlpha = isNight ? Math.max(0, 0.85 * (1 - this.stormBlend * 0.8)) : 0;
    this.fireflies.visible = fireflyAlpha > 0.04;
    if (this.fireflies.visible) {
      this.fireflyMat.opacity = fireflyAlpha;
      this.fireflies.position.set(this.camFocus.x, 0, this.camFocus.z);
      const posAttr = this.fireflyGeo.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] = 0.6 + Math.abs(Math.sin(timeSec * 1.4 + i)) * 2.0;
      }
      posAttr.needsUpdate = true;
    }

    // 5. Procedural Ambient Wildlife Particle Emitters (Garden Butterflies & Lake Birds)
    this.wildlifeSystem.update(
      dt,
      timeSec,
      this.camFocus.x,
      this.camFocus.z,
      hour,
      this.sunnyBlend,
      this.drizzleBlend,
      this.stormBlend,
      true
    );

    // 6. Scheduled Pasar Malam Pop-Up Night Market
    this.pasarMalamSystem.update(
      dt,
      timeSec,
      day,
      minutes,
      this.camFocus.x,
      this.camFocus.z,
      true
    );
  }

  private renderProjectedLabels(
    sceneId: string,
    gameState: GameState,
    npcs: NPCRuntime[],
    toasts: FloatingToast[],
    fishing: FishingState,
    playerX: number,
    playerY: number
  ) {
    const ctx = this.labelCtx;
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    if (
      this.labelCanvas.width !== Math.floor(w * dpr) ||
      this.labelCanvas.height !== Math.floor(h * dpr)
    ) {
      this.labelCanvas.width = Math.floor(w * dpr);
      this.labelCanvas.height = Math.floor(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const projectToScreen = (wx: number, wy: number, wz: number): [number, number] | null => {
      _vec3.set(wx, wy, wz).project(this.camera);
      if (_vec3.z > 1 || _vec3.z < -1) return null;
      const sx = (_vec3.x * 0.5 + 0.5) * w;
      const sy = (-_vec3.y * 0.5 + 0.5) * h;
      if (sx < -120 || sx > w + 120 || sy < -60 || sy > h + 60) return null;
      return [sx, sy];
    };

    // Nearby Google Maps-Style Place Pin Labels (distance-sorted & de-overlapped)
    if (sceneId === 'outdoor') {
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      const candidates: {
        name: string;
        sx: number;
        sy: number;
        dist: number;
        dotColor: string;
      }[] = [];

      for (const b of Object.values(BUILDINGS)) {
        const dist = Math.hypot(b.outdoorDoorX - this.camFocus.x, b.outdoorDoorY - this.camFocus.z);
        if (dist > 28) continue;
        const pos = projectToScreen(b.outdoorDoorX + 0.5, 3.35, b.outdoorDoorY - 0.5);
        if (!pos) continue;
        const labelInfo = `${b.name} ${b.subtitle} ${b.district}`;
        const dotColor = /Hospital|Klinik|Poliklinik|Farmasi|Dental/i.test(labelInfo)
          ? '#ef4444'
          : /Masjid|Surau|Tokong|Kuil|Gereja|Temple|Mosque|Church|Taman Tasik/i.test(labelInfo)
          ? '#10b981'
          : /Kopitiam|Restoran|Cafe|Kedai|Pasar|Mart|Mall|Bakery|Siew Pau|Cendol|Nasi|Mamak|Curry|Satay|Mee|Warung|Bistro|Dobi|AEON|Lotus|NSK|Mydin|Giant|Prima|Centrepoint/i.test(
              labelInfo
            )
          ? '#f59e0b'
          : '#3b82f6';
        candidates.push({ name: b.name, sx: pos[0], sy: pos[1], dist, dotColor });
      }
      candidates.sort((a, b) => a.dist - b.dist);

      const maxMapPins = w < 640 ? 7 : 12;
      const placedRects: { x1: number; y1: number; x2: number; y2: number }[] = [];
      let shown = 0;
      for (const c of candidates) {
        if (shown >= maxMapPins) break;
        const textW = ctx.measureText(c.name).width;
        const pillW = textW + 22;
        const pillH = 19;
        const rx1 = c.sx - pillW / 2;
        const ry1 = c.sy - pillH / 2;
        const rx2 = rx1 + pillW;
        const ry2 = ry1 + pillH;

        let overlaps = false;
        for (const r of placedRects) {
          if (rx1 < r.x2 + 6 && rx2 > r.x1 - 6 && ry1 < r.y2 + 4 && ry2 > r.y1 - 4) {
            overlaps = true;
            break;
          }
        }
        if (overlaps) continue;
        placedRects.push({ x1: rx1, y1: ry1, x2: rx2, y2: ry2 });
        shown++;

        // Rounded Google Maps card + tiny pin tail
        ctx.fillStyle = 'rgba(248, 250, 252, 0.94)';
        ctx.beginPath();
        ctx.roundRect(rx1, ry1, pillW, pillH, 6);
        ctx.fill();
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Colored category dot
        ctx.fillStyle = c.dotColor;
        ctx.beginPath();
        ctx.arc(rx1 + 9, c.sy, 3.6, 0, Math.PI * 2);
        ctx.fill();

        // Crisp dark label text
        ctx.fillStyle = '#0f172a';
        ctx.fillText(c.name, rx1 + 16, c.sy + 3.8);
      }

      // Nearby Bus Stop Transit Pin Badges
      ctx.font = '700 10.5px "Plus Jakarta Sans", sans-serif';
      for (const bs of BUS_STOPS) {
        const dist = Math.hypot(bs.x + 0.5 - this.camFocus.x, bs.y + 0.5 - this.camFocus.z);
        if (dist > 24) continue;
        const pos = projectToScreen(bs.x + 0.5, 2.55, bs.y + 0.5);
        if (!pos) continue;
        const label = `BUS ${bs.routeCode} · ${bs.name}`;
        const textW = ctx.measureText(label).width;
        const pillW = textW + 16;
        const pillH = 18;
        const rx1 = pos[0] - pillW / 2;
        const ry1 = pos[1] - pillH / 2;
        ctx.fillStyle = 'rgba(14, 116, 144, 0.94)';
        ctx.beginPath();
        ctx.roundRect(rx1, ry1, pillW, pillH, 5);
        ctx.fill();
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.75)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(label, rx1 + 8, pos[1] + 3.5);
      }

      // Active Scheduled Pasar Malam Pop-Up Market Overhead Pin
      const activePm = this.pasarMalamSystem.getActiveEvent();
      if (activePm) {
        const pmDist = Math.hypot(
          activePm.centerX + 0.5 - this.camFocus.x,
          activePm.centerY + 0.5 - this.camFocus.z
        );
        if (pmDist <= 38) {
          const pos = projectToScreen(activePm.centerX + 0.5, 3.05, activePm.centerY + 0.5);
          if (pos) {
            ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
            const label = `★ ${activePm.name} · OPEN`;
            const textW = ctx.measureText(label).width;
            const pillW = textW + 18;
            const pillH = 21;
            const rx1 = pos[0] - pillW / 2;
            const ry1 = pos[1] - pillH / 2;
            ctx.fillStyle = 'rgba(153, 27, 27, 0.95)';
            ctx.beginPath();
            ctx.roundRect(rx1, ry1, pillW, pillH, 6);
            ctx.fill();
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 1.4;
            ctx.stroke();
            ctx.fillStyle = '#fef3c7';
            ctx.fillText(label, rx1 + 9, pos[1] + 4);
          }
        }
      }
      ctx.textAlign = 'center';
    }

    // Nearby NPC Name Tags
    if (gameState === 'PLAYING') {
      ctx.font = '600 10.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      for (const npc of npcs) {
        if (npc.sceneId !== sceneId) continue;
        const dist = Math.hypot(npc.currX + 0.5 - playerX, npc.currY + 0.5 - playerY);
        if (dist > 14 && sceneId === 'outdoor') continue;
        const pos = projectToScreen(npc.currX + 0.5, 1.55, npc.currY + 0.5);
        if (!pos) continue;
        const [sx, sy] = pos;
        const tw = ctx.measureText(npc.name).width + 10;
        ctx.fillStyle = 'rgba(20, 28, 22, 0.78)';
        ctx.fillRect(sx - tw / 2, sy - 11, tw, 15);
        ctx.fillStyle = '#fde68a';
        ctx.fillText(npc.name, sx, sy);
      }

      // Fishing Bite Callout
      if (fishing.active && fishing.phase === 'bite') {
        const pos = projectToScreen(fishing.bobberX + 0.5, 0.85, fishing.bobberY + 0.5);
        if (pos) {
          const [sx, sy] = pos;
          ctx.font = '800 13px "Outfit", sans-serif';
          ctx.fillStyle = '#facc15';
          ctx.fillRect(sx - 44, sy - 16, 88, 22);
          ctx.fillStyle = '#18221b';
          ctx.fillText('! PRESS E !', sx, sy - 1);
        }
      }

      // Floating Toasts
      ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      for (const t of toasts) {
        const rise = (1.8 - t.ttl) * 0.9;
        const pos = projectToScreen(t.x + 0.5, 1.7 + rise, t.y + 0.5);
        if (!pos) continue;
        const [sx, sy] = pos;
        ctx.globalAlpha = Math.min(1, t.ttl * 1.4);
        const tw = ctx.measureText(t.text).width + 14;
        ctx.fillStyle = 'rgba(20, 28, 22, 0.88)';
        ctx.fillRect(sx - tw / 2, sy - 13, tw, 18);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, sx, sy);
      }
      ctx.globalAlpha = 1;
    }
  }

  private startLoop() {
    const tick = () => {
      if (this.destroyed) return;
      const rawDt = this.clock.getDelta();
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      this.callbacks.onStepSimulation(dt);
      const snap = this.callbacks.getSimSnapshot();
      const { gameState, save, npcs, cats, trafficCars, forageNodes, toasts, fishing, trainY, timeSec, isMoving } =
        snap;

      const sceneId = gameState === 'TITLE_MENU' ? 'outdoor' : save.sceneId;
      this.activeGameState = gameState;
      this.syncActiveScene(sceneId);
      this.updateAtmosphere(save.day, save.minutes, save.weather, sceneId, timeSec, dt, gameState);

      // Update Player 3D Representation
      this.ensurePlayerRig(save.outfitIndex);
      const px = save.playerX + 0.5;
      const pz = save.playerY + 0.5;
      const targetYaw = directionToYaw(save.playerDir);
      this.playerYaw = lerpAngle(this.playerYaw, targetYaw, 1 - Math.exp(-14 * dt));

      const isCar = sceneId === 'outdoor' && save.vehicleMode === 'car';
      const isKapcai = sceneId === 'outdoor' && !isCar && Boolean(save.cruising && save.scooterUnlocked);

      if (this.playerCharRig) {
        this.playerCharRig.group.visible = gameState !== 'TITLE_MENU' && !isCar && !isKapcai;
        this.playerCharRig.group.position.set(px, 0, pz);
        this.playerCharRig.group.rotation.y = this.playerYaw;
        const swing = isMoving ? Math.sin(timeSec * 12) * 0.55 : 0;
        const bob = isMoving ? Math.abs(Math.sin(timeSec * 12)) * 0.05 : 0;
        this.playerCharRig.bodyGroup.position.y = bob;
        this.playerCharRig.leftLeg.rotation.x = swing;
        this.playerCharRig.rightLeg.rotation.x = -swing;
        this.playerCharRig.leftArm.rotation.x = -swing * 0.7;
        this.playerCharRig.rightArm.rotation.x = swing * 0.7;
      }

      this.playerCarRig.group.visible = gameState !== 'TITLE_MENU' && isCar;
      if (this.playerCarRig.group.visible) {
        this.playerCarRig.group.position.set(px, 0, pz);
        this.playerCarRig.group.rotation.y = this.playerYaw;
        if (isMoving) {
          for (const w of this.playerCarRig.wheels) w.rotation.x += dt * 14;
        }
      }

      this.playerKapcaiRig.group.visible = gameState !== 'TITLE_MENU' && isKapcai;
      if (this.playerKapcaiRig.group.visible) {
        this.playerKapcaiRig.group.position.set(px, 0, pz);
        this.playerKapcaiRig.group.rotation.y = this.playerYaw;
        if (isMoving) {
          for (const w of this.playerKapcaiRig.wheels) w.rotation.x += dt * 16;
        }
      }

      // Camera Focus & Smooth Damping
      if (gameState === 'TITLE_MENU') {
        const panX = 148 + CORE_BX + Math.sin(timeSec * 0.1) * 72;
        const panZ = 82 + CORE_BY + Math.cos(timeSec * 0.08) * 26;
        this.camFocus.set(panX, 0.8, panZ);
        this.camYaw = Math.sin(timeSec * 0.06) * 0.4;
        this.camPitch = 0.65;
        this.camDist = 24;
      } else if (sceneId === 'outdoor') {
        this.camFocus.x = THREE.MathUtils.damp(this.camFocus.x, px, 10, dt);
        this.camFocus.y = THREE.MathUtils.damp(this.camFocus.y, 0.85, 10, dt);
        this.camFocus.z = THREE.MathUtils.damp(this.camFocus.z, pz, 10, dt);
        this.camYaw = THREE.MathUtils.damp(this.camYaw, this.camYawTarget, 10, dt);
        this.camPitch = THREE.MathUtils.damp(this.camPitch, this.camPitchTarget, 10, dt);
        this.camDist = THREE.MathUtils.damp(this.camDist, this.camDistTarget, 10, dt);
      } else {
        const b = BUILDINGS[sceneId];
        const cx = b ? b.width / 2 : px;
        const cz = b ? b.height / 2 : pz;
        this.camFocus.x = THREE.MathUtils.damp(this.camFocus.x, THREE.MathUtils.lerp(cx, px, 0.35), 10, dt);
        this.camFocus.y = 0.8;
        this.camFocus.z = THREE.MathUtils.damp(this.camFocus.z, THREE.MathUtils.lerp(cz, pz, 0.35), 10, dt);
        this.camYaw = THREE.MathUtils.damp(this.camYaw, this.camYawTarget, 10, dt);
        this.camPitch = THREE.MathUtils.damp(this.camPitch, Math.max(0.55, this.camPitchTarget), 10, dt);
        this.camDist = THREE.MathUtils.damp(this.camDist, Math.min(16, this.camDistTarget), 10, dt);
      }

      const portraitScale = this.viewportAspect < 0.85 ? 1.14 : 1.0;
      const effDist = this.camDist * portraitScale;
      const horizDist = Math.cos(this.camPitch) * effDist;
      const vertDist = Math.sin(this.camPitch) * effDist;
      this.camera.position.set(
        this.camFocus.x + Math.sin(this.camYaw) * horizDist,
        this.camFocus.y + vertDist,
        this.camFocus.z + Math.cos(this.camYaw) * horizDist
      );
      this.camera.lookAt(this.camFocus);

      // Keep Directional Sun Shadow Frustum centered on player/focus & angled by time of day
      if (sceneId === 'outdoor') {
        this.keyLight.position.set(
          this.camFocus.x + this.lightingSample.sunDirX,
          this.lightingSample.sunDirY,
          this.camFocus.z + this.lightingSample.sunDirZ
        );
      } else {
        this.keyLight.position.set(this.camFocus.x + 14, 24, this.camFocus.z + 12);
      }
      this.keyLight.target.position.copy(this.camFocus);

      // Sync NPCs (proximity culled outdoors for rock-solid 60fps)
      const activeNpcIds = new Set<string>();
      for (const npc of npcs) {
        if (npc.sceneId !== sceneId) continue;
        const nx = npc.currX + 0.5;
        const nz = npc.currY + 0.5;
        if (sceneId === 'outdoor' && Math.hypot(nx - this.camFocus.x, nz - this.camFocus.z) > 48) {
          continue;
        }
        activeNpcIds.add(npc.id);
        let rig = this.npcRigs.get(npc.id);
        if (!rig) {
          const hasQuest = Boolean(
            npc.questId &&
              !save.completedQuests.includes(npc.questId) &&
              !save.activeQuests.includes(npc.questId)
          );
          rig = createCharacter3D(npc.appearance, this.palette, hasQuest);
          this.scene.add(rig.group);
          this.npcRigs.set(npc.id, rig);
        }
        rig.group.visible = true;
        rig.group.position.set(nx, 0, nz);
        rig.group.rotation.y = lerpAngle(rig.group.rotation.y, directionToYaw(npc.dir), 1 - Math.exp(-10 * dt));
        const walking = npc.animFrame > 0;
        const sw = walking ? Math.sin(timeSec * 8 + nx) * 0.45 : 0;
        rig.leftLeg.rotation.x = sw;
        rig.rightLeg.rotation.x = -sw;
        rig.leftArm.rotation.x = -sw * 0.6;
        rig.rightArm.rotation.x = sw * 0.6;
        if (rig.questMarker) {
          const needsQuest = Boolean(
            npc.questId &&
              !save.completedQuests.includes(npc.questId) &&
              !save.activeQuests.includes(npc.questId)
          );
          rig.questMarker.visible = needsQuest;
          rig.questMarker.rotation.y = timeSec * 2.2;
          rig.questMarker.position.y = 1.65 + Math.sin(timeSec * 3.5) * 0.08;
        }
      }
      for (const [id, rig] of this.npcRigs.entries()) {
        if (!activeNpcIds.has(id)) {
          rig.group.visible = false;
        }
      }

      // Sync Cats
      for (const cat of cats) {
        let rig = this.catRigs.get(cat.id);
        if (!rig) {
          rig = createCat3D(cat.coat, this.palette);
          this.scene.add(rig.group);
          this.catRigs.set(cat.id, rig);
        }
        rig.group.visible = sceneId === 'outdoor';
        if (rig.group.visible) {
          rig.group.position.set(cat.currX + 0.5, 0, cat.currY + 0.5);
          rig.group.rotation.y = directionToYaw(cat.dir);
          rig.tail.rotation.z = Math.sin(timeSec * 5 + cat.x) * 0.35;
        }
      }

      // Sync Traffic Cars
      for (const car of trafficCars) {
        let rig = this.carRigs.get(car.id);
        if (!rig) {
          rig = createVehicle3D(car.kind, car.color, this.palette);
          this.scene.add(rig.group);
          this.carRigs.set(car.id, rig);
        }
        const cx = (car.axis === 'x' ? car.pos : car.lanePos) + 0.5;
        const cz = (car.axis === 'y' ? car.pos : car.lanePos) + 0.5;
        const visible =
          sceneId === 'outdoor' && Math.hypot(cx - this.camFocus.x, cz - this.camFocus.z) < 72;
        rig.group.visible = visible;
        if (visible) {
          rig.group.position.set(cx, 0, cz);
          rig.group.rotation.y = directionToYaw(car.dir);
          for (const w of rig.wheels) w.rotation.x += dt * car.speed * 2;
        }
      }

      // Sync Forage Nodes
      for (const node of forageNodes) {
        const collected = (save.foragedDays[node.id] || 0) >= save.day;
        const nx = node.x + 0.5;
        const nz = node.y + 0.5;
        const near = sceneId === 'outdoor' && !collected && Math.hypot(nx - this.camFocus.x, nz - this.camFocus.z) < 48;
        let rig = this.forageRigs.get(node.id);
        if (near && !rig) {
          rig = createForageMesh3D(node.itemId, this.palette);
          rig.group.position.set(nx, 0, nz);
          this.scene.add(rig.group);
          this.forageRigs.set(node.id, rig);
        }
        if (rig) {
          rig.group.visible = near;
          if (near) {
            rig.itemMesh.position.y = 0.36 + Math.sin(timeSec * 3 + node.x) * 0.08;
            rig.itemMesh.rotation.y = timeSec * 1.4;
          }
        }
      }

      // Sync KTM Train
      if (sceneId === 'outdoor') {
        this.trainRig.group.position.set(131.5 + CORE_BX, 0.05, trainY + 1);
      }

      // Sync Fishing Bobber & Line
      if (fishing.active && gameState === 'PLAYING' && sceneId === 'outdoor') {
        this.fishingGroup.visible = true;
        const bx = fishing.bobberX + 0.5;
        const bz = fishing.bobberY + 0.5;
        const bobY = 0.06 + Math.sin(timeSec * 5) * (fishing.phase === 'bite' ? 0.1 : 0.03);
        this.bobberMesh.position.set(bx, bobY, bz);
        this.rippleMesh.position.set(bx, 0.045, bz);
        const rScale = 1 + ((timeSec * 1.8) % 2.2);
        this.rippleMesh.scale.set(rScale, 1, rScale);

        const posAttr = this.fishingLineGeo.getAttribute('position') as THREE.BufferAttribute;
        posAttr.setXYZ(0, px + Math.sin(this.playerYaw) * 0.35, 0.95, pz + Math.cos(this.playerYaw) * 0.35);
        posAttr.setXYZ(1, (px + bx) * 0.5, 1.35, (pz + bz) * 0.5);
        posAttr.setXYZ(2, bx, bobY + 0.06, bz);
        posAttr.needsUpdate = true;
      } else {
        this.fishingGroup.visible = false;
      }

      // Keep sky dome centered cleanly on active camera focus
      if (this.skyDome.mesh.visible) {
        this.skyDome.mesh.position.copy(this.camFocus);
      }

      // Render WebGL (HDR EffectComposer on GPU, direct render on software WebGL) + 2D Labels
      if (this.composer && !this.isSoftwareGl) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }
      this.renderProjectedLabels(
        sceneId,
        gameState,
        npcs,
        toasts,
        fishing,
        save.playerX + 0.5,
        save.playerY + 0.5
      );

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.rafId = requestAnimationFrame(tick);
      }
    };

    this.rafId = requestAnimationFrame(tick);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.timeoutId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.destroyed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.timeoutId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.timeoutId = window.setTimeout(cb, 80);
      }
    };
    this.timeoutId = window.setTimeout(poll, 5);
  }

  public dispose() {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    clearTimeout(this.timeoutId);

    window.removeEventListener('resize', this.onResize);
    window.visualViewport?.removeEventListener('resize', this.onResize);
    this.resizeObserver?.disconnect();
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('wheel', this.onWheel);
    dom.removeEventListener('contextmenu', this.onContextMenu);
    dom.removeEventListener('webglcontextlost', this.onContextLost);

    this.outdoorWorld.dispose();
    if (this.indoorGroup) this.indoorGroup.dispose();
    this.playerCharRig?.dispose();
    this.playerCarRig.dispose();
    this.playerKapcaiRig.dispose();
    this.trainRig.dispose();
    for (const r of this.npcRigs.values()) r.dispose();
    for (const r of this.catRigs.values()) r.dispose();
    for (const r of this.carRigs.values()) r.dispose();
    for (const r of this.forageRigs.values()) r.dispose();
    this.bobberMesh.geometry.dispose();
    (this.bobberMesh.material as THREE.Material).dispose();
    this.rippleMesh.geometry.dispose();
    (this.rippleMesh.material as THREE.Material).dispose();
    this.fishingLineGeo.dispose();
    (this.fishingLine.material as THREE.Material).dispose();
    this.rainGeo.dispose();
    this.rainMat.dispose();
    this.rainSplashGeo.dispose();
    this.rainSplashMat.dispose();
    this.sunMoteGeo.dispose();
    this.sunMoteMat.dispose();
    this.fireflyGeo.dispose();
    this.fireflyMat.dispose();
    this.wildlifeSystem.dispose();
    this.pasarMalamSystem.dispose();
    for (const g of this.lamppostGeos) g.dispose();
    this.lampPoolTex.dispose();
    this.lampPoolMat.dispose();
    this.skyDome.dispose();
    this.bloomPass?.dispose();
    this.outputPass?.dispose();
    this.composer?.dispose();
    this.palette.dispose();
    this.envTex.dispose();
    this.renderer.dispose();
    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
