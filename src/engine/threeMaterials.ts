import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { applyWaterShader, SharedShaderUniforms } from './threeAtmosphere';
import {
  createProceduralTextureLibrary,
  ProceduralTextureLibrary,
} from './threeProceduralTextures';

export function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function createStudioRenderer(
  container: HTMLElement,
  isSoftwareGl: boolean
): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(
    container.clientWidth || window.innerWidth,
    container.clientHeight || window.innerHeight
  );
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);
  return renderer;
}

export function applyStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene
): THREE.Texture {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.035).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.36;
  pmremGenerator.dispose();
  return envTex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(8, 12, 10, 0.56)');
  grad.addColorStop(0.5, 'rgba(8, 12, 10, 0.24)');
  grad.addColorStop(1, 'rgba(8, 12, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface MaterialPalette {
  texLib: ProceduralTextureLibrary;
  sharedShaderUniforms: SharedShaderUniforms;
  contactShadow: THREE.MeshBasicMaterial;
  grassBorder: THREE.MeshStandardMaterial;
  waterSurface: THREE.MeshPhysicalMaterial;
  windowDay: THREE.MeshPhysicalMaterial;
  windowNight: THREE.MeshStandardMaterial;
  lampHeadDay: THREE.MeshStandardMaterial;
  lampHeadNight: THREE.MeshStandardMaterial;
  metalDark: THREE.MeshStandardMaterial;
  metalChrome: THREE.MeshStandardMaterial;
  brassGold: THREE.MeshStandardMaterial;
  timberDark: THREE.MeshStandardMaterial;
  timberWarm: THREE.MeshStandardMaterial;
  stoneLight: THREE.MeshStandardMaterial;
  carGlass: THREE.MeshPhysicalMaterial;
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMaterialPalette(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): MaterialPalette {
  const texLib = createProceduralTextureLibrary(renderer);
  const sharedShaderUniforms: SharedShaderUniforms = {
    uTime: { value: 0 },
    uWindStrength: { value: 0.15 },
    uSunDir: { value: new THREE.Vector3(0.45, 0.7, 0.45).normalize() },
  };

  const contactTex = createContactShadowTexture();
  contactTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const contactShadow = new THREE.MeshBasicMaterial({
    map: contactTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.92,
  });

  const grassBorder = new THREE.MeshStandardMaterial({
    color: 0x3a7732,
    normalMap: texLib.groundNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: texLib.groundRoughness,
    roughness: 0.96,
    metalness: 0.0,
    envMapIntensity: 0.22,
  });

  const waterSurface = new THREE.MeshPhysicalMaterial({
    color: 0x0e7490,
    roughness: 0.08,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 0.95,
    ior: 1.333,
    transparent: true,
    opacity: 0.86,
    envMapIntensity: 1.45,
  });
  if (!isSoftwareGl) {
    applyWaterShader(waterSurface, sharedShaderUniforms);
  }

  const windowDay = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.08,
    metalness: 0.25,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    reflectivity: 0.95,
    emissive: 0x082f49,
    emissiveIntensity: 0.14,
    envMapIntensity: 1.4,
  });

  const windowNight = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    roughness: 0.22,
    metalness: 0.08,
    emissive: 0xfbbf24,
    emissiveIntensity: 1.65,
  });

  const lampHeadDay = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.22,
    metalness: 0.28,
  });

  const lampHeadNight = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    roughness: 0.18,
    metalness: 0.0,
    emissive: 0xfde047,
    emissiveIntensity: 2.35,
  });

  const metalDark = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    normalMap: texLib.brushedNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.42,
    metalness: 0.78,
    envMapIntensity: 1.0,
  });

  const metalChrome = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    normalMap: texLib.brushedNormal,
    normalScale: new THREE.Vector2(0.3, 0.3),
    roughness: 0.16,
    metalness: 0.94,
    envMapIntensity: 1.3,
  });

  const brassGold = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    normalMap: texLib.brushedNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.22,
    metalness: 0.88,
    envMapIntensity: 1.25,
  });

  const timberDark = new THREE.MeshStandardMaterial({
    color: 0x6b3510,
    normalMap: texLib.woodNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughness: 0.78,
    metalness: 0.04,
  });

  const timberWarm = new THREE.MeshStandardMaterial({
    color: 0xb45309,
    normalMap: texLib.woodNormal,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.72,
    metalness: 0.04,
  });

  const stoneLight = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    normalMap: texLib.stuccoNormal,
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughnessMap: texLib.stuccoRoughness,
    roughness: 0.86,
    metalness: 0.03,
  });

  const carGlass = new THREE.MeshPhysicalMaterial({
    color: 0x1e3a5f,
    roughness: 0.06,
    metalness: 0.12,
    transmission: isSoftwareGl ? 0 : 0.36,
    transparent: true,
    opacity: isSoftwareGl ? 0.78 : 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.95,
    ior: 1.52,
    envMapIntensity: 1.5,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfefce8,
    emissive: 0xfef08a,
    emissiveIntensity: 0.4,
    roughness: 0.12,
    metalness: 0.15,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xef4444,
    emissiveIntensity: 0.72,
    roughness: 0.2,
    metalness: 0.12,
  });

  const allMaterials: THREE.Material[] = [
    contactShadow,
    grassBorder,
    waterSurface,
    windowDay,
    windowNight,
    lampHeadDay,
    lampHeadNight,
    metalDark,
    metalChrome,
    brassGold,
    timberDark,
    timberWarm,
    stoneLight,
    carGlass,
    headlightMat,
    taillightMat,
  ];

  return {
    texLib,
    sharedShaderUniforms,
    contactShadow,
    grassBorder,
    waterSurface,
    windowDay,
    windowNight,
    lampHeadDay,
    lampHeadNight,
    metalDark,
    metalChrome,
    brassGold,
    timberDark,
    timberWarm,
    stoneLight,
    carGlass,
    headlightMat,
    taillightMat,
    dispose: () => {
      contactTex.dispose();
      texLib.dispose();
      for (const m of allMaterials) m.dispose();
    },
  };
}
