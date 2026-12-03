import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CORE_BX } from '../data/mapConstants';
import {
  BuildingFootprint3D,
  getSerembanBuildingFootprints,
  MAP_HEIGHT,
  MAP_WIDTH,
} from '../data/serembanMap';
import { TileKind } from '../types/game';
import { applyWindSwayShader } from './threeAtmosphere';
import { MaterialPalette } from './threeMaterials';

export interface BuiltWorld3D {
  group: THREE.Group;
  waterMeshes: THREE.Mesh[];
  windowPaneMeshes: THREE.InstancedMesh[];
  groundMaterials: THREE.MeshStandardMaterial[];
  dispose: () => void;
}

// 270 * 12 = 3240 px (safely under 4096 max WebGL texture limit on all mobile & desktop GPUs)
const TILE_PX = 12;

function paintTileToCanvas(
  ctx: CanvasRenderingContext2D,
  tile: TileKind,
  gx: number,
  gy: number,
  ox: number,
  oy: number,
  isOutdoor: boolean
) {
  const hash = ((gx * 73856093) ^ (gy * 19349663)) >>> 0;
  const s = TILE_PX;

  switch (tile) {
    case 'grass':
    case 'tree_palm':
    case 'tree_angsana':
    case 'tree_banana':
    case 'bush':
    case 'fountain': {
      const shade = (hash % 5) * 3;
      ctx.fillStyle = (gx + gy) % 2 === 0 ? `rgb(${78 + shade}, ${158 + shade}, ${62 + shade})` : `rgb(${70 + shade}, ${146 + shade}, ${56 + shade})`;
      ctx.fillRect(ox, oy, s, s);
      if (hash % 3 === 0) {
        ctx.fillStyle = 'rgba(126, 206, 98, 0.45)';
        ctx.fillRect(ox + (hash % 7) + 1, oy + ((hash >> 3) % 7) + 1, 3, 2);
        ctx.fillStyle = 'rgba(42, 102, 34, 0.4)';
        ctx.fillRect(ox + ((hash >> 5) % 6) + 3, oy + ((hash >> 7) % 6) + 3, 2, 2);
      }
      break;
    }
    case 'grass_flower': {
      ctx.fillStyle = '#4e9b40';
      ctx.fillRect(ox, oy, s, s);
      ctx.fillStyle = hash % 3 === 0 ? '#fb7185' : hash % 3 === 1 ? '#facc15' : '#fef08a';
      ctx.fillRect(ox + 2, oy + 2, 3, 3);
      ctx.fillRect(ox + 7, oy + 7, 3, 3);
      break;
    }
    case 'hill_grass': {
      ctx.fillStyle = (gx + gy) % 2 === 0 ? '#408538' : '#387732';
      ctx.fillRect(ox, oy, s, s);
      if (hash % 4 === 0) {
        ctx.fillStyle = 'rgba(252, 165, 165, 0.6)';
        ctx.fillRect(ox + 4, oy + 4, 3, 3);
      }
      break;
    }
    case 'road': {
      ctx.fillStyle = '#334155';
      ctx.fillRect(ox, oy, s, s);
      // Fine asphalt aggregate speckles
      ctx.fillStyle = hash % 2 === 0 ? 'rgba(71, 85, 105, 0.65)' : 'rgba(30, 41, 59, 0.5)';
      ctx.fillRect(ox + (hash % 8) + 1, oy + ((hash >> 2) % 8) + 1, 2, 2);
      if (gx % 2 === 0 && gy % 2 === 0) {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(ox + 4, oy + 5, 4, 2);
      }
      break;
    }
    case 'road_crosswalk': {
      ctx.fillStyle = '#334155';
      ctx.fillRect(ox, oy, s, s);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(ox + 1, oy + 1, s - 2, 2);
      ctx.fillRect(ox + 1, oy + 5, s - 2, 2);
      ctx.fillRect(ox + 1, oy + 9, s - 2, 2);
      break;
    }
    case 'highway':
    case 'toll_gate': {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(ox, oy, s, s);
      if (gy % 2 === 0) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ox + 5, oy + 2, 2, 7);
      }
      if (gx === 56 + CORE_BX || gx === 62 + CORE_BX) {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(gx === 56 + CORE_BX ? ox : ox + s - 2, oy, 2, s);
      }
      break;
    }
    case 'sidewalk':
    case 'lamp':
    case 'rubbish_bin':
    case 'bus_stop':
    case 'car_parked':
    case 'moto_parked':
    case 'bleacher': {
      ctx.fillStyle = '#dfd5c3';
      ctx.fillRect(ox, oy, s, s);
      ctx.fillStyle = '#cbbca3';
      ctx.fillRect(ox, oy + s - 1, s, 1);
      ctx.fillRect(ox + s - 1, oy, 1, s);
      ctx.fillRect(ox + s / 2, oy, 1, s);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(ox + 1, oy + 1, 4, 4);
      break;
    }
    case 'sand_path':
    case 'bench':
    case 'clocktower': {
      ctx.fillStyle = isOutdoor ? '#dec092' : '#c99765';
      ctx.fillRect(ox, oy, s, s);
      if (hash % 3 === 0) {
        ctx.fillStyle = 'rgba(180, 134, 82, 0.5)';
        ctx.fillRect(ox + 3, oy + 4, 3, 2);
      }
      break;
    }
    case 'stone_stairs': {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(ox, oy, s, s);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(ox, oy + 3, s, 2);
      ctx.fillRect(ox, oy + 8, s, 2);
      break;
    }
    case 'water':
    case 'water_lily':
    case 'bridge':
    case 'jetty': {
      ctx.fillStyle = '#094358';
      ctx.fillRect(ox, oy, s, s);
      break;
    }
    case 'rail': {
      ctx.fillStyle = '#57534e';
      ctx.fillRect(ox, oy, s, s);
      ctx.fillStyle = '#4a3220';
      ctx.fillRect(ox + 1, oy + 2, s - 2, 2);
      ctx.fillRect(ox + 1, oy + 8, s - 2, 2);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(ox + 2, oy, 2, s);
      ctx.fillRect(ox + s - 4, oy, 2, s);
      break;
    }
    case 'platform': {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(ox, oy, s, s);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(ox, oy, 2, s);
      break;
    }
    case 'stadium_turf': {
      ctx.fillStyle = gx % 2 === 0 ? '#16a34a' : '#15803d';
      ctx.fillRect(ox, oy, s, s);
      break;
    }
    case 'stadium_track': {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(ox, oy, s, s);
      ctx.fillStyle = '#fecaca';
      ctx.fillRect(ox, oy + 5, s, 1);
      break;
    }
    case 'floor_wood': {
      ctx.fillStyle = (gx + gy) % 2 === 0 ? '#c89260' : '#bc8452';
      ctx.fillRect(ox, oy, s, s);
      ctx.fillStyle = '#925e32';
      ctx.fillRect(ox, oy + s / 2 - 1, s, 1);
      ctx.fillRect(ox, oy + s - 1, s, 1);
      break;
    }
    case 'floor_mosaic': {
      ctx.fillStyle = (gx + gy) % 2 === 0 ? '#f1f5f9' : '#0f766e';
      ctx.fillRect(ox, oy, s, s);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
      ctx.fillRect(ox, oy + s - 1, s, 1);
      ctx.fillRect(ox + s - 1, oy, 1, s);
      break;
    }
    case 'floor_stone': {
      ctx.fillStyle = (gx + gy) % 2 === 0 ? '#e2e8f0' : '#cbd5e1';
      ctx.fillRect(ox, oy, s, s);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(ox, oy + s - 1, s, 1);
      break;
    }
    case 'floor_carpet': {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(ox, oy, s, s);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(ox + 1, oy + 1, s - 2, s - 2);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(ox + 5, oy + 5, 2, 2);
      break;
    }
    case 'exit_mat': {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(ox, oy, s, s);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(ox + 1, oy + 1, s - 2, s - 2);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(ox + 3, oy + 3, s - 6, s - 6);
      break;
    }
    case 'koi_pond': {
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(ox, oy, s, s);
      break;
    }
    default: {
      ctx.fillStyle = isOutdoor ? '#cbbca3' : '#c89260';
      ctx.fillRect(ox, oy, s, s);
      break;
    }
  }
}

function createPitchedRoofGeo(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.52, 0);
  shape.lineTo(0.52, 0);
  shape.lineTo(0, 0.42);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.0,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.5);
  geo.computeVertexNormals();
  return geo;
}

function createMinangkabauRoofGeo(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.54, 0);
  shape.lineTo(0.54, 0);
  shape.quadraticCurveTo(0.25, 0.44, 0.34, 0.9);
  shape.lineTo(0, 0.58);
  shape.lineTo(-0.34, 0.9);
  shape.quadraticCurveTo(-0.25, 0.44, -0.54, 0);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.0,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.translate(0, 0, -0.5);
  geo.computeVertexNormals();
  return geo;
}

function createPalmCanopyGeo(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const frondCount = 7;
  for (let i = 0; i < frondCount; i++) {
    const yaw = (i / frondCount) * Math.PI * 2;
    const base = new THREE.BoxGeometry(0.26, 0.045, 0.72).toNonIndexed();
    base.translate(0, 0, 0.36);
    base.rotateX(0.22);
    base.rotateY(yaw);
    parts.push(base);

    const tip = new THREE.BoxGeometry(0.18, 0.035, 0.58).toNonIndexed();
    tip.translate(0, 0, 0.28);
    tip.rotateX(0.62);
    tip.translate(0, -0.14, 0.68);
    tip.rotateY(yaw);
    parts.push(tip);
  }
  const crownCenter = new THREE.SphereGeometry(0.16, 8, 6).toNonIndexed();
  parts.push(crownCenter);
  const merged = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  merged.computeVertexNormals();
  return merged;
}

function createBananaCanopyGeo(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const yaw = (i / 6) * Math.PI * 2;
    const blade = new THREE.SphereGeometry(0.26, 8, 6).toNonIndexed();
    blade.scale(0.62, 0.14, 1.85);
    blade.translate(0, 0, 0.36);
    blade.rotateX(0.35 + (i % 2) * 0.18);
    blade.rotateY(yaw);
    parts.push(blade);
  }
  const merged = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  merged.computeVertexNormals();
  return merged;
}

function createSlattedBenchGeo(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const seat = new THREE.BoxGeometry(0.84, 0.06, 0.36).toNonIndexed();
  seat.translate(0, 0.04, 0);
  const back = new THREE.BoxGeometry(0.84, 0.26, 0.06).toNonIndexed();
  back.rotateX(-0.14);
  back.translate(0, 0.2, -0.16);
  const legL = new THREE.BoxGeometry(0.08, 0.28, 0.34).toNonIndexed();
  legL.translate(-0.34, -0.11, 0);
  const legR = new THREE.BoxGeometry(0.08, 0.28, 0.34).toNonIndexed();
  legR.translate(0.34, -0.11, 0);
  parts.push(seat, back, legL, legR);
  const merged = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  merged.computeVertexNormals();
  return merged;
}

function createParkedCarBodyGeo(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.62, 0.08);
  shape.lineTo(0.62, 0.08);
  shape.lineTo(0.65, 0.22);
  shape.lineTo(0.54, 0.34);
  shape.lineTo(0.24, 0.38);
  shape.lineTo(0.05, 0.6);
  shape.lineTo(-0.36, 0.59);
  shape.lineTo(-0.56, 0.36);
  shape.lineTo(-0.65, 0.22);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.72,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  geo.translate(0, -0.22, -0.36);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function createParkedMotoBodyGeo(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const fWheel = new THREE.CylinderGeometry(0.16, 0.16, 0.09, 12).toNonIndexed();
  fWheel.rotateZ(Math.PI / 2);
  fWheel.translate(0, -0.12, 0.28);
  const rWheel = new THREE.CylinderGeometry(0.16, 0.16, 0.09, 12).toNonIndexed();
  rWheel.rotateZ(Math.PI / 2);
  rWheel.translate(0, -0.12, -0.28);
  const body = new THREE.CapsuleGeometry(0.11, 0.44, 4, 8).toNonIndexed();
  body.rotateX(Math.PI / 2);
  body.translate(0, 0.05, -0.02);
  const cowl = new THREE.BoxGeometry(0.18, 0.34, 0.14).toNonIndexed();
  cowl.rotateX(-0.24);
  cowl.translate(0, 0.16, 0.24);
  parts.push(fWheel, rWheel, body, cowl);
  const merged = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  merged.computeVertexNormals();
  return merged;
}

type InstanceItem = {
  x: number;
  y: number;
  z: number;
  sx?: number;
  sy?: number;
  sz?: number;
  ry?: number;
  color?: number;
};

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function getGoogleMapsFacadeColor(b: BuildingFootprint3D, h: number): number {
  const urbanWhites = [0xf4f5f7, 0xedeae2, 0xe8ecf0, 0xf2efe9, 0xe5e9ee];
  const warmSandstones = [0xf3ead8, 0xebdec8, 0xe7d6bc, 0xeee5d5];
  const brickTones = [0xdba684, 0xd19471, 0xe0b394];

  if (b.wall === 'wall_temple') return 0xf6e2e0;
  if (b.wall === 'wall_brick') return brickTones[h % brickTones.length];
  if (b.wall === 'wall_wood') return 0xb47b4e;
  if (b.template === 'mall' || b.template === 'clinic' || b.template === 'hotel') {
    return urbanWhites[h % urbanWhites.length];
  }
  if (b.wall === 'wall_station') return urbanWhites[h % urbanWhites.length];
  return warmSandstones[h % warmSandstones.length];
}

function getGoogleMapsAccentColor(b: BuildingFootprint3D): number {
  switch (b.roof) {
    case 'roof_mall':
      return 0xd97706;
    case 'roof_blue':
      return 0x2563eb;
    case 'roof_teal':
    case 'roof_lotus':
      return 0x0d9488;
    case 'roof_green':
      return 0x059669;
    case 'roof_nsk':
    case 'roof_station':
    case 'roof_temple':
      return 0xb91c1c;
    case 'roof_minangkabau':
      return 0x991b1b;
    case 'roof_terracotta':
    default:
      return 0xc2410c;
  }
}

function buildInstanced(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  items: InstanceItem[],
  castShadow = true,
  receiveShadow = true
): THREE.InstancedMesh | null {
  if (items.length === 0) return null;
  const mesh = new THREE.InstancedMesh(geo, mat, items.length);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  let hasColors = false;

  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    dummy.position.set(it.x, it.y, it.z);
    dummy.rotation.set(0, it.ry || 0, 0);
    dummy.scale.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    if (it.color !== undefined) {
      hasColors = true;
      col.setHex(it.color);
      mesh.setColorAt(i, col);
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (hasColors && mesh.instanceColor) {
    mesh.instanceColor.needsUpdate = true;
  }
  mesh.computeBoundingSphere();
  return mesh;
}

export function buildOutdoorWorld3D(
  map: TileKind[][],
  renderer: THREE.WebGLRenderer,
  palette: MaterialPalette,
  isSoftwareGl: boolean
): BuiltWorld3D {
  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const waterMeshes: THREE.Mesh[] = [];
  const windowPaneMeshes: THREE.InstancedMesh[] = [];
  const groundMaterials: THREE.MeshStandardMaterial[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  // 1. Extended lush Malaysian outer terrain skirt (so world never floats in void)
  const skirtGeo = trackGeo(new THREE.PlaneGeometry(1400, 1100));
  const skirt = new THREE.Mesh(skirtGeo, palette.grassBorder);
  skirt.rotation.x = -Math.PI / 2;
  skirt.position.set(MAP_WIDTH / 2, -0.05, MAP_HEIGHT / 2);
  skirt.receiveShadow = true;
  group.add(skirt);

  // Rolling organic Malaysian Titiwangsa foothills framing Seremban, Lukut & Nilai
  const hillGeo = trackGeo(new THREE.SphereGeometry(36, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5));
  const hillMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      normalMap: palette.texLib.groundNormal,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughness: 0.94,
      metalness: 0.0,
    })
  );
  const hillInstances: InstanceItem[] = [];
  for (let i = 0; i < 48; i++) {
    const angle = (i / 48) * Math.PI * 2;
    const isOuter = i % 2 === 0;
    const radiusScale = isOuter ? 0.72 : 0.59;
    const rx = MAP_WIDTH / 2 + Math.cos(angle) * (MAP_WIDTH * radiusScale + (i % 3) * 18);
    const rz = MAP_HEIGHT / 2 + Math.sin(angle) * (MAP_HEIGHT * (radiusScale + 0.05) + (i % 2) * 16);
    hillInstances.push({
      x: rx,
      y: -1.5,
      z: rz,
      sx: 1.55 + (i % 4) * 0.45,
      sy: (isOuter ? 0.95 : 0.62) + (i % 3) * 0.25,
      sz: 1.45 + (i % 3) * 0.35,
      ry: i * 0.7,
      color: isOuter ? 0x26583b : 0x2e6b38,
    });
  }
  const hillsMesh = buildInstanced(hillGeo, hillMat, hillInstances, false, true);
  if (hillsMesh) group.add(hillsMesh);

  // 2. Four high-resolution PBR quadrant ground terrains (270x195 tiles -> 3240x2340 px each)
  const halfW = MAP_WIDTH / 2;
  const halfH = MAP_HEIGHT / 2;
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  for (let qy = 0; qy < 2; qy++) {
    for (let qx = 0; qx < 2; qx++) {
      const startX = qx * halfW;
      const startY = qy * halfH;
      const canvas = document.createElement('canvas');
      canvas.width = halfW * TILE_PX;
      canvas.height = halfH * TILE_PX;
      const ctx = canvas.getContext('2d')!;
      for (let ty = 0; ty < halfH; ty++) {
        for (let tx = 0; tx < halfW; tx++) {
          const gx = startX + tx;
          const gy = startY + ty;
          paintTileToCanvas(ctx, map[gy][gx], gx, gy, tx * TILE_PX, ty * TILE_PX, true);
        }
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.magFilter = THREE.LinearFilter;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      textures.push(tex);

      const gMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: tex,
          normalMap: palette.texLib.groundNormal,
          normalScale: new THREE.Vector2(0.55, 0.55),
          roughnessMap: palette.texLib.groundRoughness,
          roughness: 0.92,
          metalness: 0.04,
          envMapIntensity: 0.55,
        })
      );
      groundMaterials.push(gMat);
      const gGeo = trackGeo(new THREE.PlaneGeometry(halfW, halfH));
      const gMesh = new THREE.Mesh(gGeo, gMat);
      gMesh.rotation.x = -Math.PI / 2;
      gMesh.position.set(startX + halfW / 2, 0, startY + halfH / 2);
      gMesh.receiveShadow = true;
      group.add(gMesh);
    }
  }

  // 3. Architectural Building Massing Registry
  const footprints = getSerembanBuildingFootprints();
  const buildingTileSet = new Set<string>();
  const buildingPlinths: InstanceItem[] = [];
  const buildingBodies: InstanceItem[] = [];
  const buildingSetbacks: InstanceItem[] = [];
  const buildingStorefrontGlass: InstanceItem[] = [];
  const buildingRibbonGlass: InstanceItem[] = [];
  const buildingRoofDecks: InstanceItem[] = [];
  const buildingParapets: InstanceItem[] = [];
  const buildingHvacUnits: InstanceItem[] = [];
  const buildingAccentBands: InstanceItem[] = [];
  const fullPitchedRoofs: InstanceItem[] = [];
  const fullMinangkabauRoofs: InstanceItem[] = [];
  const fullTempleRoofs: InstanceItem[] = [];
  const mosqueDomes: InstanceItem[] = [];
  const mosqueFinials: InstanceItem[] = [];
  const minaretTowers: InstanceItem[] = [];
  const minaretCaps: InstanceItem[] = [];
  const doorAwnings: InstanceItem[] = [];

  const footprintByDoorKey = new Map<string, BuildingFootprint3D>();

  for (const b of footprints) {
    for (let gy = b.y1; gy <= b.y2; gy++) {
      for (let gx = b.x1; gx <= b.x2; gx++) {
        buildingTileSet.add(`${gx},${gy}`);
      }
    }
    footprintByDoorKey.set(`${b.doorX},${b.y2}`, b);

    const bw = b.x2 - b.x1 + 1;
    const bd = b.y2 - b.y1 + 1;
    const cx = (b.x1 + b.x2 + 1) / 2;
    const cz = (b.y1 + b.y2 + 1) / 2;
    const h = hashString(b.id);

    const facadeCol = getGoogleMapsFacadeColor(b, h);
    const accentCol = getGoogleMapsAccentColor(b);
    const isTerrace = b.id.startsWith('dec_') || b.id === 'home';
    const isMosque =
      b.id.includes('masjid') ||
      b.id.includes('surau') ||
      b.id.includes('pusat_islam') ||
      b.id.includes('dakwah');
    const isTemple = b.roof === 'roof_temple' && b.template === 'worship';

    let mainH = 2.6 + (h % 3) * 0.45;
    if (isTerrace) {
      mainH = 2.25 + (h % 2) * 0.25;
    } else if (b.template === 'mall') {
      mainH = 4.0 + Math.min(2.2, bw * 0.12) + (h % 3) * 0.35;
    } else if (b.template === 'clinic' || (b.template === 'hotel' && !isTerrace)) {
      mainH = 3.9 + (h % 4) * 0.55;
    } else if (b.template === 'heritage' || b.template === 'school') {
      mainH = 3.2 + (h % 3) * 0.45;
    } else if (b.template === 'sports') {
      mainH = 3.45 + (h % 2) * 0.5;
    } else if (isMosque) {
      mainH = 3.1 + (h % 2) * 0.45;
    }

    // Granite ground plinth
    buildingPlinths.push({
      x: cx,
      y: 0.08,
      z: cz,
      sx: bw + 0.08,
      sy: 0.16,
      sz: bd + 0.08,
      color: 0x94a3b8,
    });

    // Primary architectural mass with stucco PBR relief
    buildingBodies.push({
      x: cx,
      y: mainH / 2,
      z: cz,
      sx: Math.max(0.8, bw - 0.04),
      sy: mainH,
      sz: Math.max(0.8, bd - 0.04),
      color: facadeCol,
    });

    // Recessed dark curtain-wall arcade glazing on commercial buildings
    if (!isTerrace && !isMosque && !isTemple) {
      buildingStorefrontGlass.push({
        x: cx,
        y: 0.96,
        z: cz,
        sx: bw - 0.01,
        sy: 1.32,
        sz: bd - 0.01,
      });
    }

    // Storefront architectural fascia band above ground floor
    if (!isTerrace) {
      buildingAccentBands.push({
        x: cx,
        y: 1.88,
        z: cz,
        sx: bw + 0.06,
        sy: 0.2,
        sz: bd + 0.06,
        color: accentCol,
      });
    }

    // Upper-story glazed ribbon windows (swaps cleanly to warm interior glow at night)
    if (mainH >= 2.9 && !isTerrace) {
      buildingRibbonGlass.push({
        x: cx,
        y: 2.54,
        z: cz,
        sx: bw + 0.015,
        sy: 0.48,
        sz: bd + 0.015,
      });
    }
    if (mainH >= 4.2 && !isTerrace) {
      buildingRibbonGlass.push({
        x: cx,
        y: 3.58,
        z: cz,
        sx: bw + 0.015,
        sy: 0.48,
        sz: bd + 0.015,
      });
    }

    if (isMosque) {
      buildingParapets.push({
        x: cx,
        y: mainH + 0.12,
        z: cz,
        sx: bw + 0.08,
        sy: 0.24,
        sz: bd + 0.08,
        color: 0xe2e8f0,
      });
      buildingRoofDecks.push({
        x: cx,
        y: mainH + 0.08,
        z: cz,
        sx: Math.max(0.6, bw - 0.3),
        sy: 0.12,
        sz: Math.max(0.6, bd - 0.3),
        color: 0x94a3b8,
      });
      const domeR = Math.min(bw, bd) * 0.35;
      const domeColor = b.id.includes('sendayan') ? 0xf8fafc : h % 2 === 0 ? 0x0d9488 : 0xca8a04;
      mosqueDomes.push({
        x: cx,
        y: mainH + 0.14,
        z: cz,
        sx: domeR,
        sy: domeR * 1.18,
        sz: domeR,
        color: domeColor,
      });
      mosqueFinials.push({
        x: cx,
        y: mainH + 0.14 + domeR * 1.18 + 0.22,
        z: cz,
      });
      const mx = b.x2 + 0.45;
      const mz = b.y1 + 0.55;
      const minH = mainH + 1.95;
      minaretTowers.push({
        x: mx,
        y: minH / 2,
        z: mz,
        sx: 0.72,
        sy: minH,
        sz: 0.72,
        color: facadeCol,
      });
      minaretCaps.push({
        x: mx,
        y: minH,
        z: mz,
        sx: 0.44,
        sy: 0.58,
        sz: 0.44,
        color: domeColor,
      });
    } else if (isTemple) {
      fullTempleRoofs.push({
        x: cx,
        y: mainH,
        z: cz,
        sx: bw + 0.34,
        sy: 1.08,
        sz: bd + 0.26,
      });
      if (bw >= 5) {
        fullTempleRoofs.push({
          x: cx,
          y: mainH + 0.74,
          z: cz,
          sx: bw * 0.66,
          sy: 0.86,
          sz: bd * 0.66,
        });
      }
    } else if (b.roof === 'roof_minangkabau') {
      fullMinangkabauRoofs.push({
        x: cx,
        y: mainH,
        z: cz,
        sx: bw + 0.3,
        sy: Math.min(1.55, 0.85 + bw * 0.08),
        sz: bd + 0.22,
      });
    } else if (
      b.template === 'mall' ||
      b.template === 'clinic' ||
      (b.template === 'hotel' && !isTerrace) ||
      (b.template === 'heritage' && (bw >= 7 || h % 2 === 0)) ||
      b.template === 'sports'
    ) {
      buildingParapets.push({
        x: cx,
        y: mainH + 0.12,
        z: cz,
        sx: bw + 0.1,
        sy: 0.24,
        sz: bd + 0.1,
        color: 0xdbe1e8,
      });
      buildingRoofDecks.push({
        x: cx,
        y: mainH + 0.06,
        z: cz,
        sx: Math.max(0.6, bw - 0.28),
        sy: 0.1,
        sz: Math.max(0.6, bd - 0.28),
        color: 0x64748b,
      });
      if (bw >= 5 && bd >= 5) {
        const subW = Math.max(2.0, bw * 0.58);
        const subD = Math.max(2.0, bd * 0.56);
        const subH = 1.05 + (h % 3) * 0.45;
        buildingSetbacks.push({
          x: cx + ((h % 3) - 1) * 0.25,
          y: mainH + subH / 2,
          z: cz - 0.12,
          sx: subW,
          sy: subH,
          sz: subD,
          color: urbanTint(facadeCol),
        });
        buildingRibbonGlass.push({
          x: cx + ((h % 3) - 1) * 0.25,
          y: mainH + subH * 0.52,
          z: cz - 0.12,
          sx: subW + 0.02,
          sy: 0.36,
          sz: subD + 0.02,
        });
        buildingRoofDecks.push({
          x: cx + ((h % 3) - 1) * 0.25,
          y: mainH + subH + 0.04,
          z: cz - 0.12,
          sx: subW - 0.16,
          sy: 0.08,
          sz: subD - 0.16,
          color: 0x475569,
        });
      } else {
        buildingHvacUnits.push({
          x: cx - bw * 0.18,
          y: mainH + 0.26,
          z: cz - bd * 0.14,
          sx: Math.min(1.1, bw * 0.28),
          sy: 0.36,
          sz: Math.min(0.9, bd * 0.26),
        });
      }
    } else {
      const roofH = Math.min(1.45, 0.72 + bd * 0.1);
      fullPitchedRoofs.push({
        x: cx,
        y: mainH,
        z: cz,
        sx: bw + 0.26,
        sy: roofH,
        sz: bd + 0.22,
        color: isTerrace ? accentCol : blendGoogleRoof(accentCol),
      });
    }
  }

  // 4. Collect world tile props
  const waterTiles: InstanceItem[] = [];
  const lilyPads: InstanceItem[] = [];
  const lilyFlowers: InstanceItem[] = [];
  const bridgeDecks: InstanceItem[] = [];
  const bridgePosts: InstanceItem[] = [];

  const wallBuckets: Record<string, InstanceItem[]> = {
    wall_brick: [],
    wall_cream: [],
    wall_wood: [],
    wall_temple: [],
    wall_station: [],
    wall_pastel: [],
  };
  const windowFrames: InstanceItem[] = [];
  const windowPanes: InstanceItem[] = [];
  const doorFrames: InstanceItem[] = [];
  const doorPanels: InstanceItem[] = [];
  const doorSteps: InstanceItem[] = [];
  const signboards: InstanceItem[] = [];
  const signPlaques: InstanceItem[] = [];

  const roofBuckets: Record<string, InstanceItem[]> = {
    roof_terracotta: [],
    roof_blue: [],
    roof_green: [],
    roof_teal: [],
    roof_station: [],
    roof_lotus: [],
    roof_nsk: [],
    roof_mall: [],
  };
  const minangkabauRoofs: InstanceItem[] = [];
  const templeRoofs: InstanceItem[] = [];

  const palmTrunks: InstanceItem[] = [];
  const palmCrowns: InstanceItem[] = [];
  const palmUpperCrowns: InstanceItem[] = [];
  const angsanaTrunks: InstanceItem[] = [];
  const angsanaCanopies: InstanceItem[] = [];
  const angsanaUpperCanopies: InstanceItem[] = [];
  const bananaStems: InstanceItem[] = [];
  const bananaLeaves: InstanceItem[] = [];
  const bushes: InstanceItem[] = [];

  const benches: InstanceItem[] = [];
  const binBodies: InstanceItem[] = [];
  const binLids: InstanceItem[] = [];
  const busStopPads: InstanceItem[] = [];
  const busStopPosts: InstanceItem[] = [];
  const busStopGlass: InstanceItem[] = [];
  const busStopRoofs: InstanceItem[] = [];
  const busStopTrims: InstanceItem[] = [];
  const busStopBenches: InstanceItem[] = [];
  const busStopSignPoles: InstanceItem[] = [];
  const busStopSigns: InstanceItem[] = [];
  const clocktowers: InstanceItem[] = [];
  const clockCaps: InstanceItem[] = [];
  const clockDials: InstanceItem[] = [];
  const fountains: InstanceItem[] = [];
  const fountainWater: InstanceItem[] = [];
  const tollBooths: InstanceItem[] = [];
  const tollArms: InstanceItem[] = [];
  const bleachers: InstanceItem[] = [];
  const parkedCars: InstanceItem[] = [];
  const parkedMotos: InstanceItem[] = [];

  for (let gy = 0; gy < MAP_HEIGHT; gy++) {
    for (let gx = 0; gx < MAP_WIDTH; gx++) {
      const tile = map[gy][gx];
      const wx = gx + 0.5;
      const wz = gy + 0.5;
      const hash = ((gx * 73856093) ^ (gy * 19349663)) >>> 0;
      const scaleJitter = 0.88 + (hash % 25) * 0.01;
      const inFootprint = buildingTileSet.has(`${gx},${gy}`);

      switch (tile) {
        case 'water':
          waterTiles.push({ x: wx, y: 0.03, z: wz });
          break;
        case 'water_lily':
          waterTiles.push({ x: wx, y: 0.03, z: wz });
          lilyPads.push({ x: wx, y: 0.06, z: wz, sx: scaleJitter, sz: scaleJitter, ry: hash % 6 });
          if (hash % 2 === 0) {
            lilyFlowers.push({ x: wx, y: 0.1, z: wz, ry: hash % 5 });
          }
          break;
        case 'bridge':
        case 'jetty':
          waterTiles.push({ x: wx, y: 0.03, z: wz });
          bridgeDecks.push({ x: wx, y: 0.14, z: wz });
          if ((gx + gy) % 2 === 0) {
            bridgePosts.push({ x: wx - 0.42, y: 0.28, z: wz - 0.42 });
            bridgePosts.push({ x: wx + 0.42, y: 0.28, z: wz + 0.42 });
          }
          break;
        case 'wall_brick':
        case 'wall_cream':
        case 'wall_wood':
        case 'wall_temple':
        case 'wall_station':
        case 'wall_pastel':
          if (!inFootprint) wallBuckets[tile].push({ x: wx, y: 1.05, z: wz });
          break;
        case 'window_wall':
          if (!inFootprint) wallBuckets.wall_cream.push({ x: wx, y: 1.05, z: wz });
          windowFrames.push({ x: wx, y: 1.05, z: wz + 0.5 });
          windowPanes.push({ x: wx, y: 1.05, z: wz + 0.515 });
          break;
        case 'door': {
          if (!inFootprint) wallBuckets.wall_cream.push({ x: wx, y: 1.05, z: wz });
          doorFrames.push({ x: wx, y: 0.72, z: wz + 0.5 });
          doorPanels.push({ x: wx, y: 0.68, z: wz + 0.52 });
          doorSteps.push({ x: wx, y: 0.03, z: wz + 0.66 });
          const fp = footprintByDoorKey.get(`${gx},${gy}`);
          doorAwnings.push({
            x: wx,
            y: 1.54,
            z: wz + 0.72,
            color: fp ? getGoogleMapsAccentColor(fp) : 0x2563eb,
          });
          break;
        }
        case 'signboard':
          if (!inFootprint) wallBuckets.wall_cream.push({ x: wx, y: 1.05, z: wz });
          signboards.push({ x: wx, y: 1.72, z: wz + 0.53 });
          signPlaques.push({ x: wx, y: 1.72, z: wz + 0.56 });
          break;
        case 'roof_terracotta':
        case 'roof_blue':
        case 'roof_green':
        case 'roof_teal':
        case 'roof_station':
        case 'roof_lotus':
        case 'roof_nsk':
        case 'roof_mall':
          if (!inFootprint) {
            wallBuckets.wall_cream.push({ x: wx, y: 1.0, z: wz });
            roofBuckets[tile].push({ x: wx, y: 2.0, z: wz });
          }
          break;
        case 'roof_minangkabau':
          if (!inFootprint) {
            wallBuckets.wall_wood.push({ x: wx, y: 1.0, z: wz });
            minangkabauRoofs.push({ x: wx, y: 2.0, z: wz });
          }
          break;
        case 'roof_temple':
          if (!inFootprint) {
            wallBuckets.wall_temple.push({ x: wx, y: 1.0, z: wz });
            templeRoofs.push({ x: wx, y: 2.0, z: wz });
          }
          break;
        case 'tree_palm': {
          const s = scaleJitter;
          palmTrunks.push({ x: wx, y: 0.92 * s, z: wz, sx: s, sy: s, sz: s });
          const pCol = hash % 2 === 0 ? 0x1e9b4a : 0x15803d;
          palmCrowns.push({
            x: wx,
            y: 1.84 * s,
            z: wz,
            sx: s,
            sy: s,
            sz: s,
            ry: hash % 6,
            color: pCol,
          });
          palmUpperCrowns.push({
            x: wx,
            y: 1.98 * s,
            z: wz,
            sx: s * 0.72,
            sy: s * 0.85,
            sz: s * 0.72,
            ry: (hash % 6) + 0.55,
            color: 0x22c55e,
          });
          break;
        }
        case 'tree_angsana': {
          const s = scaleJitter;
          angsanaTrunks.push({ x: wx, y: 0.72 * s, z: wz, sx: s, sy: s, sz: s });
          const aCol = hash % 3 === 0 ? 0x22c55e : hash % 3 === 1 ? 0x15803d : 0x2ea043;
          angsanaCanopies.push({
            x: wx,
            y: 1.65 * s,
            z: wz,
            sx: s * 1.12,
            sy: s * 0.86,
            sz: s * 1.12,
            ry: hash % 5,
            color: aCol,
          });
          angsanaUpperCanopies.push({
            x: wx + ((hash % 3) - 1) * 0.14,
            y: 2.15 * s,
            z: wz + (((hash >> 2) % 3) - 1) * 0.14,
            sx: s * 0.82,
            sy: s * 0.68,
            sz: s * 0.82,
            ry: (hash % 5) + 0.8,
            color: hash % 2 === 0 ? 0x4ade80 : 0x22c55e,
          });
          break;
        }
        case 'tree_banana': {
          const s = scaleJitter;
          bananaStems.push({ x: wx, y: 0.45 * s, z: wz, sx: s, sy: s, sz: s });
          bananaLeaves.push({ x: wx, y: 0.96 * s, z: wz, sx: s, sy: s, sz: s, ry: hash % 6 });
          break;
        }
        case 'bush':
          bushes.push({
            x: wx,
            y: 0.3 * scaleJitter,
            z: wz,
            sx: scaleJitter * 1.15,
            sy: scaleJitter * 0.82,
            sz: scaleJitter * 1.15,
            color: hash % 2 === 0 ? 0x16a34a : 0x22c55e,
          });
          break;
        case 'bench':
          benches.push({ x: wx, y: 0.24, z: wz });
          break;
        case 'rubbish_bin': {
          const binColor =
            hash % 3 === 0 ? 0x15803d : hash % 3 === 1 ? 0x0284c7 : 0x334155;
          binBodies.push({ x: wx, y: 0.27, z: wz, color: binColor });
          binLids.push({ x: wx, y: 0.56, z: wz });
          break;
        }
        case 'bus_stop': {
          let ry = 0;
          const roadDirs: [number, number][] = [
            [0, 1],
            [0, -1],
            [1, 0],
            [-1, 0],
          ];
          for (const [dx, dy] of roadDirs) {
            const nt = map[gy + dy]?.[gx + dx];
            if (nt === 'road' || nt === 'highway') {
              ry = Math.atan2(dx, dy);
              break;
            }
          }
          const sinY = Math.sin(ry);
          const cosY = Math.cos(ry);
          const toWorld = (lx: number, lz: number): [number, number] => [
            wx + lx * cosY + lz * sinY,
            wz - lx * sinY + lz * cosY,
          ];

          busStopPads.push({ x: wx, y: 0.04, z: wz, ry });
          for (const lx of [-0.4, 0.4]) {
            const [px, pz] = toWorld(lx, -0.28);
            busStopPosts.push({ x: px, y: 0.91, z: pz, ry });
          }
          const [gxPos, gzPos] = toWorld(0, -0.28);
          busStopGlass.push({ x: gxPos, y: 0.94, z: gzPos, ry });
          const [rxPos, rzPos] = toWorld(0, -0.02);
          busStopRoofs.push({ x: rxPos, y: 1.84, z: rzPos, ry });
          const [txPos, tzPos] = toWorld(0, 0.39);
          busStopTrims.push({ x: txPos, y: 1.84, z: tzPos, ry });
          const [bxPos, bzPos] = toWorld(0, -0.13);
          busStopBenches.push({ x: bxPos, y: 0.22, z: bzPos, ry });
          const [sxPos, szPos] = toWorld(0.47, 0.28);
          busStopSignPoles.push({ x: sxPos, y: 1.03, z: szPos, ry });
          busStopSigns.push({ x: sxPos, y: 1.94, z: szPos, ry });
          break;
        }
        case 'clocktower':
          clocktowers.push({ x: wx, y: 1.8, z: wz });
          clockCaps.push({ x: wx, y: 3.92, z: wz });
          clockDials.push({ x: wx, y: 3.05, z: wz });
          break;
        case 'fountain':
          fountains.push({ x: wx, y: 0.32, z: wz });
          fountainWater.push({ x: wx, y: 0.56, z: wz });
          break;
        case 'toll_gate':
          tollBooths.push({ x: wx - 0.22, y: 0.75, z: wz });
          tollArms.push({ x: wx + 0.22, y: 0.55, z: wz });
          break;
        case 'bleacher':
          bleachers.push({ x: wx, y: 0.55, z: wz });
          break;
        case 'car_parked':
          parkedCars.push({
            x: wx,
            y: 0.22,
            z: wz,
            ry: (hash % 4 === 0 ? Math.PI : 0),
            color: hash % 4 === 0 ? 0xef4444 : hash % 4 === 1 ? 0x2563eb : hash % 4 === 2 ? 0xe2e8f0 : 0x334155,
          });
          break;
        case 'moto_parked':
          parkedMotos.push({
            x: wx,
            y: 0.28,
            z: wz,
            ry: ((hash % 5) - 2) * 0.25,
            color: (gx + gy) % 2 === 0 ? 0xdc2626 : 0x0284c7,
          });
          break;
      }
    }
  }

  // Outer-skirt perimeter tropical forest so the town blends organically into rolling hills
  for (let i = 0; i < 520; i++) {
    const side = i % 4;
    const t = ((i * 37 + 13) % 520) / 520;
    const depth = 4 + ((i * 19) % 38);
    let ox = 0;
    let oz = 0;
    if (side === 0) {
      ox = t * (MAP_WIDTH + 60) - 30;
      oz = -depth;
    } else if (side === 1) {
      ox = t * (MAP_WIDTH + 60) - 30;
      oz = MAP_HEIGHT + depth;
    } else if (side === 2) {
      ox = -depth;
      oz = t * (MAP_HEIGHT + 60) - 30;
    } else {
      ox = MAP_WIDTH + depth;
      oz = t * (MAP_HEIGHT + 60) - 30;
    }
    const s = 1.05 + (i % 5) * 0.14;
    if (i % 3 === 0) {
      palmTrunks.push({ x: ox, y: 0.92 * s, z: oz, sx: s, sy: s, sz: s });
      palmCrowns.push({ x: ox, y: 1.84 * s, z: oz, sx: s, sy: s, sz: s, ry: i, color: 0x15803d });
      palmUpperCrowns.push({
        x: ox,
        y: 1.98 * s,
        z: oz,
        sx: s * 0.72,
        sy: s * 0.85,
        sz: s * 0.72,
        ry: i + 0.5,
        color: 0x22c55e,
      });
    } else {
      angsanaTrunks.push({ x: ox, y: 0.72 * s, z: oz, sx: s, sy: s, sz: s });
      angsanaCanopies.push({
        x: ox,
        y: 1.65 * s,
        z: oz,
        sx: s * 1.12,
        sy: s * 0.86,
        sz: s * 1.12,
        ry: i,
        color: i % 2 === 0 ? 0x15803d : 0x22c55e,
      });
      angsanaUpperCanopies.push({
        x: ox,
        y: 2.15 * s,
        z: oz,
        sx: s * 0.8,
        sy: s * 0.65,
        sz: s * 0.8,
        ry: i + 0.7,
        color: 0x4ade80,
      });
    }
  }

  // 5. Animated Ripple Water InstancedMesh
  const waterGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
  waterGeo.rotateX(-Math.PI / 2);
  const waterMesh = buildInstanced(waterGeo, palette.waterSurface, waterTiles, false, true);
  if (waterMesh) {
    group.add(waterMesh);
    waterMeshes.push(waterMesh);
  }

  const padGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 14));
  const padMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.68 }));
  const padsInst = buildInstanced(padGeo, padMat, lilyPads, false, true);
  if (padsInst) group.add(padsInst);

  const lotusGeo = trackGeo(new THREE.SphereGeometry(0.11, 10, 6));
  lotusGeo.scale(1.15, 0.7, 1.15);
  const lotusMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0xf472b6, roughness: 0.42, clearcoat: 0.35 })
  );
  const lotusInst = buildInstanced(lotusGeo, lotusMat, lilyFlowers, false, false);
  if (lotusInst) group.add(lotusInst);

  // Timber Bridges & Jetties
  const deckGeo = trackGeo(new THREE.BoxGeometry(0.96, 0.14, 1.0));
  const deckInst = buildInstanced(deckGeo, palette.timberWarm, bridgeDecks, true, true);
  if (deckInst) group.add(deckInst);

  const postGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.065, 0.54, 8));
  const postInst = buildInstanced(postGeo, palette.timberDark, bridgePosts, true, true);
  if (postInst) group.add(postInst);

  // 6. AAA PBR Architectural Massing & Details
  const unitBoxGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const googleFacadeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      normalMap: palette.texLib.stuccoNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: palette.texLib.stuccoRoughness,
      roughness: 0.84,
      metalness: 0.04,
      envMapIntensity: 0.65,
    })
  );
  const googleRoofDeckMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      normalMap: palette.texLib.stuccoNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.88,
      metalness: 0.06,
    })
  );
  const googleAccentMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.32,
      metalness: 0.28,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2,
    })
  );
  const hvacMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      normalMap: palette.texLib.brushedNormal,
      roughness: 0.38,
      metalness: 0.62,
    })
  );
  const domeGeo = trackGeo(new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56));
  const domeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.18,
      metalness: 0.42,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.35,
    })
  );
  const finialGeo = trackGeo(new THREE.CylinderGeometry(0.025, 0.085, 0.48, 10));
  const minaretGeo = trackGeo(new THREE.CylinderGeometry(0.38, 0.45, 1, 14));

  for (const [list, mat, cast] of [
    [buildingPlinths, googleRoofDeckMat, false],
    [buildingBodies, googleFacadeMat, !isSoftwareGl],
    [buildingSetbacks, googleFacadeMat, !isSoftwareGl],
    [buildingRoofDecks, googleRoofDeckMat, false],
    [buildingParapets, googleFacadeMat, !isSoftwareGl],
    [buildingAccentBands, googleAccentMat, false],
    [buildingHvacUnits, hvacMat, false],
  ] as [InstanceItem[], THREE.Material, boolean][]) {
    const inst = buildInstanced(unitBoxGeo, mat, list, cast, true);
    if (inst) group.add(inst);
  }

  // Ground-floor reflective dark commercial glazing bands
  const storefrontInst = buildInstanced(
    unitBoxGeo,
    palette.windowDay,
    buildingStorefrontGlass,
    false,
    false
  );
  if (storefrontInst) {
    group.add(storefrontInst);
    windowPaneMeshes.push(storefrontInst);
  }

  // Upper-story glazed ribbon windows (swaps smoothly at dusk/night)
  const ribbonInst = buildInstanced(unitBoxGeo, palette.windowDay, buildingRibbonGlass, false, false);
  if (ribbonInst) {
    group.add(ribbonInst);
    windowPaneMeshes.push(ribbonInst);
  }

  // Mosque domes, brass finials & cylindrical minarets
  const domeInst = buildInstanced(domeGeo, domeMat, mosqueDomes, !isSoftwareGl, true);
  if (domeInst) group.add(domeInst);
  const finialInst = buildInstanced(finialGeo, palette.brassGold, mosqueFinials, false, false);
  if (finialInst) group.add(finialInst);
  const minTowerInst = buildInstanced(minaretGeo, googleFacadeMat, minaretTowers, !isSoftwareGl, true);
  if (minTowerInst) group.add(minTowerInst);
  const minCapInst = buildInstanced(domeGeo, domeMat, minaretCaps, !isSoftwareGl, true);
  if (minCapInst) group.add(minCapInst);

  // Full-span bevelled roofs with standing-seam & tile normal relief
  const pitchedGeo = trackGeo(createPitchedRoofGeo());
  const minangGeo = trackGeo(createMinangkabauRoofGeo());
  const fullRoofMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      normalMap: palette.texLib.roofNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.62,
      metalness: 0.14,
    })
  );
  const fullPitchedInst = buildInstanced(pitchedGeo, fullRoofMat, fullPitchedRoofs, !isSoftwareGl, true);
  if (fullPitchedInst) group.add(fullPitchedInst);

  const minangMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      normalMap: palette.texLib.roofNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.5,
      metalness: 0.2,
    })
  );
  const fullMinangInst = buildInstanced(minangGeo, minangMat, fullMinangkabauRoofs, !isSoftwareGl, true);
  if (fullMinangInst) group.add(fullMinangInst);

  const templeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      normalMap: palette.texLib.roofNormal,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.38,
      metalness: 0.22,
      clearcoat: 0.45,
    })
  );
  const fullTempleInst = buildInstanced(minangGeo, templeMat, fullTempleRoofs, !isSoftwareGl, true);
  if (fullTempleInst) group.add(fullTempleInst);

  // Fallback per-tile walls/roofs for any decorative structures
  const wallGeo = trackGeo(new THREE.BoxGeometry(1.0, 2.1, 1.0));
  const wallColors: Record<string, number> = {
    wall_brick: 0xc26518,
    wall_cream: 0xfef3c7,
    wall_wood: 0x92400e,
    wall_temple: 0xfee2e2,
    wall_station: 0xf8fafc,
    wall_pastel: 0xfde68a,
  };
  for (const [k, list] of Object.entries(wallBuckets)) {
    const wMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: wallColors[k],
        normalMap: k === 'wall_wood' ? palette.texLib.woodNormal : palette.texLib.stuccoNormal,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughness: 0.84,
        metalness: 0.03,
      })
    );
    const inst = buildInstanced(wallGeo, wMat, list, !isSoftwareGl, true);
    if (inst) group.add(inst);
  }

  const roofColors: Record<string, number> = {
    roof_terracotta: 0xd94e14,
    roof_blue: 0x0284c7,
    roof_green: 0x059669,
    roof_teal: 0x0d9488,
    roof_station: 0xb91c1c,
    roof_lotus: 0x14b8a6,
    roof_nsk: 0x1d4ed8,
    roof_mall: 0xf59e0b,
  };
  for (const [k, list] of Object.entries(roofBuckets)) {
    const rMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: roofColors[k],
        normalMap: palette.texLib.roofNormal,
        roughness: k === 'roof_mall' ? 0.28 : 0.62,
        metalness: k === 'roof_mall' ? 0.5 : 0.12,
      })
    );
    const inst = buildInstanced(pitchedGeo, rMat, list, !isSoftwareGl, true);
    if (inst) group.add(inst);
  }
  const minangInst = buildInstanced(minangGeo, minangMat, minangkabauRoofs, !isSoftwareGl, true);
  if (minangInst) group.add(minangInst);
  const templeInst = buildInstanced(minangGeo, templeMat, templeRoofs, !isSoftwareGl, true);
  if (templeInst) group.add(templeInst);

  // Ground-floor architectural doors, awnings, windows & signboards
  const winFrameGeo = trackGeo(new THREE.BoxGeometry(0.66, 0.7, 0.06));
  const winFrameMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.35 })
  );
  const wfInst = buildInstanced(winFrameGeo, winFrameMat, windowFrames, false, false);
  if (wfInst) group.add(wfInst);

  const winPaneGeo = trackGeo(new THREE.BoxGeometry(0.54, 0.56, 0.07));
  const wpInst = buildInstanced(winPaneGeo, palette.windowDay, windowPanes, false, false);
  if (wpInst) {
    group.add(wpInst);
    windowPaneMeshes.push(wpInst);
  }

  const doorFrameGeo = trackGeo(new THREE.BoxGeometry(0.72, 1.46, 0.08));
  const dfInst = buildInstanced(doorFrameGeo, palette.timberDark, doorFrames, false, false);
  if (dfInst) group.add(dfInst);

  const doorPanelGeo = trackGeo(new THREE.BoxGeometry(0.56, 1.34, 0.08));
  const dpMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x92400e,
      normalMap: palette.texLib.woodNormal,
      roughness: 0.62,
    })
  );
  const dpInst = buildInstanced(doorPanelGeo, dpMat, doorPanels, false, false);
  if (dpInst) group.add(dpInst);

  const doorAwningGeo = trackGeo(new THREE.BoxGeometry(1.1, 0.12, 0.58));
  const daInst = buildInstanced(doorAwningGeo, googleAccentMat, doorAwnings, false, true);
  if (daInst) group.add(daInst);

  const doorStepGeo = trackGeo(new THREE.BoxGeometry(0.84, 0.05, 0.4));
  const dsMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.42,
      roughness: 0.45,
    })
  );
  const dsInst = buildInstanced(doorStepGeo, dsMat, doorSteps, false, true);
  if (dsInst) group.add(dsInst);

  const signGeo = trackGeo(new THREE.BoxGeometry(0.92, 0.32, 0.09));
  const signInst = buildInstanced(signGeo, palette.timberDark, signboards, false, false);
  if (signInst) group.add(signInst);

  const plaqueGeo = trackGeo(new THREE.BoxGeometry(0.78, 0.2, 0.06));
  const plaqueInst = buildInstanced(plaqueGeo, palette.brassGold, signPlaques, false, false);
  if (plaqueInst) group.add(plaqueInst);

  // 7. Organic Wind-Swaying Tropical Trees & Foliage
  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5c361a,
      normalMap: palette.texLib.barkNormal,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughness: 0.9,
      metalness: 0.02,
    })
  );

  const palmTrunkGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.145, 1.84, 8));
  const ptInst = buildInstanced(palmTrunkGeo, barkMat, palmTrunks, !isSoftwareGl, true);
  if (ptInst) group.add(ptInst);

  const palmCrownGeo = trackGeo(createPalmCanopyGeo());
  const pcMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, metalness: 0.04 })
  );
  if (!isSoftwareGl) applyWindSwayShader(pcMat, palette.sharedShaderUniforms, 0.09);
  const pcInst = buildInstanced(palmCrownGeo, pcMat, palmCrowns, !isSoftwareGl, true);
  if (pcInst) group.add(pcInst);
  const pcUpperInst = buildInstanced(palmCrownGeo, pcMat, palmUpperCrowns, !isSoftwareGl, true);
  if (pcUpperInst) group.add(pcUpperInst);

  const angTrunkGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.24, 1.44, 9));
  const atInst = buildInstanced(angTrunkGeo, barkMat, angsanaTrunks, !isSoftwareGl, true);
  if (atInst) group.add(atInst);

  const angCanopyGeo = trackGeo(new THREE.IcosahedronGeometry(0.84, 2));
  const acMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, metalness: 0.03 })
  );
  if (!isSoftwareGl) applyWindSwayShader(acMat, palette.sharedShaderUniforms, 0.065);
  const acInst = buildInstanced(angCanopyGeo, acMat, angsanaCanopies, !isSoftwareGl, true);
  if (acInst) group.add(acInst);
  const acUpperInst = buildInstanced(angCanopyGeo, acMat, angsanaUpperCanopies, !isSoftwareGl, true);
  if (acUpperInst) group.add(acUpperInst);

  const banStemGeo = trackGeo(new THREE.CylinderGeometry(0.075, 0.125, 0.92, 8));
  const banStemMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.82 }));
  const bsInst = buildInstanced(banStemGeo, banStemMat, bananaStems, !isSoftwareGl, true);
  if (bsInst) group.add(bsInst);

  const banLeafGeo = trackGeo(createBananaCanopyGeo());
  const banLeafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7 }));
  if (!isSoftwareGl) applyWindSwayShader(banLeafMat, palette.sharedShaderUniforms, 0.08);
  const blInst = buildInstanced(banLeafGeo, banLeafMat, bananaLeaves, !isSoftwareGl, true);
  if (blInst) group.add(blInst);

  const bushGeo = trackGeo(new THREE.IcosahedronGeometry(0.42, 2));
  const bushMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84 }));
  if (!isSoftwareGl) applyWindSwayShader(bushMat, palette.sharedShaderUniforms, 0.035);
  const bushInst = buildInstanced(bushGeo, bushMat, bushes, !isSoftwareGl, true);
  if (bushInst) group.add(bushInst);

  // 8. Realistic Street Furniture & Parked Vehicles
  const benchGeo = trackGeo(createSlattedBenchGeo());
  const benchInst = buildInstanced(benchGeo, palette.timberWarm, benches, true, true);
  if (benchInst) group.add(benchInst);

  const binBodyGeo = trackGeo(new THREE.CylinderGeometry(0.21, 0.17, 0.54, 12));
  const binBodyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.48, metalness: 0.18 })
  );
  const binBodyInst = buildInstanced(binBodyGeo, binBodyMat, binBodies, !isSoftwareGl, true);
  if (binBodyInst) group.add(binBodyInst);

  const binLidGeo = trackGeo(new THREE.SphereGeometry(0.22, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55));
  const binLidInst = buildInstanced(binLidGeo, palette.metalDark, binLids, !isSoftwareGl, true);
  if (binLidInst) group.add(binLidInst);

  // Public Bus Stop Shelters (myBAS Seremban composite shelter + sign)
  const bsPadGeo = trackGeo(new THREE.BoxGeometry(1.06, 0.08, 0.88));
  const bsPadInst = buildInstanced(bsPadGeo, palette.stoneLight, busStopPads, false, true);
  if (bsPadInst) group.add(bsPadInst);

  const bsPostGeo = trackGeo(new THREE.CylinderGeometry(0.038, 0.042, 1.82, 10));
  const bsPostInst = buildInstanced(bsPostGeo, palette.metalDark, busStopPosts, !isSoftwareGl, true);
  if (bsPostInst) group.add(bsPostInst);

  const bsGlassGeo = trackGeo(new THREE.BoxGeometry(0.82, 1.24, 0.04));
  const bsGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.1,
      metalness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.48,
    })
  );
  const bsGlassInst = buildInstanced(bsGlassGeo, bsGlassMat, busStopGlass, false, false);
  if (bsGlassInst) group.add(bsGlassInst);

  const bsRoofGeo = trackGeo(new THREE.BoxGeometry(1.14, 0.1, 0.84));
  const bsRoofMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0xe11d48, roughness: 0.34, metalness: 0.22, clearcoat: 0.65 })
  );
  const bsRoofInst = buildInstanced(bsRoofGeo, bsRoofMat, busStopRoofs, !isSoftwareGl, true);
  if (bsRoofInst) group.add(bsRoofInst);

  const bsTrimGeo = trackGeo(new THREE.BoxGeometry(1.16, 0.08, 0.06));
  const bsTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.42,
      roughness: 0.3,
    })
  );
  const bsTrimInst = buildInstanced(bsTrimGeo, bsTrimMat, busStopTrims, false, false);
  if (bsTrimInst) group.add(bsTrimInst);

  const bsBenchGeo = trackGeo(new THREE.BoxGeometry(0.7, 0.28, 0.26));
  const bsBenchInst = buildInstanced(bsBenchGeo, palette.timberWarm, busStopBenches, !isSoftwareGl, true);
  if (bsBenchInst) group.add(bsBenchInst);

  const bsPoleGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.032, 2.06, 10));
  const bsPoleInst = buildInstanced(bsPoleGeo, palette.metalDark, busStopSignPoles, !isSoftwareGl, true);
  if (bsPoleInst) group.add(bsPoleInst);

  const bsSignGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.36, 0.07));
  const bsSignMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    })
  );
  const bsSignInst = buildInstanced(bsSignGeo, bsSignMat, busStopSigns, false, false);
  if (bsSignInst) group.add(bsSignInst);

  // Articulated Clocktower (brick/cream shaft + pyramidal spire + glowing clock dial band)
  const towerGeo = trackGeo(new THREE.BoxGeometry(0.84, 3.6, 0.84));
  const towerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      normalMap: palette.texLib.stuccoNormal,
      roughness: 0.72,
    })
  );
  const towerInst = buildInstanced(towerGeo, towerMat, clocktowers, true, true);
  if (towerInst) group.add(towerInst);

  const towerCapGeo = trackGeo(new THREE.ConeGeometry(0.62, 0.72, 4));
  towerCapGeo.rotateY(Math.PI / 4);
  const towerCapInst = buildInstanced(towerCapGeo, palette.brassGold, clockCaps, true, false);
  if (towerCapInst) group.add(towerCapInst);

  const dialGeo = trackGeo(new THREE.BoxGeometry(0.88, 0.48, 0.88));
  const dialMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xfef08a,
      emissiveIntensity: 0.65,
      roughness: 0.25,
    })
  );
  const dialInst = buildInstanced(dialGeo, dialMat, clockDials, false, false);
  if (dialInst) group.add(dialInst);

  // Sculpted Stone Fountain + Basin Water
  const fountainGeo = trackGeo(new THREE.CylinderGeometry(0.56, 0.64, 0.52, 18));
  const ftnInst = buildInstanced(fountainGeo, palette.stoneLight, fountains, true, true);
  if (ftnInst) group.add(ftnInst);

  const ftnPoolGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 16));
  const ftnPoolInst = buildInstanced(ftnPoolGeo, palette.waterSurface, fountainWater, false, true);
  if (ftnPoolInst) group.add(ftnPoolInst);

  const tollGeo = trackGeo(new THREE.BoxGeometry(0.44, 1.5, 0.8));
  const tollMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0x2563eb, roughness: 0.38, clearcoat: 0.5 })
  );
  const tbInst = buildInstanced(tollGeo, tollMat, tollBooths, true, true);
  if (tbInst) group.add(tbInst);

  const tollArmGeo = trackGeo(new THREE.BoxGeometry(0.7, 0.08, 0.08));
  const tollArmMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 }));
  const taInst = buildInstanced(tollArmGeo, tollArmMat, tollArms, false, false);
  if (taInst) group.add(taInst);

  const bleacherGeo = trackGeo(new THREE.BoxGeometry(0.98, 1.1, 0.92));
  const bleacherMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.72 }));
  const blchInst = buildInstanced(bleacherGeo, bleacherMat, bleachers, !isSoftwareGl, true);
  if (blchInst) group.add(blchInst);

  // Sculpted Parked Cars & Motorbikes
  const pCarGeo = trackGeo(createParkedCarBodyGeo());
  const pCarMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.22,
      metalness: 0.38,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.3,
    })
  );
  const pcCars = buildInstanced(pCarGeo, pCarMat, parkedCars, !isSoftwareGl, true);
  if (pcCars) group.add(pcCars);

  const pMotoGeo = trackGeo(createParkedMotoBodyGeo());
  const pMotoMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.28,
      metalness: 0.32,
      clearcoat: 0.85,
    })
  );
  const pmInst = buildInstanced(pMotoGeo, pMotoMat, parkedMotos, !isSoftwareGl, true);
  if (pmInst) group.add(pmInst);

  return {
    group,
    waterMeshes,
    windowPaneMeshes,
    groundMaterials,
    dispose: () => {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}

function urbanTint(hex: number): number {
  const r = Math.max(0, ((hex >> 16) & 255) - 10);
  const g = Math.max(0, ((hex >> 8) & 255) - 10);
  const b = Math.max(0, (hex & 255) - 8);
  return (r << 16) | (g << 8) | b;
}

function blendGoogleRoof(accentHex: number): number {
  const ar = (accentHex >> 16) & 255;
  const ag = (accentHex >> 8) & 255;
  const ab = accentHex & 255;
  const r = Math.round(ar * 0.65 + 100 * 0.35);
  const g = Math.round(ag * 0.65 + 108 * 0.35);
  const b = Math.round(ab * 0.65 + 120 * 0.35);
  return (r << 16) | (g << 8) | b;
}

export function buildIndoorRoom3D(
  tiles: TileKind[][],
  renderer: THREE.WebGLRenderer,
  palette: MaterialPalette
): { group: THREE.Group; dispose: () => void } {
  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  const h = tiles.length;
  const w = tiles[0].length;

  // High-resolution smooth floor canvas texture (24px per tile)
  const canvas = document.createElement('canvas');
  canvas.width = w * 24;
  canvas.height = h * 24;
  const ctx = canvas.getContext('2d')!;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      ctx.save();
      ctx.translate(x * 24, y * 24);
      ctx.scale(2, 2);
      paintTileToCanvas(ctx, tiles[y][x], x, y, 0, 0, false);
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  textures.push(tex);

  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: tex,
      normalMap: palette.texLib.woodNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.62,
      metalness: 0.05,
    })
  );
  const floorMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w, h)), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(w / 2, 0, h / 2);
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // Dark cozy surround backdrop outside room walls
  const surroundMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f1511, roughness: 1 }));
  const surround = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(80, 80)), surroundMat);
  surround.rotation.x = -Math.PI / 2;
  surround.position.set(w / 2, -0.04, h / 2);
  group.add(surround);

  const addBox = (
    bw: number,
    bh: number,
    bd: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    castShadow = true
  ) => {
    const m = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(bw, bh, bd)), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    group.add(m);
    return m;
  };

  const wallColorMap: Partial<Record<TileKind, number>> = {
    wall_wood: 0x92400e,
    wall_brick: 0xc26518,
    wall_cream: 0xfef3c7,
    wall_temple: 0xfee2e2,
    wall_station: 0xf1f5f9,
    wall_pastel: 0xfde68a,
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const t = tiles[y][x];
      const wx = x + 0.5;
      const wz = y + 0.5;
      const isFrontCutaway = y === h - 1;

      if (t in wallColorMap) {
        const wh = isFrontCutaway ? 0.35 : 2.35;
        const mat = trackMat(
          new THREE.MeshStandardMaterial({
            color: wallColorMap[t],
            normalMap: t === 'wall_wood' ? palette.texLib.woodNormal : palette.texLib.stuccoNormal,
            normalScale: new THREE.Vector2(0.5, 0.5),
            roughness: 0.82,
          })
        );
        addBox(1, wh, 1, wx, wh / 2, wz, mat, !isFrontCutaway);
      } else if (t === 'window_wall') {
        const mat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xfef3c7,
            normalMap: palette.texLib.stuccoNormal,
            roughness: 0.82,
          })
        );
        addBox(1, 0.85, 1, wx, 0.425, wz, mat);
        addBox(1, 0.6, 1, wx, 2.0, wz, mat);
        addBox(0.75, 0.85, 0.2, wx, 1.28, wz, palette.windowDay, false);
      } else if (t === 'exit_mat') {
        const mat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            emissive: 0xfbbf24,
            emissiveIntensity: 0.55,
            roughness: 0.45,
          })
        );
        addBox(0.86, 0.04, 0.72, wx, 0.02, wz, mat, false);
      } else if (t === 'counter') {
        addBox(0.98, 0.78, 0.88, wx, 0.39, wz, palette.timberDark);
        addBox(1.02, 0.08, 0.96, wx, 0.82, wz, palette.stoneLight);
      } else if (t === 'table') {
        const leg = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.08, 0.14, 0.55, 10)),
          palette.timberDark
        );
        leg.position.set(wx, 0.275, wz);
        leg.castShadow = true;
        const top = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.46, 0.46, 0.07, 16)),
          palette.stoneLight
        );
        top.position.set(wx, 0.58, wz);
        top.castShadow = true;
        top.receiveShadow = true;
        const cupMat = trackMat(
          new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.15, clearcoat: 0.8 })
        );
        const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.05, 0.11, 10)), cupMat);
        cup.position.set(wx - 0.1, 0.67, wz);
        group.add(leg, top, cup);
      } else if (t === 'chair') {
        addBox(0.5, 0.38, 0.5, wx, 0.19, wz, palette.timberWarm);
        addBox(0.5, 0.42, 0.1, wx, 0.56, wz - 0.2, palette.timberDark);
      } else if (t === 'bench') {
        addBox(0.88, 0.36, 0.46, wx, 0.18, wz, palette.timberWarm);
      } else if (t === 'bed') {
        addBox(0.86, 0.32, 0.94, wx, 0.16, wz, palette.timberDark);
        const blanketMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.86 }));
        const pillowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.82 }));
        addBox(0.76, 0.18, 0.86, wx, 0.38, wz, blanketMat);
        const pillow = new THREE.Mesh(
          trackGeo(new THREE.CapsuleGeometry(0.08, 0.42, 4, 8)),
          pillowMat
        );
        pillow.rotation.z = Math.PI / 2;
        pillow.position.set(wx, 0.5, wz - 0.26);
        group.add(pillow);
      } else if (t === 'stove') {
        const stoveMat = trackMat(
          new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.55 })
        );
        addBox(0.92, 0.82, 0.86, wx, 0.41, wz, stoveMat);
        const potMat = trackMat(
          new THREE.MeshPhysicalMaterial({ color: 0xfb923c, roughness: 0.24, metalness: 0.72, clearcoat: 0.5 })
        );
        const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.16, 0.2, 12)), potMat);
        pot.position.set(wx + 0.16, 0.92, wz);
        pot.castShadow = true;
        group.add(pot);
      } else if (t === 'bookshelf') {
        addBox(0.92, 1.5, 0.46, wx, 0.75, wz, palette.timberDark);
        const bookMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.65 }));
        const bookMat2 = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.65 }));
        addBox(0.3, 0.32, 0.38, wx - 0.22, 1.05, wz + 0.06, bookMat, false);
        addBox(0.3, 0.32, 0.38, wx + 0.18, 0.65, wz + 0.06, bookMat2, false);
      } else if (t === 'radio') {
        addBox(0.7, 0.55, 0.5, wx, 0.275, wz, palette.timberWarm);
        const dialMat = trackMat(
          new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.75 })
        );
        addBox(0.45, 0.24, 0.08, wx, 0.66, wz + 0.18, dialMat, false);
      } else if (t === 'mirror') {
        addBox(0.68, 1.45, 0.16, wx, 0.725, wz, palette.timberWarm);
        addBox(0.52, 1.25, 0.08, wx, 0.76, wz + 0.08, palette.carGlass, false);
      } else if (t === 'display_case') {
        addBox(0.92, 0.56, 0.8, wx, 0.28, wz, palette.timberDark);
        addBox(0.88, 0.46, 0.76, wx, 0.78, wz, palette.carGlass, false);
        addBox(0.24, 0.14, 0.24, wx - 0.18, 0.64, wz, palette.brassGold, false);
        addBox(0.24, 0.14, 0.24, wx + 0.18, 0.64, wz, palette.brassGold, false);
      } else if (t === 'fruit_crate' || t === 'spice_crate') {
        addBox(0.8, 0.52, 0.8, wx, 0.26, wz, palette.timberWarm);
        const produceMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: t === 'fruit_crate' ? 0xdc2626 : 0xeab308,
            roughness: 0.62,
          })
        );
        addBox(0.56, 0.18, 0.56, wx, 0.58, wz, produceMat);
      } else if (t === 'incense') {
        const urn = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.28, 0.2, 0.64, 14)),
          palette.brassGold
        );
        urn.position.set(wx, 0.32, wz);
        urn.castShadow = true;
        group.add(urn);
      } else if (t === 'gong') {
        addBox(0.86, 1.25, 0.22, wx, 0.625, wz, palette.timberDark);
        const gongMesh = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 20)),
          palette.brassGold
        );
        gongMesh.rotation.x = Math.PI / 2;
        gongMesh.position.set(wx, 0.72, wz + 0.08);
        gongMesh.castShadow = true;
        group.add(gongMesh);
      } else if (t === 'koi_pond') {
        addBox(0.98, 0.12, 0.98, wx, 0.06, wz, palette.waterSurface, false);
      } else if (t === 'train_board') {
        const boardMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x0f172a,
            emissive: 0x0284c7,
            emissiveIntensity: 0.85,
          })
        );
        addBox(0.95, 1.4, 0.24, wx, 1.15, wz, boardMat);
      } else if (t === 'fountain') {
        const ftn = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.42, 0.48, 0.55, 16)),
          palette.stoneLight
        );
        ftn.position.set(wx, 0.275, wz);
        ftn.castShadow = true;
        group.add(ftn);
      } else if (t === 'moto_lift') {
        addBox(0.9, 0.22, 0.88, wx, 0.11, wz, palette.metalDark);
        const bikeMat = trackMat(
          new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.28, clearcoat: 0.85 })
        );
        const bikeMesh = new THREE.Mesh(trackGeo(createParkedMotoBodyGeo()), bikeMat);
        bikeMesh.position.set(wx, 0.48, wz);
        bikeMesh.castShadow = true;
        group.add(bikeMesh);
      } else if (t === 'moto_parked') {
        const bikeMat = trackMat(
          new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.28, clearcoat: 0.85 })
        );
        const bikeMesh = new THREE.Mesh(trackGeo(createParkedMotoBodyGeo()), bikeMat);
        bikeMesh.position.set(wx, 0.28, wz);
        bikeMesh.castShadow = true;
        group.add(bikeMesh);
      } else if (t === 'car_parked') {
        const carBodyMat = trackMat(
          new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.22, clearcoat: 1.0 })
        );
        const carMesh = new THREE.Mesh(trackGeo(createParkedCarBodyGeo()), carBodyMat);
        carMesh.position.set(wx, 0.22, wz);
        carMesh.castShadow = true;
        group.add(carMesh);
      } else if (t === 'toolbox') {
        const tbMat = trackMat(
          new THREE.MeshPhysicalMaterial({ color: 0xb91c1c, roughness: 0.34, metalness: 0.45, clearcoat: 0.5 })
        );
        addBox(0.78, 0.85, 0.6, wx, 0.425, wz, tbMat);
      } else if (t === 'arcade_machine') {
        const cabMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.4 }));
        const scrMat = trackMat(
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.3 })
        );
        addBox(0.72, 1.42, 0.68, wx, 0.71, wz, cabMat);
        addBox(0.56, 0.42, 0.08, wx, 1.05, wz + 0.32, scrMat, false);
      } else if (t === 'shelf_mart') {
        addBox(0.88, 1.35, 0.58, wx, 0.675, wz, palette.metalDark);
        const boxMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.68 }));
        addBox(0.68, 0.28, 0.52, wx, 0.96, wz, boxMat, false);
      }
    }
  }

  return {
    group,
    dispose: () => {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}
