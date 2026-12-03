import * as THREE from 'three';

export interface ProceduralTextureLibrary {
  groundNormal: THREE.DataTexture;
  groundRoughness: THREE.DataTexture;
  stuccoNormal: THREE.DataTexture;
  stuccoRoughness: THREE.DataTexture;
  roofNormal: THREE.DataTexture;
  woodNormal: THREE.DataTexture;
  barkNormal: THREE.DataTexture;
  brushedNormal: THREE.DataTexture;
  dispose: () => void;
}

function hash2D(ix: number, iy: number, period: number, seed: number): number {
  const x = ((ix % period) + period) % period;
  const y = ((iy % period) + period) % period;
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function periodicNoise(u: number, v: number, freq: number, seed: number): number {
  const x = u * freq;
  const y = v * freq;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const n00 = hash2D(ix, iy, freq, seed);
  const n10 = hash2D(ix + 1, iy, freq, seed);
  const n01 = hash2D(ix, iy + 1, freq, seed);
  const n11 = hash2D(ix + 1, iy + 1, freq, seed);

  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

function periodicFbm(u: number, v: number, baseFreq: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let freq = baseFreq;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * periodicNoise(u, v, freq, seed + i * 31);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function heightToNormalDataTexture(
  heights: Float32Array,
  size: number,
  strength: number,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  const idx = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return wy * size + wx;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Seamless 3x3 Sobel filter
      const tl = heights[idx(x - 1, y - 1)];
      const t = heights[idx(x, y - 1)];
      const tr = heights[idx(x + 1, y - 1)];
      const l = heights[idx(x - 1, y)];
      const r = heights[idx(x + 1, y)];
      const bl = heights[idx(x - 1, y + 1)];
      const b = heights[idx(x, y + 1)];
      const br = heights[idx(x + 1, y + 1)];

      const dX = tr + 2 * r + br - (tl + 2 * l + bl);
      const dY = bl + 2 * b + br - (tl + 2 * t + tr);

      let nx = -dX * strength;
      let ny = -dY * strength;
      let nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const p = (y * size + x) * 4;
      data[p] = Math.round((nx * 0.5 + 0.5) * 255);
      data[p + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      data[p + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      data[p + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function scalarToGrayscaleDataTexture(
  values: Float32Array,
  size: number,
  minVal: number,
  maxVal: number,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const v = THREE.MathUtils.clamp(minVal + values[i] * (maxVal - minVal), 0, 1);
    const byte = Math.round(v * 255);
    const p = i * 4;
    data[p] = byte;
    data[p + 1] = byte;
    data[p + 2] = byte;
    data[p + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextureLibrary(
  renderer: THREE.WebGLRenderer
): ProceduralTextureLibrary {
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const size = 256;
  const nPixels = size * size;

  // 1. Ground micro-grain (asphalt aggregate, stone grit & organic turf relief)
  const groundH = new Float32Array(nPixels);
  const groundR = new Float32Array(nPixels);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const macro = periodicFbm(u, v, 8, 3, 11);
      const micro = periodicFbm(u, v, 32, 2, 23);
      groundH[y * size + x] = macro * 0.45 + micro * 0.55;
      groundR[y * size + x] = 0.35 + macro * 0.4 + micro * 0.25;
    }
  }
  const groundNormal = heightToNormalDataTexture(groundH, size, 1.35, maxAniso, 90, 65);
  const groundRoughness = scalarToGrayscaleDataTexture(groundR, size, 0.72, 0.98, maxAniso, 90, 65);

  // 2. Architectural stucco & concrete panel seams
  const stuccoH = new Float32Array(nPixels);
  const stuccoR = new Float32Array(nPixels);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    const seamY = Math.abs(((v * 4) % 1) - 0.5) > 0.47 ? -0.18 : 0;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const seamX = Math.abs(((u * 4) % 1) - 0.5) > 0.485 ? -0.14 : 0;
      const plaster = periodicFbm(u, v, 12, 3, 47);
      const fine = periodicNoise(u, v, 64, 59);
      stuccoH[y * size + x] = THREE.MathUtils.clamp(plaster * 0.55 + fine * 0.3 + seamX + seamY, 0, 1);
      stuccoR[y * size + x] = THREE.MathUtils.clamp(0.45 + plaster * 0.45 + seamY * -0.5, 0, 1);
    }
  }
  const stuccoNormal = heightToNormalDataTexture(stuccoH, size, 1.1, maxAniso, 2, 2);
  const stuccoRoughness = scalarToGrayscaleDataTexture(stuccoR, size, 0.65, 0.95, maxAniso, 2, 2);

  // 3. Standing-seam metal & tropical tile roofing
  const roofH = new Float32Array(nPixels);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    const tileWave = Math.abs(((v * 8) % 1) - 0.5) * 2;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const rib = Math.pow(Math.sin(u * Math.PI * 16) * 0.5 + 0.5, 2.0);
      const grain = periodicNoise(u, v, 32, 71) * 0.14;
      roofH[y * size + x] = rib * 0.62 + tileWave * 0.24 + grain;
    }
  }
  const roofNormal = heightToNormalDataTexture(roofH, size, 1.5, maxAniso, 3, 3);

  // 4. Anisotropic tropical hardwood planks
  const woodH = new Float32Array(nPixels);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    const plankGroove = (y % 64) < 3 ? -0.35 : 0;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const grain = Math.sin(v * Math.PI * 26 + periodicFbm(u, v, 6, 3, 83) * 6.5) * 0.5 + 0.5;
      woodH[y * size + x] = THREE.MathUtils.clamp(0.5 + grain * 0.35 + plankGroove, 0, 1);
    }
  }
  const woodNormal = heightToNormalDataTexture(woodH, size, 1.2, maxAniso, 2, 2);

  // 5. Organic vertical tree bark ridges
  const barkH = new Float32Array(nPixels);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const ridge = periodicNoise(u * 1.8, v * 0.35, 16, 101);
      const crack = periodicFbm(u, v, 24, 3, 113);
      barkH[y * size + x] = ridge * 0.65 + crack * 0.35;
    }
  }
  const barkNormal = heightToNormalDataTexture(barkH, size, 1.85, maxAniso, 2, 2);

  // 6. Directional brushed steel / chrome
  const brushedH = new Float32Array(nPixels);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    const streak = periodicNoise(0.25, v, 96, 131);
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const micro = periodicNoise(u, v, 48, 137);
      brushedH[y * size + x] = streak * 0.72 + micro * 0.28;
    }
  }
  const brushedNormal = heightToNormalDataTexture(brushedH, size, 0.55, maxAniso, 2, 2);

  const allTextures: THREE.DataTexture[] = [
    groundNormal,
    groundRoughness,
    stuccoNormal,
    stuccoRoughness,
    roofNormal,
    woodNormal,
    barkNormal,
    brushedNormal,
  ];

  return {
    groundNormal,
    groundRoughness,
    stuccoNormal,
    stuccoRoughness,
    roofNormal,
    woodNormal,
    barkNormal,
    brushedNormal,
    dispose: () => {
      for (const t of allTextures) t.dispose();
    },
  };
}
