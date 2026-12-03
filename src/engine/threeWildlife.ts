import * as THREE from 'three';
import { CORE_BX, CORE_BY, OX, OY } from '../data/mapConstants';
import { TileKind } from '../types/game';

interface Anchor {
  x: number;
  z: number;
  weight: number;
}

interface ButterflyParticle {
  ax: number;
  az: number;
  phase: number;
  speed: number;
  radius: number;
  baseY: number;
  life: number;
  maxLife: number;
}

interface BirdParticle {
  ax: number;
  az: number;
  phase: number;
  angularSpeed: number;
  orbitRadius: number;
  baseY: number;
  life: number;
  maxLife: number;
}

const BUCKET_SIZE = 24;
const BUTTERFLY_COUNT = 120;
const BIRD_COUNT = 72;

const BUTTERFLY_PALETTE = [
  new THREE.Color(0xfbbf24), // Monarch Gold
  new THREE.Color(0xfb923c), // Raja Brooke Amber
  new THREE.Color(0x38bdf8), // Morpho Sky
  new THREE.Color(0xf472b6), // Hibiscus Pink
  new THREE.Color(0xfef08a), // Citrus Lemon
  new THREE.Color(0x34d399), // Emerald Swallowtail
];

const BIRD_PALETTE = [
  new THREE.Color(0xf8fafc), // Taman Tasik Snowy Egret
  new THREE.Color(0xe2e8f0), // Silver Heron
  new THREE.Color(0x7dd3fc), // Collared Kingfisher
  new THREE.Color(0x94a3b8), // Swiftlet Slate
  new THREE.Color(0xfef3c7), // Cream Oriole
];

function createButterflySpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 64, 64);

  // Subtle dark rim around crisp butterfly wings so vertexColors pop in bright sun
  ctx.save();
  ctx.translate(32, 32);

  // Upper & lower left wings
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(24, 24, 27, 0.72)';
  ctx.lineWidth = 2.4;

  // Left forewing
  ctx.beginPath();
  ctx.ellipse(-13, -6, 13, 9, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Right forewing
  ctx.beginPath();
  ctx.ellipse(13, -6, 13, 9, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Left hindwing
  ctx.beginPath();
  ctx.ellipse(-10, 10, 9, 7, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Right hindwing
  ctx.beginPath();
  ctx.ellipse(10, 10, 9, 7, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Wing spots
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(-15, -7, 3, 0, Math.PI * 2);
  ctx.arc(15, -7, 3, 0, Math.PI * 2);
  ctx.fill();

  // Thorax & antennae
  ctx.fillStyle = '#18181b';
  ctx.fillRect(-2.2, -11, 4.4, 22);
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-1, -11);
  ctx.quadraticCurveTo(-5, -19, -8, -21);
  ctx.moveTo(1, -11);
  ctx.quadraticCurveTo(5, -19, 8, -21);
  ctx.stroke();

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBirdSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 64, 64);

  ctx.save();
  ctx.translate(32, 34);

  // Crisp outstretched gliding bird silhouette (gull/egret V-wings)
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.quadraticCurveTo(-11, -14, -27, -6);
  ctx.quadraticCurveTo(-15, -4, -5, 7);
  ctx.lineTo(0, 12);
  ctx.lineTo(5, 7);
  ctx.quadraticCurveTo(15, -4, 27, -6);
  ctx.quadraticCurveTo(11, -14, 0, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Small head & beak dot
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(0, -1, 2.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function extractWildlifeHabitats(outdoorMap: TileKind[][]): {
  gardenBuckets: Map<string, Anchor[]>;
  lakeBuckets: Map<string, Anchor[]>;
  gardenCount: number;
  lakeCount: number;
} {
  const gardenBuckets = new Map<string, Anchor[]>();
  const lakeBuckets = new Map<string, Anchor[]>();
  let gardenCount = 0;
  let lakeCount = 0;

  const tasikX1 = 26 + OX + CORE_BX;
  const tasikX2 = 66 + OX + CORE_BX;
  const tasikY1 = 29 + OY + CORE_BY;
  const tasikY2 = 59 + OY + CORE_BY;

  const pushBucket = (map: Map<string, Anchor[]>, anchor: Anchor) => {
    const key = `${Math.floor(anchor.x / BUCKET_SIZE)},${Math.floor(anchor.z / BUCKET_SIZE)}`;
    const list = map.get(key);
    if (list) list.push(anchor);
    else map.set(key, [anchor]);
  };

  const h = outdoorMap.length;
  const w = outdoorMap[0]?.length || 0;

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const t = outdoorMap[y][x];
      if (t === 'grass_flower' || t === 'bush' || t === 'tree_banana') {
        const weight = t === 'grass_flower' ? 3 : t === 'bush' ? 2 : 1;
        pushBucket(gardenBuckets, { x: x + 0.5, z: y + 0.5, weight });
        gardenCount++;
      } else if (t === 'water' || t === 'water_lily') {
        // Sample water tiles cleanly; Taman Tasik Seremban gets denser anchors for rich bird flocks
        const inTasik = x >= tasikX1 && x <= tasikX2 && y >= tasikY1 && y <= tasikY2;
        if (inTasik || t === 'water_lily' || ((x + y) & 1) === 0) {
          const weight = inTasik ? 3 : t === 'water_lily' ? 2 : 1;
          pushBucket(lakeBuckets, { x: x + 0.5, z: y + 0.5, weight });
          lakeCount++;
        }
      }
    }
  }

  return { gardenBuckets, lakeBuckets, gardenCount, lakeCount };
}

export class WildlifeEmitterSystem {
  public readonly group = new THREE.Group();

  private gardenBuckets: Map<string, Anchor[]>;
  private lakeBuckets: Map<string, Anchor[]>;
  public readonly gardenAnchorCount: number;
  public readonly lakeAnchorCount: number;

  private butterflyTex: THREE.CanvasTexture;
  private butterflyGeo: THREE.BufferGeometry;
  private butterflyMat: THREE.PointsMaterial;
  private butterflyPoints: THREE.Points;
  private butterflies: ButterflyParticle[] = [];

  private birdTex: THREE.CanvasTexture;
  private birdGeo: THREE.BufferGeometry;
  private birdMat: THREE.PointsMaterial;
  private birdPoints: THREE.Points;
  private birds: BirdParticle[] = [];

  // Reusable scratch list to avoid allocations inside tick()
  private nearbyScratch: Anchor[] = [];

  constructor(outdoorMap: TileKind[][]) {
    const extracted = extractWildlifeHabitats(outdoorMap);
    this.gardenBuckets = extracted.gardenBuckets;
    this.lakeBuckets = extracted.lakeBuckets;
    this.gardenAnchorCount = extracted.gardenCount;
    this.lakeAnchorCount = extracted.lakeCount;

    // 1. Garden Butterfly Particle Emitter
    this.butterflyTex = createButterflySpriteTexture();
    const bPos = new Float32Array(BUTTERFLY_COUNT * 3);
    const bCol = new Float32Array(BUTTERFLY_COUNT * 3);
    for (let i = 0; i < BUTTERFLY_COUNT; i++) {
      const c = BUTTERFLY_PALETTE[i % BUTTERFLY_PALETTE.length];
      bCol[i * 3 + 0] = c.r;
      bCol[i * 3 + 1] = c.g;
      bCol[i * 3 + 2] = c.b;
      this.butterflies.push({
        ax: -999,
        az: -999,
        phase: Math.random() * Math.PI * 2,
        speed: 1.4 + Math.random() * 1.4,
        radius: 0.7 + Math.random() * 1.5,
        baseY: 0.55 + Math.random() * 0.7,
        life: Math.random() * 12,
        maxLife: 10 + Math.random() * 10,
      });
    }
    this.butterflyGeo = new THREE.BufferGeometry();
    this.butterflyGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
    this.butterflyGeo.setAttribute('color', new THREE.BufferAttribute(bCol, 3));
    this.butterflyMat = new THREE.PointsMaterial({
      size: 0.58,
      map: this.butterflyTex,
      vertexColors: true,
      transparent: true,
      alphaTest: 0.12,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.butterflyPoints = new THREE.Points(this.butterflyGeo, this.butterflyMat);
    this.butterflyPoints.frustumCulled = false;
    this.group.add(this.butterflyPoints);

    // 2. Taman Tasik & Lake Bird Particle Emitter
    this.birdTex = createBirdSpriteTexture();
    const wPos = new Float32Array(BIRD_COUNT * 3);
    const wCol = new Float32Array(BIRD_COUNT * 3);
    for (let i = 0; i < BIRD_COUNT; i++) {
      const c = BIRD_PALETTE[i % BIRD_PALETTE.length];
      wCol[i * 3 + 0] = c.r;
      wCol[i * 3 + 1] = c.g;
      wCol[i * 3 + 2] = c.b;
      this.birds.push({
        ax: -999,
        az: -999,
        phase: Math.random() * Math.PI * 2,
        angularSpeed: (Math.random() < 0.5 ? 1 : -1) * (0.42 + Math.random() * 0.48),
        orbitRadius: 2.2 + Math.random() * 4.4,
        baseY: 2.1 + Math.random() * 4.2,
        life: Math.random() * 16,
        maxLife: 14 + Math.random() * 12,
      });
    }
    this.birdGeo = new THREE.BufferGeometry();
    this.birdGeo.setAttribute('position', new THREE.BufferAttribute(wPos, 3));
    this.birdGeo.setAttribute('color', new THREE.BufferAttribute(wCol, 3));
    this.birdMat = new THREE.PointsMaterial({
      size: 0.92,
      map: this.birdTex,
      vertexColors: true,
      transparent: true,
      alphaTest: 0.12,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.birdPoints = new THREE.Points(this.birdGeo, this.birdMat);
    this.birdPoints.frustumCulled = false;
    this.group.add(this.birdPoints);
  }

  private pickNearbyAnchor(
    buckets: Map<string, Anchor[]>,
    camX: number,
    camZ: number,
    radius: number
  ): Anchor | null {
    const cx = Math.floor(camX / BUCKET_SIZE);
    const cz = Math.floor(camZ / BUCKET_SIZE);
    const cellSpan = Math.ceil(radius / BUCKET_SIZE);
    const rSq = radius * radius;
    const list = this.nearbyScratch;
    list.length = 0;

    for (let dz = -cellSpan; dz <= cellSpan; dz++) {
      for (let dx = -cellSpan; dx <= cellSpan; dx++) {
        const b = buckets.get(`${cx + dx},${cz + dz}`);
        if (!b) continue;
        // Stride cleanly if a bucket is huge, keeping candidate selection very fast
        const step = b.length > 48 ? Math.ceil(b.length / 48) : 1;
        for (let i = Math.floor(Math.random() * step); i < b.length; i += step) {
          const a = b[i];
          const adx = a.x - camX;
          const adz = a.z - camZ;
          if (adx * adx + adz * adz <= rSq) {
            list.push(a);
          }
        }
      }
    }

    if (list.length === 0) return null;
    // Prefer higher-weight habitats (flowers / Taman Tasik) via 2-pick tournament
    const a1 = list[Math.floor(Math.random() * list.length)];
    const a2 = list[Math.floor(Math.random() * list.length)];
    return a2.weight > a1.weight ? a2 : a1;
  }

  public update(
    dt: number,
    timeSec: number,
    camX: number,
    camZ: number,
    hour: number,
    sunnyBlend: number,
    drizzleBlend: number,
    stormBlend: number,
    isOutdoor: boolean
  ) {
    this.group.visible = isOutdoor;
    if (!isOutdoor) return;

    // Daytime / twilight curves
    const isDayWindow = hour >= 6.0 && hour <= 18.8;
    const duskFade =
      hour < 7.0
        ? Math.max(0, (hour - 6.0))
        : hour > 17.8
        ? Math.max(0, 1 - (hour - 17.8))
        : 1;

    // 1. Update Butterfly Emitter (Gardens & Flowerbeds)
    const butterflyActivity = isDayWindow
      ? duskFade * Math.max(0, sunnyBlend * 1.0 + drizzleBlend * 0.35 - stormBlend * 0.9)
      : 0;

    if (butterflyActivity > 0.05 && this.gardenAnchorCount > 0) {
      this.butterflyPoints.visible = true;
      const activeCount = Math.max(
        12,
        Math.round(BUTTERFLY_COUNT * Math.min(1, 0.35 + butterflyActivity * 0.65))
      );
      this.butterflyGeo.setDrawRange(0, activeCount);
      this.butterflyMat.opacity = Math.min(0.95, 0.3 + butterflyActivity * 0.65);

      const posAttr = this.butterflyGeo.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const maxDistSq = 36 * 36;

      for (let i = 0; i < activeCount; i++) {
        const b = this.butterflies[i];
        b.life -= dt;
        const dSq = (b.ax - camX) * (b.ax - camX) + (b.az - camZ) * (b.az - camZ);
        if (b.life <= 0 || dSq > maxDistSq) {
          const anchor = this.pickNearbyAnchor(this.gardenBuckets, camX, camZ, 32);
          if (anchor) {
            b.ax = anchor.x + (Math.random() - 0.5) * 1.2;
            b.az = anchor.z + (Math.random() - 0.5) * 1.2;
            b.life = b.maxLife;
          } else {
            b.ax = -9999;
            b.az = -9999;
            b.life = 1.5;
          }
        }

        if (b.ax < -9000) {
          arr[i * 3 + 0] = camX;
          arr[i * 3 + 1] = -20;
          arr[i * 3 + 2] = camZ;
          continue;
        }

        const t = timeSec * b.speed + b.phase;
        const fx = b.ax + Math.sin(t) * b.radius + Math.cos(t * 2.1) * 0.35;
        const fz = b.az + Math.sin(t * 0.82) * Math.cos(t * 0.5) * b.radius;
        const fy =
          b.baseY +
          Math.abs(Math.sin(timeSec * 9.5 + b.phase)) * 0.34 +
          Math.sin(t * 1.3) * 0.28;

        arr[i * 3 + 0] = fx;
        arr[i * 3 + 1] = fy;
        arr[i * 3 + 2] = fz;
      }
      posAttr.needsUpdate = true;
    } else {
      this.butterflyPoints.visible = false;
    }

    // 2. Update Bird Emitter (Taman Tasik, Lakes & Rivers)
    const birdDayWindow = hour >= 5.6 && hour <= 19.3;
    const birdFade =
      hour < 6.4
        ? Math.max(0, (hour - 5.6) / 0.8)
        : hour > 18.4
        ? Math.max(0, 1 - (hour - 18.4) / 0.9)
        : 1;
    const birdActivity = birdDayWindow
      ? birdFade * Math.max(0, sunnyBlend * 1.0 + drizzleBlend * 0.55 - stormBlend * 0.85)
      : 0;

    if (birdActivity > 0.05 && this.lakeAnchorCount > 0) {
      this.birdPoints.visible = true;
      const activeBirds = Math.max(
        10,
        Math.round(BIRD_COUNT * Math.min(1, 0.35 + birdActivity * 0.65))
      );
      this.birdGeo.setDrawRange(0, activeBirds);
      this.birdMat.opacity = Math.min(0.95, 0.35 + birdActivity * 0.6);

      const posAttr = this.birdGeo.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const maxDistSq = 48 * 48;

      for (let i = 0; i < activeBirds; i++) {
        const w = this.birds[i];
        w.life -= dt;
        const dSq = (w.ax - camX) * (w.ax - camX) + (w.az - camZ) * (w.az - camZ);
        if (w.life <= 0 || dSq > maxDistSq) {
          const anchor = this.pickNearbyAnchor(this.lakeBuckets, camX, camZ, 44);
          if (anchor) {
            w.ax = anchor.x;
            w.az = anchor.z;
            w.life = w.maxLife;
          } else {
            w.ax = -9999;
            w.az = -9999;
            w.life = 1.8;
          }
        }

        if (w.ax < -9000) {
          arr[i * 3 + 0] = camX;
          arr[i * 3 + 1] = -20;
          arr[i * 3 + 2] = camZ;
          continue;
        }

        const ang = timeSec * w.angularSpeed + w.phase;
        const swoop = Math.sin(timeSec * 0.7 + w.phase * 1.7);
        const r = w.orbitRadius + swoop * 0.75;
        const wx = w.ax + Math.cos(ang) * r;
        const wz = w.az + Math.sin(ang) * r * 0.78;
        // Occasional gentle skim over Taman Tasik water lilies + wingbeat bob
        const wy = Math.max(
          0.95,
          w.baseY + swoop * 0.85 + Math.sin(timeSec * 6.5 + w.phase) * 0.16
        );

        arr[i * 3 + 0] = wx;
        arr[i * 3 + 1] = wy;
        arr[i * 3 + 2] = wz;
      }
      posAttr.needsUpdate = true;
    } else {
      this.birdPoints.visible = false;
    }
  }

  public dispose() {
    this.butterflyGeo.dispose();
    this.butterflyMat.dispose();
    this.butterflyTex.dispose();
    this.birdGeo.dispose();
    this.birdMat.dispose();
    this.birdTex.dispose();
  }
}
